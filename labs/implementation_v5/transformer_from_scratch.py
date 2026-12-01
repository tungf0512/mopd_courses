"""F6/F7/N5: tiny CPU GPT, optional RoPE/GQA, explicit causal KV cache.
Original teaching implementation: not nanochat, not a production recipe.
"""
import io
import math
import torch
from torch import nn
import torch.nn.functional as F


def rope(x, positions):
    # x: [B, H, T, Dh]. Adjacent-pair convention; rotate Q and K, never V.
    d = x.shape[-1]
    if d % 2:
        raise ValueError('RoPE needs an even head dimension')
    inv = 10000.0 ** (-torch.arange(0, d, 2, dtype=x.dtype, device=x.device) / d)
    angles = positions.to(x.dtype)[:, None] * inv[None, :]
    c, s = angles.cos()[None, None], angles.sin()[None, None]
    even, odd = x[..., 0::2], x[..., 1::2]
    return torch.stack((even * c - odd * s, even * s + odd * c), dim=-1).flatten(-2)


class CausalAttention(nn.Module):
    def __init__(self, d=24, heads=4, kv_heads=None, rotary=False):
        super().__init__()
        self.h, self.hk = heads, kv_heads or heads
        if d % self.h or self.h % self.hk:
            raise ValueError('d must divide into heads; query heads must be a multiple of KV heads')
        self.dh, self.rotary = d // self.h, rotary
        self.q = nn.Linear(d, self.h * self.dh, bias=False)
        self.k = nn.Linear(d, self.hk * self.dh, bias=False)
        self.v = nn.Linear(d, self.hk * self.dh, bias=False)
        self.out = nn.Linear(d, d, bias=False)

    def forward(self, x, cache=None):
        b, t, _ = x.shape
        q = self.q(x).view(b, t, self.h, self.dh).transpose(1, 2)
        k = self.k(x).view(b, t, self.hk, self.dh).transpose(1, 2)
        v = self.v(x).view(b, t, self.hk, self.dh).transpose(1, 2)
        past = 0 if cache is None else cache[0].shape[2]
        query_positions = torch.arange(past, past + t, device=x.device)
        if self.rotary:
            q, k = rope(q, query_positions), rope(k, query_positions)
        if cache is not None:
            k, v = torch.cat((cache[0], k), dim=2), torch.cat((cache[1], v), dim=2)
        new_cache = (k, v)  # cache un-repeated KV heads; caller uses no_grad for inference
        repeated_k = k.repeat_interleave(self.h // self.hk, dim=1)
        repeated_v = v.repeat_interleave(self.h // self.hk, dim=1)
        scores = (q @ repeated_k.transpose(-1, -2)) / math.sqrt(self.dh)
        key_positions = torch.arange(k.shape[2], device=x.device)
        blocked = key_positions[None, :] > query_positions[:, None]
        probabilities = scores.masked_fill(blocked, float('-inf')).softmax(dim=-1)
        y = (probabilities @ repeated_v).transpose(1, 2).contiguous().view(b, t, -1)
        return self.out(y), new_cache


def attention_oracle(module, x):
    """Independent attention kernel oracle; shares the declared projections/position convention."""
    b, t, _ = x.shape
    q = module.q(x).view(b, t, module.h, module.dh).transpose(1, 2)
    k = module.k(x).view(b, t, module.hk, module.dh).transpose(1, 2)
    v = module.v(x).view(b, t, module.hk, module.dh).transpose(1, 2)
    if module.rotary:
        positions = torch.arange(t, device=x.device)
        q, k = rope(q, positions), rope(k, positions)
    k = k.repeat_interleave(module.h // module.hk, dim=1)
    v = v.repeat_interleave(module.h // module.hk, dim=1)
    result = F.scaled_dot_product_attention(q, k, v, dropout_p=0.0, is_causal=True)
    return module.out(result.transpose(1, 2).contiguous().view(b, t, -1))


class Block(nn.Module):
    def __init__(self, d, heads, kv_heads, rotary):
        super().__init__()
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.attn = CausalAttention(d, heads, kv_heads, rotary)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x, cache=None):
        update, new_cache = self.attn(self.n1(x), cache)
        x = x + update
        return x + self.mlp(self.n2(x)), new_cache


class TinyGPT(nn.Module):
    def __init__(self, vocab=11, d=24, heads=4, kv_heads=None, layers=2, context=32, rotary=False):
        super().__init__()
        self.context = context
        self.tokens = nn.Embedding(vocab, d)
        self.positions = None if rotary else nn.Embedding(context, d)
        self.blocks = nn.ModuleList([Block(d, heads, kv_heads, rotary) for _ in range(layers)])
        self.norm, self.head = nn.LayerNorm(d), nn.Linear(d, vocab, bias=False)
        self.apply(self._init)
        self.head.weight = self.tokens.weight  # one Parameter, two uses

    @staticmethod
    def _init(module):
        if isinstance(module, (nn.Linear, nn.Embedding)):
            nn.init.normal_(module.weight, mean=0.0, std=0.02)
            if isinstance(module, nn.Linear) and module.bias is not None:
                nn.init.zeros_(module.bias)

    def forward(self, ids, cache=None):
        if cache is not None and len(cache) != len(self.blocks):
            raise ValueError('One cache entry per layer is required')
        past = 0 if cache is None else cache[0][0].shape[2]
        t = ids.shape[1]
        if past + t > self.context:
            raise ValueError('Context exceeded; this lab does not silently truncate the cache')
        x = self.tokens(ids)
        if self.positions is not None:
            x = x + self.positions(torch.arange(past, past + t, device=ids.device))
        new_cache = []
        for i, block in enumerate(self.blocks):
            x, kv = block(x, None if cache is None else cache[i])
            new_cache.append(kv)
        return self.head(self.norm(x)), new_cache


def next_token_loss(model, sequence):
    inputs, targets = sequence[:, :-1], sequence[:, 1:]
    logits, _ = model(inputs)
    return F.cross_entropy(logits.reshape(-1, logits.shape[-1]), targets.reshape(-1))


def main():
    torch.manual_seed(7)
    torch.set_num_threads(1)
    ids = torch.tensor([[1, 2, 3, 4, 5, 6]])
    for rotary, kv_heads in [(False, 4), (True, 2)]:
        model = TinyGPT(rotary=rotary, kv_heads=kv_heads).double().eval()
        with torch.no_grad():
            probe = torch.randn(1, 5, 24, dtype=torch.float64)
            attention = model.blocks[0].attn
            torch.testing.assert_close(attention(probe)[0], attention_oracle(attention, probe), atol=1e-10, rtol=1e-8)
            full, _ = model(ids)
            changed = ids.clone(); changed[:, 4:] = 0
            changed_logits, _ = model(changed)
            torch.testing.assert_close(full[:, :4], changed_logits[:, :4], atol=1e-10, rtol=1e-8)
            pieces, cache = [], None
            for token in ids.split(1, dim=1):
                logits, cache = model(token, cache)
                pieces.append(logits)
            torch.testing.assert_close(full, torch.cat(pieces, dim=1), atol=1e-10, rtol=1e-8)
            # A cached multi-token chunk also needs an offset causal mask.
            _, first_cache = model(ids[:, :2])
            tail, _ = model(ids[:, 2:], first_cache)
            torch.testing.assert_close(full[:, 2:], tail, atol=1e-10, rtol=1e-8)
        buffer = io.BytesIO()
        torch.save(model.state_dict(), buffer); buffer.seek(0)
        restored = TinyGPT(rotary=rotary, kv_heads=kv_heads).double().eval()
        restored.load_state_dict(torch.load(buffer, weights_only=True))
        with torch.no_grad():
            torch.testing.assert_close(full, restored(ids)[0])
        print('rotary / KV heads / cached length:', rotary, kv_heads, cache[0][0].shape[2])

    model = TinyGPT(layers=1)
    optimizer = torch.optim.AdamW(model.parameters(), lr=0.02, weight_decay=0)
    initial = next_token_loss(model, ids).item()
    for _ in range(100):
        optimizer.zero_grad(set_to_none=True)
        loss = next_token_loss(model, ids)
        loss.backward(); optimizer.step()
    print('one-batch overfit diagnostic, not validation:', initial, next_token_loss(model, ids).item())
    print('Weight tying:', model.head.weight is model.tokens.weight)


if __name__ == '__main__':
    main()

"""Chặng 2. Một Transformer nhỏ, và lần học đầu tiên của nó.

Bài liên quan: F6, F7, N5.
"""

import math

import torch
from torch import nn

from common import CONTEXT, PAD, VOCAB, Clock, batch_of
from steps import step


class Attention(nn.Module):
    def __init__(self, width, heads):
        super().__init__()
        self.heads = heads
        self.qkv = nn.Linear(width, 3 * width)
        self.out = nn.Linear(width, width)

    def forward(self, x):
        B, T, C = x.shape
        # q, k, v đều có cỡ (B, heads, T, d)
        q, k, v = self.qkv(x).view(B, T, 3, self.heads, C // self.heads).permute(2, 0, 3, 1, 4)
        # >>> Điểm là q nhân k chia căn bậc hai của d. Che các vị trí tương lai bằng -inf, softmax, rồi trộn v.
        score = q @ k.transpose(-2, -1) / math.sqrt(k.shape[-1])
        future = torch.ones(T, T, dtype=torch.bool).triu(1)
        mixed = score.masked_fill(future, float('-inf')).softmax(-1) @ v
        # <<<
        return self.out(mixed.transpose(1, 2).reshape(B, T, C))


class Block(nn.Module):
    def __init__(self, width, heads):
        super().__init__()
        self.norm1, self.attention = nn.LayerNorm(width), Attention(width, heads)
        self.norm2 = nn.LayerNorm(width)
        self.mlp = nn.Sequential(nn.Linear(width, 4 * width), nn.GELU(), nn.Linear(4 * width, width))

    def forward(self, x):
        # >>> Cộng attention vào x, rồi cộng MLP vào x. Mỗi nhánh nhận x đã qua norm của nó.
        x = x + self.attention(self.norm1(x))
        return x + self.mlp(self.norm2(x))
        # <<<


class TinyGPT(nn.Module):
    def __init__(self, width=64, heads=4, layers=2):
        super().__init__()
        self.token, self.place = nn.Embedding(VOCAB, width), nn.Embedding(CONTEXT, width)
        self.blocks = nn.Sequential(*(Block(width, heads) for _ in range(layers)))
        self.norm, self.head = nn.LayerNorm(width), nn.Linear(width, VOCAB, bias=False)

    def forward(self, tokens):
        x = self.token(tokens) + self.place(torch.arange(tokens.shape[1]))
        return self.head(self.norm(self.blocks(x)))


def next_token_batch(tokens):
    """Từ (B, T) token, trả về (đầu vào, token đúng kế tiếp, mask). Ký tự đệm không được chấm."""
    # >>> Đầu vào bỏ token cuối, đáp án bỏ token đầu. mask bằng 1 ở nơi đáp án không phải PAD.
    x, y = tokens[:, :-1], tokens[:, 1:]
    return x, y, (y != PAD).float()
    # <<<


def pretrain(model, items, steps=300, size=256, rate=3e-3, seed=0):
    """Học đoán ký tự kế tiếp ở mọi vị trí, kể cả các chữ số của đề."""
    pick, optimizer, clock = torch.Generator().manual_seed(seed), torch.optim.AdamW(model.parameters(), lr=rate), Clock(steps)
    data = batch_of(items)
    for i in range(1, steps + 1):
        x, y, mask = next_token_batch(data[torch.randint(len(data), (size,), generator=pick)])
        loss = step(1).cross_entropy(model(x), y, mask)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        clock.tick(i, loss=loss.item())
    return model

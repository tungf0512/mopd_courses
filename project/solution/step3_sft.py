"""Chặng 3. SFT: học từ lời giải mẫu, và chỉ chấm phần trả lời.

Bài liên quan: B4, SF1, SF2.
"""

import torch

from common import PAD, PROMPT, Clock, batch_of
from steps import step


def answer_mask(targets):
    """Mask của SFT, cỡ (B, T). targets là token đúng kế tiếp, nên targets[:, i] là ký tự số i + 1 của chuỗi.

    Đề dài PROMPT ký tự. Chỉ chấm phần trả lời và dấu chấm: không chấm đề, không chấm ký tự đệm.
    """
    # >>> Bắt đầu từ mask bỏ ký tự đệm của chặng 2, rồi cho các vị trí mà đáp án còn nằm trong đề bằng 0.
    mask = (targets != PAD).float()
    mask[:, :PROMPT - 1] = 0
    return mask
    # <<<


def sft(model, items, steps=300, size=128, rate=1e-3, seed=0):
    pick, optimizer, clock = torch.Generator().manual_seed(seed), torch.optim.AdamW(model.parameters(), lr=rate), Clock(steps)
    data = batch_of(items)
    for i in range(1, steps + 1):
        x, y, _ = step(2).next_token_batch(data[torch.randint(len(data), (size,), generator=pick)])
        loss = step(1).cross_entropy(model(x), y, answer_mask(y))
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        clock.tick(i, loss=loss.item())
    return model

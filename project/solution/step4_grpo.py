"""Chặng 4. GRPO: không còn lời giải mẫu, chỉ còn một máy chấm nói đúng hay sai.

Bài liên quan: R3, R4, 2, GR1.
"""

import torch

from common import PAD, PROMPT, Clock, answer_text, write_answers
from steps import step


def reward(row, answer):
    """1 điểm nếu câu trả lời đúng hẳn, còn lại 0 điểm."""
    # >>> Đọc phần trả lời bằng answer_text rồi so với đáp án.
    return 1.0 if answer_text(row) == answer else 0.0
    # <<<


def advantages(rewards):
    """rewards (số đề, G). Mỗi đề là một nhóm: trừ trung bình của nhóm, chia cho độ lệch chuẩn của nhóm."""
    # >>> Nhóm đồng điểm phải nhận toàn số 0, không được ra nan. Độ lệch chuẩn dùng loại chia cho G.
    centered = rewards - rewards.mean(1, keepdim=True)
    std = rewards.std(1, keepdim=True, unbiased=False)
    return torch.where(std > 0, centered / std.clamp(min=1e-6), 0.0)
    # <<<


def clipped_loss(logp, old_logp, advantage, mask, epsilon=.2):
    """Loss có phép cắt. logp, old_logp, mask cỡ (B, T); advantage cỡ (B, 1), dùng chung cho cả câu."""
    # >>> Tỉ số là exp(logp - old_logp). Lấy số nhỏ hơn giữa bản chưa cắt và bản đã cắt, đổi dấu, rồi lấy trung bình theo mask.
    ratio = (logp - old_logp).exp()
    gain = torch.minimum(ratio * advantage, ratio.clamp(1 - epsilon, 1 + epsilon) * advantage)
    return -(gain * mask).sum() / mask.sum()
    # <<<


def token_logp(model, rows):
    """log-xác suất của từng ký tự đã viết, và mask của phần trả lời."""
    x, y = rows[:, :-1], rows[:, 1:]
    logits = model(x)[..., :PAD]
    logp = step(1).log_softmax(logits).gather(-1, y.clamp(max=PAD - 1)[..., None])[..., 0]
    return logp, step(3).answer_mask(y)


def grpo(model, items, steps=150, prompts=64, group=8, epochs=2, rate=3e-4, seed=0):
    pick, optimizer, clock = torch.Generator().manual_seed(seed), torch.optim.AdamW(model.parameters(), lr=rate), Clock(steps)
    for i in range(1, steps + 1):
        chosen = [items[j] for j in torch.randint(len(items), (prompts,), generator=pick)]
        rows = write_answers(model, [q for q, _ in chosen for _ in range(group)], temperature=1.0, generator=pick)
        points = torch.tensor([reward(row, chosen[j // group][1]) for j, row in enumerate(rows)])
        advantage = advantages(points.view(prompts, group)).view(-1, 1)
        with torch.no_grad():
            old_logp, mask = token_logp(model, rows)
        for _ in range(epochs):
            logp, _ = token_logp(model, rows)
            loss = clipped_loss(logp, old_logp, advantage, mask)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
        clock.tick(i, thưởng=points.mean().item())
    return model

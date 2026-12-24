"""Chặng 5. MOPD: một student học từ hai teacher, trên chính câu trả lời của student.

Bài liên quan: KD1, 3, 4, 6.
"""

import torch

from common import PAD, Clock, write_answers
from steps import step


def route(prompts, plus_logits, minus_logits):
    """Chọn teacher cho từng đề: đề có dấu + nghe teacher cộng, đề có dấu - nghe teacher trừ.

    prompts là danh sách chuỗi dài B; hai tensor logit cỡ (B, T, V). Trả về một tensor (B, T, V).
    """
    # >>> Tạo tensor True/False cho biết đề nào là phép cộng, đưa về cỡ (B, 1, 1), rồi dùng torch.where.
    is_plus = torch.tensor(['+' in q for q in prompts])[:, None, None]
    return torch.where(is_plus, plus_logits, minus_logits)
    # <<<


def distill_loss(student_logits, teacher_logits, mask):
    """Reverse KL trung bình trên các ký tự student đã viết."""
    # >>> Dùng reverse_kl của chặng 1. Teacher không học, nên tách nó khỏi đồ thị bằng detach().
    kl = step(1).reverse_kl(student_logits, teacher_logits.detach())
    return (kl * mask).sum() / mask.sum()
    # <<<


def distill(student, teacher_plus, teacher_minus, items, steps=400, size=256, rate=1e-3, seed=0):
    pick, optimizer, clock = torch.Generator().manual_seed(seed), torch.optim.AdamW(student.parameters(), lr=rate), Clock(steps)
    for i in range(1, steps + 1):
        prompts = [items[j][0] for j in torch.randint(len(items), (size,), generator=pick)]
        rows = write_answers(student, prompts, temperature=1.0, generator=pick)      # on-policy: student tự viết
        x, mask = rows[:, :-1], step(3).answer_mask(rows[:, 1:])
        with torch.no_grad():
            teacher = route(prompts, teacher_plus(x)[..., :PAD], teacher_minus(x)[..., :PAD])
        loss = distill_loss(student(x)[..., :PAD], teacher, mask)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        clock.tick(i, KL=loss.item())
    return student

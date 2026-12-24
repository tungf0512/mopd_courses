"""Chặng 1. Ba phép đo mà cả dự án dùng lại: softmax, cross-entropy và KL.

Bài liên quan: F1, F2, F8.
"""

import torch


def log_softmax(logits):
    """log của softmax theo chiều cuối. Không được tràn số khi logit rất lớn."""
    # >>> Trừ đi số lớn nhất của mỗi hàng, rồi mới lấy exp, cộng lại và lấy log.
    z = logits - logits.max(dim=-1, keepdim=True).values
    return z - z.exp().sum(dim=-1, keepdim=True).log()
    # <<<


def cross_entropy(logits, targets, mask):
    """Loss trung bình trên những vị trí có mask bằng 1.

    logits (B, T, V), targets (B, T) là số thứ tự token đúng, mask (B, T) gồm 0 và 1.
    """
    # >>> Lấy log-xác suất của token đúng ở mỗi vị trí, đổi dấu, rồi chia tổng cho số vị trí được chấm.
    logp = log_softmax(logits).gather(-1, targets[..., None])[..., 0]
    return -(logp * mask).sum() / mask.sum()
    # <<<


def reverse_kl(student_logits, teacher_logits):
    """KL(student || teacher) tại mỗi vị trí, trả về tensor (B, T)."""
    # >>> Trung bình của (log p_student - log p_teacher), tính theo xác suất của student.
    s, t = log_softmax(student_logits), log_softmax(teacher_logits)
    return (s.exp() * (s - t)).sum(-1)
    # <<<

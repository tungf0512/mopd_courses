"""Chặng 6. Đo cho đúng: khoảng tin cậy, và student có quên gì không.

Bài liên quan: F1, A6, MI2.
"""

import math

from common import GROUPS


def interval(right, total):
    """Khoảng tin cậy 95% của tỉ lệ đúng, trả về (thấp, cao), nằm trong [0, 1]."""
    # >>> p = right / total. Sai số chuẩn là căn của p(1 - p)/total. Đi mỗi bên 1,96 sai số chuẩn, rồi chặn trong [0, 1].
    p = right / total
    reach = 1.96 * math.sqrt(p * (1 - p) / total)
    return max(0.0, p - reach), min(1.0, p + reach)
    # <<<


def forgetting(before, after):
    """So hai mô hình trên cùng những đề. before, after là danh sách True/False theo cùng thứ tự.

    Trả về (số đề trước đúng nay sai, số đề trước sai nay đúng).
    """
    # >>> Đi song song hai danh sách bằng zip rồi đếm hai loại.
    lost = sum(a and not b for a, b in zip(before, after))
    gained = sum(b and not a for a, b in zip(before, after))
    return lost, gained
    # <<<


def percent(value):
    return f'{value * 100:.1f}'.replace('.', ',') + '%'


def report(results):
    """results: {tên mô hình: {nhóm: danh sách True/False}}. Trả về bản báo cáo một trang bằng Markdown."""
    lines = ['# Báo cáo: một student học cộng và trừ', '', 'Mọi số đo trên đề giữ kín, mô hình luôn chọn ký tự chắc nhất. Trong ngoặc là khoảng tin cậy 95%.', '',
             '| Mô hình | ' + ' | '.join(f'{g} ({len(GROUPS[g])} đề)' for g in GROUPS) + ' |', '|---' * (len(GROUPS) + 1) + '|']
    for name, groups in results.items():
        cells = []
        for group in GROUPS:
            right = groups[group]
            low, high = interval(sum(right), len(right))
            cells.append(f'{percent(sum(right) / len(right))} ({percent(low)} tới {percent(high)})')
        lines.append(f'| {name} | ' + ' | '.join(cells) + ' |')
    lines += ['', '## Student so với teacher của từng phép tính', '', '| Nhóm đề | Teacher | Teacher đúng, student sai | Teacher sai, student đúng |', '|---|---|---|---|']
    for group in GROUPS:
        teacher = 'teacher cộng' if 'cộng' in group else 'teacher trừ'
        lost, gained = forgetting(results[teacher][group], results['student'][group])
        lines.append(f'| {group} | {teacher} | {lost} | {gained} |')
    lines += ['', '## Bạn viết tiếp', '', '- Student còn yếu nhất ở đâu, và bạn nghĩ vì sao?', '- Nếu chỉ được đổi một thứ rồi chạy lại, bạn đổi gì? Bạn mong thấy số nào thay đổi?', '- Kết quả này chưa cho phép kết luận điều gì?', '']
    return '\n'.join(lines)

"""Phần dùng chung của dự án: đề toán, bảng chữ, cách sinh câu trả lời và cách đo. Bạn không cần sửa file này.

Mỗi đề là một chuỗi như "37+45=". Mô hình viết tiếp từng ký tự, "82.", dấu chấm là kết thúc.
"""

import random
import time

import torch

CHARS = '0123456789+-=.'
STOI = {c: i for i, c in enumerate(CHARS)}
EOS, PAD = STOI['.'], len(CHARS)
VOCAB = len(CHARS) + 1
PROMPT, ANSWER = 6, 4            # "37+45=" và "120." là dài nhất
CONTEXT = PROMPT + ANSWER


def encode(text):
    return [STOI[c] for c in text]


def decode(tokens):
    return ''.join(CHARS[t] if t < PAD else '' for t in tokens)


def problems(op='+', carry=None, low=0, high=99):
    """Mọi đề của một phép tính. carry=True chỉ lấy đề có nhớ (phép trừ: có mượn), False chỉ lấy đề không nhớ."""
    output = []
    for a in range(low, high + 1):
        for b in range(low, high + 1):
            if op == '-' and b > a:
                continue
            has = (a % 10 + b % 10 > 9) if op == '+' else a % 10 < b % 10
            if carry is None or has == carry:
                output.append((f'{a:02d}{op}{b:02d}=', str(a + b if op == '+' else a - b)))
    return output


def split(items, share=.2, seed=0):
    """Chia thành (đề để học, đề giữ kín). Đề giữ kín không bao giờ xuất hiện lúc học."""
    items = sorted(items)
    random.Random(seed).shuffle(items)
    cut = int(len(items) * share)
    return items[cut:], items[:cut]


def batch_of(items):
    """Tensor (số đề, CONTEXT): đề, đáp án, dấu chấm, rồi ký tự đệm."""
    rows = [encode(q + a + '.') for q, a in items]
    return torch.tensor([r + [PAD] * (CONTEXT - len(r)) for r in rows])


@torch.no_grad()
def write_answers(model, prompts, temperature=0.0, generator=None):
    """Mô hình viết tiếp mỗi đề. Trả về tensor (số đề, CONTEXT); sau dấu chấm là ký tự đệm."""
    x = torch.tensor([encode(q) for q in prompts])
    done = torch.zeros(len(x), dtype=torch.bool)
    for _ in range(ANSWER):
        logits = model(x)[:, -1, :PAD]
        if temperature:
            token = torch.multinomial(torch.softmax(logits / temperature, -1), 1, generator=generator)[:, 0]
        else:
            token = logits.argmax(-1)
        token = torch.where(done, PAD, token)
        done |= token == EOS
        x = torch.cat([x, token[:, None]], 1)
    return x


def answer_text(row):
    """Phần trả lời của một hàng, không có dấu chấm. None nếu mô hình chưa viết xong."""
    text = decode(row[PROMPT:].tolist())
    return text[:-1] if text.endswith('.') else None


def right_answers(model, items):
    """Danh sách True/False: mỗi đề đúng hay sai, khi mô hình luôn chọn ký tự chắc nhất."""
    output = []
    for i in range(0, len(items), 1000):
        rows = write_answers(model, [q for q, _ in items[i:i + 1000]])
        output += [answer_text(row) == a for row, (_, a) in zip(rows, items[i:i + 1000])]
    return output


GROUPS = {                       # các nhóm đề giữ kín dùng để đo ở mọi chặng
    'cộng không nhớ': split(problems('+', carry=False))[1],
    'cộng có nhớ': split(problems('+', carry=True))[1],
    'trừ không mượn': split(problems('-', carry=False))[1],
    'trừ có mượn': split(problems('-', carry=True))[1],
}


def scores(model):
    return {name: sum(right := right_answers(model, items)) / len(right) for name, items in GROUPS.items()}


def show_scores(rows):
    """rows: {tên mô hình: {nhóm: tỉ lệ đúng}}"""
    width = max(map(len, rows)) + 2
    print(' ' * width + ''.join(f'{name:>17}' for name in GROUPS))
    for name, row in rows.items():
        print(f'{name:<{width}}' + ''.join(f'{row[g] * 100:>16.1f}%' for g in GROUPS))


class Clock:
    """In tiến độ vài lần trong lúc học."""

    def __init__(self, steps, every=5):
        self.start, self.steps, self.marks = time.time(), steps, {round(steps * i / every) for i in range(1, every + 1)}

    def tick(self, step, **values):
        if step in self.marks:
            print(f'  bước {step:>4}/{self.steps}  ' + '  '.join(f'{k} {v:.3f}' for k, v in values.items()) + f'  ({time.time() - self.start:.0f} giây)', flush=True)

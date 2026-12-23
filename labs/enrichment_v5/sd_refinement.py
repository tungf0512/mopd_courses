"""Tự sửa bài hay lấy thêm mẫu: so bằng cùng số lần gọi model."""
from math import comb
import random

def refine(p0, fix, keep, rounds):
    """fix = P(sai thành đúng), keep = P(đúng vẫn đúng)."""
    out = [p0]
    for _ in range(rounds): out.append(out[-1] * keep + (1 - out[-1]) * fix)
    return out
def ceiling(fix, keep): return fix / (fix + 1 - keep)
cases = {"sửa có thông tin mới (test, tra cứu)": (0.40, 0.98), "tự soi lại, hơi có ích": (0.15, 0.95), "tự soi lại, hay đổi ý": (0.10, 0.80)}
print("khởi đầu đúng 60%")
for name, (fix, keep) in cases.items():
    print(f"  {name:38}", [round(v, 3) for v in refine(0.6, fix, keep, 5)], f"-> giới hạn {ceiling(fix, keep):.3f}")

def vote(p, n):                                  # số phiếu lẻ, chỉ hai đáp án
    return sum(comb(n, k) * p ** k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
print("bỏ phiếu độc lập với p = 0,6:", {n: round(vote(0.6, n), 3) for n in (1, 3, 5, 11)})
print("bỏ phiếu với p = 0,4:        ", {n: round(vote(0.4, n), 3) for n in (1, 3, 5, 11)})

# Cùng ngân sách: một vòng sửa = 1 lần phê bình + 1 lần viết lại
print("lần gọi   tự soi lại (hơi có ích)   bỏ phiếu")
for calls in (1, 3, 5, 11):
    print(f"{calls:7} {refine(0.6, 0.15, 0.95, (calls - 1) // 2)[-1]:18.3f} {vote(0.6, calls):18.3f}")

# Chỉ sửa khi bộ kiểm tra nói sai: giữ được bài đúng
def gated(p, fix, keep, catch, false_alarm):
    wrong = (1 - p) * (catch * fix); lost = p * false_alarm * (1 - keep)
    return p + wrong - lost
print("sửa mọi bài, hay đổi ý:", round(refine(0.6, 0.10, 0.80, 1)[-1], 3), "| chỉ sửa bài bị kiểm tra đánh dấu (bắt 90%, báo nhầm 5%):", round(gated(0.6, 0.10, 0.80, 0.9, 0.05), 3))

# Sai có hệ thống: bỏ phiếu và tự sửa đều không cứu được
rng, n, hits = random.Random(0), 4000, [0, 0]
for _ in range(n):
    hard = rng.random() < 0.35                   # đề mà model luôn nghiêng về cùng một đáp án sai
    p = 0.2 if hard else 0.8154                  # trung bình vẫn đúng 60%
    hits[0] += rng.random() < p
    hits[1] += sum(rng.random() < p for _ in range(11)) > 5
print("lỗi lệ thuộc theo đề: một mẫu %.2f, 11 phiếu %.2f, trong khi công thức độc lập hứa %.2f" % (hits[0] / n, hits[1] / n, vote(0.6, 11)))

assert ceiling(0.10, 0.80) < 0.6 < ceiling(0.15, 0.95) and refine(0.6, 0.10, 0.80, 3)[-1] < 0.6
assert gated(0.6, 0.10, 0.80, 0.9, 0.05) > 0.6 and vote(0.4, 11) < 0.4 and hits[1] / n < vote(0.6, 11)

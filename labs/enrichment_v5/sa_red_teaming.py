"""SA1 · Tỉ lệ tấn công thành công (ASR) là một đường theo số lần thử, và judge có thể tự tạo ra nó.

Mô hình đồ chơi: mỗi lần thử là một lần tung đồng xu lệch, độc lập với các lần khác.
Không có prompt, không có mô hình ngôn ngữ nào ở đây: chỉ có xác suất.
"""
import random

random.seed(7)


def vn(x, digits=1):
    return f"{x:.{digits}f}".replace(".", ",")


def pct(x, digits=1):
    return vn(100 * x, digits) + "%"


def asr(p, k):
    """Xác suất có ít nhất một lần thành công trong k lần thử độc lập."""
    return 1 - (1 - p) ** k


KS = (1, 5, 10, 25, 50, 100)

print("1) Mỗi lần thử thành công 2%. ASR theo số lần thử k")
for k in KS:
    print(f"   k = {k:>3}: {pct(asr(0.02, k))}")
print(f"   Cộng thẳng 50 × 2% sẽ ra 100%, còn kết quả đúng là {pct(asr(0.02, 50))}.")

print("\n2) Cùng trung bình 2% mỗi lần thử, nhưng dồn vào 10 trên 100 hành vi (mỗi hành vi ấy 20%)")
for k in KS:
    mixed = 0.9 * asr(0.0, k) + 0.1 * asr(0.2, k)
    print(f"   k = {k:>3}: đồng đều {pct(asr(0.02, k)):>6} · dồn một chỗ {pct(mixed):>6}")

print("\n3) Mô phỏng lại mục 1 bằng 20.000 lượt tấn công, mỗi lượt 50 lần thử")
runs = 20000
hits = sum(any(random.random() < 0.02 for _ in range(50)) for _ in range(runs))
print(f"   Tỉ lệ lượt có ít nhất một lần thành công: {pct(hits / runs)} (công thức: {pct(asr(0.02, 50))})")

print("\n4) Judge báo nhầm 5% câu từ chối là 'đã vỡ'. Mô hình thật ra không vỡ lần nào.")
for k in (1, 5, 10, 25, 50):
    print(f"   k = {k:>2}: ASR thật 0,0% · ASR đo được {pct(asr(0.05, k))}")
print("   Với judge chỉ báo nhầm 1%:", ", ".join(f"k={k}: {pct(asr(0.01, k))}" for k in (1, 10, 50)))

print("\n5) Một lần thử, judge báo nhầm f = 5% và bỏ sót m = 10%")
f, m = 0.05, 0.10
for a in (0.0, 0.10, 0.30):
    seen = a * (1 - m) + (1 - a) * f
    back = (seen - f) / (1 - m - f)
    print(f"   ASR thật {pct(a):>5} → đo được {pct(seen):>5} → sửa ngược lại {pct(back):>5}")

print("\n6) Thử n lần không vỡ lần nào: p thật có thể lớn tới đâu (cận trên 95%)?")
for n in (5, 40, 100, 300):
    print(f"   n = {n:>3}: p có thể tới {pct(1 - 0.05 ** (1 / n))}")
print(f"   Hành vi có p = 2% vẫn qua trọn 40 lần thử với xác suất {pct(0.98 ** 40)}.")

print("\n7) Người phòng thủ giảm p từ 2% xuống 1%: ASR@k đổi bao nhiêu?")
for k in (1, 50, 200):
    print(f"   k = {k:>3}: {pct(asr(0.02, k))} → {pct(asr(0.01, k))}")

print("\n8) Sửa phòng thủ 20 lần, lần nào cũng thật ra vô ích (ASR thật 20%), rồi giữ bản đẹp nhất")
B, TRY, REAL = 50, 20, 0.20
measure = lambda: sum(random.random() < REAL for _ in range(B)) / B
best = [min(measure() for _ in range(TRY)) for _ in range(4000)]
fresh = [measure() for _ in range(4000)]
print(f"   ASR của bản đẹp nhất trên chính 50 hành vi đã dùng để chọn: trung bình {pct(sum(best) / len(best))}")
print(f"   Cùng bản ấy trên 50 hành vi mới: trung bình {pct(sum(fresh) / len(fresh))}")

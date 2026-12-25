"""IN3 · Can thiệp để biết nhân quả: chép activation, xóa, và steering trên một mô hình đồ chơi."""
from math import exp, hypot
import random

sig = lambda x: 1 / (1 + exp(-x))

# Mô hình đồ chơi: bốn nút giữa A, B, C, D rồi một đầu ra là hiệu logit (đáp án đúng trừ đáp án sai).
# A cộng thẳng vào đầu ra, B và C chỉ có tác dụng khi cùng bật, D không nối tới đầu ra.
CLEAN = {"A": 3.0, "B": 1.0, "C": 1.0, "D": 4.0}
BROKEN = {"A": 2.0, "B": 0.0, "C": 0.0, "D": 0.0}
def out(h): return 1.0 + 0.8 * (h["A"] - 2.0) + 1.2 * h["B"] * h["C"]
def run(base, source=None, nodes=""):
    h = dict(base)
    for n in nodes: h[n] = source[n]
    return out(h)

clean, broken = out(CLEAN), out(BROKEN)
gap = clean - broken
print(f"lần sạch: hiệu logit {clean:.1f} | lần hỏng: {broken:.1f} | khoảng cách {gap:.1f}")

print("\nChép từ lần sạch sang lần hỏng (đo phần hồi phục)")
for nodes in ("A", "B", "C", "D", "BC", "ABC"):
    y = run(BROKEN, CLEAN, nodes)
    print(f"  chép {'+'.join(nodes):5}: hiệu logit {y:.1f}, hồi phục {y - broken:.1f}/{gap:.1f} = {(y - broken) / gap:.0%}")

print("\nChép từ lần hỏng sang lần sạch (đo phần mất đi)")
for nodes in ("A", "B", "C", "D", "BC"):
    y = run(CLEAN, BROKEN, nodes)
    print(f"  gỡ {'+'.join(nodes):5}: hiệu logit {y:.1f}, mất {clean - y:.1f}/{gap:.1f} = {(clean - y) / gap:.0%}")

y00, y10, y01, y11 = broken, run(BROKEN, CLEAN, "B"), run(BROKEN, CLEAN, "C"), run(BROKEN, CLEAN, "BC")
print(f"\nBốn ô của B và C: {y00:.1f}, {y10:.1f}, {y01:.1f}, {y11:.1f} -> phần tương tác {y11 - y10 - y01 + y00:.1f}")
single_gain = sum(run(BROKEN, CLEAN, n) - broken for n in "ABCD") / gap
single_loss = sum(clean - run(CLEAN, BROKEN, n) for n in "ABCD") / gap
print(f"cộng phần hồi phục của từng nút riêng lẻ: {single_gain:.0%} | cộng phần mất của từng nút riêng lẻ: {single_loss:.0%}")

# Gradient tại lần hỏng cho một ước lượng rẻ của phép chép: gradient nhân với (giá trị sạch - giá trị hỏng).
print("\nƯớc lượng bằng gradient tại lần hỏng, so với chép thật")
for n in "ABCD":
    eps = 1e-6
    slope = (out({**BROKEN, n: BROKEN[n] + eps}) - out({**BROKEN, n: BROKEN[n] - eps})) / (2 * eps)
    print(f"  {n}: độ dốc {abs(slope):.1f} x khoảng đổi {CLEAN[n] - BROKEN[n]:.0f} = {abs(slope) * (CLEAN[n] - BROKEN[n]):.1f} | chép thật {run(BROKEN, CLEAN, n) - broken:.1f}")

# Mạch HOẶC: B hoặc C bật là đủ, như một head dự phòng.
either = lambda b, c: 1.0 + 1.2 * max(b, c)
print(f"\nMạch HOẶC: chép B vào lần hỏng hồi phục {either(1, 0) - either(0, 0):.1f} | gỡ B khỏi lần sạch mất {either(1, 1) - either(0, 1):.1f}")

# Ba cách xóa nút A trên lần chạy sạch. Trong dữ liệu, A chỉ nhận giá trị 2 hoặc 3.
mean_a = (CLEAN["A"] + BROKEN["A"]) / 2
print("\nXóa nút A trên lần sạch (A bình thường nằm giữa 2 và 3)")
for name, value in (("về 0", 0.0), (f"về trung bình {mean_a:.1f}", mean_a), ("lấy từ lần hỏng", BROKEN["A"])):
    y = out({**CLEAN, "A": value})
    print(f"  {name:20}: hiệu logit {y:.1f}, mất {(clean - y) / gap:.0%} khoảng cách")

# Steering trên một không gian hai chiều. Vector lái là hiệu hai trung bình.
polite, curt = [(3.0, 2.0), (3.0, 0.0)], [(1.0, 0.0), (1.0, 2.0)]
mean = lambda pts: tuple(sum(p[i] for p in pts) / len(pts) for i in range(2))
v = tuple(a - b for a, b in zip(mean(polite), mean(curt)))
h0 = mean(curt)
print(f"\ntrung bình nhóm lịch sự {mean(polite)}, nhóm cộc lốc {mean(curt)} -> vector lái v = {v}")
def steer(alpha):
    h = (h0[0] + alpha * v[0], h0[1] + alpha * v[1])
    on, fluent = sig(h[0] - 2.0), sig(2.0 * (4.5 - hypot(*h)))   # đúng hướng; còn mạch lạc (độ dài h chưa vượt vùng quen)
    return on, fluent, on * fluent
print("hệ số | đúng hướng | còn mạch lạc | cả hai")
for alpha in (0, 0.5, 1, 1.5, 2, 3):
    on, fluent, both = steer(alpha)
    print(f"  {alpha:<4}|   {on:.2f}     |    {fluent:.2f}      | {both:.2f}")
best = max((k / 4 for k in range(13)), key=lambda a: steer(a)[2])
print(f"liều tốt nhất trên lưới 0,25: hệ số {best}, cả hai = {steer(best)[2]:.2f}")
grid = [(x / 10, y / 10) for x in range(61) for y in range(-20, 31)]
def score(h): return sig(h[0] - 2.0) * sig(2.0 * (4.5 - hypot(*h)))
top = max(grid, key=score)
print(f"dò mọi điểm trên lưới 0,1: tốt nhất ở h = {top}, cả hai = {score(top):.2f}")

# Một cặp prompt chưa phải bằng chứng: 24 cặp, mỗi cặp cho một tỉ lệ hồi phục hơi khác.
rng = random.Random(7)
pairs_a = [0.40 + rng.gauss(0, 0.15) for _ in range(24)]
pairs_d = [0.00 + rng.gauss(0, 0.15) for _ in range(24)]
def interval(xs, draws=4000):
    means = sorted(sum(rng.choice(xs) for _ in xs) / len(xs) for _ in range(draws))
    return means[int(0.025 * draws)], means[int(0.975 * draws)]
print(f"\n24 cặp prompt, chép A: thấp nhất {min(pairs_a):.2f}, cao nhất {max(pairs_a):.2f}, trung bình {sum(pairs_a) / 24:.2f}")
lo, hi = interval(pairs_a); print(f"  khoảng bootstrap 95% của trung bình: [{lo:.2f}; {hi:.2f}]")
lo_d, hi_d = interval(pairs_d)
print(f"đối chứng, chép D: trung bình {abs(sum(pairs_d) / 24):.2f}, khoảng [{lo_d:.2f}; {hi_d:.2f}], cặp cao nhất {max(pairs_d):.2f}")

assert abs(run(BROKEN, CLEAN, "A") - 1.8) < 1e-9 and abs((run(BROKEN, CLEAN, "A") - broken) / gap - 0.4) < 1e-9
assert run(BROKEN, CLEAN, "B") == broken and abs(clean - run(CLEAN, BROKEN, "B") - 1.2) < 1e-9
assert abs(out({**CLEAN, "A": 0.0}) - 0.6) < 1e-9 and v == (2.0, 0.0)
assert lo > 0 and lo_d < 0 < hi_d

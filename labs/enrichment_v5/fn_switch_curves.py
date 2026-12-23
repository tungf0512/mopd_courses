"""Đường cong RL mượt có thể là trung bình của nhiều công tắc bật ở các lúc khác nhau."""
from math import exp, log
import random

def switch(c, at, sharp=6.0):                 # một prompt: gần 0, rồi gần 1, đổi quanh mức compute at
    return 1 / (1 + (at / c) ** sharp)
def population(seed, n=600, centre=0.0, spread=1.0, hopeless=0.3):
    rng = random.Random(seed)
    return [None if rng.random() < hopeless else exp(rng.gauss(centre, spread)) for _ in range(n)]
def curve(prompts, c): return sum(switch(c, a) for a in prompts if a) / len(prompts)

costs = [2 ** (i / 2) for i in range(-8, 11)]
mix = population(0)
data = [(c, curve(mix, c)) for c in costs]
print("compute   trung bình   prompt đã bật (>0,9)   đang chuyển (0,1–0,9)")
for c, y in data[::3]:
    v = [switch(c, a) if a else 0.0 for a in mix]
    print(f"{c:7.2f} {y:11.3f} {sum(x > 0.9 for x in v) / len(v):17.1%} {sum(0.1 < x < 0.9 for x in v) / len(v):20.1%}")

# Khớp R(C) = A / (1 + (Cmid/C)^B), R0 = 0, bằng quét lưới; A tối ưu có công thức đóng
def fit(points):
    best = None
    for b in [0.4 + 0.05 * i for i in range(53)]:
        for m in [2 ** (-5 + 0.1 * i) for i in range(111)]:
            s = [1 / (1 + (m / c) ** b) for c, _ in points]
            a = min(1.0, sum(x * y for x, (_, y) in zip(s, points)) / sum(x * x for x in s))
            e = sum((a * x - y) ** 2 for x, (_, y) in zip(s, points))
            if best is None or e < best[0]: best = e, a, b, m
    return best[1:]
full, early = fit(data), fit([p for p in data if p[0] <= 1.0])
print("khớp toàn bộ : A %.2f, B %.2f, Cmid %.2f" % full)
print("khớp nửa đầu : A %.2f, B %.2f, Cmid %.2f (tỉ lệ giải được thật là %.2f)" % (*early, sum(a is not None for a in mix) / len(mix)))

# Cùng thuật toán (cùng công tắc), đổi trộn đề
for name, kw in (("đề đồng đều", dict(spread=0.4)), ("đề phân tán", dict(spread=1.6)), ("ít đề bất khả", dict(hopeless=0.1))):
    pts = [(c, curve(population(1, **kw), c)) for c in costs]
    print(f"{name:14}: A %.2f, B %.2f, Cmid %.2f" % fit(pts))

# Nhiễu khi khớp sớm: lặp lại với nhiễu đo của 256 đề
rng, spreadA = random.Random(5), []
for _ in range(12):
    noisy = [(c, y + rng.gauss(0, (y * (1 - y) / 256) ** 0.5)) for c, y in data if c <= 1.0]
    spreadA.append(fit(noisy)[0])
print("A ước lượng từ nửa đầu có nhiễu: từ %.2f tới %.2f" % (min(spreadA), max(spreadA)))
assert abs(full[0] - 0.7) < 0.05 and max(spreadA) - min(spreadA) > 0.1

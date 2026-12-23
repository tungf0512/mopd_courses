"""Score, công thức Tweedie, denoising score matching và điểm mù của Langevin."""
from math import exp, log, sqrt, tanh
import random

def logp(x, s, w=(0.5, 0.5), at=(-1.0, 1.0)):
    return log(sum(p * exp(-0.5 * ((x - m) / s) ** 2) for p, m in zip(w, at)))
def score(x, s, **k): return (logp(x + 1e-5, s, **k) - logp(x - 1e-5, s, **k)) / 2e-5

print("dữ liệu là hai điểm -1 và +1, cộng nhiễu sigma")
for s in (0.5, 1.0, 2.0):
    x = 0.5
    print(f"  sigma {s}: Tweedie x + s²·score = {x + s * s * score(x, s):.4f} | trung bình hậu nghiệm tanh(x/s²) = {tanh(x / s / s):.4f}")

# DSM: hồi quy theo -eps/s, mục tiêu có nhiễu nhưng trung bình có điều kiện đúng bằng score
rng, s, hits = random.Random(2), 1.0, []
for _ in range(400000):
    x0, e = rng.choice((-1.0, 1.0)), rng.gauss(0, 1)
    if abs(x0 + s * e - 0.5) < 0.05: hits.append(-e / s)
avg = sum(hits) / len(hits)
sd = sqrt(sum((h - avg) ** 2 for h in hits) / len(hits))
print(f"DSM quanh x = 0,5: {len(hits)} mục tiêu, trung bình {avg:+.3f}, độ lệch chuẩn {sd:.3f} | score thật {score(0.5, s):+.3f}")

# Hai cụm xa nhau, tỉ lệ 80/20: score gần mỗi cụm gần như không biết tỉ lệ
far = dict(at=(-4.0, 4.0))
print("score tại x = 3,5 khi tỉ lệ 80/20 và 20/80:", round(score(3.5, 0.5, w=(0.8, 0.2), **far), 6), round(score(3.5, 0.5, w=(0.2, 0.8), **far), 6))

def exact(x, s, w, at):
    e = [p * exp(-0.5 * ((x - m) / s) ** 2 + 0.5 * min(((x - n) / s) ** 2 for n in at)) for p, m in zip(w, at)]
    return sum(a * (m - x) for a, m in zip(e, at)) / sum(e) / s / s
def langevin(levels, steps, n=600, w=(0.8, 0.2), at=(-4.0, 4.0)):
    rng, right = random.Random(0), 0
    for _ in range(n):
        x = rng.gauss(0, sqrt(levels[0] ** 2 + 16))
        for s in levels:
            h = 0.1 * s * s
            for _ in range(steps): x += h * exact(x, s, w, at) + sqrt(2 * h) * rng.gauss(0, 1)
        right += x > 0
    return right / n
one = langevin([0.5], 160)
many = langevin([8, 5, 3.2, 2, 1.25, 0.8, 0.5, 0.5], 20)
print(f"tỉ lệ rơi vào cụm phải (đúng là 0,20): một mức nhiễu {one:.2f} | nhiễu giảm dần {many:.2f}")

assert abs(0.5 + score(0.5, 1.0) - tanh(0.5)) < 1e-4 and abs(avg - score(0.5, 1.0)) < 0.03
assert one > 0.4 and many < 0.3

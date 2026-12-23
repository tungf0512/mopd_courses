"""Phần thưởng 0/1 trong một nhóm: nửa kéo lên, nửa đẩy xuống, và nhóm im lặng."""
from math import exp, log, sqrt
import random

n = 8
for k in (0, 1, 2, 4, 8):
    m = k / n; sd = sqrt(m * (1 - m))
    print(f"{k}/8 đúng: câu đúng {(1 - m) / sd if sd else 0:+.2f}, câu sai {-m / sd if sd else 0:+.2f}, tổng lực kéo lên {k * (1 - m) / sd if sd else 0:.2f}")

def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; return [v / sum(e) for v in e]
RIGHT = 0
def reward(i, kind, group):
    r = float(i == RIGHT)
    if kind == "đúng": return r
    if kind == "sai": return r - 1
    if kind == "cả hai": return 2 * r - 1
    return r - sum(j == RIGHT for j in group) / len(group)

# Kỳ vọng chính xác: ba cách chấm cho cùng một gradient, chỉ khác phương sai
p = [0.17, 0.35] + [0.48 / 6] * 6
def moments(value):
    grad = [sum(p[i] * value(i) * ((i == a) - p[a]) for i in range(8)) for a in range(8)]
    second = sum(p[i] * value(i) ** 2 * sum(((i == a) - p[a]) ** 2 for a in range(8)) for i in range(8))
    return grad, second - sum(g * g for g in grad)
for name, value in (("chỉ đúng", lambda i: float(i == 0)), ("chỉ sai", lambda i: float(i == 0) - 1), ("cả hai (một nửa)", lambda i: (i == 0) - 0.5), ("trừ trung bình", lambda i: (i == 0) - p[0])):
    g, var = moments(value)
    print(f"{name:17}: gradient vào câu đúng {g[0]:.4f}, phương sai một mẫu {var:.3f}")

# Bước hữu hạn, nhóm 8: xác suất câu đúng sau 60 cập nhật
def train(kind, seed, lr=3.0, steps=60):
    rng, z = random.Random(seed), [log(v) for v in p]
    for _ in range(steps):
        q = softmax(z); group = rng.choices(range(8), q, k=n); g = [0.0] * 8
        for i in group:
            w = reward(i, kind, group) / n
            for a in range(8): g[a] += w * ((i == a) - q[a])
        z = [a + lr * b for a, b in zip(z, g)]
    return softmax(z)[RIGHT]
result = {k: [train(k, s) for s in range(200)] for k in ("trừ trung bình", "đúng", "sai", "cả hai")}
for k, v in result.items():
    print(f"{k:15}: trung bình {sum(v) / 200:.2f}, số lần kẹt dưới 10%: {sum(x < 0.1 for x in v)}/200")

# Cái bẫy đồng nhất: phạt bao nhiêu cũng vô ích khi cả nhóm cùng gian lận
def advantages(rewards):
    m = sum(rewards) / len(rewards); sd = sqrt(sum((r - m) ** 2 for r in rewards) / len(rewards))
    return [round((r - m) / sd, 2) if sd else 0.0 for r in rewards]
print("cả nhóm chép sai, phạt -3 :", advantages([-3.0] * 8))
print("một câu làm thật, phạt -3 :", advantages([-3.0] * 7 + [1.0])[-2:], "| phạt -30:", advantages([-30.0] * 7 + [1.0])[-2:])
silent = {c: c ** 8 + (1 - c) ** 8 for c in (0.5, 0.8, 0.92, 0.97)}
print("tỉ lệ nhóm im lặng theo tỉ lệ chép:", {c: round(v, 3) for c, v in silent.items()})

grads = [moments(v)[0][0] for v in (lambda i: float(i == 0), lambda i: float(i == 0) - 1)]
assert abs(grads[0] - grads[1]) < 1e-12
assert advantages([-3.0] * 7 + [1.0]) == advantages([-30.0] * 7 + [1.0]) and set(advantages([-3.0] * 8)) == {0.0}

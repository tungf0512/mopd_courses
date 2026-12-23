"""RL cho flow model: ODE không có xác suất, SDE thì có và giữ nguyên marginal."""
from math import exp, sqrt
import random

# Dữ liệu một chiều N(M, S²); t = 1 là nhiễu, t = 0 là dữ liệu: x_t = (1-t)·x0 + t·eps
M, S = 1.0, 0.4
var = lambda t: (1 - t) ** 2 * S * S + t * t
def velocity(x, t, shift=0.0):                  # E[eps - x0 | x_t], shift là tham số học
    d = x - (1 - t) * M
    return d * (t - (1 - t) * S * S) / var(t) - M - shift
def step(x, t, dt, a, shift, noise):            # một bước Flow-GRPO, đi lùi: dt < 0
    v = velocity(x, t, shift); sig = a * sqrt(t / (1 - t))
    mean = x + (v + sig * sig / (2 * t) * (x + (1 - t) * v)) * dt
    return mean + sig * sqrt(-dt) * noise, mean, sig * sqrt(-dt)

def rollout(rng, a, shift, steps=40, hi=0.98):
    ts = [hi * (1 - i / steps) for i in range(steps + 1)]
    x, trace = (1 - hi) * M + sqrt(var(hi)) * rng.gauss(0, 1), []
    for t, u in zip(ts, ts[1:]):
        new, mean, sd = step(x, t, u - t, a, shift, rng.gauss(0, 1))
        trace.append((x, t, u - t, new, mean, sd)); x = new
    return x, trace
spread = {}
for a in (0.0, 0.5, 1.0):
    rng = random.Random(0); xs = [rollout(rng, a, 0, 80)[0] for _ in range(3000)]
    m = sum(xs) / len(xs); spread[a] = m, sqrt(sum((x - m) ** 2 for x in xs) / len(xs))
    print(f"a = {a}: mean {m:.3f}, sd {spread[a][1]:.3f} (đích {M}, {S})")

A, SHIFT, rng = 0.7, 0.0, random.Random(3)
def dlogp(trace, h=1e-4):                      # tổng log-prob Gaussian từng bước, đạo hàm theo shift
    total = 0.0
    for x, t, dt, new, mean, sd in trace:
        dmean = (step(x, t, dt, A, SHIFT + h, 0)[1] - step(x, t, dt, A, SHIFT - h, 0)[1]) / (2 * h)
        total += (new - mean) / sd ** 2 * dmean
    return total

reward = lambda x: exp(-(x - 1.8) ** 2 / 0.18)  # thích kết quả gần 1,8
log_ = []
for it in range(81):
    group = [rollout(rng, A, SHIFT, steps=10) for _ in range(64)]
    r = [reward(x) for x, _ in group]; mean = sum(r) / len(r)
    sd = sqrt(sum((v - mean) ** 2 for v in r) / len(r)) + 1e-6
    g = sum((v - mean) / sd * dlogp(tr) for v, (_, tr) in zip(r, group)) / len(r)
    if it % 20 == 0:
        print(f"vòng {it:2}: shift {SHIFT:+.2f}, phần thưởng {mean:.2f}, mẫu trung bình {sum(x for x, _ in group) / 64:.2f}")
    log_.append(mean); SHIFT += 0.05 * max(-1, min(1, g))
print("a = 0 thì sd mỗi bước =", step(1.0, 0.5, -0.1, 0.0, 0, 0)[2], "nên không có log-prob để nhân với phần thưởng")
assert step(1.0, 0.5, -0.1, 0.0, 0, 0)[2] == 0
assert all(abs(m - M) < 0.05 and abs(s - S) < 0.05 for m, s in spread.values())
assert sum(log_[-5:]) > 2 * sum(log_[:5])

"""Vận chuyển xác suất trong một chiều: vận tốc, mật độ và phương trình liên tục."""
from math import exp, log, pi, sqrt
import random

mean = lambda t: 2 * t                      # đường đi của N(0,1) tới N(2, 0.5²)
std = lambda t: 1 - 0.5 * t
velocity = lambda x, t: 2 - 0.5 * (x - mean(t)) / std(t)
density = lambda x, t: exp(-0.5 * ((x - mean(t)) / std(t)) ** 2) / (std(t) * sqrt(2 * pi))

def euler(x, steps):                        # đi theo dòng, đồng thời cộng dồn -div v
    logp, dt = log(density(x, 0)), 1 / steps
    for i in range(steps):
        t = i * dt
        x, logp = x + dt * velocity(x, t), logp + dt * 0.5 / std(t)
    return x, logp

for x0 in (-1.0, 0.0, 1.5):
    x1, logp = euler(x0, 1000)
    print(f"x0 {x0:+.1f} -> x1 {x1:+.4f} (công thức {2 + 0.5 * x0:+.4f}) | log p theo dòng {logp:.4f}, mật độ đích {log(density(x1, 1)):.4f}")

# Phương trình liên tục: d p/dt + d(p v)/dx = 0
h, worst = 1e-4, 0.0
for i in range(-20, 41):
    x, t = i / 10, 0.4
    dt_p = (density(x, t + h) - density(x, t - h)) / (2 * h)
    dx_pv = (density(x + h, t) * velocity(x + h, t) - density(x - h, t) * velocity(x - h, t)) / (2 * h)
    worst = max(worst, abs(dt_p + dx_pv))
print("sai số lớn nhất của phương trình liên tục: %.1e" % worst)

# Hai trường vận tốc khác nhau, cùng một phân phối tại mọi thời điểm
rng = random.Random(0)
cloud = [(rng.gauss(0, 1), rng.gauss(0, 1)) for _ in range(20000)]
def rotate(p, steps=200):
    x, y = p
    for _ in range(steps):                  # vận tốc (-y, x): xoay tròn đám mây
        x, y = x - y / steps, y + x / steps
    return x, y
spun = [rotate(p, 50) for p in cloud[:4000]]
var = sum(x * x for x, _ in spun) / len(spun)
move = sum(sqrt((a - c) ** 2 + (b - d) ** 2) for (a, b), (c, d) in zip(cloud, spun)) / len(spun)
print(f"xoay đám mây tròn: mỗi điểm đi {move:.2f} đơn vị, phương sai theo x vẫn {var:.2f}")

assert abs(euler(1.5, 1000)[0] - 2.75) < 1e-3 and worst < 1e-5
assert abs(euler(0.0, 4000)[1] - log(density(2, 1))) < 1e-3
assert move > 0.9 and abs(var - 1) < 0.08

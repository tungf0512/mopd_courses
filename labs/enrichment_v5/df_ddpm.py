"""DDPM: nhảy thẳng tới bước t, hậu nghiệm một bước, và ba cách đặt mục tiêu."""
from math import exp, sqrt, pi

g = lambda x, m, v: exp(-0.5 * (x - m) ** 2 / v) / sqrt(2 * pi * v)
prev, beta = 0.90, 0.20                     # alpha-bar trước đó và nhiễu của bước t
alpha, now = 1 - beta, prev * (1 - beta)
x0, xt = 1.0, 0.4
print(f"alpha-bar: {prev} -> {now:.2f}")

mean = sqrt(prev) * beta / (1 - now) * x0 + sqrt(alpha) * (1 - prev) / (1 - now) * xt
var = beta * (1 - prev) / (1 - now)
grid = [i / 2000 for i in range(-8000, 8001)]
w = [g(x, sqrt(prev) * x0, 1 - prev) * g(xt, sqrt(alpha) * x, beta) for x in grid]
m = sum(a * b for a, b in zip(grid, w)) / sum(w)
v = sum((a - m) ** 2 * b for a, b in zip(grid, w)) / sum(w)
print(f"hậu nghiệm q(x_t-1 | x_t, x0): công thức {mean:.4f}, {var:.4f} | cộng lưới Bayes {m:.4f}, {v:.4f}")

# Cùng một xt đổi qua lại giữa epsilon, x0 và v
eps = (xt - sqrt(now) * x0) / sqrt(1 - now)
vel = sqrt(now) * eps - sqrt(1 - now) * x0
print(f"epsilon {eps:.4f} | v {vel:.4f} | dựng lại x0 từ v {sqrt(now) * xt - sqrt(1 - now) * vel:.4f}")

print("alpha-bar   SNR      sai x0 khi epsilon sai 0,1    khi v sai 0,1")
for a in (0.99, 0.72, 0.5, 0.1, 0.01, 0.0001):
    print(f"{a:7}  {a / (1 - a):9.4f}  {0.1 * sqrt((1 - a) / a):18.3f} {0.1 * sqrt(1 - a):18.3f}")

# Lịch nhiễu tuyến tính của DDPM: 1000 bước, beta từ 1e-4 tới 0,02
bar, marks = 1.0, {}
for t in range(1, 1001):
    bar *= 1 - (1e-4 + (0.02 - 1e-4) * (t - 1) / 999)
    if t in (100, 250, 500, 750, 1000): marks[t] = bar
print("tín hiệu còn lại sqrt(alpha-bar):", {t: round(sqrt(b), 4) for t, b in marks.items()})
# Loss đơn giản bỏ hệ số đứng trước: hệ số đó lớn ở bước ít nhiễu
def weight(t):
    b = lambda s: 1e-4 + (0.02 - 1e-4) * (s - 1) / 999
    bar = 1.0
    for s in range(1, t + 1): bar *= 1 - b(s)
    return b(t) ** 2 / (2 * b(t) * (1 - b(t)) * (1 - bar))
print("hệ số ELBO trước |sai epsilon|²:", {t: round(weight(t), 4) for t in (2, 10, 100, 500, 1000)})

assert abs(mean - m) < 1e-4 and abs(var - v) < 1e-4
assert abs(sqrt(now) * xt - sqrt(1 - now) * vel - x0) < 1e-12
assert marks[1000] < 5e-5 and weight(2) > 20 * weight(1000)

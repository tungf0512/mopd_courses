"""SGD có nhiễu trên parabol, lịch cosine và gradient noise scale."""
from math import ceil, cos, log, pi
import random


def noise_floor(eta, c=1.0, s2=1.0):
    return eta * s2 / (c * (2 - eta * c))


for eta in (0.1, 0.01):
    steps = ceil(log(0.01) / log(1 - eta))
    print(f"eta={eta}: phương sai nền {noise_floor(eta):.4f}, quên 99% sau {steps} bước")

# Đối chiếu bằng mô phỏng ngắn
rng = random.Random(1)
theta, total, count = 0.0, 0.0, 0
for t in range(60_000):
    theta -= 0.1 * (theta + rng.gauss(0, 1))
    if t > 500:
        total += theta * theta
        count += 1
print("mô phỏng eta=0.1:", round(total / count, 4))


def cosine(u, high=3e-4, low=3e-5):
    return low + 0.5 * (high - low) * (1 + cos(pi * u))


print("cosine tại 0, 0.5, 0.6, 1:", [f"{cosine(u):.3g}" for u in (0, 0.5, 0.6, 1)])

b_noise = 400 / 0.04
for b in (1_000, 10_000, 100_000):
    print(f"B={b}: số bước ×{1 + b_noise / b:.1f}, số mẫu ×{(b + b_noise) / b_noise:.1f} so với tối thiểu")

assert round(noise_floor(0.1), 4) == 0.0526 and round(noise_floor(0.01), 4) == 0.0050
assert ceil(log(0.01) / log(0.9)) == 44 and ceil(log(0.01) / log(0.99)) == 459
assert abs(total / count - noise_floor(0.1)) < 0.003
assert abs(cosine(0.5) - 1.65e-4) < 1e-12 and round(b_noise) == 10_000

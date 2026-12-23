"""Flow matching: hồi quy theo vận tốc của từng cặp vẫn ra đúng vận tốc chung."""
from math import exp, sqrt, tanh
import random

# nguồn N(0,1), đích là hai điểm -1 và +1, đường thẳng x_t = (1-t)·x0 + t·x1
target = lambda x, t: tanh(t * x / (1 - t) ** 2)            # E[x1 | x_t = x]
velocity = lambda x, t: (target(x, t) - x) / (1 - t)
print("t = 0,5, x = 0,2: E[x1|x] = %.4f, vận tốc chung = %.4f" % (target(0.2, 0.5), velocity(0.2, 0.5)))

rng, left = random.Random(0), []
for _ in range(400000):
    x0, x1 = rng.gauss(0, 1), rng.choice((-1.0, 1.0))
    if abs(0.5 * x0 + 0.5 * x1 - 0.2) < 0.02: left.append((x1 - x0, x1))
avg = sum(u for u, _ in left) / len(left)
up = [u for u, x1 in left if x1 > 0]; down = [u for u, x1 in left if x1 < 0]
print(f"trong {len(left)} cặp đi qua đó: {len(up) / len(left):.2f} có vận tốc quanh {sum(up) / len(up):+.2f}, còn lại quanh {sum(down) / len(down):+.2f}, trung bình {avg:+.3f}")

# Loss tối thiểu không bằng 0: phần dư là phương sai của u quanh trung bình
def floor(t, n=60000):
    rng, s = random.Random(1), 0.0
    for _ in range(n):
        x0, x1 = rng.gauss(0, 1), rng.choice((-1.0, 1.0))
        s += (x1 - x0 - velocity((1 - t) * x0 + t * x1, t)) ** 2
    return s / n
print("loss nhỏ nhất có thể theo t:", {t: round(floor(t), 3) for t in (0.0, 0.2, 0.5, 0.8)})

# Gradient theo tham số a của model a·x: hai loss lệch nhau một hằng số
def grads(a, t=0.5, n=200000):
    rng, cfm, fm = random.Random(4), 0.0, 0.0
    for _ in range(n):
        x0, x1 = rng.gauss(0, 1), rng.choice((-1.0, 1.0))
        x = (1 - t) * x0 + t * x1
        cfm += 2 * (a * x - (x1 - x0)) * x / n
        fm += 2 * (a * x - velocity(x, t)) * x / n
    return cfm, fm
c, f = grads(0.7)
print(f"gradient theo a: từ từng cặp {c:+.3f}, từ vận tốc chung {f:+.3f}")

def generate(x, steps=200):
    for i in range(steps):
        x += velocity(x, i / steps) / steps
    return x
print("đi theo vận tốc chung:", {x: round(generate(x), 3) for x in (-1.5, -0.2, 0.2, 1.5)})

assert abs(velocity(0.2, 0.5) - 0.3599) < 1e-3 and abs(avg - velocity(0.2, 0.5)) < 0.06
assert abs(c - f) < 0.03 and abs(floor(0.0) - 1) < 1e-6
assert abs(generate(0.2) - 1) < 0.02 and abs(generate(-0.2) + 1) < 0.02

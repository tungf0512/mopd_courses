"""Cùng marginal, hai kiểu lấy mẫu: ODE tất định và SDE có nhiễu."""
from math import exp, sqrt
import random

# Nhiễu cộng dồn x = x0 + s·eps; dữ liệu: -1 (70%) và +1 (30%), mỗi cụm rộng 0,2
W, AT, S0 = (0.7, 0.3), (-1.0, 1.0), 0.2
def score(x, s):
    v = s * s + S0 * S0
    d = [(x - m) ** 2 / (2 * v) for m in AT]; b = min(d)
    e = [w * exp(b - a) for w, a in zip(W, d)]
    return sum(a * (m - x) for a, m in zip(e, AT)) / sum(e) / v

def sample(steps, lam, n=3000, bias=0.0, top=6.0, low=0.02, seed=0):
    rng, out = random.Random(seed), []
    ladder = [(top ** (1 / 3) + i / steps * (low ** (1 / 3) - top ** (1 / 3))) ** 3 for i in range(steps + 1)]
    for _ in range(n):
        x = rng.gauss(-0.4, top)
        for a, b in zip(ladder, ladder[1:]):
            dv = a * a - b * b                      # lượng phương sai bị rút đi
            x += (1 + lam ** 2) / 2 * dv * (score(x, a) + bias / a) + lam * sqrt(dv) * rng.gauss(0, 1)
        out.append(x)
    return out
def stats(xs):
    m = sum(xs) / len(xs)
    return sum(x > 0 for x in xs) / len(xs), m, sqrt(sum((x - m) ** 2 for x in xs) / len(xs))

true_sd = sqrt(1 - 0.4 ** 2 + S0 ** 2)
print(f"đích: phải 0,30 | trung bình -0,40 | độ lệch chuẩn {true_sd:.2f}")
R = {}
for steps in (4, 10, 40, 120):
    for lam in (0.0, 1.0):
        R[steps, lam] = stats(sample(steps, lam))
        print(f"  {steps:3} bước, {'ODE' if lam == 0 else 'SDE'}: phải {R[steps, lam][0]:.2f} | trung bình {R[steps, lam][1]:+.2f} | độ lệch chuẩn {R[steps, lam][2]:.2f}")

# Tất định: cùng nhiễu đầu cho cùng kết quả; SDE thì không
def path(x, lam, seed, steps=60):
    rng = random.Random(seed)
    ladder = [6.0 * (0.02 / 6.0) ** (i / steps) for i in range(steps + 1)]
    for a, b in zip(ladder, ladder[1:]):
        dv = a * a - b * b
        x += (1 + lam ** 2) / 2 * dv * score(x, a) + lam * sqrt(dv) * rng.gauss(0, 1)
    return round(x, 2)
print("cùng điểm đầu 1,0 | ODE:", [path(1.0, 0, k) for k in range(4)], "| SDE:", [path(1.0, 1, k) for k in range(4)])

# Nếu x đang lệch, SDE quên lệch dần còn ODE mang theo
def recover(lam, shift, n=1500):
    rng, total = random.Random(9), 0.0
    ladder = [1.0 * (0.05 / 1.0) ** (i / 60) for i in range(61)]
    for _ in range(n):
        x = rng.gauss(0, sqrt(1 + 1)) + shift       # dữ liệu N(0,1): marginal ở s=1 là N(0,2)
        for a, b in zip(ladder, ladder[1:]):
            dv = a * a - b * b
            x += (1 + lam ** 2) / 2 * dv * (-x / (1 + a * a)) + lam * sqrt(dv) * rng.gauss(0, 1)
        total += x
    return total / n
print("dịch điểm giữa chừng +1,0, còn lại ở cuối: ODE %.2f, SDE %.2f" % (recover(0, 1.0), recover(1, 1.0)))

assert abs(R[120, 0.0][0] - 0.3) < 0.04 and abs(R[120, 1.0][0] - 0.3) < 0.04
assert len({path(1.0, 0, k) for k in range(4)}) == 1 < len({path(1.0, 1, k) for k in range(4)})
assert recover(1, 1.0) < recover(0, 1.0)

"""Cặp có ích và vòng lặp preference với judge không hoàn hảo."""


def informative(p, n=2):
    return 1 - p**n - (1 - p) ** n


def iterate(p, accuracy, rounds):
    path = [p]
    for _ in range(rounds):
        p = p * p + 2 * p * (1 - p) * accuracy
        path.append(p)
    return path


for p in (0.5, 0.95, 0.02):
    print(f"p={p}: cặp có ích {informative(p):.3f}, nhóm 8 câu {informative(p, 8):.3f}")
for a in (1.0, 0.5, 0.4):
    print(f"judge đúng {a:.0%}:", [round(x, 3) for x in iterate(0.2, a, 4)])

# Tham chiếu di động: nhân exp(r/beta) sau mỗi vòng
from math import exp

start, reward = [0.5, 0.3, 0.2], [0.0, 0.1, 0.3]


def tilt(probs, beta):
    raw = [p * exp(r / beta) for p, r in zip(probs, reward)]
    return [x / sum(raw) for x in raw]


moving = start
for _ in range(10):
    moving = tilt(moving, 1.0)
once = tilt(start, 0.1)
print("10 vòng beta=1 :", [round(x, 4) for x in moving])
print("1 lần beta=0.1:", [round(x, 4) for x in once])

assert [round(x, 3) for x in iterate(0.2, 1, 4)] == [0.2, 0.36, 0.59, 0.832, 0.972]
assert round(iterate(0.2, 0.4, 1)[1], 3) == 0.168 and abs(iterate(0.2, 0.5, 9)[-1] - 0.2) < 1e-12
assert round(informative(0.95), 3) == 0.095 and round(informative(0.95, 8), 3) == 0.337
assert round(informative(0.02), 3) == 0.039
assert max(abs(a - b) for a, b in zip(moving, once)) < 1e-12

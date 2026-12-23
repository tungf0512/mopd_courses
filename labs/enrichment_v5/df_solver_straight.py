"""Số bước, bậc của solver và đường thẳng: vì sao một bước Euler ra trung bình."""
from math import tanh
from statistics import NormalDist

target = lambda x, t: tanh(t * x / (1 - t) ** 2)
velocity = lambda x, t: (target(x, t) - x) / (1 - t)
starts = [NormalDist().inv_cdf((i + 0.5) / 400) for i in range(400)]

def euler(x, n):
    for i in range(n): x += velocity(x, i / n) / n
    return x
def heun(x, n):                               # hai lần gọi mạng mỗi bước, bước cuối dùng Euler
    for i in range(n):
        a = velocity(x, i / n); y = x + a / n
        x = y if i == n - 1 else x + (a + velocity(y, (i + 1) / n)) / (2 * n)
    return x
def distance(xs):                              # W1 tới hai điểm -1 và +1, mỗi bên một nửa
    xs = sorted(xs); half = len(xs) // 2
    return (sum(abs(x + 1) for x in xs[:half]) + sum(abs(x - 1) for x in xs[half:])) / len(xs)

print("lần gọi mạng | Euler W1 | Heun W1")
E, H = {}, {}
for n in (1, 2, 4, 8, 16, 32, 64):
    E[n] = distance([euler(x, n) for x in starts])
    if n % 2 == 0: H[n] = distance([heun(x, n // 2) for x in starts])
    print(f"{n:12} | {E[n]:8.4f} | " + (f"{H[n]:.4f}" if n in H else "-"))
print("một bước Euler đưa mọi điểm tới", {round(euler(x, 1), 6) for x in starts})

# Độ cong: chênh giữa vận tốc trên đường đi và dây cung nối hai đầu
def bend(x0, step, n=400):
    x, path = x0, []
    for i in range(n):
        v = step(x, i / n); path.append(v); x += v / n
    chord = x - x0
    return sum((v - chord) ** 2 for v in path) / n
curve = sum(bend(x, velocity) for x in starts[::20]) / 20
sign = lambda x: 1.0 if x > 0 else -1.0

# Reflow: ghép lại mỗi x0 với điểm mà chính nó đi tới, rồi nối thẳng
pairs = [(x, sign(euler(x, 200))) for x in starts]
print(f"độ cong trung bình trước reflow: {curve:.3f}")
one_step = [x + (y - x) for x, y in pairs]
print("sau reflow, một bước Euler: W1 =", round(distance(one_step), 6))
cost = lambda ps: sum((a - b) ** 2 for a, b in ps) / len(ps)
independent = sum((x - y) ** 2 for x in starts for y in (-1, 1)) / (2 * len(starts))
print(f"quãng đường bình phương: ghép ngẫu nhiên {independent:.3f}, sau reflow {cost(pairs):.3f}")
crossing = sum((a - c) * (b - d) < 0 for i, (a, b) in enumerate(pairs) for c, d in pairs[:i])
print("số cặp đường cắt nhau sau reflow:", crossing)

assert {round(euler(x, 1), 6) for x in starts} == {0.0} and abs(E[1] - 1) < 1e-9
assert E[64] < E[8] < E[2] and distance(one_step) < 1e-9 and crossing == 0 and curve > 0.05

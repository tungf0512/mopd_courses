"""Guidance: đẩy theo lớp mạnh hơn không lấy mẫu từ phân phối mà ta tưởng."""
from math import exp, log, sqrt
from statistics import NormalDist

S = 0.5                                        # hai lớp N(-1, S²) và N(+1, S²), mỗi lớp 50%
def scores(x, s):
    v = S * S + s * s
    r = 1 / (1 + exp(-max(-60, min(60, 2 * x / v))))    # P(lớp + | x)
    return (1 - x) / v, ((1 - x) * r + (-1 - x) * (1 - r)) / v
def guided(x, w, steps=300, top=12.0, low=0.005):
    ladder = [(top ** .25 + i / steps * (low ** .25 - top ** .25)) ** 4 for i in range(steps + 1)]
    for a, b in zip(ladder, ladder[1:]):
        c, u = scores(x, a)
        x += (a * a - b * b) / 2 * (u + w * (c - u))
    return x
starts = [12.0 * NormalDist().inv_cdf((i + 0.5) / 400) for i in range(400)]

# Đích "tưởng tượng": p(x|c)^w · p(x)^(1-w), tính bằng cộng lưới
grid = [i / 500 for i in range(-1500, 4001)]
def tilted(w):
    lw = []
    for x in grid:
        a, b = -(x - 1) ** 2 / (2 * S * S), -(x + 1) ** 2 / (2 * S * S)
        mix = max(a, b) + log((1 + exp(-abs(a - b))) / 2)
        lw.append(w * a + (1 - w) * mix)
    top = max(lw); p = [exp(l - top) for l in lw]; z = sum(p)
    m = sum(x * q for x, q in zip(grid, p)) / z
    return m, sqrt(sum((x - m) ** 2 * q for x, q in zip(grid, p)) / z)

print("w     | mẫu guided: mean, sd | phân phối nghiêng: mean, sd | sai lớp")
R = {}
for w in (0, 1, 2, 4, 8):
    xs = [guided(x, w) for x in starts]
    m = sum(xs) / len(xs); sd = sqrt(sum((x - m) ** 2 for x in xs) / len(xs))
    R[w] = m, sd, *tilted(w)
    print(f"{w:5} | {m:+.3f}, {sd:.3f}        | {R[w][2]:+.3f}, {R[w][3]:.3f}               | {sum(x < 0 for x in xs) / len(xs):.1%}")

c, u = scores(0.0, 1.0)
print(f"tại x = 0, sigma = 1: score có điều kiện {c:.2f}, không điều kiện {u:.2f}, w = 4 cho {u + 4 * (c - u):.2f}")
assert abs(R[1][0] - 1) < 0.05 and abs(R[1][1] - S) < 0.05 and abs(R[0][0]) < 0.05
assert R[8][0] > R[2][0] > R[1][0] and R[8][1] < R[1][1]
assert abs(R[8][0] - R[8][2]) > 0.1

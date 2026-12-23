"""Top-k router: ai nhận gradient, và nhiễu giúp expert bị bỏ quên ra sao."""
from math import exp, erf, sqrt
import random

z = [2.0, 1.5, 0.2, -1.0]
value = [1.0, 0.0, 3.0, -2.0]        # đầu ra (một số) của từng expert

def softmax(v):
    m = max(v); e = [exp(a - m) for a in v]; return [a / sum(e) for a in e]

def output(z, k=2, renorm=True):
    p = softmax(z)
    keep = sorted(range(len(z)), key=lambda i: -z[i])[:k]
    total = sum(p[i] for i in keep) if renorm else 1.0
    return sum(p[i] / total * value[i] for i in keep)

def grad(f, z, h=1e-6):
    return [(f([a + h * (i == j) for j, a in enumerate(z)]) - f([a - h * (i == j) for j, a in enumerate(z)])) / (2 * h) for i in range(len(z))]

print("softmax          ", [round(p, 3) for p in softmax(z)])
g_re, g_full = grad(output, z), grad(lambda v: output(v, renorm=False), z)
print("grad, chuẩn hóa lại top-2", [round(g, 4) for g in g_re])
print("grad, giữ softmax đủ     ", [round(g, 4) for g in g_full])
print("đổi expert 3 (đang tốt nhất) từ 3 thành 30: đầu ra vẫn", round(output(z), 4))

def chosen(i, sigma, n=20000, k=2):
    rng = random.Random(0)
    hit = 0
    for _ in range(n):
        noisy = [a + rng.gauss(0, sigma) for a in z]
        hit += i in sorted(range(4), key=lambda j: -noisy[j])[:k]
    return hit / n
print("xác suất expert 3 được chọn theo mức nhiễu:", {s: round(chosen(2, s), 3) for s in (0.1, 0.5, 1.0, 2.0)})

# Khoảng cách tại biên top-k và xác suất lật khi hai engine lệch nhau một lượng Gaussian
def flip(gap, noise):               # P(hiệu hai logit đổi dấu)
    return 0.5 * (1 - erf(gap / (noise * sqrt(2))))
for gap in (0.006, 0.085, 1.3):
    print(f"gap {gap}: P(lật | lệch 0,01) = {flip(gap, 0.01):.4f}")

# Giàu càng giàu: hai expert giống hệt nhau, top-1, chỉ expert được chọn mới học
def race(noise, seed):
    rng, quality, wins = random.Random(seed), [0.0, 0.0], [0, 0]
    for _ in range(300):
        i = max((0, 1), key=lambda j: quality[j] + rng.gauss(0, noise))
        quality[i] += 0.05; wins[i] += 1
    return max(wins) / 300
print("tỉ phần của expert đông khách nhất:", {n: round(sum(race(n, s) for s in range(200)) / 200, 3) for n in (0.1, 1.0, 5.0)})

assert abs(g_re[2]) < 1e-8 and abs(g_re[3]) < 1e-8 and abs(g_full[2]) > 1e-3
assert abs(sum(g_re)) < 1e-6 and chosen(2, 0.1) < 0.001 < chosen(2, 1.0)
assert flip(0.006, 0.01) > 0.2 and flip(0.085, 0.01) < 1e-10

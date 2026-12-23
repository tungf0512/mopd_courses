"""Vặn độ khó: cổng chí mạng tạo vách đá, ghép vài yêu cầu tạo con dốc."""
from math import comb, sqrt
import random

def pmf(k, n, p): return comb(n, k) * p ** k * (1 - p) ** (n - k)
def band(p): return sum(pmf(k, 8, p) for k in (1, 2, 3))
def silent(p): return p ** 8 + (1 - p) ** 8
print("p mỗi lần   trong dải 1–3/8   cả nhóm giống nhau   đại lượng p(1-p)")
for p in (0.02, 0.1, 0.25, 0.5, 0.8, 0.95):
    print(f"{p:8}   {band(p):15.2f}   {silent(p):18.2f}   {p * (1 - p):16.3f}")

# Một cổng: model hoặc gần như luôn qua, hoặc gần như luôn trượt
rng = random.Random(4)
def gate_task(): return rng.betavariate(0.12, 0.12)
def sizing_item(): return min(0.98, max(0.02, rng.gauss(0.62, 0.10)))
def product(m):
    p = 1.0
    for _ in range(m): p *= sizing_item()
    return p
def batch(make, n=4000):
    ps = [make() for _ in range(n)]
    ks = [sum(rng.random() < p for _ in range(8)) for p in ps]
    return sum(k in (0, 8) for k in ks) / n, sum(1 <= k <= 3 for k in ks) / n, sum(ks) / n / 8
print("loại đề                      0/8 hoặc 8/8   trong dải 1–3/8   tỉ lệ đạt trung bình")
R = {}
for name, make in (("một cổng chí mạng", gate_task), ("một yêu cầu định lượng", lambda: product(1)), ("hai yêu cầu", lambda: product(2)), ("ba yêu cầu", lambda: product(3)), ("tám yêu cầu", lambda: product(8))):
    R[name] = batch(make); print(f"{name:28} {R[name][0]:10.0%} {R[name][1]:16.0%} {R[name][2]:18.2f}")

# Hai lô cùng trung bình 0,5 nhưng tín hiệu khác hẳn
print("cùng trung bình 0,5: lô toàn 0 và 1 có p(1-p) = 0; lô đồng đều có p(1-p) = 0,25")

# Ước lượng độ khó từ 8 lần thử còn rất thô
for k in (0, 1, 3):
    z, n, ph = 1.96, 8, k / 8
    mid = (ph + z * z / (2 * n)) / (1 + z * z / n); half = z * sqrt(ph * (1 - ph) / n + z * z / (4 * n * n)) / (1 + z * z / n)
    print(f"{k}/8: khoảng Wilson 95% của p từ {max(0, mid - half):.2f} tới {mid + half:.2f}")
print("p = 0,15 vẫn cho 0/8 với xác suất %.2f, nên một lần đo 0/8 chưa kết luận được là bất khả" % 0.85 ** 8)

# Bộ chấm nhiễu: đề đúng 100% mà chấm sai 10% mỗi tiêu chí, ba tiêu chí
print("model làm đúng hết, bộ chấm sai 10%% mỗi tiêu chí, ba tiêu chí: tỉ lệ đạt đo được %.2f" % 0.9 ** 3)
assert R["một cổng chí mạng"][0] > 0.65 and R["ba yêu cầu"][1] > 0.6 > R["một yêu cầu định lượng"][1]
assert band(0.25) > 0.75 and silent(0.95) > 0.6

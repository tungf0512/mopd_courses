"""Kiểm lại các con số trong phần đào sâu. Chạy xong không báo lỗi là khớp."""
from math import comb, e, erf, exp, log, log2, pi, sqrt


def close(name, value, expected, tol=6e-4):
    assert abs(value - expected) <= tol * max(1, abs(expected)), (name, value, expected)
    print(f"{name:<34} {value:.6g}")


sig = lambda x: 1 / (1 + exp(-x))
H = lambda p: -p * log(p) - (1 - p) * log(1 - p)
mean = lambda xs: sum(xs) / len(xs)

m = 0.0
for t in range(400):
    m = 0.9 * m + 0.1 * (-1) ** t
close("OP2 biên độ m", abs(m), 0.1 / 1.9)
bits = [-log2(p) for p in (0.9, 0.6, 0.01)]
close("IT1 tổng bit", sum(bits), 7.53, 1e-3)
close("IT1 phần token hiếm", bits[2] / sum(bits), 0.88, 5e-3)
close("IT2 H trung bình", H(1.1 / 3), 0.6572)
close("IT2 thông tin tương hỗ", H(1.1 / 3) - H(0.1), 0.3321)
close("IT3 A", -0.99 * log(0.99) - 0.01 * log(1e-4), 0.10205)
close("IT3 B", -0.99 * log(0.95) - 0.01 * log(0.05), 0.08074)
close("LM2 PPL gộp", 2 ** mean([1, 5]), 8)
close("LM1 precision", 180 / 340, 0.529)
close("LM1 giảm giữ nhầm", 180 / 220, 0.818)
close("LM1 giữ hết trang tốt", 200 / 360, 0.556)

x = [1, 2, 6]
mu = mean(x)
sd = sqrt(mean([(a - mu) ** 2 for a in x]))
y = [(a - mu) / sd for a in x]
g = [1, 0, 0]
gy = mean([a * b for a, b in zip(g, y)])
vjp = [(a - mean(g) - b * gy) / sd for a, b in zip(g, y)]
for got, want in zip(vjp, (0.17635, -0.22043, 0.04409)):
    close("NM2 gradient", got, want)
assert abs(sum(vjp)) < 1e-12 and abs(sum(a * b for a, b in zip(vjp, x))) < 1e-12

moment = {0: 1, 2: 1, 4: 3, 6: 15}
ez = lambda coef: sum(c * moment.get(k, 0) for k, c in coef.items())


def variance(poly):
    square = {}
    for a, ca in poly.items():
        for b, cb in poly.items():
            square[a + b] = square.get(a + b, 0) + ca * cb
    return ez(square) - ez(poly) ** 2


close("CA3 pathwise", variance({0: 2, 1: 2}), 4)
close("CA3 score", variance({1: 1, 2: 2, 3: 1}), 30)
close("CA3 score có baseline", variance({1: -1, 2: 2, 3: 1}), 18)
close("PE2 góc dư", 6.3 - 2 * pi, 0.0168)
close("KV2 MiB", 128 * 8000 / 1024, 1000)
close("KV2 chép 16 GB/s", 2 * 128 * 1024 * 8000 / 16e9, 0.131)
close("KV2 chép 2 GB/s", 2 * 128 * 1024 * 8000 / 2e9, 1.049)
speed = lambda a, k: (1 - a ** (k + 1)) / (1 - a) / (1 + 0.1 * k)
assert max(range(1, 40), key=lambda k: speed(0.8, k)) == 6
assert max(range(1, 40), key=lambda k: speed(0.5, k)) in (2, 3)
for k, want in ((2, 2.033), (6, 2.470), (12, 2.148)):
    close(f"SD7 tốc độ gamma={k}", speed(0.8, k), want)
close("SD7 alpha 0.5", speed(0.5, 2), 1.458)
close("BP2 loss", mean([(p - t) ** 2 for p in (0, 1) for t in (0, 1)]), 0.5)
close("CA1 một phía", (1.1**3 - 1) / 0.1, 3.31)
close("CA1 hai phía", (1.1**3 - 0.9**3) / 0.2, 3.01)
close("SD2 gặp token hiếm", 1 - 0.999**1000, 0.6323)
close("SD2 đuôi 20 token", 1 - 0.995**20, 0.0954)
close("SD2 đuôi 1000 token", 1 - 0.995**1000, 0.9933)
var = lambda a, b: 0.0625 / a + 0.01 / b
for split, want in (((50, 50), 0.00145), ((71, 29), 0.001225), ((29, 71), 0.002296)):
    assert abs(var(*split) - want) < 1e-6
close("MC1 số lượt tương đương", 100 * var(50, 50) / var(71, 29) - 100, 18.4, 1e-2)
close("IT7 bit", 0.5 * log2(2 * pi * e) + log2(100), 8.69)
rms = sqrt(mean([121, 144, 169]))
close("NM1 rms", rms, 12.028)
close("M2 chính xác", 2 * sum(comb(100, k) for k in range(60, 101)) / 2**100, 0.0569)
close("M2 Hoeffding 0.1", 2 * exp(-2), 0.2707)
close("M2 Hoeffding 0.2", 2 * exp(-8), 0.00067)
close("AT3 MiB mỗi head", 8192**2 * 2 / 2**20, 128)
close("AT3 MiB một khối", 512 * 8192 * 2 / 2**20, 8)
slope = lambda t: sig(t) * (1 - sig(t))
for t, want in ((4, 0.01766), (1, 0.1966), (5, 0.00665)):
    close("KT2 đạo hàm", slope(t), want)
for w, a, b in ((0.25, 0.675, 0.71), (0.8, 0.84, 0.776)):
    close("IP1 A", 0.9 * w + 0.6 * (1 - w), a)
    close("IP1 B", 0.8 * w + 0.68 * (1 - w), b)
assert 96_000 * 4096 == 393_216_000 and 3 * 4096 * 11_008 == 135_266_304
common, rare = 0.9**0.75, 0.1**0.75
close("EM2 từ hiếm", rare / (common + rare), 0.1614)
close("EM3 âm giả", 1 - 0.99**127, 0.721)
close("RM6 sai số chuẩn", sqrt(0.25 * 0.75 / 8), 0.153)
close("RM6 số lượt cho 0.05", 0.25 * 0.75 / 0.05**2, 75)
close("CA2 số bước", log(0.01) / log(0.99), 458.2)
for gamma, want in ((0, 0.310), (0.6, 0.450), (2, 0.769)):
    close("SP1 chênh 0.8", sig(gamma - 0.8), want)
for gamma, want in ((0, 0.953), (0.6, 0.973), (2, 0.993)):
    close("SP1 chênh -3", sig(gamma + 3), want)
close("ST1 cận dưới", 0.05 ** (1 / 21), 0.867)
close("ST1 mười bài", 21 / 31, 0.677)
close("TF2 bão hòa", slope(8), 0.000335)
assert min(range(1, 65), key=lambda s: 64 / s + s) == 8
assert 81 + 2 == 83 and 10 + 33 == 43
close("PB1 A cùng tập", (0.9 + 0.2) / 2, 0.55)
close("PB1 B cùng tập", (1 + 33 / 90) / 2, 0.683)
close("TM2 tỉ lệ toán", 950 / 1550, 0.613)
close("KL3 đóng góp", 0.001 * log(1e6), 0.0138)
close("KL3 số mẫu", log(0.05) / log(0.999), 2994.2)
close("OD1 lạc", 1 - 0.99**200, 0.866)
close("SD1 dài quá 300", 0.99**300, 0.049)
close("SD1 bị cắt", 0.99**256, 0.0763)
vote = lambda p, n: sum(comb(n, k) * p**k * (1 - p) ** (n - k) for k in range(n // 2 + 1, n + 1))
for p, n, want in ((0.6, 3, 0.648), (0.6, 5, 0.6826), (0.4, 3, 0.352), (0.4, 5, 0.3174)):
    close(f"SD6 p={p} n={n}", vote(p, n), want)

theta, grad, path = 2.0, 0.0, []
for _ in range(3):
    grad += theta  # cố ý không xóa
    theta -= 0.4 * grad
    path.append(theta)
for got, want in zip(path, (1.2, -0.08, -1.328)):
    close("BP3 quên xóa", got, want)
print("Tất cả khớp.")

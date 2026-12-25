"""Lượng tử hóa đều: thang chia, điểm không, sai số làm tròn và một giá trị ngoại lai. Mọi dữ liệu là đồ chơi."""
from math import exp, floor, log, sqrt
import random

rnd = lambda v: floor(v + 0.5)
def vn(x, d=4): return f"{round(x, d) + 0.0:.{d}f}".replace(".", ",")

# 1. Bộ nhớ của 7 tỉ tham số
N = 7e9
for name, bits in (("fp32", 32), ("fp16", 16), ("int8", 8), ("4 bit", 4), ("4 bit + thang chia 16 bit cho mỗi nhóm 64", 4 + 16 / 64)):
    print(f"7 tỉ tham số ở {name}: {vn(bits, 2)} bit mỗi tham số, {vn(N * bits / 8 / 1e9, 2)} GB")

# 2. Lượng tử hóa đối xứng: q = làm tròn(w / delta), cắt vào [-qmax, qmax]
def quant(w, delta, qmax=7):
    q = [max(-qmax, min(qmax, rnd(v / delta))) for v in w]
    return q, [delta * v for v in q]
def sse(w, back): return sum((a - b) ** 2 for a, b in zip(w, back))

w = [0.70, -0.33, 0.18, -0.06, 0.56, 0.22]
q, back = quant(w, 0.1)
print("\nSáu trọng số, 4 bit, nấc 0,1")
print("  số nguyên:", q, "| đọc lại:", [vn(v, 1) for v in back])
print("  sai số:", [vn(a - b, 2) for a, b in zip(w, back)])
mse0 = sse(w, back) / 6
print(f"  sai số bình phương trung bình {vn(mse0, 6)} | delta²/12 = {vn(0.1 ** 2 / 12, 6)}")

r = random.Random(0)
many = [r.uniform(-0.7, 0.7) for _ in range(100000)]
print(f"  100.000 trọng số ngẫu nhiên: sai số trung bình / delta² = {vn(sse(many, quant(many, 0.1)[1]) / 1e5 / 0.01, 4)} (1/12 = {vn(1 / 12, 4)})")
for bits in (8, 6, 4, 3, 2):
    d = 0.7 / (2 ** (bits - 1) - 1)
    print(f"  {bits} bit: nấc {vn(d, 4)}, sai số trung bình {sse(many, quant(many, d, 2 ** (bits - 1) - 1)[1]) / 1e5:.2e}")

# 3. Một giá trị ngoại lai
w2 = [2.80] + w[1:]
q, back = quant(w2, 0.4)
mse1 = sse(w2, back) / 6
print("\nTrọng số đầu tăng lên 2,80, nấc phải giãn thành 0,4")
print("  số nguyên:", q, "| đọc lại:", [vn(v, 1) for v in back])
print(f"  sai số bình phương trung bình {vn(mse1, 5)}, gấp {vn(mse1 / mse0, 1)} lần | delta²/12 = {vn(0.16 / 12, 5)}")
print("  năm trọng số còn lại dùng các nấc:", sorted(set(q[1:])))

print("Cắt ngọn (tổng sai số bình phương của cả sáu trọng số):")
for clip in (2.8, 1.4, 0.7):
    back = quant(w2, clip / 7)[1]
    print(f"  ngưỡng {vn(clip, 1)}: tổng {vn(sse(w2, back), 4)}, riêng ngoại lai {vn((w2[0] - back[0]) ** 2, 4)}")
gain = (0.4 ** 2 - 0.1 ** 2) / 12
print(f"  mỗi trọng số thường lời {vn(gain, 4)} khi cắt ở 0,7; ngoại lai lỗ {vn(2.1 ** 2, 2)}; hòa vốn ở {vn(2.1 ** 2 / gain, 0)} trọng số")

ch1, ch2 = w2[:3], w2[3:]
b1, b2 = quant(ch1, 0.4)[1], quant(ch2, 0.56 / 7)[1]
print("Mỗi kênh một thang chia (kênh 1 nấc 0,4; kênh 2 nấc 0,08):")
print(f"  kênh 2 với thang chung: tổng {vn(sse(ch2, quant(ch2, 0.4)[1]), 4)}; với thang riêng: {vn(sse(ch2, b2), 4)}")
print(f"  sai số trung bình cả sáu trọng số: {vn((sse(ch1, b1) + sse(ch2, b2)) / 6, 5)}")

# 4. Đối xứng và bất đối xứng trên activation lệch về phía dương
lo, hi = -0.4, 5.6
ds, da = hi / 7, (hi - lo) / 15
z = rnd(-lo / da)
acts = [r.uniform(lo, hi) for _ in range(100000)]
sym = [ds * max(-7, min(7, rnd(v / ds))) for v in acts]
asym = [da * (max(0, min(15, rnd(v / da) + z)) - z) for v in acts]
print(f"\nActivation trong [{vn(lo, 1)}; {vn(hi, 1)}], 4 bit")
print(f"  đối xứng: nấc {vn(ds, 1)}, dùng {len(set(sym))}/16 mã, sai số trung bình {vn(sse(acts, sym) / 1e5, 4)}")
print(f"  bất đối xứng: nấc {vn(da, 1)}, điểm không z = {z}, dùng {len(set(asym))}/16 mã, sai số trung bình {vn(sse(acts, asym) / 1e5, 4)}")
print(f"  số 0 được ghi thành mã {rnd(0 / da) + z} và đọc lại đúng {vn(da * (rnd(0 / da) + z - z), 1)}")

# 5. Đuôi dài: cùng 4 bit, cùng 4096 trọng số
gauss = [r.gauss(0, 1) for _ in range(4096)]
tail = [v ** 3 for v in gauss]
for name, data in (("chuông (Gauss)", gauss), ("đuôi dài (Gauss mũ 3)", tail)):
    top = max(abs(v) for v in data); var = sum(v * v for v in data) / len(data)
    err = sse(data, quant(data, top / 7)[1]) / len(data)
    print(f"{name}: giá trị lớn nhất gấp {vn(top / sqrt(var), 1)} lần độ lệch chuẩn, sai số / phương sai = {vn(err / var * 100, 1)}%")

# 6. Sai số lan qua 12 lớp residual có RMSNorm (mạng đồ chơi 16 chiều)
D, LAYERS = 16, 12
def rms(h): return sqrt(sum(v * v for v in h) / len(h))
def norm(h): s = rms(h); return [v / s for v in h]
def layer(W, h): u = norm(h); return [a + sum(x * y for x, y in zip(row, u)) for a, row in zip(h, W)]
net = [[[r.gauss(0, 0.5 / sqrt(D)) for _ in range(D)] for _ in range(D)] for _ in range(LAYERS)]
def quant_net(bits):
    out = []
    for W in net:
        qmax = 2 ** (bits - 1) - 1; d = max(abs(v) for row in W for v in row) / qmax
        out.append([quant(row, d, qmax)[1] for row in W])
    return out
inputs = [[r.gauss(0, 1) for _ in range(D)] for _ in range(40)]
print("\nĐộ lệch tương đối của dòng residual sau 1, 4, 12 lớp (trung bình 40 đầu vào):")
for bits in (8, 4, 3):
    qn, dev = quant_net(bits), {1: 0.0, 4: 0.0, 12: 0.0}
    for x in inputs:
        a, b = x, x
        for i in range(LAYERS):
            a, b = layer(net[i], a), layer(qn[i], b)
            if i + 1 in dev: dev[i + 1] += sqrt(sum((u - v) ** 2 for u, v in zip(a, b))) / sqrt(sum(u * u for u in a)) / len(inputs)
    print(f"  {bits} bit: " + ", ".join(f"sau {k} lớp {vn(v * 100, 2)}%" for k, v in dev.items()))
h = inputs[0]
print("  RMSNorm xóa sai số về độ lớn: lệch lớn nhất giữa norm(h) và norm(1,05·h) =", f"{max(abs(a - b) for a, b in zip(norm(h), norm([1.05 * v for v in h]))):.1e}")

# 7. Đo bằng KL: token đứng đầu không đổi, phân phối đã đổi
p, pq = [0.70, 0.20, 0.10], [0.60, 0.25, 0.15]
kl = sum(a * log(a / b) for a, b in zip(p, pq))
print(f"\nGốc {p}, sau lượng tử {pq}: token đứng đầu {'không đổi' if p.index(max(p)) == pq.index(max(pq)) else 'đổi'}, KL = {vn(kl, 4)} nat")
print(f"  nếu token thật là token đầu: loss {vn(-log(p[0]), 3)} thành {vn(-log(pq[0]), 3)}, perplexity tại chỗ {vn(exp(-log(p[0])), 2)} thành {vn(exp(-log(pq[0])), 2)}")

assert abs(mse0 - 49e-4 / 6) < 1e-12 and abs(mse1 - 0.0989 / 6) < 1e-12 and z == 1

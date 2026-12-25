"""Tỉa, hạ rank, chưng cất: sai số đầu ra, số byte thật và sai số cộng dồn. Mọi dữ liệu là đồ chơi."""
from math import exp, floor, log, sqrt
import random

rnd = lambda v: floor(v + 0.5)
def vn(x, d=4): return f"{round(x, d) + 0.0:.{d}f}".replace(".", ",")
def dot(a, b): return sum(x * y for x, y in zip(a, b))

# 1. Bốn trọng số, bốn mẫu. Bốn hàng đầu vào vuông góc nhau, chuẩn lần lượt là 0,2; 1; 2; 8.
w, norms = [0.9, -0.5, 0.3, 0.1], [0.2, 1.0, 2.0, 8.0]
signs = [[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]]
X = [[n / 2 * s for s in row] for n, row in zip(norms, signs)]
def out_err(new, old, X): return sum(sum((a - b) * row[n] for a, b, row in zip(old, new, X)) ** 2 for n in range(len(X[0])))
def keep2(score): return sorted(range(4), key=lambda j: -score[j])[:2]
print("Bốn trọng số", [vn(v, 1) for v in w], "| chuẩn đầu vào đo lại:", [vn(sqrt(dot(r, r)), 1) for r in X])
wanda = [abs(a) * sqrt(dot(r, r)) for a, r in zip(w, X)]
print("  điểm Wanda |w|·‖x‖:", [vn(v, 2) for v in wanda])
errs = {}
for name, score in (("độ lớn", [abs(v) for v in w]), ("Wanda", wanda)):
    k = keep2(score); new = [v if j in k else 0.0 for j, v in enumerate(w)]; errs[name] = out_err(new, w, X)
    print(f"  tỉa theo {name}: giữ trọng số {[j + 1 for j in sorted(k)]}, sai số đầu ra² {vn(errs[name], 4)}")
print(f"  tỉ lệ {vn(errs['độ lớn'] / errs['Wanda'], 1)} lần")

# 2. Bỏ một trọng số rồi để trọng số kia bù (ý của SparseGPT), cùng số với bài QZ2
w2, X2 = [1.4, 2.4], [[1.0, 2.0], [1.0, 1.0]]
H = [[dot(a, b) for b in X2] for a in X2]
shift = w2[0] * H[0][1] / H[1][1]
print(f"\nBỏ trọng số 1,4: để yên thì sai số² {vn(out_err([0, w2[1]], w2, X2), 2)}; dồn {vn(shift, 1)} sang trọng số kia (thành {vn(w2[1] + shift, 1)}) thì còn {vn(out_err([0, w2[1] + shift], w2, X2), 2)}")

# 3. Bỏ một nửa trọng số thì tiết kiệm bao nhiêu bit?
print("\nThưa 50%, phải ghi thêm vị trí (1 bit đánh dấu cho mỗi ô):")
for bits in (16, 8, 4):
    s = 0.5 * bits + 1
    print(f"  giá trị {bits} bit: trung bình {vn(s, 1)} bit mỗi trọng số, nhỏ đi {vn(bits / s, 2)} lần; 7 tỉ tham số còn {vn(7 * s / 8, 2)} GB")
print(f"  lưu mỗi vị trí bằng số nguyên 16 bit: giá trị 16 bit còn {vn(0.5 * (16 + 16), 0)} bit mỗi trọng số, không nhỏ đi chút nào")
d, m = 4096, 16384
print(f"  bỏ hẳn một nửa kênh giữa của FFN {d}×{m}: {vn(2 * d * m / 1e6, 1)} triệu còn {vn(d * m / 1e6, 1)} triệu tham số, ma trận vẫn đặc")

# 4. Hạ rank: giữ k giá trị kỳ dị lớn nhất
sv = [4.0, 2.0, 1.0, 1.0]
print("\nGiá trị kỳ dị 4, 2, 1, 1 của ma trận 4×4 (16 tham số)")
for k in (1, 2, 3):
    lost = sum(v * v for v in sv[k:]); total = sum(v * v for v in sv)
    print(f"  giữ {k}: sai số² {vn(lost, 0)}, giữ được {vn(100 * (1 - lost / total), 1)}% tổng bình phương, lưu {k * 8} tham số")
for k in (512, 2048, 3072):
    print(f"  ma trận 4096×4096 ở rank {k}: {vn(100 * 2 * 4096 * k / 4096 ** 2, 0)}% số tham số ban đầu")

# 5. Dùng hai cách nén cùng lúc trên mạng đồ chơi 12 lớp residual, 32 chiều
r = random.Random(0)
D, L = 32, 12
def norm(h): s = sqrt(dot(h, h) / len(h)); return [v / s for v in h]
def layer(W, h): u = norm(h); return [a + dot(row, u) for a, row in zip(h, W)]
net = [[[r.gauss(0, 0.5 / sqrt(D)) for _ in range(D)] for _ in range(D)] for _ in range(L)]
def prune(W, frac):
    cut = sorted(abs(v) for row in W for v in row)[int(frac * D * D)]
    return [[v if abs(v) >= cut else 0.0 for v in row] for row in W]
def quant(W, bits):
    q = 2 ** (bits - 1) - 1; step = max(abs(v) for row in W for v in row) / q
    return [[step * rnd(v / step) for v in row] for row in W]
inputs = [[r.gauss(0, 1) for _ in range(D)] for _ in range(40)]
def drift(new):
    total = 0.0
    for x in inputs:
        a, b = x, x
        for W, V in zip(net, new): a, b = layer(W, a), layer(V, b)
        total += sqrt(sum((u - v) ** 2 for u, v in zip(a, b)) / dot(a, a))
    return 100 * total / len(inputs)
q4, p50 = drift([quant(W, 4) for W in net]), drift([prune(W, .5) for W in net])
both = drift([quant(prune(W, .5), 4) for W in net])
print(f"\nĐộ lệch đầu ra sau 12 lớp: chỉ 4 bit {vn(q4, 1)}%, chỉ tỉa 50% {vn(p50, 1)}%, cả hai {vn(both, 1)}%")
print(f"  để so: căn của tổng bình phương {vn(sqrt(q4 ** 2 + p50 ** 2), 1)}%, cộng thẳng {vn(q4 + p50, 1)}%")

# 6. Kỹ năng hiếm biến mất trong perplexity trung bình
common, rare, share = 0.01, 0.80, 0.02
avg = (1 - share) * common + share * rare
print(f"\n98% token thường tăng loss {vn(common, 2)} nat, 2% token của kỹ năng hiếm tăng {vn(rare, 2)} nat")
print(f"  perplexity chung nhân {vn(exp(avg), 3)}; perplexity riêng của kỹ năng hiếm nhân {vn(exp(rare), 2)}")
print(f"  xác suất trung bình nhân mỗi token hiếm: {vn(exp(-rare), 2)}; cả chuỗi 5 token như thế nhân {vn(exp(-5 * rare), 3)}")

# 7. Cùng một mô hình 7 tỉ tham số ở fp16 (14 GB), mỗi cách còn bao nhiêu?
print("\nSố GB trọng số:")
for name, bits, n in (("4 bit, thang chia mỗi nhóm 64", 4.25, 7), ("tỉa 50% rải rác, fp16", 9, 7), ("4 bit và tỉa 50% rải rác", 3.25, 7), ("bỏ 25% số lớp, fp16", 16, 5.25), ("hạ rank còn 50% tham số, fp16", 16, 3.5), ("chưng cất sang 1,5 tỉ, fp16", 16, 1.5), ("chưng cất sang 1,5 tỉ rồi 4 bit", 4.25, 1.5)):
    print(f"  {name}: {vn(n * bits / 8, 2)} GB")

assert abs(errs["độ lớn"] - 1.0) < 1e-9 and abs(errs["Wanda"] - 0.2824) < 1e-9

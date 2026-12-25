"""Lượng tử hóa có dữ liệu: giữ đầu ra của lớp, GPTQ, AWQ và QAT với straight-through. Mọi dữ liệu là đồ chơi."""
from math import floor, sqrt
import random

rnd = lambda v: floor(v + 0.5)
def vn(x, d=4): return f"{round(x, d) + 0.0:.{d}f}".replace(".", ",")
def dot(a, b): return sum(x * y for x, y in zip(a, b))

# 1. Hai trọng số, hai mẫu. Hàng j của X là đầu vào thứ j trên từng mẫu.
w = [1.4, 2.4]
X = [[1.0, 2.0], [1.0, 1.0]]
def out_err(w_hat, w=w, X=X):
    d = [a - b for a, b in zip(w, w_hat)]
    return sum(sum(d[j] * X[j][n] for j in range(len(d))) ** 2 for n in range(len(X[0])))
print("Hai trọng số (1,4; 2,4) về số nguyên, hai mẫu hiệu chỉnh")
for cand in ([1, 2], [1, 3], [2, 2], [2, 3]):
    print(f"  {cand}: sai số trọng số² {vn(sum((a - b) ** 2 for a, b in zip(w, cand)), 2)}, sai số đầu ra² {vn(out_err(cand), 2)}")
H = [[dot(X[i], X[j]) for j in range(2)] for i in range(2)]
d = [0.4, 0.4]
print("  H = X·Xᵀ =", H, "| dᵀHd với d = (0,4; 0,4):", vn(sum(d[i] * H[i][j] * d[j] for i in range(2) for j in range(2)), 2))

# 2. Một bước GPTQ: lượng tử w1, dồn sai số sang w2 rồi mới lượng tử w2
d1 = w[0] - rnd(w[0])
shift = d1 * H[0][1] / H[1][1]
det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
Hinv = [[H[1][1] / det, -H[0][1] / det], [-H[1][0] / det, H[0][0] / det]]
print(f"GPTQ: w1 về {rnd(w[0])}, sai số {vn(d1, 1)}; w2 dịch thêm {vn(shift, 1)} thành {vn(w[1] + shift, 1)}, làm tròn thành {rnd(w[1] + shift)}")
print(f"  cùng phép dịch viết bằng H⁻¹ = {Hinv}: {vn(-d1 / Hinv[0][0] * Hinv[1][0], 1)}")
print(f"  sai số đầu ra²: làm tròn gần nhất {vn(out_err([1, 2]), 2)}, GPTQ {vn(out_err([rnd(w[0]), rnd(w[1] + shift)]), 2)}, tỉ lệ {vn(out_err([1, 2]) / out_err([1, 3]), 0)} lần")

# 3. Lớp đồ chơi lớn hơn: 8 trọng số, 3 bit, 64 mẫu hiệu chỉnh có đầu vào tương quan
r = random.Random(3)
n, QMAX = 8, 3
def sample(mix, count):  # mỗi mẫu: 3 nhân tố ẩn trộn thành 8 đầu vào, cộng chút nhiễu
    cols = []
    for _ in range(count):
        z = [r.gauss(0, 1) for _ in range(3)]
        cols.append([dot(row, z) + 0.2 * r.gauss(0, 1) for row in mix])
    return [[c[j] for c in cols] for j in range(n)]
mixA = [[r.gauss(0, 1) for _ in range(3)] for _ in range(n)]
mixB = [[r.gauss(0, 1) for _ in range(3)] for _ in range(n)]
calib, test, other = sample(mixA, 64), sample(mixA, 2000), sample(mixB, 64)
w8 = [r.uniform(-1, 1) for _ in range(n)]
delta = max(abs(v) for v in w8) / QMAX
def q1(v): return delta * max(-QMAX, min(QMAX, rnd(v / delta)))
def mse_out(w_hat, data): return out_err(w_hat, w8, data) / len(data[0])
def hessian(data, damp=0.01):
    Hm = [[dot(data[i], data[j]) for j in range(n)] for i in range(n)]
    lam = damp * sum(Hm[i][i] for i in range(n)) / n
    for i in range(n): Hm[i][i] += lam
    return Hm
def inverse(M):
    k = len(M); A = [row[:] + [float(i == j) for j in range(k)] for i, row in enumerate(M)]
    for c in range(k):
        p = max(range(c, k), key=lambda i: abs(A[i][c])); A[c], A[p] = A[p], A[c]
        A[c] = [v / A[c][c] for v in A[c]]
        for i in range(k):
            if i != c: A[i] = [a - A[i][c] * b for a, b in zip(A[i], A[c])]
    return [row[k:] for row in A]
def gptq(data):
    v, Hi, out = w8[:], inverse(hessian(data)), [0.0] * n
    for q in range(n):
        out[q] = q1(v[q]); e = (v[q] - out[q]) / Hi[q][q]
        for j in range(q + 1, n): v[j] -= e * Hi[j][q]
        Hi = [[Hi[i][j] - Hi[i][q] * Hi[q][j] / Hi[q][q] for j in range(n)] for i in range(n)]
        Hi[q][q] = 1.0  # cột đã xong, giữ số 1 để khỏi chia cho 0
    return out
def qat(data, steps=600, lr=0.02):
    Hm = hessian(data, 0.0); N = len(data[0]); v = w8[:]; best = None
    for _ in range(steps):
        hat = [q1(x) for x in v]; loss = mse_out(hat, data)
        if best is None or loss < best[0]: best = (loss, hat)
        g = [2 / N * sum(Hm[i][j] * (hat[j] - w8[j]) for j in range(n)) for i in range(n)]  # gradient theo trọng số đã làm tròn
        v = [a - lr * b for a, b in zip(v, g)]  # straight-through: cộng thẳng vào bản chưa làm tròn
    return best[1]
rtn = [q1(v) for v in w8]
print(f"\nLớp 8 trọng số, 3 bit (nấc {vn(delta, 3)}). Sai số đầu ra trung bình mỗi mẫu:")
for name, hat in (("làm tròn gần nhất", rtn), ("GPTQ, hiệu chỉnh đúng miền", gptq(calib)), ("QAT với straight-through", qat(calib)), ("GPTQ, hiệu chỉnh lệch miền", gptq(other))):
    moved = sum(abs(a - b) > 1e-9 for a, b in zip(hat, rtn))
    print(f"  {name:28}: trên 64 mẫu hiệu chỉnh {vn(mse_out(hat, calib), 4)}, trên 2000 mẫu mới {vn(mse_out(hat, test), 4)}, số trọng số làm tròn khác đi: {moved}")

# 4. AWQ: nhân trọng số của kênh quan trọng với s trước khi làm tròn, chia đầu vào cho s
w1, x1, D = 0.26, 8.0, 0.1
for s in (1, 2):
    back = D * rnd(w1 * s / D) / s
    print(f"{'AWQ: ' if s == 1 else '     '}s = {s}: 0,26 đọc lại thành {vn(back, 2)}, sai số {vn(abs(w1 - back), 2)}, nhân đầu vào cỡ 8 thành {vn(abs(w1 - back) * x1, 2)}")
ws = [r.uniform(-0.35, 0.35) for _ in range(10000)]
for s in (1, 2, 4):
    print(f"  10.000 trọng số, nấc giữ nguyên, s = {s}: sai số căn trung bình bình phương {vn(sqrt(sum((v - D * rnd(v * s / D) / s) ** 2 for v in ws) / 1e4), 4)}")
def group_error(s, trials=400):  # nhóm 64 trọng số, kênh 0 có đầu vào lớn gấp 8, nấc tính lại theo giá trị lớn nhất sau khi co giãn
    total = 0.0
    for t in range(trials):
        g = random.Random(t); ws = [g.uniform(-0.7, 0.7) for _ in range(64)]; ws[1] = 0.7
        scaled = [ws[0] * s] + ws[1:]; d = max(abs(v) for v in scaled) / 7
        back = [d * max(-7, min(7, rnd(v / d))) for v in scaled]; back[0] /= s
        total += sum(((a - b) * (8 if j == 0 else 1)) ** 2 for j, (a, b) in enumerate(zip(ws, back)))
    return total / trials
print("  nhóm 64 trọng số, sai số đầu ra² theo s:", ", ".join(f"s={s}: {vn(group_error(s), 3)}" for s in (1, 2, 4, 8)))

# 5. Straight-through trên một trọng số: loss = (làm_tròn(w)·x − y)²
v, x, y, lr = 0.34, 2.0, 1.0, 0.01
hat = D * rnd(v / D); loss = (hat * x - y) ** 2; g = 2 * (hat * x - y) * x
print(f"\nQAT: w = {vn(v, 2)} làm tròn thành {vn(hat, 1)}, loss {vn(loss, 2)}; đạo hàm thật theo w bằng 0, straight-through cho {vn(g, 1)}")
v2 = v - lr * g; hat2 = D * rnd(v2 / D)
print(f"  sau một bước lr = 0,01: w = {vn(v2, 3)}, làm tròn thành {vn(hat2, 1)}, loss {vn((hat2 * x - y) ** 2, 2)}")
v3 = 0.31 - lr * 2 * (0.3 * x - y) * x
print(f"  nếu w = 0,31: sau một bước w = {vn(v3, 3)}, vẫn làm tròn thành {vn(D * rnd(v3 / D), 1)}; phải gom thêm vài bước mới nhảy nấc")

assert abs(out_err([1, 2]) - 2.08) < 1e-9 and abs(out_err([1, 3]) - 0.08) < 1e-9 and rnd(w[1] + shift) == 3

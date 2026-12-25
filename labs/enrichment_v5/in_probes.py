"""Probe: một hướng đọc khái niệm, bài đối chứng với nhãn ngẫu nhiên, probe theo lớp, logit lens, và chuyện có mặt mà không được dùng (mô hình đồ chơi)."""
from itertools import product
from math import cos, exp, log, pi, sin, sqrt


def rng(seed):
    """Cùng bộ sinh số với hoạt cảnh của bài, để hai nơi ra cùng con số."""
    a = seed & 0xFFFFFFFF
    def nxt():
        nonlocal a
        a = (a * 1664525 + 1013904223) & 0xFFFFFFFF
        return a / 4294967296
    return nxt


def gauss(r):
    return sqrt(-2 * log(1 - r())) * cos(2 * pi * r())


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


# 1. Bốn điểm hai chiều: hai câu "đúng" (nhãn 1), hai câu "sai" (nhãn 0)
P = {"A": (3, 1), "B": (1, 3), "C": (2, 0), "D": (0, 2)}
Y = {"A": 1, "B": 1, "C": 0, "D": 0}
mean = lambda ks: tuple(sum(P[k][i] for k in ks) / len(ks) for i in range(2))
m1, m0 = mean("AB"), mean("CD")
w = (m1[0] - m0[0], m1[1] - m0[1])
mid = dot(w, ((m1[0] + m0[0]) / 2, (m1[1] + m0[1]) / 2))
print("1) Hướng nối hai trung bình w =", w, "| ngưỡng =", mid)
print("   hình chiếu w·h:", {k: dot(w, v) for k, v in P.items()})
print("   độ chính xác của probe:", sum((dot(w, P[k]) > mid) == Y[k] for k in P), "/ 4")


def best_threshold(scores, labels):
    """Số điểm đúng nhiều nhất khi chỉ được đặt một ngưỡng (và chọn phía nào là nhãn 1)."""
    cuts = sorted(set(scores)); cuts = [cuts[0] - 1] + [(a + b) / 2 for a, b in zip(cuts, cuts[1:])] + [cuts[-1] + 1]
    return max(max(sum((s > c) == y for s, y in zip(scores, labels)), sum((s <= c) == y for s, y in zip(scores, labels))) for c in cuts)


for i, name in enumerate(("neuron 1", "neuron 2")):
    print(f"   chỉ đọc {name}:", best_threshold([P[k][i] for k in "ABCD"], [Y[k] for k in "ABCD"]), "/ 4")

# 2. Mười sáu cách gán nhãn cho bốn điểm: probe khớp được bao nhiêu cách?
DIRS = [(cos(pi * t / 180), sin(pi * t / 180)) for t in range(180)]
def best_linear(labels):
    return max(best_threshold([dot(d, P[k]) for k in "ABCD"], labels) for d in DIRS)
def best_cross(labels):
    """Probe có thêm một tham số cho x² − y²; với bộ nhãn chéo nhau, công thức cần tìm là x² − y² − 3x + 3y."""
    feats = [(x * x - y * y - 3 * x + 3 * y,) for x, y in (P[k] for k in "ABCD")]
    return max(best_linear(labels), best_threshold([f[0] for f in feats], labels))
lin = [best_linear(l) for l in product((0, 1), repeat=4)]
crs = [best_cross(l) for l in product((0, 1), repeat=4)]
print("2) Probe tuyến tính khớp trọn", sum(v == 4 for v in lin), "/ 16 cách gán nhãn; trung bình", f"{100 * sum(lin) / 64:.1f}%")
print("   Thêm tham số cho x² − y²: khớp trọn", sum(v == 4 for v in crs), "/ 16 cách gán nhãn; trung bình", f"{100 * sum(crs) / 64:.1f}%")
print("   Selectivity trên bốn điểm: tuyến tính", f"{100 - 100 * sum(lin) / 64:.1f}", "điểm; có thêm x² − y²", f"{100 - 100 * sum(crs) / 64:.1f}", "điểm")

print("   x² − y² − 3x + 3y trên bốn điểm:", {k: x * x - y * y - 3 * x + 3 * y for k, (x, y) in P.items()})

# 3. Probe theo lớp: 20 loại từ, activation 6 chiều, khái niệm đậm dần qua 6 lớp
V, D, PER, NOISE = 20, 6, 8, 0.3
STRENGTH = [0, 0.3, 0.8, 1.5, 2.2, 2.4]
r = rng(22)
EMB = [[gauss(r) for _ in range(D)] for _ in range(V)]
U = [1 / sqrt(D)] * D
REAL = [t % 2 for t in range(V)]
CTRLS = []
for _ in range(3):  # ba bộ nhãn đối chứng: mỗi loại từ một nhãn ngẫu nhiên, cố định; nửa số loại từ mang nhãn 1
    keys = [r() for _ in range(V)]
    chosen = sorted(range(V), key=lambda t: (keys[t], t))[:V // 2]
    CTRLS.append([int(t in chosen) for t in range(V)])


def tokens(layer, seed):
    q = rng(seed)
    return [(t, [EMB[t][j] + STRENGTH[layer] * (2 * REAL[t] - 1) * U[j] + NOISE * gauss(q) for j in range(D)]) for t in range(V) for _ in range(PER)]


def fit_linear(xs, ys, steps=300, lr=0.5):
    """Hồi quy logistic bằng gradient descent: D trọng số và một bias."""
    wv, b = [0.0] * D, 0.0
    for _ in range(steps):
        gw, gb = [0.0] * D, 0.0
        for x, y in zip(xs, ys):
            e = 1 / (1 + exp(-(dot(wv, x) + b))) - y
            gb += e
            for j in range(D):
                gw[j] += e * x[j]
        wv = [a - lr * g / len(xs) for a, g in zip(wv, gw)]
        b -= lr * gb / len(xs)
    return lambda x: dot(wv, x) + b > 0


def fit_memory(xs, ys):
    """Probe nhớ cả tập huấn luyện: trả lời bằng nhãn của điểm gần nhất."""
    return lambda x: ys[min(range(len(xs)), key=lambda i: sum((a - c) ** 2 for a, c in zip(xs[i], x)))]


print("3) Probe theo lớp (độ chính xác trên token mới, %): nhãn thật / nhãn đối chứng (trung bình 3 bộ) / selectivity")
table = {}
for name, fit in (("tuyến tính", fit_linear), ("nhớ từng từ", fit_memory)):
    for layer in range(6):
        train, test = tokens(layer, 100 + layer), tokens(layer, 200 + layer)
        acc = []
        for lab in (REAL, *CTRLS):
            f = fit([x for _, x in train], [lab[t] for t, _ in train])
            acc.append(100 * sum(f(x) == lab[t] for t, x in test) / len(test))
        table[name, layer] = real, ctrl = acc[0], sum(acc[1:]) / 3
        print(f"   {name:11} lớp {layer}: {real + 1e-9:5.1f} / {ctrl + 1e-9:5.1f} / {real - ctrl:+5.1f}")

# 4. Thông tin tương hỗ không phân biệt được hai bộ nhãn: cả hai đều là hàm của loại từ
H = lambda lab: -sum(p * log(p, 2) for p in (sum(lab) / V, 1 - sum(lab) / V) if p)
print("4) I(loại từ; nhãn) = H(nhãn):  thật", H(REAL), "bit · đối chứng", H(CTRLS[0]), "bit")

# 5. Logit lens: chiếu residual stream ở từng lớp qua ma trận đầu ra
WORDS = ["Hà Nội", "Huế", "là"]
UNEMBED = [(2, 0), (0, 2), (-1, -1)]
WRITES = [(0.2, 0.4), (0.4, 0.6), (1.2, 0.0)]
h = (0.0, 0.0)
print("5) Logit lens, xác suất của", WORDS)
lens = []
for i, wr in enumerate(WRITES, 1):
    h = (h[0] + wr[0], h[1] + wr[1])
    z = [dot(u, h) for u in UNEMBED]
    p = [exp(v) / sum(exp(a) for a in z) for v in z]
    lens.append(p)
    print(f"   sau lớp {i}: h = ({h[0]:.1f}; {h[1]:.1f}), logit = {[round(v, 1) for v in z]}, xác suất = {[round(v, 3) for v in p]}")

# 6. Có mặt chưa phải là được dùng: phần sau của mô hình đồ chơi chỉ đọc theo hướng (1; −1)
READ = (1, -1)
print("6) Mô hình đọc theo (1; -1):", {k: dot(READ, v) for k, v in P.items()})
moved = (P["A"][0] - 1, P["A"][1] - 1)
print("   dời A đi (-1; -1) thành", moved, "| probe:", dot(w, P["A"]), "->", dot(w, moved), "| mô hình đọc được:", dot(READ, P["A"]), "->", dot(READ, moved))

# 7. Nhiều chiều, ít điểm: probe tuyến tính cũng học thuộc được nhãn tung đồng xu
r = rng(3)
DIM, N_TRAIN, N_TEST = 64, 48, 400
cloud = lambda n: [([gauss(r) for _ in range(DIM)], int(r() < 0.5)) for _ in range(n)]
seen, fresh = cloud(N_TRAIN), cloud(N_TEST)
wv, b = [0.0] * DIM, 0.0
for _ in range(500):
    wrong = 0
    for x, y in seen:
        if (dot(wv, x) + b > 0) != y:
            step = 1 if y else -1
            wv = [a + step * c for a, c in zip(wv, x)]; b += step; wrong += 1
    if not wrong:
        break
right = lambda data: 100 * sum((dot(wv, x) + b > 0) == y for x, y in data) / len(data)
print(f"7) {DIM} chiều, {N_TRAIN} điểm, nhãn tung đồng xu: đúng {right(seen):.0f}% trên điểm đã học, {right(fresh):.0f}% trên {N_TEST} điểm mới")

assert [dot(w, P[k]) for k in "ABCD"] == [4, 4, 2, 2] and mid == 3
assert sum(v == 4 for v in lin) == 14 and sum(v == 4 for v in crs) == 16
assert all(table["nhớ từng từ", l][1] > 90 for l in range(6))
assert table["tuyến tính", 5][0] - table["tuyến tính", 5][1] > table["tuyến tính", 0][0] - table["tuyến tính", 0][1] + 10
assert lens[1][1] > lens[1][0] and lens[2][0] > lens[2][1]
assert moved == P["C"] and dot(READ, moved) == dot(READ, P["A"]) and right(seen) == 100

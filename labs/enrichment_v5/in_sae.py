"""Superposition và sparse autoencoder trên mô hình đồ chơi: ba feature trong hai chiều, từ điển, độ thưa, feature tách đôi."""
from itertools import combinations, product
from math import atan2, cos, degrees, log, pi, radians, sin, sqrt


def rng(seed):
    a = seed & 0xFFFFFFFF
    def nxt():
        nonlocal a
        a = (a * 1664525 + 1013904223) & 0xFFFFFFFF
        return a / 4294967296
    return nxt


unit = lambda deg: (cos(radians(deg)), sin(radians(deg)))
dot = lambda a, b: a[0] * b[0] + a[1] * b[1]
relu = lambda v: max(0.0, v)
fmt = lambda vs, d=3: "(" + "; ".join(f"{v + 0:.{d}f}".rstrip("0").rstrip(".") if abs(v) > 5e-10 else "0" for v in vs) + ")"

# 1. Ba feature dùng chung hai chiều, lệch nhau 120 độ
DIRS = [unit(0), unit(120), unit(240)]
mix = lambda f: tuple(sum(f[i] * DIRS[i][j] for i in range(3)) for j in range(2))
print("1) cos giữa hai hướng bất kỳ:", round(dot(DIRS[0], DIRS[1]), 3))
for f in ((1, 0, 0), (1, 1, 0), (1, 1, 1)):
    x = mix(f); raw = [dot(d, x) for d in DIRS]; read = [relu(v) for v in raw]
    print(f"   bật {f}: activation {fmt(x)}, đọc thô {fmt(raw)}, sau ReLU {fmt(read)}, tổng bình phương sai số {sum((a - b) ** 2 for a, b in zip(read, f)):.2f}")
print("   neuron 1 (trục ngang) đáp lại ba feature:", fmt([d[0] for d in DIRS]), "| neuron 2:", fmt([d[1] for d in DIRS]))

# 2. Thưa tới đâu thì xếp chồng có lợi? Mỗi feature bật độc lập với xác suất p, độ lớn 1
def read_error(p):
    """Kỳ vọng tổng bình phương sai số khi đọc cả ba feature bằng ReLU(d·x)."""
    total = 0.0
    for f in product((0, 1), repeat=3):
        x = mix(f)
        total += p ** sum(f) * (1 - p) ** (3 - sum(f)) * sum((relu(dot(d, x)) - v) ** 2 for d, v in zip(DIRS, f))
    return total
print("2) p | P(nhiều nhất một feature bật) | sai số khi xếp chồng | sai số khi bỏ hẳn feature thứ ba")
for p in (0.05, 0.2, 0.5):
    print(f"   {p:4} | {(1 - p) ** 3 + 3 * p * (1 - p) ** 2:.4f} | {read_error(p):.4f} | {p:.4f}")
print("   xếp chồng hết lợi khi p vượt", round((-1 + sqrt(1 + 8 / 3)) / 2, 3))

# 3. PCA không thấy gì: hiệp phương sai của dữ liệu đồ chơi là bội của ma trận đơn vị
p = 0.15
cov = [[sum(p * (1 - p) * d[i] * d[j] for d in DIRS) for j in range(2)] for i in range(2)]
print("3) hiệp phương sai với p = 0,15:", [[round(v + 0, 4) for v in row] for row in cov])

# 4. Một activation, nhiều bộ mã: ngắn nhất (pseudoinverse) hay thưa nhất?
x = mix((1, 0, 0))
short = [2 / 3 * dot(d, x) for d in DIRS]
print("4) activation của riêng feature 1: mã ngắn nhất", fmt(short), "| mã thưa nhất (1; 0; 0)")
truth = (0.5, 0.7, 0.2)
print("   ba feature thật", truth, "-> activation", fmt(mix(truth)), "= activation của mã thưa", fmt(mix((0.3, 0.5, 0))), "với mã (0,3; 0,5; 0)")

# 5. Phạt L1 làm co hệ số: f tối thiểu (a - f)^2 + lam * f là max(0, a - lam/2)
lam = 0.4
for a in (1.0, 0.15):
    f = max(0.0, a - lam / 2)
    print(f"5) a = {a}, lambda = {lam}: L1 cho f = {f:.2f} (hụt {a - f:.2f}); TopK giữ nguyên f = {a}")

# 6. Học từ điển: mã hóa TopK, cập nhật từng hướng, trên 400 activation đồ chơi.
#    Bộ mã ở đây tìm bằng cách thử hết tổ hợp; SAE thật dùng một encoder học được để đoán nhanh bộ mã ấy.
SUB = [76, 104]            # feature 1 xuất hiện theo hai hướng con, quanh 90 độ
r = rng(5)
DATA = []
while len(DATA) < 400:
    f = [(0.5 + 0.5 * r()) if r() < 0.15 else 0.0 for _ in range(3)]
    d1 = unit(SUB[int(r() < 0.5)])
    if any(f):
        DATA.append(tuple(f[0] * d1[j] + f[1] * unit(210)[j] + f[2] * unit(330)[j] for j in range(2)))
ENERGY = sum(dot(x, x) for x in DATA)


def encode(x, atoms, k):
    """Mã không âm dùng nhiều nhất k hướng, chọn tổ hợp dựng lại x sát nhất."""
    best = (dot(x, x), ())
    for i, a in enumerate(atoms):
        c = dot(a, x)
        if c > 0:
            best = min(best, (dot(x, x) - c * c, ((i, c),)))
    if k >= 2:
        for (i, a), (j, b) in combinations(enumerate(atoms), 2):
            g = dot(a, b); det = 1 - g * g
            if det > 1e-9:
                ci, cj = (dot(a, x) - g * dot(b, x)) / det, (dot(b, x) - g * dot(a, x)) / det
                if ci > 0 and cj > 0:
                    rx = (x[0] - ci * a[0] - cj * b[0], x[1] - ci * a[1] - cj * b[1])
                    best = min(best, (dot(rx, rx), ((i, ci), (j, cj))))
    return best


def learn(m, k=1, start=20, rounds=40):
    atoms = [unit(start + 360 * i / m) for i in range(m)]
    for _ in range(rounds):
        acc = [[0.0, 0.0] for _ in atoms]
        for x in DATA:
            code = encode(x, atoms, 1)[1]
            for i, c in code:
                acc[i][0] += c * x[0]; acc[i][1] += c * x[1]
        atoms = [(s[0] / sqrt(dot(s, s)), s[1] / sqrt(dot(s, s))) if dot(s, s) > 0 else a for s, a in zip(acc, atoms)]
    return atoms


def score(atoms, k):
    codes = [encode(x, atoms, k) for x in DATA]
    used = {i for _, code in codes for i, _ in code}
    return sum(e for e, _ in codes) / ENERGY, sum(len(code) for _, code in codes) / len(DATA), len(atoms) - len(used)


angles = lambda atoms: sorted(round(degrees(atan2(a[1], a[0])) % 360) for a in atoms)
print("6) cỡ từ điển | các hướng học được (độ) | sai số dựng lại với k = 1 | số hướng chết")
learned = {}
for m in (2, 3, 4, 8, 16):
    learned[m] = learn(m)
    fvu, l0, dead = score(learned[m], 1)
    print(f"   {m} | {angles(learned[m])} | {100 * fvu:.1f}% | {dead}")
by_hand = [unit(a) for a in (76, 104, 210, 330)]
print("   4 hướng đặt tay ở 76, 104, 210, 330 độ: sai số", f"{100 * score(by_hand, 1)[0]:.1f}%", "(thuật toán dừng ở một từ điển khác, gần tốt bằng)")
print("   đánh đổi trên từ điển 4 hướng: k | số feature bật trung bình | sai số dựng lại")
for k in (1, 2):
    fvu, l0, dead = score(learned[4], k)
    print(f"   {k} | {l0:.2f} | {100 * fvu:.2f}%")
wrong = [unit(a) for a in (30, 150, 270)]
print("   từ điển đặt lệch (30, 150, 270 độ): k = 1 sai", f"{100 * score(wrong, 1)[0]:.1f}%", "| k = 2 sai", f"{100 * score(wrong, 2)[0]:.2f}%")

# 7. Chấm SAE: phần loss giữ được, và vì sao sai số dựng lại chưa đủ
clean, zero, spliced = 3.20, 6.20, 3.50
print("7) phần loss giữ được:", f"{100 * (zero - spliced) / (zero - clean):.0f}%")
var_big, var_small, w_big, w_small = 9.0, 0.09, 0.1, 10.0   # hai hướng: phương sai và trọng số của mô hình trên từng hướng
out_big, out_small = w_big ** 2 * var_big, w_small ** 2 * var_small
print("   bỏ hướng nhỏ: sai số dựng lại", f"{100 * var_small / (var_big + var_small):.1f}%", "| đầu ra của mô hình mất", f"{100 * out_small / (out_big + out_small):.1f}% phương sai")

assert abs(read_error(0.05) - 0.0039375) < 1e-12 and abs(cov[0][1]) < 1e-12 and abs(cov[0][0] - cov[1][1]) < 1e-12
assert max(abs(a - b) for a, b in zip(mix(truth), mix((0.3, 0.5, 0)))) < 1e-12
assert learned[3] and score(learned[8], 1)[0] < score(learned[4], 1)[0] < score(learned[3], 1)[0] and score(learned[16], 1)[2] == 3

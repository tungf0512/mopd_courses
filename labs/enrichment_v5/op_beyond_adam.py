"""Sau AdamW: lấy dấu (Lion), lấy dấu của giá trị kỳ dị (Muon), bỏ lịch (schedule-free). Mọi thứ là mô hình đồ chơi."""
from math import sqrt
import random

# 1. Adam với gradient ổn định: bước đi gần bằng learning rate, bất kể gradient to hay nhỏ
eta = 0.001
for g in (50.0, 0.002):
    m = v = 0.0
    for t in range(1, 4):
        m = 0.9 * m + 0.1 * g; v = 0.999 * v + 0.001 * g * g
        step = eta * (m / (1 - 0.9 ** t)) / (sqrt(v / (1 - 0.999 ** t)) + 1e-8)
    print(f"gradient {g:g}: SGD đi {eta * g:.6f}, Adam đi {step:.6f}")
print(f"SGD: bước này dài gấp bước kia {50 / 0.002:,.0f} lần".replace(",", "."))

# 2. Lion so với Adam: gradient giữ dấu, gradient đổi dấu, gradient nhiễu
def adam_ratio(grads, b1=0.9, b2=0.999):
    m = v = 0.0; out = []
    for t, g in enumerate(grads, 1):
        m = b1 * m + (1 - b1) * g; v = b2 * v + (1 - b2) * g * g
        out.append((m / (1 - b1 ** t)) / sqrt(v / (1 - b2 ** t)))
    return out

def lion_ratio(grads, b1=0.9, b2=0.99):
    m = 0.0; out = []
    for g in grads:
        c = b1 * m + (1 - b1) * g                     # nội suy giữa bộ nhớ và gradient mới
        out.append((c > 0) - (c < 0)); m = b2 * m + (1 - b2) * g
    return out

mean_abs = lambda xs: sum(abs(x) for x in xs[-200:]) / 200
steady, flip = [1.0] * 2000, [(-1.0) ** t for t in range(2000)]
rng = random.Random(0); noisy = [0.1 + rng.gauss(0, 1) for _ in range(2000)]
for name, gs in (("giữ dấu", steady), ("đổi dấu mỗi bước", flip), ("tín hiệu 0,1 + nhiễu 1", noisy)):
    a, l = mean_abs(adam_ratio(gs)), mean_abs(lion_ratio(gs))
    print(f"{name:22}: |bước|/η của Adam {a:.3f}, của Lion {l:.3f}, Lion dài gấp {l / a:.1f} lần")
print("bộ nhớ trạng thái cho mỗi tham số (fp32): Adam 2 số = 8 byte, Lion 1 số = 4 byte")
print(f"một lớp 1.000.000 tham số: bước Lion dài η × √d = η × {sqrt(1_000_000):.0f} theo chuẩn ℓ2")

# 3. Ma trận 2 × 2 có giá trị kỳ dị 3 và 0,1: ba cách cập nhật
mul = lambda A, B: [[sum(A[i][k] * B[k][j] for k in range(2)) for j in range(2)] for i in range(2)]
tr = lambda A: [[A[j][i] for j in range(2)] for i in range(2)]
apply = lambda A, x: [A[0][0] * x[0] + A[0][1] * x[1], A[1][0] * x[0] + A[1][1] * x[1]]
fro = lambda A: sqrt(sum(a * a for row in A for a in row))
def singular(A):
    B = mul(tr(A), A); t, d = B[0][0] + B[1][1], B[0][0] * B[1][1] - B[0][1] * B[1][0]
    r = sqrt(max(t * t / 4 - d, 0.0)); return sqrt(t / 2 + r), sqrt(max(t / 2 - r, 0.0))

G = [[1.55, 1.45], [1.45, 1.55]]
S = [[1.0 if a > 0 else -1.0 for a in row] for row in G]      # lấy dấu từng phần tử
def newton_schulz(A, steps, a=1.5, b=-0.5, c=0.0):
    X = [[x / fro(A) for x in row] for row in A]
    for _ in range(steps):
        M = mul(X, tr(X)); M2 = mul(M, M)
        P = [[b * M[i][j] + c * M2[i][j] for j in range(2)] for i in range(2)]
        PX = mul(P, X); X = [[a * X[i][j] + PX[i][j] for j in range(2)] for i in range(2)]
    return X
O = newton_schulz(G, 40)                                       # UVᵀ, ở đây là ma trận đơn vị
show = lambda A: "[" + "; ".join(" ".join(f"{a:+.2f}" for a in row) for row in A) + "]"
for name, A in (("G gốc", G), ("dấu từng phần tử", S), ("trực giao hóa UVᵀ", O)):
    s1, s2 = singular(A); strong, weak = apply(A, [1, 1]), apply(A, [1, -1])
    print(f"{name:18} {show(A)}: giá trị kỳ dị {s1:.2f} và {s2:.2f}, hướng yếu giữ {s2 * s2 / (s1 * s1 + s2 * s2):.2%}"
          f" | A(1,1) = ({strong[0]:.1f}; {strong[1]:.1f}), A(1,−1) = ({weak[0]:.1f}; {weak[1]:.1f})")

# 4. Newton–Schulz trên một con số: đẩy giá trị kỳ dị về 1 mà không cần SVD
cubic = lambda x: 1.5 * x - 0.5 * x ** 3
quintic = lambda x: 3.4445 * x - 4.7750 * x ** 3 + 2.0315 * x ** 5   # hệ số trong bài viết về Muon
def orbit(f, x, n):
    out = [x]
    for _ in range(n): out.append(f(out[-1]))
    return out
print("bậc ba từ 0,5       :", " → ".join(f"{x:.4f}" for x in orbit(cubic, 0.5, 4)))
small, big = 0.1 / fro(G), 3 / fro(G)
print(f"chia G cho chuẩn Frobenius {fro(G):.4f}: hai giá trị kỳ dị thành {big:.4f} và {small:.4f}")
print("bậc ba từ 0,0333    :", " → ".join(f"{x:.3f}" for x in orbit(cubic, small, 5)), "| số vòng để vượt 0,99:", next(k for k, x in enumerate(orbit(cubic, small, 60)) if x > 0.99))
print("bậc năm từ 0,0333   :", " → ".join(f"{x:.3f}" for x in orbit(quintic, small, 5)))
print("bậc năm từ 0,9994   :", " → ".join(f"{x:.3f}" for x in orbit(quintic, big, 5)))
print("ma trận sau 5 vòng bậc năm:", show(newton_schulz(G, 5, 3.4445, -4.7750, 2.0315)), "giá trị kỳ dị %.2f và %.2f" % singular(newton_schulz(G, 5, 3.4445, -4.7750, 2.0315)))

# 5. Ba cái thước: co mỗi bước về "dài đúng 1" theo từng thước rồi xem loss tuyến tính giảm bao nhiêu
dot = lambda A, B: sum(A[i][j] * B[i][j] for i in range(2) for j in range(2))
rulers = (("ℓ2", fro), ("ℓ∞", lambda A: max(abs(a) for r in A for a in r)), ("phổ", lambda A: singular(A)[0]))
steps = (("hướng gradient (SGD)", G), ("dấu từng phần tử   ", S), ("trực giao hóa (Muon)", [[1.0, 0.0], [0.0, 1.0]]))
print("độ giảm khi bước dài 1 theo thước: " + " | ".join(n for n, _ in rulers))
for name, A in steps:
    print(f"{name}: " + " | ".join(f"{dot(G, A) / size(A):.3f}" for _, size in rulers))
print("độ dài của ba bước trên, đo bằng ℓ2 khi mỗi bước dài 1 theo thước của chính nó:", ", ".join(f"{fro(A) / size(A):.2f}" for (_, A), (_, size) in zip(steps, rulers)))

# 6. Schedule-free trên một cái bát có nhiễu: L = θ²/2, gradient = θ + nhiễu chuẩn
def run(kind, lr, T, seed, plan=None):
    r = random.Random(seed); z = x = 3.0; seen = {}
    for t in range(1, T + 1):
        if kind == "sf":
            y = 0.1 * z + 0.9 * x                    # đo gradient ở điểm nằm giữa z và trung bình x
            z -= lr * (y + r.gauss(0, 1)); x += (z - x) / (t + 1)
        else:
            step = lr * (1 - (t - 1) / (plan or T)) if kind == "decay" else lr
            z -= step * (z + r.gauss(0, 1)); x = z
        seen[t] = x * x / 2
    return seen
def table(kind, lr, plan=None, seeds=range(300)):
    runs = [run(kind, lr, 1000, s, plan) for s in seeds]
    return [sum(r[t] for r in runs) / len(runs) for t in (300, 1000)]
print("loss trung bình trên 300 seed, dừng ở bước 300 | bước 1000 (lịch giảm được lên cho 1000 bước)")
for name, kind, lr in (("SGD, η = 0,1 giữ nguyên", "const", 0.1), ("SGD, η = 0,1 giảm về 0 ", "decay", 0.1), ("schedule-free, γ = 0,1 ", "sf", 0.1)):
    a, b = table(kind, lr, 1000)
    print(f"{name}: {a:.4f} | {b:.4f}")

# 7. So cho công bằng: cùng learning rate hay dò riêng, một seed hay nhiều seed
grid = (0.01, 0.03, 0.1, 0.3, 1.0)
final = lambda kind, lr, seeds: sum(run(kind, lr, 300, s, 300)[300] for s in seeds) / len(seeds)
best = {}
print("ngân sách 300 bước, lịch giảm lên đúng cho 300 bước, loss trung bình trên 300 seed")
for name, kind in (("SGD giảm về 0", "decay"), ("schedule-free", "sf")):
    scores = {lr: final(kind, lr, range(300)) for lr in grid}
    best[kind] = min(scores, key=scores.get)
    print(f"{name}: " + ", ".join(f"η={lr:g}: {s:.4f}" for lr, s in scores.items()) + f" → tốt nhất ở η={best[kind]:g}")
wins = sum(run("sf", best["sf"], 300, s)[300] < run("decay", best["decay"], 300, s, 300)[300] for s in range(300))
print(f"dò riêng xong, đếm từng seed: schedule-free thắng {wins}/300 lần chạy")

assert abs(singular(G)[0] - 3) < 1e-9 and abs(singular(G)[1] - 0.1) < 1e-9
assert singular(S) == (2.0, 0.0) and all(abs(O[i][j] - (i == j)) < 1e-6 for i in range(2) for j in range(2))
assert abs(orbit(cubic, 0.5, 1)[1] - 0.6875) < 1e-12 and abs(dot(G, [[1, 0], [0, 1]]) - 3.1) < 1e-12

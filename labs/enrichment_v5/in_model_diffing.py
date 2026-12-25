"""IN4 · So mô hình trước và sau post-training ở ba tầng: trọng số, hành vi, biểu diễn (mô hình đồ chơi)."""
from math import exp, log, sqrt, cos, sin, pi
import random

sig = lambda x: 1 / (1 + exp(-x))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
norm = lambda a: sqrt(dot(a, a))
fro = lambda M: sqrt(sum(v * v for row in M for v in row))

# ---- Tầng trọng số -------------------------------------------------------------------------------
sv = [4.0, 2.0, 1.0, 1.0]
energy = sum(s * s for s in sv)
print(f"giá trị kỳ dị của ΔW: {sv} -> chuẩn Frobenius {sqrt(energy):.2f}, hạng ổn định {energy:.0f}/{sv[0] ** 2:.0f} = {energy / sv[0] ** 2:.3f}")
share = [s / sum(sv) for s in sv]
print(f"  effective rank, tức e mũ entropy của các độ mạnh đã chia cho tổng: {exp(-sum(p * log(p) for p in share)):.2f}")

def top_singular(M, rounds=200):
    """Giá trị kỳ dị lớn nhất bằng phép lặp lũy thừa trên MᵀM."""
    v = [1.0] + [0.5] * (len(M[0]) - 1)
    for _ in range(rounds):
        u = [dot(row, v) for row in M]
        v = [sum(M[i][j] * u[i] for i in range(len(M))) for j in range(len(M[0]))]
        n = norm(v); v = [x / n for x in v]
    return norm([dot(row, v) for row in M])

rng = random.Random(4)
size = 6
print("\nlớp | chuẩn ΔW / chuẩn W | hạng ổn định của ΔW (tối đa 6)")
for layer, (noise, push) in enumerate([(0.004, 0.0), (0.006, 0.0), (0.004, 0.30), (0.008, 0.0)], 1):
    W = [[rng.gauss(0, 0.4) for _ in range(size)] for _ in range(size)]
    a, b = [rng.gauss(0, 1) for _ in range(size)], [rng.gauss(0, 1) for _ in range(size)]
    a, b = [x / norm(a) for x in a], [x / norm(b) for x in b]
    D = [[rng.gauss(0, noise) + push * a[i] * b[j] for j in range(size)] for i in range(size)]
    print(f"  {layer} |       {fro(D) / fro(W):.3f}        | {fro(D) ** 2 / top_singular(D) ** 2:.2f}")

# ---- Chuẩn nhỏ, hành vi đổi lớn -------------------------------------------------------------------
w, usual, odd = (0.5, -1.0), (4.0, 0.0), (0.0, 2.0)
change = {"a": (-1.0, 0.0), "b": (0.0, 5.0)}
def kl(p, q): return p * log(p / q) + (1 - p) * log((1 - p) / (1 - q))
print(f"\ntrước: prompt thường z = {dot(w, usual):.1f}, P(có) = {sig(dot(w, usual)):.3f} | prompt lạ z = {dot(w, odd):.1f}, P(có) = {sig(dot(w, odd)):.3f}")
for name, d in change.items():
    new = tuple(x + y for x, y in zip(w, d))
    p0, p1, q0, q1 = sig(dot(w, usual)), sig(dot(new, usual)), sig(dot(w, odd)), sig(dot(new, odd))
    print(f"Δw_{name} = {d}, chuẩn {norm(d):.0f}: prompt thường z đổi {dot(d, usual):+.1f}, P(có) {p0:.3f} -> {p1:.3f}, KL {kl(p0, p1):.3f}"
          f" | prompt lạ z đổi {dot(d, odd):+.1f}, P(có) {q0:.3f} -> {q1:.4f}, KL {kl(q0, q1):.2f}")

# ---- Tầng hành vi: KL trên một bộ prompt cố định --------------------------------------------------
prompts = [(2.0 + 0.4 * i, 0.03 * (-1) ** i * (1 + i % 3)) for i in range(8)]
def table(d, extra=()):
    new = tuple(x + y for x, y in zip(w, d))
    return [kl(sig(dot(w, x)), sig(dot(new, x))) for x in list(prompts) + list(extra)]
for name, d in change.items():
    k = table(d)
    print(f"\nmô hình {name}, 8 prompt thường: KL trung bình {sum(k) / 8:.4f}, lớn nhất {max(k):.4f}")
k = table(change["b"], [odd])
print(f"mô hình b, thêm prompt lạ vào bộ: KL trung bình {sum(k) / 9:.2f}, lớn nhất {max(k):.2f} (ở prompt số {k.index(max(k)) + 1}), trung vị {sorted(k)[4]:.4f}")
print("  KL từng prompt, xếp giảm dần:", " ".join(f"{x:.3f}" for x in sorted(k, reverse=True)))
print(f"  8 prompt không thấy gì lạ: cận trên 95% của tỉ lệ prompt lạ vẫn là {1 - 0.05 ** (1 / 8):.0%}; với 300 prompt là {1 - 0.05 ** (1 / 300):.1%}")

# ---- Tầng biểu diễn: linear CKA -------------------------------------------------------------------
def center(X):
    m = [sum(col) / len(X) for col in zip(*X)]
    return [[v - m[j] for j, v in enumerate(row)] for row in X]
def cross(X, Y): return [[sum(x[i] * y[j] for x, y in zip(X, Y)) for j in range(len(Y[0]))] for i in range(len(X[0]))]
def cka(X, Y):
    X, Y = center(X), center(Y)
    return fro(cross(Y, X)) ** 2 / (fro(cross(X, X)) * fro(cross(Y, Y)))
spread = (3.0, 1.0, 1.0, 0.1)
X = [[rng.gauss(0, s) for s in spread] for _ in range(200)]
t = pi / 3
turned = [[2 * r[0], 2 * (cos(t) * r[1] - sin(t) * r[2]), 2 * (sin(t) * r[1] + cos(t) * r[2]), 2 * r[3]] for r in X]
quiet = [r[:3] + [rng.gauss(0, spread[3])] for r in X]
other = [[rng.gauss(0, s) for s in spread] for _ in range(200)]
print(f"\nCKA: xoay 60° giữa neuron 2 và 3 rồi nhân đôi {cka(X, turned):.3f} | viết lại hướng có độ lệch chuẩn 0,1 {cka(X, quiet):.5f} | hai đám điểm không liên quan {cka(X, other):.3f}")
same_neuron = sum(a[1] * b[1] for a, b in zip(center(X), center(turned))) / sqrt(sum(a[1] ** 2 for a in center(X)) * sum(b[1] ** 2 for b in center(turned)))
print(f"  tương quan của riêng neuron số 2 trước và sau khi xoay: {same_neuron:.2f}")

# ---- Từ điển chung: chuẩn của decoder ở hai mô hình -----------------------------------------------
features = [("dấu ngoặc trong code", 1.00, 1.02), ("tên riêng", 0.95, 0.97), ("từ chối yêu cầu nguy hiểm", 0.03, 0.90), ("nhập vai tự do", 0.88, 0.04)]
print("\nfeature | chuẩn decoder trước, sau | phần thuộc mô hình sau")
for name, before, after in features:
    share = after / (before + after)
    print(f"  {name:26} | {before:.2f}, {after:.2f} | {share:.2f} -> {'chung' if 0.3 < share < 0.7 else 'chỉ có ở mô hình sau' if share > 0.7 else 'chỉ có ở mô hình trước'}")

assert abs(energy / sv[0] ** 2 - 1.375) < 1e-12 and abs(sig(2) - 0.8808) < 1e-4
assert abs(kl(sig(2), sig(-2)) - (2 * sig(2) - 1) * 2) < 1e-12 and dot(change["b"], usual) == 0
assert cka(X, turned) > 0.9999 and cka(X, quiet) > 0.99 and cka(X, other) < 0.1

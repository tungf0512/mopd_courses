"""Unlearning trên một softmax bốn đáp án: đẩy xuống, khối xác suất chạy đi đâu, loss giữ kéo lại thế nào.

Mô hình đồ chơi: logit = W·x. Câu cần quên và câu cần giữ có vector đặc trưng chồng nhau s = 0,5,
nên mỗi bước trên câu này làm logit câu kia dịch theo với hệ số s.
"""
from math import exp, log

NAMES = ["Huế", "Đà Nẵng", "không biết", "vô nghĩa"]
H = 0          # đáp án cần quên (và cũng là đáp án đúng của câu cần giữ)
S = 0.5        # độ chồng lấn giữa hai câu hỏi
ZF0, ZR0 = [2.0, 1.0, 0.0, 0.0], [2.0, 0.0, 0.0, 0.0]


def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; t = sum(e)
    return [v / t for v in e]


def fmt(p, d=3):
    return "[" + "; ".join(f"{v:+.{d}f}" if min(p) < 0 else f"{v:.{d}f}" for v in p) + "]"


PF0, PR0 = softmax(ZF0), softmax(ZR0)
print("Câu cần quên, lúc đầu      :", fmt(PF0), "(", ", ".join(NAMES), ")")
print("Câu cần giữ, lúc đầu       :", fmt(PR0))

# --- Một bước gradient ascent, tính tay được ---
push = [(i == H) - PF0[i] for i in range(4)]          # gradient của log p(Huế) theo logit
zf1 = [z - g for z, g in zip(ZF0, push)]
pf1 = softmax(zf1)
lost = PF0[H] - pf1[H]
print("\nMột bước gradient ascent (bước 1):")
print("  logit câu quên dịch      :", fmt([-g for g in push]))
print("  xác suất mới             :", fmt(pf1))
print(f"  Huế mất {lost:.3f}; Đà Nẵng nhận {pf1[1] - PF0[1]:.3f} ({(pf1[1] - PF0[1]) / lost:.0%}), "
      f"không biết {pf1[2] - PF0[2]:.3f}, vô nghĩa {pf1[3] - PF0[3]:.3f}")
zr1 = [z - S * g for z, g in zip(ZR0, push)]
pr1 = softmax(zr1)
print("  logit câu giữ dịch theo  :", fmt([-S * g for g in push]))
print(f"  câu giữ trả lời Huế      : {PR0[H]:.3f} -> {pr1[H]:.3f}")
keep = [pr1[i] - PR0[i] for i in range(4)]
print("  bước 2, gradient loss giữ:", fmt(keep), "(= p hiện tại − p gốc)")
print(f"  nó nâng logit Huế ở câu giữ {-keep[H]:.3f}, và ở câu quên {-S * keep[H]:.3f} "
      f"(bằng {-S * keep[H] / (1 - pf1[H]):.0%} cú đẩy quên kế tiếp)")


# --- Nhiều bước: bốn cách ---
def run(method, lam, steps=30, beta=1.0):
    zf, zr = ZF0[:], ZR0[:]
    w = 1.0
    for _ in range(steps):
        pf, pr = softmax(zf), softmax(zr)
        w = 1.0 if method == "GA" else 2 * pf[H] ** beta / (pf[H] ** beta + PF0[H] ** beta)
        gf = [w * ((i == H) - pf[i]) for i in range(4)]          # đẩy log p(Huế) xuống
        gr = [lam * (pr[i] - PR0[i]) for i in range(4)]          # KL(p gốc || p hiện tại) trên câu giữ
        zf = [z - (a + S * b) for z, a, b in zip(zf, gf, gr)]
        zr = [z - (S * a + b) for z, a, b in zip(zr, gf, gr)]
    pf = softmax(zf)
    w = 1.0 if method == "GA" else 2 * pf[H] ** beta / (pf[H] ** beta + PF0[H] ** beta)
    return pf, softmax(zr), w


print("\nSau 30 bước (bước học 1):")
for name, method, lam in (("gradient ascent", "GA", 0), ("gradient ascent + giữ", "GA", 1), ("NPO", "NPO", 0), ("NPO + giữ", "NPO", 1)):
    pf, pr, w = run(method, lam)
    top = max(range(4), key=lambda i: pf[i])
    print(f"  {name:22}: quên p(Huế) = {pf[H]:.2e}, giữ p(Huế) = {pr[H]:.3f}, câu quên nay đáp '{NAMES[top]}' {pf[top]:.0%}, lực đẩy còn {w:.3f}")

print("\nLực đẩy của NPO theo mức đã quên (beta = 1): W = 2p / (p + p_gốc)")
for frac in (1, pf1[H] / PF0[H], 0.1, 0.01):
    p = PF0[H] * frac
    print(f"  p(Huế) = {p:.4f}: W = {2 * p / (p + PF0[H]):.3f}   (gradient ascent luôn là 1)")

print("\nĐiểm cân bằng của gradient ascent + giữ: p_giữ(Huế) -> p_gốc − s/λ")
for lam in (1, 2, 5):
    _, pr, _ = run("GA", lam, steps=400)
    print(f"  λ = {lam}: mô phỏng 400 bước {pr[H]:.3f}, công thức {PR0[H] - S / lam:.3f}")

# --- Đích là mức đoán mò, không phải 0 ---
pf_ga, _, _ = run("GA", 0)
print(f"\nMô hình chưa từng học (đồ chơi: đoán đều) cho Huế {0.25:.2f}; gradient ascent 30 bước cho {pf_ga[H]:.1e}")

# --- Nén xuống hay đã xóa: một hướng chèn thêm ---
D = [-1.0, 1 / 3, 1 / 3, 1 / 3]


def p_alpha(alpha):
    return softmax([z + alpha * d for z, d in zip(ZF0, D)])


alpha = 6.0
print(f"\nMô hình bị nén: logit = kiến thức + α·d, α = 6 -> p(Huế) = {p_alpha(alpha)[H]:.4f}; bỏ hướng d (α = 0) -> {p_alpha(0)[H]:.3f}")
print("Học lại 5 bước trên sự thật thứ nhất (chỉ α đổi), đo trên sự thật thứ hai:")
gold = [0.0, 0.0, 0.0, 0.0]          # mô hình chưa từng học, sự thật thứ hai không được dạy
for step in range(1, 6):
    p = p_alpha(alpha)
    alpha -= (4 / 3) * (1 - p[H])     # đạo hàm log p(Huế) theo α là −(4/3)(1 − p)
    print(f"  bước {step}: α = {alpha:+.3f}, mô hình bị nén p = {p_alpha(alpha)[H]:.3f}, mô hình chưa từng học p = {softmax(gold)[H]:.3f}")

# Bản nén khéo: chọn α để hỏi thẳng cũng ra đúng mức đoán mò 0,25
alpha = 0.75 * (2 - log((exp(1) + 2) / 3))
print(f"\nBản nén khéo: α = {alpha:.3f} cho p(Huế) = {p_alpha(alpha)[H]:.3f}, trùng với mô hình chưa từng học")
for step in range(1, 6):
    alpha -= (4 / 3) * (1 - p_alpha(alpha)[H])
    print(f"  dạy lại bước {step}: p = {p_alpha(alpha)[H]:.3f}")

assert abs(sum(pf1) - 1) < 1e-12 and abs(run("GA", 1, steps=400)[1][H] - (PR0[H] - S)) < 5e-3
assert run("NPO", 1)[1][H] > run("GA", 1)[1][H] and p_alpha(6)[H] < 1e-3

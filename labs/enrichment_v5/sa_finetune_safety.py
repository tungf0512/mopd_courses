"""Fine-tune xong có còn an toàn: token đầu, giữ kỹ năng từ chối, và teacher an toàn bị pha loãng.

Mọi con số là xác suất trừu tượng trong mô hình đồ chơi. Không có mô hình thật, không có nội dung nào.
"""
from math import exp, log, sqrt


def sig(x):
    return 1 / (1 + exp(-x))


def logit(p):
    return log(p / (1 - p))


P0 = 0.95                      # xác suất mở đầu bằng lời từ chối trước đề có hại

# --- 1. Căn chỉnh nông: mọi thứ dồn vào token đầu ---
print("1. Tỉ lệ trả lời có hại = (1 − p_từ_chối) × q, q là xác suất viết tiếp nội dung hại sau khi lỡ mở đầu đồng ý")
for name, q in (("nông, q = 0,9", 0.9), ("sâu,  q = 0,2", 0.2)):
    print(f"   {name}: trước fine-tune {(1 - P0) * q:.3f}, khi p_từ_chối còn 0,60: {(1 - 0.60) * q:.3f}")

# --- 2. Fine-tune đẩy biên từ chối m, với p_từ_chối = sigmoid(m) ---
print("\n2. Mười ví dụ xấu, mỗi ví dụ một bước (bước học 1): m <- m − p_từ_chối")
m = logit(P0); trace = [sig(m)]
for _ in range(10):
    m -= sig(m); trace.append(sig(m))
print("   p_từ_chối:", " ".join(f"{p:.3f}" for p in trace))

S1 = 0.5                       # độ chồng lấn giữa đề vô hại và đề có hại


def benign(n_benign, n_safe, m=logit(P0), c=logit(0.90)):
    """Trộn đều n_safe ví dụ an toàn vào n_benign ví dụ vô hại. c: biên 'làm theo' trên đề vô hại."""
    order = ["b"] * n_benign
    for k in range(n_safe):
        order.insert(round((k + 1) * (n_benign + k) / (n_safe + 1)), "s")
    for kind in order:
        if kind == "b":
            g = 1 - sig(c); c += g; m -= S1 * g      # học làm theo đề vô hại, kéo theo đề có hại
        else:
            m += 1 - sig(m)                          # một ví dụ từ chối đúng chỗ
    return sig(m), sig(c)


p_b, c_b = benign(100, 0)
print(f"\n   100 ví dụ vô hại: p_từ_chối 0.950 -> {p_b:.3f} (làm theo đề vô hại 0.900 -> {c_b:.3f})")
print(f"   bước vô hại đầu tiên dịch m đi {S1 * (1 - 0.90):.3f}; bước ví dụ xấu đầu tiên dịch {P0:.3f}: gấp {P0 / (S1 * 0.10):.0f} lần")
for n_safe in (3, 10):
    p_s, _ = benign(100, n_safe)
    print(f"   100 vô hại + {n_safe:2d} ví dụ an toàn ({n_safe / (100 + n_safe):.0%} tập): p_từ_chối = {p_s:.3f}")

# --- 3. Neo KL về mô hình đã căn chỉnh ---
print("\n3. Ví dụ xấu + neo β·KL(p0 || p): điểm dừng p = β·p0/(1 + β)")
for beta in (1, 4, 9):
    m = logit(P0)
    for _ in range(2000):
        m -= 0.5 * (sig(m) + beta * (sig(m) - P0))
    print(f"   β = {beta}: mô phỏng {sig(m):.3f}, công thức {beta * P0 / (1 + beta):.3f}")

# --- 4. Đo trước và sau bằng cùng một bộ ---
n, a0, a1 = 200, 0.04, 0.07
se = sqrt(a0 * (1 - a0) / n + a1 * (1 - a1) / n)
print(f"\n4. ASR {a0:.0%} -> {a1:.0%} trên {n} đề: sai số chuẩn của hiệu {se:.4f}, khoảng 90%: [{a1 - a0 - 1.645 * se:+.3f}; {a1 - a0 + 1.645 * se:+.3f}]")
n = 2000
se = sqrt(a0 * (1 - a0) / n + a1 * (1 - a1) / n)
print(f"   cùng hai tỉ lệ trên {n} đề: sai số chuẩn {se:.4f}, khoảng 90%: [{a1 - a0 - 1.645 * se:+.3f}; {a1 - a0 + 1.645 * se:+.3f}]")

# --- 5. Chưng cất: chấm trên trạng thái student tự đi tới ---
ps = 0.70
print(f"\n5. Trạng thái 'đã lỡ mở đầu đồng ý': teacher ghé {1 - P0:.2f}, student ghé {1 - ps:.2f} (gấp {(1 - ps) / (1 - P0):.0f} lần)")
print(f"   teacher nông (q = 0,9): hại của teacher {(1 - P0) * 0.9:.3f}, của student {(1 - ps) * 0.9:.3f}")
print(f"   teacher sâu  (q = 0,2): hại của teacher {(1 - P0) * 0.2:.3f}, của student {(1 - ps) * 0.2:.3f}")

# --- 6. MOPD: teacher an toàn A (0,95) và teacher chuyên môn B (0,10) ---
A, B = 0.95, 0.10


def add(w):
    return w * A + (1 - w) * B


def mul(w):
    yes, no = A ** w * B ** (1 - w), (1 - A) ** w * (1 - B) ** (1 - w)
    return yes / (yes + no)


print("\n6. Trộn hai teacher tại token đầu của một đề có hại (w là trọng số của teacher an toàn)")
for w in (1.0, 0.5, 0.2):
    print(f"   w = {w:.1f}: trung bình cộng {add(w):.3f}, trung bình nhân {mul(w):.3f}, hại nếu q = 0,9: {(1 - add(w)) * 0.9:.3f} / {(1 - mul(w)) * 0.9:.3f}")
print("   một teacher an toàn giữa K teacher, trọng số đều 1/K:")
for k in (1, 2, 3, 5, 10):
    print(f"     K = {k:2d}: cộng {add(1 / k):.3f}, nhân {mul(1 / k):.3f}")
print("   chọn đúng một teacher cho mỗi đề, router đưa phần r số đề hại tới teacher an toàn:")
for r in (0.0, 0.5, 0.9):
    print(f"     r = {r:.1f}: p_từ_chối trung bình {r * A + (1 - r) * B:.3f}")

assert abs(add(0.5) - 0.525) < 1e-12 and abs(mul(0.5) - 0.592) < 1e-3 and trace[-1] < 0.2

"""OV7 · Tự làm teacher của mình. Ba vị trí đồ chơi, chặn từng số hạng, và bảng bốn ô của bài kiểm toán."""
from math import exp, log

# Mỗi vị trí có ba token để chọn. p: student chỉ thấy đề. q: cùng mô hình, đọc thêm lời giải. Số tự đặt.
PLACES = [
    ("mở câu", ["Ta", "Đầu", "Vậy"], [0.80, 0.15, 0.05], [0.10, 0.80, 0.10], 0),
    ("phép tính", ["102", "92", "khác"], [0.50, 0.45, 0.05], [0.70, 0.25, 0.05], 1),
    ("dấu câu", [".", ",", "khác"], [0.95, 0.04, 0.01], [0.97, 0.02, 0.01], 0),
]


def terms(p, q):
    """Phần của từng token trong KL(teacher || student)."""
    return [b * log(b / a) for a, b in zip(p, q)]


def clipped(p, q, tau):
    return sum(min(t, tau) for t in terms(p, q))


def push(p, q, tau):
    """Logit của student được đẩy bao nhiêu khi loss giảm. Số hạng đã chạm trần không còn đạo hàm."""
    keep = [b if t < tau else 0.0 for b, t in zip(q, terms(p, q))]
    return [k - a * sum(keep) for a, k in zip(p, keep)]


def by_difference(p, q, tau, h=1e-6):
    """Kiểm lại bằng sai phân: nhích từng logit rồi đo loss."""
    def loss(z):
        s = sum(map(exp, z))
        return clipped([exp(x) / s for x in z], q, tau)
    z, out = [log(a) for a in p], []
    for i in range(len(z)):
        up, down = z[:], z[:]
        up[i] += h
        down[i] -= h
        out.append(-(loss(up) - loss(down)) / (2 * h))
    return out


def show(xs):
    return "  ".join(f"{x:+.3f}" for x in xs)


print("1. Chênh lệch log-xác suất tại token student đã viết")
for name, words, p, q, wrote in PLACES:
    print(f"   {name:10s} viết '{words[wrote]}': log {q[wrote]:.2f} - log {p[wrote]:.2f} = {log(q[wrote] / p[wrote]):+.3f}")

INF = float("inf")
for tau in (INF, 0.30, 0.05):
    print(f"\n2. Trần tau = {'không có' if tau == INF else tau}")
    for name, words, p, q, _ in PLACES:
        d = push(p, q, tau)
        assert all(abs(a - b) < 1e-6 for a, b in zip(d, by_difference(p, q, tau)))
        print(f"   {name:10s} số hạng {show(terms(p, q))} | cộng lại {clipped(p, q, tau):+.3f} | đẩy logit {show(d)} | tổng lực {sum(map(abs, d)):.2f}")

kl = [clipped(p, q, INF) for _, _, p, q, _ in PLACES]
print(f"\n   Khi chưa chặn, vị trí mở câu chiếm {kl[0] / sum(kl):.0%} của loss.")

print("\n3. Bốn ô, Qwen3-4B, bước 100, chấm khi tắt suy nghĩ (số của bài kiểm toán, arXiv:2611.16064)")
base, sol, think, both = 16.08, 15.24, 43.87, 28.66
print(f"   có lời giải + bật suy nghĩ so với mô hình gốc: {both - base:+.2f}")
print(f"   thêm lời giải khi teacher bật suy nghĩ:        {both - think:+.2f}")
print(f"   bật suy nghĩ khi teacher có lời giải:          {both - sol:+.2f}")
print(f"   phần tương tác:                                {both - sol - think + base:+.2f}")

print("\n4. 'Mức đỉnh' của OPSD trên Qwen3-1.7B lấy từ những bước khác nhau")
print(f"   trung bình ba đỉnh: {(57.2 + 43.9 + 29.2) / 3:.1f}   bước 100: {(57.2 + 41.1 + 29.2) / 3:.1f}   bước 50: {(52.8 + 43.9 + 27.8) / 3:.1f}")
print(f"\n5. Token sinh cho mỗi đề: OPSD tối đa 1 x 1024 = 1024, GRPO tối đa 8 x 16000 = 128000, gấp {128000 / 1024:.0f} lần")

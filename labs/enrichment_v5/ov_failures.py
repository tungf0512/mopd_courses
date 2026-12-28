"""Khi OPD hỏng: ba cách cộng điểm, token dừng lệch nhau, hóa đơn FLOPs và cái trần pass@K. Mọi con số là đồ chơi, trừ chỗ ghi 'bài báo'."""
from math import exp, log

# 1. Hai câu trả lời, mỗi token một điểm: log teacher trừ log student
OPEN = [0.2] * 5                       # năm token mở đầu, teacher rất thích
right, wrong = OPEN + [-0.2] * 10, OPEN + [-0.5] * 10
def show(name, a):
    print(f"{name:34} dài {len(a):2}, tổng {sum(a):+.2f}, trung bình {sum(a) / len(a):+.3f}")
print("1. CÙNG MỘT CÂU, HAI CÁCH GỘP ĐIỂM")
show("câu đúng, viết đủ", right)
show("câu sai, viết đủ", wrong)
show("dừng ngay sau mở đầu", OPEN)
show("câu sai + 10 token vô hại", wrong + [0.0] * 10)
pad = 0
while sum(wrong) / (len(wrong) + pad) <= sum(right) / len(right) + 1e-12:
    pad += 1
print(f"   độn {pad} token vô hại thì trung bình của câu sai vượt câu đúng (độn {pad - 1} thì hòa)")
print(f"   lực kéo xuống trên một token sai: {0.5 / 15:.3f} khi dài 15, {0.5 / 25:.3f} khi dài 25")
soft = lambda x: (1 if x > 0 else -1) * log(1 + abs(x))
print(f"   điểm -8: chặn ở ±2 còn -2,00; nén log còn {soft(-8):.2f}; điểm -0,2 nén log còn {soft(-0.2):.2f}")

# 2. Ở cuối câu có ba hành động: dừng bằng token A, dừng bằng token B, viết tiếp
print("\n2. HAI TOKEN DỪNG")
p, q = [0.8, 1e-11, 0.2], [0.001, 0.899, 0.1]
print(f"   chấm từng token: điểm của A = ln(0,001/0,8) = {log(q[0] / p[0]):+.2f}")
print(f"   gộp A và B:      điểm của việc dừng = ln(0,9/0,8) = {log((q[0] + q[1]) / (p[0] + p[1])):+.2f}")
def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; return [v / sum(e) for v in e]
def train(p, q, steps=40, lr=0.5):
    z, path = [log(v) for v in p], []
    for _ in range(steps + 1):
        r = softmax(z); path.append(r)
        a = [log(t / s) for t, s in zip(q, r)]; mean = sum(s * v for s, v in zip(r, a))
        z = [v + lr * s * (w - mean) for v, s, w in zip(z, r, a)]
    return path
split, joint = train(p, q), train([0.8, 0.2], [0.9, 0.1])
for t in (0, 5, 10, 20, 40):
    s, j = split[t][0] + split[t][1], joint[t][0]
    print(f"   bước {t:2}: xác suất dừng {s:.3f} (viết thừa trung bình {(1 - s) / s:5.2f} token) | khi gộp {j:.3f} ({(1 - j) / j:.2f})")
print(f"   token B của student sau 40 bước: {split[-1][1]:.0e}")

# 3. Chặn top-k mà quên chia lại (ví dụ của KD2.5)
print("\n3. TOP-K QUÊN CHUẨN HÓA")
print(f"   chỉ giữ token đầu của p=[0,5;0,5], q=[0,8;0,2]: 0,5·ln(0,5/0,8) = {0.5 * log(0.5 / 0.8):+.3f}, một 'khoảng cách' âm")

# 4. Hóa đơn, đơn vị FLOP trên một token; N tính bằng tỉ tham số
print("\n4. HÓA ĐƠN MỖI TOKEN (bài báo: GRPO 10·N_s, OPD 10·N_s + 2·N_t)")
for s, t in ((4, 4), (4, 32), (1.7, 32)):
    print(f"   student {s}B, teacher {t}B: GRPO {10 * s:.0f} tỉ, OPD {10 * s + 2 * t:.0f} tỉ, gấp {(10 * s + 2 * t) / (10 * s):.2f} lần")
print(f"   nếu chỉ đếm 6·N_s cho student thì 4B/32B ra {(6 * 4 + 2 * 32) / (6 * 4):.2f} lần, vì bỏ quên lượt sinh và lượt tính lại log-xác suất")
print(f"   teacher 4B, câu dài 7.168 so với 3.813 token: {48 * 7168 / (40 * 3813):.2f} lần mỗi câu")
print(f"   soát chéo: 200 bước × 64 đề × 8 câu × 40 tỉ FLOP = 10,1 EFLOP thì câu dài trung bình {10.1e18 / (200 * 64 * 8 * 40e9):.0f} token")
print(f"   self-GRPO: 10,1/1,62 = {10.1 / 1.62:.1f} lần (8 câu mỗi đề), 10,1/0,2 = {10.1 / 0.2:.1f} lần (1 câu mỗi đề)")
print(f"   gộp 2 lĩnh vực: 0,55/10,7 = {0.55 / 10.7:.1%}; 4 lĩnh vực: 1,15/14,4 = {1.15 / 14.4:.1%}")
print(f"   tổng 10,7 + 0,55 = {10.7 + 0.55:.2f}; rẻ hơn 42% nghĩa là GRPO chung tốn khoảng {(10.7 + 0.55) / 0.58:.1f} EFLOP")

# 5. Cái trần: 100 đề, ba loại
print("\n5. PASS@K TRÊN 100 ĐỀ ĐỒ CHƠI")
base, opd = [(50, 0.10), (30, 0.01), (20, 0.0)], [(50, 0.30), (30, 0.001), (20, 0.0)]
passk = lambda g, k: sum(n * (1 - (1 - x) ** k) for n, x in g) / 100
for k in (1, 8, 64, 256, 1024):
    print(f"   K={k:4}: trước OPD {passk(base, k):.1%}, sau OPD {passk(opd, k):.1%}")
cross = next(k for k in range(1, 1025) if passk(opd, k) < passk(base, k))
print(f"   hai đường cắt nhau ở K = {cross}")

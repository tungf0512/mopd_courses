"""VL1 · Ảnh thành token (ViT) và loss đối sánh hai chiều (CLIP, SigLIP) trên một batch ba cặp."""
from math import exp, log, cos, sin, pi
import random


def vn(x, d=3):
    return f"{x:.{d}f}".replace(".", ",")


def nghin(n):
    return f"{n:,}".replace(",", ".")


# 1. Đếm token: ảnh cạnh R, ô vuông cạnh P
print("1) Ảnh thành bao nhiêu token")
print(f"   ảnh 224 x 224 x 3 có {nghin(224 * 224 * 3)} con số; mỗi pixel một token thì {nghin(224 * 224)} token")
for R, P in ((224, 16), (448, 16), (224, 32), (224, 14), (336, 14)):
    n = (R - P) // P + 1          # công thức kích thước đầu ra của tích chập, bộ lọc P, bước P
    print(f"   ảnh {R}, ô {P}: {n} x {n} = {nghin(n * n)} token, bảng điểm attention {nghin((n * n) ** 2)} ô")
t224, t448 = (224 // 16) ** 2, (448 // 16) ** 2
print(f"   gấp đôi độ phân giải: token x{t448 // t224}, bảng điểm x{t448 ** 2 // t224 ** 2}")
print(f"   một ô 16 x 16 x 3 duỗi ra {16 * 16 * 3} số; phép chiếu về D = 768 có {nghin(768 * 768 + 768)} tham số")
print(f"   bảng vị trí của ViT-Base: (196 + 1) x 768 = {nghin(197 * 768)} số")

# 2. Không có vị trí thì ảnh là một túi ô: xáo ô, tổng các vector không đổi
rng = random.Random(7)
patches = [[rng.random() for _ in range(4)] for _ in range(4)]            # 4 ô, mỗi ô 4 số
E = [[rng.gauss(0, 1) for _ in range(2)] for _ in range(4)]               # phép chiếu 4 -> 2
embed = lambda x: [sum(x[i] * E[i][j] for i in range(4)) for j in range(2)]
pooled = lambda ps: [round(sum(embed(p)[j] for p in ps) / len(ps), 6) for j in range(2)]
shuffled = patches[:]; rng.shuffle(shuffled)
print("2) Trung bình các vector ô, trước và sau khi xáo ô:", pooled(patches), pooled(shuffled))
assert pooled(patches) == pooled(shuffled)

# 3. CLIP trên batch ba cặp (số tự đặt). Hàng là ảnh, cột là câu chữ, đường chéo là cặp đúng.
TEN = ["chó", "mèo trên ghế", "ghế trống"]
S = [[0.9, 0.3, 0.1],
     [0.2, 0.8, 0.6],
     [0.1, 0.5, 0.7]]


def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; s = sum(e)
    return [v / s for v in e]


def clip_loss(S, tau):
    n = len(S)
    rows = [softmax([S[i][j] / tau for j in range(n)]) for i in range(n)]      # ảnh chọn chữ
    cols = [softmax([S[i][j] / tau for i in range(n)]) for j in range(n)]      # chữ chọn ảnh
    li = [-log(rows[i][i]) for i in range(n)]
    lt = [-log(cols[j][j]) for j in range(n)]
    return rows, cols, li, lt, (sum(li) / n + sum(lt) / n) / 2


print("3) CLIP, nhiệt độ 0,2 (chia cho 0,2 là nhân 5)")
rows, cols, li, lt, total = clip_loss(S, 0.2)
for i in range(3):
    print(f"   ảnh {TEN[i]:13} chọn chữ: p đúng {vn(rows[i][i])}, loss {vn(li[i])}")
for j in range(3):
    print(f"   chữ {TEN[j]:13} chọn ảnh: p đúng {vn(cols[j][j])}, loss {vn(lt[j])}")
print(f"   chiều ảnh→chữ {vn(sum(li) / 3)}, chiều chữ→ảnh {vn(sum(lt) / 3)}, loss CLIP {vn(total)}")
e = [exp(v / 0.2) for v in S[1]]
print(f"   hàng 2 tính tay: e^1 = {vn(e[0])}, e^4 = {vn(e[1], 2)}, e^3 = {vn(e[2], 2)}, tổng {vn(sum(e), 2)}, p = {vn(e[1] / sum(e))}")
for tau in (1.0, 0.5, 0.2, 0.07):
    print(f"   nhiệt độ {vn(tau, 2)}: loss CLIP {vn(clip_loss(S, tau)[4])}")
r2 = softmax([v / 0.2 for v in S[1]])
print(f"   lực đẩy hai chữ sai của ảnh 2 (p của chúng): {vn(r2[0])} và {vn(r2[2])}, gấp {vn(r2[2] / r2[0], 1)} lần")

# 4. Ảnh nào cũng chọn đúng chữ, nhưng một câu chữ chọn nhầm ảnh
S2 = [[1.0, 0.8], [0.1, 0.7]]
r, c, li2, lt2, _ = clip_loss(S2, 0.2)
print("4) Ma trận [[1; 0,8], [0,1; 0,7]]: mỗi hàng lớn nhất ở đường chéo, cột 2 thì không")
print(f"   loss ảnh→chữ {vn(sum(li2) / 2)}, loss chữ→ảnh {vn(sum(lt2) / 2)}; chữ 2 chọn ảnh 1 với p {vn(c[1][0])}")

# 5. Phân loại không cần ví dụ: ảnh 2 so với ba câu "một bức ảnh về ..."
print("5) Zero-shot cho ảnh 2:", ", ".join(f"{TEN[j]} {vn(p * 100, 1)}%" for j, p in enumerate(r2)))

r4 = softmax([v / 0.2 for v in S[1] + [0.7]])
print("   thêm câu 'ghế sofa' (cosine 0,7):", ", ".join(f"{ten} {vn(p * 100, 1)}%" for ten, p in zip(TEN + ["ghế sofa"], r4)))

# 6. SigLIP: mỗi cặp là một câu hỏi có/không. t = 5, bias b = -3 (số tự đặt)
sig = lambda x: 1 / (1 + exp(-x))
t, b = 5.0, -3.0
pair = [[-log(sig((1 if i == j else -1) * (t * S[i][j] + b))) for j in range(3)] for i in range(3)]
print("6) SigLIP, t = 5, b = -3")
print(f"   xác suất 'là một cặp': đúng (2,2) {vn(sig(t * S[1][1] + b))}, sai (2,3) {vn(sig(t * S[1][2] + b))}, sai (1,3) {vn(sig(t * S[0][2] + b))}")
print(f"   loss cặp (2,2) {vn(pair[1][1])}, cặp (2,3) {vn(pair[1][2])}, cặp (1,3) {vn(pair[0][2])}")
print(f"   loss SigLIP = tổng 9 cặp chia 3 = {vn(sum(map(sum, pair)) / 3)}")
print(f"   batch 3: 3 cặp đúng, 6 cặp sai. Batch 32.768: mỗi cặp đúng đi kèm {nghin(32768 - 1)} cặp sai")

# 7. Học thử: sáu vector đơn vị trên mặt phẳng, hạ loss CLIP bằng gradient số
rng = random.Random(0)
ang = [rng.uniform(0, 2 * pi) for _ in range(6)]                      # 3 ảnh, 3 chữ
sim = lambda a: [[cos(a[i] - a[3 + j]) for j in range(3)] for i in range(3)]
loss = lambda a: clip_loss(sim(a), 0.5)[4]
start = loss(ang)
for _ in range(300):
    g = []
    for k in range(6):
        up = ang[:]; up[k] += 1e-5
        g.append((loss(up) - loss(ang)) / 1e-5)
    ang = [a - 0.5 * d for a, d in zip(ang, g)]
M = sim(ang)
print(f"7) Học 300 bước ở nhiệt độ 0,5: loss từ {vn(start)} xuống {vn(loss(ang))}")
print(f"   cosine cặp đúng: {', '.join(vn(M[i][i], 2) for i in range(3))}; cặp sai lớn nhất: {vn(max(M[i][j] for i in range(3) for j in range(3) if i != j), 2)}")

assert t448 == 4 * t224 and t448 ** 2 == 16 * t224 ** 2
assert all(max(range(3), key=lambda j: S[i][j]) == i for i in range(3))
assert max(range(2), key=lambda i: S2[i][1]) == 0 and all(max(range(2), key=lambda j: S2[i][j]) == i for i in range(2))
assert loss(ang) < start

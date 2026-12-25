"""VL2 · Nối bộ mã hóa ảnh vào LLM: đếm token, đóng băng, mặt nạ loss và ảo giác vật thể."""


def vn(x, d=2):
    return f"{x:.{d}f}".replace(".", ",").replace("-", "−")


def nghin(n):
    return f"{n:,}".replace(",", ".")


# 1. Lớp nối có bao nhiêu tham số: vector ảnh 1.024 chiều, embedding của LLM 4.096 chiều
dv, d = 1024, 4096
linear = dv * d + d
mlp = linear + d * d + d
print("1) Lớp nối")
print(f"   một phép chiếu tuyến tính {nghin(dv)} -> {nghin(d)}: {nghin(linear)} tham số")
print(f"   MLP hai lớp: {nghin(mlp)} tham số, bằng {vn(mlp / 7e9 * 100, 1)}% của một LLM 7 tỉ")

# 2. Rút gọn bằng cross-attention: 32 query học được hỏi 576 token ảnh
n = (336 // 14) ** 2
q = 32
print(f"2) Ảnh 336, ô 14: {n} token. Bộ rút gọn {q} query: bảng điểm {q} x {n} = {nghin(q * n)} ô, ra {q} token, ít hơn {n // q} lần")

# 3. Ngân sách token: một ảnh thu nhỏ và bốn mảnh. Cache 128 KiB mỗi token như mô hình cỡ LLaMA-3-8B ở S1
KIB, ctx = 128, 8192
print("3) Ngân sách")
for ten, t in (("bộ rút gọn", q), ("một ảnh 336", n), ("5 mảnh", 5 * n)):
    print(f"   {ten}: {nghin(t)} token, KV cache {t * KIB // 1024} MiB")
print(f"   ngữ cảnh {nghin(ctx)}: chứa {ctx // (5 * n)} ảnh 5 mảnh, còn {nghin(ctx - ctx // (5 * n) * 5 * n)} token cho chữ")
print(f"   bảng điểm attention của {nghin(5 * n)} token lớn gấp {(5 * n) ** 2 // n ** 2} lần của {n} token")
for canh, ten in ((336, "thu cả ảnh về 336"), (672, "ghép 2 x 2 mảnh, tức 672")):
    print(f"   ảnh gốc 1.344, chữ cao 12 pixel, {ten}: chữ còn {vn(12 * canh / 1344, 0)} pixel, một ô 14 phủ {14 * 1344 // canh} pixel gốc")

# 4. Đóng băng hay không. LLM là một số phi, lớp nối là một số p.
#    Chữ: token 1 phải ra 2, nên phi = 2 là đúng. Ảnh: z = 1, đầu ra phi * p * z, đích 4.
print("4) LLM một tham số phi = 2, lớp nối p = -1, đích của ảnh là 4, learning rate 0,1")


def train(freeze, steps, phi=2.0, p=-1.0, lr=0.1, show=False):
    worst = 0.0
    for k in range(steps):
        e = phi * p - 4                       # sai số trên ảnh
        gp, gphi = e * phi, e * p             # hai nhánh của backprop
        if show and k == 0:
            print(f"   bước đầu: đầu ra {vn(phi * p, 0)}, sai số {vn(e, 0)}, gradient lớp nối {vn(gp, 0)}, gradient LLM {vn(gphi, 0)}")
        p -= lr * gp
        if not freeze:
            phi -= lr * gphi
        worst = max(worst, 0.5 * (phi - 2) ** 2)
    return phi, p, 0.5 * (phi * p - 4) ** 2, 0.5 * (phi - 2) ** 2, worst


train(False, 1, show=True)
for ten, freeze in (("học cùng lúc", False), ("LLM đứng yên", True)):
    for steps in (1, 10, 60):
        phi, p, img, txt, worst = train(freeze, steps)
        print(f"   {ten}, {steps:2} bước: phi {vn(phi, 3)}, p {vn(p, 3)}, loss ảnh {vn(img, 3)}, loss chữ {vn(txt, 3)}")
phi, p, *_ = train(True, 10)
g = (phi * p - 4) * p
print(f"   sau 10 bước chỉ dạy lớp nối, gradient tới LLM là {vn(g, 3)}, nhỏ hơn lúc đầu {6 / abs(g):.0f} lần")

# 5. Loss chỉ tính trên chữ của câu trả lời
hoi, dap = 12, 5
mask = [0] * n + [0] * hoi + [1] * dap
print(f"5) Chuỗi {len(mask)} token gồm {n} ảnh, {hoi} câu hỏi, {dap} trả lời: {sum(mask)} token được chấm, bằng {vn(sum(mask) / len(mask) * 100, 1)}% chuỗi")

# 6. Thói quen lấn bằng chứng: 100 bàn ăn, 80 có nĩa. "Nhìn không ra nĩa" xảy ra với bao nhiêu bàn?
print("6) 100 bàn ăn, 80 bàn có nĩa; ta nhìn ảnh và không thấy nĩa")
for ten, miss in (("ảnh mờ", 0.4), ("ảnh nét", 0.1)):
    co, khong = 80 * miss, 20 * 0.8
    print(f"   {ten}: {vn(co, 0)} bàn có nĩa, {vn(khong, 0)} bàn không có; xác suất có nĩa {vn(co / (co + khong) * 100, 0)}%")

# 7. POPE: 3.000 câu hỏi, nửa đúng là có, nửa là không
print("7) POPE")


def score(tp, fp, pos=1500, neg=1500):
    prec, rec = tp / (tp + fp), tp / pos
    return (tp + neg - fp) / (pos + neg), prec, rec, 2 * prec * rec / (prec + rec), (tp + fp) / (pos + neg)


def report(ten, tp, fp):
    print(f"   {ten}: " + ", ".join(f"{k} {vn(v * 100)}%" for k, v in zip(("accuracy", "precision", "recall", "F1", "tỉ lệ nói có"), score(tp, fp))))


report("máy luôn nói có", 1500, 1500)
# Dựng lại số câu từ recall và tỉ lệ nói có trong bảng của bài POPE (MSCOCO)
for ten, rec, yes in (("LLaVA, vật hay đi kèm", 99.87, 99.10), ("InstructBLIP, vật ngẫu nhiên", 93.93, 55.20), ("InstructBLIP, vật hay đi kèm", 93.33, 68.97)):
    tp = round(rec / 100 * 1500)
    fp = round(yes / 100 * 3000) - tp
    report(f"{ten} (đúng {nghin(tp)}, bịa {nghin(fp)})", tp, fp)

assert n == 576 and 5 * n == 2880 and 5 * n * KIB // 1024 == 360
assert train(True, 60)[3] == 0 and train(False, 60)[3] > 0.01
assert abs(score(1498, 1475)[0] - 0.5077) < 1e-4

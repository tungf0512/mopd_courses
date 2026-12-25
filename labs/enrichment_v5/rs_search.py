"""RS3 · Tìm kiếm lúc chạy: ba mức tìm kiếm, trần của bộ chấm và cách chia ngân sách.

Mọi xác suất ở đây là số tự đặt cho một mô hình đồ chơi, không phải kết quả đo trên LLM thật.
Các lần thử được coi là độc lập. Chỉ dùng thư viện chuẩn. Chạy: python rs_search.py
"""
import math
import random

random.seed(17)


def vn(x, d=3):
    return f"{x:.{d}f}".replace(".", ",")


print("1) Bài 4 bước, mỗi bước đúng với xác suất 0,5; cùng ngân sách 16 bước")
p, steps, width = 0.5, 4, 4
once = p ** steps
print(f"   một lời giải trọn: 0,5^4 = {vn(once, 4)}")
best = 1 - (1 - once) ** width
print(f"   4 lời giải trọn, chấm cuối bài (chấm hoàn hảo): 1 - (15/16)^4 = {vn(best)}")
step = 1 - (1 - p) ** width
print(f"   mỗi bước thử 4 cách, chấm từng bước (chấm hoàn hảo): mỗi bước {vn(step, 4)}, cả bài {vn(step ** steps)}")
print(f"   để chấm từng bước thắng chấm cuối bài, mỗi bước phải đạt ít nhất {vn(best)}^(1/4) = {vn(best ** 0.25)}")


def pick_step(p, tpr, fpr, k):
    """Lấy ngẫu nhiên một câu trong số được nhận; không câu nào được nhận thì lấy đại một câu."""
    acc = p * tpr + (1 - p) * fpr
    some = 1 - (1 - acc) ** k
    rest = p * (1 - tpr) / (1 - acc) if acc < 1 else 0
    return some * p * tpr / acc + (1 - some) * rest


for name, tpr, fpr in [("khá  (nhận 90% bước đúng, 30% bước sai)", 0.9, 0.3), ("kém  (nhận 70% bước đúng, 50% bước sai)", 0.7, 0.5)]:
    one = pick_step(p, tpr, fpr, width)
    print(f"   bộ chấm bước {name}: mỗi bước {vn(one)}, cả bài {vn(one ** steps)}")

print("\n2) Bộ chấm cuối bài không hoàn hảo: đếm trên 1000 lời giải")
s, tpr, fpr = 0.10, 0.90, 0.05
good, bad = s * tpr, (1 - s) * fpr
print(f"   đúng 100, được nhận {vn(1000 * good, 0)}; sai 900, bị nhận nhầm {vn(1000 * bad, 0)}")
print(f"   trong các câu được nhận, phần đúng = 90/135 = {vn(good / (good + bad))}")
for f in (0.05, 0.02, 0.005):
    print(f"   nhận nhầm {vn(100 * f, 1)}% câu sai -> phần đúng {vn(good / (good + (1 - s) * f))}")
print(f"   nhận nhầm vẫn 5% nhưng bắt trọn 100% câu đúng -> phần đúng {vn(s / (s + bad))}")

print("\n3) Thử N lần, nộp một câu được nhận, không có thì bỏ trống")
print("     N | có câu đúng (pass@N) | nộp đúng | nộp sai | bỏ trống")
acc = good + bad
for n in (1, 4, 10, 16, 64, 256):
    some = 1 - (1 - acc) ** n
    print(f"   {n:3d} | {vn(1 - (1 - s) ** n):>8s}             | {vn(some * good / acc):>7s}  | {vn(some * bad / acc):>6s}  | {vn(1 - some)}")


def simulate(n, trials=20000):
    out = [0, 0, 0]
    for _ in range(trials):
        kept = []
        for _ in range(n):
            ok = random.random() < s
            if random.random() < (tpr if ok else fpr):
                kept.append(ok)
        out[2 if not kept else 0 if random.choice(kept) else 1] += 1
    return [x / trials for x in out]


r = simulate(16)
print(f"   mô phỏng N = 16, 20000 đề: nộp đúng {vn(r[0])}, nộp sai {vn(r[1])}, bỏ trống {vn(r[2])}")

print("\n4) Thêm lối lách: 1% lời giải là sai nhưng luôn được điểm cao nhất, lấy câu điểm cao nhất")
hack = 0.01
wrong = 1 - s - hack
g, b = s * tpr, wrong * fpr


def best_of(n):
    none = 1 - hack - g - b
    return ((1 - hack) ** n - none ** n) * g / (g + b), 1 - (1 - hack) ** n


for n in (1, 4, 16, 64, 256):
    ok, h = best_of(n)
    print(f"   N = {n:3d}: nộp đúng {vn(ok)}, nộp trúng câu lách {vn(h)}")
top = max(range(1, 400), key=lambda n: best_of(n)[0])
print(f"   nộp đúng cao nhất ở N = {top}: {vn(best_of(top)[0])}")

print("\n5) 6400 token: 4 lời giải dài (1600) hay 16 lời giải ngắn (400), bộ chấm hoàn hảo")
for name, long_p, short_p in [("câu dễ ", 0.35, 0.30), ("câu khó", 0.20, 0.01)]:
    print(f"   {name}: mỗi lần dài {vn(long_p, 2)}, mỗi lần ngắn {vn(short_p, 2)} -> 4 dài {vn(1 - (1 - long_p) ** 4)}, 16 ngắn {vn(1 - (1 - short_p) ** 16)}")
q = 0.30
used = (1 - (1 - q) ** 16) / q
print(f"   câu dễ, dừng ngay khi có câu được nhận: trung bình {vn(used, 2)} lần thử thay vì 16")

print("\n6) Mô hình nhỏ thử nhiều lần gặp mô hình lớn chạy một lần (giá mỗi lần gấp 10)")
ceil = good / acc
for big in (0.50, 0.60, 0.70):
    if big < ceil:
        n = math.ceil(math.log(1 - big / ceil) / math.log(1 - acc))
        print(f"   lớn đúng {vn(big, 2)}: nhỏ cần N = {n}, nộp đúng {vn((1 - (1 - acc) ** n) * ceil)}, tiền sinh bằng {vn(n / 10, 1)} lần mô hình lớn")
    else:
        print(f"   lớn đúng {vn(big, 2)}: trần của nhỏ là {vn(ceil)}, thêm bao nhiêu lần thử cũng không tới")

print("\n7) Sân chơi: 32 đồng cho bốn câu, nộp đúng +1, nộp sai -1, bỏ trống 0")
S = [0.5, 0.2, 0.1, 0.01]
checks = {"ít test  (nhận nhầm 5%, 1 đồng mỗi lần)": (0.05, 1), "nhiều test (nhận nhầm 0,2%, 2 đồng mỗi lần)": (0.002, 2)}


def points(s, n, f):
    g, b = 0.9 * s, f * (1 - s)
    return (1 - (1 - g - b) ** n) * (g - b) / (g + b)


for name, (f, c) in checks.items():
    B = 32 // c
    even = [B // 4] * 4
    bestplan = max(((sum(points(s, n, f) for s, n in zip(S, (i, j, k, B - i - j - k))), (i, j, k, B - i - j - k)) for i in range(B + 1) for j in range(B + 1 - i) for k in range(B + 1 - i - j)), key=lambda t: t[0])
    skip = max(((sum(points(s, n, f) for s, n in zip(S, (i, j, B - i - j))), (i, j, B - i - j, 0)) for i in range(B + 1) for j in range(B + 1 - i)), key=lambda t: t[0])
    print(f"   {name}: chia đều {even} được {vn(sum(points(s, n, f) for s, n in zip(S, even)))}; dùng hết tiền {list(bestplan[1])} được {vn(bestplan[0])}; bỏ câu cuối {list(skip[1])} được {vn(skip[0])}")
    print(f"      riêng câu khó nhất, thử 8 lần: {vn(points(0.01, 8, f))} điểm")

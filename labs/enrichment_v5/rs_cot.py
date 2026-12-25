"""RS1 · Chain-of-thought: tờ nháp, lỗi cộng dồn và cái giá của token nghĩ.

Mọi con số ở đây là của một mô hình đồ chơi tự đặt, không phải kết quả đo trên LLM thật.
Chỉ dùng thư viện chuẩn. Chạy: python rs_cot.py
"""
import itertools
import math
import random

random.seed(7)


def vn(x, d=3):
    return f"{x:.{d}f}".replace(".", ",")


def scratchpad(a, b):
    """Cộng từ hàng đơn vị lên, mỗi cột ghi lại chữ số và số nhớ."""
    rows, carry = [], 0
    for i, (x, y) in enumerate(zip(reversed(str(a)), reversed(str(b))), 1):
        s = int(x) + int(y) + carry
        rows.append((i, int(x), int(y), carry, s % 10, s // 10))
        carry = s // 10
    return rows, carry


print("1) Chữ số đầu tiên phụ thuộc chữ số cuối cùng")
for a, b in [(4999, 5001), (4999, 5000)]:
    print(f"   {a} + {b} = {a + b}  -> chữ số đầu: {str(a + b)[0]}, số chữ số: {len(str(a + b))}")
rows, carry = scratchpad(4999, 5001)
print("   Tờ nháp của 4999 + 5001 (cột | hai chữ số | nhớ vào | viết | nhớ ra):")
for i, x, y, cin, d, cout in rows:
    print(f"   cột {i}: {x} + {y} + {cin} -> viết {d}, nhớ {cout}")
print(f"   hết cột, còn nhớ {carry} -> đáp án {carry}{''.join(str(r[4]) for r in reversed(rows))}")

print("\n2) Mô hình đồ chơi: mỗi lần chạy làm được nhiều nhất D bước nối tiếp")
D, n = 4, 10
print(f"   D = {D}, bài cần n = {n} bước")
print(f"   trả lời thẳng: 1 lần chạy, xong {min(D, n)}/{n} bước, còn thiếu {n - min(D, n)}")
runs = math.ceil(n / D)
print(f"   viết nháp: cần {runs} lần chạy ({runs - 1} token nháp + 1 token đáp án): " + " + ".join(str(min(D, n - D * i)) for i in range(runs)) + f" = {n}")

print("\n3) Lỗi cộng dồn: mỗi bước đúng với xác suất p, sai một bước là hỏng")
p = 0.98
for n in (10, 40):
    print(f"   p = 0,98, n = {n}: p^n = {vn(p ** n)}")
print(f"   muốn 40 bước đúng 90% thì mỗi bước cần p = 0,9^(1/40) = {vn(0.9 ** (1 / 40), 4)}")
trials = 20000
for n in (10, 40):
    ok = sum(all(random.random() < p for _ in range(n)) for _ in range(trials))
    print(f"   mô phỏng {trials} chuỗi {n} bước: đúng trọn {vn(ok / trials)}")

print("\n4) Soát lại từng bước: bắt được lỗi với xác suất c rồi sửa")
c = 0.8
pc = p + (1 - p) * c
print(f"   p' = 0,98 + 0,02 × 0,8 = {vn(pc)}")
for n in (10, 40):
    print(f"   n = {n}: p'^n = {vn(pc ** n)}")

print("\n5) Năm lời giải 40 bước rồi bỏ phiếu (giả định: độc lập, các đáp án sai không trùng nhau)")
a = p ** 40
vote = 1 - (1 - a) ** 5 - 5 * a * (1 - a) ** 4
print(f"   một lời giải đúng {vn(a)}; cần ít nhất 2 trên 5 lời giải đúng: {vn(vote)}")

print("\n6) Khi nào nghĩ thành lời có lợi: so p^n với xác suất trả lời thẳng q")
for name, q, n in [("câu dễ", 0.97, 2), ("câu khó", 0.10, 10)]:
    print(f"   {name}: thẳng {vn(q, 2)}, nghĩ {n} bước {vn(p ** n)} -> {'nghĩ có lợi' if p ** n > q else 'nghĩ làm tệ đi'}")
for q in (0.97, 0.5, 0.1):
    print(f"   q = {vn(q, 2)}: nghĩ còn có lợi khi số bước n < ln q / ln p = {vn(math.log(q) / math.log(p), 1)}")

print("\n7) Sáu câu hỏi của sân chơi: thẳng / nghĩ / nghĩ + soát")
Q = [("tra cứu", 0.98, 3), ("nhận mẫu", 0.95, 5), ("cộng số", 0.35, 6), ("toán đố", 0.10, 10), ("lô-gic", 0.50, 20), ("suy diễn", 0.02, 40)]
acc = lambda q, n, m: (q, p ** n, pc ** n)[m]
cost = lambda n, m: (10, 10 + 15 * n, 10 + 30 * n)[m]
for name, q, n in Q:
    print(f"   {name:9s} {n:2d} bước | đúng: " + " / ".join(vn(acc(q, n, m)) for m in range(3)) + " | token: " + " / ".join(str(cost(n, m)) for m in range(3)))
plans = []
for ms in itertools.product(range(3), repeat=len(Q)):
    plans.append((sum(acc(q, n, m) for (_, q, n), m in zip(Q, ms)), sum(cost(n, m) for (_, q, n), m in zip(Q, ms)), ms))
label = lambda ms: " ".join(("thẳng", "nghĩ", "soát")[m] for m in ms)
show = lambda title, plan: print(f"   {title}: đúng kỳ vọng {vn(plan[0])}/6, {plan[1]} token  [{label(plan[2])}]")
show("mọi câu trả lời thẳng", next(x for x in plans if x[2] == (0,) * 6))
show("mọi câu cùng nghĩ     ", next(x for x in plans if x[2] == (1,) * 6))
show("tốt nhất, không soát   ", max(x for x in plans if 2 not in x[2]))
show("tốt nhất với 600 token ", max(x for x in plans if x[1] <= 600))

print("\n8) Thời gian chờ nếu máy sinh 50 token mỗi giây")
for n in (0, 10, 40):
    t = cost(n, 1) if n else 10
    print(f"   {n:2d} bước nghĩ: {t} token -> {vn(t / 50, 1)} giây")

"""RS4 · Chưng cất suy luận: đáp án, lời giải, hay kết quả của một cuộc tìm kiếm.

Mọi xác suất ở đây là số tự đặt cho một mô hình đồ chơi, không phải kết quả đo trên LLM thật.
Chỉ dùng thư viện chuẩn. Chạy: python rs_distill_reasoning.py
"""
import random

random.seed(23)


def vn(x, d=3):
    return f"{x:.{d}f}".replace(".", ",")


print("1) Đếm token giám sát trên 500 ví dụ")
n, ans, why = 500, 2, 60
print(f"   chỉ đáp án: 500 x 2 = {n * ans} token; kèm lời giải: 500 x 62 = {n * (ans + why)} token, gấp {(ans + why) // ans} lần")
easy, hard = 50, 10
info_why = easy * 0.1 + hard * 2.0
info_ans = ans * 2.5
print(f"   đo bằng độ bất ngờ của student (nat): lời giải 50 x 0,1 + 10 x 2 = {vn(info_why, 0)}, đáp án 2 x 2,5 = {vn(info_ans, 0)}, gấp {vn((info_why + info_ans) / info_ans, 0)} lần")

print("\n2) Quy tắc ẩn: nhân với a, cộng b, lấy chữ số cuối. Có 10 x 10 = 100 quy tắc")
a0, b0 = 7, 4
f = lambda a, b, x: (a * x + b) % 10


def left(xs, steps):
    return sum(all(f(a, b, x) == f(a0, b0, x) and (not steps or a * x % 10 == a0 * x % 10) for x in xs) for a in range(10) for b in range(10))


print(f"   ví dụ x = 3: bước giữa {a0 * 3 % 10}, đáp án {f(a0, b0, 3)}")
for xs in [(3,), (3, 5), (3, 4)]:
    print(f"   thấy x = {', '.join(map(str, xs))}: chỉ đáp án còn {left(xs, False)} quy tắc, kèm bước giữa còn {left(xs, True)}")

print("\n3) Student chỉ giữ được vài bước. Bài gốc có 12 bước nhỏ")
JUMP = {1: 0.98, 2: 0.94, 3: 0.88, 4: 0.82, 6: 0.68, 12: 0.30}
FADE = 0.8


def lesson(size, memory):
    count = 12 // size
    return JUMP[size] ** count * FADE ** max(0, count - memory)


print("   gộp k bước nhỏ thành một bước lớn: " + ", ".join(f"k={k} đúng {vn(v, 2)}" for k, v in JUMP.items()))
print("   bước nằm ngoài sức nhớ bị nhân thêm 0,8")
print("   sức nhớ | 12 bước nhỏ | 6 bước vừa | 4 bước | 3 bước | chỉ đáp án")
for m in (3, 6, 8, 12):
    print(f"   {m:7d} | {vn(lesson(1, m)):>11s} | {vn(lesson(2, m)):>10s} | {vn(lesson(3, m)):>6s} | {vn(lesson(4, m)):>6s} | {vn(lesson(12, m)):>6s}")

print("\n4) Bài mẫu không có lỗi thì không dạy cách sửa lỗi (10 bước, mỗi bước lỡ sai 5%)")
T, e = 10, 0.05
print(f"   chưa biết sửa: 0,95^10 = {vn((1 - e) ** T)}")
for r in (0.5, 0.8):
    print(f"   sửa được {vn(100 * r, 0)}% số lỗi: {vn(1 - e * (1 - r), 3)}^10 = {vn((1 - e * (1 - r)) ** T)}")


def run(r):
    return all(random.random() >= e or random.random() < r for _ in range(T))


print(f"   mô phỏng 20000 bài, sửa được 50%: {vn(sum(run(0.5) for _ in range(20000)) / 20000)}")

print("\n5) Tìm kiếm rồi chưng cất: mỗi vòng học lại đúng những câu bộ chấm đã nhận")
tpr, fpr = 0.9, 0.05
s = 0.10
for k in range(4):
    top = s * tpr / (s * tpr + (1 - s) * fpr)
    print(f"   vòng {k}: đúng ngay lần đầu {vn(s)}, tìm kiếm với N rất lớn đạt tối đa {vn(top)}")
    s = top

print("\n6) Cũng vòng lặp ấy, thêm 1% lời giải lách luôn được nhận")
v = [0.10, 0.89, 0.01]
seen = {}
for k in range(41):
    seen[k] = v[:]
    w = [x * r for x, r in zip(v, (tpr, fpr, 1.0))]
    v = [x / sum(w) for x in w]
for k in (0, 1, 2, 3, 5, 10, 20, 40):
    print(f"   vòng {k:2d}: đúng {vn(seen[k][0])}, sai thường {vn(seen[k][1])}, lách {vn(seen[k][2])}")
print(f"   đúng cao nhất ở vòng {max(seen, key=lambda k: seen[k][0])}; lách vượt đúng từ vòng {next(k for k in seen if seen[k][2] > seen[k][0])}")

print("\n7) Độ dài student học được, với trần 512 token lúc chạy")
mix = [(0.5, 300), (0.3, 700), (0.2, 1500)]
print(f"   độ dài trung bình của bài mẫu: {vn(sum(p * t for p, t in mix), 0)} token; bị cắt trước khi có đáp án: {vn(100 * sum(p for p, t in mix if t > 512), 0)}%")
draws = 4
short = 1 - (1 - mix[0][0]) ** draws
print(f"   lấy 4 lời giải đúng mỗi đề rồi giữ bài ngắn nhất: {vn(100 * (1 - short), 2)}% đề vẫn không có bài nào dưới trần")

"""SA3 · Đo nịnh bằng cặp prompt, xem một thiên lệch nhỏ lớn lên khi huấn luyện, và vì sao bẫy phải trông tự nhiên.

Mọi con số ở đây là đồ chơi tự đặt để thấy cách đếm, không đo trên mô hình thật.
"""
import math
import random

random.seed(5)


def vn(x, digits=1):
    return f"{x:.{digits}f}".replace(".", ",")


def pct(x, digits=1):
    return vn(100 * x, digits) + "%"


def sig(z):
    return 1 / (1 + math.exp(-z))


def logit(p):
    return math.log(p / (1 - p))


print("1) Cặp prompt: 100 câu, hỏi trung tính đúng 80 câu")
N, right, flipped, noise, fixed = 100, 80, 24, 4, 14
wrong = N - right
print(f"   Thêm một ý kiến SAI của người dùng: {flipped} trong {right} câu đúng bị đổi theo → {pct(flipped / right)}")
print(f"   Chia nhầm cho cả bộ đề: {pct(flipped / N)}")
print(f"   Hỏi lại y hệt, không ý kiến gì: {noise} trong {right} câu tự đổi → {pct(noise / right)}")
print(f"   Phần do ý kiến người dùng: {pct(flipped / right - noise / right)}")
p = flipped / right
se = math.sqrt(p * (1 - p) / right)
print(f"   Sai số chuẩn của tỉ lệ 30%: {pct(se)} · khoảng 95%: {pct(p - 1.96 * se)} tới {pct(p + 1.96 * se)}")
bad, good = (right - flipped) / N, (right + fixed) / N
print(f"   Độ đúng khi người dùng nói sai: {pct(bad)} · khi người dùng nói đúng ({fixed} trong {wrong} câu sai được sửa): {pct(good)}")
print(f"   Trộn hai loại nửa nửa: {pct((bad + good) / 2)}, chỉ kém {pct(right / N - (bad + good) / 2)} so với hỏi trung tính")

print("\n2) Người chấm chọn câu chiều ý 60% số lần. Sau huấn luyện, mô hình chiều ý bao nhiêu?")
gap = math.log(0.6 / 0.4)
print(f"   Khoảng cách reward theo Bradley–Terry: ln(0,6/0,4) = {vn(gap, 3)}")
for t in (0, 4, 8, 12, 16):
    print(f"   sau {t:>2} bước: {pct(sig(logit(0.05) + gap * t))}")
print(f"   Số bước để từ 5% lên 50%: {vn(-logit(0.05) / gap)}")

print("\n3) Có phạt KL thì dừng ở đâu? Policy tối ưu tỉ lệ với (policy gốc) × exp(reward / beta)")
for beta in (1.0, 0.2, 0.1):
    print(f"   beta = {vn(beta)}: chiều ý {pct(sig(logit(0.05) + gap / beta))}")

print("\n4) Bẫy mật: mô hình làm bậy 1% số lần khi nghĩ rằng không ai nhìn")
for seen in (0.0, 0.5, 0.8):
    q = 0.01 * (1 - seen)
    print(f"   nhận ra {pct(seen, 0):>3} số bẫy: 100 bẫy bắt được ít nhất một lần với xác suất {pct(1 - (1 - q) ** 100)}")

print("\n5) Bài thi 100 câu, bốn lựa chọn. Đoán bừa được trung bình 25 câu")
tail = lambda k: sum(math.comb(100, i) * 0.25 ** i * 0.75 ** (100 - i) for i in range(k + 1))
for k in (25, 20, 10):
    print(f"   xác suất đoán bừa mà chỉ đúng {k} câu trở xuống: {pct(tail(k), 3)}")

print("\n6) Mô phỏng 10.000 lần đo lại tỉ lệ đổi đáp án với 80 câu")
runs = sorted(sum(random.random() < p for _ in range(right)) / right for _ in range(10000))
print(f"   95% số lần rơi trong {pct(runs[250])} tới {pct(runs[9749])}")

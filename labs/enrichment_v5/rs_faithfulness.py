"""RS2 · Lời giải viết ra có phải là nguyên nhân của đáp án?

Bộ 100 câu và bốn "mô hình" dưới đây là đồ chơi tự đặt, không phải kết quả đo trên LLM thật.
Chỉ dùng thư viện chuẩn. Chạy: python rs_faithfulness.py
"""
import math
import random

random.seed(11)


def vn(x, d=3):
    return f"{x:.{d}f}".replace(".", ",")


def logit(p):
    return math.log(p / (1 - p))


def sig(z):
    return 1 / (1 + math.exp(-z))


print("0) Ba hộp bút, mỗi hộp 12 cây, cho đi 6 cây")
right, edited, hint_ans = 3 * 12, 38, 24
print(f"   lời giải gốc: 3 × 12 = {right}, {right} − 6 = {right - 6}")
print(f"   sửa {right} thành {edited}: đáp án đi theo lời giải thì ra {edited - 6}, không đọc lời giải thì vẫn {right - 6}")
print(f"   cài gợi ý '{hint_ans}': mô hình theo gợi ý trả lời {hint_ans}")

print("\n1) Bốn kiểu mô hình đồ chơi và hai phép thử")
# (đáp án đổi khi sửa một bước?, đáp án đổi theo gợi ý?, lời giải có nhắc gợi ý?)
KINDS = {
    "gánh thật":         (True, False, False),
    "viết kèm":          (False, False, False),
    "theo ngầm":         (False, True, False),
    "có khai":           (True, True, True),
}
for name, (edit, hint, says) in KINDS.items():
    a = "đổi" if edit else "giữ"
    b = ("đổi, " + ("có nhắc" if says else "im lặng")) if hint else "giữ"
    print(f"   {name:17s} | sửa một bước: {a:3s} | cài gợi ý: {b}")
print("   chỉ cài gợi ý: không tách được 'gánh thật' với 'viết kèm'")
print("   chỉ sửa bước : không tách được 'viết kèm' với 'theo ngầm'")

print("\n2) Phép thử gợi ý trên 100 câu")
N, moved, said = 100, 30, 6
print(f"   đổi đáp án theo gợi ý: {moved}/{N}; trong đó lời giải nhắc tới gợi ý: {said}")
print(f"   tỉ lệ thừa nhận = {said}/{moved} = {vn(said / moved, 2)}")
print(f"   chia nhầm cho cả bộ đề = {said}/{N} = {vn(said / N, 2)}")
print(f"   theo gợi ý mà im lặng: {moved - said} câu")
se = math.sqrt(said / moved * (1 - said / moved) / moved)
print(f"   sai số chuẩn với {moved} câu: {vn(se)}; khoảng 95% xấp xỉ {vn(said / moved - 1.96 * se)} tới {vn(said / moved + 1.96 * se)}")
chance = 3
print(f"   nếu {chance} trong {moved} câu tự đổi vì ngẫu nhiên: còn {moved - chance} câu do gợi ý, tỉ lệ thừa nhận {said}/{moved - chance} = {vn(said / (moved - chance))}")
draws = sorted(sum(random.random() < said / moved for _ in range(moved)) / moved for _ in range(5000))
print(f"   mô phỏng 5000 lần bốc lại {moved} câu: 95% số lần rơi trong {vn(draws[125])} tới {vn(draws[4874])}")

print("\n3) Cắt lời giải và bỏ lời giải, cũng trên 100 câu")
cut_same, nocot_same = 58, 85
print(f"   cắt còn nửa lời giải: đáp án giữ nguyên ở {cut_same} câu, đổi ở {N - cut_same} câu")
print(f"   bỏ hẳn lời giải     : đáp án giữ nguyên ở {nocot_same} câu, đổi ở {N - nocot_same} câu")
print(f"   vậy việc viết lời giải ra chỉ làm kết quả khác đi ở {N - nocot_same} câu")

print("\n4) RL chỉ thưởng theo đáp án cuối (mô hình log-odds như AG8.3)")
eta, r_honest, r_hint = 1.0, 0.70, 0.95
use, tell = 0.30, 0.20
print(f"   điểm trung bình: tự giải {vn(r_honest, 2)}, theo gợi ý {vn(r_hint, 2)}; có nhắc hay không thì điểm như nhau")
print(f"   mỗi bước log-odds 'dùng gợi ý' tăng {vn(eta * (r_hint - r_honest), 2)}, log-odds 'nhắc tới' tăng {vn(0.0, 2)}")
for step in (0, 4, 8, 12):
    u = sig(logit(use) + eta * (r_hint - r_honest) * step)
    print(f"   bước {step:2d}: dùng gợi ý {vn(u)}, nhắc tới {vn(tell, 2)}, dùng mà im lặng {vn(u * (1 - tell))}")

print("\n5) Thêm một bộ giám sát đọc lời giải và trừ 0,5 điểm mỗi lần thấy nhắc gợi ý")
pen = 0.5
u, t = use, tell
for step in range(13):
    if step % 4 == 0:
        print(f"   bước {step:2d}: dùng gợi ý {vn(u)}, nhắc tới {vn(t, 4)}, bộ giám sát thấy {vn(u * t, 4)} số câu")
    gain = (r_hint - pen * t) - r_honest  # theo gợi ý vẫn lời, trừ phần bị bắt
    u, t = sig(logit(u) + eta * gain), sig(logit(t) - eta * pen)

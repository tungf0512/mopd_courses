"""OV8 · Agent nhiều lượt: teacher nên thấy gì. Một ván bốn lượt tự đặt, và phép đếm lại của bảng so sánh."""
from math import ceil, log

# (hành động của student, student chọn nó với xác suất nào, teacher chỉ nhìn việc đã xảy ra thì chọn với xác suất nào)
TURNS = [
    ("mở ngăn kéo", 0.50, 0.40),
    ("mở lại ngăn kéo", 0.60, 0.05),
    ("đi vào bếp", 0.20, 0.50),
    ("mở lại ngăn kéo", 0.60, 0.05),
]
PULL = 0.3  # mỗi đoạn suy nghĩ cũ kéo teacher thêm 30% về phía student. Giả định của đồ chơi.


def seen_with_thoughts(p, clean, turn, pull=PULL):
    lam = min(1.0, pull * turn)
    return (1 - lam) * clean + lam * p


print("1. Điểm log-tỉ số cho hành động của từng lượt")
total_h = total_s = 0.0
for t, (name, p, clean) in enumerate(TURNS):
    full = seen_with_thoughts(p, clean, t)
    a_h, a_s = log(full / p), log(clean / p)
    total_h += a_h
    total_s += a_s
    print(f"   lượt {t + 1} {name:16s} student {p:.2f} | trạng thái: teacher {clean:.3f}, điểm {a_s:+.2f} | đủ lịch sử: teacher {full:.3f}, điểm {a_h:+.2f}")
print(f"   cộng bốn lượt: trạng thái {total_s:+.2f}, đủ lịch sử {total_h:+.2f}")
h2, h4 = (log(seen_with_thoughts(0.6, 0.05, t) / 0.6) for t in (1, 3))
print(f"   cùng một lỗi, lượt 2 so với lượt 4 khi đọc đủ lịch sử: nhẹ đi {h2 / h4:.0f} lần")

print("\n2. Chia lại ngân sách của State-OPD: M = 4, beta = 2")
for turns in (4, 10, 30):
    extra, states = 2 * (4 - 1), ceil(turns / 2)
    print(f"   ván {turns} lượt: chọn {states} chỗ, mỗi chỗ viết thêm {extra} câu, tổng {turns + extra * states} (bốn ván thường: {4 * turns})")

print("\n3. Thắng nhiều mục mà trung bình vẫn thua (số của arXiv:2610.19789)")
grpo = [28.48, 0.83, 32.38, 70.80, 82.05, 32.16, 45.15, 66.02, 62.68, 58.99, 46.59, 70.02]
mean = sum(grpo) / 12
print(f"   GRPO, trung bình 12 mục: {mean:.2f}")
print(f"   ICSD về 0 ở WebShop 4B, nơi GRPO đạt 66,02: riêng mục này lấy đi {66.02 / 12:.2f} điểm trung bình")
print(f"   ICSD 44,75. Nếu mục ấy hòa GRPO: {44.75 + 66.02 / 12:.2f}")
print("\n4. Nhận xét ngắn của HINT, 75 lời được chấm tay: sai hoặc rỗng", f"{17.3 + 14.7:.1f}%")

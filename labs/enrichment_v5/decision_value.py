"""Giá trị của thông tin cho quyết định triển khai."""
from itertools import product

GAIN, LOSS, PRIOR = 10, 12, 0.6
P_PASS = {True: 0.8, False: 0.1}  # xác suất báo đạt khi mô hình tốt / không tốt


def act(good_mass, bad_mass):
    """Chọn triển khai hoặc giữ cũ, trả về giá trị chưa chuẩn hóa."""
    return max(0.0, good_mass * GAIN - bad_mass * LOSS)


def value_with_tests(count, prior=PRIOR, identical=False):
    if count == 0:
        return act(prior, 1 - prior)
    total = 0.0
    outcomes = [(r,) for r in (True, False)] if identical else product((True, False), repeat=count)
    for result in outcomes:
        good, bad = prior, 1 - prior
        for passed in result:
            good *= P_PASS[True] if passed else 1 - P_PASS[True]
            bad *= P_PASS[False] if passed else 1 - P_PASS[False]
        total += act(good, bad)
    return total


now = value_with_tests(0)
print("quyết định ngay", round(now, 3), "| ngưỡng", round(LOSS / (GAIN + LOSS), 3))
print("thông tin hoàn hảo đáng giá", round(PRIOR * GAIN - now, 3))
for k in (1, 2, 3):
    gain = value_with_tests(k) - value_with_tests(k - 1)
    print(f"lần thử {k}: tổng {value_with_tests(k):.3f}, thêm {gain:.3f}")
print("lần hai trùng lỗi thêm", round(value_with_tests(2, identical=True) - value_with_tests(1), 3))

print("niềm tin ban đầu → thí nghiệm đáng giá bao nhiêu")
for prior in (0.1, 0.3, 0.5, 0.6, 0.7, 0.8, 0.9):
    worth = value_with_tests(1, prior) - value_with_tests(0, prior)
    print(f"  {prior:.1f}: {worth:.2f} {'nên chạy nếu giá 2' if worth > 2 else 'không đáng 2'}")

assert abs(now - 1.2) < 1e-12 and abs(value_with_tests(1) - 4.32) < 1e-12
assert abs(value_with_tests(2) - 4.848) < 1e-12
assert abs(0.192 / (0.192 + 0.072) - 0.727) < 5e-4

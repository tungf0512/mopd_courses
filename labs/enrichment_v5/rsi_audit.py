"""Sản phẩm tốt hơn chưa chứng minh người cải tiến giỏi hơn."""
from math import log, log2
from statistics import mean, stdev

# Điểm cuối sau CÙNG ngân sách. Hàng: ai cải tiến. Cột: bắt đầu từ đâu. Mỗi ô 5 lần chạy.
cell = {
    ("cũ", "bản 0"): [35, 33, 37, 34, 36],
    ("mới", "bản 0"): [36, 34, 38, 35, 37],
    ("cũ", "bản 1"): [47, 45, 49, 46, 48],
    ("mới", "bản 1"): [48, 46, 50, 47, 49],
}
start = {"bản 0": 20, "bản 1": 35}
naive = mean(cell["mới", "bản 1"]) - start["bản 0"]
same = [a - b for a, b in zip(cell["mới", "bản 0"], cell["cũ", "bản 0"])]
print("tăng tổng cộng của sản phẩm:", naive)
print("cùng điểm xuất phát, cùng ngân sách, đổi người cải tiến: %+.1f" % mean(same))
a, b = cell["mới", "bản 0"], cell["cũ", "bản 0"]
se = (stdev(a) ** 2 / 5 + stdev(b) ** 2 / 5) ** 0.5
print("sai số chuẩn nếu các lần chạy độc lập: %.2f" % se)


def horizon(p, h50=60, slope=0.6):
    """Logistic theo log2 thời gian: tìm độ dài việc mà tỉ lệ thành công bằng p."""
    return 2 ** (log2(h50) - log(p / (1 - p)) / slope)


for p in (0.5, 0.8, 0.95):
    print(f"tỉ lệ thành công {p:.0%}: việc dài {horizon(p):.1f} phút")
print("nhân đôi mỗi 7 tháng thì gấp 10 sau %.1f tháng" % (7 * log2(10)))
print("ba lần chạy lại đều tốt khi thật ra hòa: %.3f" % 0.5**3, "· năm lần: %.3f" % 0.5**5)

assert naive == 28 and mean(same) == 1 and se == 1
assert round(horizon(0.8), 1) == 12.1 and round(7 * log2(10), 1) == 23.3

"""Vòng tự cải tiến chỉ 'đệ quy' khi mức tăng sau phụ thuộc vào chính mức tăng trước."""


def run(ratio, rounds=10, first=10.0):
    """Vòng đầu thêm 10 điểm; mỗi vòng sau thêm bằng ratio lần vòng trước."""
    total, gain, path = 0.0, first, [0.0]
    for _ in range(rounds):
        total += gain
        gain *= ratio
        path.append(total)
    return path


for ratio, name in [(0.5, "tắt dần"), (1.0, "đều đặn"), (1.2, "tăng tốc")]:
    p = run(ratio)
    print(f"tỉ số {ratio}: {name:9} sau 1, 3, 10 vòng: {p[1]:.1f} {p[3]:.1f} {p[10]:.1f}")

# Ba kịch bản cùng cho +10 ở vòng đầu và rất giống nhau ở vòng hai.
print("sau 2 vòng:", [round(run(r)[2], 1) for r in (0.5, 1.0, 1.2)])


def prove_or_test(gain, pass_bad, bad_share, rounds=20):
    """Gate chấp nhận mọi thay đổi tốt; thay đổi xấu lọt với xác suất pass_bad."""
    good = 1 - bad_share
    return rounds * (good * gain - bad_share * pass_bad * gain)


for leak in (0.0, 0.2, 0.6):
    print(f"60% đề xuất là xấu, gate lọt {leak:.0%}: tổng thay đổi {prove_or_test(1, leak, 0.6):+.1f}")

assert round(run(0.5)[10], 2) == 19.98 and run(1.0)[10] == 100 and round(run(1.2)[10], 1) == 259.6
assert round(prove_or_test(1, 0.2, 0.6), 6) == 5.6 and round(prove_or_test(1, 0.6, 0.6), 6) == 0.8

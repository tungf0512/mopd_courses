"""Độ quên và điểm dừng của một giai đoạn. Số liệu là ví dụ tự đặt."""
from math import exp, log

history = {
    "ban đầu": (60, 50, 55),
    "sau toán": (75, 52, 54),
    "sau code": (70, 68, 50),
    "sau chỉ dẫn": (66, 64, 72),
}
rows = list(history.values())
final = rows[-1]
peak = [max(col) for col in zip(*rows)]
print("quên:", [a - b for a, b in zip(peak, final)])
print("trung bình cuối", round(sum(final) / 3, 1), "| ghép đỉnh", round(sum(peak) / 3, 1))
for k, name in enumerate(("toán", "code", "chỉ dẫn")):
    print("teacher", name, "→", max(history, key=lambda stage: history[stage][k]))


def stop(harm, gain=20, scale=50):
    """Điểm cân bằng lợi biên và hại biên."""
    n = scale * log(gain / scale / harm)
    up, down = gain * (1 - exp(-n / scale)), harm * n
    return n, up, down, up - down


for recovered in (0, 0.8):
    n, up, down, net = stop(0.06 * (1 - recovered))
    print(f"phục hồi {recovered:.0%}: dừng n={n:.0f}, code +{up:.1f}, toán −{down:.1f}, lãi {net:.1f}")

assert [a - b for a, b in zip(peak, final)] == [9, 4, 0]
assert round(sum(peak) / 3 - sum(final) / 3, 1) == 4.3
assert [round(x, 1) for x in stop(0.06)] == [94.9, 17.0, 5.7, 11.3]
assert [round(x, 1) for x in stop(0.012)] == [175.3, 19.4, 2.1, 17.3]

"""Option: hành động kéo dài nhiều bước, và phương trình Bellman theo thời gian thật."""

gamma = 0.9
walk = gamma**5 * 10  # đi 5 bước rồi nhận 10
short = 2 + gamma**2 * 4  # nhận 2 ngay, hai bước sau tới chỗ đáng giá 4
print("option dài %.3f · option ngắn %.3f" % (walk, short))
print("nếu quên thời gian và chiết khấu một lần: dài %.2f · ngắn %.2f" % (gamma * 10, 2 + gamma * 4))


def sweeps(length, jumps):
    """Số lượt quét value iteration để ô đầu hành lang biết phần thưởng ở cuối."""
    V, n = [0.0] * length + [1.0], 0
    while V[0] == 0:
        V = [max(gamma**j * V[min(length, i + j)] for j in jumps) for i in range(length)] + [1.0]
        n += 1
    return n, V[0]


print("hành lang 60 ô, chỉ bước đơn:", sweeps(60, [1]))
print("thêm option 10 bước         :", sweeps(60, [1, 10]))

# Độ dài trung bình của option khi mỗi bước dừng với xác suất b.
for b in (1.0, 0.2, 0.01):
    print(f"xác suất dừng {b}: kéo dài trung bình {1 / b:.0f} bước")

# Quyết định cấp cao ít hơn nên gán công ngắn hơn.
tokens, turns, plans = 12_000, 40, 5
print("một episode:", tokens, "token,", turns, "lượt,", plans, "mục tiêu con")

assert walk > short - 1 and round(walk, 3) == 5.905 and round(short, 2) == 5.24
assert sweeps(60, [1])[0] == 60 and sweeps(60, [1, 10])[0] == 6
assert abs(sweeps(60, [1])[1] - gamma**60) < 1e-12

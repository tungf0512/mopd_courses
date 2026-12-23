"""Người ra đề được thưởng 1 - tỉ lệ giải được, trừ khi không ai giải được."""


def reward(p, G):
    """Kỳ vọng của (1 - r) · 1[r > 0] với r là trung bình G lần giải."""
    return (1 - p) - (1 - p) ** G


def best(G):
    """Đạo hàm bằng 0 khi (1-p)^(G-1) = 1/G."""
    return 1 - G ** (-1 / (G - 1))


for G in (2, 4, 8, 16, 64):
    p = best(G)
    grid = max((i / 1000 for i in range(1001)), key=lambda x: reward(x, G))
    print(f"G={G:2}: đề được thưởng nhất có tỉ lệ giải {p:.3f} (dò lưới {grid:.3f}), thưởng {reward(p, G):.3f}")
    assert abs(p - grid) < 0.002

print("đề khó p=0,02 với G=8: bị chấm là không giải được %.3f số lần" % 0.98**8)
for p in (0.0, 0.02, 0.257, 0.5, 0.9, 1.0):
    print(f"p={p}: thưởng {reward(p, 8):.3f}, p(1-p)={p * (1 - p):.3f}")

# Đề hỏng: đáp án ngẫu nhiên, người giải trúng 25%. Người ra đề vẫn được thưởng gần tối đa.
print("đề hỏng trúng ngẫu nhiên 25%%: thưởng %.3f so với trần %.3f" % (reward(0.25, 8), reward(best(8), 8)))

assert round(best(8), 3) == 0.257 and round(best(4), 2) == 0.37 and best(2) == 0.5
assert round(0.98**8, 3) == 0.851 and reward(0.25, 8) > 0.99 * reward(best(8), 8)

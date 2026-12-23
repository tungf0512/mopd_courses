"""Vì sao chuỗi dài làm RL đứng im, và ba cách đưa tỉ lệ thành công lên trên 0."""

G = 8


def useful(p, g=G):
    """Xác suất nhóm có cả câu đúng lẫn câu sai."""
    return 1 - p**g - (1 - p) ** g


for q in (0.8, 0.95):
    for T in (5, 10, 20):
        p = q**T
        print(f"mỗi lượt đúng {q}, {T:2} lượt: thành công {p:.3f}, nhóm có tín hiệu {useful(p):.3f}")
print("0/100 lần thành công: cận trên 95%% của p là %.3f" % (1 - 0.05 ** (1 / 100)))


def train(schedule, q=0.7, lr=0.03, steps=300):
    """Mô hình đồ chơi: kỹ năng mỗi lượt tăng theo xác suất nhóm có tín hiệu."""
    log = []
    for step in range(steps):
        T = schedule(step, q)
        q += lr * useful(q**T) * (1 - q)
        log.append(q**20)
    return q, log


runs = {
    "luôn 20 lượt": lambda s, q: 20,
    "tăng 5 → 10 → 20": lambda s, q: 5 if s < 80 else 10 if s < 160 else 20,
    "gợi ý trước 15 bước rồi rút dần": lambda s, q: 20 - max(0, 15 - s // 12),
}
result = {}
for name, plan in runs.items():
    q, log = train(plan)
    result[name] = log[-1]
    print(f"{name:32} q cuối {q:.3f} · thành công ở 20 lượt {log[-1]:.3f}")

assert round(0.8**10, 3) == 0.107 and round(useful(0.8**10), 3) == 0.597
assert round(0.8**20, 4) == 0.0115 and round(useful(0.8**20), 3) == 0.089
assert result["tăng 5 → 10 → 20"] > 3 * result["luôn 20 lượt"]

"""Gán công theo quỹ đạo, theo trạng thái trùng (GiGPO) và theo value."""
from collections import defaultdict
from statistics import mean, pstdev

gamma = 0.9
# mỗi bước: (trạng thái, hành động); phần thưởng chỉ ở cuối
runs = [
    ([("gốc", "mở đúng file"), ("file đúng", "sửa đúng")], 1),
    ([("gốc", "mở đúng file"), ("file đúng", "sửa sai")], 0),
    ([("gốc", "mở nhầm file"), ("file nhầm", "sửa bừa")], 0),
    ([("gốc", "mở nhầm file"), ("file nhầm", "sửa bừa")], 0),
]
z = lambda x, xs: (x - mean(xs)) / (pstdev(xs) + 1e-6) if pstdev(xs) else 0.0
R = [r for _, r in runs]
episode = [z(r, R) for r in R]

groups = defaultdict(list)
for i, (steps, r) in enumerate(runs):
    for t, (state, action) in enumerate(steps):
        groups[state].append((i, t, action, gamma ** (len(steps) - 1 - t) * r))
step = {(i, t): z(ret, [g[3] for g in rows]) for rows in groups.values() for i, t, _, ret in rows}

# Value đúng của policy lấy mẫu: ở file đúng, sửa đúng 1/2; ở gốc, mở đúng 1/2.
V = {"gốc": 0.5 * gamma * 0.5, "file đúng": 0.5, "file nhầm": 0.0}
print("lượt                      cả quỹ đạo   trạng thái trùng   TD với value")
td = {}
for i, (steps, r) in enumerate(runs):
    for t, (state, action) in enumerate(steps):
        nxt = gamma * V[steps[t + 1][0]] if t + 1 < len(steps) else r
        td[i, t] = nxt - V[state]
        print(f"{i + 1}.{t + 1} {action:22} {episode[i]:+8.2f} {step[i, t]:+14.2f} {td[i, t]:+16.3f}")

by_action = lambda a: mean(step[i, t] for i, (s, _) in enumerate(runs) for t, x in enumerate(s) if x[1] == a)
print("trung bình ở gốc: mở đúng %.2f, mở nhầm %.2f" % (by_action("mở đúng file"), by_action("mở nhầm file")))

assert round(episode[0], 2) == 1.73 and round(episode[1], 2) == -0.58
assert step[0, 1] > 0.99 and step[1, 1] < -0.99 and step[2, 1] == 0
assert step[1, 0] < 0 < td[1, 0]  # mẫu xấu số: GiGPO vẫn trừ, value thì cộng
assert by_action("mở đúng file") > 0 > by_action("mở nhầm file")

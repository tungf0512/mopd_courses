"""Lật bit: chuỗi 0/1 dài n phải thành chuỗi đích. Có và không có nhìn lại (HER)."""
from random import Random

n, gamma = 5, 0.9


def train(hindsight, episodes=1500, seed=0):
    rnd = Random(seed)
    Q, wins = {}, []
    get = lambda s, g: Q.setdefault((s, g), [0.0] * n)
    for _ in range(episodes):
        s, g = rnd.randrange(2**n), rnd.randrange(2**n)
        path = []
        for _ in range(n):
            if s == g:
                break
            q = get(s, g)
            a = rnd.randrange(n) if rnd.random() < 0.2 else max(range(n), key=lambda i: (q[i], rnd.random()))
            s2 = s ^ (1 << a)
            path.append((s, a, s2))
            s = s2
        wins.append(s == g)
        goals = [g] + ([s] if hindsight and path else [])  # đích nhìn lại: nơi thật sự tới
        for goal in goals:
            for x, a, y in reversed(path):
                hit = y == goal
                q = get(x, goal)
                q[a] += 0.5 * ((1.0 if hit else gamma * max(get(y, goal))) - q[a])
    return wins


for flag in (False, True):
    late = [sum(train(flag, seed=k)[-300:]) / 300 for k in range(5)]
    print("có HER " if flag else "không HER", "· tỉ lệ tới đích 300 episode cuối: %.2f" % (sum(late) / 5))
    if flag:
        assert sum(late) / 5 > base + 0.15
    base = sum(late) / 5

print("số đích khác nhau khi n = 5, 20, 40:", [2**k for k in (5, 20, 40)])

# Thiên lệch: cửa chỉ mở 10% số lần. Học riêng từ những lần đã qua thì tưởng nó luôn mở.
rnd = Random(4)
tries = [rnd.random() < 0.1 for _ in range(5000)]
passed = [x for x in tries if x]
print("cửa mở thật %.2f, ước lượng từ các lần được gắn lại đích %.2f" % (sum(tries) / 5000, sum(passed) / len(passed)))

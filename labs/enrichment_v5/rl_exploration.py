"""Khám phá sâu: chuỗi 10 ô, thưởng chỉ ở ô cuối."""
from random import Random

N, GAMMA = 10, 0.95
print("đi ngẫu nhiên trúng cả chuỗi: 1 trên", 2 ** N)


def episodes_to_goal(bonus, seed, limit=3000):
    """Hành động 1 tiến một ô; hành động 0 quay về đầu và nhận ngay 0,01.

    Sau mỗi episode, lập kế hoạch lại trên mô hình đã thấy, có cộng bonus/căn(n).
    """
    rnd = Random(seed)
    n = [[0, 0] for _ in range(N)]
    top = bonus / (1 - GAMMA)  # hành động chưa thử: hi vọng cao nhất có thể
    for ep in range(1, limit + 1):
        V = [0.0] * (N + 1)
        q = lambda s, a: (0.01 * (a == 0) + bonus / n[s][a] ** 0.5 + GAMMA * V[s + 1 if a else 0]) if n[s][a] else top
        for _ in range(60):
            V = [max(q(s, 0), q(s, 1)) for s in range(N)] + [0.0]
        s = 0
        for _ in range(N):
            explore = bonus == 0 and rnd.random() < 0.1
            a = rnd.randrange(2) if explore else max((0, 1), key=lambda x: (q(s, x), rnd.random()))
            n[s][a] += 1
            s = s + 1 if a else 0
            if s == N:
                return ep
    return limit


plain = sorted(episodes_to_goal(0, s) for s in range(5))
count = sorted(episodes_to_goal(0.5, s) for s in range(5))
print("epsilon-greedy, trung vị số episode tới đích:", plain[2], "(trần 3000)")
print("thưởng 0,5/căn(n), trung vị:", count[2])

# RND thu nhỏ: người đoán học theo một mạng ngẫu nhiên cố định.
rnd = Random(1)
target = {s: rnd.gauss(0, 1) for s in range(5)}
guess = dict.fromkeys(range(5), 0.0)
err = {s: [] for s in range(5)}
for step in range(40):
    s = 0 if step % 4 else 1  # trạng thái 0 gặp thường, 1 thỉnh thoảng, 2-4 chưa gặp
    err[s].append((target[s] - guess[s]) ** 2)
    guess[s] += 0.2 * (target[s] - guess[s])
print("sai số còn lại theo tỉ lệ ban đầu: gặp 30 lần %.4f, gặp 10 lần %.4f, chưa gặp 1" % (0.8 ** 60, 0.8 ** 20))

# Tivi nhiễu: đoán khung hình tiếp theo (đồng xu 0/1) không bao giờ hết sai.
p, errors = 0.5, []
for _ in range(4000):
    x = rnd.randrange(2)
    errors.append((x - p) ** 2)
    p += 0.01 * (x - p)
print("sai số đoán đồng xu sau 4000 lần: %.3f" % (sum(errors[-1000:]) / 1000))

assert 2**N == 1024 and count[2] < 100 < plain[2]
assert abs(sum(errors[-1000:]) / 1000 - 0.25) < 0.01
assert abs((target[0] - guess[0]) ** 2 / target[0] ** 2 - 0.8**60) < 1e-6

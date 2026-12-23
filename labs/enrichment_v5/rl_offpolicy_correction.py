"""Sửa dữ liệu off-policy: trọng số cả quỹ đạo, từng bước, và cắt kiểu V-trace."""
from random import Random

pi, mu = [0.9, 0.1], [0.5, 0.5]
second = sum(m * (p / m) ** 2 for p, m in zip(pi, mu))
print("E[rho^2] mỗi bước %.2f; sau 10 và 20 bước %.0f và %.0f" % (second, second**10, second**20))

T, rnd, N = 10, Random(3), 8_000
# thưởng 1 mỗi lần chọn hành động 0; giá trị đúng dưới pi là 9
whole, step = [], []
for _ in range(N):
    w, total, per = 1.0, 0, 0.0
    for _ in range(T):
        a = rnd.random() >= mu[0]
        w *= pi[a] / mu[a]
        total += not a
        per += w * (not a)
    whole.append(w * total)
    step.append(per)
sd = lambda x: (sum((v - sum(x) / N) ** 2 for v in x) / N) ** 0.5
print("giá trị đúng 9 · cả quỹ đạo %.2f (độ lệch %.1f) · từng bước %.2f (độ lệch %.1f)" % (sum(whole) / N, sd(whole), sum(step) / N, sd(step)))


def vtrace(rewards, values, ratios, gamma=1.0, rho=1.0, c=1.0):
    """values có thêm một phần tử cuối để bootstrap."""
    out, carry = [0.0] * len(rewards), 0.0
    for t in reversed(range(len(rewards))):
        delta = min(rho, ratios[t]) * (rewards[t] + gamma * values[t + 1] - values[t])
        carry = delta + gamma * min(c, ratios[t]) * carry
        out[t] = values[t] + carry
    return out


print("V-trace on-policy:", vtrace([0, 0, 1], [0.5, 0.5, 0.5, 0], [1, 1, 1]))
print("V-trace, bước giữa rất lạ với policy mới:", vtrace([0, 0, 1], [0.5, 0.5, 0.5, 0], [1.8, 0.2, 1.8]))
for cap in (1.0, 1.8, 0.5):
    raw = [min(cap * m, p) for p, m in zip(pi, mu)]
    print(f"cắt rho ở {cap}: policy thật sự được đánh giá", [round(x / sum(raw), 3) for x in raw])

assert round(second, 2) == 1.64 and round(second**20) == 19810
assert vtrace([0, 0, 1], [0.5, 0.5, 0.5, 0], [1, 1, 1]) == [1, 1, 1]
assert [round(x, 3) for x in vtrace([0, 0, 1], [0.5, 0.5, 0.5, 0], [1.8, 0.2, 1.8])] == [0.6, 0.6, 1.0]
assert sd(step) < sd(whole)

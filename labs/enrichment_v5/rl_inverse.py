"""Suy ngược phần thưởng từ hành vi: MaxEnt IRL trên bốn đường đi."""
from math import exp

# đặc trưng: (số phút, đi qua công viên)
paths = {"đường lớn": (10, 0), "công viên": (12, 1), "vòng xa": (20, 1), "kẹt xe": (18, 0)}
demo = {"đường lớn": 0.3, "công viên": 0.6, "vòng xa": 0.1, "kẹt xe": 0.0}


def policy(theta):
    score = {k: exp(sum(t * f for t, f in zip(theta, v))) for k, v in paths.items()}
    return {k: s / sum(score.values()) for k, s in score.items()}


def features(dist):
    return [sum(dist[k] * paths[k][i] for k in paths) for i in range(2)]


want, theta = features(demo), [0.0, 0.0]
for step in range(20_000):
    have = features(policy(theta))
    theta = [t + lr * (w - h) for t, lr, w, h in zip(theta, (0.01, 0.2), want, have)]
got = policy(theta)
print("đặc trưng của người: %.2f phút, công viên %.2f" % tuple(want))
print("theta: mỗi phút %.3f, công viên %+.3f" % tuple(theta))
print("policy khớp:", {k: round(p, 3) for k, p in got.items()})
print("đổi 1 lần qua công viên lấy %.1f phút" % (-theta[1] / theta[0]))

# Phần thưởng không duy nhất: cộng hằng số cho mọi đường thì policy không đổi.
print("cộng 7 cho mọi đường: tỉ lệ giữa hai đường vẫn", round(exp(7 + 1) / exp(7 + 0), 3), "=", round(exp(1), 3))

# GAIL: bộ phân biệt tối ưu và phần thưởng lấy từ nó.
for k in paths:
    d = demo[k] / (demo[k] + 0.25)  # policy ban đầu đều 0,25
    print(f"{k:10} D* = {d:.3f}")

assert all(abs(a - b) < 1e-3 for a, b in zip(features(got), want))
assert theta[0] < 0 < theta[1] and got["kẹt xe"] > 0

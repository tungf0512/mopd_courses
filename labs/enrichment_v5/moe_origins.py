"""Mixture of experts bản gốc: hợp tác, cạnh tranh và responsibility."""
from math import exp, log, sqrt, pi

def normal(y, m, s):
    return exp(-0.5 * ((y - m) / s) ** 2) / (s * sqrt(2 * pi))

# 1) Một mẫu, hai expert: ai nhận gradient?
y, out, gate, s = 1.0, [0.8, 0.0], [0.5, 0.5], 0.5
residual = y - sum(g * o for g, o in zip(gate, out))
cooperative = [g * residual for g in gate]               # hướng tăng của o_i, bỏ hằng số 2
joint = [g * normal(y, o, s) for g, o in zip(gate, out)]
resp = [j / sum(joint) for j in joint]
competitive = [r * (y - o) / s ** 2 for r, o in zip(resp, out)]
print("hợp tác  : sai số chung %.2f, hai expert cùng bị đẩy" % residual, [round(v, 3) for v in cooperative])
print("cạnh tranh: responsibility", [round(r, 3) for r in resp], "lực đẩy", [round(v, 3) for v in competitive])

# 2) EM: hai chế độ dữ liệu, gate biết x thuộc nhóm nào
data = [("trái", v) for v in (0.9, 1.1, 1.0, 1.2)] + [("phải", v) for v in (-1.0, -0.8, -1.1, -0.9)]
means, gates, s = [0.2, -0.1], {"trái": [0.5, 0.5], "phải": [0.5, 0.5]}, 0.5
history = []
for step in range(12):
    R, ll = [], 0.0
    for x, v in data:
        j = [gates[x][i] * normal(v, means[i], s) for i in range(2)]
        ll += log(sum(j)); R.append([a / sum(j) for a in j])
    history.append(ll)
    means = [sum(r[i] * v for r, (_, v) in zip(R, data)) / sum(r[i] for r in R) for i in range(2)]
    for g in gates:
        rows = [r for r, (x, _) in zip(R, data) if x == g]
        gates[g] = [sum(r[i] for r in rows) / len(rows) for i in range(2)]
    if step in (0, 1, 3, 11):
        print(f"vòng {step + 1:2}: mean {means[0]:+.3f} {means[1]:+.3f} | gate trái {gates['trái'][0]:.3f} | log-lik {ll:.3f}")

assert abs(sum(resp) - 1) < 1e-12 and resp[0] > 0.85
assert cooperative[1] > 0 and cooperative[0] == cooperative[1]
assert all(b >= a - 1e-9 for a, b in zip(history, history[1:]))
assert abs(means[0] - 1.05) < 0.01 and abs(means[1] + 0.95) < 0.01

"""Chưng cất diffusion bằng hiệu hai score, và vì sao nó chọn một mode."""
from math import exp, log, pi, sqrt
from statistics import NormalDist

W, AT, S = (0.7, 0.3), (-2.0, 2.0), 0.5        # teacher: hai cụm
def real(x, s):
    v = S * S + s * s
    d = [(x - m) ** 2 / (2 * v) for m in AT]; b = min(d)
    e = [w * exp(b - a) for w, a in zip(W, d)]
    logp = log(sum(e)) - b - 0.5 * log(2 * pi * v)
    return logp, sum(a * (m - x) for a, m in zip(e, AT)) / sum(e) / v
noise = [NormalDist().inv_cdf((i + 0.5) / 100) for i in range(100)]

def dmd_grad(mu, sd, s):                       # E[(score_giả - score_thật) · dx/dtheta]
    v = sd * sd + s * s; g_mu = g_sd = 0.0
    for e in noise:                             # nhiễu của generator và nhiễu khuếch tán gộp làm một
        x = mu + sqrt(v) * e
        diff = -(x - mu) / v - real(x, s)[1]
        g_mu += diff / len(noise); g_sd += diff * e * sd / sqrt(v) / len(noise)
    return g_mu, g_sd
def kl(mu, sd, s):
    v = sd * sd + s * s
    return sum(-0.5 * log(2 * pi * v) - e * e / 2 - real(mu + sqrt(v) * e, s)[0] for e in noise) / len(noise)

h = 1e-4
numeric = (kl(0.3 + h, 0.8, 0.6) - kl(0.3 - h, 0.8, 0.6)) / (2 * h)
print(f"đạo hàm reverse KL theo mu: hiệu score {dmd_grad(0.3, 0.8, 0.6)[0]:+.4f} | sai phân {numeric:+.4f}")

def train(mu, sd=1.0, steps=500, levels=(2.0, 1.0, 0.5, 0.2)):
    for _ in range(steps):
        gm = [dmd_grad(mu, sd, s) for s in levels]
        mu -= 0.05 * sum(g[0] for g in gm) / len(gm)
        sd = max(0.05, sd - 0.05 * sum(g[1] for g in gm) / len(gm))
    return mu, sd
ends = {start: train(start) for start in (-1.0, 0.3, 3.0)}
for start, (mu, sd) in ends.items():
    print(f"student một bước, xuất phát {start:+.1f}: mean {mu:+.2f}, sd {sd:.2f}")
mean = sum(w * m for w, m in zip(W, AT)); sd = sqrt(S * S + sum(w * (m - mean) ** 2 for w, m in zip(W, AT)))
print(f"khớp forward KL (moment): mean {mean:+.2f}, sd {sd:.2f}, mật độ teacher tại đó {exp(real(mean, 0)[0]):.4f} so với đỉnh {exp(real(-2, 0)[0]):.3f}")

# Consistency: hai điểm trên cùng một quỹ đạo phải cho cùng điểm cuối
flow = lambda x, a, b: x * sqrt((S * S + b * b) / (S * S + a * a))   # ODE đúng cho dữ liệu N(0, S²)
print("điểm cuối tính từ các mức nhiễu trên cùng quỹ đạo:", [round(flow(flow(2.0, 3, s), s, 0), 4) for s in (3, 1.5, 0.5, 0)])

assert abs(dmd_grad(0.3, 0.8, 0.6)[0] - numeric) < 0.01
assert ends[-1.0][0] < -1.5 and abs(mean + 0.8) < 1e-9

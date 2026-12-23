"""Score centering: tách drift khỏi tín hiệu khi sampler lệch nhẹ so với trainer."""
from math import exp, log
import random

def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; return [v / sum(e) for v in e]
BIAS = [0.0, 0.0, 0.3, -0.3]                   # engine sinh mẫu luôn thiên về token 3
def pair(z): return softmax(z), softmax([a + b for a, b in zip(z, BIAS)])

def update(z, reward, how, clip=None):         # gradient kỳ vọng chính xác theo logit
    p, q = pair(z); V = range(len(z)); g = [0.0] * len(z)
    sbar = [q[a] - p[a] for a in V]            # E_q[score]
    for y in V:
        w = 1.0
        if how == "importance": w = p[y] / q[y] if clip is None else min(clip, p[y] / q[y])
        for a in V:
            s = (y == a) - p[a] - (sbar[a] if how == "centering" else 0)
            g[a] += q[y] * w * reward[y] * s
    return g

z = [0.0, 0.0, 0.0, 0.0]
flat = [1.0] * 4
print("phần thưởng luôn bằng 1, không có gì để học")
for how in ("thường", "importance", "centering"):
    print(f"  {how:10}: gradient", [round(v + 0.0, 4) for v in update(z, flat, how)])
print("  importance cắt ở 1:", [round(v, 4) for v in update(z, flat, "importance", clip=1.0)])

# Tách đôi: E_q[R s] = E_q[R]·s_bar + Cov_q(R, s)
R = [1.0, 0.0, 0.0, 0.0]; p, q = pair(z)
drift = [sum(a * b for a, b in zip(q, R)) * (q[a] - p[a]) for a in range(4)]
signal = update(z, R, "centering"); total = update(z, R, "thường")
print("token 0 được thưởng: drift", [round(v, 4) for v in drift], "+ tín hiệu", [round(v, 4) for v in signal])

def train(how, reward, steps=400, lr=0.5):
    z = [0.0] * 4
    for _ in range(steps): z = [a + lr * b for a, b in zip(z, update(z, reward, how))]
    return softmax(z)
print("sau 400 bước với phần thưởng hằng:", {h: [round(v, 3) for v in train(h, flat)] for h in ("thường", "centering")})
near = [1.0, 0.95, 0.95, 0.95]                 # token 0 chỉ nhỉnh hơn chút
print("token 0 nhỉnh hơn 0,05:           ", {h: [round(v, 3) for v in train(h, near)] for h in ("thường", "importance", "centering")})

# Phương sai: hệ số nhân phụ thuộc token hiếm, còn phép trừ thì không
rare = [6.0, 0.0]; P = softmax(rare); Q = softmax([rare[0], rare[1] - 3])
print(f"token hiếm: p {P[1]:.5f}, q {Q[1]:.5f}, tỉ số {P[1] / Q[1]:.1f}")

# Chỉ có top-k log-prob của sampler: lấy đuôi từ trainer, co giãn cho khớp khối lượng
V = 12; rng = random.Random(1)
zt = [rng.gauss(0, 2) for _ in range(V)]; pt = softmax(zt); qt = softmax([a + rng.gauss(0, 0.2) for a in zt])
exact = [b - a for a, b in zip(pt, qt)]
for k in (1, 2, 4, 8, 12):
    H = sorted(range(V), key=lambda i: -qt[i])[:k]
    tail_q, tail_p = 1 - sum(qt[i] for i in H), 1 - sum(pt[i] for i in H)
    rho = tail_q / tail_p if k < V else 0
    approx = [(qt[i] if i in H else rho * pt[i]) - pt[i] for i in range(V)]
    print(f"  k = {k:2}: sai số của score trung bình {sum(abs(a - b) for a, b in zip(exact, approx)):.4f}")

assert max(map(abs, update(z, flat, "centering"))) < 1e-12 and max(map(abs, update(z, flat, "importance"))) < 1e-12
assert max(abs(a + b - c) for a, b, c in zip(drift, signal, total)) < 1e-12
assert train("thường", flat)[2] > 0.9 and train("centering", near)[0] > 0.8 and train("thường", near)[0] < 0.05

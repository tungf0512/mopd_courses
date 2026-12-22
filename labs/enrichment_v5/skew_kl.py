"""Skew KL hai token: giá trị, cận và gradient theo logit."""
from math import exp, inf, log


def kl(p, q):
    if any(a > 0 and b == 0 for a, b in zip(p, q)):
        return inf
    return sum(a * log(a / b) for a, b in zip(p, q) if a > 0)


def skl(p, q, alpha):
    return kl(p, [alpha * a + (1 - alpha) * b for a, b in zip(p, q)])


def grad(p, q, alpha):
    m = [alpha * a + (1 - alpha) * b for a, b in zip(p, q)]
    g = [-(1 - alpha) * a / b for a, b in zip(p, m)]
    mean = sum(a * b for a, b in zip(q, g))
    return [a * (b - mean) for a, b in zip(q, g)]


p, q = [0.8, 0.2], [0.2, 0.8]
print("SKL", round(skl(p, q, 0.1), 3), "| forward KL", round(kl(p, q), 3))
print("tách hẳn:", kl([1, 0], [0, 1]), "so với", round(skl([1, 0], [0, 1], 0.1), 3))
print("gradient logit đầu: SKL", round(grad(p, q, 0.1)[0], 3), "| forward KL", round(q[0] - p[0], 3))

print("student bỏ quên token đầu:")
for rare in (1e-1, 1e-2, 1e-4, 1e-6):
    r = [rare, 1 - rare]
    print(f"  q={rare:g}: SKL {grad(p, r, 0.1)[0]:+.6f}   forward KL {rare - p[0]:+.3f}")

# Đối chiếu bằng sai phân trung tâm
z, h = [log(q[0]), log(q[1])], 1e-5


def loss_at(delta):
    raw = [exp(z[0] + delta), exp(z[1])]
    return skl(p, [x / sum(raw) for x in raw], 0.1)


numeric = (loss_at(h) - loss_at(-h)) / (2 * h)
assert abs(numeric - grad(p, q, 0.1)[0]) < 1e-8
assert round(skl(p, q, 0.1), 3) == 0.637 and round(kl(p, q), 3) == 0.832
assert abs(skl([1, 0], [0, 1], 0.1) - log(10)) < 1e-12
assert round(grad(p, q, 0.1)[0], 3) == -0.404

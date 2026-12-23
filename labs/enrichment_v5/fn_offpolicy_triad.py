"""Phản ví dụ của Nan Jiang: phủ đủ trạng thái mà policy gradient vẫn đứng yên."""
from math import exp

sig = lambda z: 1 / (1 + exp(-z))
# Hai trạng thái, hành động trái luôn được +1, phải được 0. Tham số theta dùng chung.
def left(theta, compatible):                  # xác suất chọn trái ở từng trạng thái
    return sig(theta), sig(theta if compatible else -theta)
def value(theta, weight, compatible):
    a, b = left(theta, compatible); return weight * a + (1 - weight) * b
def grad(theta, weight, compatible, h=1e-5):
    return (value(theta + h, weight, compatible) - value(theta - h, weight, compatible)) / (2 * h)

def learn(data_weight, true_weight, compatible, theta=0.0, steps=2000, lr=0.5):
    for _ in range(steps): theta += lr * grad(theta, data_weight, compatible)
    best = max(value(t / 10, true_weight, compatible) for t in range(-300, 301))
    return theta, value(theta, true_weight, compatible), best

print("phân phối thật (1, 0), policy chống lại chính nó")
for name, w in (("cập nhật theo dữ liệu 50/50", 0.5), ("có sửa tỉ trọng trạng thái", 1.0)):
    t, v, best = learn(w, 1.0, False)
    print(f"  {name}: theta {t:+.2f}, giá trị {v:.3f}, tốt nhất {best:.3f}")
t, v, best = learn(0.5, 1.0, True)
print(f"  policy tương thích, vẫn dữ liệu 50/50: theta {t:+.2f}, giá trị {v:.3f}")

print("lệch nhỏ epsilon: thật (0,5+e, 0,5-e), dữ liệu 50/50")
for e in (0.01, 0.05, 0.2, 0.5):
    _, v, best = learn(0.5, 0.5 + e, False)
    print(f"  e = {e}: hối tiếc {best - v:.3f}")

# Dữ liệu nghiêng nhầm phía thì còn tệ hơn đứng yên
_, v, best = learn(0.45, 0.55, False)
print(f"dữ liệu (0,45; 0,55), thật (0,55; 0,45): giá trị {v:.3f}, tốt nhất {best:.3f}, đứng yên được 0.500")

# Compatible: advantage có nằm trong không gian của score không?
def fit(compatible, theta=0.3):               # tìm v nhỏ nhất sai số A(s,a) ~ v * d log pi
    rows = []
    for s, p in enumerate(left(theta, compatible)):
        sign = 1 if compatible or s == 0 else -1
        for chosen, prob in ((1, p), (0, 1 - p)):
            rows.append((0.5 * prob, chosen - p, sign * (chosen - p)))
    v = sum(w * a * x for w, a, x in rows) / sum(w * x * x for w, _, x in rows)
    return v, sum(w * (a - v * x) ** 2 for w, a, x in rows)
print("khớp A theo score: chống nhau v = %.2f, sai số %.3f | tương thích v = %.2f, sai số %.3f" % (*fit(False), *fit(True)))

# Trọng số theo hành động (kiểu PPO) không đổi tỉ trọng trạng thái
beta = {0: 0.7, 1: 0.4}                       # policy thu dữ liệu
th = 0.4
def action_corrected():
    g = 0.0
    for s, p in enumerate(left(th, False)):
        sign = 1 if s == 0 else -1
        for a, b in ((1, beta[s]), (0, 1 - beta[s])):
            pi = p if a else 1 - p
            g += 0.5 * b * (pi / b) * a * sign * (a - p)
    return g
print(f"tỉ số theo hành động cho gradient {action_corrected():+.4f}, đúng bằng gradient trên trạng thái 50/50 {grad(th, 0.5, False):+.4f}, còn gradient thật {grad(th, 1.0, False):+.4f}")

assert abs(learn(0.5, 1.0, False)[0]) < 1e-6 and learn(1.0, 1.0, False)[1] > 0.99
assert abs(action_corrected() - grad(th, 0.5, False)) < 1e-6
assert fit(True)[1] < 1e-12 < fit(False)[1]

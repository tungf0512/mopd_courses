"""Chiều KL theo từng chỗ: lực kéo một token bị bỏ sót, hai tín hiệu chọn chỗ, và loss chỉ dạy thứ tự. Mô hình đồ chơi ba token."""
from math import exp, log


def softmax(z):
    m = max(z); e = [exp(v - m) for v in z]; return [v / sum(e) for v in e]


def kl(a, b):
    return sum(x * log(x / y) for x, y in zip(a, b))


def entropy(a):
    return -sum(x * log(x) for x in a)


def js(p, q):
    m = [(a + b) / 2 for a, b in zip(p, q)]; return (kl(p, m) + kl(q, m)) / 2


# Lực đẩy logit = gradient đổi dấu. Số dương nghĩa là token được kéo lên.
def reverse_pull(p, q):
    d = kl(p, q); return [a * (d - log(a / b)) for a, b in zip(p, q)]


def forward_pull(p, q):
    return [b - a for a, b in zip(p, q)]


def js_pull(p, q):
    half = [log(2 * a / (a + b)) / 2 for a, b in zip(p, q)]; mean = sum(a * h for a, h in zip(p, half))
    return [a * (mean - h) for a, h in zip(p, half)]


def order_pull(p, q):
    """Loss thứ tự kề nhau của O3PD: chỉ dùng q để xếp hạng."""
    rank = sorted(range(len(q)), key=lambda i: -q[i]); g = [0.0] * len(q)
    for hi, lo in zip(rank, rank[1:]):
        wrong = p[lo] / (p[hi] + p[lo]); g[hi] += wrong / (len(q) - 1); g[lo] -= wrong / (len(q) - 1)
    return g


def show(values, digits=4):
    return "  ".join(f"{v:+.{digits}f}" for v in values)


def walk(p, q, pull, steps=None, target=0.2, rate=0.5):
    """Đi `steps` bước, hoặc đi tới khi token B đạt `target`."""
    z = [log(v) for v in p]; n = 0
    while n != steps and not (steps is None and p[1] >= target):
        z = [a + rate * g for a, g in zip(z, pull(p, q))]; p = softmax(z); n += 1
    return n, p


Q = [0.5, 0.4, 0.1]
P = [0.89, 0.01, 0.10]
print("1) HAI LỰC TRÊN CÙNG BA TOKEN A, B, C")
print("teacher", Q, " student", P)
D = kl(P, Q)
print(f"reverse KL = {D:.4f}, forward KL = {kl(Q, P):.4f}")
print("ln(student/teacher)     ", show([log(a / b) for a, b in zip(P, Q)]))
print("lực của reverse KL      ", show(reverse_pull(P, Q)))
print("lực của forward KL      ", show(forward_pull(P, Q)))

print("\n2) BỎ SÓT NẶNG DẦN: lực vào B, và số bước để B lên 20%")
for b in (0.1, 0.01, 0.001, 0.0001):
    p = [0.9 - b, b, 0.1]; f, r = forward_pull(p, Q)[1], reverse_pull(p, Q)[1]
    print(f"student cho B {b * 100:5.2f}%: forward {f:.4f}, reverse {r:.5f}, gấp {f / r:6.1f} lần | bước: forward {walk(p, Q, forward_pull)[0]:3d}, reverse {walk(p, Q, reverse_pull)[0]:5d}")
print("JS cũng có thừa số xác suất student: lực vào B ở 1% là", f"{js_pull(P, Q)[1]:.4f}")

print("\n3) BỐN Ô: teacher phân vân và student bỏ sót là hai chuyện")
cells = {"phân vân, khớp": ([.40, .35, .25], [.42, .34, .24]), "phân vân, bỏ sót": ([.40, .35, .25], [.97, .02, .01]),
         "chắc chắn, bỏ sót": ([.02, .95, .03], [.95, .02, .03]), "chắc chắn, khớp": ([.95, .03, .02], [.93, .05, .02])}
rank = sorted(cells, key=lambda k: -js(cells[k][1], cells[k][0]))
for name, (q, p) in cells.items():
    print(f"{name:18}: entropy teacher {entropy(q):.2f} -> ngưỡng 0,8 {'CHỌN' if entropy(q) > .8 else 'bỏ qua':6} | JS {js(p, q):.3f} -> hạng {rank.index(name) + 1}")

print("\n4) CHỈ DẠY THỨ TỰ")
print("lực vào A, B, C         ", show(order_pull(P, Q), 3))
hot = [v ** 0.5 for v in Q]; hot = [v / sum(hot) for v in hot]
print("teacher ở nhiệt độ 2    ", "  ".join(f"{v:.3f}" for v in hot), "| lực thứ tự", show(order_pull(P, hot), 3), "| lực forward KL", show(forward_pull(P, hot), 3))
for n in (10, 1000):
    p = walk(P, Q, order_pull, steps=n)[1]
    print(f"sau {n:4d} bước: student", "  ".join(f"{v:.3f}" for v in p), f"| entropy {entropy(p):.2f}, teacher {entropy(Q):.2f}")

print("\n5) ENTROPY: student ở KD5 buộc phải cho A và B bằng nhau")
T5 = [.8, .1, .1]; F5 = [.45, .45, .1]; u = 2 * .08 ** .5 / (2 * .08 ** .5 + .1); R5 = [u / 2, u / 2, 1 - u]
print(f"teacher {entropy(T5):.3f}; forward {entropy(F5):.3f} = teacher + KL còn lại {kl(T5, F5):.3f}; reverse {entropy(R5):.3f}")

"""Hình học thông tin: độ dài Fisher, hai loại đường thẳng, hai loại phép chiếu."""
from math import acos, exp, log, sqrt

def kl(p, q): return sum(a * log(a / b) for a, b in zip(p, q) if a > 0)
def norm(v): return [a / sum(v) for a in v]
def fisher(p, q): return 2 * acos(min(1.0, sum(sqrt(a * b) for a, b in zip(p, q))))

print("cùng dịch 0,01 nhưng độ dài Fisher khác nhau")
for a in (0.5, 0.1, 0.01):
    d = fisher((a, 1 - a), (a + 0.01, 0.99 - a)); k = kl((a, 1 - a), (a + 0.01, 0.99 - a))
    print(f"  p {a} -> {a + 0.01:.2f}: Fisher {d:.4f}, KL {k:.6f}, nửa bình phương Fisher {d * d / 2:.6f}")

A, B = norm([0.90, 0.09, 0.01]), norm([0.01, 0.09, 0.90])
m_path = lambda t: [(1 - t) * a + t * b for a, b in zip(A, B)]              # cộng xác suất
e_path = lambda t: norm([a ** (1 - t) * b ** t for a, b in zip(A, B)])      # cộng log-xác suất
print("giữa hai teacher: trộn cộng", [round(v, 3) for v in m_path(0.5)], "| trộn nhân", [round(v, 3) for v in e_path(0.5)])

def argmin(f, lo=0.0, hi=1.0):
    for _ in range(100):
        a, b = lo + (hi - lo) / 3, hi - (hi - lo) / 3
        if f(a) < f(b): hi = b
        else: lo = a
    return (lo + hi) / 2
# Trung bình của hai teacher là nghiệm của hai bài toán khác chiều KL
grid = [(i / 200, j / 200, 1 - (i + j) / 200) for i in range(1, 199) for j in range(1, 199 - i)]
fwd = min(grid, key=lambda s: kl(A, s) + kl(B, s)); rev = min(grid, key=lambda s: kl(s, A) + kl(s, B))
print("student tốt nhất theo forward KL", [round(v, 3) for v in fwd], "| theo reverse KL", [round(v, 3) for v in rev])

# Định lý Pythagore: chiếu một phân phối chung hai bit lên tập các phân phối độc lập
joint = [0.4, 0.1, 0.1, 0.4]                    # p(00), p(01), p(10), p(11)
def product(a, b): return [(1 - a) * (1 - b), (1 - a) * b, a * (1 - b), a * b]
pa, pb = joint[2] + joint[3], joint[1] + joint[3]
foot = product(pa, pb)
for q in (product(0.3, 0.6), product(0.8, 0.5)):
    left, right = kl(joint, q), kl(joint, foot) + kl(foot, q)
    print(f"KL(p‖q) = {left:.4f}, KL(p‖chân) + KL(chân‖q) = {right:.4f}")
print(f"KL(p‖chân) = {kl(joint, foot):.4f} nat, đúng bằng thông tin tương hỗ")
# Chiều ngược lại: reverse KL lên cùng tập ấy cho nghiệm khác khi hai bit gắn chặt
tight = [0.49, 0.01, 0.01, 0.49]
cells = [(i / 100, j / 100) for i in range(1, 100) for j in range(1, 100)]
best = min(cells, key=lambda c: kl(product(*c), tight)); fw = min(cells, key=lambda c: kl(tight, product(*c)))
print("hai bit gần như luôn bằng nhau: chiếu forward", fw, "| chiếu reverse", best)

# Natural gradient: cùng một phân phối, hai cách đặt tham số, cùng một bước đi
def natural(p, target=0.9, lr=0.1):
    g_p = (p - target) / (p * (1 - p)); info_p = 1 / (p * (1 - p))         # tham số p, loss KL(target‖p)
    g_z = p - target; info_z = p * (1 - p)                                  # tham số logit
    dz = -lr * g_z / info_z
    return -lr * g_p, -lr * g_z * p * (1 - p), -lr * g_p / info_p, dz * p * (1 - p)
print("thay đổi của p = 0,02: gradient thường %.4f (theo p) và %.4f (theo logit); natural %.4f và %.4f" % natural(0.02))
n = natural(0.02)
assert abs(n[2] - n[3]) < 1e-12 and abs(n[0] - n[1]) > 1
assert max(abs(a - b) for a, b in zip(fwd, m_path(0.5))) < 0.006 and max(abs(a - b) for a, b in zip(rev, e_path(0.5))) < 0.006
assert abs(kl(joint, product(0.3, 0.6)) - kl(joint, foot) - kl(foot, product(0.3, 0.6))) < 1e-12 and fw == (0.5, 0.5) != best

"""MG1: cộng, trừ task vector trên mô hình đồ chơi. Chỉ dùng thư viện chuẩn."""
import math


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def add(*terms):
    """add((he_so, vector), ...) là tổng có trọng số."""
    return [sum(c * v[i] for c, v in terms) for i in range(len(terms[0][1]))]


def finetune(w0, x, y):
    """Đích của gradient descent khi chỉ có một mẫu (x, y): điểm khớp mẫu và gần w0 nhất."""
    gap = y - dot(w0, x)
    return [w + gap * xi / dot(x, x) for w, xi in zip(w0, x)]


def cos(u, v):
    return dot(u, v) / math.sqrt(dot(u, u) * dot(v, v))


def show(v, d=2):
    return '(' + '; '.join(f'{x:.{d}f}'.replace('.', ',') for x in v) + ')'


def num(x, d=2):
    return f'{x:.{d}f}'.replace('.', ',')


print('1. Hai task vector trên mô hình y = w·x, gốc w0 = (1; 1)')
w0 = [1.0, 1.0]
A = ([1, 0], 3)          # việc A: đầu vào a, đích 3
B = ([1, 7], 23)         # việc B: gần vuông góc với A
C = ([1, 1], 6)          # việc C: lệch A có 45 độ


def tau(task):
    return add((1, finetune(w0, *task)), (-1, w0))


def errors(w, *tasks):
    return [dot(w, x) - y for x, y in tasks]


tA, tB, tC = tau(A), tau(B), tau(C)
print('   tau_A', show(tA), ' tau_B', show(tB), ' tau_C', show(tC))
print('   cos(A, B) =', num(cos(tA, tB), 3), ' cos(A, C) =', num(cos(tA, tC), 3))
print('   sai số ở gốc:        A, B =', show(errors(w0, A, B)), '  C =', show(errors(w0, C)))
print('   gốc + A + B:', show(add((1, w0), (1, tA), (1, tB))), 'sai số A, B =', show(errors(add((1, w0), (1, tA), (1, tB)), A, B)))
print('   gốc + A + C:', show(add((1, w0), (1, tA), (1, tC))), 'sai số A, C =', show(errors(add((1, w0), (1, tA), (1, tC)), A, C)))

print('2. Trừ tau_A và vặn hệ số')
w = add((1, w0), (-1, tA))
print('   gốc - A:', show(w), 'sai số A, B =', show(errors(w, A, B)))
for lam in (0, 0.5, 0.88, 1, 1.5):
    w = add((1, w0), (lam, tA), (lam, tB))
    print(f'   lambda = {num(lam)}: sai số A, B =', show(errors(w, A, B)))

print('3. Model soup: ba bản fine-tune quanh đáy (3; 2), loss là bình phương khoảng cách')
soups = [[3.6, 2.4], [2.6, 1.4], [3.4, 2.2]]
loss = lambda w: (w[0] - 3) ** 2 + (w[1] - 2) ** 2
mean = add(*[(1 / 3, s) for s in soups])
print('   loss từng bản:', show([loss(s) for s in soups]), ' trung bình trọng số', show(mean), 'loss', num(loss(mean)))

print('4. Hai mạng cùng hàm, khác thứ tự nơ-ron')
relu = lambda z: max(0.0, z)
net = lambda p, x: p[2] * relu(p[0] * x) + p[3] * relu(p[1] * x)     # p = (u1, u2, v1, v2)
P, Q = [1, -1, 1, 2], [-1, 1, 2, 1]
half = add((.5, P), (.5, Q))
for name, p in (('P', P), ('Q', Q), ('trung bình', half)):
    print(f'   {name}: trọng số', show(p, 1), ' f(1), f(-1) =', show([net(p, 1), net(p, -1)], 1))
xs = (1, -1)
mse = lambda p: sum((net(p, x) - net(P, x)) ** 2 for x in xs) / 2
P2 = [1.2, -0.9, 0.9, 2.1]                                          # fine-tune thêm một chút từ P
for name, end in (('cùng gốc (P tới P2)', P2), ('hoán vị  (P tới Q)', Q)):
    path = [mse(add((1 - k / 4, P), (k / 4, end))) for k in range(5)]
    print(f'   loss dọc đường {name}:', show(path, 3))
print('   xếp lại nơ-ron của Q rồi trung bình với P: khớp P =', add((.5, P), (.5, [Q[1], Q[0], Q[3], Q[2]])) == P)

print('5. LoRA: cộng tích, đừng cộng thừa số')
mul = lambda b, a: [[x * y for y in a] for x in b]
b1, a1, b2, a2 = [1, 0], [2, 0], [0, 1], [0, 3]
good = [[p + q for p, q in zip(r, s)] for r, s in zip(mul(b1, a1), mul(b2, a2))]
wrong = mul([p + q for p, q in zip(b1, b2)], [p + q for p, q in zip(a1, a2)])
print('   B1A1 + B2A2 =', good, '  (B1+B2)(A1+A2) =', wrong)

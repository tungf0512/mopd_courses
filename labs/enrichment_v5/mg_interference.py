"""MG2: TIES, DARE, SLERP trên các vector đồ chơi. Chỉ dùng thư viện chuẩn."""
import math
import random

T = [[0.9, -0.6, 0.5, 0.1, 0.1, -0.2],
     [0.7, 0.8, -0.1, -0.6, 0.1, 0.1],
     [-0.1, 0.9, 0.1, 0.2, -0.7, 0.4]]


def num(x, d=2):
    return f'{x:.{d}f}'.replace('.', ',')


def show(v, d=2):
    return '(' + '; '.join(num(x, d) for x in v) + ')'


def trim(t, keep):
    cut = sorted((abs(x) for x in t), reverse=True)[keep - 1]
    return [x if abs(x) >= cut else 0.0 for x in t]


def ties(vectors, keep):
    cols = list(zip(*[trim(t, keep) for t in vectors]))
    out = []
    for c in cols:
        s = 1 if sum(c) > 0 else -1
        same = [x for x in c if x * s > 0]
        out.append(sum(same) / len(same) if same else 0.0)
    return out


def kept(merged, t):
    """Phần kỹ năng giữ được, chỉ tính trên ba phần tử lớn của kỹ năng ấy; dưới 0 thì coi là 0."""
    big = trim(t, 3)
    err = sum((m - x) ** 2 for m, x in zip(merged, big) if x)
    return max(0.0, 1 - err / sum(x * x for x in big))


print('1. TIES tính tay')
plain = [sum(c) / 3 for c in zip(*T)]
merged = ties(T, 3)
for k, t in enumerate(T, 1):
    print(f'   việc {k}: gốc {show(t, 1)}  sau khi cắt {show(trim(t, 3), 1)}')
print('   trung bình thẳng:', show(plain))
print('   TIES:            ', show(merged))
hole = merged[:1] + [0.0] + merged[2:]
flip = merged[:1] + [-0.6] + merged[2:]
for name, m in (('trung bình thẳng', plain), ('TIES', merged), ('TIES, bỏ trống ô 2', hole), ('ô 2 theo việc 1', flip)):
    q = [kept(m, t) for t in T]
    print(f'   phần giữ được, {name}:', ', '.join(f'{100 * x:.0f}%' for x in q), f' trung bình {100 * sum(q) / 3:.0f}%')

print('2. DARE: kỳ vọng và phương sai của một phần tử delta = 0,02')
rng = random.Random(3)
for p in (0.5, 0.9):
    xs = [0.02 / (1 - p) if rng.random() >= p else 0.0 for _ in range(200000)]
    m = sum(xs) / len(xs)
    sd = math.sqrt(sum((x - m) ** 2 for x in xs) / len(xs))
    print(f'   p = {num(p, 1)}: phần tử sống = {num(0.02 / (1 - p), 3)}, trung bình đo được {num(m, 4)}, lệch chuẩn đo {num(sd, 3)}, công thức {num(0.02 * math.sqrt(p / (1 - p)), 3)}')
for n in (100, 10000):
    print(f'   tổng {n} phần tử bằng nhau, p = 0,9: nhiễu tương đối {num(100 * math.sqrt(9 / n), 0)}%')
print(f'   p = 0,9: hai bản cùng sống ở một ô {num(100 * 0.1 ** 2, 0)}% số ô')

print('3. SLERP và trung bình thẳng của hai vector dài 1')


def slerp(u, v, t):
    a = math.acos(sum(x * y for x, y in zip(u, v)))
    return [(math.sin((1 - t) * a) * x + math.sin(t * a) * y) / math.sin(a) for x, y in zip(u, v)]


for deg in (10, 60, 90, 120):
    u, v = [1.0, 0.0], [math.cos(math.radians(deg)), math.sin(math.radians(deg))]
    line, arc = [(x + y) / 2 for x, y in zip(u, v)], slerp(u, v, .5)
    print(f'   góc {deg} độ: điểm giữa của trung bình thẳng dài {num(math.hypot(*line), 3)}, của SLERP dài {num(math.hypot(*arc), 3)}')
print('   (1; 0) và (0; 1), t = 0,5: thẳng', show([0.5, 0.5], 3), ' SLERP', show(slerp([1, 0], [0, 1], .5), 3))

print('4. Gộp càng nhiều việc: mỗi việc là một hướng ngẫu nhiên trong không gian 40 chiều')
rng = random.Random(1)
D = 40


def unit():
    v = [rng.gauss(0, 1) for _ in range(D)]
    n = math.sqrt(sum(x * x for x in v))
    return [x / n for x in v]


for K in (2, 4, 8, 16):
    total = count = 0
    for _ in range(400):
        U = [unit() for _ in range(K)]
        s = [sum(c) for c in zip(*U)]
        for u in U:
            total += (sum(a * b for a, b in zip(s, u)) - 1) ** 2
            count += 1
    print(f'   gộp {K:2d} việc: sai số tương đối điển hình {num(math.sqrt(total / count))}, công thức {num(math.sqrt((K - 1) / D))}')

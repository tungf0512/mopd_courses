"""MG3: cộng task vector, TIES và chưng cất từ hai teacher trên hai kỹ năng tuyến tính đồ chơi."""


def dot(u, v):
    return sum(a * b for a, b in zip(u, v))


def num(x, d=2):
    x = 0.0 if round(x, d) == 0 else x
    return f'{x:.{d}f}'.replace('.', ',')


def show(v, d=2):
    return '(' + '; '.join(num(x, d) for x in v) + ')'


w0 = [1.0, 1.0]
a, yA = [1.0, 0.0], 3.0
b, yB = [1.0, 1.0], -1.0


def teacher(x, y):
    g = (y - dot(w0, x)) / dot(x, x)
    return [w + g * xi for w, xi in zip(w0, x)]


wA, wB = teacher(a, yA), teacher(b, yB)
tA, tB = [p - q for p, q in zip(wA, w0)], [p - q for p, q in zip(wB, w0)]


def at(lA, lB):
    return [w + lA * p + lB * q for w, p, q in zip(w0, tA, tB)]


def ties():
    out = []
    for w, p, q in zip(w0, tA, tB):
        s = 1 if p + q > 0 else -1
        same = [x for x in (p, q) if x * s > 0]
        out.append(w + sum(same) / len(same))
    return out


def err(w):
    return [dot(w, a) - yA, dot(w, b) - yB]


def distill(w, share=0.5, lr=0.3, goal=0.1, cap=1000):
    """Student học theo đầu ra của teacher A trên a (trọng số share) và teacher B trên b."""
    w, n = list(w), 0
    while max(abs(dot(w, a) - dot(wA, a)), abs(dot(w, b) - dot(wB, b))) > goal and n < cap:
        eA, eB = dot(w, a) - dot(wA, a), dot(w, b) - dot(wB, b)
        w = [wi - lr * (share * eA * ai + (1 - share) * eB * bi) for wi, ai, bi in zip(w, a, b)]
        n += 1
    return w, n


print('1. Hai teacher cùng gốc w0 = (1; 1)')
print('   teacher A', show(wA), ' teacher B', show(wB), ' tau_A', show(tA), ' tau_B', show(tB))
print('2. Sai số ở việc A và việc B')
for name, w in (('gốc', w0), ('teacher A', wA), ('teacher B', wB), ('trung bình', at(.5, .5)), ('cộng', at(1, 1)), ('TIES', ties()), ('cộng, hệ số 3', at(3, 3))):
    print(f'   {name:14s} w = {show(w)}  sai số {show(err(w))}')
w, n = distill(w0, goal=1e-6, cap=100000)
print(f'   chưng cất      w = {show(w)}  sai số {show(err(w))}')
print('   cặp hệ số cho đúng điểm này: lambda_A = 3,50, lambda_B = 3,33 ->', show(at(3.5, 10 / 3)))
print('3. Số bước chưng cất tới khi cả hai sai số dưới 0,1')
for name, w in (('gốc', w0), ('TIES', ties()), ('cộng', at(1, 1)), ('cộng, hệ số 3', at(3, 3))):
    print(f'   bắt đầu từ {name:14s} tổng |sai số| {num(sum(map(abs, err(w))))}  {distill(w)[1]} bước')
print('4. Khi hai teacher trái ý nhau trên cùng một đầu vào a: A muốn 3, B muốn -1')
for share in (.5, .75):
    s = share * 3 + (1 - share) * -1
    print(f'   trọng số A = {num(share)}: student trả lời {num(s)}, sai số {show([s - 3, s + 1])}')
print('5. Hóa đơn một lượt: 5 lĩnh vực x 2.000 prompt x 800 token =', f'{5 * 2000 * 800:,}'.replace(',', '.'), 'token student phải viết và teacher phải chấm')

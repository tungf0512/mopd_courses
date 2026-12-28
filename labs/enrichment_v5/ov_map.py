"""OV1: một chỗ đứng, ba token, sáu núm vặn. Mọi con số là đồ chơi tự đặt, tính bằng công thức thật."""
from math import exp, log, sqrt

TEN = ['51', '41', '30']
p = [0.55, 0.40, 0.05]          # student, ngay sau "17 × 3 = "
q = [0.60, 0.10, 0.30]          # teacher, cùng tiền tố
q_giai = [0.25, 0.05, 0.70]     # núm 5: teacher được xem lời giải "30 + 21"
q_giong = [0.60, 0.35, 0.05]    # núm 4: teacher gần như là bản sao của student
p_mau, q_mau = [0.30, 0.10, 0.60], [0.25, 0.05, 0.70]   # núm 1: tiền tố do teacher viết


def so(x, n=3):
    return f'{x:+.{n}f}'.replace('.', ',') if x else '0'


def hang(xs, n=3):
    return '  '.join(f'{t}: {so(x, n)}' for t, x in zip(TEN, xs))


def phan(a, b):                 # phần của từng token trong KL(a || b)
    return [x * log(x / y) for x, y in zip(a, b)]


def diem(a, b):                 # dạng B: log teacher trừ log student
    return [log(y / x) for x, y in zip(a, b)]


def keo_nguoc(a, b):            # lực kéo lên logit khi giảm KL(student || teacher)
    d = sum(phan(a, b))
    return [-x * (log(x / y) - d) for x, y in zip(a, b)]


def keo_xuoi(a, b):             # lực kéo lên logit khi giảm KL(teacher || student)
    return [y - x for x, y in zip(a, b)]


def keo_top2(a, b):             # chỉ so hai token student thích nhất, chuẩn hóa lại
    s = sorted(range(3), key=lambda i: -a[i])[:2]
    pa, qa = sum(a[i] for i in s), sum(b[i] for i in s)
    con = keo_nguoc([a[i] / pa for i in s], [b[i] / qa for i in s])
    out = [0.0] * 3
    for i, g in zip(s, con):
        out[i] = g
    return out


def hoc(keo, a, b, buoc):
    z = [log(x) for x in a]
    for _ in range(buoc):
        m = max(z)
        e = [exp(x - m) for x in z]
        a = [x / sum(e) for x in e]
        z = [x + g for x, g in zip(z, keo(a, b))]
    m = max(z)
    e = [exp(x - m) for x in z]
    return [x / sum(e) for x in e]


print('--- Bản gốc: tiền tố của student, reverse KL, đủ ba token, một teacher ---')
print('Phần của từng token :', hang(phan(p, q)))
D = sum(phan(p, q))
print('Dạng A, cộng lại    :', so(D))
A = diem(p, q)
print('Điểm dạng B         :', hang(A))
print('Trung bình theo p   :', so(sum(x * a for x, a in zip(p, A))), '(đúng bằng trừ dạng A)')

print('\n--- Núm 1: đổi người viết tiền tố ---')
print('KL ở tiền tố của student:', so(D), ' ở tiền tố của teacher:', so(sum(phan(p_mau, q_mau))))

print('\n--- Núm 2: chỉ giữ hai token student thích nhất ---')
giu = phan(p, q)[:2]
pa, qa = p[0] + p[1], q[0] + q[1]
print('Cộng thẳng hai phần          :', so(sum(giu)))
print('Thêm hai số hạng -p + q      :', so(sum(giu) - pa + qa))
print('Chuẩn hóa lại trong hai token:', so(sum(phan([x / pa for x in p[:2]], [x / qa for x in q[:2]]))))

print('\n--- Núm 3: đổi chiều KL ---')
print('Lực kéo, reverse KL :', hang(keo_nguoc(p, q)))
print('Lực kéo, forward KL :', hang(keo_xuoi(p, q)))
for ten, k in (('reverse', keo_nguoc), ('forward', keo_xuoi)):
    g = k(p, q)
    print(f'Phần lực đẩy lên dành cho "30", {ten}: {100 * g[2] / sum(x for x in g if x > 0):.0f}%')

print('\n--- Núm 4: teacher gần giống student ---')
print('Dạng A chỉ còn:', so(sum(phan(p, q_giong)), 4))

print('\n--- Núm 5: teacher xem lời giải ---')
print('Dạng A   :', so(sum(phan(p, q_giai))))
print('Điểm dạng B:', hang(diem(p, q_giai)))

print('\n--- Núm 6: câu ấy cuối cùng sai (R) ---')
print('Student viết "30", điểm teacher:', so(A[2]))
print('Cộng thêm điểm kết quả -1      :', so(A[2] - 1))
print('Cổng chỉ cho phép phạt         :', so(min(0, A[2])))

print('\n--- Học mãi ở đúng chỗ này thì student về đâu? ---')
for ten, k, b in (('gốc', keo_nguoc, q), ('núm 3, forward KL', keo_xuoi, q), ('núm 2, hai token', keo_top2, q), ('núm 5, xem lời giải', keo_nguoc, q_giai)):
    print(f'{ten:20s} sau 5 bước:', hang(hoc(k, p, b, 5)), ' | sau 5.000 bước:', hang(hoc(k, p, b, 5000)))

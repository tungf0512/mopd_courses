"""OV3: tính trên phần nào của từ vựng, và khi hai tokenizer cắt khác nhau. Số liệu là đồ chơi tự đặt."""
from math import log, sqrt

CITY = ['Sydney', 'Melbourne', 'Perth', 'Canberra', 'Brisbane', 'Hobart']
P = [.50, .25, .10, .08, .05, .02]     # student
Q = [.30, .05, .05, .50, .06, .04]     # teacher
ALL = range(6)


def correction(p, q):
    r = [log(a / b) for a, b in zip(p, q)]
    d = sum(a * b for a, b in zip(p, r))
    return r, d, [a * (b - d) for a, b in zip(p, r)]


def truncated(keep):
    """Cắt cả hai phân phối về tập keep, chuẩn hóa lại, rồi mới tính phép sửa."""
    sp, sq = sum(P[i] for i in keep), sum(Q[i] for i in keep)
    _, _, c = correction([P[i] / sp for i in keep], [Q[i] / sq for i in keep])
    return [c[keep.index(i)] if i in keep else 0. for i in ALL]


def cosine(a, b):
    return sum(x * y for x, y in zip(a, b)) / sqrt(sum(x * x for x in a) * sum(y * y for y in b))


def show(name, c):
    err = sqrt(sum((x - y) ** 2 for x, y in zip(c, C)))
    print(f'   {name:28s}', ' '.join(f'{x:+.3f}' for x in c), f'| cosine {cosine(c, C):.3f} | tổng {round(sum(c), 3) + 0.:+.3f} | sai số {err:.3f}')


R, D, C = correction(P, Q)
print('1) Phép sửa trên cả sáu token. Dương: đẩy xuống. Âm: kéo lên.')
print(f'   KL = {D:.4f} nat')
for i in ALL:
    print(f'   {CITY[i]:10s} p = {P[i]:.2f}  q = {Q[i]:.2f}  r = {R[i]:+.3f}  C = {C[i]:+.3f}')
M = sum(c for c in C if c > 0)
print(f'   tổng phần dương = {M:.4f}, tổng phần âm = {sum(c for c in C if c < 0):.4f}')

print('\n2) Chỉ được đụng vào hai token')
order = lambda x: sorted(ALL, key=lambda i: -x[i])[:2]
show('đầy đủ', C)
show('cắt top-2 của teacher', truncated(sorted(order(Q))))
show('cắt top-2 của student', truncated(sorted(order(P))))
plus, minus = max(ALL, key=lambda i: C[i]), min(ALL, key=lambda i: C[i])
raw = [C[i] if i in (plus, minus) else 0. for i in ALL]
full = [M if i == plus else -M if i == minus else 0. for i in ALL]
show('nhìn trước, chọn, chưa bù', raw)
show('nhìn trước, chọn, rồi bù', full)
print(f'   phần dương bị bỏ {M - C[plus]:.4f}, phần âm bị bỏ {M + C[minus]:.4f}')

print('\n3) Hai tokenizer cắt cùng một đoạn')
student = ['là', ' ', '1', '5', '3', '6', ' mét']
teacher = ['là', ' ', '153', '6', ' m', 'ét']


def ends(tokens):
    out, n = [], 0
    for t in tokens:
        n += len(t)
        out.append(n)
    return out


def groups(a, b):
    """Cắt đoạn tại mọi ranh giới mà hai bên cùng có."""
    ea, eb, out, last = ends(a), ends(b), [], 0
    for cut in sorted(set(ea) & set(eb)):
        out.append(([t for t, e in zip(a, ea) if last < e <= cut], [t for t, e in zip(b, eb) if last < e <= cut]))
        last = cut
    return out


assert ''.join(student) == ''.join(teacher)
G = groups(student, teacher)
for a, b in G:
    print(f'   {str(a):22s} {str(b):14s} {len(a)}:{len(b)}', '' if len(a) == len(b) == 1 else '  lệch, bỏ qua')
one = sum(len(a) == len(b) == 1 for a, b in G)
print(f'   nhóm khớp 1:1: {one}/{len(G)} = {one / len(G):.1%}')
print(f'   phủ token student: {one}/{len(student)} = {one / len(student):.1%}')
print(f'   phủ token teacher: {one}/{len(teacher)} = {one / len(teacher):.1%}')

print('\n4) Kiểm lại vài con số của hai bài báo bằng phép chia')
print(f'   bộ nhớ tăng thêm ở lượt về, 8K: 20,05 -> 5,91 GiB, giảm {1 - 5.91 / 20.05:.1%}')
print(f'   tổng đỉnh bộ nhớ ở lượt về, 8K: 98,46 -> 84,32 GiB, giảm {1 - 84.32 / 98.46:.1%}')
print(f'   thời gian trọn một bước, 8K: 72,04 -> 82,50 giây, tăng {82.5 / 72.04 - 1:.1%}')
print(f'   top-16 giữ {(47.06 - 29.56) / (47.35 - 29.56):.1%} phần cải thiện của bản dùng cả từ vựng chung')

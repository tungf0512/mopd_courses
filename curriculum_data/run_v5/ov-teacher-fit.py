#: OV5.3 | 10 phút | Ba cây thước cho một tiền tố
#
# Tại một tiền tố, `p` là phân phối của student và `q` là của teacher, viết thành hai danh sách cùng thứ tự token. Bạn viết hai hàm.
#
# - `do_hop(p, q, k)` trả về ba số: độ trùng top-k, phần xác suất chung phía student, phần xác suất chung phía teacher.
# - `cach_entropy(p, q)` trả về khoảng cách entropy, tức trị tuyệt đối của hiệu hai entropy, tính bằng $\ln$.
#
# Hàm `top` có sẵn trả về tập chỉ số của $k$ token đứng đầu. Với hai tập trong Python, `a & b` là phần chung.
#% starter
from math import log

def top(p, k):
    return set(sorted(range(len(p)), key=lambda i: -p[i])[:k])

def do_hop(p, q, k):
    # 1. Tìm tập token chung của hai danh sách top-k.
    # 2. Đếm nó rồi chia cho k. Sau đó cộng xác suất của mỗi bên trên tập ấy.
    trung = chung_p = chung_q = 0.0
    ...
    return trung, chung_p, chung_q

def cach_entropy(p, q):
    # Entropy là tổng của -x ln x. Tính cho mỗi bên rồi lấy độ lệch, bỏ dấu.
    ...

VI_TRI = [
    ([.50, .30, .10, .05, .03, .02], [.80, .12, .05, .01, .01, .01]),
    ([.40, .30, .15, .10, .03, .02], [.30, .05, .25, .35, .03, .02]),
    ([.90, .05, .03, .01, .006, .004], [.90, .004, .006, .01, .03, .05]),
]
for t, (p, q) in enumerate(VI_TRI, 1):
    print('vị trí', t, do_hop(p, q, 3), cach_entropy(p, q))
#% solution
from math import log

def top(p, k):
    return set(sorted(range(len(p)), key=lambda i: -p[i])[:k])

def do_hop(p, q, k):
    chung = top(p, k) & top(q, k)
    return len(chung) / k, sum(p[i] for i in chung), sum(q[i] for i in chung)

def entropy(p):
    return -sum(x * log(x) for x in p if x > 0)

def cach_entropy(p, q):
    return abs(entropy(p) - entropy(q))

VI_TRI = [
    ([.50, .30, .10, .05, .03, .02], [.80, .12, .05, .01, .01, .01]),
    ([.40, .30, .15, .10, .03, .02], [.30, .05, .25, .35, .03, .02]),
    ([.90, .05, .03, .01, .006, .004], [.90, .004, .006, .01, .03, .05]),
]
for t, (p, q) in enumerate(VI_TRI, 1):
    trung, a, b = do_hop(p, q, 3)
    print(f'vị trí {t}: trùng {trung:.3f}, chung {a:.2f} và {b:.2f}, cách {cach_entropy(p, q):.3f}')
#% checks
from math import log

P = [.4, .3, .1, .15, .05]
Q = [.1, .45, .25, .15, .05]

def check_trung():
    "Độ trùng top-k"
    r = do_hop(P, Q, 2)
    assert r is not None and r is not ..., 'do_hop chưa trả về gì.'
    assert len(r) == 3, 'do_hop phải trả về ba số: độ trùng, phần chung phía student, phần chung phía teacher.'
    assert not gan(r[0], 0), 'Độ trùng đang bằng 0. Bạn đã điền chỗ `...` trong do_hop chưa?'
    assert not gan(r[0], 1 / 3), 'Bạn đã chia cho số token có mặt ở ít nhất một bên. Độ trùng ở bài này chia cho k.'
    assert not gan(r[0], 1), 'Độ trùng đang là số token chung. Còn thiếu bước chia cho k.'
    assert gan(r[0], .5), f'Với k = 2, hai bên chung đúng một token nên độ trùng là 0,5. Hàm đang cho {so(r[0])}.'

def check_chung():
    "Phần xác suất chung"
    _, a, b = do_hop(P, Q, 3)
    assert not gan(a, .85), 'Bạn đã cộng cả ba token đầu của student. Chỉ cộng những token nằm trong danh sách của cả hai bên.'
    assert not gan(b, .45), 'Phần chung phía teacher phải cộng bằng xác suất của teacher (q), đừng dùng lại p.'
    assert gan(a, .45), f'Với k = 3, phần chung phía student phải là 0,45. Hàm đang cho {so(a)}.'
    assert gan(b, .6), f'Với k = 3, phần chung phía teacher phải là 0,6. Hàm đang cho {so(b)}.'

def check_entropy():
    "Khoảng cách entropy"
    v = cach_entropy([.5, .5], [.25] * 4)
    assert v is not None and v is not ..., 'cach_entropy chưa trả về gì.'
    assert v >= 0, 'Khoảng cách đang âm. Bạn cần lấy trị tuyệt đối.'
    assert not gan(v, 1), 'Bạn đang dùng log cơ số 2. Bài này đo bằng nat, tức ln.'
    assert gan(v, log(2)), f'Giữa hai token đều nhau và bốn token đều nhau, khoảng cách là ln 2, khoảng 0,693. Hàm đang cho {so(v, 3)}.'
    assert gan(cach_entropy([.9, .1], [.1, .9]), 0), 'Đổi chỗ các token không làm entropy đổi, nên khoảng cách phải bằng 0. Bạn có đang tính KL không?'
#% note
# Vị trí 3 có độ trùng thấp nhất mà phần chung giữ tới $0{,}90$. Vị trí 1 trùng trọn vẹn mà khoảng cách entropy lại lớn nhất. Đọc cả ba số cạnh nhau thì mới biết hai bên lệch kiểu gì.
#% wrong | ít nhất một bên
from math import log
def top(p, k):
    return set(sorted(range(len(p)), key=lambda i: -p[i])[:k])
def do_hop(p, q, k):
    a, b = top(p, k), top(q, k)
    c = a & b
    return len(c) / len(a | b), sum(p[i] for i in c), sum(q[i] for i in c)
def cach_entropy(p, q):
    return 0
#% wrong | cả ba token đầu của student
from math import log
def top(p, k):
    return set(sorted(range(len(p)), key=lambda i: -p[i])[:k])
def do_hop(p, q, k):
    a, b = top(p, k), top(q, k)
    return len(a & b) / k, sum(p[i] for i in a), sum(q[i] for i in b)
def cach_entropy(p, q):
    return 0
#% wrong | tính KL
from math import log
def top(p, k):
    return set(sorted(range(len(p)), key=lambda i: -p[i])[:k])
def do_hop(p, q, k):
    c = top(p, k) & top(q, k)
    return len(c) / k, sum(p[i] for i in c), sum(q[i] for i in c)
def cach_entropy(p, q):
    return sum(a * log(a / b) for a, b in zip(p, q))

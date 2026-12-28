#: OV4.3 | 12 phút | Lực kéo token bị bỏ sót
#
# Teacher cho B xác suất $0{,}4$, student gần như không chọn B. Bạn sẽ tự tính hai lực lên logit rồi đếm xem mỗi loss cần mấy bước để đưa B lên 20%.
#
# $$\text{reverse: }\ p_v\Big(D-\ln\frac{p_v}{q_v}\Big),\qquad\text{forward: }\ q_v-p_v,\qquad D=\sum_v p_v\ln\frac{p_v}{q_v}$$
#
# Ở đây $p$ là student, $q$ là teacher. Số dương nghĩa là token được kéo lên.
#
# - Viết `luc_reverse(p, q)` và `luc_forward(p, q)`. Mỗi hàm trả về một danh sách, mỗi token một lực.
# - Viết `so_buoc(p, q, luc)`: lặp lại "logit cộng $0{,}5$ lần lực" cho tới khi xác suất của B (token số 1) đạt $0{,}2$, rồi trả về số bước. Nếu B đã đủ $0{,}2$ từ đầu thì trả về 0.
#
# Hàm `softmax` đã có sẵn. Logit ban đầu lấy bằng $\ln p$.
#% starter
import math

def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    return [v / sum(e) for v in e]

def luc_reverse(p, q):
    # 1. Log-tỉ số ln(p/q) của từng token.
    # 2. D: trung bình các log-tỉ số, lấy theo student.
    # 3. Lực của mỗi token: xác suất student nhân với (D trừ log-tỉ số).
    return ...

def luc_forward(p, q):
    # Teacher trừ student, từng token một.
    return ...

def so_buoc(p, q, luc):
    z = [math.log(v) for v in p]
    n = 0
    # Khi B còn dưới 0,2: tính lực tại p hiện tại, dời logit, tính lại p, đếm thêm một bước.
    ...
    return n

q = [0.5, 0.4, 0.1]
for b in [0.1, 0.01, 0.001]:
    p = [0.9 - b, b, 0.1]
    r, f = luc_reverse(p, q), luc_forward(p, q)
    print('student cho B', b, '| reverse', r, '| forward', f)
    print('   số bước: reverse', so_buoc(p, q, luc_reverse) if r is not ... else '?', ', forward', so_buoc(p, q, luc_forward) if f is not ... else '?')
#% solution
import math

def softmax(z):
    m = max(z)
    e = [math.exp(v - m) for v in z]
    return [v / sum(e) for v in e]

def luc_reverse(p, q):
    ti_so = [math.log(a / b) for a, b in zip(p, q)]
    D = sum(a * r for a, r in zip(p, ti_so))
    return [a * (D - r) for a, r in zip(p, ti_so)]

def luc_forward(p, q):
    return [b - a for a, b in zip(p, q)]

def so_buoc(p, q, luc):
    z = [math.log(v) for v in p]
    n = 0
    while p[1] < 0.2:
        z = [a + 0.5 * g for a, g in zip(z, luc(p, q))]
        p = softmax(z)
        n += 1
    return n

q = [0.5, 0.4, 0.1]
for b in [0.1, 0.01, 0.001]:
    p = [0.9 - b, b, 0.1]
    r, f = luc_reverse(p, q), luc_forward(p, q)
    print(f'student cho B {b}: reverse {r[1]:.4f}, forward {f[1]:.4f}, gấp {f[1] / r[1]:.1f} lần')
    print(f'   số bước: reverse {so_buoc(p, q, luc_reverse)}, forward {so_buoc(p, q, luc_forward)}')
#% checks
import math

def _dung(p, q):
    r = [math.log(a / b) for a, b in zip(p, q)]
    D = sum(a * x for a, x in zip(p, r))
    return r, D, [a * (D - x) for a, x in zip(p, r)]

def check_forward():
    "Lực của forward KL"
    p, q = [0.7, 0.05, 0.25], [0.3, 0.6, 0.1]
    f = luc_forward(p, q)
    assert f is not None and f is not ..., 'luc_forward chưa trả về gì. Bạn đã thay dấu ba chấm chưa?'
    f = list(f)
    assert len(f) == 3, f'Có 3 token nên cần 3 lực, hàm đang trả về {len(f)} số.'
    assert not gan(f, [0.4, -0.55, 0.15]), 'Bạn đang lấy student trừ teacher. Đó là gradient; lực kéo là gradient đổi dấu.'
    assert gan(f, [-0.4, 0.55, -0.15]), f'Token số 1 có teacher 0,6 và student 0,05 nên lực phải là 0,55, hàm đang cho {so(f[1])}.'

def check_reverse():
    "Lực của reverse KL"
    p, q = [0.7, 0.05, 0.25], [0.3, 0.6, 0.1]
    r, D, dung = _dung(p, q)
    x = luc_reverse(p, q)
    assert x is not None and x is not ..., 'luc_reverse chưa trả về gì. Bạn đã thay dấu ba chấm chưa?'
    x = list(x)
    assert len(x) == 3, f'Có 3 token nên cần 3 lực, hàm đang trả về {len(x)} số.'
    assert not gan(x, [D - v for v in r]), 'Đây mới là phần trong ngoặc. Bạn quên nhân với xác suất student dành cho token, mà chính thừa số ấy làm lực tắt.'
    assert not gan(x, [-v for v in dung]), 'Mọi số đều đúng độ lớn nhưng ngược dấu. Bạn đang trả về gradient; lực kéo là gradient đổi dấu.'
    assert not gan(x, [-a * v for a, v in zip(p, r)]), 'Bạn quên D. Lực so log-tỉ số của từng token với mức trung bình, nên phải có D trong ngoặc.'
    assert not gan(x, [b * (D - v) for b, v in zip(q, r)]), 'Bạn nhân với xác suất của teacher. Ở reverse KL, student là bên cho trọng số.'
    assert gan(sum(x), 0, 1e-9), f'Ba lực phải cộng lại bằng 0, tổng của bạn là {so(sum(x), 4)}. Kiểm tra lại D: trung bình lấy theo student.'
    assert gan(x, dung), f'Lực vào token số 1 phải khoảng {so(dung[1], 4)}, hàm đang cho {so(x[1], 4)}.'

def check_buoc():
    "Đếm số bước"
    q = [0.5, 0.4, 0.1]
    n = so_buoc([0.89, 0.01, 0.1], q, luc_forward)
    assert n is not None and n is not ..., 'so_buoc chưa trả về gì.'
    assert n != 0, 'so_buoc trả về 0 dù B mới ở 1%. Bạn đã viết vòng lặp ở chỗ dấu ba chấm chưa?'
    assert n != 6, 'Ra 6 bước. Có vẻ bạn dời logit bằng cả lực, trong khi đề yêu cầu 0,5 lần lực.'
    assert n == 12, f'Từ 1%, forward KL phải cần 12 bước, hàm đang cho {n}. Lực có được tính lại ở mỗi bước, tại p mới không?'
    assert so_buoc([0.6, 0.3, 0.1], q, luc_forward) == 0, 'Khi B đã ở 30% thì không cần bước nào, phải trả về 0.'
    m = so_buoc([0.895, 0.005, 0.1], q, luc_reverse)
    assert m == 64, f'Từ 0,5%, reverse KL phải cần 64 bước, hàm đang cho {m}.'
#% note
# Hạ B từ 1% xuống 0,1%, forward đi từ 12 lên 20 bước, còn reverse từ 39 lên 217. Thử đổi `luc` thành tổng của hai lực: bạn vừa dựng xong phần thêm forward KL của EOPD và DrOPD tại một vị trí.
#% wrong | quên nhân với xác suất student
import math
def luc_reverse(p, q):
    r = [math.log(a / b) for a, b in zip(p, q)]
    D = sum(a * x for a, x in zip(p, r))
    return [D - x for x in r]
def luc_forward(p, q):
    return [b - a for a, b in zip(p, q)]
def so_buoc(p, q, luc):
    return 0
#% wrong | quên D
import math
def luc_reverse(p, q):
    return [-a * math.log(a / b) for a, b in zip(p, q)]
def luc_forward(p, q):
    return [b - a for a, b in zip(p, q)]
def so_buoc(p, q, luc):
    return 0
#% wrong | student trừ teacher
def luc_reverse(p, q):
    return [0, 0, 0]
def luc_forward(p, q):
    return [a - b for a, b in zip(p, q)]
def so_buoc(p, q, luc):
    return 0

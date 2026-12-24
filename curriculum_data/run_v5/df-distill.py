#: DF8.5 | 12 phút | Forward KL đặt student vào chỗ trống
#
# Teacher là hỗn hợp hai cụm Gaussian: 70% quanh $-2$, 30% quanh $+2$, mỗi cụm có độ lệch chuẩn $0{,}5$. Student là một Gaussian duy nhất.
#
# Với forward KL, Gaussian tốt nhất là Gaussian khớp trung bình và phương sai của teacher. Hãy tự tính hai thứ đó, rồi xem tâm của student rơi vào đâu so với teacher.
#
# - `mat_do(x, trong_so, tam, do_lech)`: mật độ của hỗn hợp tại $x$, tức tổng trọng số nhân mật độ Gaussian của từng cụm.
# - `khop_moment(trong_so, tam, do_lech)`: trả về trung bình và độ lệch chuẩn của hỗn hợp. Nhớ rằng $\mathbb E[x^2]$ của một cụm là $\mu^2+s^2$.
#% starter
import math

def gauss(x, mu, s):
    return math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * math.sqrt(2 * math.pi))

def mat_do(x, trong_so, tam, do_lech):
    # Cộng trọng số nhân mật độ Gaussian của từng cụm.
    return ...

def khop_moment(trong_so, tam, do_lech):
    # 1. Trung bình: tổng trọng số nhân tâm.
    # 2. E[x^2]: tổng trọng số nhân (tâm^2 + độ lệch^2).
    # 3. Độ lệch chuẩn: căn của E[x^2] trừ bình phương trung bình.
    return ...

w, mu, s = [0.7, 0.3], [-2, 2], [0.5, 0.5]
print('Mật độ teacher ở đỉnh -2:', mat_do(-2, w, mu, s))
kq = khop_moment(w, mu, s)
print('Student forward KL (trung bình, độ lệch chuẩn):', kq)
if kq is not ...:
    print('Mật độ teacher tại tâm student:', mat_do(kq[0], w, mu, s))
#% solution
import math

def gauss(x, mu, s):
    return math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * math.sqrt(2 * math.pi))

def mat_do(x, trong_so, tam, do_lech):
    return sum(p * gauss(x, m, d) for p, m, d in zip(trong_so, tam, do_lech))

def khop_moment(trong_so, tam, do_lech):
    tb = sum(p * m for p, m in zip(trong_so, tam))
    ex2 = sum(p * (m ** 2 + d ** 2) for p, m, d in zip(trong_so, tam, do_lech))
    return tb, math.sqrt(ex2 - tb ** 2)

w, mu, s = [0.7, 0.3], [-2, 2], [0.5, 0.5]
print('Mật độ teacher ở đỉnh -2:', mat_do(-2, w, mu, s))
kq = khop_moment(w, mu, s)
print('Student forward KL (trung bình, độ lệch chuẩn):', kq)
if kq is not ...:
    print('Mật độ teacher tại tâm student:', mat_do(kq[0], w, mu, s))
#% checks
import math as _m

def _g(x, mu, s):
    return _m.exp(-0.5 * ((x - mu) / s) ** 2) / (s * _m.sqrt(2 * _m.pi))

def check_mat_do():
    "Mật độ của hỗn hợp"
    v = mat_do(1.0, [0.4, 0.6], [0, 3], [1, 2])
    assert v is not None and v is not ..., 'Hàm `mat_do` chưa trả về gì. Hãy điền chỗ `...`.'
    dung = 0.4 * _g(1, 0, 1) + 0.6 * _g(1, 3, 2)
    assert not gan(v, _g(1, 0, 1) + _g(1, 3, 2)), 'Mật độ đang cộng hai cụm mà chưa nhân trọng số. Tích phân của nó sẽ bằng 2 chứ không bằng 1.'
    assert gan(v, dung), f'Tại x = 1, mật độ hỗn hợp phải là {so(dung)}, hàm đang cho {so(v)}.'

def check_khop_moment():
    "Trung bình và độ lệch chuẩn của hỗn hợp"
    kq = khop_moment([0.4, 0.6], [0, 3], [1, 2])
    assert kq is not None and kq is not ..., 'Hàm `khop_moment` chưa trả về gì. Hãy điền chỗ `...`.'
    tb, dl = kq
    assert gan(tb, 1.8), f'Trung bình phải là 0,4 × 0 + 0,6 × 3 = 1,8, hàm đang cho {so(tb)}. Bạn đã nhân trọng số chưa?'
    assert not gan(dl, _m.sqrt(0.6 * 9 - 1.8 ** 2)), 'Độ lệch chuẩn đang chỉ tính độ tản giữa các tâm. Mỗi cụm còn có độ rộng riêng: E[x²] của một cụm là μ² + s².'
    assert not gan(dl, 0.4 * 1 + 0.6 * 2), 'Độ lệch chuẩn đang là trung bình có trọng số của độ lệch từng cụm. Như vậy là bỏ qua khoảng cách giữa hai tâm.'
    dung = _m.sqrt(0.4 * 1 + 0.6 * (9 + 4) - 1.8 ** 2)
    assert gan(dl, dung), f'Độ lệch chuẩn phải là {so(dung)}, hàm đang cho {so(dl)}.'

def check_cho_trong():
    "Tâm student rơi vào chỗ trống"
    tb, dl = khop_moment([0.7, 0.3], [-2, 2], [0.5, 0.5])
    ty_le = mat_do(tb, [0.7, 0.3], [-2, 2], [0.5, 0.5]) / mat_do(-2, [0.7, 0.3], [-2, 2], [0.5, 0.5])
    assert gan(tb, -0.8) and gan(dl, 1.9, 1e-3), f'Với teacher của bài, student phải có trung bình −0,8 và độ lệch chuẩn 1,9, hàm đang cho {so(tb)} và {so(dl)}.'
    assert ty_le < 0.1, f'Mật độ teacher tại tâm student chỉ bằng {so(ty_le)} lần mật độ ở đỉnh.'
#% note
# Student forward KL có tâm ở $-0{,}8$, nơi mật độ teacher chỉ khoảng $0{,}031$, so với $0{,}559$ ở đỉnh. Nó không bỏ cụm nào nhưng sinh nhiều mẫu ở chỗ teacher gần như bỏ trống. Reverse KL thì chọn hẳn một cụm.
#% wrong | chưa nhân trọng số
import math
def gauss(x, mu, s):
    return math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * math.sqrt(2 * math.pi))
def mat_do(x, w, mu, s):
    return sum(gauss(x, m, d) for m, d in zip(mu, s))
def khop_moment(w, mu, s):
    tb = sum(p * m for p, m in zip(w, mu))
    return tb, math.sqrt(sum(p * (m * m + d * d) for p, m, d in zip(w, mu, s)) - tb * tb)
#% wrong | độ rộng riêng
import math
def gauss(x, mu, s):
    return math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * math.sqrt(2 * math.pi))
def mat_do(x, w, mu, s):
    return sum(p * gauss(x, m, d) for p, m, d in zip(w, mu, s))
def khop_moment(w, mu, s):
    tb = sum(p * m for p, m in zip(w, mu))
    return tb, math.sqrt(sum(p * m * m for p, m in zip(w, mu)) - tb * tb)
#% wrong | khoảng cách giữa hai tâm
import math
def gauss(x, mu, s):
    return math.exp(-0.5 * ((x - mu) / s) ** 2) / (s * math.sqrt(2 * math.pi))
def mat_do(x, w, mu, s):
    return sum(p * gauss(x, m, d) for p, m, d in zip(w, mu, s))
def khop_moment(w, mu, s):
    return sum(p * m for p, m in zip(w, mu)), sum(p * d for p, d in zip(w, s))

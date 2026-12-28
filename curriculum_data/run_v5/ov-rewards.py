#: OV9.4 | 15 phút | Cổng của OPDVR và phép chia lại của RA
#
# Một câu có $T$ token. `p[t]` và `q[t]` là xác suất của student và teacher trên cả từ vựng ở chỗ $t$, còn `viet[t]` là số thứ tự của token student đã viết ở đó. Từ vựng có thể nhiều hơn hai token, nên công thức rút gọn $2(1-p)(q-p)$ không dùng được ở đây.
#
# - Viết `opdvr(p, q, viet, R)`: với $\ell_t=\ln(q/p)$ của token đã viết, trả về danh sách $R\cdot\max(0,\,R\cdot\ell_t)$. $R$ là $+1$ hoặc $-1$.
# - Viết `ra(p, q, viet, A_V, lam)`: tính $A^d_t$ bằng hiệu xác suất trừ trung bình theo student, trừ tiếp trung bình trong câu, nhân `lam` rồi cộng `A_V`.
#
# Cuối khung in điểm và tổng khi câu bị chấm sai. Hãy so tổng của RA với $T\times A_V$.
#% starter
import math

def opdvr(p, q, viet, R):
    diem = []
    for pt, qt, a in zip(p, q, viet):
        # Tính log-tỉ số của token đã viết, rồi cho nó đi qua cổng.
        ...
    return diem

def ra(p, q, viet, A_V, lam):
    tai_cho = []
    for pt, qt, a in zip(p, q, viet):
        # 1. Hiệu xác suất của token đã viết, trừ trung bình của hiệu ấy theo student.
        ...
    # 2. Trừ trung bình trong câu, nhân lam, cộng điểm của bộ chấm.
    return ...

p = [[0.5, 0.3, 0.2], [0.8, 0.1, 0.1], [0.6, 0.3, 0.1]]
q = [[0.8, 0.1, 0.1], [0.4, 0.5, 0.1], [0.9, 0.05, 0.05]]
viet = [0, 0, 0]
for ten, d in [('OPDVR', opdvr(p, q, viet, -1)), ('RA', ra(p, q, viet, -1, 2))]:
    if d and d is not ...:
        print(ten, [round(x, 3) for x in d], 'tổng', round(sum(d), 3))
#% solution
import math

def opdvr(p, q, viet, R):
    diem = []
    for pt, qt, a in zip(p, q, viet):
        l = math.log(qt[a] / pt[a])
        diem.append(R * max(0.0, R * l))
    return diem

def ra(p, q, viet, A_V, lam):
    tai_cho = []
    for pt, qt, a in zip(p, q, viet):
        hieu = [y - x for x, y in zip(pt, qt)]
        trung_binh = sum(x * d for x, d in zip(pt, hieu))
        tai_cho.append(hieu[a] - trung_binh)
    tb_cau = sum(tai_cho) / len(tai_cho)
    return [A_V + lam * (x - tb_cau) for x in tai_cho]

p = [[0.5, 0.3, 0.2], [0.8, 0.1, 0.1], [0.6, 0.3, 0.1]]
q = [[0.8, 0.1, 0.1], [0.4, 0.5, 0.1], [0.9, 0.05, 0.05]]
viet = [0, 0, 0]
for ten, d in [('OPDVR', opdvr(p, q, viet, -1)), ('RA', ra(p, q, viet, -1, 2))]:
    if d and d is not ...:
        print(ten, [round(x, 3) for x in d], 'tổng', round(sum(d), 3))
#% checks
import math

_P = [[0.2, 0.3, 0.5], [0.6, 0.3, 0.1], [0.25, 0.25, 0.5]]
_Q = [[0.35, 0.28, 0.37], [0.3, 0.6, 0.1], [0.5, 0.25, 0.25]]
_V = [1, 0, 0]

def _co(d, ten):
    assert d is not None and d is not ..., f'{ten} chưa trả về gì.'
    d = list(d)
    assert len(d) == 3, f'{ten} phải trả về một điểm cho mỗi token. Câu thử có 3 token, hàm đang trả về {len(d)} số.'
    return d

def check_cong():
    "Cổng của OPDVR"
    d, s = _co(opdvr(_P, _Q, _V, 1), 'opdvr'), _co(opdvr(_P, _Q, _V, -1), 'opdvr')
    l = [math.log(0.28 / 0.3), math.log(0.5), math.log(2)]
    assert not (gan(d, l) and gan(s, l)), 'Điểm của câu đúng và câu sai giống hệt nhau. Đó là OPD thường: bạn chưa dùng R.'
    assert not gan(d, [abs(x) for x in l]), 'Trong câu đúng, token teacher chê đang được khen. Trái dấu thì cổng cho 0, không lật dấu thành lời khen.'
    assert not gan(d, [0, math.log(2), 0]), 'Bạn đã lấy student chia cho teacher. Log-tỉ số đặt xác suất của teacher ở tử.'
    assert all(x <= 0 for x in s), 'Trong câu sai vẫn có token được điểm dương. Nhớ nhân R ở cả trong lẫn ngoài max.'
    assert gan(d, [0, 0, math.log(2)]), f'Câu đúng phải cho 0; 0; {so(math.log(2), 3)}, hàm đang cho {[round(x, 3) for x in d]}.'
    assert gan(s, [l[0], l[1], 0]), f'Câu sai phải cho {so(l[0], 3)}; {so(l[1], 3)}; 0, hàm đang cho {[round(x, 3) for x in s]}.'

def check_ra():
    "Hai phép trừ của RA"
    d = _co(ra(_P, _Q, _V, 1.0, 2.0), 'ra')
    h = [_Q[t][_V[t]] - _P[t][_V[t]] for t in range(3)]
    A = [h[t] - sum(x * (y - x) for x, y in zip(_P[t], _Q[t])) for t in range(3)]
    lg = [math.log(_Q[t][_V[t]] / _P[t][_V[t]]) for t in range(3)]
    lA = [lg[t] - sum(x * math.log(y / x) for x, y in zip(_P[t], _Q[t])) for t in range(3)]
    def ghep(v): return [1 + 2 * (x - sum(v) / 3) for x in v]
    assert not gan(d, [1 + 2 * x for x in A]), f'Tổng ba token đang là {so(sum(d), 3)}, trong khi bộ chấm chỉ cho 3. Bạn chưa trừ trung bình trong câu.'
    assert not gan(d, ghep(h)), 'Tổng đã đúng, nhưng bạn mới dùng q − p của token đã viết. Còn thiếu phép trừ trung bình theo student tại từng chỗ.'
    assert not (gan(d, ghep(lg)) or gan(d, ghep(lA))), 'Bạn đang dùng log-tỉ số. RA lấy hiệu xác suất q − p làm phần thưởng.'
    assert not gan(d, [2 * (1 + x - sum(A) / 3) for x in A]), 'Tổng đang gấp lam lần. lam chỉ nhân phần của teacher, không nhân A_V.'
    assert gan(d, ghep(A)), f'Với A_V = 1 và lam = 2, ba điểm phải là {[round(x, 3) for x in ghep(A)]}, hàm đang cho {[round(x, 3) for x in d]}.'

def check_tong():
    "Teacher không đổi được tổng"
    for lam in (0.0, 1.0, 10.0):
        d = _co(ra(_P, _Q, _V, -0.5, lam), 'ra')
        assert gan(sum(d), -1.5, 1e-9), f'Với A_V = −0,5 và lam = {so(lam)}, tổng phải là −1,5, hàm đang cho {so(sum(d), 3)}. Bạn có viết sẵn số nào trong hàm không?'
#% note
# Token đầu trong bộ số kiểm tra có $q<p$, vậy mà $A^d$ của nó lại dương: teacher hạ nó $0{,}02$, nhưng còn hạ token student hay viết nhất tới $0{,}13$. Vì thế RA cần cả phân phối của teacher, còn OPDVR chỉ cần một con số ở mỗi chỗ.
#% wrong | OPD thường
import math
def opdvr(p, q, viet, R):
    return [math.log(qt[a] / pt[a]) for pt, qt, a in zip(p, q, viet)]
def ra(p, q, viet, A_V, lam):
    return [A_V] * len(p)
#% wrong | không lật dấu
import math
def opdvr(p, q, viet, R):
    return [R * abs(math.log(qt[a] / pt[a])) for pt, qt, a in zip(p, q, viet)]
def ra(p, q, viet, A_V, lam):
    return [A_V] * len(p)
#% wrong | chưa trừ trung bình trong câu
import math
def opdvr(p, q, viet, R):
    return [R * max(0.0, R * math.log(qt[a] / pt[a])) for pt, qt, a in zip(p, q, viet)]
def ra(p, q, viet, A_V, lam):
    ra_ = []
    for pt, qt, a in zip(p, q, viet):
        ra_.append(A_V + lam * (qt[a] - pt[a] - sum(x * (y - x) for x, y in zip(pt, qt))))
    return ra_
#% wrong | đang dùng log-tỉ số
import math
def opdvr(p, q, viet, R):
    return [R * max(0.0, R * math.log(qt[a] / pt[a])) for pt, qt, a in zip(p, q, viet)]
def ra(p, q, viet, A_V, lam):
    v = [math.log(qt[a] / pt[a]) for pt, qt, a in zip(p, q, viet)]
    return [A_V + lam * (x - sum(v) / len(v)) for x in v]
#% wrong | Còn thiếu phép trừ trung bình theo student
import math
def opdvr(p, q, viet, R):
    return [R * max(0.0, R * math.log(qt[a] / pt[a])) for pt, qt, a in zip(p, q, viet)]
def ra(p, q, viet, A_V, lam):
    v = [qt[a] - pt[a] for pt, qt, a in zip(p, q, viet)]
    return [A_V + lam * (x - sum(v) / len(v)) for x in v]

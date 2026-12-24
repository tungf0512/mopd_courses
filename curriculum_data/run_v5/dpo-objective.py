#: DP1.5 | 15 phút | Thắng bốn phần năm, viết ra một nửa
#
# Người chấm thích B hơn A trong 80% số lần, còn tham chiếu $q$ chỉ viết B 20% số lần. Hãy viết loss DPO trung bình cho hai câu này, rồi để máy dò policy có loss nhỏ nhất.
#
# - Margin của B so với A: $m=\beta\left[\log\frac{\pi(B)}{q(B)}-\log\frac{\pi(A)}{q(A)}\right]$.
# - Lần nào B thắng, loss là $-\log\sigma(m)$. Lần nào A thắng, loss là $-\log\sigma(-m)$. Lấy trung bình theo tỉ lệ thắng.
#
# Hàm `do_policy` có sẵn, nó thử lần lượt nhiều giá trị của $\pi(B)$. Trước khi chạy, hãy đoán nó dừng ở gần $0{,}8$, $0{,}5$ hay $0{,}2$.
#% starter
import math

def log_sigmoid(m):
    return -math.log1p(math.exp(-m)) if m > 0 else m - math.log1p(math.exp(m))

def loss_dpo(pi_B, q_B, B_thang, beta):
    # pi_B, q_B: xác suất viết ra B của policy và của tham chiếu (phần còn lại là của A)
    # B_thang: tỉ lệ số lần B được chọn
    # 1. Tính margin của B so với A.
    m = ...
    # 2. Trung bình loss của hai loại phiếu.
    return ...

def do_policy(q_B, B_thang, beta):
    ung_vien = [k / 1000 for k in range(1, 1000)]
    return min(ung_vien, key=lambda pi_B: loss_dpo(pi_B, q_B, B_thang, beta))

if loss_dpo(0.5, 0.2, 0.8, 1.0) is not ...:
    print('policy viết ra B với xác suất', do_policy(0.2, 0.8, 1.0))
#% solution
import math

def log_sigmoid(m):
    return -math.log1p(math.exp(-m)) if m > 0 else m - math.log1p(math.exp(m))

def loss_dpo(pi_B, q_B, B_thang, beta):
    diem_B = math.log(pi_B / q_B)
    diem_A = math.log((1 - pi_B) / (1 - q_B))
    m = beta * (diem_B - diem_A)
    return -B_thang * log_sigmoid(m) - (1 - B_thang) * log_sigmoid(-m)

def do_policy(q_B, B_thang, beta):
    ung_vien = [k / 1000 for k in range(1, 1000)]
    return min(ung_vien, key=lambda pi_B: loss_dpo(pi_B, q_B, B_thang, beta))

print('policy viết ra B với xác suất', do_policy(0.2, 0.8, 1.0))
#% checks
import math as _m

def check_xuat_phat():
    "Lúc policy còn trùng tham chiếu"
    l = loss_dpo(.3, .3, .9, 2.0)
    assert l is not None and l is not ..., 'Hàm `loss_dpo` chưa trả về gì. Hãy điền hai chỗ `...`.'
    assert not gan(l, -_m.log(2)), 'Loss đang âm. Log của sigmoid luôn âm, nên phải thêm dấu trừ ở trước.'
    assert gan(l, _m.log(2)), f'Policy trùng tham chiếu thì margin bằng 0 và loss phải là ln 2 ≈ 0,693, hàm đang cho {so(l)}. Kiểm tra xem margin đã so với tham chiếu q chưa, và hai loại phiếu đã nhân đúng tỉ lệ chưa.'

def check_margin():
    "Mọi phiếu đều chọn B"
    d = _m.log(.6 / .3) - _m.log(.4 / .7)
    sp = lambda m: _m.log1p(_m.exp(-m))
    l = loss_dpo(.6, .3, 1.0, .5)
    assert not gan(l, sp(-.5 * d)), 'Policy đã nghiêng về B, phiếu nào cũng chọn B, mà loss lại cao hơn ln 2. Margin đang bị ngược dấu.'
    assert not gan(l, sp(d)), 'Margin chưa nhân với β.'
    assert not gan(l, sp(.5 * _m.log(.6 / .3))), 'Margin mới có phần của B. Còn phải trừ đi phần của A.'
    assert gan(l, sp(.5 * d)), f'Với β = 0,5, margin là {so(.5 * d)} và loss là {so(sp(.5 * d))}. Hàm đang cho {so(l)}.'

def check_hai_loai_phieu():
    "Có cả phiếu chọn A"
    l = loss_dpo(.6, .3, .5, 1.0)
    d = _m.log(.6 / .3) - _m.log(.4 / .7)
    assert not gan(l, .5 * _m.log1p(_m.exp(-d))), 'Bạn mới tính những lần B thắng. Những lần A thắng cũng góp loss, với margin đổi dấu.'
    assert gan(l, .5 * _m.log1p(_m.exp(-d)) + .5 * _m.log1p(_m.exp(d))), f'Phiếu chia đôi mà policy đã nghiêng về B thì loss là {so(.5 * _m.log1p(_m.exp(-d)) + .5 * _m.log1p(_m.exp(d)))}, hàm đang cho {so(l)}.'

def check_nghiem():
    "Policy có loss nhỏ nhất"
    xs = [k / 500 for k in range(1, 500)]
    tot = min(xs, key=lambda x: loss_dpo(x, .2, .8, 1.0))
    assert abs(tot - .5) < .01, f'Với q(B) = 0,2 và B thắng 80%, loss phải nhỏ nhất ở π(B) = 0,5, còn hàm của bạn cho {so(tot)}.'
#% note
# Máy dừng ở $0{,}5$. B được thích hơn bốn phần năm số lần, nhưng tham chiếu nghiêng về A đúng bốn phần năm, nên hai bên bù nhau. Thử đổi `q_B` thành $0{,}5$: lúc này policy tốt nhất mới viết ra B với xác suất $0{,}8$.
#% wrong | đã so với tham chiếu
import math
def log_sigmoid(m):
    return -math.log1p(math.exp(-m)) if m > 0 else m - math.log1p(math.exp(m))
def loss_dpo(pi_B, q_B, t, beta):
    m = beta * math.log(pi_B / (1 - pi_B))
    return -t * log_sigmoid(m) - (1 - t) * log_sigmoid(-m)
#% wrong | ngược dấu
import math
def log_sigmoid(m):
    return -math.log1p(math.exp(-m)) if m > 0 else m - math.log1p(math.exp(m))
def loss_dpo(pi_B, q_B, t, beta):
    m = beta * (math.log((1 - pi_B) / (1 - q_B)) - math.log(pi_B / q_B))
    return -t * log_sigmoid(m) - (1 - t) * log_sigmoid(-m)
#% wrong | chưa nhân với β
import math
def log_sigmoid(m):
    return -math.log1p(math.exp(-m)) if m > 0 else m - math.log1p(math.exp(m))
def loss_dpo(pi_B, q_B, t, beta):
    m = math.log(pi_B / q_B) - math.log((1 - pi_B) / (1 - q_B))
    return -t * log_sigmoid(m) - (1 - t) * log_sigmoid(-m)

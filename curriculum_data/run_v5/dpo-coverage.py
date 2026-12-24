#: DP4.4 | 10 phút | Đọc log DPO khi xác suất chảy sang câu thứ ba
#
# Một prompt có ba câu $A$, $B$, $C$, mô hình tham chiếu $q$ cho chúng xác suất đều nhau. Dữ liệu chỉ có cặp $A$ thắng $B$. Viết hàm `dong_log(pi, q, beta)` trả về bốn con số mà log DPO hay in, theo thứ tự:
#
# - `chosen`: phần thưởng ngầm của $A$, $\beta\log(\pi_A/q_A)$.
# - `rejected`: phần thưởng ngầm của $B$, $\beta\log(\pi_B/q_B)$.
# - `margin`: `chosen` trừ `rejected`.
# - `loss`: $\operatorname{softplus}(-\text{margin})=\log(1+e^{-\text{margin}})$.
#
# Dòng in cuối so hai checkpoint. Trước khi chạy, hãy đoán: từ checkpoint đầu sang checkpoint sau, margin tăng hay giảm, và `chosen` tăng hay giảm?
#% starter
import math

def dong_log(pi, q, beta):
    # pi, q: danh sách xác suất của [A, B, C]; A là câu được chọn, B là câu bị loại.
    chosen = ...
    rejected = ...
    margin = ...
    loss = ...
    return chosen, rejected, margin, loss

q = [1 / 3, 1 / 3, 1 / 3]
for pi in ([0.5, 0.3, 0.2], [0.2, 0.05, 0.75]):
    print(pi, dong_log(pi, q, 0.1))
#% solution
import math

def dong_log(pi, q, beta):
    chosen = beta * math.log(pi[0] / q[0])
    rejected = beta * math.log(pi[1] / q[1])
    margin = chosen - rejected
    loss = math.log(1 + math.exp(-margin))
    return chosen, rejected, margin, loss

q = [1 / 3, 1 / 3, 1 / 3]
for pi in ([0.5, 0.3, 0.2], [0.2, 0.05, 0.75]):
    print(pi, dong_log(pi, q, 0.1))
#% checks
import math as _m

def _chay(pi, q, beta):
    kq = dong_log(pi, q, beta)
    assert kq is not None and ... not in kq, 'Hàm chưa trả về đủ bốn con số. Hãy điền các chỗ `...`.'
    return kq

def check_phan_thuong():
    "Phần thưởng ngầm của từng câu"
    c, r, m, l = _chay([0.6, 0.1, 0.3], [0.25, 0.25, 0.5], 0.2)
    assert not gan(c, _m.log(0.6 / 0.25)), 'Phần thưởng của câu được chọn chưa nhân β.'
    assert not gan(c, 0.2 * _m.log(0.6)), 'Phần thưởng của câu được chọn chỉ dùng log π. Nó phải so với tham chiếu: log của π chia q.'
    assert gan(c, 0.2 * _m.log(2.4)), f'Với π_A = 0,6, q_A = 0,25, β = 0,2, phần thưởng ngầm của A là {so(0.2 * _m.log(2.4))}. Hàm đang cho {so(c)}.'
    assert gan(r, 0.2 * _m.log(0.4)), f'Phần thưởng ngầm của B phải là {so(0.2 * _m.log(0.4))}, hàm đang cho {so(r)}.'

def check_margin_loss():
    "Margin và loss"
    c, r, m, l = _chay([0.6, 0.1, 0.3], [0.25, 0.25, 0.5], 0.2)
    dung = 0.2 * _m.log(6)
    assert not gan(m, -dung), 'Margin đang âm dù A được nâng hơn B. Bạn đã lấy B trừ A.'
    assert gan(m, dung), f'Margin phải là {so(dung)}, hàm đang cho {so(m)}.'
    assert not gan(l, _m.log1p(_m.exp(dung))), 'Loss đang lớn hơn ln 2 dù margin dương. Loss là softplus của âm margin.'
    assert gan(l, _m.log1p(_m.exp(-dung))), f'Loss phải là {so(_m.log1p(_m.exp(-dung)))}, hàm đang cho {so(l)}.'

def check_hai_checkpoint():
    "Margin tăng trong khi câu được chọn tụt"
    q = [1 / 3] * 3
    dau = _chay([0.5, 0.3, 0.2], q, 0.1)
    sau = _chay([0.2, 0.05, 0.75], q, 0.1)
    assert sau[2] > dau[2], 'Từ checkpoint đầu sang checkpoint sau, margin phải tăng.'
    assert sau[0] < 0 < dau[0], f'`chosen` phải đổi từ dương sang âm, hàm đang cho {so(dau[0])} rồi {so(sau[0])}.'
#% note
# Margin tăng từ khoảng 0,05 lên 0,14 và loss giảm, trong khi `chosen` tụt xuống âm và $C$ chiếm $0{,}75$ xác suất. Log trông như mô hình đang tiến bộ, nhưng câu được chọn ngày càng khó sinh ra.
#% wrong | chưa nhân β
import math
def dong_log(pi, q, beta):
    c = math.log(pi[0] / q[0])
    r = math.log(pi[1] / q[1])
    return c, r, c - r, math.log(1 + math.exp(-(c - r)))
#% wrong | so với tham chiếu
import math
def dong_log(pi, q, beta):
    c = beta * math.log(pi[0])
    r = beta * math.log(pi[1])
    return c, r, c - r, math.log(1 + math.exp(-(c - r)))
#% wrong | lấy B trừ A
import math
def dong_log(pi, q, beta):
    c = beta * math.log(pi[0] / q[0])
    r = beta * math.log(pi[1] / q[1])
    return c, r, r - c, math.log(1 + math.exp(c - r))
#% wrong | softplus của âm margin
import math
def dong_log(pi, q, beta):
    c = beta * math.log(pi[0] / q[0])
    r = beta * math.log(pi[1] / q[1])
    return c, r, c - r, math.log(1 + math.exp(c - r))

#: DP2.2 | 10 phút | Cặp nào đang kéo cả batch?
#
# Mỗi cặp trong batch đẩy mô hình với hệ số $c=\beta\sigma(-\beta\delta)$, trong đó $\delta$ là khoảng cách của cặp so với tham chiếu.
#
# - Viết `he_so_day(delta, beta)` trả về $c$ của một cặp. Nhớ rằng $\sigma(-m)=1/(1+e^{m})$.
# - Viết `ty_phan(deltas, beta)` trả về phần của mỗi cặp trong tổng hệ số đẩy của batch. Các phần cộng lại bằng 1.
#
# Batch ví dụ có bốn cặp. Ba cặp đầu mô hình đã xếp đúng ít nhiều. Cặp cuối có $\delta=-4$: mô hình phản đối nhãn rất mạnh, có thể vì người chấm lỡ tay. Trước khi chạy, hãy đoán cặp cuối chiếm bao nhiêu phần lực đẩy.
#% starter
import math

def he_so_day(delta, beta):
    # Tính m = beta * delta, rồi nhân beta với sigma(-m).
    return ...

def ty_phan(deltas, beta):
    # 1. Tính hệ số đẩy của từng cặp.
    # 2. Chia mỗi hệ số cho tổng của cả batch.
    return ...

print(he_so_day(0, 0.1))
print(ty_phan([3, 2, 0.5, -4], 1.0))
#% solution
import math

def he_so_day(delta, beta):
    m = beta * delta
    return beta / (1 + math.exp(m))

def ty_phan(deltas, beta):
    cac_he_so = [he_so_day(d, beta) for d in deltas]
    tong = sum(cac_he_so)
    return [c / tong for c in cac_he_so]

print(he_so_day(0, 0.1))
print(ty_phan([3, 2, 0.5, -4], 1.0))
#% checks
import math as _m

def check_xuat_phat():
    "Cặp lúc mô hình trùng tham chiếu"
    c = he_so_day(0, 0.5)
    assert c is not None and c is not ..., 'Hàm `he_so_day` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(c, 0.5), 'Với δ = 0 và β = 0,5, hàm cho 0,5. Đó là σ(0), còn thiếu thừa số β đứng ngoài.'
    assert not gan(c, 1.0), 'Với δ = 0, hàm cho 1. Sigmoid tại 0 bằng một nửa, không bằng 1.'
    assert gan(c, 0.25), f'Với δ = 0 và β = 0,5, hệ số đẩy phải là β/2 = 0,25, hàm đang cho {so(c)}.'

def check_bao_hoa():
    "Cặp đã xếp đúng thì đẩy nhẹ"
    c = he_so_day(4, 0.5)
    dung = 0.5 / (1 + _m.exp(2))
    assert not gan(c, 0.5 / (1 + _m.exp(-2))), f'Với δ = 4, hàm cho {so(c)}, lớn hơn lúc δ = 0. Bạn đã lật dấu: cặp đã xếp đúng phải đẩy nhẹ đi.'
    assert not gan(c, 0.5 / (1 + _m.exp(4))), 'Với δ = 4 và β = 0,5, hàm đang dùng σ(−δ). Bạn chưa nhân β vào trong sigmoid.'
    assert gan(c, dung), f'Với δ = 4 và β = 0,5, hệ số đẩy phải là {so(dung)}, hàm đang cho {so(c)}.'

def check_ty_phan():
    "Phần của từng cặp trong batch"
    p = ty_phan([1, -2, 0], 2.0)
    assert p is not None and p is not ..., 'Hàm `ty_phan` chưa trả về gì. Hãy điền chỗ `...`.'
    assert len(p) == 3, f'Batch có 3 cặp nhưng hàm trả về {len(p)} số.'
    assert gan(sum(p), 1), f'Các phần đang cộng lại bằng {so(sum(p))}. Bạn đã chia cho tổng của cả batch chưa?'
    c = [2 / (1 + _m.exp(2 * d)) for d in (1, -2, 0)]
    assert gan(p, [x / sum(c) for x in c]), f'Cặp có δ = −2 phải chiếm khoảng {so(c[1] / sum(c))} lực đẩy, hàm đang cho {so(p[1])}.'
#% note
# Cặp cuối chiếm khoảng 64% lực đẩy của cả batch, dù chỉ là một trong bốn cặp. Loss không biết đó là cặp khó hay cặp gán nhầm, nên nó đẩy hết cỡ trong cả hai trường hợp.
#% wrong | thiếu thừa số β
import math
def he_so_day(delta, beta):
    return 1 / (1 + math.exp(beta * delta))
def ty_phan(deltas, beta):
    c = [he_so_day(d, beta) for d in deltas]
    return [x / sum(c) for x in c]
#% wrong | lật dấu
import math
def he_so_day(delta, beta):
    return beta / (1 + math.exp(-beta * delta))
def ty_phan(deltas, beta):
    c = [he_so_day(d, beta) for d in deltas]
    return [x / sum(c) for x in c]
#% wrong | chia cho tổng
import math
def he_so_day(delta, beta):
    return beta / (1 + math.exp(beta * delta))
def ty_phan(deltas, beta):
    return [he_so_day(d, beta) for d in deltas]

#: HF3.3 | 12 phút | Ba policy, ai được điểm cao nhất?
#
# Viết hàm tính mục tiêu của RLHF cho một prompt: $J(\pi)=\sum_y\pi(y)\,r(y)-\beta\sum_y\pi(y)\log\frac{\pi(y)}{q(y)}$, dùng log tự nhiên.
#
# Có hai trường hợp phải nghĩ trước khi gõ:
#
# - Câu nào có $\pi(y)=0$ thì góp 0 vào cả hai tổng. Đừng tính log ở đó.
# - Câu nào có $\pi(y)>0$ mà $q(y)=0$ thì phí là vô hạn, nên $J$ là `-math.inf`.
#
# Khung lấy ví dụ hai câu của bài và so ba policy: đứng yên ở tham chiếu, dồn hết vào câu $B$, và một policy ở giữa. Bạn đoán ai thắng?
#% starter
import math

def muc_tieu(pi, q, r, beta):
    diem, kl = 0.0, 0.0
    for p, q_y, r_y in zip(pi, q, r):
        # 1. Xử lý hai trường hợp đặc biệt.
        # 2. Cộng phần của câu này vào điểm trung bình và vào KL.
        ...
    # 3. Trả về điểm trung bình trừ phí.
    return ...

q, r = [0.5, 0.5], [0, math.log(3)]
print('đứng yên  ', muc_tieu([0.5, 0.5], q, r, 1.0))
print('dồn vào B ', muc_tieu([0.0, 1.0], q, r, 1.0))
print('ở giữa    ', muc_tieu([0.25, 0.75], q, r, 1.0))
#% solution
import math

def muc_tieu(pi, q, r, beta):
    diem, kl = 0.0, 0.0
    for p, q_y, r_y in zip(pi, q, r):
        if p == 0:
            continue
        if q_y == 0:
            return -math.inf
        diem += p * r_y
        kl += p * math.log(p / q_y)
    return diem - beta * kl

q, r = [0.5, 0.5], [0, math.log(3)]
print('đứng yên  ', muc_tieu([0.5, 0.5], q, r, 1.0))
print('dồn vào B ', muc_tieu([0.0, 1.0], q, r, 1.0))
print('ở giữa    ', muc_tieu([0.25, 0.75], q, r, 1.0))
#% checks
import math as _m

def check_diem():
    "Đứng yên ở tham chiếu thì không mất phí"
    j = muc_tieu([.2, .8], [.2, .8], [10, 5], 3.0)
    assert j is not None and j is not ..., 'Hàm `muc_tieu` chưa trả về gì. Hãy điền các chỗ `...`.'
    assert not gan(j, 7.5), 'Kết quả là 7,5: bạn lấy trung bình cộng của reward. Hãy cân theo xác suất mà policy viết ra từng câu.'
    assert not gan(j, 15), 'Kết quả là 15, tổng của các reward. Mỗi reward phải nhân với xác suất của câu ấy.'
    assert gan(j, 6), f'Policy trùng tham chiếu nên KL bằng 0, còn lại điểm trung bình 0,2 × 10 + 0,8 × 5 = 6. Hàm đang cho {so(j)}.'

def check_phi():
    "Phí KL đúng chiều, đúng hệ số"
    pi, q = [.9, .1], [.5, .5]
    j = muc_tieu(pi, q, [0, 0], 2.0)
    kl = sum(p * _m.log(p / k) for p, k in zip(pi, q))
    nguoc = sum(k * _m.log(k / p) for p, k in zip(pi, q))
    assert not gan(j, 2 * kl), 'Reward đều bằng 0 mà policy đi xa lại được cộng điểm. KL là phí nên phải trừ đi.'
    assert not gan(j, -kl), 'Phí chưa nhân với β. Ở đây β là 2 nên phí phải gấp đôi KL.'
    assert not gan(j, -2 * nguoc), 'Bạn đang tính KL(q‖π). Bài này phạt KL(π‖q): trọng số đứng trước log là xác suất của policy.'
    assert not gan(j, -2 * kl / _m.log(2)), 'Bạn đã dùng log cơ số 2 nên phí ra theo bits. Đề dùng log tự nhiên.'
    assert gan(j, -2 * kl), f'Phí phải là 2 × {so(kl)}, nên J bằng {so(-2 * kl)}. Hàm đang cho {so(j)}.'

def check_don_het():
    "Policy có câu với xác suất 0"
    try:
        j = muc_tieu([0, 1], [.25, .75], [4, 1], 1.0)
    except ValueError:
        raise AssertionError('Hàm vừa lấy log của 0. Câu mà policy không bao giờ viết thì góp 0, hãy bỏ qua nó trước khi tính log.')
    assert j == j, 'Kết quả là nan, vì 0 nhân với log của 0. Hãy bỏ qua câu có xác suất 0 dưới policy.'
    assert gan(j, 1 - _m.log(4 / 3)), f'J phải là 1 − ln(1/0,75) ≈ 0,7123, hàm đang cho {so(j)}.'

def check_ngoai_vung():
    "Câu mà tham chiếu không bao giờ viết"
    try:
        j = muc_tieu([.5, .5], [1, 0], [0, 100], 1.0)
    except ZeroDivisionError:
        raise AssertionError('Hàm vừa chia cho q = 0. Policy viết ra câu mà tham chiếu không bao giờ viết, nên hãy trả về âm vô hạn.')
    assert not gan(j, 50 - .5 * _m.log(.5)), 'Bạn đã bỏ qua câu có q = 0, nên policy được hưởng reward 100 mà không mất phí nào. Trường hợp này phí là vô hạn.'
    assert j == -_m.inf, f'Policy viết ra câu mà tham chiếu cho xác suất 0 nên J là âm vô hạn, dù reward lớn tới đâu. Hàm đang cho {so(j)}.'
#% note
# Đứng yên được $0{,}549$, dồn hết vào $B$ được $0{,}405$, còn $[1/4;\,3/4]$ được $0{,}693=\ln2$. Dồn hết còn thua cả đứng yên, vì phí $\ln2$ lớn hơn phần reward được thêm. Hãy thử vài policy khác xem có ai vượt được $\ln2$ không.
#% wrong | đang tính KL(q‖π)
import math
def muc_tieu(pi, q, r, beta):
    return sum(p * v for p, v in zip(pi, r)) - beta * sum(k * math.log(k / p) for p, k in zip(pi, q))
#% wrong | Phí chưa nhân với β
import math
def muc_tieu(pi, q, r, beta):
    return sum(p * v for p, v in zip(pi, r)) - sum(p * math.log(p / k) for p, k in zip(pi, q))
#% wrong | lấy log của 0
import math
def muc_tieu(pi, q, r, beta):
    return sum(p * v for p, v in zip(pi, r)) - beta * sum(p * math.log(p / k) for p, k in zip(pi, q))
#% wrong | đã bỏ qua câu có q = 0
import math
def muc_tieu(pi, q, r, beta):
    kl = sum(p * math.log(p / k) for p, k in zip(pi, q) if p > 0 and k > 0)
    return sum(p * v for p, v in zip(pi, r)) - beta * kl

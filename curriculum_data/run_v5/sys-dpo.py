#: S6.2 | 12 phút | Tìm lại phần thưởng giấu trong policy
#
# Bạn có vài câu trả lời cho cùng một prompt, kèm xác suất của mô hình tham chiếu và phần thưởng. Hãy đi một vòng: từ phần thưởng ra policy, rồi từ policy tìm ngược lại phần thưởng. Viết hai hàm:
#
# - `policy_toi_uu(ref, r, beta)` trả về $\pi_r(y)=\frac1Z\,\pi_{\text{ref}}(y)\,e^{r(y)/\beta}$ cho mọi câu.
# - `hieu_thuong(pi, ref, beta, w, l)` chỉ nhìn xác suất và trả về phần thưởng ngầm của câu `w` trừ phần thưởng ngầm của câu `l`.
#
# Nếu làm đúng, hàm thứ hai trả lại đúng $r_w-r_l$, dù bạn chưa bao giờ đưa cho nó phần thưởng hay $Z$.
#% starter
import numpy as np

def policy_toi_uu(ref, r, beta):
    ref, r = np.array(ref, dtype=float), np.array(r, dtype=float)
    # 1. Nhân xác suất tham chiếu của mỗi câu với hệ số thưởng của nó.
    # 2. Chuẩn hóa để các xác suất cộng lại bằng 1.
    return ...

def hieu_thuong(pi, ref, beta, w, l):
    # 3. Tính phần thưởng ngầm của câu w và của câu l, rồi lấy hiệu.
    return ...

ref = [0.5, 0.3, 0.2]
r = [0.0, 1.0, 2.0]
pi = policy_toi_uu(ref, r, 0.5)
print('policy:', pi)
print('hiệu tìm lại được:', hieu_thuong(pi, ref, 0.5, 2, 0), '- hiệu thật:', r[2] - r[0])
#% solution
import numpy as np

def policy_toi_uu(ref, r, beta):
    ref, r = np.array(ref, dtype=float), np.array(r, dtype=float)
    nang = ref * np.exp(r / beta)
    return nang / nang.sum()

def hieu_thuong(pi, ref, beta, w, l):
    thuong_w = beta * np.log(pi[w] / ref[w])
    thuong_l = beta * np.log(pi[l] / ref[l])
    return thuong_w - thuong_l

ref = [0.5, 0.3, 0.2]
r = [0.0, 1.0, 2.0]
pi = policy_toi_uu(ref, r, 0.5)
print('policy:', pi)
print('hiệu tìm lại được:', hieu_thuong(pi, ref, 0.5, 2, 0), '- hiệu thật:', r[2] - r[0])
#% checks
import numpy as np

REF, R, BETA = np.array([.6, .3, .1]), np.array([.2, 1., .5]), .4

def chuan(x):
    return x / x.sum()

def check_policy():
    "Policy tối ưu từ phần thưởng"
    pi = policy_toi_uu(list(REF), list(R), BETA)
    assert pi is not None and pi is not ..., 'Hàm policy_toi_uu chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(pi) == (3,), 'Có ba câu trả lời thì phải trả về ba xác suất.'
    assert not gan(pi, REF * np.exp(R / BETA)), f'Tổng xác suất đang là {so(sum(pi))}. Bạn quên chia cho tổng Z.'
    assert not gan(pi, chuan(np.exp(R / BETA))), 'Bạn mới dùng phần thưởng mà bỏ quên mô hình tham chiếu. Câu hiếm dưới tham chiếu phải khó được chọn hơn.'
    assert not gan(pi, chuan(REF * np.exp(R * BETA))), 'Bạn đang nhân phần thưởng với β. β càng lớn thì policy phải càng ở gần tham chiếu, nên phần thưởng phải chia cho β.'
    assert not gan(pi, chuan(REF * np.exp(-R / BETA))), 'Câu có phần thưởng cao đang bị giảm xác suất. Xem lại dấu trong số mũ.'
    assert gan(sum(pi), 1), f'Tổng xác suất đang là {so(sum(pi))}, đáng lẽ bằng 1.'
    assert gan(pi, chuan(REF * np.exp(R / BETA))), f'Câu thứ hai phải có xác suất {so(chuan(REF * np.exp(R / BETA))[1])}, hàm đang cho {so(pi[1])}.'

def check_hieu():
    "Tìm lại hiệu phần thưởng"
    pi = chuan(REF * np.exp(R / BETA))
    d = hieu_thuong(pi, REF, BETA, 1, 0)
    log_ti_so = np.log(pi / REF)
    assert d is not None and d is not ..., 'Hàm hieu_thuong chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(d, log_ti_so[1] - log_ti_so[0]), 'Bạn quên nhân với β. Hiệu hai log-tỉ số mới là hiệu phần thưởng chia cho β.'
    assert not gan(d, BETA * np.log(pi[1] / pi[0])), 'Bạn chỉ so hai xác suất dưới policy. Phần thưởng ngầm đo mỗi câu được nâng lên bao nhiêu so với mô hình tham chiếu.'
    assert not gan(d, BETA * log_ti_so[1]), 'Đây mới là phần thưởng ngầm của riêng câu w, vẫn còn dính log Z. Trừ đi phần của câu l thì nó mới mất.'
    assert not gan(d, -.8), 'Độ lớn đúng nhưng ngược dấu. Đề hỏi câu w trừ câu l.'
    assert gan(d, .8), f'Phần thưởng thật là 1 và 0,2 nên hiệu phải là 0,8, hàm đang cho {so(d)}.'

def check_mot_vong():
    "Cộng thêm một hằng số vào mọi phần thưởng"
    pi = policy_toi_uu(list(REF), list(R + 3), BETA)
    assert gan(pi, chuan(REF * np.exp(R / BETA))), 'Cộng 3 vào mọi phần thưởng thì policy phải giữ nguyên, vì hằng số ấy nằm hết trong Z.'
    assert gan(hieu_thuong(pi, REF, BETA, 2, 1), -.5), 'Câu thứ ba kém câu thứ hai 0,5 điểm nên hiệu phải là -0,5. Hàm có dùng đúng chỉ số w và l không?'
#% note
# Bạn vừa tìm lại được hiệu phần thưởng mà không cần biết $Z$: nó giống nhau ở hai câu nên mất đi trong phép trừ. DPO dùng đúng phép trừ này, rồi đưa kết quả vào log-sigmoid.
#% wrong | phải chia cho β
import numpy as np
def policy_toi_uu(ref, r, beta):
    nang = np.array(ref) * np.exp(np.array(r) * beta)
    return nang / nang.sum()
def hieu_thuong(pi, ref, beta, w, l):
    return beta * (np.log(pi[w] / ref[w]) - np.log(pi[l] / ref[l]))
#% wrong | quên chia cho tổng Z
import numpy as np
def policy_toi_uu(ref, r, beta):
    return np.array(ref) * np.exp(np.array(r) / beta)
def hieu_thuong(pi, ref, beta, w, l):
    return beta * (np.log(pi[w] / ref[w]) - np.log(pi[l] / ref[l]))
#% wrong | chỉ so hai xác suất dưới policy
import numpy as np
def policy_toi_uu(ref, r, beta):
    nang = np.array(ref) * np.exp(np.array(r) / beta)
    return nang / nang.sum()
def hieu_thuong(pi, ref, beta, w, l):
    return beta * np.log(pi[w] / pi[l])
#% wrong | quên nhân với β
import numpy as np
def policy_toi_uu(ref, r, beta):
    nang = np.array(ref) * np.exp(np.array(r) / beta)
    return nang / nang.sum()
def hieu_thuong(pi, ref, beta, w, l):
    return np.log(pi[w] / ref[w]) - np.log(pi[l] / ref[l])

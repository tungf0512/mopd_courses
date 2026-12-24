#: N4.7 | 12 phút | Mạng đoán nhiễu hoàn hảo sẽ trả lời gì?
#
# Giả sử dữ liệu chỉ gồm vài điểm, điểm nào cũng có khả năng ngang nhau. Khi đó ta tính được luôn câu trả lời mà một mạng hoàn hảo sẽ đưa ra tại $x_t$, tức $\mathbb{E}[\epsilon\mid x_t,t]$. Viết hàm `nhieu_tot_nhat` theo ba bước:
#
# - Với mỗi điểm dữ liệu $x_0$, tìm nhiễu $\epsilon$ đã biến nó thành $x_t$, bằng cách giải ngược $x_t=\sqrt{\bar\alpha_t}\,x_0+\sqrt{1-\bar\alpha_t}\,\epsilon$.
# - Nhiễu càng lớn thì càng hiếm. Mỗi khả năng có trọng số $e^{-\epsilon^2/2}$.
# - Trả về trung bình có trọng số của các $\epsilon$ ấy.
#% starter
import numpy as np

def nhieu_tot_nhat(x_t, ab, du_lieu):
    # ab là alpha gạch ngang, một số từ 0 tới 1
    x0 = np.array(du_lieu, dtype=float)
    # 1. Nhiễu ứng với từng điểm dữ liệu.
    eps = ...
    # 2. Trọng số của từng khả năng.
    # 3. Trung bình có trọng số.
    return ...

def go_mot_lan(x_t, ab, eps):
    "Gỡ sạch nhiễu trong đúng một bước."
    return (x_t - np.sqrt(1 - ab) * eps) / np.sqrt(ab)

for ab, x_t in [(0.9, 1.5), (0.5, 0.5), (0.01, 0.3)]:
    eps = nhieu_tot_nhat(x_t, ab, [-2, 2])
    if eps is not ...:
        print(f"ab = {ab}: đoán nhiễu {eps:.3f}, gỡ một lần ra {go_mot_lan(x_t, ab, eps):.3f}")
#% solution
import numpy as np

def nhieu_tot_nhat(x_t, ab, du_lieu):
    x0 = np.array(du_lieu, dtype=float)
    eps = (x_t - np.sqrt(ab) * x0) / np.sqrt(1 - ab)
    trong_so = np.exp(-eps ** 2 / 2)
    return np.sum(trong_so * eps) / np.sum(trong_so)

def go_mot_lan(x_t, ab, eps):
    "Gỡ sạch nhiễu trong đúng một bước."
    return (x_t - np.sqrt(1 - ab) * eps) / np.sqrt(ab)

for ab, x_t in [(0.9, 1.5), (0.5, 0.5), (0.01, 0.3)]:
    eps = nhieu_tot_nhat(x_t, ab, [-2, 2])
    if eps is not ...:
        print(f"ab = {ab}: đoán nhiễu {eps:.3f}, gỡ một lần ra {go_mot_lan(x_t, ab, eps):.3f}")
#% checks
import math as _m

def _goi(x_t, ab, d):
    e = nhieu_tot_nhat(x_t, ab, list(d))
    assert e is not None and e is not ..., 'Hàm chưa trả về số nào. Hãy điền vào chỗ `...`.'
    assert getattr(e, 'ndim', 0) == 0 and not isinstance(e, (list, tuple)), 'Hàm đang trả về cả dãy nhiễu, mỗi điểm dữ liệu một số. Mạng chỉ được nói một số: hãy lấy trung bình có trọng số.'
    return float(e)

def check_mot_diem():
    "Dữ liệu chỉ có một điểm"
    x_t = _m.sqrt(3) - .5
    e = _goi(x_t, .75, [2])
    assert not gan(e, 1, 1e-4), 'Bạn được 1 thay vì -1. Dấu bị ngược: nhiễu là phần còn lại sau khi lấy x_t trừ phần tín hiệu.'
    assert not gan(e, -.5, 1e-4), 'Bạn được -0,5. Đó mới là phần nhiễu nằm trong x_t, còn phải chia cho căn của 1 − ab để ra nhiễu gốc.'
    assert not gan(e, -2, 1e-4), 'Bạn được -2. Hình như bạn chia cho 1 − ab mà chưa lấy căn.'
    assert not gan(e, (x_t - 1.5) / .5, 1e-4), 'Bạn nhân dữ liệu với ab. Trong công thức thêm nhiễu, hệ số đứng trước dữ liệu là căn của ab.'
    assert not gan(e, -_m.exp(-.5), 1e-4), f'Bạn được {so(e)}. Trọng số chưa được chia cho tổng của chúng. Chỉ có một điểm thì trọng số ấy phải thành 1.'
    assert gan(e, -1, 1e-4), f'Dữ liệu 2, ab = 0,75, x_t ≈ 1,232 thì nhiễu là -1. Hàm đang cho {so(e)}.'

def check_nhieu_diem():
    "Cân nhắc nhiều khả năng"
    d, ab, x_t = [-1, 0, 3], .6, 1.4
    e = [(x_t - _m.sqrt(ab) * x) / _m.sqrt(1 - ab) for x in d]
    w = [_m.exp(-x * x / 2) for x in e]
    dung, ra = sum(a * b for a, b in zip(w, e)) / sum(w), _goi(x_t, ab, d)
    assert not gan(ra, sum(e) / 3, 1e-4), 'Bạn lấy trung bình đều cho mọi điểm. Có điểm phải cần nhiễu rất lớn mới tới được x_t, nên khả năng ấy phải nhẹ hơn.'
    assert not gan(ra, sum(a * b for a, b in zip(w, e)), 1e-4), 'Bạn đã nhân trọng số nhưng chưa chia cho tổng các trọng số.'
    assert not gan(ra, sum(a * b for a, b in zip(w, e)) / 3, 1e-4), 'Bạn chia cho số điểm dữ liệu. Với trung bình có trọng số thì phải chia cho tổng các trọng số.'
    assert not gan(ra, min(e, key=abs), 1e-4), 'Bạn chọn khả năng dễ xảy ra nhất. Sai số bình phương đòi trung bình của mọi khả năng, không phải khả năng cao nhất.'
    v = [_m.exp(-x * x) for x in e]
    assert not gan(ra, sum(a * b for a, b in zip(v, e)) / sum(v), 1e-4), 'Trọng số đang thiếu số 2 dưới mẫu của số mũ: mật độ Gaussian chuẩn tỉ lệ với exp(−eps²/2).'
    assert gan(ra, dung, 1e-4), f'Với dữ liệu -1, 0, 3 thì nhiễu tốt nhất là {so(dung)}. Hàm đang cho {so(ra)}.'
#% note
# Khi còn ít nhiễu, gỡ một lần là về đúng điểm dữ liệu 2. Khi gần như toàn nhiễu, nó rơi vào khoảng 0,12, một chỗ chẳng có dữ liệu nào. Mạng ấy không hề kém, nó đã trả lời tốt nhất có thể. Vì vậy ta chỉ tin nó một chút, nhích một bước rồi hỏi lại.
#% wrong | Bạn lấy trung bình đều
import numpy as np
def nhieu_tot_nhat(x_t, ab, du_lieu):
    x0 = np.array(du_lieu, dtype=float)
    return np.mean((x_t - np.sqrt(ab) * x0) / np.sqrt(1 - ab))
#% wrong | chưa được chia cho tổng
import numpy as np
def nhieu_tot_nhat(x_t, ab, du_lieu):
    eps = (x_t - np.sqrt(ab) * np.array(du_lieu, dtype=float)) / np.sqrt(1 - ab)
    return np.sum(np.exp(-eps ** 2 / 2) * eps)
#% wrong | mà chưa lấy căn
import numpy as np
def nhieu_tot_nhat(x_t, ab, du_lieu):
    eps = (x_t - np.sqrt(ab) * np.array(du_lieu, dtype=float)) / (1 - ab)
    w = np.exp(-eps ** 2 / 2)
    return np.sum(w * eps) / np.sum(w)
#% wrong | không phải khả năng cao nhất
import numpy as np
def nhieu_tot_nhat(x_t, ab, du_lieu):
    eps = (x_t - np.sqrt(ab) * np.array(du_lieu, dtype=float)) / np.sqrt(1 - ab)
    return eps[np.argmin(np.abs(eps))]

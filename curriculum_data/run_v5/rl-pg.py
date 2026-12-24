#: R3.1 | 12 phút | Một bước policy gradient bằng tay
#
# Policy có ba hành động, xác suất là softmax của ba logit $z$. Đã lấy mẫu hành động $a$ và nhận return $R$. Hãy viết phần đóng góp của mẫu này vào gradient: $R\,\nabla_z\log\pi(a)$.
#
# Với softmax, đạo hàm của $\log\pi(a)$ theo logit $z_i$ là $1-\pi(i)$ nếu $i=a$, và là $-\pi(i)$ nếu $i\ne a$.
#
# Trước khi chạy, hãy đoán: bước cập nhật có đụng tới những hành động chưa ai thử không?
#% starter
import numpy as np

def softmax(z):
    e = np.exp(np.array(z, dtype=float) - np.max(z))
    return e / e.sum()

def gradient_mot_mau(z, a, R):
    p = softmax(z)
    # 1. Dựng đạo hàm của log p[a] theo từng logit.
    score = ...
    # 2. Nhân với hệ số khen chê của mẫu này.
    return ...

z = [0.0, 0.0, 0.0]
g = gradient_mot_mau(z, a=0, R=2.0)
print('gradient:', g)
if g is not ...:
    print('xác suất sau một bước:', softmax(np.array(z) + 0.5 * g))
#% solution
import numpy as np

def softmax(z):
    e = np.exp(np.array(z, dtype=float) - np.max(z))
    return e / e.sum()

def gradient_mot_mau(z, a, R):
    p = softmax(z)
    score = -p
    score[a] += 1
    return R * score

z = [0.0, 0.0, 0.0]
g = gradient_mot_mau(z, a=0, R=2.0)
print('gradient:', g)
print('xác suất sau một bước:', softmax(np.array(z) + 0.5 * g))
#% checks
def check_score():
    "Đạo hàm của log xác suất"
    g = gradient_mot_mau([0, 0, 0, 0], 1, 1.0)
    assert g is not None and g is not ..., 'Hàm chưa trả về gradient. Hãy điền hai chỗ `...`.'
    assert np.shape(g) == (4,), f'Có 4 logit nên gradient phải là một dãy 4 số, hàm đang trả về dạng {np.shape(g)}.'
    assert not gan(g, [0, .75, 0, 0]), 'Bạn chỉ cập nhật hành động đã chọn. Tổng xác suất luôn bằng 1, nên logit của các hành động khác cũng có đạo hàm, và nó âm.'
    assert not gan(g, [0, 1, 0, 0]), 'Bạn mới đánh dấu hành động đã chọn. Còn phải trừ đi xác suất của từng hành động.'
    assert not gan(g, [.25, -.75, .25, .25]), 'Mọi dấu đang bị ngược. Return dương thì logit của hành động đã chọn phải tăng. Dấu trừ chỉ cần khi bạn viết thành loss.'
    assert not gan(g, [-.0625, .1875, -.0625, -.0625]), 'Gradient nhỏ hơn cần có đúng bằng thừa số p[a]. Bạn đang đạo hàm xác suất, còn công thức cần đạo hàm của log xác suất.'
    assert gan(g, [-.25, .75, -.25, -.25]), f'Bốn hành động ngang nhau, chọn hành động 1, R = 1: số ở vị trí 1 phải là 0,75 và ba số kia là −0,25. Hàm đang cho {so(g[0])} ở vị trí 0 và {so(g[1])} ở vị trí 1.'

def check_he_so():
    "Nhân với return"
    p = softmax([1, 0, -1])
    g = gradient_mot_mau([1, 0, -1], 2, -3.0)
    dung = -3 * (np.array([0, 0, 1]) - p)
    assert not gan(g, dung / -3), 'Gradient chưa nhân với R, nên câu dở cũng được đẩy lên như câu tốt.'
    assert not gan(g, -dung), 'Mẫu này có return −3 mà logit của nó vẫn được đẩy lên. Bạn có lấy trị tuyệt đối của R không?'
    assert gan(g, dung), f'Với return −3, logit của hành động đã chọn phải đổi {so(dung[2])}, hàm đang cho {so(g[2])}.'

def check_trung_binh():
    "Trung bình qua các hành động ra đúng gradient của J"
    z, thuong = np.array([.2, -.4, .9]), [1.0, 0.0, 3.0]
    p = softmax(z)
    tb = sum(p[a] * np.array(gradient_mot_mau(z, a, thuong[a])) for a in range(3))
    that = p * (np.array(thuong) - p @ np.array(thuong))
    assert gan(tb, that), f'Lấy trung bình theo xác suất phải ra gradient thật của J, số đầu là {so(that[0])}, hàm đang cho {so(tb[0])}.'
#% note
# Hành động được thưởng tăng từ $0{,}33$ lên $0{,}58$, hai hành động chưa ai thử cùng tụt xuống $0{,}21$. Một mẫu đơn lẻ vì thế có thể đẩy sai. Kiểm tra cuối cho thấy lấy trung bình qua các hành động thì ra đúng gradient của $J$, dù ta chưa hề đạo hàm qua cú lấy mẫu.
#% wrong | chỉ cập nhật hành động đã chọn
import numpy as np
def softmax(z):
    e = np.exp(np.array(z, dtype=float) - np.max(z))
    return e / e.sum()
def gradient_mot_mau(z, a, R):
    g = np.zeros(len(z))
    g[a] = R * (1 - softmax(z)[a])
    return g
#% wrong | dấu đang bị ngược
import numpy as np
def softmax(z):
    e = np.exp(np.array(z, dtype=float) - np.max(z))
    return e / e.sum()
def gradient_mot_mau(z, a, R):
    g = softmax(z)
    g[a] -= 1
    return R * g
#% wrong | cần đạo hàm của log xác suất
import numpy as np
def softmax(z):
    e = np.exp(np.array(z, dtype=float) - np.max(z))
    return e / e.sum()
def gradient_mot_mau(z, a, R):
    p = softmax(z)
    return R * p[a] * (np.eye(len(z))[a] - p)
#% wrong | chưa nhân với R
import numpy as np
def softmax(z):
    e = np.exp(np.array(z, dtype=float) - np.max(z))
    return e / e.sum()
def gradient_mot_mau(z, a, R):
    return np.eye(len(z))[a] - softmax(z)

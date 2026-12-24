#: GR2.2 | 10 phút | Một chỗ rẽ có ba nhánh
#
# Trong bài, chỗ rẽ chỉ có A và B. Giờ mô hình có ba bước để chọn, với xác suất `pi` và giá trị `q` của từng nhánh đã đo bằng rẽ nhánh.
#
# Viết hàm `cho_re(pi, q)` trả về ba thứ:
#
# - `V`: kết quả kỳ vọng khi để mô hình tự chọn, $V=\sum_a\pi(a)\,Q(a)$.
# - `adv`: advantage của từng nhánh, $Q(a)-V$.
# - `grad`: gradient của $V$ theo logit của từng nhánh. Với softmax, nó bằng $\pi(a)\,(Q(a)-V)$.
#
# Với hai nhánh $\pi=(0{,}5;\,0{,}5)$ và $Q=(0{,}8;\,0{,}2)$, bạn phải lấy lại được $V=0{,}5$, advantage $\pm0{,}3$ và gradient $\pm0{,}15$ như trong bài.
#% starter
import numpy as np

def cho_re(pi, q):
    pi = np.array(pi, dtype=float)
    q = np.array(q, dtype=float)
    # 1. V: trung bình các Q, có trọng số là xác suất chọn.
    V = ...
    # 2. Advantage của từng nhánh so với V.
    adv = ...
    # 3. Gradient theo logit: xác suất chọn nhân với advantage.
    grad = ...
    return V, adv, grad

print(cho_re([0.5, 0.5], [0.8, 0.2]))
print(cho_re([0.6, 0.3, 0.1], [0.4, 0.9, 0.0]))
#% solution
import numpy as np

def cho_re(pi, q):
    pi = np.array(pi, dtype=float)
    q = np.array(q, dtype=float)
    V = np.sum(pi * q)
    adv = q - V
    grad = pi * adv
    return V, adv, grad

print(cho_re([0.5, 0.5], [0.8, 0.2]))
print(cho_re([0.6, 0.3, 0.1], [0.4, 0.9, 0.0]))
#% checks
def check_v():
    "V là trung bình có trọng số"
    ket_qua = cho_re([0.7, 0.2, 0.1], [0.5, 0.9, 0.1])
    assert isinstance(ket_qua, tuple) and len(ket_qua) == 3, 'Hàm phải trả về ba thứ: V, advantage và gradient.'
    V = ket_qua[0]
    assert V is not None and V is not ..., 'V vẫn là `...`. Hãy điền bước 1.'
    assert not gan(V, 0.5), 'V đang là 0,5, đúng bằng trung bình cộng của ba Q. Mô hình chọn nhánh đầu 70% số lần, nên nhánh ấy phải nặng hơn.'
    assert gan(V, 0.54), f'Với xác suất 0,7; 0,2; 0,1 và Q là 0,5; 0,9; 0,1, V phải bằng 0,54. Hàm đang cho {so(V)}.'

def check_adv():
    "Advantage so với V"
    _, adv, _ = cho_re([0.7, 0.2, 0.1], [0.5, 0.9, 0.1])
    assert adv is not None and adv is not ..., 'Advantage vẫn là `...`. Hãy điền bước 2.'
    assert not gan(adv, [0.5, 0.9, 0.1]), 'Advantage đang bằng chính Q. Bạn quên trừ V.'
    assert gan(adv, [-0.04, 0.36, -0.44]), f'Advantage phải là Q trừ V = 0,54, tức −0,04; 0,36; −0,44. Hàm đang cho {[so(x) for x in adv]}.'

def check_grad():
    "Gradient theo logit"
    pi, q = [0.7, 0.2, 0.1], [0.5, 0.9, 0.1]
    _, _, grad = cho_re(pi, q)
    assert grad is not None and grad is not ..., 'Gradient vẫn là `...`. Hãy điền bước 3.'
    assert not gan(grad, [-0.04, 0.36, -0.44]), 'Gradient đang bằng advantage. Nhánh hiếm khi được chọn cũng hiếm khi được cập nhật: còn thiếu phép nhân với xác suất chọn.'
    assert not gan(grad, [0.35, 0.18, 0.01]), 'Gradient đang là xác suất nhân Q, nên nhánh nào cũng được đẩy lên. Hãy dùng advantage thay cho Q.'
    z = np.log(np.array(pi))
    def gia_tri(z):
        p = np.exp(z) / np.exp(z).sum()
        return float(np.sum(p * np.array(q)))
    so_sanh = [(gia_tri(z + 1e-6 * np.eye(3)[k]) - gia_tri(z - 1e-6 * np.eye(3)[k])) / 2e-6 for k in range(3)]
    assert gan(grad, so_sanh, 1e-5), f'Đạo hàm số của V theo logit là {[so(x) for x in so_sanh]}, hàm đang cho {[so(x) for x in grad]}.'
#% note
# Tổng các gradient luôn bằng 0: nhánh này được đẩy lên thì nhánh khác phải nhường chỗ. Trong phép kiểm tra, nhánh thứ hai chỉ được chọn 20% số lần mà vẫn nhận lực đẩy lớn nhất, vì nó hơn mức thường nhiều nhất.
#% wrong | thiếu phép nhân với xác suất chọn
import numpy as np
def cho_re(pi, q):
    pi, q = np.array(pi, dtype=float), np.array(q, dtype=float)
    V = np.sum(pi * q)
    return V, q - V, q - V
#% wrong | trung bình cộng của ba Q
import numpy as np
def cho_re(pi, q):
    pi, q = np.array(pi, dtype=float), np.array(q, dtype=float)
    V = q.mean()
    return V, q - V, pi * (q - V)
#% wrong | Bạn quên trừ V
import numpy as np
def cho_re(pi, q):
    pi, q = np.array(pi, dtype=float), np.array(q, dtype=float)
    V = np.sum(pi * q)
    return V, q, pi * q

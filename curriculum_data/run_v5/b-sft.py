#: B4.4 | 10 phút | Nhánh LoRA, rồi gộp nó vào trọng số gốc
#
# Trong lúc học, LoRA chạy như một nhánh phụ: $h=W_0x+\frac{\alpha}{r}BAx$. Học xong, bạn gộp nhánh ấy vào trọng số để khỏi phải tính thêm: $W=W_0+\frac{\alpha}{r}BA$.
#
# Viết cả hai cách, rồi kiểm tra chúng cho cùng đầu ra. Hạng $r$ đọc được từ kích thước của $A$. Vì $W_0$ bị đóng băng, đừng sửa thẳng lên nó.
#% starter
import numpy as np

def nhanh_lora(x, W0, A, B, alpha):
    # Đầu ra của lớp gốc, cộng phần của LoRA đã nhân hệ số alpha / r.
    return ...

def gop(W0, A, B, alpha):
    # Một ma trận duy nhất, cùng cỡ với W0.
    return ...

rng = np.random.default_rng(0)
d, k, r, alpha = 3, 4, 2, 8
W0 = rng.normal(size=(d, k))
A = rng.normal(size=(r, k))
B = np.zeros((d, r))
x = np.ones(k)

print('mô hình gốc:       ', W0 @ x)
print('LoRA lúc mới đầu:  ', nhanh_lora(x, W0, A, B, alpha))
B = rng.normal(size=(d, r))
print('LoRA sau khi học:  ', nhanh_lora(x, W0, A, B, alpha))
print('ma trận đã gộp:')
print(gop(W0, A, B, alpha))
#% solution
import numpy as np

def nhanh_lora(x, W0, A, B, alpha):
    r = A.shape[0]
    return W0 @ x + alpha / r * (B @ (A @ x))

def gop(W0, A, B, alpha):
    r = A.shape[0]
    return W0 + alpha / r * (B @ A)

rng = np.random.default_rng(0)
d, k, r, alpha = 3, 4, 2, 8
W0 = rng.normal(size=(d, k))
A = rng.normal(size=(r, k))
B = np.zeros((d, r))
x = np.ones(k)

print('mô hình gốc:       ', W0 @ x)
print('LoRA lúc mới đầu:  ', nhanh_lora(x, W0, A, B, alpha))
B = rng.normal(size=(d, r))
print('LoRA sau khi học:  ', nhanh_lora(x, W0, A, B, alpha))
print('ma trận đã gộp:')
print(gop(W0, A, B, alpha))
#% checks
import numpy as np

def _bo():
    rng = np.random.default_rng(3)
    return rng.normal(size=5), rng.normal(size=(4, 5)), rng.normal(size=(2, 5)), rng.normal(size=(4, 2))

def check_xuat_phat():
    "Lúc đầu trùng mô hình gốc"
    x, W0, A, B = _bo()
    h = nhanh_lora(x, W0, A, B * 0, 6)
    assert h is not None and h is not ..., 'Hàm `nhanh_lora` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(h) == (4,), f'Đầu ra phải có 4 số như lớp gốc, hàm đang cho mảng cỡ {np.shape(h)}.'
    assert not gan(h, np.zeros(4)), 'Khi B bằng 0, đầu ra thành toàn số 0. Phần của mô hình gốc đã bị bỏ quên.'
    assert gan(h, W0 @ x), 'Khi B bằng 0, đầu ra phải đúng bằng lớp gốc W0 x.'

def check_he_so():
    "Hệ số alpha / r"
    x, W0, A, B = _bo()
    h, phu = np.array(nhanh_lora(x, W0, A, B, 6)), B @ A @ x
    assert not gan(h, W0 @ x + phu), 'Phần LoRA đang được cộng nguyên, chưa nhân hệ số alpha / r.'
    assert not gan(h, W0 @ x + 6 * phu), 'Bạn nhân với alpha mà chưa chia cho r.'
    assert not gan(h, W0 @ x + 6 / 5 * phu), 'Bạn đang chia cho số cột của A, tức là cỡ đầu vào. Hạng r là số hàng của A.'
    assert not gan(h, W0 @ x + 6 / 4 * phu), 'Bạn đang chia cho cỡ đầu ra d. Hạng r là chiều hẹp nằm giữa A và B.'
    assert not gan(h, 3 * (W0 @ x + phu)), 'Hệ số alpha / r đang nhân cả vào lớp gốc. Nó chỉ dành cho phần LoRA.'
    assert gan(h, W0 @ x + 3 * phu), 'Đầu ra chưa đúng bằng lớp gốc cộng alpha / r lần BAx.'

def check_gop():
    "Gộp xong vẫn cho cùng đầu ra"
    x, W0, A, B = _bo()
    goc = W0.copy()
    W = gop(W0, A, B, 6)
    assert W is not None and W is not ..., 'Hàm `gop` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert gan(W0, goc), 'Hàm `gop` đã sửa thẳng lên W0. Gọi thêm lần nữa là phần LoRA bị cộng hai lần. Hãy tạo ma trận mới.'
    assert np.shape(W) == (4, 5), f'Ma trận gộp phải cùng cỡ với W0 là (4, 5), hàm đang cho {np.shape(W)}.'
    assert not gan(W, 3 * B @ A), 'Đây mới là phần chênh lệch. Còn phải cộng vào W0.'
    assert not gan(W, goc + B @ A), 'Nhánh phụ có hệ số alpha / r mà ma trận gộp thì không, nên hai cách sẽ cho hai đầu ra khác nhau.'
    assert gan(W, goc + 3 * B @ A), 'Ma trận gộp phải là W0 cộng alpha / r lần BA.'
#% note
# Nhánh phụ chỉ giữ hai ma trận gầy, còn gộp xong thì lớp chạy nhanh như lớp gốc. Trong nhánh, tính `A @ x` trước sẽ rẻ hơn nhiều so với dựng cả ma trận `B @ A` rồi mới nhân với `x`.
#% wrong | chưa nhân hệ số alpha / r
import numpy as np
def nhanh_lora(x, W0, A, B, alpha):
    return W0 @ x + B @ A @ x
def gop(W0, A, B, alpha):
    return W0 + B @ A
#% wrong | Hạng r là số hàng của A
import numpy as np
def nhanh_lora(x, W0, A, B, alpha):
    return W0 @ x + alpha / A.shape[1] * B @ A @ x
def gop(W0, A, B, alpha):
    return W0 + alpha / A.shape[1] * B @ A
#% wrong | đã sửa thẳng lên W0
import numpy as np
def nhanh_lora(x, W0, A, B, alpha):
    return W0 @ x + alpha / A.shape[0] * B @ A @ x
def gop(W0, A, B, alpha):
    W0 += alpha / A.shape[0] * B @ A
    return W0

#: B7.3 | 10 phút | Gradient của hồi quy, có chia trung bình
#
# Mục này đã suy gradient cho loss lấy tổng. Giờ loss lấy *trung bình* trên $N$ mẫu: $L(\theta)=\frac{1}{2N}\|A\theta-b\|^2$.
#
# Ma trận `A` có $N$ hàng, $D$ cột. Hãy viết `gradient(A, b, theta)`. Kết quả phải có đúng $D$ thành phần như `theta`. Cuối khung có vài bước gradient descent để bạn thấy loss giảm.
#% starter
import numpy as np

def loss(A, b, theta):
    r = A @ theta - b
    return (r @ r) / (2 * len(b))

def gradient(A, b, theta):
    # 1. Tính phần dư r: dự đoán trừ nhãn.
    # 2. Đưa phần dư ngược về không gian của theta.
    # 3. Loss lấy trung bình trên N mẫu thì gradient cũng vậy.
    return ...

A = np.array([[1.0, 2.0], [0.0, 1.0], [2.0, 0.0]])
b = np.array([0.0, 1.0, 1.0])
theta = np.array([1.0, -1.0])
print("gradient:", gradient(A, b, theta))
if gradient(A, b, theta) is not ...:
    for buoc in range(4):
        print("bước", buoc, "loss", round(loss(A, b, theta), 4))
        theta = theta - 0.3 * gradient(A, b, theta)
#% solution
import numpy as np

def loss(A, b, theta):
    r = A @ theta - b
    return (r @ r) / (2 * len(b))

def gradient(A, b, theta):
    r = A @ theta - b
    return A.T @ r / len(b)

A = np.array([[1.0, 2.0], [0.0, 1.0], [2.0, 0.0]])
b = np.array([0.0, 1.0, 1.0])
theta = np.array([1.0, -1.0])
print("gradient:", gradient(A, b, theta))
for buoc in range(4):
    print("bước", buoc, "loss", round(loss(A, b, theta), 4))
    theta = theta - 0.3 * gradient(A, b, theta)
#% checks
_A = np.array([[1., 2.], [0., 1.], [3., -1.], [2., 2.]])
_b = np.array([1., 0., 2., -1.])
_t = np.array([.5, -1.])
_g = _A.T @ (_A @ _t - _b) / 4

def check_hinh_dang():
    "Gradient có đúng số thành phần của theta"
    g = gradient(_A, _b, _t)
    assert g is not None and g is not ..., 'Hàm chưa trả về gradient. Hãy điền vào chỗ `...`.'
    assert np.shape(g) != (4,), 'Gradient đang có 4 thành phần, bằng số mẫu. Đó là phần dư. Bạn còn phải nhân với A chuyển vị để về lại 2 tham số.'
    assert np.shape(g) != (4, 2), 'Bạn đang giữ riêng đóng góp của từng mẫu, một bảng 4 × 2. Hãy cộng các mẫu lại.'
    assert np.shape(g) == (2,), f'theta có 2 thành phần nên gradient cũng phải có 2, hàm đang trả về shape {np.shape(g)}.'

def check_gia_tri():
    "Đúng hướng và đúng độ lớn"
    g = gradient(_A, _b, _t)
    assert not gan(g, -_g), 'Gradient đang ngược dấu. Phần dư là dự đoán trừ nhãn, không phải nhãn trừ dự đoán.'
    assert not gan(g, 4 * _g), 'Kết quả lớn gấp đúng 4 lần, mà ở đây có 4 mẫu. Loss lấy trung bình nên gradient cũng phải chia cho N.'
    assert not gan(g, 2 * _g), 'Kết quả lớn gấp đôi. Loss đã có sẵn hệ số 1/2 để triệt tiêu số 2 của đạo hàm bình phương, hoặc bạn đã chia cho D thay vì N.'
    assert not gan(g, _g / 2), 'Kết quả chỉ bằng một nửa. Số 2 dưới mẫu của loss đã bị số 2 của đạo hàm bình phương triệt tiêu rồi.'
    assert not gan(g, _A.T @ (_A @ _t) / 4), 'Bạn quên trừ nhãn b. Phần dư là dự đoán trừ nhãn.'
    assert gan(g, _g), f'Gradient phải là ({so(_g[0])}; {so(_g[1])}), hàm đang cho ({so(g[0])}; {so(g[1])}).'

def check_sai_phan():
    "Khớp với sai phân hai phía"
    rng = np.random.default_rng(0)
    A, b, t = rng.normal(size=(7, 3)), rng.normal(size=7), rng.normal(size=3)
    g, L = gradient(A, b, t), lambda x: ((A @ x - b) ** 2).sum() / 14
    for i in range(3):
        nhich = np.eye(3)[i] * 1e-5
        do = (L(t + nhich) - L(t - nhich)) / 2e-5
        assert gan(g[i], do, 1e-6), f'Nhích tham số thứ {i + 1} một chút, loss đổi với tốc độ {so(do)}, còn gradient của bạn nói {so(g[i])}. Kiểm tra lại với 7 mẫu và 3 tham số.'
#% note
# Phần dư sống trong không gian của mẫu, $A^\top$ đưa nó về không gian của tham số. Quên chia $N$ thì hướng vẫn đúng, chỉ có learning rate âm thầm lớn gấp $N$ lần.
#% wrong | Đó là phần dư
import numpy as np
def gradient(A, b, theta):
    return (A @ theta - b) / len(b)
#% wrong | gradient cũng phải chia cho N
import numpy as np
def gradient(A, b, theta):
    return A.T @ (A @ theta - b)
#% wrong | Gradient đang ngược dấu
import numpy as np
def gradient(A, b, theta):
    return A.T @ (b - A @ theta) / len(b)
#% wrong | Kết quả lớn gấp đôi
import numpy as np
def gradient(A, b, theta):
    return 2 * A.T @ (A @ theta - b) / len(b)

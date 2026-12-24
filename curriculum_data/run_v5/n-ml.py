#: N1.4 | 10 phút | Một bước học của hồi quy logistic
#
# Bốn lá thư, mỗi lá có hai đặc trưng: số chữ "trúng thưởng" và một cột toàn số 1 để học hệ số chặn. Nhãn 1 là thư rác.
#
# Dữ liệu và hàm sigmoid đã có. Bạn viết phần học: hàm `mot_buoc` nhận bộ trọng số `w` và trả về bộ trọng số sau **một** bước gradient descent, với gradient $\frac1N X^{\top}(p-y)$.
#% starter
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def mot_buoc(X, y, w, lr):
    # 1. Tính xác suất là thư rác của từng lá thư.
    # 2. Tính gradient: phần sai của từng mẫu nhân với đặc trưng, lấy trung bình trên các mẫu.
    # 3. Đi ngược hướng gradient một đoạn, độ dài do lr quyết định, rồi trả về w mới.
    return ...

X = np.array([[0., 1.], [1., 1.], [2., 1.], [3., 1.]])
y = np.array([0., 0., 1., 1.])

w = np.zeros(2)
print('sau 1 bước:', mot_buoc(X, y, w, 0.5))
for _ in range(500):
    w = mot_buoc(X, y, w, 0.5)
print('sau 500 bước:', w)
# Điền xong, bỏ dấu # ở dòng dưới để xem xác suất của từng lá thư.
# print(sigmoid(X @ w))
#% solution
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def mot_buoc(X, y, w, lr):
    p = sigmoid(X @ w)
    gradient = X.T @ (p - y) / len(y)
    return w - lr * gradient

X = np.array([[0., 1.], [1., 1.], [2., 1.], [3., 1.]])
y = np.array([0., 0., 1., 1.])

w = np.zeros(2)
print('sau 1 bước:', mot_buoc(X, y, w, 0.5))
for _ in range(500):
    w = mot_buoc(X, y, w, 0.5)
print('sau 500 bước:', w)
print(sigmoid(X @ w))
#% checks
import numpy as np

_X = np.array([[1., 0.], [0., 2.], [1., 1.]])
_y = np.array([1., 0., 1.])

def _di(w, lr):
    kq = mot_buoc(_X.copy(), _y.copy(), np.array(w, dtype=float), lr)
    p = 1 / (1 + np.exp(-_X @ np.array(w, dtype=float)))
    return kq, _X.T @ (p - _y) / 3

def check_chieu():
    "Đi đúng chiều"
    w, g = _di([0, 0], .6)
    assert w is not None and w is not ..., 'Hàm chưa trả về bộ trọng số mới. Hãy điền vào chỗ `...`.'
    assert np.shape(w) == (2,), f'Có 2 đặc trưng nên w phải gồm 2 số, hàm đang trả về mảng cỡ {np.shape(w)}. Phần sai đã được nhân với đặc trưng chưa?'
    assert not gan(w, g), 'Hàm đang trả về gradient. Còn một việc nữa: dùng nó để sửa w.'
    assert not gan(w, .6 * g) and not gan(w, 1.8 * g), 'w đang đi cùng chiều gradient, nên loss tăng lên. Xem lại dấu ở phần sai p − y, hoặc dấu ở bước cập nhật.'
    assert w[0] > 0 > w[1], f'Đặc trưng thứ nhất chỉ có ở thư rác nên trọng số của nó phải tăng, đặc trưng thứ hai phải giảm. Hàm đang cho {so(w[0])} và {so(w[1])}. Bạn đã đưa X @ w qua sigmoid chưa?'

def check_do_dai():
    "Bước đi dài vừa đúng"
    w, g = _di([0, 0], .6)
    assert not gan(w, -1.8 * g), 'Bước đi dài gấp 3 lần, đúng bằng số mẫu. Bạn đang lấy tổng, công thức cần trung bình trên N mẫu.'
    assert not gan(w, -g), 'Đổi lr mà bước đi không đổi. Độ dài bước phải nhân với lr.'
    assert not gan(w, -1.2 * g), 'Bước đi dài gấp đôi. Hệ số 2 là của MSE trong hồi quy tuyến tính, cross-entropy không có.'
    assert not gan(w, -.9 * g), 'Bạn đang chia cho số đặc trưng. Trung bình phải lấy trên số mẫu.'
    assert gan(w, -.6 * g), f'Từ w = 0 với lr = 0,6, w mới phải là 0,2 và -0,1. Hàm đang cho {so(w[0])} và {so(w[1])}.'

def check_tu_cho_khac():
    "Bắt đầu từ một w bất kỳ"
    w, g = _di([1, -2], .3)
    assert not gan(w, -.3 * g), 'Hàm chỉ trả về đoạn đường vừa đi. w mới bằng w cũ cộng với đoạn ấy.'
    assert gan(w, np.array([1, -2]) - .3 * g), 'Từ w = 0 thì đúng, nhưng từ w = (1; -2) thì lệch. Xác suất p có được tính từ chính w truyền vào không?'

def check_hoc():
    "Loss giảm sau nhiều bước"
    X, y, w = np.array([[0., 1.], [1., 1.], [2., 1.], [3., 1.]]), np.array([0., 0., 1., 1.]), np.zeros(2)
    for _ in range(500):
        w = mot_buoc(X, y, w, .5)
    p = 1 / (1 + np.exp(-X @ w))
    loss = -np.mean(np.where(y == 1, np.log(p), np.log(1 - p)))
    assert loss < .3, f'Sau 500 bước, loss vẫn là {so(loss)}, trong khi lúc xuất phát là 0,6931.'
#% note
# Ba dòng bạn vừa viết là mô hình, phần sai và bước sửa. Đổi sigmoid thành softmax, thay hai trọng số bằng hàng tỉ, và bạn có khung của một vòng huấn luyện LLM.
#% wrong | đi cùng chiều gradient
import numpy as np
def mot_buoc(X, y, w, lr):
    p = 1 / (1 + np.exp(-X @ w))
    return w - lr * X.T @ (y - p) / len(y)
#% wrong | đang lấy tổng
import numpy as np
def mot_buoc(X, y, w, lr):
    p = 1 / (1 + np.exp(-X @ w))
    return w - lr * X.T @ (p - y)
#% wrong | qua sigmoid chưa
import numpy as np
def mot_buoc(X, y, w, lr):
    return w - lr * X.T @ (X @ w - y) / len(y)
#% wrong | đang trả về gradient
import numpy as np
def mot_buoc(X, y, w, lr):
    p = 1 / (1 + np.exp(-X @ w))
    return X.T @ (p - y) / len(y)

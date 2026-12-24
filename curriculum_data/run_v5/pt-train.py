#: P2.4 | 15 phút | Dựng lại vòng huấn luyện bằng numpy
#
# Ở đây không có PyTorch, nên bạn tự làm một bản thu nhỏ: một tham số $w$, dự đoán $wx$, loss là trung bình của $(wx-y)^2$ trong batch.
#
# - `backward` tính đạo hàm của loss theo $w$ rồi *cộng thêm* vào `w.grad`, đúng như PyTorch.
# - `zero_grad` xóa gradient cũ, `step` sửa tham số theo `w.grad`.
# - `huan_luyen` gọi ba việc ấy cho từng batch, theo đúng thứ tự.
#% starter
import numpy as np

class ThamSo:
    def __init__(self, gia_tri):
        self.gia_tri = gia_tri
        self.grad = 0.0

def backward(w, x, y):
    # Đạo hàm của trung bình (w·x − y)² theo w, cộng thêm vào w.grad.
    ...

class SGD:
    def __init__(self, w, lr):
        self.w, self.lr = w, lr

    def zero_grad(self):
        # Đưa gradient về 0.
        ...

    def step(self):
        # Đi một bước ngược hướng gradient.
        ...

def huan_luyen(w, opt, cac_batch):
    for x, y in cac_batch:
        # Ba lời gọi, đúng thứ tự.
        ...

w = ThamSo(2.0)
opt = SGD(w, lr=0.01)
batch = (np.array([3.0]), np.array([5.0]))
for vong in range(4):
    huan_luyen(w, opt, [batch])
    print("sau bước", vong + 1, "w =", w.gia_tri, "grad =", w.grad)
#% solution
import numpy as np

class ThamSo:
    def __init__(self, gia_tri):
        self.gia_tri = gia_tri
        self.grad = 0.0

def backward(w, x, y):
    sai = w.gia_tri * x - y
    w.grad += np.mean(2 * sai * x)

class SGD:
    def __init__(self, w, lr):
        self.w, self.lr = w, lr

    def zero_grad(self):
        self.w.grad = 0.0

    def step(self):
        self.w.gia_tri -= self.lr * self.w.grad

def huan_luyen(w, opt, cac_batch):
    for x, y in cac_batch:
        opt.zero_grad()
        backward(w, x, y)
        opt.step()

w = ThamSo(2.0)
opt = SGD(w, lr=0.01)
batch = (np.array([3.0]), np.array([5.0]))
for vong in range(4):
    huan_luyen(w, opt, [batch])
    print("sau bước", vong + 1, "w =", round(w.gia_tri, 4), "grad =", round(w.grad, 4))
#% checks
def check_backward():
    "backward cộng thêm vào grad"
    w = ThamSo(2.)
    backward(w, np.array([3.]), np.array([5.]))
    assert isinstance(w.grad, (int, float, np.number)) or np.ndim(w.grad) == 0, 'w.grad phải là một con số. Hãy lấy trung bình trên các mẫu trong batch.'
    assert not gan(w.grad, 0), 'Gọi `backward` xong mà w.grad vẫn bằng 0. Hãy điền vào chỗ `...`, và nhớ ghi kết quả vào w.grad.'
    assert not gan(w.grad, 3), 'w.grad bằng 3. Bạn quên số 2 sinh ra khi lấy đạo hàm của bình phương.'
    assert not gan(w.grad, 2), 'w.grad bằng 2. Theo quy tắc chuỗi, bạn còn phải nhân với x = 3.'
    assert not gan(w.grad, -6), 'w.grad bị ngược dấu. Sai số là dự đoán trừ nhãn.'
    assert gan(w.grad, 6), f'Với w = 2, x = 3, y = 5 thì gradient phải là 6, w.grad đang là {so(w.grad)}.'
    backward(w, np.array([3.]), np.array([5.]))
    assert not gan(w.grad, 6), 'Gọi `backward` hai lần mà w.grad vẫn là 6. Bạn đang ghi đè, trong khi PyTorch cộng thêm vào số cũ.'
    assert gan(w.grad, 12), f'Gọi `backward` hai lần thì w.grad phải là 12, hiện là {so(w.grad)}.'
    w = ThamSo(1.)
    backward(w, np.array([1., 2.]), np.array([0., 0.]))
    assert not gan(w.grad, 10), 'Với batch 2 mẫu, w.grad lớn gấp đôi. Loss lấy trung bình nên gradient cũng lấy trung bình, bạn đang cộng.'
    assert gan(w.grad, 5), f'Với batch 2 mẫu, w.grad phải là 5, hiện là {so(w.grad)}.'

def check_optimizer():
    "zero_grad và step"
    w = ThamSo(2.)
    w.grad, opt = 6., SGD(w, .01)
    opt.step()
    assert not gan(w.gia_tri, 2), 'Gọi `step` xong mà w vẫn bằng 2. Hãy sửa vào w.gia_tri.'
    assert not gan(w.gia_tri, 2.06), 'w tăng lên 2,06, tức là đi lên dốc. Phải đi ngược hướng gradient.'
    assert not gan(w.gia_tri, -4), 'w nhảy tới −4. Bạn quên nhân gradient với learning rate.'
    assert gan(w.gia_tri, 1.94), f'Với grad = 6 và learning rate 0,01, w phải thành 1,94, hiện là {so(w.gia_tri)}.'
    w.grad = 6.
    opt.zero_grad()
    assert w.grad is not None and gan(w.grad, 0), f'Sau `zero_grad`, w.grad phải bằng 0, hiện là {w.grad}.'

def _chay(thu_tu, cac_batch, lr=.02):
    v, g = 2., 0.
    for x, y in cac_batch:
        for viec in thu_tu:
            if viec == 'xoa':
                g = 0.
            elif viec == 'tinh':
                g += np.mean(2 * (v * x - y) * x)
            else:
                v -= lr * g
    return v

def check_thu_tu():
    "Xóa, tính, rồi mới bước"
    cac_batch = [(np.array([3., 1.]), np.array([5., 2.])), (np.array([2., 2.]), np.array([3., 4.])), (np.array([1., 3.]), np.array([1., 4.]))]
    w = ThamSo(2.)
    huan_luyen(w, SGD(w, .02), cac_batch)
    v = w.gia_tri
    assert not gan(v, 2), 'Qua ba batch mà w vẫn bằng 2. Hoặc vòng lặp còn trống, hoặc bạn xóa gradient ngay trước khi `step` kịp dùng nó.'
    assert not gan(v, _chay(['tinh', 'buoc'], cac_batch)), 'Từ batch thứ hai, gradient cũ lẫn vào gradient mới. Bạn quên gọi `zero_grad`.'
    assert not gan(v, _chay(['buoc', 'xoa', 'tinh'], cac_batch)), 'Mỗi bước đang dùng gradient của batch trước đó. Bạn gọi `step` trước `backward`.'
    assert not gan(v, _chay(['buoc', 'tinh'], cac_batch)), 'Bạn gọi `step` trước `backward`, và cũng chưa xóa gradient cũ.'
    dung = _chay(['xoa', 'tinh', 'buoc'], cac_batch)
    assert gan(v, dung), f'Sau ba batch w phải là {so(dung)}, hiện là {so(v)}. Mỗi batch cần xóa, tính, rồi bước, mỗi việc một lần.'
#% note
# Bước đầu cho $w=1{,}94$, đúng như phép tính tay ở P2.5. Đổi sang mô hình hàng tỉ tham số, vòng lặp vẫn là chừng ấy việc theo đúng thứ tự ấy.
#% wrong | Bạn đang ghi đè
import numpy as np
class ThamSo:
    def __init__(self, gia_tri):
        self.gia_tri, self.grad = gia_tri, 0.0
def backward(w, x, y):
    w.grad = np.mean(2 * (w.gia_tri * x - y) * x)
class SGD:
    def __init__(self, w, lr):
        self.w, self.lr = w, lr
    def zero_grad(self):
        self.w.grad = 0.0
    def step(self):
        self.w.gia_tri -= self.lr * self.w.grad
def huan_luyen(w, opt, cac_batch):
    for x, y in cac_batch:
        opt.zero_grad(); backward(w, x, y); opt.step()
#% wrong | Bạn quên gọi `zero_grad`
import numpy as np
class ThamSo:
    def __init__(self, gia_tri):
        self.gia_tri, self.grad = gia_tri, 0.0
def backward(w, x, y):
    w.grad += np.mean(2 * (w.gia_tri * x - y) * x)
class SGD:
    def __init__(self, w, lr):
        self.w, self.lr = w, lr
    def zero_grad(self):
        self.w.grad = 0.0
    def step(self):
        self.w.gia_tri -= self.lr * self.w.grad
def huan_luyen(w, opt, cac_batch):
    for x, y in cac_batch:
        backward(w, x, y); opt.step()
#% wrong | bạn xóa gradient ngay trước khi
import numpy as np
class ThamSo:
    def __init__(self, gia_tri):
        self.gia_tri, self.grad = gia_tri, 0.0
def backward(w, x, y):
    w.grad += np.mean(2 * (w.gia_tri * x - y) * x)
class SGD:
    def __init__(self, w, lr):
        self.w, self.lr = w, lr
    def zero_grad(self):
        self.w.grad = 0.0
    def step(self):
        self.w.gia_tri -= self.lr * self.w.grad
def huan_luyen(w, opt, cac_batch):
    for x, y in cac_batch:
        backward(w, x, y); opt.zero_grad(); opt.step()
#% wrong | đi lên dốc
import numpy as np
class ThamSo:
    def __init__(self, gia_tri):
        self.gia_tri, self.grad = gia_tri, 0.0
def backward(w, x, y):
    w.grad += np.mean(2 * (w.gia_tri * x - y) * x)
class SGD:
    def __init__(self, w, lr):
        self.w, self.lr = w, lr
    def zero_grad(self):
        self.w.grad = 0.0
    def step(self):
        self.w.gia_tri += self.lr * self.w.grad
def huan_luyen(w, opt, cac_batch):
    for x, y in cac_batch:
        opt.zero_grad(); backward(w, x, y); opt.step()

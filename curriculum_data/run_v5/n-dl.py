#: N2.5 | 10 phút | Gộp cả một chồng lớp tuyến tính thành một
#
# Một bạn khoe mạng có nhiều lớp tuyến tính nhưng quên đặt hàm kích hoạt ở giữa. Hãy cho bạn ấy thấy cả chồng lớp chỉ bằng một lớp: viết hàm `gop` nhận danh sách các cặp $(W,b)$, xếp từ lớp đầu tới lớp cuối, rồi trả về một cặp $(W,b)$ duy nhất cho cùng đầu ra với mọi $x$.
#
# Mỗi lớp tính $Wx+b$ với $x$ là vector cột. Mục này đã gộp hai lớp bằng tay, việc của bạn là lặp lại phép ấy cho bao nhiêu lớp cũng được.
#% starter
import numpy as np

def chay(cac_lop, x, relu=False):
    for i, (W, b) in enumerate(cac_lop):
        x = W @ x + b
        if relu and i < len(cac_lop) - 1:
            x = np.maximum(0, x)
    return x

def gop(cac_lop):
    W, b = cac_lop[0]
    for W_sau, b_sau in cac_lop[1:]:
        # W và b đang là kết quả gộp của các lớp đã đi qua.
        # 1. Ma trận mới: x đi qua W trước, rồi mới tới W_sau.
        # 2. Bias mới: b cũng phải đi qua lớp sau, rồi mới cộng b_sau.
        W, b = ..., ...
    return W, b

cac_lop = [
    (np.array([[1., 2.], [0., -1.]]), np.array([1., 0.])),
    (np.array([[1., 1.], [3., 0.]]), np.array([0., 2.])),
]
x = np.array([1., 2.])
print('chạy cả chồng:   ', chay(cac_lop, x))
print('một lớp đã gộp:  ', gop(cac_lop))
print('chồng lớp có ReLU:', chay(cac_lop, x, relu=True))
#% solution
import numpy as np

def chay(cac_lop, x, relu=False):
    for i, (W, b) in enumerate(cac_lop):
        x = W @ x + b
        if relu and i < len(cac_lop) - 1:
            x = np.maximum(0, x)
    return x

def gop(cac_lop):
    W, b = cac_lop[0]
    for W_sau, b_sau in cac_lop[1:]:
        W, b = W_sau @ W, W_sau @ b + b_sau
    return W, b

cac_lop = [
    (np.array([[1., 2.], [0., -1.]]), np.array([1., 0.])),
    (np.array([[1., 1.], [3., 0.]]), np.array([0., 2.])),
]
x = np.array([1., 2.])
W, b = gop(cac_lop)
print('chạy cả chồng:   ', chay(cac_lop, x))
print('một lớp đã gộp:  ', W @ x + b)
print('chồng lớp có ReLU:', chay(cac_lop, x, relu=True))
#% checks
import numpy as np

_W1, _b1 = np.array([[1., 2.], [0., -1.]]), np.array([1., -2.])
_W2, _b2 = np.array([[1., 1.], [3., 0.]]), np.array([5., 2.])

def _goi(cac_lop):
    kq = gop([(W.copy(), b.copy()) for W, b in cac_lop])
    assert isinstance(kq, (tuple, list)) and len(kq) == 2, 'Hàm phải trả về hai thứ: ma trận W và bias b.'
    assert all(p is not None and p is not ... for p in kq), 'Vẫn còn chỗ `...` chưa điền trong vòng lặp.'
    return kq

def check_ma_tran():
    "Gộp hai ma trận"
    W, b = _goi([(_W1, _b1), (_W2, _b2)])
    assert not gan(W, _W1 @ _W2), 'Hai ma trận bị nhân ngược thứ tự. x gặp lớp đầu trước, nên ma trận của lớp đầu phải đứng sát x.'
    assert not gan(W, _W1 * _W2), 'Bạn đang nhân từng ô với nhau. Ở đây cần phép nhân ma trận.'
    assert not gan(W, _W1 + _W2), 'Bạn đang cộng hai ma trận. Hai lớp nối tiếp nhau thì nhân.'
    assert gan(W, _W2 @ _W1), 'Ma trận gộp chưa đúng. Thử bỏ hết bias rồi tính W2(W1x) bằng tay với một x đơn giản.'

def check_bias():
    "Bias cũng đi qua lớp sau"
    W, b = _goi([(_W1, _b1), (_W2, _b2)])
    assert not gan(b, _b1 + _b2), 'Bạn đang cộng thẳng hai bias. Bias của lớp đầu là một phần đầu vào của lớp sau, nên lớp sau cũng nhân nó.'
    assert not gan(b, _W2 @ _b1), 'Bias của lớp sau bị bỏ quên.'
    assert not gan(b, _b2), 'Chỉ còn bias của lớp sau. Bias của lớp đầu đi đâu mất rồi?'
    assert not gan(b, _W2 @ _W1 @ _b1 + _b2), 'Bias của lớp đầu đang bị nhân với cả ma trận đã gộp. Nó được cộng vào sau W1, nên chỉ còn phải đi qua lớp sau.'
    assert gan(b, _W2 @ _b1 + _b2), f'Bias gộp phải là 4 và 5, hàm đang cho {so(b[0])} và {so(b[1])}.'

def check_nhieu_lop():
    "Bốn lớp với kích thước khác nhau"
    r = np.random.default_rng(0)
    co = [3, 5, 4, 5, 2]
    cac_lop = [(r.normal(size=(ra, vao)), r.normal(size=ra)) for vao, ra in zip(co, co[1:])]
    W, b = _goi(cac_lop)
    assert np.shape(W) == (2, 3), f'Chồng lớp nhận 3 số và trả ra 2 số, nên W phải có cỡ (2, 3). Hàm đang cho {np.shape(W)}.'
    x = r.normal(size=3)
    dung = x
    for W_i, b_i in cac_lop:
        dung = W_i @ dung + b_i
    assert gan(W @ x + b, dung, 1e-8), 'Hai lớp thì đúng nhưng bốn lớp thì lệch. Mỗi vòng lặp phải nối tiếp kết quả của vòng trước.'
#% note
# Bốn lớp với hàng chục trọng số gộp lại còn đúng 8 con số. Dòng có ReLU cho kết quả khác: với $x$ này một nơ-ron bị tắt, với $x$ khác có thể nơ-ron khác tắt, nên không có một cặp $(W,b)$ nào dùng chung cho mọi $x$.
#% wrong | nhân ngược thứ tự
import numpy as np
def gop(cac_lop):
    W, b = cac_lop[0]
    for W_sau, b_sau in cac_lop[1:]:
        W, b = W @ W_sau, W_sau @ b + b_sau
    return W, b
#% wrong | cộng thẳng hai bias
import numpy as np
def gop(cac_lop):
    W, b = cac_lop[0]
    for W_sau, b_sau in cac_lop[1:]:
        W, b = W_sau @ W, b + b_sau
    return W, b
#% wrong | nhân với cả ma trận đã gộp
import numpy as np
def gop(cac_lop):
    W, b = cac_lop[0]
    for W_sau, b_sau in cac_lop[1:]:
        W = W_sau @ W
        b = W @ b + b_sau
    return W, b

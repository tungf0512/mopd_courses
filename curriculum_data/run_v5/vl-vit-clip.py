#: VL1.5 | 12 phút | Tự viết loss CLIP hai chiều
#
# Bạn có bảng cosine `S`: hàng là ảnh, cột là câu chữ, đường chéo là các cặp đúng. Hãy viết ba hàm:
#
# - `so_token(R, P)`: số token của ảnh vuông cạnh `R` khi cắt ô cạnh `P`.
# - `loss_theo_hang(S, tau)`: chia bảng cho nhiệt độ, lấy softmax trên từng hàng, rồi trung bình của $-\ln$ xác suất ở câu đúng. Đây là chiều ảnh chọn chữ.
# - `loss_clip(S, tau)`: trung bình của hai chiều. Chiều chữ chọn ảnh dùng lại được hàm trên, nếu bạn biết đưa cho nó bảng nào.
#
# Hàm `softmax` đã có sẵn.
#% starter
import numpy as np

def softmax(z):
    z = np.asarray(z, float)
    e = np.exp(z - z.max())
    return e / e.sum()

def so_token(R, P):
    # Đếm số ô trên một cạnh, rồi đếm cả ảnh.
    ...

def loss_theo_hang(S, tau):
    S = np.asarray(S, float)
    tong = 0.0
    for i in range(len(S)):
        # Softmax của hàng i (nhớ nhiệt độ), rồi cộng -ln của xác suất ở câu đúng.
        ...
    return tong / len(S)

def loss_clip(S, tau):
    # Trung bình của chiều ảnh chọn chữ và chiều chữ chọn ảnh.
    ...

S = [[0.9, 0.3, 0.1],
     [0.2, 0.8, 0.6],
     [0.1, 0.5, 0.7]]
print('token của ảnh 224, ô 16:', so_token(224, 16))
print('ảnh chọn chữ:', loss_theo_hang(S, 0.2))
print('loss CLIP   :', loss_clip(S, 0.2))
#% solution
import numpy as np

def softmax(z):
    z = np.asarray(z, float)
    e = np.exp(z - z.max())
    return e / e.sum()

def so_token(R, P):
    mot_canh = R // P
    return mot_canh * mot_canh

def loss_theo_hang(S, tau):
    S = np.asarray(S, float)
    tong = 0.0
    for i in range(len(S)):
        p = softmax(S[i] / tau)
        tong += -np.log(p[i])
    return tong / len(S)

def loss_clip(S, tau):
    S = np.asarray(S, float)
    return (loss_theo_hang(S, tau) + loss_theo_hang(S.T, tau)) / 2

S = [[0.9, 0.3, 0.1],
     [0.2, 0.8, 0.6],
     [0.1, 0.5, 0.7]]
print('token của ảnh 224, ô 16:', so_token(224, 16))
print('ảnh chọn chữ:', loss_theo_hang(S, 0.2))
print('loss CLIP   :', loss_clip(S, 0.2))
#% checks
def check_token():
    "Đếm token ảnh"
    n = so_token(336, 14)
    assert n is not None and n is not ..., 'so_token chưa trả về gì. Bạn đã thay chỗ `...` và viết return chưa?'
    assert not gan(n, 24), 'Hàm đang trả về 24, đó mới là số ô trên một cạnh. Ảnh có bao nhiêu hàng ô như thế?'
    assert not gan(n, 336 * 336), 'Hàm đang đếm pixel. Mỗi token gom cả một ô 14 × 14 pixel.'
    assert gan(n, 576), f'Ảnh cạnh 336, ô 14 phải cho 576 token, hàm đang cho {so(n)}.'
    assert gan(so_token(448, 32), 196), f'Ảnh cạnh 448, ô 32 phải cho 196 token, hàm đang cho {so(so_token(448, 32))}.'

def check_hang():
    "Ảnh chọn chữ"
    S = [[1.0, 0.8], [0.1, 0.7]]
    v = loss_theo_hang(S, 0.5)
    assert v is not None and v is not ..., 'loss_theo_hang chưa trả về gì.'
    assert not gan(v, 0), 'loss_theo_hang đang bằng 0. Trong vòng lặp, bạn đã cộng gì vào `tong` chưa?'
    assert not gan(v, 0.517813, 1e-5), 'Con số này là khi chưa dùng nhiệt độ. Hãy chia cả hàng cho tau trước khi lấy softmax.'
    assert not gan(v, 0.599376, 1e-5), 'Bạn đang nhân với tau. Nhiệt độ nhỏ phải làm khoảng cách to ra, nên phải chia.'
    assert not gan(v, -0.388149, 1e-5), 'Loss đang âm. Log của một xác suất luôn không dương, nên cần thêm dấu trừ.'
    assert not gan(v, 0.475558, 1e-5), 'Bạn đang lấy softmax theo cột. Ảnh chọn chữ thì các câu trong cùng một hàng tranh nhau.'
    assert gan(v, 0.388149, 1e-5), f'Với bảng thử và tau = 0,5, loss theo hàng phải khoảng 0,388149, hàm đang cho {so(v, 6)}.'

def check_clip():
    "Loss hai chiều"
    S = [[1.0, 0.8], [0.1, 0.7]]
    v = loss_clip(S, 0.2)
    assert v is not None and v is not ..., 'loss_clip chưa trả về gì.'
    assert not gan(v, 0.180925, 1e-5), 'Bạn mới có chiều ảnh chọn chữ. Ở bảng thử này, câu thứ hai chọn nhầm ảnh mà loss của bạn không thấy.'
    assert not gan(v, 0.492562, 1e-5), 'Bạn mới có chiều chữ chọn ảnh. Hãy lấy trung bình với chiều còn lại.'
    assert not gan(v, 0.673487, 1e-5), 'Bạn đã cộng hai chiều mà chưa chia đôi.'
    assert gan(v, 0.336743, 1e-5), f'Với bảng thử và tau = 0,2, loss CLIP phải khoảng 0,336743, hàm đang cho {so(v, 6)}. Với chiều thứ hai, bạn đã đổi hàng thành cột chưa?'
#% note
# Trong bảng thử, cả hai ảnh đều chọn đúng câu, nên chiều thứ nhất chỉ phạt $0{,}181$. Chiều thứ hai phạt $0{,}493$ vì câu thứ hai chọn nhầm ảnh. Toàn bộ phần "hai chiều" của CLIP nằm trong một phép đổi hàng thành cột.
#% wrong | trên một cạnh
import numpy as np
def so_token(R, P):
    return R // P
def loss_theo_hang(S, tau):
    return 0.0
def loss_clip(S, tau):
    return 0.0
#% wrong | chưa dùng nhiệt độ
import numpy as np
def so_token(R, P):
    return (R // P) ** 2
def loss_theo_hang(S, tau):
    S = np.asarray(S, float)
    return float(np.mean([-S[i][i] + np.log(np.exp(S[i]).sum()) for i in range(len(S))]))
def loss_clip(S, tau):
    return loss_theo_hang(S, tau)
#% wrong | theo cột
import numpy as np
def so_token(R, P):
    return (R // P) ** 2
def loss_theo_hang(S, tau):
    z = np.asarray(S, float).T / tau
    return float(np.mean([-z[i][i] + np.log(np.exp(z[i]).sum()) for i in range(len(z))]))
def loss_clip(S, tau):
    return loss_theo_hang(S, tau)
#% wrong | chiều ảnh chọn chữ
import numpy as np
def so_token(R, P):
    return (R // P) ** 2
def loss_theo_hang(S, tau):
    z = np.asarray(S, float) / tau
    return float(np.mean([-z[i][i] + np.log(np.exp(z[i]).sum()) for i in range(len(z))]))
def loss_clip(S, tau):
    return loss_theo_hang(S, tau)

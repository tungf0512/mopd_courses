#: B3.2 | 12 phút | Đo bias và variance bằng cách huấn luyện lại
#
# Phân rã sai số nói về những mô hình *có thể* học được nếu dữ liệu khác đi. Ta làm đúng điều ấy: giữ 12 điểm $x$ cố định, mỗi lần bốc nhiễu mới cho nhãn, khớp lại đa thức, rồi hỏi mô hình tại cùng một điểm $x_0$.
#
# Hàm `du_doan_mot_lan(bac, x0, rng)` đã làm sẵn một lần như vậy. Bạn viết `bias_va_variance(bac, x0)`, trả về hai số:
#
# - `bias2`: bình phương khoảng cách từ trung bình các dự đoán tới giá trị thật $f(x_0)=\sin(3x_0)$.
# - `variance`: các dự đoán tản ra bao nhiêu quanh trung bình của chính chúng.
#% starter
import numpy as np

X = np.linspace(-1, 1, 12)

def f(x):
    return np.sin(3 * x)

def du_doan_mot_lan(bac, x0, rng):
    "Bốc nhiễu mới cho 12 nhãn, khớp đa thức bậc `bac`, trả về dự đoán tại x0."
    y = f(X) + rng.normal(0, 0.3, len(X))
    return np.polyval(np.polyfit(X, y, bac), x0)

def bias_va_variance(bac, x0, so_lan=300, seed=0):
    rng = np.random.default_rng(seed)
    # 1. Huấn luyện lại so_lan lần, gom các dự đoán tại x0.
    # 2. bias2: trung bình các dự đoán so với f(x0), rồi bình phương.
    # 3. variance: độ tản của các dự đoán quanh trung bình của chính chúng.
    bias2, variance = ..., ...
    return bias2, variance

for bac in (1, 3, 9):
    print("bậc", bac, "->", bias_va_variance(bac, 0.5))
#% solution
import numpy as np

X = np.linspace(-1, 1, 12)

def f(x):
    return np.sin(3 * x)

def du_doan_mot_lan(bac, x0, rng):
    "Bốc nhiễu mới cho 12 nhãn, khớp đa thức bậc `bac`, trả về dự đoán tại x0."
    y = f(X) + rng.normal(0, 0.3, len(X))
    return np.polyval(np.polyfit(X, y, bac), x0)

def bias_va_variance(bac, x0, so_lan=300, seed=0):
    rng = np.random.default_rng(seed)
    du_doan = np.array([du_doan_mot_lan(bac, x0, rng) for _ in range(so_lan)])
    trung_binh = du_doan.mean()
    bias2 = (trung_binh - f(x0)) ** 2
    variance = np.mean((du_doan - trung_binh) ** 2)
    return bias2, variance

for bac in (1, 3, 9):
    print("bậc", bac, "->", bias_va_variance(bac, 0.5))
#% checks
def check_bias():
    "Bias của đường thẳng"
    kq = bias_va_variance(1, 0.3)
    assert kq is not None and all(v is not ... and v is not None for v in kq), 'Hàm chưa tính `bias2` và `variance`. Hãy điền vào chỗ `...`.'
    b2, v = kq
    assert b2 >= 0, f'bias2 đang âm ({so(b2)}). Khoảng cách phải được bình phương.'
    assert 0.2 < b2 < 0.4, f'Đường thẳng không uốn theo được sin(3x), nên tại x0 = 0,3 bias2 phải khoảng 0,29. Hàm cho {so(b2)}.'

def check_variance():
    "Variance của đường thẳng"
    b2, v = bias_va_variance(1, 0.3)
    assert v > 0, 'Variance bằng 0: có vẻ bạn chỉ huấn luyện một lần. Cần nhiều lần, mỗi lần một bộ nhiễu mới.'
    assert v < 0.05, f'Variance đang là {so(v)}, gần bằng bias2 cộng variance. Bạn đã đo độ tản quanh f(x0); phải đo quanh trung bình của các dự đoán.'
    assert 0.004 < v < 0.02, f'Variance của đường thẳng tại x0 = 0,3 phải khoảng 0,009, hàm cho {so(v)}.'

def check_danh_doi():
    "Bậc cao: bias nhỏ, variance lớn"
    b1, v1 = bias_va_variance(1, 0.3)
    b9, v9 = bias_va_variance(9, 0.3)
    assert b9 < b1 / 10, f'Bậc 9 đủ linh hoạt để uốn theo sin(3x), nên bias2 phải nhỏ hơn nhiều so với đường thẳng: {so(b9)} với {so(b1)}.'
    assert v9 > 3 * v1, f'Bậc 9 bám theo nhiễu của từng bộ dữ liệu, nên variance phải lớn hơn hẳn đường thẳng: {so(v9)} với {so(v1)}.'
#% note
# Tại $x_0=0{,}3$, đường thẳng có bias bình phương khoảng $0{,}29$ mà variance chỉ $0{,}009$; bậc 9 thì gần như hết bias nhưng variance gấp khoảng sáu lần. Bậc 3 nằm giữa, nên tổng sai số của nó nhỏ nhất.
#% wrong | phải được bình phương
import numpy as np
X = np.linspace(-1, 1, 12)
def f(x): return np.sin(3 * x)
def du_doan_mot_lan(bac, x0, rng):
    y = f(X) + rng.normal(0, 0.3, len(X))
    return np.polyval(np.polyfit(X, y, bac), x0)
def bias_va_variance(bac, x0, so_lan=300, seed=0):
    rng = np.random.default_rng(seed)
    d = np.array([du_doan_mot_lan(bac, x0, rng) for _ in range(so_lan)])
    return d.mean() - f(x0), d.var()
#% wrong | đo độ tản quanh f(x0)
import numpy as np
X = np.linspace(-1, 1, 12)
def f(x): return np.sin(3 * x)
def du_doan_mot_lan(bac, x0, rng):
    y = f(X) + rng.normal(0, 0.3, len(X))
    return np.polyval(np.polyfit(X, y, bac), x0)
def bias_va_variance(bac, x0, so_lan=300, seed=0):
    rng = np.random.default_rng(seed)
    d = np.array([du_doan_mot_lan(bac, x0, rng) for _ in range(so_lan)])
    return (d.mean() - f(x0)) ** 2, np.mean((d - f(x0)) ** 2)
#% wrong | chỉ huấn luyện một lần
import numpy as np
X = np.linspace(-1, 1, 12)
def f(x): return np.sin(3 * x)
def du_doan_mot_lan(bac, x0, rng):
    y = f(X) + rng.normal(0, 0.3, len(X))
    return np.polyval(np.polyfit(X, y, bac), x0)
def bias_va_variance(bac, x0, so_lan=300, seed=0):
    rng = np.random.default_rng(seed)
    d = du_doan_mot_lan(bac, x0, rng)
    return (d - f(x0)) ** 2, 0.0

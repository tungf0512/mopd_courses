#: RM1.6 | 15 phút | Một reward model học nhầm độ dài
#
# Mỗi cặp được mô tả bằng hiệu đặc trưng $h_W-h_L$ gồm hai số: chênh chất lượng và chênh độ dài. Điểm là $r=w^\top h$, nên hiệu điểm của cặp là $d=w^\top(h_W-h_L)$, và loss là $\operatorname{softplus}(-d)$.
#
# Viết hai hàm:
#
# - `ti_le_dung(w, chenh)`: tỉ lệ cặp có $d>0$, tức mô hình xếp câu được chọn lên trên.
# - `huan_luyen(chenh, so_buoc, lr)`: bắt đầu từ $w=0$, lặp gradient descent trên loss **trung bình** của các cặp. Gradient của một cặp theo $w$ là $-\sigma(-d)(h_W-h_L)$.
#
# Dữ liệu huấn luyện có câu tốt hơn luôn dài hơn đúng bằng chừng ấy. Rồi ta thử trên những cặp phá mối liên hệ: câu ngắn mà tốt đấu với câu dài mà kém.
#% starter
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def ti_le_dung(w, chenh):
    chenh = np.asarray(chenh, dtype=float)
    # Tính d cho từng cặp, rồi lấy tỉ lệ cặp có d > 0.
    return ...

def huan_luyen(chenh, so_buoc=300, lr=0.5):
    chenh = np.asarray(chenh, dtype=float)
    w = np.zeros(chenh.shape[1])
    for _ in range(so_buoc):
        # 1. Tính d của từng cặp.
        # 2. Tính gradient trung bình của loss theo w.
        # 3. Bước ngược chiều gradient.
        ...
    return w

rng = np.random.default_rng(0)
q = rng.uniform(0.5, 1.5, size=200)
train = np.column_stack([q, q])                  # tốt hơn bao nhiêu, dài hơn bấy nhiêu
giu_rieng = np.column_stack([q[:50], q[:50]])
pha_vo = np.column_stack([np.ones(50), -3 * np.ones(50)])   # tốt hơn 1, ngắn hơn 3

w = huan_luyen(train)
print('w =', w)
print('Đúng trên tập giữ riêng:', ti_le_dung(w, giu_rieng))
print('Đúng trên cặp phá vỡ:   ', ti_le_dung(w, pha_vo))
#% solution
import numpy as np

def sigmoid(z):
    return 1 / (1 + np.exp(-z))

def ti_le_dung(w, chenh):
    chenh = np.asarray(chenh, dtype=float)
    d = chenh @ w
    return float(np.mean(d > 0))

def huan_luyen(chenh, so_buoc=300, lr=0.5):
    chenh = np.asarray(chenh, dtype=float)
    w = np.zeros(chenh.shape[1])
    for _ in range(so_buoc):
        d = chenh @ w
        grad = np.mean(-sigmoid(-d)[:, None] * chenh, axis=0)
        w = w - lr * grad
    return w

rng = np.random.default_rng(0)
q = rng.uniform(0.5, 1.5, size=200)
train = np.column_stack([q, q])                  # tốt hơn bao nhiêu, dài hơn bấy nhiêu
giu_rieng = np.column_stack([q[:50], q[:50]])
pha_vo = np.column_stack([np.ones(50), -3 * np.ones(50)])   # tốt hơn 1, ngắn hơn 3

w = huan_luyen(train)
print('w =', w)
print('Đúng trên tập giữ riêng:', ti_le_dung(w, giu_rieng))
print('Đúng trên cặp phá vỡ:   ', ti_le_dung(w, pha_vo))
#% checks
def _mau(chenh, so_buoc, lr):
    chenh = np.asarray(chenh, dtype=float)
    w = np.zeros(chenh.shape[1])
    for _ in range(so_buoc):
        d = chenh @ w
        w = w - lr * np.mean(-sigmoid(-d)[:, None] * chenh, axis=0)
    return w

def check_ti_le():
    "Đếm tỉ lệ cặp xếp đúng"
    t = ti_le_dung(np.array([1.0, 0.0]), [[1, 1], [-1, 2], [0, 5], [2, -1]])
    assert t is not None and t is not ..., 'Hàm `ti_le_dung` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(t, 2), 'Hàm đang trả về số cặp đúng (2). Đề hỏi tỉ lệ: chia cho số cặp.'
    assert not gan(t, 0.75), 'Cặp có d = 0 đang được tính là đúng. Hai điểm bằng nhau thì mô hình chưa xếp câu được chọn lên trên; dùng d > 0.'
    assert gan(t, 0.5), f'Với w = [1; 0], hai trong bốn cặp có d > 0 nên tỉ lệ là 0,5, hàm đang cho {so(t)}.'

def check_mot_buoc():
    "Một bước gradient descent"
    w = huan_luyen([[2.0, 0.0], [1.0, 1.0]], so_buoc=1, lr=1.0)
    assert w is not None and w is not ..., 'Hàm `huan_luyen` chưa trả về w.'
    w = np.asarray(w, dtype=float)
    assert not gan(w, [0, 0]), 'Sau một bước, w vẫn bằng 0. Bạn đã cập nhật w trong vòng lặp chưa?'
    assert not gan(w, [-0.75, -0.25]), 'w đang đi xuống. Gradient của loss là −σ(−d)(h_W − h_L); bước ngược chiều gradient phải làm w tăng. Bạn đã mất một dấu trừ.'
    assert not gan(w, [1.5, 0.5]), 'w = [1,5; 0,5] là bước theo tổng gradient. Đề hỏi loss trung bình: chia cho số cặp.'
    assert gan(w, [0.75, 0.25]), f'Từ w = 0, một bước với lr = 1 phải ra [0,75; 0,25], hàm đang cho [{so(w[0])}; {so(w[1])}].'

def check_nhieu_buoc():
    "Huấn luyện đủ số bước"
    r = np.random.default_rng(3)
    x = r.normal(size=(40, 2)) + np.array([1.0, 0.2])
    w = np.asarray(huan_luyen(x, so_buoc=50, lr=0.3), dtype=float)
    dung = _mau(x, 50, 0.3)
    assert gan(w, dung, 1e-6), f'Sau 50 bước với lr = 0,3, w phải là [{so(round(dung[0], 4))}; {so(round(dung[1], 4))}], hàm đang cho [{so(round(w[0], 4))}; {so(round(w[1], 4))}]. Kiểm lại công thức σ(−d).'
#% note
# Hai trọng số ra bằng nhau: dữ liệu chỉ thấy tổng $w_1+w_2$, nên gradient đẩy hai số y như nhau. Tập giữ riêng đúng 100%, cặp phá vỡ đúng 0%. Chỉ cần thêm vài cặp phá vỡ vào tập huấn luyện là hai trọng số tách ra.
#% wrong | mất một dấu trừ
import numpy as np
def sigmoid(z):
    return 1 / (1 + np.exp(-z))
def ti_le_dung(w, chenh):
    return float(np.mean(np.asarray(chenh, dtype=float) @ w > 0))
def huan_luyen(chenh, so_buoc=300, lr=0.5):
    chenh = np.asarray(chenh, dtype=float)
    w = np.zeros(chenh.shape[1])
    for _ in range(so_buoc):
        d = chenh @ w
        w = w + lr * np.mean(-sigmoid(-d)[:, None] * chenh, axis=0)
    return w
#% wrong | chia cho số cặp
import numpy as np
def sigmoid(z):
    return 1 / (1 + np.exp(-z))
def ti_le_dung(w, chenh):
    return float(np.sum(np.asarray(chenh, dtype=float) @ w > 0))
def huan_luyen(chenh, so_buoc=300, lr=0.5):
    return None
#% wrong | dùng d > 0
import numpy as np
def sigmoid(z):
    return 1 / (1 + np.exp(-z))
def ti_le_dung(w, chenh):
    return float(np.mean(np.asarray(chenh, dtype=float) @ w >= 0))
def huan_luyen(chenh, so_buoc=300, lr=0.5):
    return None
#% wrong | Kiểm lại công thức σ(−d)
import numpy as np
def sigmoid(z):
    return 1 / (1 + np.exp(-z))
def ti_le_dung(w, chenh):
    return float(np.mean(np.asarray(chenh, dtype=float) @ w > 0))
def huan_luyen(chenh, so_buoc=300, lr=0.5):
    chenh = np.asarray(chenh, dtype=float)
    w = np.zeros(chenh.shape[1])
    for _ in range(so_buoc):
        d = chenh @ w
        w = w + lr * np.mean(sigmoid(d)[:, None] * chenh, axis=0)
    return w

#: IN2.7 | 12 phút | Mã hóa thưa, dựng lại, rồi chấm từ điển
#
# Từ điển `D` có mỗi hàng là một hướng dài 1. Để mã hóa một activation $x$, ta chấm điểm $x$ với từng hướng, bỏ phần âm, rồi chỉ giữ $k$ điểm lớn nhất. Đây là TopK với cách đọc đơn giản nhất: tích vô hướng, như ở IN2.2.
#
# - Viết `ma_hoa(D, x, k)`: trả về bộ mã $f$ dài bằng số hướng, nhiều nhất $k$ số khác 0, mỗi số nằm đúng vị trí hướng của nó.
# - Viết `dung_lai(D, f)`: cộng các hướng theo hệ số trong $f$.
# - Viết `cham(D, X, k)`: trả về hai số. Số thứ nhất là sai số dựng lại, tức tổng $\|x-\hat x\|^2$ chia cho tổng $\|x\|^2$ trên mọi hàng của `X`. Số thứ hai là số feature bật trung bình mỗi activation.
#
# Dữ liệu trong khung là đúng 400 activation đồ chơi của bài. Khi chạy xong, so cột $k=1$ với cột $k=2$ và thử giải thích chỗ lạ.
#% starter
import numpy as np

def ma_hoa(D, x, k):
    f = np.zeros(len(D))
    # 1. Tích vô hướng của x với từng hướng, số âm đưa về 0.
    # 2. Tìm vị trí của k điểm lớn nhất, chép điểm vào f đúng các vị trí ấy.
    ...
    return f

def dung_lai(D, f):
    # Tổng của hệ số nhân với hướng.
    ...
    return np.zeros(D.shape[1])

def cham(D, X, k):
    # Đi qua từng hàng của X: mã hóa, dựng lại, cộng dồn sai số và đếm feature bật.
    ...
    return 1.0, 0.0

def huong(*do):
    goc = np.radians(do)
    return np.stack([np.cos(goc), np.sin(goc)], axis=1)

def du_lieu(n=400, a=5):
    def r():
        nonlocal a
        a = (a * 1664525 + 1013904223) % 2 ** 32
        return a / 2 ** 32
    X = []
    while len(X) < n:
        f = [0.5 + 0.5 * r() if r() < 0.15 else 0.0 for _ in range(3)]
        dau = 104 if r() < 0.5 else 76
        if any(f):
            X.append(np.array(f) @ huong(dau, 210, 330))
    return np.array(X)

X = du_lieu()
for do in [(30, 150, 270), (91, 211, 332), (29, 93, 211, 329)]:
    for k in [1, 2]:
        sai_so, so_bat = cham(huong(*do), X, k)
        print(f'{do}, k = {k}: sai số {100 * sai_so:.1f}%, trung bình {so_bat:.2f} feature bật')
#% solution
import numpy as np

def ma_hoa(D, x, k):
    f = np.zeros(len(D))
    diem = np.maximum(D @ x, 0)
    giu = np.argsort(-diem)[:k]
    f[giu] = diem[giu]
    return f

def dung_lai(D, f):
    return f @ D

def cham(D, X, k):
    sai, tong, bat = 0.0, 0.0, 0
    for x in X:
        f = ma_hoa(D, x, k)
        sai += np.sum((x - dung_lai(D, f)) ** 2)
        tong += np.sum(x ** 2)
        bat += np.count_nonzero(f)
    return sai / tong, bat / len(X)

def huong(*do):
    goc = np.radians(do)
    return np.stack([np.cos(goc), np.sin(goc)], axis=1)

def du_lieu(n=400, a=5):
    def r():
        nonlocal a
        a = (a * 1664525 + 1013904223) % 2 ** 32
        return a / 2 ** 32
    X = []
    while len(X) < n:
        f = [0.5 + 0.5 * r() if r() < 0.15 else 0.0 for _ in range(3)]
        dau = 104 if r() < 0.5 else 76
        if any(f):
            X.append(np.array(f) @ huong(dau, 210, 330))
    return np.array(X)

X = du_lieu()
for do in [(30, 150, 270), (91, 211, 332), (29, 93, 211, 329)]:
    for k in [1, 2]:
        sai_so, so_bat = cham(huong(*do), X, k)
        print(f'{do}, k = {k}: sai số {100 * sai_so:.1f}%, trung bình {so_bat:.2f} feature bật')
#% checks
import numpy as np

CAN = 3 ** 0.5 / 2
BA = np.array([[1.0, 0.0], [-0.5, CAN], [-0.5, -CAN]])

def check_ma_hoa():
    "Bộ mã thưa"
    x = np.array([0.4, 1.0])
    f = ma_hoa(BA, x, 1)
    assert f is not None and f is not ..., 'ma_hoa chưa trả về gì.'
    f = np.asarray(f, dtype=float)
    assert f.shape == (3,), f'Bộ mã phải dài bằng số hướng, ở đây là 3. Hàm đang cho shape {f.shape}. Hãy giữ các số 0 ở vị trí không được chọn.'
    assert not gan(f, [0.0, 0.0, 0.0]), 'Bộ mã vẫn toàn số 0. Bạn đã chép điểm lớn nhất vào f chưa?'
    assert np.count_nonzero(f) == 1, f'Với k = 1 chỉ được giữ một số, hàm đang giữ {np.count_nonzero(f)}. Bạn mới bỏ phần âm mà chưa chọn k điểm lớn nhất?'
    assert not gan(max(f), 1.0) or gan(f[1], CAN - 0.2), 'Bạn ghi số 1 vào vị trí được chọn. Hệ số phải là chính điểm số, để dựng lại được độ lớn.'
    assert gan(f, [0.0, CAN - 0.2, 0.0]), f'Hướng thứ hai được điểm cao nhất, {so(CAN - 0.2)}, nên bộ mã phải là (0; {so(CAN - 0.2)}; 0). Hàm đang cho {[so(v) for v in f]}.'
    g = np.asarray(ma_hoa(BA, np.array([1.0, 0.0]), 2), dtype=float)
    assert not (g < 0).any(), 'Bộ mã có số âm. Phải qua ReLU trước: điểm âm đưa về 0, dù còn suất trong k.'
    assert gan(g, [1.0, 0.0, 0.0]), f'Với x = (1; 0) và k = 2, hai hướng kia có điểm âm nên bộ mã là (1; 0; 0). Hàm đang cho {[so(v) for v in g]}.'

def check_dung_lai():
    "Dựng lại"
    y = dung_lai(BA, np.array([2.0, 1.0, 0.0]))
    assert y is not None and y is not ..., 'dung_lai chưa trả về gì.'
    y = np.asarray(y, dtype=float)
    assert y.shape == (2,), f'Activation dựng lại phải có 2 số, hàm đang cho shape {y.shape}. Hệ số thứ i nhân với hàng thứ i của D.'
    assert not gan(y, [0.0, 0.0]), 'Bản dựng lại vẫn bằng 0. Hãy cộng hệ số nhân với hướng.'
    assert gan(y, [1.5, CAN]), f'2·(1; 0) + 1·(−0,5; 0,866) phải là (1,5; 0,866). Hàm đang cho ({so(y[0])}; {so(y[1])}).'

def check_cham():
    "Chấm từ điển"
    X = np.array([[1.0, 0.0], [0.5, CAN], [0.0, 3.0]])
    ra = cham(BA, X, 1)
    assert ra is not None and ra is not ... and len(ra) == 2, 'cham phải trả về hai số: sai số và số feature bật trung bình.'
    v, bat = float(ra[0]), float(ra[1])
    assert not gan((v, bat), (1.0, 0.0)), 'cham vẫn trả về hai số có sẵn trong khung. Hãy đi qua từng hàng của X.'
    assert not gan(v, 3.0), 'Bạn đã cộng sai số nhưng chưa chia cho tổng bình phương độ dài của các activation.'
    assert not gan(v, 1 / 3), 'Bạn tính tỉ lệ cho từng activation rồi lấy trung bình. Đề cần tổng sai số chia cho tổng độ lớn, để activation nhỏ không nặng ngang activation lớn.'
    assert gan(v, 3 / 11), f'Sai số phải là 3/11, khoảng {so(3 / 11)}. Hàm đang cho {so(v)}.'
    assert not gan(bat, 3.0), 'Số thứ hai là tổng số feature bật. Hãy chia cho số activation.'
    assert gan(bat, 1.0), f'Với k = 1, mỗi activation ở đây bật đúng một feature. Hàm đang cho {so(bat)}.'
    assert gan(cham(BA, X, 2)[1], 4 / 3), 'Với k = 2, activation (1; 0) vẫn chỉ bật một feature vì hai điểm kia âm. Hãy đếm số khác 0 trong bộ mã thay vì trả về k.'
#% note
# Ở $k=1$ bạn gặp lại 9,5% và 6,9% của bài. Chỗ lạ là từ điển 4 hướng: cho dùng hai hướng thì sai số **tăng** lên 16,9%. Hai hướng gần nhau cùng nhận công cho một phần của $x$, nên cộng lại thành thừa. Lab tránh được vì nó thử mọi tổ hợp và tính lại hệ số. SAE thật học $W_e$ và $b_e$ riêng, không buộc phải đọc bằng chính các hướng của từ điển, nên có chỗ để bớt kiểu đếm trùng này.
#% wrong | chưa chọn k điểm
import numpy as np
def ma_hoa(D, x, k):
    return np.maximum(D @ x, 0)
def dung_lai(D, f):
    return f @ D
def cham(D, X, k):
    return 1.0, 0.0
#% wrong | Bộ mã có số âm
import numpy as np
def ma_hoa(D, x, k):
    diem = D @ x
    f = np.zeros(len(D))
    giu = np.argsort(-diem)[:k]
    f[giu] = diem[giu]
    return f
def dung_lai(D, f):
    return f @ D
def cham(D, X, k):
    return 1.0, 0.0
#% wrong | rồi lấy trung bình
import numpy as np
def ma_hoa(D, x, k):
    diem = np.maximum(D @ x, 0)
    f = np.zeros(len(D))
    giu = np.argsort(-diem)[:k]
    f[giu] = diem[giu]
    return f
def dung_lai(D, f):
    return f @ D
def cham(D, X, k):
    F = [ma_hoa(D, x, k) for x in X]
    ti_le = [np.sum((x - dung_lai(D, f)) ** 2) / np.sum(x ** 2) for x, f in zip(X, F)]
    return float(np.mean(ti_le)), float(np.mean([np.count_nonzero(f) for f in F]))

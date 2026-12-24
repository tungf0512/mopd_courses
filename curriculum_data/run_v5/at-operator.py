#: AT1.3 | 10 phút | Đo xem vì sao phải chia cho căn của d_k
#
# Lấy query và key có các tọa độ độc lập, rút từ phân phối chuẩn (trung bình 0, phương sai 1), đúng như giả định của bài. Bạn sẽ đo hai thứ, có chia và không chia điểm số cho $\sqrt{d_k}$.
#
# - `phuong_sai_diem(d_k, chia, n, seed)`: rút `n` cặp $q, k$ mỗi vector `d_k` chiều, tính $n$ điểm số $q^\top k$ (chia cho $\sqrt{d_k}$ nếu `chia` là `True`), trả về phương sai của chúng.
# - `trong_so_lon_nhat(d_k, chia, so_key, n, seed)`: làm `n` lần, mỗi lần một query với `so_key` key. Tính điểm, softmax **theo trục key**, lấy trọng số lớn nhất. Trả về trung bình của các trọng số lớn nhất ấy.
#
# Dùng `np.random.default_rng(seed)` để kết quả lặp lại được.
#% starter
import numpy as np

def phuong_sai_diem(d_k, chia, n=20000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, d_k))
    k = rng.normal(size=(n, d_k))
    # 1. Điểm của mỗi cặp là tích vô hướng: cộng theo d_k chiều.
    # 2. Nếu chia là True, chia điểm cho căn bậc hai của d_k.
    # 3. Trả về phương sai của n điểm.
    return ...

def trong_so_lon_nhat(d_k, chia, so_key=8, n=2000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, 1, d_k))
    K = rng.normal(size=(n, so_key, d_k))
    # 1. Điểm cỡ (n, so_key): tích của mỗi query với từng key của nó.
    # 2. Chia cho căn của d_k nếu cần, rồi softmax theo trục key (trừ max trước khi lấy mũ).
    # 3. Lấy trọng số lớn nhất của mỗi lần, rồi lấy trung bình.
    return ...

for d_k in [4, 64, 256]:
    print(d_k, phuong_sai_diem(d_k, False), phuong_sai_diem(d_k, True),
          trong_so_lon_nhat(d_k, False), trong_so_lon_nhat(d_k, True))
#% solution
import numpy as np

def phuong_sai_diem(d_k, chia, n=20000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, d_k))
    k = rng.normal(size=(n, d_k))
    diem = (q * k).sum(axis=1)
    if chia:
        diem = diem / np.sqrt(d_k)
    return diem.var()

def trong_so_lon_nhat(d_k, chia, so_key=8, n=2000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, 1, d_k))
    K = rng.normal(size=(n, so_key, d_k))
    diem = (q * K).sum(axis=2)
    if chia:
        diem = diem / np.sqrt(d_k)
    diem = diem - diem.max(axis=1, keepdims=True)
    w = np.exp(diem)
    w = w / w.sum(axis=1, keepdims=True)
    return w.max(axis=1).mean()

for d_k in [4, 64, 256]:
    print(d_k, phuong_sai_diem(d_k, False), phuong_sai_diem(d_k, True),
          trong_so_lon_nhat(d_k, False), trong_so_lon_nhat(d_k, True))
#% checks
def check_khong_chia():
    "Không chia: phương sai lớn theo d_k"
    v = phuong_sai_diem(100, False, seed=3)
    assert v is not None and v is not ..., 'phuong_sai_diem chưa trả về gì. Hãy điền vào chỗ `...`.'
    v = float(v)
    assert not (0.8 < v < 1.2), f'Không chia mà phương sai chỉ khoảng {so(v, 2)}. Bạn đã cộng theo d_k chiều để ra tích vô hướng chưa? Phương sai của từng tích q_r k_r mới là 1.'
    assert 90 < v < 110, f'Với d_k = 100 và không chia, phương sai phải gần 100 (tổng của 100 số có phương sai 1), hàm đang cho {so(v, 2)}.'

def check_chia():
    "Chia cho căn của d_k: phương sai về gần 1"
    v = float(phuong_sai_diem(100, True, seed=3))
    assert not (0.008 < v < 0.012), f'Phương sai còn {so(v, 4)}, tức khoảng 1/d_k: bạn đã chia cho d_k thay vì căn của d_k.'
    assert 0.9 < v < 1.1, f'Có chia thì phương sai phải gần 1, hàm đang cho {so(v, 3)}.'

def check_do_nhon():
    "Softmax theo trục key"
    m1 = trong_so_lon_nhat(256, False, seed=5)
    assert m1 is not None and m1 is not ..., 'trong_so_lon_nhat chưa trả về gì.'
    m1, m2 = float(m1), float(trong_so_lon_nhat(256, True, seed=5))
    assert m2 >= 1 / 8 - 1e-9, f'Trọng số lớn nhất trung bình chỉ {so(m2, 4)}, nhỏ hơn 1/8. Với 8 key thì không thể: bạn đã lấy softmax theo trục khác, không phải trục key.'
    assert m1 > 0.85, f'Không chia, d_k = 256: điểm văng rất xa nên một key gần như lấy hết, trọng số lớn nhất phải trên 0,85, hàm đang cho {so(m1, 3)}.'
    assert 0.3 < m2 < 0.45, f'Có chia, trọng số lớn nhất trung bình phải khoảng 0,36, hàm đang cho {so(m2, 3)}.'
#% note
# Không chia, d_k càng lớn thì softmax càng gần chọn một key, và gradient qua các key còn lại gần như tắt. Chia cho căn của d_k giữ độ nhọn gần như không đổi theo d_k. Kết quả này dựa trên giả định tọa độ độc lập; mô hình đã huấn luyện có thể khác.
#% wrong | cộng theo d_k chiều
import numpy as np
def phuong_sai_diem(d_k, chia, n=20000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, d_k)); k = rng.normal(size=(n, d_k))
    diem = q * k
    if chia:
        diem = diem / np.sqrt(d_k)
    return diem.var()
def trong_so_lon_nhat(d_k, chia, so_key=8, n=2000, seed=0):
    return 0.5
#% wrong | chia cho d_k thay vì căn
import numpy as np
def phuong_sai_diem(d_k, chia, n=20000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, d_k)); k = rng.normal(size=(n, d_k))
    diem = (q * k).sum(axis=1)
    if chia:
        diem = diem / d_k
    return diem.var()
def trong_so_lon_nhat(d_k, chia, so_key=8, n=2000, seed=0):
    return 0.5
#% wrong | trục khác
import numpy as np
def phuong_sai_diem(d_k, chia, n=20000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, d_k)); k = rng.normal(size=(n, d_k))
    diem = (q * k).sum(axis=1)
    if chia:
        diem = diem / np.sqrt(d_k)
    return diem.var()
def trong_so_lon_nhat(d_k, chia, so_key=8, n=2000, seed=0):
    rng = np.random.default_rng(seed)
    q = rng.normal(size=(n, 1, d_k)); K = rng.normal(size=(n, so_key, d_k))
    diem = (q * K).sum(axis=2)
    if chia:
        diem = diem / np.sqrt(d_k)
    w = np.exp(diem - diem.max(axis=0, keepdims=True))
    w = w / w.sum(axis=0, keepdims=True)
    return w.max(axis=1).mean()

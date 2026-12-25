#: IN1.5 | 12 phút | Probe này giỏi, hay chỉ nhớ dai?
#
# Bạn có activation của các token đã học `X_hoc`, activation của token mới `X_thi`, mỗi hàng một token. Mỗi token có hai nhãn 0 hoặc 1: nhãn thật, và nhãn bốc thăm theo loại từ.
#
# - Viết `tim_probe(X, y)`: trả về hướng $w$ nối từ trung bình nhóm 0 sang trung bình nhóm 1, và ngưỡng là điểm số $w\cdot h$ của điểm nằm **giữa hai trung bình**. Đây là đúng cách tính tay ở IN1.2.
# - Viết `do_dung(w, nguong, X, y)`: tỉ lệ token xếp đúng, với quy tắc lớn hơn ngưỡng thì báo 1.
# - Viết `selectivity(X_hoc, that_hoc, boc_hoc, X_thi, that_thi, boc_thi)`: độ chính xác với nhãn thật trừ độ chính xác với nhãn bốc thăm, đều chấm trên token mới. Bài đối chứng hỏi probe **học được** nhãn vô nghĩa tới đâu, nên hãy nghĩ xem cần huấn luyện mấy probe.
#% starter
import numpy as np

def tim_probe(X, y):
    # 1. Lấy trung bình của các hàng có nhãn 1 và của các hàng có nhãn 0.
    # 2. Hướng là hiệu hai trung bình. Ngưỡng là tích vô hướng của hướng ấy với điểm chính giữa.
    w = np.zeros(X.shape[1])
    nguong = 0.0
    ...
    return w, nguong

def do_dung(w, nguong, X, y):
    # Chấm điểm từng hàng, so với ngưỡng, rồi đếm tỉ lệ trùng với nhãn.
    ...
    return 0.0

def selectivity(X_hoc, that_hoc, boc_hoc, X_thi, that_thi, boc_thi):
    # Đo độ chính xác trên token mới cho từng loại nhãn, rồi lấy hiệu.
    ...
    return 0.0

bon_diem = np.array([[3., 1], [1, 3], [2, 0], [0, 2]])
nhan = np.array([1, 1, 0, 0])
w, nguong = tim_probe(bon_diem, nhan)
print('Hướng', w, '| ngưỡng', nguong, '| đúng', do_dung(w, nguong, bon_diem, nhan))

# Đồ chơi: 20 loại từ, mỗi loại 8 token, 6 chiều. Khái niệm được cộng thêm dọc theo một hướng.
may = np.random.default_rng(1)
tu = np.repeat(np.arange(20), 8)
nen = may.normal(size=(20, 6))
that, boc = np.arange(20) % 2, may.permutation(np.arange(20) % 2)
for do_dam in [0.0, 0.8, 2.4]:
    X = [nen[tu] + do_dam * (2 * that[tu] - 1)[:, None] / 6 ** 0.5 + 0.3 * may.normal(size=(160, 6)) for _ in range(2)]
    s = selectivity(X[0], that[tu], boc[tu], X[1], that[tu], boc[tu])
    print(f'Khái niệm đậm {do_dam}: selectivity {100 * s:.1f} điểm')
#% solution
import numpy as np

def tim_probe(X, y):
    tb1, tb0 = X[y == 1].mean(axis=0), X[y == 0].mean(axis=0)
    w = tb1 - tb0
    nguong = w @ (tb1 + tb0) / 2
    return w, nguong

def do_dung(w, nguong, X, y):
    doan = X @ w > nguong
    return float(np.mean(doan == (y == 1)))

def selectivity(X_hoc, that_hoc, boc_hoc, X_thi, that_thi, boc_thi):
    diem = []
    for hoc, thi in [(that_hoc, that_thi), (boc_hoc, boc_thi)]:
        w, nguong = tim_probe(X_hoc, hoc)
        diem.append(do_dung(w, nguong, X_thi, thi))
    return diem[0] - diem[1]

bon_diem = np.array([[3., 1], [1, 3], [2, 0], [0, 2]])
nhan = np.array([1, 1, 0, 0])
w, nguong = tim_probe(bon_diem, nhan)
print('Hướng', w, '| ngưỡng', nguong, '| đúng', do_dung(w, nguong, bon_diem, nhan))

may = np.random.default_rng(1)
tu = np.repeat(np.arange(20), 8)
nen = may.normal(size=(20, 6))
that, boc = np.arange(20) % 2, may.permutation(np.arange(20) % 2)
for do_dam in [0.0, 0.8, 2.4]:
    X = [nen[tu] + do_dam * (2 * that[tu] - 1)[:, None] / 6 ** 0.5 + 0.3 * may.normal(size=(160, 6)) for _ in range(2)]
    s = selectivity(X[0], that[tu], boc[tu], X[1], that[tu], boc[tu])
    print(f'Khái niệm đậm {do_dam}: selectivity {100 * s:.1f} điểm')
#% checks
import numpy as np

def check_huong():
    "Hướng và ngưỡng"
    X = np.array([[4., 0], [6, 2], [1, 1], [0, 3], [2, 2]])
    y = np.array([1, 1, 0, 0, 0])
    ra = tim_probe(X, y)
    assert ra is not None and ra is not ... and len(ra) == 2, 'tim_probe phải trả về hai thứ: hướng w và ngưỡng.'
    w, nguong = np.asarray(ra[0], dtype=float), ra[1]
    assert w.shape == (2,), f'Hướng w phải có 2 số như mỗi hàng của X, hàm đang cho shape {w.shape}. Bạn có lấy trung bình theo cột (axis=0) không?'
    assert not gan(w, [0.0, 0.0]), 'Hướng w vẫn toàn số 0. Bạn đã lấy hiệu hai trung bình ở chỗ `...` chưa?'
    assert not gan(w, [-4.0, 1.0]), 'Hướng đang chỉ từ nhóm 1 về nhóm 0. Ta cần nhóm 1 được điểm cao, nên lấy trung bình nhóm 1 trừ trung bình nhóm 0.'
    assert gan(w, [4.0, -1.0]), f'Hai trung bình là (5; 1) và (1; 2), nên w phải là (4; −1). Hàm đang cho ({so(w[0])}; {so(w[1])}).'
    assert not gan(nguong, 0.0), 'Ngưỡng vẫn bằng 0. Hãy lấy tích vô hướng của w với điểm chính giữa hai trung bình.'
    assert not gan(nguong, float(w @ X.mean(axis=0))), 'Bạn đã dùng trung bình của mọi hàng. Hai nhóm không đông bằng nhau, nên điểm ấy bị kéo về nhóm đông. Hãy lấy chính giữa hai trung bình.'
    assert not gan(nguong, 21.0), 'Bạn cộng hai trung bình mà chưa chia đôi.'
    assert gan(nguong, 10.5), f'Điểm chính giữa là (3; 1,5), nên ngưỡng phải là 4·3 − 1,5 = 10,5. Hàm đang cho {so(nguong)}.'

def check_do_dung():
    "Tỉ lệ xếp đúng"
    X = np.array([[3., 1], [1, 3], [2, 0], [0, 2], [5, 5]])
    v = do_dung(np.array([1., 0]), 1.5, X, np.array([1, 1, 0, 0, 1]))
    assert v is not None and v is not ..., 'do_dung chưa trả về gì.'
    assert not gan(v, 0.0), 'do_dung đang trả về 0. Bạn đã so điểm số với ngưỡng rồi đếm chỗ trùng nhãn chưa?'
    assert not gan(v, 3.0), 'Bạn trả về số token đúng. Hãy chia cho số token để ra tỉ lệ.'
    assert not gan(v, 0.4), 'Bạn đang đếm token xếp sai, hoặc báo 1 khi điểm nhỏ hơn ngưỡng.'
    assert gan(v, 0.6), f'Ở ví dụ này probe đúng 3 trên 5 token, tức 0,6. Hàm đang cho {so(v)}.'

def check_selectivity():
    "Selectivity cần hai probe"
    may = np.random.default_rng(7)
    tu = np.repeat(np.arange(12), 6)
    nen = may.normal(size=(12, 8))
    that, boc = np.arange(12) % 2, np.array([1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 0])
    def lop():
        return nen[tu] + 0.5 * (2 * that[tu] - 1)[:, None] / 8 ** 0.5 + 0.9 * may.normal(size=(72, 8))
    A, B = lop(), lop()
    a, b = that[tu], boc[tu]
    def cham(hoc, thi, X):
        t1, t0 = A[hoc == 1].mean(axis=0), A[hoc == 0].mean(axis=0)
        return float(np.mean((X @ (t1 - t0) > (t1 - t0) @ (t1 + t0) / 2) == (thi == 1)))
    dung = cham(a, a, B) - cham(b, b, B)
    v = selectivity(A, a, b, B, a, b)
    assert v is not None and v is not ..., 'selectivity chưa trả về gì.'
    assert not gan(v, cham(a, a, B)), 'Bạn mới trả về độ chính xác với nhãn thật. Còn phải trừ đi điểm của bài đối chứng.'
    assert not gan(v, cham(a, a, B) - cham(a, b, B)), 'Bạn đang chấm nhãn bốc thăm bằng probe đã học nhãn thật. Probe ấy chưa hề được thấy nhãn bốc thăm nên tất nhiên làm kém, và selectivity cao giả tạo. Hãy huấn luyện một probe riêng cho bài đối chứng.'
    assert not gan(v, cham(a, a, A) - cham(b, b, A)), 'Bạn đang chấm trên chính các token đã học. Hãy chấm cả hai probe trên X_thi.'
    assert not gan(v, -dung), 'Dấu bị ngược: lấy điểm nhãn thật trừ điểm nhãn đối chứng.'
    assert gan(v, dung, 1e-9), f'Selectivity ở ví dụ này phải khoảng {so(dung)}, hàm đang cho {so(v)}.'
#% note
# Nhìn dòng khái niệm đậm 0: trên bộ số ngẫu nhiên này, probe đúng khoảng 63% với nhãn thật, nghe như có gì đó, mà selectivity lại âm. Bài đối chứng chỉ có nghĩa khi probe được **học lại từ đầu** trên nhãn bốc thăm. Nếu bạn chạy với một bộ bốc thăm khác, con số sẽ nhúc nhích, nên lab của bài lấy trung bình ba bộ.
#% wrong | probe đã học nhãn thật
import numpy as np
def tim_probe(X, y):
    a, b = X[y == 1].mean(axis=0), X[y == 0].mean(axis=0)
    return a - b, (a - b) @ (a + b) / 2
def do_dung(w, nguong, X, y):
    return float(np.mean((X @ w > nguong) == (y == 1)))
def selectivity(X_hoc, that_hoc, boc_hoc, X_thi, that_thi, boc_thi):
    w, n = tim_probe(X_hoc, that_hoc)
    return do_dung(w, n, X_thi, that_thi) - do_dung(w, n, X_thi, boc_thi)
#% wrong | các token đã học
import numpy as np
def tim_probe(X, y):
    a, b = X[y == 1].mean(axis=0), X[y == 0].mean(axis=0)
    return a - b, (a - b) @ (a + b) / 2
def do_dung(w, nguong, X, y):
    return float(np.mean((X @ w > nguong) == (y == 1)))
def selectivity(X_hoc, that_hoc, boc_hoc, X_thi, that_thi, boc_thi):
    return do_dung(*tim_probe(X_hoc, that_hoc), X_hoc, that_hoc) - do_dung(*tim_probe(X_hoc, boc_hoc), X_hoc, boc_hoc)
#% wrong | kéo về nhóm đông
import numpy as np
def tim_probe(X, y):
    w = X[y == 1].mean(axis=0) - X[y == 0].mean(axis=0)
    return w, w @ X.mean(axis=0)
def do_dung(w, nguong, X, y):
    return float(np.mean((X @ w > nguong) == (y == 1)))
def selectivity(X_hoc, that_hoc, boc_hoc, X_thi, that_thi, boc_thi):
    return 0.0

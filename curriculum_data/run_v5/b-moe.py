#: B5.6 | 10 phút | Bao nhiêu token đổi expert vì một sai số nhỏ?
#
# Hai hệ thống tính điểm router cho cùng một token, nhưng lệch nhau vài phần nghìn vì làm tròn. Ta đếm xem bao nhiêu token vì thế mà đi qua một tập expert khác.
#
# - `chon_expert(diem, k)` nhận điểm của một token trên mọi expert và trả về **tập** chỉ số của $k$ expert điểm cao nhất.
# - `ti_le_doi(diem_a, diem_b, k)` nhận hai bảng điểm (mỗi hàng một token) và trả về tỉ lệ token có tập expert khác nhau giữa hai bảng.
#
# Để ý: hai expert đổi chỗ cho nhau *bên trong* top-2 thì token vẫn đi qua đúng hai mạng ấy. Trường hợp đó không tính là đổi expert.
#% starter
import numpy as np

def chon_expert(diem, k):
    diem = np.asarray(diem, dtype=float)
    # Tìm chỉ số của k expert có điểm cao nhất, trả về dưới dạng set.
    return ...

def ti_le_doi(diem_a, diem_b, k):
    # Với từng token (từng hàng), so tập expert của hai bảng.
    # Trả về số token bị đổi chia cho tổng số token.
    return ...

rng = np.random.default_rng(0)
diem = rng.normal(size=(20000, 8))          # 20.000 token, 8 expert
for sai_so in (1e-3, 1e-2):
    lech = diem + rng.normal(scale=sai_so, size=diem.shape)
    for k in (1, 2):
        print(f'sai số {sai_so}, top-{k}:', ti_le_doi(diem, lech, k))
#% solution
import numpy as np

def chon_expert(diem, k):
    diem = np.asarray(diem, dtype=float)
    thu_tu = np.argsort(-diem)
    return set(int(i) for i in thu_tu[:k])

def ti_le_doi(diem_a, diem_b, k):
    so_doi = 0
    for a, b in zip(diem_a, diem_b):
        if chon_expert(a, k) != chon_expert(b, k):
            so_doi += 1
    return so_doi / len(diem_a)

rng = np.random.default_rng(0)
diem = rng.normal(size=(20000, 8))          # 20.000 token, 8 expert
for sai_so in (1e-3, 1e-2):
    lech = diem + rng.normal(scale=sai_so, size=diem.shape)
    for k in (1, 2):
        print(f'sai số {sai_so}, top-{k}:', ti_le_doi(diem, lech, k))
#% checks
def check_chon():
    "Chọn đúng k expert điểm cao nhất"
    c = chon_expert([0.1, 2.0, -1.0, 1.5], 2)
    assert c is not None and c is not ..., 'Hàm `chon_expert` chưa trả về gì. Hãy điền vào chỗ `...`.'
    c = set(int(i) for i in c)
    assert c != {2, 0}, 'Bạn đang lấy hai expert điểm thấp nhất. Sắp xếp tăng dần thì phần đầu là điểm nhỏ.'
    assert len(c) == 2, f'Với k = 2 phải có đúng 2 expert, hàm đang trả về {len(c)}.'
    assert c == {1, 3}, f'Điểm [0,1; 2; −1; 1,5], top-2 phải là expert 1 và 3, hàm đang cho {sorted(c)}.'

def check_doi_cho():
    "Đổi chỗ bên trong top-k không tính là đổi expert"
    a = [[1.0, 0.999, 0.0, -1.0]]
    b = [[0.999, 1.0, 0.0, -1.0]]
    t1 = ti_le_doi(a, b, 1)
    assert t1 is not None and t1 is not ..., 'Hàm `ti_le_doi` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert gan(t1, 1), f'Với top-1, expert thắng đổi từ 0 sang 1 nên tỉ lệ phải là 1, hàm đang cho {so(t1)}.'
    t2 = ti_le_doi(a, b, 2)
    assert not gan(t2, 1), 'Với top-2, token vẫn đi qua expert 0 và 1, chỉ đổi thứ tự. Bạn đang so danh sách có thứ tự; hãy so hai tập.'
    assert gan(t2, 0), f'Với top-2, tỉ lệ phải là 0, hàm đang cho {so(t2)}.'

def check_dem():
    "Tỉ lệ trên nhiều token"
    r = np.random.default_rng(7)
    a = r.normal(size=(3000, 6))
    b = a + r.normal(scale=0.05, size=a.shape)
    dung = np.mean([set(np.argsort(-x)[:2]) != set(np.argsort(-y)[:2]) for x, y in zip(a, b)])
    t = ti_le_doi(a, b, 2)
    assert not gan(t, dung * len(a), 1e-6), f'Hàm đang trả về số token bị đổi ({so(t)}). Đề hỏi tỉ lệ: chia cho tổng số token.'
    assert gan(t, dung, 1e-9), f'Tỉ lệ phải là {so(round(dung, 4))}, hàm đang cho {so(t)}.'
#% note
# Sai số một phần nghìn chỉ đổi khoảng một phần nghìn token ở một lớp. Nhưng một câu có hàng nghìn token và mô hình có hàng chục lớp MoE, nên gần như câu nào cũng có vài chỗ đi qua expert khác. R3 phát lại tập expert lúc sinh để bịt đúng chỗ này.
#% wrong | điểm thấp nhất
import numpy as np
def chon_expert(diem, k):
    return set(int(i) for i in np.argsort(diem)[:k])
def ti_le_doi(diem_a, diem_b, k):
    return np.mean([chon_expert(a, k) != chon_expert(b, k) for a, b in zip(diem_a, diem_b)])
#% wrong | so danh sách có thứ tự
import numpy as np
def chon_expert(diem, k):
    return list(np.argsort(-np.asarray(diem))[:k])
def ti_le_doi(diem_a, diem_b, k):
    return np.mean([chon_expert(a, k) != chon_expert(b, k) for a, b in zip(diem_a, diem_b)])
#% wrong | chia cho tổng số token
import numpy as np
def chon_expert(diem, k):
    return set(int(i) for i in np.argsort(-np.asarray(diem))[:k])
def ti_le_doi(diem_a, diem_b, k):
    return sum(chon_expert(a, k) != chon_expert(b, k) for a, b in zip(diem_a, diem_b))

#: S2.3 | 12 phút | Luật nhận và luật sửa của speculative decoding
#
# Ở một vị trí, mô hình nháp có phân phối `p`, mô hình đích có phân phối `q`. Viết hai hàm:
#
# - `xac_suat_nhan(p, q)`: với từng token $i$, xác suất nhận nó khi nháp đề xuất nó, $a_i=\min(1,q_i/p_i)$.
# - `phan_phoi_sua(p, q)`: phân phối dùng để lấy token sửa sau khi từ chối. Nó chỉ gồm phần mà nháp đưa thiếu, chia lại cho tổng bằng 1.
#
# Mọi $p_i$ ở đây đều dương. Khi hai mô hình giống hệt nhau thì không bao giờ có từ chối, và `phan_phoi_sua` trả về toàn số 0.
#% starter
import numpy as np

def xac_suat_nhan(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    # Nháp đưa dư thì chỉ nhận một phần, nháp đưa thiếu thì luôn nhận.
    return ...

def phan_phoi_sua(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    # 1. Mỗi token còn thiếu bao nhiêu xác suất? Token đã đủ hoặc dư thì thiếu 0.
    # 2. Không token nào thiếu thì trả về toàn số 0.
    # 3. Còn lại thì chia cho tổng phần thiếu.
    return ...

p = [0.8, 0.2]
q = [0.5, 0.5]
print('xác suất nhận:', xac_suat_nhan(p, q))
print('phân phối sửa:', phan_phoi_sua(p, q))
#% solution
import numpy as np

def xac_suat_nhan(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    return np.minimum(1, q / p)

def phan_phoi_sua(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    thieu = np.maximum(0, q - p)
    if thieu.sum() == 0:
        return np.zeros_like(p)
    return thieu / thieu.sum()

p = [0.8, 0.2]
q = [0.5, 0.5]
print('xác suất nhận:', xac_suat_nhan(p, q))
print('phân phối sửa:', phan_phoi_sua(p, q))
#% checks
import numpy as np

_p, _q = np.array([.6, .3, .1]), np.array([.3, .3, .4])

def check_nhan():
    "Xác suất nhận từng token"
    a = xac_suat_nhan(_p, _q)
    assert a is not None and a is not ..., 'Hàm `xac_suat_nhan` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(a) == (3,), f'Có 3 token thì phải có 3 xác suất nhận, hàm đang trả về mảng cỡ {np.shape(a)}.'
    assert not gan(a, _p / _q) and not gan(a, np.minimum(1, _p / _q)), 'Tỉ số bị lật ngược thành p/q. Token đầu được nháp đưa dư, 0,6 so với 0,3, nên nó mới là token phải từ chối bớt.'
    assert not gan(a, _q / _p), 'Token cuối đang có xác suất nhận bằng 4. Xác suất không vượt quá 1, nên cần chặn trên.'
    assert not gan(a, np.minimum(_p, _q)), 'Bạn đang trả về min(p, q). Đó là khối lượng token được nhận tính trên mọi lần thử. Hàm cần xác suất nhận khi nháp đã đề xuất token ấy.'
    assert gan(a, [.5, 1, 1]), f'Với p = (0,6; 0,3; 0,1) và q = (0,3; 0,3; 0,4), xác suất nhận phải là 0,5; 1; 1. Token đầu đang nhận {so(a[0])}.'

def check_sua():
    "Phân phối dùng khi từ chối"
    p, q = np.array([.6, .3, .1]), np.array([.2, .4, .4])
    r = phan_phoi_sua(p, q)
    assert r is not None and r is not ..., 'Hàm `phan_phoi_sua` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(r, q), 'Bạn đang lấy token sửa từ chính q. Token đầu đã nhận đủ phần của nó ở bước nhận rồi, lấy thêm nữa là dư.'
    assert not min(r) < -1e-9, f'Có xác suất âm: {so(min(r))}. Token mà nháp đưa dư thì phần thiếu là 0, không phải số âm.'
    assert not gan(r, [0, .1, .3]), f'Phần thiếu tính đúng rồi, nhưng tổng mới được 0,4. Chia lại để tổng bằng 1.'
    assert not gan(r, [1, 0, 0]), 'Bạn đang lấy p trừ q, tức là phần nháp đưa dư. Lúc sửa phải bù cho token còn thiếu.'
    assert gan(r, [0, .25, .75]), f'Hai token sau thiếu 0,1 và 0,3 nên phải nhận 0,25 và 0,75. Hàm đang cho {so(r[1])} và {so(r[2])}.'

def check_giong_nhau():
    "Hai mô hình giống hệt nhau"
    r = phan_phoi_sua([.5, .25, .25], [.5, .25, .25])
    assert r is not None, 'Khi p bằng q, hàm không trả về gì. Đề cần một mảng toàn số 0.'
    assert not np.isnan(r).any(), 'Khi p bằng q thì không token nào thiếu, và bạn vừa chia 0 cho 0. Hãy xét riêng trường hợp này.'
    assert gan(r, [0, 0, 0]), 'Khi p bằng q thì không có gì phải sửa, đề cần toàn số 0.'

def check_dung_dich():
    "Ghép lại đúng bằng mô hình đích"
    rng = np.random.default_rng(1)
    for _ in range(5):
        p, q = rng.dirichlet(np.ones(6)) + 1e-3, rng.dirichlet(np.ones(6))
        p = p / p.sum()
        nhan = p * xac_suat_nhan(p, q)
        ra = nhan + (1 - nhan.sum()) * np.array(phan_phoi_sua(p, q))
        assert gan(ra, q, 1e-8), 'Ghép đường được nhận với đường sửa lại thì chưa ra đúng q trên một cặp phân phối ngẫu nhiên. Xem lại từng token: phần nhận là min(p, q), phần sửa phải bù đủ chỗ còn thiếu.'
#% note
# Kiểm tra cuối cộng hai đường đi tới đầu ra và nhận lại đúng `q`, dù mô hình nháp là phân phối ngẫu nhiên. Nháp dở chỉ làm bạn từ chối nhiều hơn, tức là chậm hơn, chứ không làm sai phân phối.
#% wrong | bị lật ngược thành p/q
import numpy as np
def xac_suat_nhan(p, q):
    return np.minimum(1, np.array(p) / np.array(q))
def phan_phoi_sua(p, q):
    return np.array(q)
#% wrong | lấy token sửa từ chính q
import numpy as np
def xac_suat_nhan(p, q):
    return np.minimum(1, np.array(q) / np.array(p))
def phan_phoi_sua(p, q):
    return np.array(q)
#% wrong | tổng mới được 0,4
import numpy as np
def xac_suat_nhan(p, q):
    return np.minimum(1, np.array(q) / np.array(p))
def phan_phoi_sua(p, q):
    return np.maximum(0, np.array(q) - np.array(p))
#% wrong | bạn vừa chia 0 cho 0
import numpy as np
def xac_suat_nhan(p, q):
    return np.minimum(1, np.array(q) / np.array(p))
def phan_phoi_sua(p, q):
    thieu = np.maximum(0, np.array(q) - np.array(p))
    return thieu / thieu.sum()

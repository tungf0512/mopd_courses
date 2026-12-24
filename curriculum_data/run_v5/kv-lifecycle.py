#: KV1.4 | 10 phút | Mask cho một khúc prefill
#
# Cache đã có $L$ token, khúc mới có $T$ token. Viết `mask_khuc(L, T)` trả về một mảng numpy kiểu bool, kích thước $T\times(L+T)$: hàng $r$ là query thứ $r$ của khúc (đếm từ 0), cột $j$ là key ở vị trí thật $j$ trong câu. Ô bằng `True` khi query được nhìn key ấy.
#
# Query thứ $r$ đứng ở vị trí thật $L+r$, và được nhìn key $j$ khi $j\le L+r$. Bài này bỏ qua đệm, ranh giới tài liệu và cửa sổ.
#
# Làm đúng thì ghép các khúc lại sẽ ra đúng mask nhân quả của prefill một lượt.
#% starter
import numpy as np

def mask_khuc(L, T):
    # 1. Tạo mảng vị trí thật của các query trong khúc.
    # 2. Tạo mảng vị trí của mọi key, từ 0 tới L + T − 1.
    # 3. So hai mảng để được ma trận T × (L + T).
    return ...

print(mask_khuc(3, 2))
#% solution
import numpy as np

def mask_khuc(L, T):
    vi_tri_query = L + np.arange(T)
    vi_tri_key = np.arange(L + T)
    return vi_tri_key[None, :] <= vi_tri_query[:, None]

print(mask_khuc(3, 2))
#% checks
def check_kich_thuoc():
    "Mỗi query nhìn cả cache lẫn khúc mới"
    m = mask_khuc(3, 2)
    assert m is not None and m is not ..., 'Hàm chưa trả về mask. Hãy điền vào chỗ `...`.'
    m = np.asarray(m)
    assert m.shape != (2, 2), 'Mask đang là 2 × 2, chỉ phủ khúc mới. Query còn phải nhìn 3 key đã nằm trong cache, nên cần 2 × 5.'
    assert m.shape == (2, 5), f'Với L = 3, T = 2, mask phải có kích thước 2 × 5, hàm đang cho {m.shape}.'

def check_vi_tri_that():
    "Viết mask theo vị trí thật"
    m = np.asarray(mask_khuc(3, 2)).astype(bool)
    assert m[0, :3].all(), 'Query đầu của khúc đang không thấy hết key 0, 1, 2 trong cache. Bạn đang so với vị trí trong khúc thay vì vị trí thật L + r?'
    assert m[0, 3], 'Query ở vị trí 3 phải được nhìn chính nó, key 3. Điều kiện là j ≤ L + r, có dấu bằng.'
    assert not m[0, 4], 'Query ở vị trí 3 đang nhìn key 4, tức xem trước tương lai. Hai token cùng đi qua mô hình một lượt, nhưng 4 vẫn đứng sau 3.'
    assert m[1].all(), 'Query ở vị trí 4 phải nhìn được mọi key từ 0 tới 4.'

def check_ghep_khuc():
    "Ghép các khúc ra mask một lượt"
    for khuc in ([1, 2], [2, 3, 1], [6]):
        hang, L = [], 0
        for T in khuc:
            m = np.asarray(mask_khuc(L, T)).astype(bool)
            hang.append(np.pad(m, ((0, 0), (0, sum(khuc) - L - T))))
            L += T
        ghep = np.vstack(hang)
        dung = np.tril(np.ones((sum(khuc), sum(khuc)), dtype=bool))
        assert (ghep == dung).all(), f'Chia prompt thành các khúc {khuc} rồi ghép mask lại không ra mask nhân quả của prefill một lượt.'
#% note
# Hàng đầu là True True True True False: query ở vị trí 3 thấy cả cache và chính nó, nhưng không thấy token 4 dù hai token đi chung một lượt. Ghép các khúc lại ra đúng ma trận tam giác dưới, nên chia khúc chỉ đổi lịch tính, không đổi phép toán.
#% wrong | chỉ phủ khúc mới
import numpy as np
def mask_khuc(L, T):
    return np.tril(np.ones((T, T), dtype=bool))
#% wrong | vị trí trong khúc
import numpy as np
def mask_khuc(L, T):
    return np.arange(L + T)[None, :] <= np.arange(T)[:, None]
#% wrong | có dấu bằng
import numpy as np
def mask_khuc(L, T):
    return np.arange(L + T)[None, :] < (L + np.arange(T))[:, None]
#% wrong | xem trước tương lai
import numpy as np
def mask_khuc(L, T):
    return np.ones((T, L + T), dtype=bool)

#: LA1.6 | 10 phút | Hệ này có mấy nghiệm?
#
# Viết hàm `phan_loai(A, b)` trả về hai thứ: số chiều của hạt nhân của $A$, và một trong ba chữ `'vô nghiệm'`, `'một nghiệm'`, `'vô số nghiệm'` cho hệ $Ax=b$.
#
# Bạn được dùng `np.linalg.matrix_rank` để lấy hạng. Hai ý của bài giúp bạn:
#
# - Mỗi chiều đầu vào hoặc góp vào hạng, hoặc rơi vào hạt nhân.
# - $Ax$ luôn là một cách trộn các cột của $A$. Vậy $b$ nằm trong $\operatorname{Col}(A)$ khi và chỉ khi ghép thêm $b$ làm một cột mới không làm hạng tăng lên.
#
# Đừng chỉ nhìn ma trận vuông hay không: một ma trận vuông vẫn có thể có hạt nhân.
#% starter
import numpy as np

def phan_loai(A, b):
    A = np.array(A, dtype=float)
    b = np.array(b, dtype=float).reshape(-1, 1)
    m, n = A.shape
    r = np.linalg.matrix_rank(A)
    # 1. Tính số chiều của hạt nhân từ hạng và kích thước của A.
    so_chieu_hat_nhan = ...
    # 2. Ghép b vào A thành một cột mới (np.hstack), tính hạng. Hạng tăng thì hệ vô nghiệm.
    # 3. Nếu có nghiệm: hạt nhân chỉ có vector 0 thì một nghiệm, còn không thì vô số nghiệm.
    loai = ...
    return so_chieu_hat_nhan, loai

print(phan_loai([[1, 2, 0], [0, 0, 1]], [3, 4]))
print(phan_loai([[1, 2], [2, 4]], [1, 3]))
#% solution
import numpy as np

def phan_loai(A, b):
    A = np.array(A, dtype=float)
    b = np.array(b, dtype=float).reshape(-1, 1)
    m, n = A.shape
    r = np.linalg.matrix_rank(A)
    so_chieu_hat_nhan = n - r
    r_ghep = np.linalg.matrix_rank(np.hstack([A, b]))
    if r_ghep > r:
        loai = 'vô nghiệm'
    elif so_chieu_hat_nhan == 0:
        loai = 'một nghiệm'
    else:
        loai = 'vô số nghiệm'
    return so_chieu_hat_nhan, loai

print(phan_loai([[1, 2, 0], [0, 0, 1]], [3, 4]))
print(phan_loai([[1, 2], [2, 4]], [1, 3]))
#% checks
def check_hat_nhan():
    "Số chiều của hạt nhân"
    kq = phan_loai([[1, 0, 2, 1], [0, 1, 1, 0]], [1, 1])
    assert kq is not None and kq is not ... and len(kq) == 2, 'Hàm phải trả về hai thứ: số chiều hạt nhân và loại nghiệm.'
    k = kq[0]
    assert k is not ..., 'Bạn chưa điền số chiều của hạt nhân.'
    assert k != 0, 'Ma trận 2 x 4 hạng 2 đang cho hạt nhân 0 chiều. Bạn đã lấy số hàng trừ hạng? Hạt nhân nằm bên đầu vào, nên tính theo số cột.'
    assert k == 2, f'Ma trận 2 x 4 hạng 2 phải có hạt nhân 2 chiều, hàm đang cho {k}.'

def check_vo_nghiem():
    "Nhận ra hệ vô nghiệm"
    kq = phan_loai([[1, 2], [2, 4]], [1, 3])
    assert kq[1] is not ..., 'Bạn chưa điền loại nghiệm.'
    assert kq[1] == 'vô nghiệm', f'Hàng hai trừ hai lần hàng một cho 0 = 1, vậy hệ vô nghiệm, hàm lại nói "{kq[1]}". Bạn đã kiểm tra b có nằm trong không gian cột chưa?'
    kq = phan_loai([[1, 0], [0, 1], [1, 1]], [1, 2, 0])
    assert kq[1] == 'vô nghiệm', f'Ma trận cao đủ hạng cột, nhưng b nằm ngoài không gian cột nên hệ vô nghiệm, hàm lại nói "{kq[1]}". Đơn ánh chỉ nói nghiệm, nếu có, là duy nhất.'

def check_so_nghiem():
    "Một nghiệm hay vô số nghiệm"
    kq = phan_loai([[1, 2], [2, 4]], [1, 2])
    assert kq[1] != 'một nghiệm', 'Ma trận vuông 2 x 2 này có hạng 1, nên hạt nhân có một hướng và hệ có vô số nghiệm. Vuông chưa chắc đã khả nghịch.'
    assert kq[1] == 'vô số nghiệm', f'Với A = [[1, 2], [2, 4]] và b = (1, 2), hệ có vô số nghiệm, hàm lại nói "{kq[1]}".'
    kq = phan_loai([[1, 0], [0, 1], [1, 1]], [1, 2, 3])
    assert kq[1] == 'một nghiệm', f'Ma trận cao đủ hạng cột và b = (1, 2, 3) nằm trong không gian cột, nên có đúng một nghiệm, hàm lại nói "{kq[1]}".'
#% note
# Ba con số quyết định tất cả: số cột, hạng của A và hạng khi ghép thêm b. Kích thước một mình không nói được hệ có mấy nghiệm.
#% wrong | lấy số hàng trừ hạng
import numpy as np
def phan_loai(A, b):
    A = np.array(A, dtype=float)
    b = np.array(b, dtype=float).reshape(-1, 1)
    m, n = A.shape
    r = np.linalg.matrix_rank(A)
    k = m - r
    if np.linalg.matrix_rank(np.hstack([A, b])) > r:
        return k, 'vô nghiệm'
    return k, 'một nghiệm' if k == 0 else 'vô số nghiệm'
#% wrong | không gian cột
import numpy as np
def phan_loai(A, b):
    A = np.array(A, dtype=float)
    m, n = A.shape
    r = np.linalg.matrix_rank(A)
    return n - r, 'một nghiệm' if n - r == 0 else 'vô số nghiệm'
#% wrong | Vuông chưa chắc
import numpy as np
def phan_loai(A, b):
    A = np.array(A, dtype=float)
    b = np.array(b, dtype=float).reshape(-1, 1)
    m, n = A.shape
    r = np.linalg.matrix_rank(A)
    if np.linalg.matrix_rank(np.hstack([A, b])) > r:
        return n - r, 'vô nghiệm'
    return n - r, 'một nghiệm' if m == n or n - r == 0 else 'vô số nghiệm'

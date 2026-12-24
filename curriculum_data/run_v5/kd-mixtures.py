#: KD3.5 | 12 phút | Đọc đoạn đầu rồi đoán ai đang viết
#
# Lúc đầu, teacher $k$ được chọn với trọng số $w_k$ và viết cả câu. Bạn chỉ thấy đoạn đã viết $h$. Muốn trộn từng token mà vẫn đúng ý "chọn một người cho cả câu", trọng số phải đổi theo $h$.
#
# - `trong_so_sau(w, da_viet)`: `da_viet[k]` là danh sách xác suất teacher `k` cho từng token đã viết. Trả về các trọng số mới, cộng lại bằng 1.
# - `token_ke_tiep(w, da_viet, ke_tiep)`: `ke_tiep[k]` là phân phối của teacher `k` cho token sắp tới. Trả về phân phối trộn theo trọng số mới.
#% starter
import numpy as np

def trong_so_sau(w, da_viet):
    w = np.array(w, dtype=float)
    # 1. Với mỗi teacher, tính xác suất teacher ấy viết ra cả đoạn.
    # 2. Kết hợp với trọng số ban đầu, rồi chuẩn hóa.
    return ...

def token_ke_tiep(w, da_viet, ke_tiep):
    # 3. Lấy trung bình cộng các phân phối theo trọng số mới.
    return ...

w = [0.5, 0.5]
da_viet = [[0.9, 0.8],      # teacher thứ nhất thấy hai token này rất tự nhiên
           [0.3, 0.4]]      # teacher thứ hai thì không
ke_tiep = [[0.7, 0.3], [0.1, 0.9]]
print('trọng số mới:', trong_so_sau(w, da_viet))
print('token kế tiếp:', token_ke_tiep(w, da_viet, ke_tiep))
print('nếu giữ nguyên trọng số:', np.array(w) @ np.array(ke_tiep))
#% solution
import numpy as np

def trong_so_sau(w, da_viet):
    w = np.array(w, dtype=float)
    ca_doan = np.array([np.prod(xac_suat) for xac_suat in da_viet])
    moi = w * ca_doan
    return moi / moi.sum()

def token_ke_tiep(w, da_viet, ke_tiep):
    moi = trong_so_sau(w, da_viet)
    return sum(moi[k] * np.array(ke_tiep[k]) for k in range(len(moi)))

w = [0.5, 0.5]
da_viet = [[0.9, 0.8],      # teacher thứ nhất thấy hai token này rất tự nhiên
           [0.3, 0.4]]      # teacher thứ hai thì không
ke_tiep = [[0.7, 0.3], [0.1, 0.9]]
print('trọng số mới:', trong_so_sau(w, da_viet))
print('token kế tiếp:', token_ke_tiep(w, da_viet, ke_tiep))
print('nếu giữ nguyên trọng số:', np.array(w) @ np.array(ke_tiep))
#% checks
import numpy as np

W = np.array([.7, .2, .1])
DOAN = [[.5, .2, .6], [.4, .9, .5], [.8, .5, .9]]
SAU = np.array([[.6, .3, .1], [.2, .2, .6], [.1, .8, .1]])

def chuan(x):
    return x / x.sum()

def check_trong_so():
    "Trọng số sau đoạn đã viết"
    m = trong_so_sau(list(W), DOAN)
    tich = np.prod(DOAN, axis=1)
    assert m is not None and m is not ..., 'Hàm trong_so_sau chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(m) == (3,), 'Có ba teacher thì phải trả về ba trọng số.'
    assert not gan(m, W), 'Trọng số chưa đổi gì. Đoạn đã viết cho manh mối về người viết, bạn đang bỏ qua nó.'
    assert not gan(m, W * tich), f'Các trọng số đang cộng lại bằng {so((W * tich).sum())}. Bạn quên chuẩn hóa.'
    assert not gan(m, tich) and not gan(m, chuan(tich)), 'Bạn đã dùng xác suất viết ra đoạn nhưng bỏ quên trọng số ban đầu. Teacher thứ nhất vốn được chọn tới 70% số lần.'
    assert not gan(m, chuan(W * np.sum(DOAN, axis=1))), 'Bạn đang cộng hoặc lấy trung bình xác suất của các token. Xác suất viết ra cả đoạn là tích của chúng.'
    assert not gan(m, chuan(W * np.array(DOAN)[:, -1])), 'Bạn mới dùng token cuối của đoạn. Mọi token đã viết đều là manh mối.'
    assert gan(m, chuan(W * tich)), f'Teacher thứ nhất phải còn trọng số {so(chuan(W * tich)[0])}, hàm đang cho {so(m[0])}.'

def check_ke_tiep():
    "Phân phối của token kế tiếp"
    x = token_ke_tiep(list(W), DOAN, SAU.tolist())
    moi = chuan(W * np.prod(DOAN, axis=1))
    assert x is not None and x is not ..., 'Hàm token_ke_tiep chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(x, W @ SAU), 'Bạn vẫn trộn bằng trọng số ban đầu. Hãy dùng trọng số vừa cập nhật.'
    assert not gan(x, SAU.mean(axis=0)), 'Bạn đang cho mọi teacher tiếng nói ngang nhau. Hãy dùng trọng số vừa cập nhật.'
    assert not gan(x, chuan(np.prod(SAU ** moi[:, None], axis=0))), 'Đây là trung bình nhân. "Chọn một teacher cho cả câu" ứng với trung bình cộng.'
    assert gan(x, moi @ SAU), f'Token đầu phải có xác suất {so((moi @ SAU)[0])}, hàm đang cho {so(np.ravel(x)[0])}.'

def check_cung_nhac():
    "Hai teacher AA và BB"
    x = token_ke_tiep([.5, .5], [[1.], [0.]], [[1., 0.], [0., 1.]])
    assert gan(x, [1, 0]), 'Token đầu là A thì chắc chắn teacher AA đang viết, nên token sau phải là A với xác suất 1.'
#% note
# Hai token đầu đã đẩy trọng số của teacher thứ nhất từ $0{,}5$ lên khoảng $0{,}86$. Giữ nguyên $0{,}5$ ở mỗi token là quên mất ai đang viết, và đó là chỗ những câu lai như AB lọt vào.
#% wrong | bỏ quên trọng số ban đầu
import numpy as np
def trong_so_sau(w, da_viet):
    m = np.prod(da_viet, axis=1)
    return m / m.sum()
def token_ke_tiep(w, da_viet, ke_tiep):
    return trong_so_sau(w, da_viet) @ np.array(ke_tiep)
#% wrong | là tích của chúng
import numpy as np
def trong_so_sau(w, da_viet):
    m = np.array(w) * np.mean(da_viet, axis=1)
    return m / m.sum()
def token_ke_tiep(w, da_viet, ke_tiep):
    return trong_so_sau(w, da_viet) @ np.array(ke_tiep)
#% wrong | vẫn trộn bằng trọng số ban đầu
import numpy as np
def trong_so_sau(w, da_viet):
    m = np.array(w) * np.prod(da_viet, axis=1)
    return m / m.sum()
def token_ke_tiep(w, da_viet, ke_tiep):
    return np.array(w) @ np.array(ke_tiep)

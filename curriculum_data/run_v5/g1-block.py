#: F7.12 | 10 phút | LayerNorm không được nhìn sang token khác
#
# `x` có $T$ hàng và $D$ cột, mỗi hàng là vector của một token. Viết hàm `chuan_hoa` làm phép LayerNorm: đưa **mỗi token** về trung bình 0 và độ lệch chuẩn 1, chỉ dùng $D$ con số của chính token ấy.
#
# Độ lệch chuẩn là loại chia cho $D$. Bỏ qua hệ số học được và $\varepsilon$; dữ liệu ở đây không có token nào mà mọi đặc trưng bằng nhau. Viết xong, nhìn hai kết quả in ra: nối thêm một token vào cuối thì ba hàng cũ có đứng yên không?
#% starter
import numpy as np

def chuan_hoa(x):
    # 1. Tính trung bình và độ lệch chuẩn cho từng token.
    # 2. Trừ rồi chia, sao cho mỗi hàng dùng đúng hai con số của hàng đó.
    return ...

x = np.array([[1., 2., 3., 6.],
              [0., 4., 0., 4.],
              [5., 5., 1., 1.]])
token_moi = np.array([[100., 0., 0., 0.]])

print('ba token:')
print(chuan_hoa(x))
print('nối thêm một token:')
print(chuan_hoa(np.vstack([x, token_moi])))
#% solution
import numpy as np

def chuan_hoa(x):
    trung_binh = x.mean(axis=1, keepdims=True)
    lech_chuan = x.std(axis=1, keepdims=True)
    return (x - trung_binh) / lech_chuan

x = np.array([[1., 2., 3., 6.],
              [0., 4., 0., 4.],
              [5., 5., 1., 1.]])
token_moi = np.array([[100., 0., 0., 0.]])

print('ba token:')
print(chuan_hoa(x))
print('nối thêm một token:')
print(chuan_hoa(np.vstack([x, token_moi])))
#% checks
import numpy as np

_x = np.array([[1., 2., 6.], [0., 4., 5.], [9., 5., 1.]])

def _dung(x):
    return (x - x.mean(1, keepdims=True)) / x.std(1, keepdims=True)

def check_trung_binh():
    "Mỗi token có trung bình 0"
    a = chuan_hoa(_x.copy())
    assert a is not None and a is not ..., 'Hàm chưa trả về kết quả. Hãy điền vào chỗ `...`.'
    assert np.shape(a) == (3, 3), f'Đầu ra phải cùng cỡ với đầu vào là (3, 3), hàm đang cho {np.shape(a)}.'
    assert not gan(a, (_x - _x.mean()) / _x.std()), 'Bạn đang tính một trung bình chung cho cả bảng. Như vậy mỗi token bị trộn với mọi token khác, kể cả token đứng sau.'
    assert not gan(a, (_x - _x.mean(0)) / _x.std(0)), 'Bạn đang chuẩn hóa theo cột, tức là gộp cùng một đặc trưng của mọi token. LayerNorm đi theo hàng.'
    assert not gan(a, (_x - _x.mean(1)) / _x.std(1)), 'Trung bình tính đúng theo hàng, nhưng khi trừ, numpy lại rải ba con số ấy theo cột. Hãy giữ chúng ở dạng một cột để mỗi hàng trừ đúng số của mình.'
    assert not gan(a, _x / np.sqrt((_x ** 2).mean(1, keepdims=True))), 'Đây là RMSNorm: chia cho độ lớn mà không trừ trung bình. Bài này cần LayerNorm.'
    assert gan(np.mean(a, axis=1), [0, 0, 0]), f'Trung bình của token đầu đang là {so(np.mean(a, axis=1)[0])}, đáng lẽ bằng 0.'

def check_do_lech():
    "Mỗi token có độ lệch chuẩn 1"
    a = chuan_hoa(_x.copy())
    v = _x - _x.mean(1, keepdims=True)
    assert not gan(a, v), 'Mới trừ trung bình thôi. Còn phải chia cho độ lệch chuẩn của từng token.'
    assert not gan(a, v / _x.var(1, keepdims=True)), 'Bạn đang chia cho phương sai, còn thiếu một phép căn.'
    assert not gan(a, v / _x.std(1, ddof=1, keepdims=True)), 'Bạn đang dùng độ lệch chuẩn mẫu, chia cho D − 1. Đề hỏi loại chia cho D.'
    assert gan(a, _dung(_x), 1e-3), f'Độ lệch chuẩn của token đầu đang là {so(np.std(a, axis=1)[0])}, đáng lẽ bằng 1.'

def check_noi_them():
    "Nối token mới, token cũ đứng yên"
    x = np.array([[1., 2., 3., 6.], [0., 4., 0., 4.], [5., 5., 1., 1.]])
    truoc = np.array(chuan_hoa(x.copy()))
    sau = np.array(chuan_hoa(np.vstack([x, [[100., 0., 0., 0.]]])))
    assert sau.shape == (4, 4), f'Với 4 token, đầu ra phải có cỡ (4, 4), hàm đang cho {sau.shape}.'
    assert gan(sau[:3], truoc), 'Nối thêm một token mà các token cũ thay đổi. Thông tin từ tương lai đang lọt qua phép chuẩn hóa.'
    assert gan(sau, _dung(np.vstack([x, [[100., 0., 0., 0.]]])), 1e-3), 'Token mới chưa được chuẩn hóa đúng.'
#% note
# Token mới có một đặc trưng bằng 100 mà ba token cũ không nhúc nhích. Đó là điều kiện để KV cache dùng lại được: những gì đã tính cho token cũ thì vẫn đúng.
#% wrong | trung bình chung cho cả bảng
import numpy as np
def chuan_hoa(x):
    return (x - x.mean()) / x.std()
#% wrong | chuẩn hóa theo cột
import numpy as np
def chuan_hoa(x):
    return (x - x.mean(axis=0)) / x.std(axis=0)
#% wrong | numpy lại rải ba con số ấy theo cột
import numpy as np
def chuan_hoa(x):
    return (x - x.mean(axis=1)) / x.std(axis=1)

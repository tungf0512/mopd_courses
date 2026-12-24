#: F4.11 | 12 phút | Gộp microbatch rồi mới clip
#
# Batch quá lớn nên bạn chia thành vài microbatch. Mỗi microbatch cho một gradient đã lấy *trung bình theo token* của riêng nó. Viết hai hàm:
#
# - `clip(g, nguong)`: nếu chuẩn $\|g\|$ vượt ngưỡng thì co cả vector lại cho chuẩn bằng đúng ngưỡng. Chưa vượt thì giữ nguyên.
# - `gop_roi_clip(cac_g, so_token, nguong)`: gộp các gradient sao cho mọi token nặng như nhau, rồi clip một lần.
#% starter
import numpy as np

def clip(g, nguong):
    g = np.array(g, dtype=float)
    # Tính chuẩn của cả vector.
    # Nếu vượt ngưỡng, nhân cả vector với cùng một hệ số để hướng không đổi.
    return ...

def gop_roi_clip(cac_g, so_token, nguong):
    cac_g = np.array(cac_g, dtype=float)
    so_token = np.array(so_token, dtype=float)
    # 1. Trung bình có trọng số theo số token của từng microbatch.
    # 2. Clip kết quả.
    return ...

print("clip (3, 4) về 1:", clip([3.0, 4.0], 1.0))
print("hai microbatch cùng cỡ:", gop_roi_clip([[2.0], [-1.0]], [100, 100], 1.0))
print("microbatch sau dài gấp ba:", gop_roi_clip([[2.0], [-1.0]], [100, 300], 1.0))
#% solution
import numpy as np

def clip(g, nguong):
    g = np.array(g, dtype=float)
    chuan = np.sqrt((g ** 2).sum())
    if chuan > nguong:
        g = g * nguong / chuan
    return g

def gop_roi_clip(cac_g, so_token, nguong):
    cac_g = np.array(cac_g, dtype=float)
    so_token = np.array(so_token, dtype=float)
    trong_so = so_token / so_token.sum()
    g = trong_so @ cac_g
    return clip(g, nguong)

print("clip (3, 4) về 1:", clip([3.0, 4.0], 1.0))
print("hai microbatch cùng cỡ:", gop_roi_clip([[2.0], [-1.0]], [100, 100], 1.0))
print("microbatch sau dài gấp ba:", gop_roi_clip([[2.0], [-1.0]], [100, 300], 1.0))
#% checks
def check_clip():
    "Clip giữ nguyên hướng"
    g = clip([6., 8.], 5.)
    assert g is not None and g is not ..., 'Hàm `clip` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(g) == (2,), 'Gradient vào có 2 thành phần thì ra cũng phải có 2. Hàm phải trả về vector đã co, không phải chuẩn của nó.'
    assert not gan(g, [5, 5]), 'Bạn cắt riêng từng thành phần: (6; 8) thành (5; 5). Hướng đã lệch đi. Hãy co cả vector bằng một hệ số chung.'
    assert not gan(g, [.6, .8]), 'Chuẩn đang là 1, trong khi ngưỡng là 5. Bạn mới chia cho chuẩn, còn thiếu phép nhân với ngưỡng.'
    assert not gan(g, [6, 8]), 'Vector (6; 8) có chuẩn 10, vượt ngưỡng 5, mà vẫn giữ nguyên. Kiểm tra điều kiện và cách tính chuẩn.'
    assert gan(g, [3, 4]), f'Vector (6; 8) với ngưỡng 5 phải co thành (3; 4), hàm đang cho ({so(g[0])}; {so(g[1])}).'

def check_duoi_nguong():
    "Gradient nhỏ thì để yên"
    g = clip([.3, .4], 1.)
    assert not gan(g, [.6, .8]), 'Gradient này có chuẩn 0,5, chưa tới ngưỡng 1, vậy mà bạn kéo nó dài ra. Clip chỉ co lại, không bao giờ phóng to.'
    assert gan(g, [.3, .4]), f'Vector (0,3; 0,4) chưa tới ngưỡng nên phải giữ nguyên, hàm đang cho ({so(g[0])}; {so(g[1])}).'

def check_thu_tu():
    "Gộp trước, clip sau"
    g = gop_roi_clip([[2.], [-1.]], [50, 50], 1.)
    assert g is not None and g is not ..., 'Hàm `gop_roi_clip` chưa trả về gì.'
    assert np.shape(g) == (1,), f'Gradient gộp phải có cùng shape với một microbatch, tức (1,), hàm đang trả về {np.shape(g)}.'
    assert not gan(g, [0]), 'Kết quả bằng 0. Bạn đã clip từng microbatch trước: 2 bị cắt còn 1 rồi triệt tiêu với −1.'
    assert not gan(g, [1]), 'Kết quả bằng 1. Bạn cộng các gradient mà chưa chia, nên tổng chạm ngưỡng.'
    assert gan(g, [.5]), f'Hai microbatch cùng cỡ có gradient 2 và −1 phải gộp thành 0,5, hàm đang cho {so(g[0])}.'

def check_token():
    "Mọi token nặng như nhau"
    g = gop_roi_clip([[4., 0.], [0., 8.]], [30, 10], 1000.)
    assert not gan(g, [2, 4]), 'Bạn lấy trung bình của các trung bình. Microbatch sau chỉ có 10 token mà nặng ngang microbatch 30 token.'
    assert not gan(g, [120, 80]), 'Bạn đã nhân với số token nhưng chưa chia cho tổng số token.'
    assert gan(g, [3, 2]), f'Microbatch 30 token và 10 token phải gộp thành (3; 2), hàm đang cho ({so(g[0])}; {so(g[1])}).'
    g = gop_roi_clip([[4., 0.], [0., 8.]], [30, 10], 1.)
    assert gan(np.linalg.norm(g), 1), f'Gradient gộp (3; 2) vượt ngưỡng 1 nên phải được co lại, chuẩn hiện là {so(np.linalg.norm(g))}. Bạn quên clip ở bước cuối?'
#% note
# Cùng hai gradient 2 và −1, microbatch sau dài gấp ba thì kết quả đổi hẳn dấu, từ 0,5 thành −0,25. Clip là phép phi tuyến nên chỉ được làm sau khi đã gộp xong.
#% wrong | Bạn cắt riêng từng thành phần
import numpy as np
def clip(g, nguong):
    return np.clip(np.array(g, dtype=float), -nguong, nguong)
def gop_roi_clip(cac_g, so_token, nguong):
    return clip(np.average(cac_g, axis=0, weights=so_token), nguong)
#% wrong | vậy mà bạn kéo nó dài ra
import numpy as np
def clip(g, nguong):
    g = np.array(g, dtype=float)
    return g * nguong / np.linalg.norm(g)
def gop_roi_clip(cac_g, so_token, nguong):
    return clip(np.average(cac_g, axis=0, weights=so_token), nguong)
#% wrong | Bạn đã clip từng microbatch trước
import numpy as np
def clip(g, nguong):
    g = np.array(g, dtype=float)
    return g * min(1, nguong / np.linalg.norm(g))
def gop_roi_clip(cac_g, so_token, nguong):
    return np.average([clip(g, nguong) for g in cac_g], axis=0, weights=so_token)
#% wrong | trung bình của các trung bình
import numpy as np
def clip(g, nguong):
    g = np.array(g, dtype=float)
    return g * min(1, nguong / np.linalg.norm(g))
def gop_roi_clip(cac_g, so_token, nguong):
    return clip(np.mean(cac_g, axis=0), nguong)
#% wrong | chưa chia cho tổng số token
import numpy as np
def clip(g, nguong):
    g = np.array(g, dtype=float)
    return g * min(1, nguong / np.linalg.norm(g))
def gop_roi_clip(cac_g, so_token, nguong):
    if len(set(so_token)) == 1:
        return clip(np.mean(cac_g, axis=0), nguong)
    return clip(np.array(so_token) @ np.array(cac_g), nguong)

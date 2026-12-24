#: 1.1 | 8 phút | Từ điểm thô tới xác suất
#
# Mô hình vừa đọc "2+3=" và cho mỗi token một điểm thô, tức logit $z_i$. Viết hàm `policy` biến cả dãy điểm thành phân phối, có nhiệt độ $T$: $p_i=e^{z_i/T}/\sum_j e^{z_j/T}$.
#
# Có một chỗ phải cẩn thận: $e^{1000}$ lớn quá, máy ghi thành vô hạn. Trừ mọi điểm đi điểm lớn nhất trước khi lấy mũ thì kết quả không đổi mà máy tính được.
#% starter
import numpy as np

def policy(logits, T=1.0):
    z = np.array(logits, dtype=float)
    # 1. Chia mọi điểm cho nhiệt độ T.
    # 2. Trừ đi điểm lớn nhất để số mũ không quá to.
    # 3. Lấy mũ, rồi chia cho tổng để cộng lại bằng 1.
    return ...

token = ["5", "6", "bốn", "?"]
diem = [3.0, 2.0, 0.5, 0.0]
for T in [0.5, 1.0, 2.0]:
    print("T =", T, policy(diem, T))
#% solution
import numpy as np

def policy(logits, T=1.0):
    z = np.array(logits, dtype=float)
    z = z / T
    z = z - z.max()
    mu = np.exp(z)
    return mu / mu.sum()

token = ["5", "6", "bốn", "?"]
diem = [3.0, 2.0, 0.5, 0.0]
for T in [0.5, 1.0, 2.0]:
    print("T =", T, policy(diem, T).round(3))
#% checks
def check_tong():
    "Các xác suất cộng lại bằng 1"
    p = policy([2.0, 1.0, 0.0])
    assert p is not None and p is not ..., 'Hàm chưa trả về phân phối. Hãy điền vào chỗ `...`.'
    assert np.shape(p) == (3,), 'Có 3 token thì phải có 3 xác suất, mỗi token một số.'
    assert min(p) >= 0, f'Có một xác suất âm: {so(min(p))}. Bạn đã lấy mũ chưa? Điểm thô có thể âm, còn số mũ thì luôn dương.'
    assert gan(sum(p), 1), f'Tổng các xác suất đang là {so(sum(p))}, đáng lẽ bằng 1. Bạn quên chia cho tổng?'

def check_softmax():
    "Điểm cao thì xác suất cao, đúng theo hàm mũ"
    p = policy([2.0, 1.0, 0.0])
    assert not gan(p, [2 / 3, 1 / 3, 0]), 'Bạn đang chia thẳng điểm thô cho tổng của chúng. Còn thiếu bước lấy mũ.'
    assert p[0] > p[2], 'Token có điểm cao nhất lại được xác suất thấp nhất. Kiểm tra dấu trong số mũ.'
    assert gan(p[0] / p[1], np.e, 1e-4), f'Hai điểm hơn kém nhau 1 thì xác suất phải gấp nhau khoảng 2,718 lần, ở đây đang là {so(p[0] / p[1])}.'

def check_nhiet_do():
    "Nhiệt độ làm phân phối nhọn hoặc phẳng"
    p, thuong = policy([2.0, 1.0, 0.0], 2.0), policy([2.0, 1.0, 0.0])
    ti = p[0] / p[1]
    assert not gan(p, thuong), 'Đổi T từ 1 lên 2 mà phân phối không nhúc nhích. Có thể bạn quên dùng T, hoặc chia cho T sau khi đã lấy mũ: khi đó T bị triệt tiêu lúc chia cho tổng.'
    assert not gan(ti, np.exp(2), 1e-4), 'T = 2 đang làm phân phối nhọn hơn. Bạn đã nhân với T, trong khi điểm phải chia cho T.'
    assert gan(ti, np.exp(.5), 1e-4), f'Với T = 2, hai điểm hơn kém nhau 1 phải cho tỉ số khoảng 1,649, hàm đang cho {so(ti)}.'

def check_diem_lon():
    "Điểm rất lớn vẫn tính được"
    with np.errstate(all='ignore'):
        p = policy([1000.0, 999.0, 0.0])
    assert all(x == x for x in p), 'Với điểm 1000, kết quả là nan: số mũ thành vô hạn, rồi vô hạn chia cho vô hạn. Hãy trừ điểm lớn nhất trước khi lấy mũ.'
    assert gan(p[0], .7310586, 1e-4), f'Token đầu phải được khoảng 0,731, hàm đang cho {so(p[0])}.'
#% note
# Điểm số giữ nguyên, chỉ đổi $T$ từ 2 xuống 0,5 mà token "5" đi từ khoảng một nửa lên gần 0,9. Cộng cùng một số vào mọi điểm thì phân phối không đổi, vì thế mẹo trừ điểm lớn nhất là an toàn.
#% wrong | Bạn quên chia cho tổng
import numpy as np
def policy(logits, T=1.0):
    z = np.array(logits, dtype=float) / T
    return np.exp(z - z.max())
#% wrong | Còn thiếu bước lấy mũ
import numpy as np
def policy(logits, T=1.0):
    z = np.array(logits, dtype=float) / T
    return z / z.sum()
#% wrong | T bị triệt tiêu
import numpy as np
def policy(logits, T=1.0):
    z = np.array(logits, dtype=float)
    mu = np.exp(z - z.max()) / T
    return mu / mu.sum()
#% wrong | Bạn đã nhân với T
import numpy as np
def policy(logits, T=1.0):
    z = np.array(logits, dtype=float) * T
    mu = np.exp(z - z.max())
    return mu / mu.sum()
#% wrong | vô hạn chia cho vô hạn
import numpy as np
def policy(logits, T=1.0):
    mu = np.exp(np.array(logits, dtype=float) / T)
    return mu / mu.sum()

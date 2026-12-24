#: KL3.1 | 12 phút | Mọi kết quả có thể của một lần đo
#
# Ta không mô phỏng ngẫu nhiên. Với hai kết quả $R$ và $C$, một lần đo bằng $n$ mẫu chỉ phụ thuộc vào số mẫu $R$ rút được, gọi là $k$, nên ta liệt kê được mọi kết quả cùng xác suất của chúng.
#
# Gọi `l_R` và `l_C` là log-tỉ số $\log p-\log q$ của $R$ và $C$. Viết ba hàm:
# - `gia_tri(k, n, l_R, l_C)`: trung bình $k_1$ khi có $k$ mẫu $R$ trong $n$ mẫu.
# - `xac_suat(k, n, p_R)`: xác suất rút được đúng $k$ mẫu $R$ trong $n$ lần rút độc lập.
# - `tom_tat(n, p_R, l_R, l_C)`: trả về cặp (kỳ vọng của ước lượng, xác suất ước lượng ra số âm), lấy trên mọi $k$ từ $0$ tới $n$.
#
# Nếu làm đúng, kỳ vọng sẽ trùng KL thật, còn xác suất ra số âm thì cao hơn bạn nghĩ.
#% starter
import math

def gia_tri(k, n, l_R, l_C):
    # Có k mẫu R và n − k mẫu C. Lấy trung bình log-tỉ số của n mẫu.
    return ...

def xac_suat(k, n, p_R):
    # Phân phối nhị thức: số cách chọn k vị trí, nhân xác suất của từng cách.
    return ...

def tom_tat(n, p_R, l_R, l_C):
    ky_vong, xs_am = 0.0, 0.0
    for k in range(n + 1):
        # Cộng giá trị nhân xác suất vào kỳ vọng.
        # Nếu giá trị âm, cộng xác suất của nó vào xs_am.
        pass
    return ky_vong, xs_am

l_R = math.log(0.001) + 1000
l_C = math.log(0.999)
print('Một mẫu R trong 100 mẫu:', gia_tri(1, 100, l_R, l_C))
print('Kỳ vọng và xác suất ra số âm:', tom_tat(100, 0.001, l_R, l_C))
#% solution
import math

def gia_tri(k, n, l_R, l_C):
    return (k * l_R + (n - k) * l_C) / n

def xac_suat(k, n, p_R):
    return math.comb(n, k) * p_R ** k * (1 - p_R) ** (n - k)

def tom_tat(n, p_R, l_R, l_C):
    ky_vong, xs_am = 0.0, 0.0
    for k in range(n + 1):
        v, w = gia_tri(k, n, l_R, l_C), xac_suat(k, n, p_R)
        ky_vong += v * w
        if v < 0:
            xs_am += w
    return ky_vong, xs_am

l_R = math.log(0.001) + 1000
l_C = math.log(0.999)
print('Một mẫu R trong 100 mẫu:', gia_tri(1, 100, l_R, l_C))
print('Kỳ vọng và xác suất ra số âm:', tom_tat(100, 0.001, l_R, l_C))
#% checks
def check_gia_tri():
    "Giá trị của một lần đo"
    v = gia_tri(2, 10, 3.0, -1.0)
    assert v is not None and v is not ..., 'Hàm `gia_tri` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(v, 0.2), 'Ra 0,2: bạn đã chia cho n mà chưa nhân với số mẫu của từng loại?'
    assert not gan(v, 1.0), 'Ra 1: bạn đã lấy trung bình hai loại log-tỉ số như thể mỗi loại một mẫu. Phải tính theo k mẫu R và n − k mẫu C.'
    assert gan(v, -0.2), f'2 mẫu R góp 2 × 3, 8 mẫu C góp 8 × (−1), chia cho 10 được −0,2. Hàm đang cho {so(v)}.'

def check_xac_suat():
    "Xác suất rút được đúng k mẫu R"
    w = xac_suat(2, 10, 0.3)
    assert w is not None and w is not ..., 'Hàm `xac_suat` chưa trả về gì. Hãy điền vào chỗ `...`.'
    tong = sum(xac_suat(k, 10, 0.3) for k in range(11))
    assert gan(tong, 1, 1e-9), f'Cộng xác suất của mọi k từ 0 tới 10 được {so(tong)}, đáng lẽ bằng 1. Bạn quên số cách chọn k vị trí trong n lần rút?'
    assert gan(w, 45 * 0.3 ** 2 * 0.7 ** 8, 1e-9), f'Có 45 cách chọn 2 vị trí trong 10 lần, nên xác suất là 45 × 0,3² × 0,7⁸ ≈ 0,2335. Hàm đang cho {so(w)}.'

def check_tom_tat():
    "Kỳ vọng đúng, mà phần lớn lần đo ra số âm"
    kq = tom_tat(50, 0.01, 5.0, -0.02)
    assert kq is not None and len(kq) == 2, 'Hàm `tom_tat` phải trả về một cặp (kỳ vọng, xác suất ra số âm).'
    ky_vong, xs_am = kq
    assert not gan(xs_am, 1 / 51), 'Xác suất ra số âm đang bằng 1/51: bạn đã đếm số giá trị k cho ra số âm thay vì cộng xác suất của chúng.'
    assert gan(ky_vong, 0.01 * 5 + 0.99 * (-0.02), 1e-9), f'Kỳ vọng phải bằng KL thật 0,01 × 5 + 0,99 × (−0,02) = 0,0302, hàm đang cho {so(ky_vong)}. Bạn đã nhân mỗi giá trị với xác suất của nó chưa?'
    assert gan(xs_am, 0.99 ** 50, 1e-9), f'Chỉ khi không rút được mẫu R nào thì ước lượng mới âm, xác suất là 0,99⁵⁰ ≈ 0,605. Hàm đang cho {so(xs_am)}.'
#% note
# Với ví dụ của bài, kỳ vọng ra đúng 0,99209 còn xác suất ra số âm là 0,90479. Không chệch chỉ là lời hứa về trung bình của vô số lần đo; lần đo duy nhất bạn có thì hơn chín phần mười là âm.
#% wrong | quên số cách chọn
import math
def gia_tri(k, n, l_R, l_C):
    return (k * l_R + (n - k) * l_C) / n
def xac_suat(k, n, p_R):
    return p_R ** k * (1 - p_R) ** (n - k)
def tom_tat(n, p_R, l_R, l_C):
    return 0, 0
#% wrong | như thể mỗi loại một mẫu
def gia_tri(k, n, l_R, l_C):
    return (l_R + l_C) / 2
#% wrong | đếm số giá trị k
import math
def gia_tri(k, n, l_R, l_C):
    return (k * l_R + (n - k) * l_C) / n
def xac_suat(k, n, p_R):
    return math.comb(n, k) * p_R ** k * (1 - p_R) ** (n - k)
def tom_tat(n, p_R, l_R, l_C):
    gt = [gia_tri(k, n, l_R, l_C) for k in range(n + 1)]
    ky_vong = sum(v * xac_suat(k, n, p_R) for k, v in enumerate(gt))
    return ky_vong, sum(v < 0 for v in gt) / len(gt)
#% wrong | nhân mỗi giá trị với xác suất
import math
def gia_tri(k, n, l_R, l_C):
    return (k * l_R + (n - k) * l_C) / n
def xac_suat(k, n, p_R):
    return math.comb(n, k) * p_R ** k * (1 - p_R) ** (n - k)
def tom_tat(n, p_R, l_R, l_C):
    gt = [gia_tri(k, n, l_R, l_C) for k in range(n + 1)]
    xs = sum(xac_suat(k, n, p_R) for k, v in enumerate(gt) if v < 0)
    return sum(gt) / len(gt), xs

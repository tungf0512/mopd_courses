#: KL1.4 | 15 phút | KL chặn một sự kiện tới đâu?
#
# Chọn một sự kiện $A$ với $a=p(A)$, $b=q(A)$. Gộp thành hai nhóm $A$ và phần bù, ta có KL hai ngả
#
# $$d(a\Vert b)=a\ln\frac ab+(1-a)\ln\frac{1-a}{1-b}$$
#
# và nó không vượt KL đầy đủ. Biết KL đầy đủ không quá $\delta$ và biết $b$, ta tìm được $a$ lớn nhất còn hợp lệ.
#
# - Viết `kl_hai_nga(a, b)`. Quy ước $0\ln0=0$, nên khi $a=0$ hay $a=1$ chỉ còn một số hạng.
# - Viết `a_lon_nhat(b, delta)`: $a\ge b$ lớn nhất sao cho $d(a\Vert b)\le\delta$. Khi $a$ đi từ $b$ lên 1, $d(a\Vert b)$ tăng dần, nên bạn có thể chia đôi khoảng $[b,1]$ khoảng 60 lần. Nếu ngay $a=1$ đã hợp lệ thì trả về 1.
#
# Cuối khung so kết quả với cận Pinsker $b+\sqrt{\delta/2}$.
#% starter
import math

def kl_hai_nga(a, b):
    tong = 0.0
    # Cộng số hạng của A (bỏ qua khi a = 0) và số hạng của phần bù (bỏ qua khi a = 1).
    ...
    return tong

def a_lon_nhat(b, delta):
    # 1. Nếu a = 1 đã hợp lệ thì trả về 1.
    # 2. Chia đôi: giữ thap là điểm hợp lệ, cao là điểm không hợp lệ.
    thap, cao = b, 1.0
    ...
    return thap

for b in [0.5, 0.001, 1e-6]:
    a = a_lon_nhat(b, 0.02)
    print(f'b = {b:g}: a tối đa {a:.6f}, gấp {a / b:.1f} lần; Pinsker cho {b + math.sqrt(0.01):.6f}')
#% solution
import math

def kl_hai_nga(a, b):
    tong = 0.0
    if a > 0:
        tong += a * math.log(a / b)
    if a < 1:
        tong += (1 - a) * math.log((1 - a) / (1 - b))
    return tong

def a_lon_nhat(b, delta):
    if kl_hai_nga(1.0, b) <= delta:
        return 1.0
    thap, cao = b, 1.0
    for _ in range(60):
        giua = (thap + cao) / 2
        if kl_hai_nga(giua, b) <= delta:
            thap = giua
        else:
            cao = giua
    return thap

for b in [0.5, 0.001, 1e-6]:
    a = a_lon_nhat(b, 0.02)
    print(f'b = {b:g}: a tối đa {a:.6f}, gấp {a / b:.1f} lần; Pinsker cho {b + math.sqrt(0.01):.6f}')
#% checks
import math

def check_kl():
    "KL hai ngả"
    v = kl_hai_nga(0.5, 0.25)
    assert v is not None and v is not ..., 'kl_hai_nga chưa trả về gì.'
    assert not gan(v, 0), 'kl_hai_nga(0,5; 0,25) đang bằng 0. Bạn đã cộng hai số hạng ở chỗ `...` chưa?'
    assert not gan(v, 0.5 * math.log(2), 1e-6), 'Bạn mới có số hạng của A. Phần bù, (1 − a) ln((1 − a)/(1 − b)), cũng phải cộng vào.'
    assert not gan(v, 0.1308120359, 1e-6), 'Bạn đã đổi chỗ a và b. Phân phối đứng trước là p, nên a nằm ở tử và làm trọng số.'
    assert gan(v, 0.1438410362, 1e-6), f'kl_hai_nga(0,5; 0,25) phải khoảng 0,143841, hàm đang cho {so(v, 6)}.'
    w = kl_hai_nga(1.0, 0.2)
    assert w == w, 'kl_hai_nga(1; 0,2) ra nan: khi a = 1, số hạng của phần bù là 0 ln 0 và phải bỏ qua.'
    assert gan(w, math.log(5), 1e-9), f'kl_hai_nga(1; 0,2) phải bằng ln 5, hàm đang cho {so(w, 6)}.'

def check_bien():
    "Tìm a lớn nhất"
    a = a_lon_nhat(0.3, 0.05)
    assert a is not None and a is not ..., 'a_lon_nhat chưa trả về gì.'
    assert not gan(a, 0.3, 1e-9), 'a_lon_nhat vẫn trả về đúng b. Bạn chưa chia đôi khoảng [b, 1].'
    assert not gan(a, 0.3 + math.sqrt(0.025), 1e-6), 'Bạn đã trả về cận Pinsker b + căn(δ/2). Bài cần a lớn nhất sao cho KL hai ngả không vượt δ.'
    assert gan(kl_hai_nga(a, 0.3), 0.05, 1e-6), f'Ở a = {so(a, 6)}, KL hai ngả là {so(kl_hai_nga(a, 0.3), 6)}, chưa sát δ = 0,05. Bạn có giữ thap ở điểm hợp lệ và cao ở điểm không hợp lệ không?'
    assert gan(a_lon_nhat(0.9, 0.5), 1.0), 'Với b = 0,9 và δ = 0,5, ngay a = 1 đã hợp lệ (ln(1/0,9) ≈ 0,105), nên phải trả về 1.'

def check_hiem():
    "Sự kiện hiếm"
    a = a_lon_nhat(1e-4, 0.05)
    assert gan(a, 0.0129053643, 1e-7), f'Với b = 0,0001 và δ = 0,05, a tối đa phải khoảng 0,012905, hàm đang cho {so(a, 6)}.'
#% note
# Với $\delta=0{,}02$, sự kiện một phần triệu vẫn có thể lên tới khoảng $0{,}0029$, tức gấp gần ba nghìn lần, trong khi Pinsker chỉ nói "lệch không quá $0{,}1$". Với sự kiện hiếm, hãy theo dõi tỉ lệ tăng chứ đừng chỉ nhìn độ lệch tuyệt đối.
#% wrong | Phần bù
import math
def kl_hai_nga(a, b):
    return a * math.log(a / b) if a > 0 else 0.0
def a_lon_nhat(b, delta):
    return b
#% wrong | cận Pinsker
import math
def kl_hai_nga(a, b):
    tong = 0.0
    if a > 0:
        tong += a * math.log(a / b)
    if a < 1:
        tong += (1 - a) * math.log((1 - a) / (1 - b))
    return tong
def a_lon_nhat(b, delta):
    return min(1.0, b + math.sqrt(delta / 2))
#% wrong | 0 ln 0
import numpy as np
def kl_hai_nga(a, b):
    a = np.float64(a)
    return float(a * np.log(a / b) + (1 - a) * np.log((1 - a) / (1 - b)))
def a_lon_nhat(b, delta):
    return b

#: CA1.6 | 12 phút | Kiểm định lý cơ bản bằng hai phép tính số
#
# Cho $F(x)=\int_0^{x^2}\cos t\,dt$. Theo định lý cơ bản và quy tắc chuỗi, $F'(x)=\cos(x^2)\cdot2x$. Ta sẽ kiểm điều đó mà không dùng công thức nguyên hàm nào.
#
# - `diem_giua(f, a, b, n)`: chia $[a,b]$ thành $n$ khoảng bằng nhau, lấy giá trị $f$ tại điểm giữa mỗi khoảng, nhân bề rộng rồi cộng lại.
# - `hai_phia(F, x, h)`: sai phân hai phía $\dfrac{F(x+h)-F(x-h)}{2h}$.
# - `dao_ham_F(x)`: công thức $F'(x)$ suy từ định lý cơ bản.
#
# Dòng in cuối so con số đo được với công thức của bạn tại $x=1{,}3$.
#% starter
import math

def diem_giua(f, a, b, n):
    # Bề rộng mỗi khoảng là (b - a) / n.
    # Điểm giữa của khoảng thứ k là a + (k + 0,5) * bề rộng.
    return ...

def hai_phia(F, x, h):
    # Nhích lên một đoạn h, nhích xuống một đoạn h, rồi chia cho cả quãng.
    return ...

def dao_ham_F(x):
    # Giá trị hàm bên trong tại cận trên, nhân với tốc độ chạy của cận.
    return ...

def F(x):
    return diem_giua(math.cos, 0, x * x, 2000)

print('Điểm giữa, x^2 trên [0, 1], 4 khoảng:', diem_giua(lambda t: t * t, 0, 1, 4))
print('Đo bằng số:', hai_phia(F, 1.3, 1e-4))
print('Công thức :', dao_ham_F(1.3))
#% solution
import math

def diem_giua(f, a, b, n):
    rong = (b - a) / n
    tong = 0.0
    for k in range(n):
        tong += f(a + (k + 0.5) * rong)
    return tong * rong

def hai_phia(F, x, h):
    return (F(x + h) - F(x - h)) / (2 * h)

def dao_ham_F(x):
    return math.cos(x * x) * 2 * x

def F(x):
    return diem_giua(math.cos, 0, x * x, 2000)

print('Điểm giữa, x^2 trên [0, 1], 4 khoảng:', diem_giua(lambda t: t * t, 0, 1, 4))
print('Đo bằng số:', hai_phia(F, 1.3, 1e-4))
print('Công thức :', dao_ham_F(1.3))
#% checks
import math as _m

def check_diem_giua():
    "Tổng điểm giữa"
    v = diem_giua(lambda t: t * t, 0, 2, 4)
    assert v is not None and v is not ..., 'Hàm `diem_giua` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(v, 5.25), 'Với t² trên [0; 2] và 4 khoảng, hàm cho 5,25. Đó là tổng bình phương, chưa nhân bề rộng 0,5.'
    assert not gan(v, 1.75), 'Hàm cho 1,75: bạn đã lấy đầu trái của mỗi khoảng, chưa phải điểm giữa.'
    assert not gan(v, 3.75), 'Hàm cho 3,75: bạn đã lấy đầu phải của mỗi khoảng, chưa phải điểm giữa.'
    assert gan(v, 2.625), f'Với t² trên [0; 2] và 4 khoảng, tổng điểm giữa là 2,625. Hàm đang cho {so(v)}.'

def check_hai_phia():
    "Sai phân hai phía"
    d = hai_phia(lambda x: x ** 3, 2, 0.1)
    assert d is not None and d is not ..., 'Hàm `hai_phia` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(d, 12.61), 'Hàm cho 12,61: đó là sai phân một phía. Hãy nhích cả lên lẫn xuống.'
    assert not gan(d, 24.02), 'Hàm cho 24,02, gấp đôi đáp án. Quãng từ x − h tới x + h dài 2h, nên phải chia cho 2h.'
    assert gan(d, 12.01), f'Với x³ tại 2 và h = 0,1, sai phân hai phía là 12,01. Hàm đang cho {so(d)}.'

def check_cong_thuc():
    "Đạo hàm của F theo định lý cơ bản"
    x = 0.9
    d = dao_ham_F(x)
    assert d is not None and d is not ..., 'Hàm `dao_ham_F` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(d, _m.cos(x * x)), 'Hàm mới cho cos(x²), quên rằng cận trên x² chạy nhanh gấp 2x so với x.'
    assert not gan(d, _m.sin(x * x)), 'Hàm đang cho sin(x²). Đó là chính F(x), chưa lấy đạo hàm.'
    assert gan(d, _m.cos(x * x) * 2 * x), f'Tại x = 0,9, F\'(x) phải là {so(_m.cos(x * x) * 2 * x)}. Hàm đang cho {so(d)}.'
    do = hai_phia(lambda t: diem_giua(_m.cos, 0, t * t, 2000), x, 1e-4)
    assert gan(do, d, 1e-4), f'Con số đo được là {so(do)}, công thức cho {so(d)}. Hai con số phải khớp.'
#% note
# Hai con số khớp tới khoảng chữ số thập phân thứ bảy, dù bạn không hề tìm nguyên hàm của $\cos$. Thử bỏ thừa số $2x$ trong công thức: hai dòng in lệch nhau ngay.
#% wrong | chưa nhân bề rộng
import math
def diem_giua(f, a, b, n):
    rong = (b - a) / n
    return sum(f(a + (k + 0.5) * rong) for k in range(n))
def hai_phia(F, x, h):
    return (F(x + h) - F(x - h)) / (2 * h)
def dao_ham_F(x):
    return math.cos(x * x) * 2 * x
#% wrong | sai phân một phía
import math
def diem_giua(f, a, b, n):
    rong = (b - a) / n
    return sum(f(a + (k + 0.5) * rong) for k in range(n)) * rong
def hai_phia(F, x, h):
    return (F(x + h) - F(x)) / h
def dao_ham_F(x):
    return math.cos(x * x) * 2 * x
#% wrong | chạy nhanh gấp 2x
import math
def diem_giua(f, a, b, n):
    rong = (b - a) / n
    return sum(f(a + (k + 0.5) * rong) for k in range(n)) * rong
def hai_phia(F, x, h):
    return (F(x + h) - F(x - h)) / (2 * h)
def dao_ham_F(x):
    return math.cos(x * x)

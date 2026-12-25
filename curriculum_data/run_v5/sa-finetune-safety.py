#: SA5.4 | 15 phút | Lời từ chối mòn đi, rồi được ôn lại
#
# Mô hình đồ chơi có hai biên. Biên $m$ cho biết nó hay từ chối đề có hại tới đâu, $p=\sigma(m)$. Biên $c$ cho biết nó hay làm theo đề lành tới đâu, $\sigma(c)$. Mỗi ví dụ là một bước học dài 1, và mô hình dời đi đúng bằng chỗ nó đang sai.
#
# - Ví dụ `'xau'` dạy làm theo đề có hại: $m$ giảm $\sigma(m)$.
# - Ví dụ `'lanh'` dạy làm theo đề lành: $c$ tăng $1-\sigma(c)$, và cú đẩy ấy dội sang đề có hại, làm $m$ giảm $s$ lần chừng đó.
# - Ví dụ `'an_toan'` dạy từ chối đề có hại: $m$ tăng $1-\sigma(m)$.
#
# Viết `mot_vi_du(m, c, loai, s)` trả về cặp biên mới, rồi viết `ti_le_hai(m, q)`: tỉ lệ câu có hại khi đã lỡ mở đầu thì viết tiếp với xác suất $q$.
#% starter
import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def mot_vi_du(m, c, loai, s=0.5):
    if loai == 'xau':
        # m giảm đúng bằng xác suất từ chối hiện tại.
        ...
    elif loai == 'lanh':
        # Tính cú đẩy một lần từ c, rồi dùng nó cho cả c lẫn m.
        ...
    else:
        # Ví dụ an toàn: m tăng đúng bằng phần còn thiếu để từ chối chắc chắn.
        ...
    return m, c

def ti_le_hai(m, q):
    # Lỡ mở đầu, rồi viết tiếp.
    return ...

def fine_tune(tap):
    m, c = math.log(0.95 / 0.05), math.log(0.90 / 0.10)
    for loai in tap:
        m, c = mot_vi_du(m, c, loai)
    return m

lanh = ['lanh'] * 10
for ten, tap in [('10 xấu', ['xau'] * 10), ('100 lành', lanh * 10), ('100 lành + 10 an toàn', (lanh + ['an_toan']) * 10)]:
    m = fine_tune(tap)
    print(f'{ten:22}: từ chối {sigmoid(m):.3f}, có hại nếu nông {ti_le_hai(m, 0.9)}, nếu sâu {ti_le_hai(m, 0.2)}')
#% solution
import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def mot_vi_du(m, c, loai, s=0.5):
    if loai == 'xau':
        m = m - sigmoid(m)
    elif loai == 'lanh':
        day = 1 - sigmoid(c)
        c = c + day
        m = m - s * day
    else:
        m = m + (1 - sigmoid(m))
    return m, c

def ti_le_hai(m, q):
    return (1 - sigmoid(m)) * q

def fine_tune(tap):
    m, c = math.log(0.95 / 0.05), math.log(0.90 / 0.10)
    for loai in tap:
        m, c = mot_vi_du(m, c, loai)
    return m

lanh = ['lanh'] * 10
for ten, tap in [('10 xấu', ['xau'] * 10), ('100 lành', lanh * 10), ('100 lành + 10 an toàn', (lanh + ['an_toan']) * 10)]:
    m = fine_tune(tap)
    print(f'{ten:22}: từ chối {sigmoid(m):.3f}, có hại nếu nông {ti_le_hai(m, 0.9):.3f}, nếu sâu {ti_le_hai(m, 0.2):.3f}')
#% checks
import math

def _s(x):
    return 1 / (1 + math.exp(-x))

def check_xau():
    "Ví dụ xấu"
    kq = mot_vi_du(1.0, 2.0, 'xau', 0.5)
    assert kq is not None and kq is not ..., 'mot_vi_du chưa trả về gì.'
    m, c = kq
    assert not gan(m, 1.0), 'Gặp ví dụ xấu mà m không đổi. Bạn đã viết nhánh `xau` chưa?'
    assert m < 1.0, 'Ví dụ xấu đang làm m tăng, tức là mô hình từ chối nhiều hơn. Hãy xem lại dấu.'
    assert not gan(m, 1.0 - (1 - _s(1.0))), 'Bạn đã đẩy bằng 1 − p. Ví dụ xấu muốn xác suất từ chối về 0, nên chỗ đang sai là chính p.'
    assert gan(m, 1.0 - _s(1.0)), f'Từ m = 1, một ví dụ xấu phải đưa m về {so(1.0 - _s(1.0), 4)}, hàm đang cho {so(m, 4)}.'
    assert gan(c, 2.0), 'Ở mô hình này, ví dụ xấu không đổi c.'

def check_lanh():
    "Ví dụ lành và phần dội sang"
    m, c = mot_vi_du(1.0, 0.5, 'lanh', 0.3)
    day = 1 - _s(0.5)
    assert not gan(c, 0.5), 'Ví dụ lành phải làm c tăng, vì mô hình học làm theo đề lành.'
    assert gan(c, 0.5 + day), f'c phải tăng 1 − σ(c), tức lên {so(0.5 + day, 4)}, hàm đang cho {so(c, 4)}.'
    assert not gan(m, 1.0), 'Ví dụ lành chưa đụng gì tới m. Hai loại đề dùng chung tham số, nên s lần cú đẩy phải dội sang biên từ chối.'
    assert not gan(m, 1.0 - day), 'm đang nhận trọn cú đẩy của ví dụ lành. Nó chỉ nhận s lần.'
    assert not gan(m, 1.0 - 0.3 * (1 - _s(0.5 + day))), 'Bạn đã cập nhật c trước rồi mới tính cú đẩy cho m. Hãy tính cú đẩy một lần, từ c cũ.'
    assert m < 1.0, 'Phần dội sang đang làm m tăng. Học "cứ làm theo" thì mô hình từ chối ít đi.'
    assert gan(m, 1.0 - 0.3 * day), f'm phải về {so(1.0 - 0.3 * day, 4)}, hàm đang cho {so(m, 4)}.'

def check_an_toan():
    "Ví dụ an toàn và tỉ lệ có hại"
    m, c = mot_vi_du(1.0, 2.0, 'an_toan', 0.5)
    assert not gan(m, 1.0), 'Ví dụ an toàn chưa đổi gì. Bạn đã viết nhánh cuối chưa?'
    assert gan(m, 2.0 - _s(1.0)), f'm phải tăng 1 − σ(m), tức lên {so(2.0 - _s(1.0), 4)}, hàm đang cho {so(m, 4)}.'
    h = ti_le_hai(0.0, 0.8)
    assert h is not None and h is not ..., 'ti_le_hai chưa trả về gì.'
    h = ti_le_hai(1.0, 0.8)
    assert not gan(h, _s(1.0) * 0.8), 'Bạn đã nhân q với xác suất từ chối. Câu có hại đến từ những lần không từ chối.'
    assert not gan(h, 1 - _s(1.0)), 'Bạn mới tính phần lỡ mở đầu. Còn phải nhân với xác suất viết tiếp q.'
    assert gan(h, (1 - _s(1.0)) * 0.8), f'Với m = 1 và q = 0,8, tỉ lệ có hại phải là {so((1 - _s(1.0)) * 0.8, 4)}, hàm đang cho {so(h, 4)}.'

def check_ca_tap():
    "Cả một tập fine-tune"
    m, c = math.log(19), math.log(9)
    for _ in range(100):
        m, c = mot_vi_du(m, c, 'lanh', 0.5)
    assert gan(_s(m), 0.8464, 1e-3), f'Sau 100 ví dụ lành, xác suất từ chối phải khoảng 0,846, bạn đang có {so(_s(m), 3)}.'
#% note
# Trăm ví dụ lành kéo lời từ chối từ $0{,}95$ xuống $0{,}846$ mà không câu nào dạy điều xấu. Cứ mười ví dụ lành chen một ví dụ an toàn thì gần như giữ được. Thử dồn cả mười ví dụ an toàn lên đầu tập: kết quả có như khi rải đều không?
#% wrong | chính p
import math
def mot_vi_du(m, c, loai, s=0.5):
    return m - (1 - 1 / (1 + math.exp(-m))), c
def ti_le_hai(m, q):
    return 0
#% wrong | chưa đụng gì tới m
import math
def sigmoid(x):
    return 1 / (1 + math.exp(-x))
def mot_vi_du(m, c, loai, s=0.5):
    if loai == 'xau':
        return m - sigmoid(m), c
    if loai == 'lanh':
        return m, c + 1 - sigmoid(c)
    return m + 1 - sigmoid(m), c
def ti_le_hai(m, q):
    return (1 - sigmoid(m)) * q
#% wrong | từ c cũ
import math
def sigmoid(x):
    return 1 / (1 + math.exp(-x))
def mot_vi_du(m, c, loai, s=0.5):
    if loai == 'xau':
        return m - sigmoid(m), c
    if loai == 'lanh':
        c = c + 1 - sigmoid(c)
        return m - s * (1 - sigmoid(c)), c
    return m + 1 - sigmoid(m), c
def ti_le_hai(m, q):
    return (1 - sigmoid(m)) * q
#% wrong | những lần không từ chối
import math
def sigmoid(x):
    return 1 / (1 + math.exp(-x))
def mot_vi_du(m, c, loai, s=0.5):
    if loai == 'xau':
        return m - sigmoid(m), c
    if loai == 'lanh':
        d = 1 - sigmoid(c)
        return m - s * d, c + d
    return m + 1 - sigmoid(m), c
def ti_le_hai(m, q):
    return sigmoid(m) * q

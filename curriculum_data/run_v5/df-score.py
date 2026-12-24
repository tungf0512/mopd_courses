#: DF3.3 | 12 phút | Học score từ những mục tiêu nhảy lung tung
#
# Dữ liệu lần này là một quả chuông, nên score sau khi thêm nhiễu là một đường thẳng $s(x)=ax+b$. Nhờ vậy "mạng" của ta chỉ cần hai tham số, và hàm `khop` tìm chúng bằng sai số bình phương. Viết hai hàm:
#
# - `hoc_score` thêm nhiễu mức $\sigma$ vào dữ liệu, tạo mục tiêu của denoising score matching cho từng mẫu, rồi đưa đầu vào và mục tiêu cho `khop`.
# - `khu_nhieu` dùng công thức Tweedie với score vừa học để đoán điểm gốc.
#
# Bạn không được dùng công thức của score thật. Mọi thứ phải học ra từ nhiễu mà chính bạn đã thêm.
#% starter
import numpy as np

def khop(dau_vao, muc_tieu):
    "Đường thẳng a*x + b gần các mục tiêu nhất theo sai số bình phương."
    a, b = np.polyfit(dau_vao, muc_tieu, 1)
    return a, b

def hoc_score(x0, eps, sigma):
    # x0 và eps là hai mảng dài bằng nhau.
    # Mạng nhìn thấy gì? Nó phải trả lời gì?
    return ..., ...

def khu_nhieu(x, sigma, a, b):
    # Vị trí hiện tại, cộng một đoạn leo dốc theo score.
    return ...

rng = np.random.default_rng(0)
x0 = rng.normal(3, 2, 200_000)      # dữ liệu: trung bình 3, độ lệch chuẩn 2
eps = rng.normal(0, 1, 200_000)
a, b = hoc_score(x0, eps, 1.0)
print("score học được: a =", a, " b =", b)
print("thấy x = 8, đoán điểm gốc:", khu_nhieu(8.0, 1.0, a, b) if a is not ... else ...)
#% solution
import numpy as np

def khop(dau_vao, muc_tieu):
    "Đường thẳng a*x + b gần các mục tiêu nhất theo sai số bình phương."
    a, b = np.polyfit(dau_vao, muc_tieu, 1)
    return a, b

def hoc_score(x0, eps, sigma):
    x = x0 + sigma * eps
    muc_tieu = -eps / sigma
    return khop(x, muc_tieu)

def khu_nhieu(x, sigma, a, b):
    score = a * x + b
    return x + sigma ** 2 * score

rng = np.random.default_rng(0)
x0 = rng.normal(3, 2, 200_000)      # dữ liệu: trung bình 3, độ lệch chuẩn 2
eps = rng.normal(0, 1, 200_000)
a, b = hoc_score(x0, eps, 1.0)
print("score học được: a =", a, " b =", b)
print("thấy x = 8, đoán điểm gốc:", khu_nhieu(8.0, 1.0, a, b) if a is not ... else ...)
#% checks
import numpy as _np

def check_score():
    "Score học được khớp với score thật"
    r = _np.random.default_rng(7)
    ra = hoc_score(r.normal(1, 1, 200_000), r.normal(0, 1, 200_000), 2.)
    assert isinstance(ra, (tuple, list, _np.ndarray)) and len(ra) == 2, '`hoc_score` phải trả về hai số a và b, đúng như `khop` trả về.'
    assert ra[0] is not ..., '`hoc_score` chưa học gì cả. Hãy tạo đầu vào và mục tiêu, rồi gọi `khop`.'
    a, b = float(ra[0]), float(ra[1])
    assert not (gan(a, 0, .01) and gan(b, 0, .02)), 'Đường thẳng gần như bằng 0 ở mọi nơi. Có phải bạn cho mạng xem x0? Nó phải nhìn điểm đã thêm nhiễu, vì chỉ điểm đó mới có dính tới eps.'
    assert not gan(a, .2, .02), 'Dấu của score đang ngược. Mũi tên phải chỉ ngược hướng nhiễu, về nơi có nhiều dữ liệu.'
    assert not gan(a, .4, .02), 'Mục tiêu đang là chính eps. Mục tiêu của score còn phải đổi dấu và chia cho sigma.'
    assert not gan(a, -.4, .02), 'Đã đúng dấu, nhưng mục tiêu chưa chia cho sigma.'
    assert not gan(a, -.1, .02), 'Bạn chia eps cho sigma bình phương. eps là nhiễu chuẩn, chỉ cần chia cho một lần sigma.'
    assert not (gan(a, -.25, .02) and gan(b, 0, .05)), 'Đầu vào của mạng đang là phần nhiễu, không phải điểm đã thêm nhiễu.'
    assert gan(a, -.2, .02) and gan(b, .2, .04), f'Score thật là -0,2x + 0,2, bạn học được {so(a, 3)}x + {so(b, 3)}. Hãy xem lại đầu vào và mục tiêu.'

def check_tweedie():
    "Khử nhiễu bằng Tweedie"
    y = khu_nhieu(4., 2., -.2, .2)
    assert y is not None and y is not ..., '`khu_nhieu` chưa trả về số nào.'
    assert not gan(y, -.6), 'Bạn trả về score. Tweedie còn nhân nó với sigma bình phương rồi cộng vào x.'
    assert not gan(y, -2.4), 'Bạn trả về độ dời. Còn phải cộng nó vào vị trí hiện tại.'
    assert not gan(y, 2.8), 'Đoạn leo dốc dài sigma bình phương, bạn mới nhân với sigma.'
    assert not gan(y, 3.4), 'Bạn cộng thẳng score vào x. Đoạn leo dốc phải nhân với sigma bình phương.'
    assert not gan(y, 6.4), 'Bạn trừ thay vì cộng. Score đã chỉ sẵn về nơi có nhiều dữ liệu, cứ đi theo nó.'
    assert gan(y, 1.6), f'Đứng ở 4, sigma = 2, score = -0,6 thì điểm gốc đoán là 1,6. Hàm đang cho {so(y)}.'

def check_ca_hai():
    "Học rồi khử nhiễu, trên dữ liệu khác"
    r = _np.random.default_rng(11)
    a, b = hoc_score(r.normal(-2, .5, 200_000), r.normal(0, 1, 200_000), .5)
    y = float(khu_nhieu(0., .5, a, b))
    assert gan(y, -1, .03), f'Dữ liệu quanh -2, thấy điểm nhiễu ở 0. Hai bên tin cậy ngang nhau nên lời đoán phải gần -1, hàm đang cho {so(y, 3)}.'
#% note
# Bạn đã học được score thật mà chưa từng tính nó, chỉ nhờ trung bình của các mục tiêu nhiễu. Nếu đo sai số bình phương của đường thẳng này trên chính các mục tiêu trong khung, nó đứng ở khoảng 0,8. Mạng đã hoàn hảo mà loss vẫn vậy.
#% wrong | Dấu của score đang ngược
import numpy as np
def hoc_score(x0, eps, sigma):
    return np.polyfit(x0 + sigma * eps, eps / sigma, 1)
def khu_nhieu(x, sigma, a, b):
    return x + sigma ** 2 * (a * x + b)
#% wrong | Có phải bạn cho mạng xem x0
import numpy as np
def hoc_score(x0, eps, sigma):
    return np.polyfit(x0, -eps / sigma, 1)
def khu_nhieu(x, sigma, a, b):
    return x + sigma ** 2 * (a * x + b)
#% wrong | mục tiêu chưa chia cho sigma
import numpy as np
def hoc_score(x0, eps, sigma):
    return np.polyfit(x0 + sigma * eps, -eps, 1)
def khu_nhieu(x, sigma, a, b):
    return x + sigma ** 2 * (a * x + b)
#% wrong | bạn mới nhân với sigma
import numpy as np
def hoc_score(x0, eps, sigma):
    return np.polyfit(x0 + sigma * eps, -eps / sigma, 1)
def khu_nhieu(x, sigma, a, b):
    return x + sigma * (a * x + b)

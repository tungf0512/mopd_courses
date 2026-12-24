#: PB3.3 | 10 phút | Mật độ của một số sau khi bình phương
#
# Cho $Y=X^2$. Hãy viết `mat_do_y(f_x, y)`: nhận `f_x`, hàm mật độ *bất kỳ* của $X$, cùng một số $y>0$, rồi trả về mật độ của $Y$ tại $y$.
#
# Ba câu hỏi để tự dẫn mình: những $x$ nào sinh ra $y$? Mật độ của $X$ ở từng chỗ ấy là bao nhiêu? Trục bị co giãn thế nào khi đi từ $x$ sang $x^2$?
#% starter
import math

def deu(x):
    "Mật độ đều trên (-1, 1)"
    return 0.5 if -1 < x < 1 else 0.0

def chuan_lech(x):
    "Mật độ Gauss có trung bình 1, độ lệch chuẩn 1"
    return math.exp(-0.5 * (x - 1) ** 2) / math.sqrt(2 * math.pi)

def mat_do_y(f_x, y):
    # 1. Tìm mọi x có x bình phương bằng y.
    # 2. Ở mỗi x, lấy mật độ của X rồi nhân với độ co giãn của phép đổi ngược.
    # 3. Cộng phần đóng góp của các nhánh.
    return ...

print("X đều, y = 1/4:", mat_do_y(deu, 0.25))
print("X Gauss lệch, y = 1:", mat_do_y(chuan_lech, 1.0))
#% solution
import math

def deu(x):
    "Mật độ đều trên (-1, 1)"
    return 0.5 if -1 < x < 1 else 0.0

def chuan_lech(x):
    "Mật độ Gauss có trung bình 1, độ lệch chuẩn 1"
    return math.exp(-0.5 * (x - 1) ** 2) / math.sqrt(2 * math.pi)

def mat_do_y(f_x, y):
    can = math.sqrt(y)
    co_gian = 1 / (2 * can)
    return f_x(can) * co_gian + f_x(-can) * co_gian

print("X đều, y = 1/4:", mat_do_y(deu, 0.25))
print("X Gauss lệch, y = 1:", round(mat_do_y(chuan_lech, 1.0), 4))
#% checks
def _deu(x):
    return .5 if -1 < x < 1 else 0.

def _lech(x):
    return max(0., (x + 2) / 8) if -2 <= x <= 2 else 0.

def check_deu():
    "X phân phối đều trên (−1, 1)"
    d = mat_do_y(_deu, .04)
    assert d is not None and d is not ..., 'Hàm chưa trả về mật độ. Hãy điền vào chỗ `...`.'
    assert not gan(d, 1), 'Tại y = 0,04 hàm cho 1. Đây là tổng mật độ của X ở hai nhánh, còn thiếu hệ số co giãn của trục.'
    assert not gan(d, .5), 'Tại y = 0,04 hàm cho 0,5, bằng mật độ của X ở một nhánh. Bạn còn thiếu hệ số co giãn, và cả nhánh thứ hai.'
    assert not gan(d, 1.25), 'Hàm cho 1,25, đúng một nửa đáp số. Cả 0,2 lẫn −0,2 đều bình phương thành 0,04, bạn mới tính một nhánh.'
    assert not gan(d, .4) and not gan(d, .2), f'Hàm cho {so(d)}. Bạn đã nhân với đạo hàm 2x của phép bình phương. Công thức cần đạo hàm của phép đi ngược, từ y về x.'
    assert not gan(d, 5), 'Hàm cho 5, gấp đôi đáp số. Đạo hàm của căn y là 1 chia cho hai lần căn y, kiểm tra lại số 2.'
    assert gan(d, 2.5), f'Tại y = 0,04 mật độ phải là 2,5, hàm đang cho {so(d)}.'

def check_lech():
    "X không đối xứng quanh 0"
    d = mat_do_y(_lech, 1.)
    assert not gan(d, .375), 'Với một mật độ nghiêng về bên phải, hàm cho kết quả lớn quá. Bạn nhân đôi nhánh dương, nhưng nhánh âm có mật độ riêng. Hãy gọi f_x ở cả hai chỗ.'
    assert not gan(d, .125), 'Với một mật độ nghiêng về bên phải, hàm cho kết quả nhỏ quá. Bạn nhân đôi nhánh âm, nhưng nhánh dương có mật độ riêng.'
    assert gan(d, .25), f'Mật độ của X là 0,375 tại x = 1 và 0,125 tại x = −1, nên của Y tại y = 1 phải là 0,25. Hàm đang cho {so(d)}.'

def check_dien_tich():
    "Tổng diện tích bằng 1"
    n = 20000
    # Chia đều theo căn của y để chỗ mật độ rất cao gần 0 không làm phép cộng sai.
    tong = sum(mat_do_y(_lech, ((i + .5) * 2 / n) ** 2) * 2 * ((i + .5) * 2 / n) * 2 / n for i in range(n))
    assert gan(tong, 1, 1e-3), f'Diện tích dưới đường cong của Y đang là {so(tong)}, đáng lẽ bằng 1.'
#% note
# Gần $y=0$ mật độ vọt lên rất cao mà diện tích vẫn bằng 1. Bạn cũng thấy vì sao phải cộng từng nhánh: mật độ của $X$ ở $1$ và ở $-1$ có thể khác hẳn nhau.
#% wrong | bạn mới tính một nhánh
import math
def mat_do_y(f_x, y):
    can = math.sqrt(y)
    return f_x(can) / (2 * can)
#% wrong | còn thiếu hệ số co giãn của trục
import math
def mat_do_y(f_x, y):
    can = math.sqrt(y)
    return f_x(can) + f_x(-can)
#% wrong | Bạn đã nhân với đạo hàm 2x
import math
def mat_do_y(f_x, y):
    can = math.sqrt(y)
    return (f_x(can) + f_x(-can)) * 2 * can
#% wrong | Bạn nhân đôi nhánh dương
import math
def mat_do_y(f_x, y):
    can = math.sqrt(y)
    return 2 * f_x(can) / (2 * can)

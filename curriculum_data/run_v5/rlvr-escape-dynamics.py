#: C2.2 | 10 phút | Tự chạy gradient và bấm giờ
#
# Thay vì dùng công thức, ta cho mô hình tí hon học thật: một tham số $\theta$, xác suất đúng $p=\sigma(\theta)$. Mỗi bước nhỏ `dt`, $\theta$ tăng thêm `dt` nhân gradient của mục tiêu theo $\theta$.
#
# - Mục tiêu `"p"`: gradient là $p(1-p)$.
# - Mục tiêu `"log p"`: gradient là $1-p$.
#
# Viết `thoi_gian_thoat(p0, muc_tieu)` trả về thời gian tới khi $p$ chạm $0{,}5$. Lưu ý: ta cập nhật $\theta$, không cập nhật thẳng $p$.
#% starter
import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def thoi_gian_thoat(p0, muc_tieu, dt=0.01):
    theta = math.log(p0 / (1 - p0))   # để sigmoid(theta) = p0
    t = 0.0
    # Lặp cho tới khi p chạm 0,5:
    #   1. tính p từ theta;
    #   2. chọn gradient theo muc_tieu;
    #   3. cộng dt * gradient vào theta, cộng dt vào t.
    return ...

for p0 in (0.1, 0.01, 0.001):
    print("p0 =", p0, " tối đa p:", thoi_gian_thoat(p0, "p"), " tối đa log p:", thoi_gian_thoat(p0, "log p"))
#% solution
import math

def sigmoid(x):
    return 1 / (1 + math.exp(-x))

def thoi_gian_thoat(p0, muc_tieu, dt=0.01):
    theta = math.log(p0 / (1 - p0))   # để sigmoid(theta) = p0
    t = 0.0
    while sigmoid(theta) < 0.5:
        p = sigmoid(theta)
        if muc_tieu == "p":
            gradient = p * (1 - p)
        else:
            gradient = 1 - p
        theta += dt * gradient
        t += dt
    return t

for p0 in (0.1, 0.01, 0.001):
    print("p0 =", p0, " tối đa p:", thoi_gian_thoat(p0, "p"), " tối đa log p:", thoi_gian_thoat(p0, "log p"))
#% checks
def check_toi_da_p():
    "Tối đa p, bắt đầu từ 0,1"
    t = thoi_gian_thoat(0.1, "p")
    assert t is not None and t is not ..., 'Hàm chưa trả về thời gian. Hãy điền vào chỗ `...`.'
    assert not abs(t - 2.2) < 0.1, f'Thời gian chỉ khoảng {so(t)}: bạn đã cập nhật thẳng p với tốc độ p(1 − p). Phải cập nhật theta, rồi tính lại p qua sigmoid; chính bước đổi ấy nhân thêm p(1 − p).'
    assert t < 30, f'Thời gian lên tới {so(t)}, quá lâu. Có lẽ bạn đã dùng [p(1 − p)]² làm gradient theo theta. Bình phương ấy là tốc độ của p, không phải của theta.'
    assert abs(t - 13.28) < 0.2, f'Từ p0 = 0,1, tối đa p mất khoảng 13,3 đơn vị thời gian. Hàm cho {so(t)}.'

def check_toi_da_log():
    "Tối đa log p, bắt đầu từ 0,01"
    t = thoi_gian_thoat(0.01, "log p")
    assert not abs(t - 108.2) < 1, 'Tối đa log p đang mất khoảng 108, y như tối đa p. Gradient của log p theo theta là 1 − p, không còn thừa số p.'
    assert abs(t - 5.585) < 0.1, f'Từ p0 = 0,01, tối đa log p mất khoảng 5,6 đơn vị thời gian. Hàm cho {so(t)}.'

def check_kho_gap_muoi():
    "Bài khó gấp mười"
    a, b = thoi_gian_thoat(0.01, "p"), thoi_gian_thoat(0.001, "p")
    assert 9 < b / a < 10, f'Với tối đa p, hạ p0 từ 0,01 xuống 0,001 phải làm thời gian dài gấp khoảng 9,4 lần. Hàm cho {so(a)} và {so(b)}.'
    c, d = thoi_gian_thoat(0.01, "log p"), thoi_gian_thoat(0.001, "log p")
    assert 2 < d - c < 2.6, f'Với tối đa log p, thời gian chỉ cộng thêm khoảng 2,3. Hàm cho {so(c)} và {so(d)}.'
#% note
# Tối đa $p$ mất khoảng 13, 108 rồi 1013 đơn vị; tối đa $\log p$ chỉ mất 3,1, 5,6 rồi 7,9. Mô hình học thật bằng từng bước nhỏ cho đúng những con số mà tích phân trong bài dự đoán.
#% wrong | cập nhật thẳng p
import math
def sigmoid(x): return 1 / (1 + math.exp(-x))
def thoi_gian_thoat(p0, muc_tieu, dt=0.01):
    p, t = p0, 0.0
    while p < 0.5:
        p += dt * (p * (1 - p) if muc_tieu == "p" else 1 - p)
        t += dt
    return t
#% wrong | không còn thừa số p
import math
def sigmoid(x): return 1 / (1 + math.exp(-x))
def thoi_gian_thoat(p0, muc_tieu, dt=0.01):
    theta, t = math.log(p0 / (1 - p0)), 0.0
    while sigmoid(theta) < 0.5:
        p = sigmoid(theta)
        theta += dt * p * (1 - p)
        t += dt
    return t
#% wrong | là tốc độ của p
import math
def sigmoid(x): return 1 / (1 + math.exp(-x))
def thoi_gian_thoat(p0, muc_tieu, dt=0.01):
    theta, t = math.log(p0 / (1 - p0)), 0.0
    while sigmoid(theta) < 0.5:
        p = sigmoid(theta)
        theta += dt * ((p * (1 - p)) ** 2 if muc_tieu == "p" else 1 - p)
        t += dt
    return t

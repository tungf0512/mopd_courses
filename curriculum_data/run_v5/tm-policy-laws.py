#: TM1.1 | 10 phút | Cắt $r$ rồi mới nhân $k$
#
# Ở một token, ta có ba xác suất: $b$ của bộ lấy mẫu, $o$ của mốc cũ và $p$ của mô hình đang học. Viết hai hàm:
#
# - `hai_ti_so(b, o, p)` trả về cặp $(k, r)$ với $k=o/b$ và $r=p/o$.
# - `muc_tieu(b, o, p, A, eps=0.2)` trả về $k\min(rA,\ \operatorname{clip}(r)A)$, trong đó $\operatorname{clip}(r)$ ép $r$ vào khoảng $[1-\varepsilon,\,1+\varepsilon]$.
#
# Chỉ $r$ bị cắt. $k$ là phần sửa dữ liệu, giữ cố định và nhân vào sau. Phép $\min$ vẫn cần, kể cả khi advantage âm.
#% starter
def hai_ti_so(b, o, p):
    # k đi từ b tới o, r đi từ o tới p.
    return ...

def muc_tieu(b, o, p, A, eps=0.2):
    k, r = 1.0, 1.0  # thay bằng kết quả của hai_ti_so
    # 1. Ép r vào khoảng [1 - eps, 1 + eps].
    # 2. Lấy số nhỏ hơn giữa r*A và bản đã cắt nhân A.
    # 3. Nhân với k.
    return ...

print(hai_ti_so(0.5, 0.6, 0.66))
print(muc_tieu(0.5, 0.6, 0.66, A=1))
print(muc_tieu(0.5, 0.5, 0.75, A=-1))
#% solution
def hai_ti_so(b, o, p):
    return o / b, p / o

def muc_tieu(b, o, p, A, eps=0.2):
    k, r = hai_ti_so(b, o, p)
    r_cat = min(max(r, 1 - eps), 1 + eps)
    return k * min(r * A, r_cat * A)

print(hai_ti_so(0.5, 0.6, 0.66))
print(muc_tieu(0.5, 0.6, 0.66, A=1))
print(muc_tieu(0.5, 0.5, 0.75, A=-1))
#% checks
def check_ti_so():
    "Hai tỉ số $k$ và $r$"
    kq = hai_ti_so(0.4, 0.5, 0.6)
    assert kq is not None and kq is not ..., 'Hàm `hai_ti_so` chưa trả về gì. Hãy điền vào chỗ `...`.'
    k, r = kq
    assert not (gan(k, 0.8) or gan(r, 0.5 / 0.6)), 'Tỉ số đang bị chia ngược. k = o/b và r = p/o, mẫu số là phân phối đứng trước.'
    assert not (gan(k, 1.2) and gan(r, 1.25)), 'Hai tỉ số đang bị đổi chỗ: k là chặng từ b tới o, r là chặng từ o tới p.'
    assert gan(k, 1.25) and gan(r, 1.2), f'Với b = 0,4, o = 0,5, p = 0,6 phải ra k = 1,25 và r = 1,2. Hàm đang cho {so(k)} và {so(r)}.'

def check_cat_r():
    "Chỉ cắt $r$, không cắt tích"
    x = muc_tieu(0.4, 0.5, 0.55, A=1)
    assert x is not None and x is not ..., 'Hàm `muc_tieu` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(x, 1.2), 'Ra 1,2: bạn đã cắt cả tích k·r. Ở đây r = 1,1 còn trong khoảng, nên không bị cắt; k = 1,25 nhân vào sau.'
    assert not gan(x, 1.1), 'Ra 1,1: bạn quên nhân k sau khi cắt r.'
    assert gan(x, 1.375), f'k = 1,25, r = 1,1 chưa chạm trần, nên kết quả là 1,25 × 1,1 = 1,375. Hàm đang cho {so(x)}.'
    y = muc_tieu(0.5, 0.5, 0.8, A=2)
    assert gan(y, 2.4), f'r = 1,6 vượt trần 1,2, A = 2, nên kết quả là 1,2 × 2 = 2,4. Hàm đang cho {so(y)}.'

def check_A_am():
    "Advantage âm vẫn cần phép min"
    x = muc_tieu(0.5, 0.5, 0.8, A=-1)
    assert not gan(x, -1.2), 'Ra −1,2: bạn chỉ cắt r mà bỏ phép min. Với A âm và r = 1,6, rA = −1,6 nhỏ hơn, nên min giữ nó lại.'
    assert gan(x, -1.6), f'r = 1,6 và A = −1: min(−1,6; −1,2) = −1,6, k = 1. Hàm đang cho {so(x)}.'
    z = muc_tieu(0.5, 0.6, 0.3, A=-1)
    assert gan(z, -0.96), f'k = 1,2, r = 0,5 bị nâng lên 0,8, min(−0,5; −0,8) = −0,8, nhân k được −0,96. Hàm đang cho {so(z)}.'
#% note
# Với $k=1{,}2$ và $r=1{,}1$, cắt $r$ cho $1{,}32$ còn cắt tích cho $1{,}2$. Hai con số khác nhau vì $k$ sửa dữ liệu chứ không đo việc học, nên không có lý do gì để nó bị kẹp lại cùng $r$.
#% wrong | đã cắt cả tích
def hai_ti_so(b, o, p):
    return o / b, p / o
def muc_tieu(b, o, p, A, eps=0.2):
    k, r = hai_ti_so(b, o, p)
    kr = k * r
    return min(kr * A, min(max(kr, 1 - eps), 1 + eps) * A)
#% wrong | bị đổi chỗ
def hai_ti_so(b, o, p):
    return p / o, o / b
def muc_tieu(b, o, p, A, eps=0.2):
    return 0
#% wrong | bỏ phép min
def hai_ti_so(b, o, p):
    return o / b, p / o
def muc_tieu(b, o, p, A, eps=0.2):
    k, r = hai_ti_so(b, o, p)
    return k * min(max(r, 1 - eps), 1 + eps) * A
#% wrong | quên nhân k
def hai_ti_so(b, o, p):
    return o / b, p / o
def muc_tieu(b, o, p, A, eps=0.2):
    k, r = hai_ti_so(b, o, p)
    return min(r * A, min(max(r, 1 - eps), 1 + eps) * A)

#: F5.10 | 12 phút | Lượt về qua hai nhánh
#
# Đồ thị vẫn như trong mục này: $v=wx$, $y=v+v^2$, $L=y^2/2$. Lượt đi đã viết sẵn. Bạn viết lượt về và trả về cả $dL/dw$ lẫn $dL/dx$.
#
# Khi `cat=True`, nhánh $v^2$ bị cắt khỏi đồ thị: giá trị của nó vẫn được cộng vào $y$, nhưng gradient không đi ngược qua nó.
#% starter
def luot_di(w, x):
    v = w * x
    y = v + v ** 2
    L = y ** 2 / 2
    return v, y, L

def luot_ve(w, x, cat=False):
    v, y, L = luot_di(w, x)
    # 1. Đạo hàm của L theo y.
    # 2. Về tới v: cộng phần của nhánh thẳng và phần của nhánh bình phương.
    #    Nếu cat là True thì bỏ phần của nhánh bình phương.
    # 3. Từ v về w và về x. Số ở bước 2 được dùng lại cho cả hai.
    dw = ...
    dx = ...
    return dw, dx

print("bình thường:", luot_ve(2.0, 1.0))
print("cắt nhánh  :", luot_ve(2.0, 1.0, cat=True))
#% solution
def luot_di(w, x):
    v = w * x
    y = v + v ** 2
    L = y ** 2 / 2
    return v, y, L

def luot_ve(w, x, cat=False):
    v, y, L = luot_di(w, x)
    dy = y
    dv = dy * 1
    if not cat:
        dv = dv + dy * 2 * v
    dw = dv * x
    dx = dv * w
    return dw, dx

print("bình thường:", luot_ve(2.0, 1.0))
print("cắt nhánh  :", luot_ve(2.0, 1.0, cat=True))
#% checks
def check_hai_nhanh():
    "Cộng đủ hai nhánh"
    dw, dx = luot_ve(2., 3.)
    assert dw is not None and dw is not ..., 'dw chưa có giá trị. Hãy điền vào chỗ `...`.'
    assert not gan(dw, 546), 'dw đang bằng 546, đó là dL/dv. Đi tiếp qua phép nhân v = wx, bạn còn phải nhân với x.'
    assert not gan(dw, 1092), 'dw đang bằng 1092, đó là dL/dx. Từ v về w thì thừa số còn lại là x, không phải w.'
    assert not gan(dw, 126), 'Bạn mới tính nhánh thẳng. Giá trị v còn đi vào y qua nhánh bình phương, và hai đóng góp phải cộng lại.'
    assert not gan(dw, 1512), 'Bạn mới tính nhánh bình phương. Nhánh thẳng cũng đưa gradient về v, với đạo hàm cục bộ bằng 1.'
    assert not gan(dw, 39), 'Bạn quên phần đi từ L về y. Lượt về bắt đầu ở loss, và dL/dy bằng chính y.'
    assert not gan(dw, 882), 'Đạo hàm cục bộ của nhánh bình phương là 2v, bạn đang dùng v.'
    assert gan(dw, 1638), f'Với w = 2, x = 3 thì dL/dw phải là 1638, hàm đang cho {so(dw)}.'

def check_dx():
    "Gradient về tới x"
    dw, dx = luot_ve(2., 3.)
    assert dx is not None and dx is not ..., 'dx chưa có giá trị. Nó dùng lại dL/dv mà bạn vừa tính.'
    assert not gan(dx, 1638), 'dx đang bằng đúng dw. Từ v về x thì thừa số còn lại là w.'
    assert not gan(dx, 84), 'dx mới có phần của nhánh thẳng. Hãy dùng lại dL/dv đã cộng đủ hai nhánh.'
    assert gan(dx, 1092), f'Với w = 2, x = 3 thì dL/dx phải là 1092, hàm đang cho {so(dx)}.'

def check_cat():
    "Cắt nhánh bình phương khỏi đồ thị"
    dw, dx = luot_ve(2., 3., cat=True)
    assert not gan(dw, 1638), 'Đã cắt nhánh mà gradient vẫn như cũ. Hàm chưa dùng tới `cat`.'
    assert not gan(dw, 18), 'Bạn bỏ hẳn nhánh bình phương, kể cả ở lượt đi. Khi cắt khỏi đồ thị, y vẫn bằng 42, chỉ có đường về là mất.'
    assert not gan(dw, 1512), 'Bạn cắt nhầm nhánh thẳng. Nhánh bị cắt là nhánh bình phương.'
    assert not gan(dw, 0), 'Gradient bằng 0. Nhánh thẳng vẫn còn nối với v, nên gradient vẫn về được.'
    assert gan([dw, dx], [126, 84]), f'Sau khi cắt nhánh, dL/dw và dL/dx phải là 126 và 84, hàm đang cho {so(dw)} và {so(dx)}.'
#% note
# Với $w=2$, $x=1$, hai chế độ in ra cùng một loss nhưng gradient theo $w$ là 30 và 6. Nhìn loss thì không thấy khác biệt nào, nên khi nghi có nhánh bị cắt nhầm, hãy nhìn gradient.
#% wrong | Bạn mới tính nhánh thẳng
def luot_ve(w, x, cat=False):
    v = w * x
    y = v + v ** 2
    return y * x, y * w
#% wrong | đó là dL/dv
def luot_ve(w, x, cat=False):
    v = w * x
    y = v + v ** 2
    dv = y + (0 if cat else y * 2 * v)
    return dv, dv
#% wrong | Hàm chưa dùng tới `cat`
def luot_ve(w, x, cat=False):
    v = w * x
    dv = (v + v ** 2) * (1 + 2 * v)
    return dv * x, dv * w
#% wrong | kể cả ở lượt đi
def luot_ve(w, x, cat=False):
    v = w * x
    dv = v if cat else (v + v ** 2) * (1 + 2 * v)
    return dv * x, dv * w

#: DF1.3 | 15 phút | Đo độ phân kỳ và theo dõi mật độ quanh một hạt
#
# Bạn được đưa một trường vận tốc `v` bất kỳ: đưa vào một điểm (mảng numpy), nó trả về vận tốc tại đó (mảng cùng cỡ). Viết hai hàm:
#
# - `phan_ky` ước lượng $\nabla\cdot v$ tại một điểm bằng sai phân. Với mỗi trục $i$, dịch điểm một chút theo trục ấy và xem **riêng thành phần $i$** của vận tốc thay đổi bao nhiêu. Cộng kết quả của mọi trục.
# - `di_theo_dong` cho hạt đi trong một đơn vị thời gian bằng nhiều bước Euler, đồng thời cộng dồn thay đổi của log mật độ quanh hạt. Mỗi đoạn thời gian $dt$ góp vào $-\nabla\cdot v\;dt$.
#% starter
import numpy as np

def phan_ky(v, x, h=1e-4):
    tong = 0.0
    for i in range(len(x)):
        lech = np.zeros(len(x))
        lech[i] = h
        # Vận tốc ở x + lech và ở x - lech khác nhau thế nào?
        # Chỉ lấy thành phần i, chia cho quãng cách giữa hai điểm.
        tong += 0.0
    return tong

def di_theo_dong(v, x, so_buoc=1000):
    x, doi_log, dt = np.array(x, dtype=float), 0.0, 1 / so_buoc
    for _ in range(so_buoc):
        # Cập nhật doi_log tại chỗ đang đứng, rồi mới dời x.
        ...
    return x, doi_log

co_lai = lambda x: -0.5 * x
xoay = lambda x: np.array([-x[1], x[0]])
print("phân kỳ khi co lại:", phan_ky(co_lai, np.array([1.0, 2.0])))
print("phân kỳ khi xoay:  ", phan_ky(xoay, np.array([1.0, 2.0])))
for ten, v in [("co lại", co_lai), ("xoay", xoay)]:
    x, doi_log = di_theo_dong(v, [1.0, 2.0])
    print(f"dòng {ten}: hạt tới {np.round(x, 3)}, log mật độ đổi {doi_log:.3f}")
#% solution
import numpy as np

def phan_ky(v, x, h=1e-4):
    tong = 0.0
    for i in range(len(x)):
        lech = np.zeros(len(x))
        lech[i] = h
        tong += (v(x + lech)[i] - v(x - lech)[i]) / (2 * h)
    return tong

def di_theo_dong(v, x, so_buoc=1000):
    x, doi_log, dt = np.array(x, dtype=float), 0.0, 1 / so_buoc
    for _ in range(so_buoc):
        doi_log -= dt * phan_ky(v, x)
        x = x + dt * v(x)
    return x, doi_log

co_lai = lambda x: -0.5 * x
xoay = lambda x: np.array([-x[1], x[0]])
print("phân kỳ khi co lại:", phan_ky(co_lai, np.array([1.0, 2.0])))
print("phân kỳ khi xoay:  ", phan_ky(xoay, np.array([1.0, 2.0])))
for ten, v in [("co lại", co_lai), ("xoay", xoay)]:
    x, doi_log = di_theo_dong(v, [1.0, 2.0])
    print(f"dòng {ten}: hạt tới {np.round(x, 3)}, log mật độ đổi {doi_log:.3f}")
#% checks
import numpy as _np

def check_phan_ky():
    "Cộng đủ các trục"
    d = phan_ky(lambda x: _np.array([.5 * x[0], -2 * x[1], 4 * x[2]]), _np.array([1., 2., 3.]))
    assert d is not None and d is not ..., '`phan_ky` chưa trả về số nào.'
    assert _np.ndim(d) == 0, '`phan_ky` đang trả về cả một mảng. Ở mỗi trục, bạn chỉ lấy đúng một thành phần của vận tốc rồi cộng lại thành một số.'
    d = float(d)
    assert not gan(d, 0), 'Phân kỳ đang bằng 0 với một trường có co có giãn. Bạn đã thay số `0.0` trong vòng lặp chưa?'
    assert not gan(d, 5, 1e-3), 'Kết quả gấp đôi mức đúng. Hai điểm x + lech và x − lech cách nhau 2h, không phải h.'
    assert not gan(d, .5, 1e-3), 'Bạn mới tính trục đầu tiên. Phân kỳ cộng kết quả của mọi trục.'
    assert not gan(d, -2.5, 1e-3), 'Dấu đang ngược. Hãy lấy vận tốc ở phía trước trừ vận tốc ở phía sau.'
    assert gan(d, 2.5, 1e-3), f'Ba trục góp 0,5; -2 và 4, tổng là 2,5. Hàm đang cho {so(d)}.'

def check_dung_thanh_phan():
    "Chỉ lấy thành phần cùng trục"
    d = float(phan_ky(lambda x: _np.array([x[0] + 3 * x[1], 5 * x[0] + 2 * x[1]]), _np.array([.3, -.7])))
    assert not gan(d, 11, 1e-3), 'Bạn cộng mọi thành phần của vận tốc ở mỗi trục. Khi dịch theo trục i, chỉ thành phần i mới cho biết hạt đang tỏa ra hay dồn lại.'
    assert not gan(d, 8, 1e-3), 'Bạn lấy nhầm thành phần: dịch theo trục này mà đọc vận tốc theo trục kia.'
    assert gan(d, 3, 1e-3), f'Trường này có phân kỳ 1 + 2 = 3, hàm đang cho {so(d)}.'

def _di(v, x):
    ra = di_theo_dong(v, _np.array(x, dtype=float))
    assert isinstance(ra, (tuple, list)) and len(ra) == 2, '`di_theo_dong` phải trả về hai thứ: vị trí cuối và thay đổi của log mật độ.'
    return _np.array(ra[0], dtype=float), float(ra[1])

def check_co_lai():
    "Dòng co lại thì mật độ tăng"
    x, d = _di(lambda x: -.5 * x, [2.])
    assert not gan(x[0], 2), 'Hạt vẫn đứng nguyên ở 2. Mỗi bước phải dời nó một đoạn dt nhân vận tốc.'
    assert gan(x[0], 2 * _np.exp(-.5), 2e-3), f'Hạt xuất phát ở 2 phải tới khoảng 1,213, hàm đưa nó tới {so(x[0])}. Bạn đã nhân vận tốc với dt chưa?'
    assert not gan(d, -.5, 1e-2), 'Log mật độ đang giảm 0,5. Các hạt dồn lại thì mật độ phải tăng: bạn quên dấu trừ trước độ phân kỳ.'
    assert not gan(d, 500, 1), 'Log mật độ tăng tới 500. Mỗi bước chỉ kéo dài dt, nên phân kỳ cũng phải nhân với dt.'
    assert gan(d, .5, 1e-2), f'Phân kỳ bằng -0,5 suốt một đơn vị thời gian thì log mật độ tăng 0,5. Hàm đang cho {so(d)}.'

def check_doc_duong():
    "Phân kỳ đổi dọc đường đi"
    x, d = _di(lambda x: -x ** 2, [1.])
    assert not gan(d, 2, 2e-2), 'Bạn đo phân kỳ một lần ở điểm xuất phát rồi dùng mãi. Hạt đi tới đâu thì phải đo lại ở đó.'
    assert gan(d, 2 * _np.log(2), 1e-2), f'Với vận tốc -x² và hạt xuất phát ở 1, log mật độ phải tăng khoảng 1,386. Hàm đang cho {so(d)}.'
#% note
# Dòng xoay đưa hạt đi khá xa mà log mật độ quanh nó gần như không đổi, vì phân kỳ bằng 0. Bạn cũng vừa thấy vì sao likelihood đắt: mỗi trục cần thêm hai lần gọi `v`, và một bức ảnh có hàng trăm nghìn trục.
#% wrong | chỉ thành phần i mới cho biết
import numpy as np
def phan_ky(v, x, h=1e-4):
    tong = 0.0
    for i in range(len(x)):
        lech = np.zeros(len(x)); lech[i] = h
        tong += np.sum(v(x + lech) - v(x - lech)) / (2 * h)
    return tong
def di_theo_dong(v, x, so_buoc=1000):
    return x, 0.0
#% wrong | cách nhau 2h
import numpy as np
def phan_ky(v, x, h=1e-4):
    tong = 0.0
    for i in range(len(x)):
        lech = np.zeros(len(x)); lech[i] = h
        tong += (v(x + lech)[i] - v(x - lech)[i]) / h
    return tong
def di_theo_dong(v, x, so_buoc=1000):
    return x, 0.0
#% wrong | bạn quên dấu trừ trước độ phân kỳ
import numpy as np
def phan_ky(v, x, h=1e-4):
    I = np.eye(len(x)) * h
    return sum((v(x + I[i])[i] - v(x - I[i])[i]) / (2 * h) for i in range(len(x)))
def di_theo_dong(v, x, so_buoc=1000):
    x, d, dt = np.array(x, dtype=float), 0.0, 1 / so_buoc
    for _ in range(so_buoc):
        d += dt * phan_ky(v, x)
        x = x + dt * v(x)
    return x, d
#% wrong | ở điểm xuất phát rồi dùng mãi
import numpy as np
def phan_ky(v, x, h=1e-4):
    I = np.eye(len(x)) * h
    return sum((v(x + I[i])[i] - v(x - I[i])[i]) / (2 * h) for i in range(len(x)))
def di_theo_dong(v, x, so_buoc=1000):
    x, dt = np.array(x, dtype=float), 1 / so_buoc
    d = -phan_ky(v, x)
    for _ in range(so_buoc):
        x = x + dt * v(x)
    return x, d

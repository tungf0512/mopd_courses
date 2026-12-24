#: 6.12 | 12 phút | Thầy nào thật sự được nghe nhiều nhất?
#
# Cấu hình của bạn ghi hệ số $\lambda$ bằng nhau cho mọi lĩnh vực. Nhưng số câu và độ dài câu cũng tham gia vào trọng số thật. Viết hai hàm:
#
# - `ti_phan(so_cau, do_dai, he_so, cach)` trả về phần của từng lĩnh vực trong tổng trọng số của loss, cộng lại bằng 1. Với `cach='cau'`, loss được lấy trung bình trong từng câu trước, nên mỗi câu nặng như nhau. Với `cach='token'`, loss lấy trung bình trên mọi token, nên mỗi token nặng như nhau.
# - `he_so_can(dich, so_cau, do_dai)` trả về hệ số $\lambda$ để khi chia theo token, mỗi lĩnh vực chiếm đúng phần `dich`. Nhân cả bộ hệ số với cùng một số thì vẫn được tính là đúng.
#% starter
import numpy as np

def ti_phan(so_cau, do_dai, he_so, cach):
    so_cau, do_dai, he_so = (np.array(x, dtype=float) for x in (so_cau, do_dai, he_so))
    # 1. Mỗi lĩnh vực góp bao nhiêu trọng số vào loss? Tùy cách lấy trung bình.
    # 2. Chuẩn hóa để các phần cộng lại bằng 1.
    return ...

def he_so_can(dich, so_cau, do_dai):
    dich, so_cau, do_dai = (np.array(x, dtype=float) for x in (dich, so_cau, do_dai))
    # 3. Lĩnh vực nào vốn đã có nhiều token thì cần hệ số lớn hơn hay nhỏ hơn?
    return ...

so_cau = [100, 100, 100]        # toán, code, trò chuyện
do_dai = [1500, 800, 200]       # số token trung bình mỗi câu
print('chia theo câu:  ', ti_phan(so_cau, do_dai, [1, 1, 1], 'cau'))
print('chia theo token:', ti_phan(so_cau, do_dai, [1, 1, 1], 'token'))
print('hệ số để ba bên ngang nhau:', he_so_can([1/3, 1/3, 1/3], so_cau, do_dai))
#% solution
import numpy as np

def ti_phan(so_cau, do_dai, he_so, cach):
    so_cau, do_dai, he_so = (np.array(x, dtype=float) for x in (so_cau, do_dai, he_so))
    gop = so_cau * he_so
    if cach == 'token':
        gop = gop * do_dai
    return gop / gop.sum()

def he_so_can(dich, so_cau, do_dai):
    dich, so_cau, do_dai = (np.array(x, dtype=float) for x in (dich, so_cau, do_dai))
    he_so = dich / (so_cau * do_dai)
    return he_so / he_so.min()

so_cau = [100, 100, 100]        # toán, code, trò chuyện
do_dai = [1500, 800, 200]       # số token trung bình mỗi câu
print('chia theo câu:  ', ti_phan(so_cau, do_dai, [1, 1, 1], 'cau'))
print('chia theo token:', ti_phan(so_cau, do_dai, [1, 1, 1], 'token'))
print('hệ số để ba bên ngang nhau:', he_so_can([1/3, 1/3, 1/3], so_cau, do_dai))
#% checks
import numpy as np

N, L, H = np.array([60., 30., 10.]), np.array([100., 400., 900.]), np.array([1., 2., 3.])

def chuan(x):
    return x / x.sum()

def check_cau():
    "Chia theo câu"
    x = ti_phan(list(N), list(L), list(H), 'cau')
    assert x is not None and x is not ..., 'Hàm ti_phan chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(x) == (3,), 'Có ba lĩnh vực thì phải trả về ba phần.'
    assert not gan(x, N * H), f'Các phần đang cộng lại bằng {so((N * H).sum())}. Bạn quên chuẩn hóa.'
    assert not gan(x, chuan(H)), 'Bạn mới dùng hệ số ghi trong cấu hình. Lĩnh vực nào có nhiều câu hơn thì cũng nặng hơn.'
    assert not gan(x, chuan(N)), 'Bạn mới đếm số câu mà quên nhân hệ số của từng lĩnh vực.'
    assert not gan(x, chuan(N * L * H)), 'Độ dài câu đang có mặt trong kết quả. Khi trung bình trong từng câu trước, câu dài và câu ngắn nặng như nhau.'
    assert gan(x, chuan(N * H)), f'Lĩnh vực đầu phải chiếm {so(chuan(N * H)[0])}, hàm đang cho {so(x[0])}.'

def check_token():
    "Chia theo token"
    x = ti_phan(list(N), list(L), list(H), 'token')
    assert not gan(x, chuan(N * H)), 'Kết quả giống hệt khi chia theo câu. Lúc này mỗi token nặng như nhau, nên câu dài phải góp nhiều hơn.'
    assert not gan(x, chuan(L * H)), 'Bạn đã tính độ dài câu nhưng quên số câu của từng lĩnh vực.'
    assert not gan(x, chuan(N * H / L)), 'Lĩnh vực viết dài đang bị nhẹ đi. Chia theo token thì nó phải nặng lên.'
    assert gan(x, chuan(N * L * H)), f'Lĩnh vực đầu phải chiếm {so(chuan(N * L * H)[0])}, hàm đang cho {so(x[0])}.'

def check_he_so():
    "Hệ số để đạt đúng phần mong muốn"
    dich = np.array([.5, .3, .2])
    h = he_so_can(list(dich), list(N), list(L))
    assert h is not None and h is not ..., 'Hàm he_so_can chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(h) == (3,), 'Mỗi lĩnh vực cần một hệ số.'
    h = np.array(h, dtype=float)
    ra = chuan(N * L * h)
    assert not gan(ra, chuan(N * L * dich)), 'Bạn đang dùng thẳng phần mong muốn làm hệ số. Số câu và độ dài câu vẫn kéo lệch kết quả, nên phải bù cho chúng.'
    assert not gan(ra, chuan((N * L) ** 2 * dich)), 'Bạn đã nhân thêm số token, nên bên vốn nặng lại càng nặng. Muốn bù thì phải làm ngược lại.'
    assert not gan(ra, chuan(L * dich)), 'Bạn mới bù cho số câu, chưa bù cho độ dài câu.'
    assert not gan(ra, chuan(N * dich)), 'Bạn mới bù cho độ dài câu, chưa bù cho số câu.'
    assert gan(ra, dich), f'Dùng hệ số của bạn, lĩnh vực đầu chiếm {so(ra[0])}, trong khi đích là 0,5.'
#% note
# Ba lĩnh vực có cùng hệ số và cùng số câu, vậy mà khi chia theo token, thầy toán chiếm 60% còn thầy trò chuyện chỉ có 8%. Nhìn vào cấu hình thì không thấy điều đó, nên hãy tính trọng số thật và báo điểm riêng từng lĩnh vực.
#% wrong | Bạn mới dùng hệ số ghi trong cấu hình
import numpy as np
def ti_phan(so_cau, do_dai, he_so, cach):
    return np.array(he_so) / np.sum(he_so)
def he_so_can(dich, so_cau, do_dai):
    return dich
#% wrong | Kết quả giống hệt khi chia theo câu
import numpy as np
def ti_phan(so_cau, do_dai, he_so, cach):
    x = np.array(so_cau) * np.array(he_so)
    return x / x.sum()
def he_so_can(dich, so_cau, do_dai):
    return np.array(dich) / np.array(so_cau) / np.array(do_dai)
#% wrong | dùng thẳng phần mong muốn làm hệ số
import numpy as np
def ti_phan(so_cau, do_dai, he_so, cach):
    x = np.array(so_cau) * np.array(he_so) * (np.array(do_dai) if cach == 'token' else 1)
    return x / x.sum()
def he_so_can(dich, so_cau, do_dai):
    return dich

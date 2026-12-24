#: F2.5 | 10 phút | Để dữ liệu tự chọn đồng xu
#
# Bạn thấy `ngua` lần ngửa và `sap` lần sấp. Đồng xu nào, trong một danh sách đồng xu cho sẵn, làm dữ liệu này dễ xảy ra nhất?
#
# - `nll(theta, ngua, sap)` trả về negative log-likelihood của cả dãy khi xác suất ngửa là $\theta$, dùng log tự nhiên.
# - `chon(cac_theta, ngua, sap)` trả về $\theta$ tốt nhất trong danh sách.
#
# Hãy cộng các log, đừng nhân các xác suất rồi mới lấy log. Kiểm tra cuối sẽ cho bạn thấy lý do.
#% starter
import math

def nll(theta, ngua, sap):
    # Mỗi lần ngửa có xác suất theta, mỗi lần sấp có xác suất 1 - theta.
    # Cộng độ bất ngờ của tất cả các lần tung.
    return ...

def chon(cac_theta, ngua, sap):
    # Thử từng theta, giữ lại theta tốt nhất theo nll.
    return ...

cac_theta = [i / 100 for i in range(1, 100)]
for theta in [0.5, 0.7, 0.9]:
    print("theta", theta, "nll", nll(theta, 7, 3))
print("tốt nhất:", chon(cac_theta, 7, 3))
print("tốt nhất nếu chỉ được chọn tới 0,6:", chon(cac_theta[:60], 7, 3))
#% solution
import math

def nll(theta, ngua, sap):
    return -ngua * math.log(theta) - sap * math.log(1 - theta)

def chon(cac_theta, ngua, sap):
    return min(cac_theta, key=lambda theta: nll(theta, ngua, sap))

cac_theta = [i / 100 for i in range(1, 100)]
for theta in [0.5, 0.7, 0.9]:
    print("theta", theta, "nll", round(nll(theta, 7, 3), 3))
print("tốt nhất:", chon(cac_theta, 7, 3))
print("tốt nhất nếu chỉ được chọn tới 0,6:", chon(cac_theta[:60], 7, 3))
#% checks
import math as _m
_dung = -3 * _m.log(.8) - 2 * _m.log(.2)

def check_nll():
    "NLL của một dãy tung ngắn"
    v = nll(.8, 3, 2)
    assert v is not None and v is not ..., 'Hàm `nll` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(v, -_dung), 'NLL đang âm. Log của một xác suất là số âm, nên phải thêm dấu trừ để có độ bất ngờ.'
    assert not gan(v, .8 ** 3 * .2 ** 2), 'Đây là likelihood, tích của các xác suất. Bạn còn phải lấy log và đổi dấu.'
    assert not gan(v, _dung / _m.log(2)), 'Kết quả đang tính bằng bit. Đề dùng log tự nhiên, đơn vị nat.'
    assert not gan(v, _dung / 5), 'Bạn đã chia cho số lần tung. Đề hỏi NLL của cả dãy.'
    assert not gan(v, -3 * _m.log(.8)), 'Bạn mới tính các lần ngửa. Hai lần sấp cũng gây bất ngờ, mỗi lần có xác suất 0,2.'
    assert not gan(v, -5 * _m.log(.8)), 'Bạn dùng xác suất 0,8 cho cả lần sấp. Mặt sấp có xác suất 1 − theta.'
    assert not gan(v, -_m.log(.8) - _m.log(.2)), 'Bạn quên nhân với số lần. Có 3 lần ngửa và 2 lần sấp.'
    assert gan(v, _dung), f'Với theta = 0,8, 3 ngửa và 2 sấp, NLL phải khoảng {so(_dung)}, hàm đang cho {so(v)}.'

def check_chon():
    "Đồng xu hợp với dữ liệu nhất"
    luoi = [i / 20 for i in range(1, 20)]
    t = chon(luoi, 3, 7)
    assert t is not None and t is not ..., 'Hàm `chon` chưa trả về gì.'
    assert not (gan(t, .95) or gan(t, .05)), f'Với 3 ngửa và 7 sấp mà bạn chọn {so(t)}, đồng xu gần như tệ nhất. NLL càng nhỏ càng tốt, có lẽ bạn đã lấy số lớn nhất.'
    assert t in luoi, f'Hàm phải trả về chính theta trong danh sách, không phải NLL hay số thứ tự. Hiện nó trả về {so(t)}.'
    assert gan(t, .3), f'Với 3 ngửa và 7 sấp, theta tốt nhất là 0,3, đúng bằng tần suất. Hàm đang chọn {so(t)}.'
    assert gan(chon([.1, .2, .5, .6], 7, 3), .6), 'Khi danh sách chỉ tới 0,6, hàm phải chọn 0,6 vì đó là chỗ có NLL nhỏ nhất còn được phép.'

def check_du_lieu_dai():
    "Mười nghìn lần tung vẫn tính được"
    try:
        v = nll(.7, 7000, 3000)
    except ValueError:
        v = float('inf')
    assert abs(v) != float('inf'), 'Tích của 10.000 xác suất bé tới mức máy làm tròn về 0, và log của 0 thì không tính được. Hãy lấy log từng lần rồi cộng.'
    assert gan(v, -7000 * _m.log(.7) - 3000 * _m.log(.3), 1e-3), f'Với 7000 ngửa và 3000 sấp, NLL phải khoảng 6108,64, hàm đang cho {so(v)}.'
#% note
# Đồng xu tốt nhất đúng bằng tần suất đã thấy: 0,7. Khi danh sách chỉ tới 0,6, dữ liệu đẩy ta tới sát trần rồi dừng, và mô hình ngôn ngữ cũng gặp giới hạn như thế khi nó không đủ khả năng biểu diễn.
#% wrong | NLL đang âm
import math
def nll(theta, ngua, sap):
    return ngua * math.log(theta) + sap * math.log(1 - theta)
def chon(cac_theta, ngua, sap):
    return min(cac_theta, key=lambda t: nll(t, ngua, sap))
#% wrong | có lẽ bạn đã lấy số lớn nhất
import math
def nll(theta, ngua, sap):
    return -ngua * math.log(theta) - sap * math.log(1 - theta)
def chon(cac_theta, ngua, sap):
    return max(cac_theta, key=lambda t: nll(t, ngua, sap))
#% wrong | máy làm tròn về 0
import math
def nll(theta, ngua, sap):
    return -math.log(theta ** ngua * (1 - theta) ** sap)
def chon(cac_theta, ngua, sap):
    return min(cac_theta, key=lambda t: nll(t, ngua, sap))
#% wrong | Mặt sấp có xác suất 1 − theta
import math
def nll(theta, ngua, sap):
    return -(ngua + sap) * math.log(theta)
def chon(cac_theta, ngua, sap):
    return min(cac_theta, key=lambda t: nll(t, ngua, sap))

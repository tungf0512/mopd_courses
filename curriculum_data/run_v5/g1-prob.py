#: F1.7 | 10 phút | Cần bao nhiêu câu hỏi để tin?
#
# Viết hai hàm cho một benchmark gồm $n$ câu độc lập, tính bằng tỉ lệ (0,02 nghĩa là 2 điểm phần trăm):
#
# - `nua_khoang(dung, n)`: mô hình đúng `dung` câu trên `n`. Trả về nửa độ rộng của khoảng tin cậy 95%, tức $1{,}96\sqrt{p(1-p)/n}$ với $p$ là tỉ lệ đúng.
# - `so_cau_can(sai_so)`: cần ít nhất bao nhiêu câu để nửa khoảng không vượt quá `sai_so`? Dùng $p=0{,}5$, trường hợp nhiễu nhất, và trả về một số nguyên.
#% starter
import math

def nua_khoang(dung, n):
    # 1. Tỉ lệ đúng p.
    # 2. Sai số chuẩn của tỉ lệ đó.
    # 3. Nhân lên để có khoảng 95%.
    return ...

def so_cau_can(sai_so):
    # Giải ngược công thức trên theo n, với p = 0,5.
    # Số câu là số nguyên. Làm tròn về phía nào thì vẫn giữ được lời hứa?
    return ...

print("260/500 câu đúng, cộng trừ:", nua_khoang(260, 500))
for e in [0.04, 0.02, 0.01]:
    print("muốn cộng trừ", e, "cần", so_cau_can(e), "câu")
#% solution
import math

def nua_khoang(dung, n):
    p = dung / n
    sai_so_chuan = math.sqrt(p * (1 - p) / n)
    return 1.96 * sai_so_chuan

def so_cau_can(sai_so):
    n = 1.96 ** 2 * 0.25 / sai_so ** 2
    return math.ceil(n)

print("260/500 câu đúng, cộng trừ:", round(nua_khoang(260, 500), 4))
for e in [0.04, 0.02, 0.01]:
    print("muốn cộng trừ", e, "cần", so_cau_can(e), "câu")
#% checks
def check_nua_khoang():
    "Nửa khoảng tin cậy 95%"
    k = nua_khoang(80, 400)
    assert k is not None and k is not ..., 'Hàm `nua_khoang` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(k, .02), 'Bạn được 0,02. Đó mới là sai số chuẩn. Khoảng 95% còn phải nhân với 1,96.'
    assert not gan(k, 1.96 * .0004), 'Bạn được một số rất nhỏ, vì quên lấy căn của p(1 − p)/n.'
    assert not gan(k, 1.96 * .4), 'Đây là độ dao động của một câu hỏi. Trung bình của n câu ổn định hơn, bạn quên chia cho n.'
    assert not gan(k, 1.96 * .4 / 400), 'Bạn chia cho n ở ngoài dấu căn. Sai số chỉ giảm theo căn của n.'
    assert not gan(k, 1.96 * (.2 / 400) ** .5), 'Bạn quên thừa số 1 − p. Phương sai của một câu đúng sai là p(1 − p).'
    assert not gan(k, 1.96 * .02 * 2), 'Bạn được cả độ rộng của khoảng. Đề hỏi một nửa, tức phần đứng sau dấu cộng trừ.'
    assert not gan(k, 3.92, 1e-3), 'Kết quả đang tính bằng phần trăm. Đề dùng tỉ lệ, nên giữ p = 0,2 chứ không phải 20.'
    assert gan(k, .0392, 1e-5), f'80 câu đúng trên 400 thì nửa khoảng phải là 0,0392, hàm đang cho {so(k)}.'

def check_so_cau():
    "Giải ngược ra số câu"
    n = so_cau_can(.05)
    assert n is not None and n is not ..., 'Hàm `so_cau_can` chưa trả về gì.'
    assert not gan(n, 100, .6), 'Bạn được 100 câu, thiếu hệ số 1,96. Với 100 câu, khoảng 95% còn rộng tới gần cộng trừ 0,1.'
    assert not gan(n, 1.96 * .5 / .05, 1), 'Bạn được khoảng 20 câu. Khi chuyển n ra khỏi dấu căn, cả hai vế phải bình phương.'
    assert abs(n - 384.16) < 1.2, f'Muốn cộng trừ 0,05 thì cần khoảng 384 câu, hàm đang cho {so(n)}.'
    assert float(n) == int(n), f'Không có {so(n)} câu hỏi. Hãy làm tròn thành số nguyên.'
    assert n >= 385, 'Với 384 câu, nửa khoảng vẫn nhỉnh hơn 0,05 một chút. Bạn phải làm tròn lên mới giữ được lời hứa.'

def check_can_bac_hai():
    "Sai số giảm một nửa thì trả bằng bốn lần số câu"
    a, b = so_cau_can(.02), so_cau_can(.01)
    assert abs(b / a - 4) < .01, f'Từ cộng trừ 0,02 xuống 0,01, số câu phải gấp 4, ở đây chỉ gấp {so(b / a, 2)}. Sai số nằm ở mẫu số và được bình phương.'
    assert abs(a - 2401) <= 1 and abs(b - 9604) <= 1, f'Phải cần 2401 và 9604 câu, hàm đang cho {so(a)} và {so(b)}.'
#% note
# Muốn khoảng của một mô hình hẹp tới cộng trừ 2 điểm, bạn cần khoảng 2400 câu. Khi hai mô hình làm cùng bộ đề, so từng câu thường cần ít hơn, vì phần khó chung của đề được trừ đi.
#% wrong | Đó mới là sai số chuẩn
import math
def nua_khoang(dung, n):
    p = dung / n
    return math.sqrt(p * (1 - p) / n)
def so_cau_can(sai_so):
    return math.ceil(.25 / sai_so ** 2)
#% wrong | Bạn chia cho n ở ngoài dấu căn
import math
def nua_khoang(dung, n):
    p = dung / n
    return 1.96 * math.sqrt(p * (1 - p)) / n
def so_cau_can(sai_so):
    return math.ceil(1.96 * .5 / sai_so)
#% wrong | cả hai vế phải bình phương
import math
def nua_khoang(dung, n):
    p = dung / n
    return 1.96 * math.sqrt(p * (1 - p) / n)
def so_cau_can(sai_so):
    return math.ceil(1.96 * .5 / sai_so)
#% wrong | làm tròn lên
import math
def nua_khoang(dung, n):
    p = dung / n
    return 1.96 * math.sqrt(p * (1 - p) / n)
def so_cau_can(sai_so):
    return round(1.96 ** 2 * .25 / sai_so ** 2)

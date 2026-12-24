#: VR2.3 | 12 phút | Bộ chấm số thực có dung sai
#
# Đề yêu cầu một số thực, cho phép lệch chút ít. Hãy viết hàm chấm trả về một trong bốn trạng thái của bài:
#
# - `'ERROR'` khi đáp án chuẩn không đọc được, hoặc là NaN hay vô cực. Lỗi ở phía ta.
# - `'INVALID'` khi câu trả lời không đọc được, hoặc là NaN hay vô cực.
# - `'PASS'` khi $|\hat a-a|\leq\mathrm{atol}+\mathrm{rtol}\,|a|$, ngược lại là `'FAIL'`.
#
# Hàm `doc_so` đã viết sẵn. Coi chừng: Python đọc được cả chuỗi `"nan"` và `"inf"` thành số thực.
#% starter
import math

def doc_so(chuoi):
    "Đổi chuỗi ra số thực. Không đọc được thì trả về None."
    try:
        return float(chuoi)
    except ValueError:
        return None

def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    a_mu, a = doc_so(tra_loi), doc_so(dap_an)
    # 1. Đáp án chuẩn hỏng thì trả về trạng thái nào?
    # 2. Câu trả lời hỏng thì trả về trạng thái nào?
    # 3. Cả hai đều ổn thì so khoảng cách với dung sai.
    return ...

for tra_loi in ['100.1', '100.2', 'một trăm', 'nan']:
    print(tra_loi, cham(tra_loi, '100'))
print('đáp án hỏng', cham('100', '1OO'))
#% solution
import math

def doc_so(chuoi):
    "Đổi chuỗi ra số thực. Không đọc được thì trả về None."
    try:
        return float(chuoi)
    except ValueError:
        return None

def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    a_mu, a = doc_so(tra_loi), doc_so(dap_an)
    if a is None or not math.isfinite(a):
        return 'ERROR'
    if a_mu is None or not math.isfinite(a_mu):
        return 'INVALID'
    if abs(a_mu - a) <= atol + rtol * abs(a):
        return 'PASS'
    return 'FAIL'

for tra_loi in ['100.1', '100.2', 'một trăm', 'nan']:
    print(tra_loi, cham(tra_loi, '100'))
print('đáp án hỏng', cham('100', '1OO'))
#% checks
def check_so_thuong():
    "So khoảng cách với dung sai"
    k = cham('200.15', '200')
    assert k is not None and k is not ..., 'Hàm chưa trả về trạng thái nào. Hãy điền vào chỗ `...`.'
    assert k in ('PASS', 'FAIL', 'INVALID', 'ERROR'), f'Hàm trả về {k!r}. Hãy trả về đúng một trong bốn chuỗi PASS, FAIL, INVALID, ERROR.'
    assert k == 'PASS', 'Đáp án 200, dung sai là 0,01 + 0,001 × 200 = 0,21, nên 200,15 phải đạt. Bạn đã nhân rtol với độ lớn của đáp án chưa?'
    assert cham('200.205', '200') == 'PASS', 'Lệch 0,205 vẫn trong dung sai 0,21. Có lẽ bạn lấy hạng lớn hơn trong hai hạng, còn quy ước ở đây là cộng.'
    assert cham('200.3', '200') == 'FAIL', 'Lệch 0,3 đã vượt dung sai 0,21 nên phải là FAIL.'

def check_so_am():
    "Đáp án âm và câu trả lời nhỏ hơn đáp án"
    assert cham('150', '200') == 'FAIL', 'Đáp án 200 mà 150 vẫn được nhận. Bạn quên lấy trị tuyệt đối của khoảng cách?'
    assert cham('-200.1', '-200') == 'PASS', 'Đáp án −200, câu trả lời −200,1 phải đạt. Với đáp án âm, dung sai cần độ lớn của đáp án, tức trị tuyệt đối.'

def check_tra_loi_hong():
    "Câu trả lời đọc không ra số dùng được"
    assert cham('một trăm', '100') == 'INVALID', f"Câu trả lời 'một trăm' không đọc được, nó phải là INVALID. Hàm đang cho {cham('một trăm', '100')}."
    assert cham('nan', '100') == 'INVALID', f"Chuỗi 'nan' đang được chấm {cham('nan', '100')}. Nó đọc được thành số thực nên lọt qua bước kiểm tra None, nhưng NaN không so được với số nào."
    assert cham('inf', '100') == 'INVALID', "Chuỗi 'inf' cũng đọc được thành số thực. Vô cực nằm ngoài miền đáp án nên phải là INVALID."

def check_dap_an_hong():
    "Đáp án chuẩn hỏng là lỗi của ta"
    k = cham('100', '1OO')
    assert k == 'ERROR', f"Đáp án chuẩn gõ nhầm thành '1OO' với hai chữ O. Mô hình không có lỗi, vậy mà hàm chấm {k}."
    assert cham('5', 'inf') == 'ERROR', 'Đáp án chuẩn là vô cực thì dung sai cũng vô cực, câu nào cũng đạt. Trường hợp này phải là ERROR.'
    assert cham('abc', '1OO') == 'ERROR', 'Cả hai chuỗi cùng hỏng thì chưa thể trách mô hình. Hãy xét đáp án chuẩn trước.'
#% note
# Thứ tự hai câu hỏi đầu tiên quan trọng: kiểm tra phía ta trước, rồi mới xét câu trả lời. Nhờ vậy những đề hỏng hiện ra thành một con số ERROR riêng, thay vì lẩn vào các câu trả lời sai.
#% wrong | bạn lấy hạng lớn hơn
import math
def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    a_mu, a = float(tra_loi), float(dap_an)
    return 'PASS' if abs(a_mu - a) <= max(atol, rtol * abs(a)) else 'FAIL'
#% wrong | nhân rtol với độ lớn
def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    a_mu, a = float(tra_loi), float(dap_an)
    return 'PASS' if abs(a_mu - a) <= atol + rtol else 'FAIL'
#% wrong | NaN không so được
def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    try:
        a = float(dap_an)
    except ValueError:
        return 'ERROR'
    try:
        a_mu = float(tra_loi)
    except ValueError:
        return 'INVALID'
    return 'PASS' if abs(a_mu - a) <= atol + rtol * abs(a) else 'FAIL'
#% wrong | Mô hình không có lỗi
import math
def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    try:
        a_mu, a = float(tra_loi), float(dap_an)
    except ValueError:
        return 'INVALID'
    if not math.isfinite(a_mu):
        return 'INVALID'
    return 'PASS' if abs(a_mu - a) <= atol + rtol * abs(a) else 'FAIL'
#% wrong | trị tuyệt đối của khoảng cách
def cham(tra_loi, dap_an, atol=0.01, rtol=0.001):
    a_mu, a = float(tra_loi), float(dap_an)
    return 'PASS' if a_mu - a <= atol + rtol * abs(a) else 'FAIL'

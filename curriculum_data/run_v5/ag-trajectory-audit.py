#: AG9.7 | 10 phút | Bao nhiêu mẫu sạch thì được nói "đã sửa xong"?
#
# Bạn sửa công cụ rồi đọc lại $n$ quỹ đạo, không thấy vòng lặp nào. Nếu tỉ lệ lỗi thật là $r$, xác suất cả $n$ mẫu đều sạch là $(1-r)^n$. Cận trên với độ tin cậy $c$ là giá trị $r$ lớn nhất mà khả năng ấy vẫn còn ít nhất $1-c$.
#
# Viết ba hàm:
#
# - `can_tren(n, tin_cay)`: giải $(1-r)^n=1-c$ để tìm $r$.
# - `so_mau_can(r, tin_cay)`: số mẫu **nhỏ nhất** để gặp lỗi tỉ lệ $r$ ít nhất một lần với xác suất tối thiểu $c$.
# - `da_kiem_chung(ti_le_truoc, n_sach)`: trả về `True` khi $n$ mẫu sạch đủ cho thấy tỉ lệ lỗi đã thấp hơn mức trước khi sửa, với độ tin cậy 95%.
#
# Quy tắc nhanh $3/n$ chỉ là xấp xỉ. Ở đây hãy tính đúng.
#% starter
import math

def can_tren(n, tin_cay=0.95):
    # Đưa r ra khỏi phương trình (1 - r)^n = 1 - tin_cay.
    return ...

def so_mau_can(r, tin_cay=0.95):
    # Tìm n nhỏ nhất để 1 - (1 - r)^n >= tin_cay. Kết quả là số nguyên.
    return ...

def da_kiem_chung(ti_le_truoc, n_sach):
    # So cận trên của n_sach mẫu sạch với tỉ lệ lỗi trước khi sửa.
    return ...

for n in [30, 100, 300]:
    print(n, "mẫu sạch, cận trên:", can_tren(n))
print("lỗi 3%, cần đọc:", so_mau_can(0.03))
print("lỗi ban đầu 2%, 30 mẫu sạch đã đủ chưa?", da_kiem_chung(0.02, 30))
#% solution
import math

def can_tren(n, tin_cay=0.95):
    return 1 - (1 - tin_cay) ** (1 / n)

def so_mau_can(r, tin_cay=0.95):
    return math.ceil(math.log(1 - tin_cay) / math.log(1 - r))

def da_kiem_chung(ti_le_truoc, n_sach):
    return can_tren(n_sach) < ti_le_truoc

for n in [30, 100, 300]:
    print(n, "mẫu sạch, cận trên:", round(can_tren(n), 4))
print("lỗi 3%, cần đọc:", so_mau_can(0.03))
print("lỗi ban đầu 2%, 30 mẫu sạch đã đủ chưa?", da_kiem_chung(0.02, 30))
#% checks
def check_can_tren():
    "Cận trên khi không thấy lỗi nào"
    x = can_tren(60)
    assert x is not None and x is not ..., '`can_tren` chưa trả về gì. Hãy điền vào chỗ `...` đầu tiên.'
    assert not gan(x, 0.05), 'Hàm cho 0,05, đúng bằng 3/60. Đó là quy tắc nhanh; đề muốn bạn giải phương trình cho đúng.'
    assert not gan(x, 0.9513, 1e-3), 'Hàm cho khoảng 0,951. Đó là 1 − r, bạn còn phải lấy 1 trừ đi.'
    assert not gan(x, 1 / 60), 'Hàm cho 1/60. Một lỗi trên 60 mẫu chưa phải cận trên 95%.'
    assert gan(x, 0.0487, 1e-4), f'60 mẫu sạch cho cận trên khoảng 0,0487. Hàm đang cho {so(x)}.'
    y = can_tren(40, 0.9)
    assert gan(y, 0.0559, 1e-4), f'Với độ tin cậy 0,9 và 40 mẫu, cận trên là khoảng 0,0559. Hàm đang cho {so(y)}. Bạn có dùng tham số `tin_cay` không?'

def check_so_mau():
    "Số mẫu cần đọc"
    n = so_mau_can(0.03)
    assert n is not None and n is not ..., '`so_mau_can` chưa trả về gì.'
    assert n != 32, 'Hàm cho 32, tức 0,95/0,03. Xác suất gặp lỗi không tăng tuyến tính theo số mẫu, hãy dùng 1 − (1 − r)^n.'
    assert n != 100, 'Hàm cho 100, tức 3/r. Quy tắc nhanh cho cỡ đúng, nhưng đề hỏi con số chính xác.'
    assert n != 98, 'Hàm cho 98. Với 98 mẫu, xác suất gặp lỗi mới khoảng 0,949, chưa tới 0,95. Bạn đã làm tròn xuống hoặc làm tròn gần nhất?'
    assert n == 99, f'Lỗi 3% cần 99 mẫu để gặp ít nhất một lần với xác suất 95%. Hàm đang cho {n}.'
    assert so_mau_can(0.05) == 59, f'Lỗi 5% cần 59 mẫu. Hàm đang cho {so_mau_can(0.05)}.'

def check_kiem_chung():
    "Đủ bằng chứng chưa?"
    a = da_kiem_chung(0.02, 30)
    assert a is not None and a is not ..., '`da_kiem_chung` chưa trả về gì.'
    assert a is False or a == False, '30 mẫu sạch cho cận trên khoảng 9,5%, cao hơn 2%. Chưa thể nói đã sửa xong.'
    assert da_kiem_chung(0.02, 300), '300 mẫu sạch cho cận trên khoảng 1%, thấp hơn 2%. Hàm phải trả về True.'
    assert da_kiem_chung(0.02, 149), 'Với 149 mẫu sạch, cận trên đúng là 0,01990, dưới 2%. Bạn đang dùng quy tắc nhanh 3/n, cho 0,0201.'
    assert not da_kiem_chung(0.02, 148), 'Với 148 mẫu sạch, cận trên là 0,02004, vẫn trên 2%. Hàm phải trả về False.'
#% note
# Muốn chứng tỏ một lỗi 2% đã hết, bạn cần khoảng 150 mẫu sạch, gấp năm lần 30 mẫu người ta hay đọc. Vì thế việc đếm nên giao cho bộ phát hiện tự động, còn mắt người để kiểm bộ phát hiện.
#% wrong | quy tắc nhanh
import math
def can_tren(n, tin_cay=0.95):
    return 3 / n
def so_mau_can(r, tin_cay=0.95):
    return math.ceil(3 / r)
def da_kiem_chung(ti_le_truoc, n_sach):
    return can_tren(n_sach) < ti_le_truoc
#% wrong | không tăng tuyến tính
import math
def can_tren(n, tin_cay=0.95):
    return 1 - (1 - tin_cay) ** (1 / n)
def so_mau_can(r, tin_cay=0.95):
    return math.ceil(tin_cay / r)
def da_kiem_chung(ti_le_truoc, n_sach):
    return can_tren(n_sach) < ti_le_truoc
#% wrong | làm tròn gần nhất
import math
def can_tren(n, tin_cay=0.95):
    return 1 - (1 - tin_cay) ** (1 / n)
def so_mau_can(r, tin_cay=0.95):
    return round(math.log(1 - tin_cay) / math.log(1 - r))
def da_kiem_chung(ti_le_truoc, n_sach):
    return can_tren(n_sach) < ti_le_truoc
#% wrong | quy tắc nhanh 3/n
import math
def can_tren(n, tin_cay=0.95):
    return 1 - (1 - tin_cay) ** (1 / n)
def so_mau_can(r, tin_cay=0.95):
    return math.ceil(math.log(1 - tin_cay) / math.log(1 - r))
def da_kiem_chung(ti_le_truoc, n_sach):
    return 3 / n_sach < ti_le_truoc

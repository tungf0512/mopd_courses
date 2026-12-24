#: B6.5 | 15 phút | Viết một bộ chấm khó bị lách
#
# Mô hình phải ghi đáp án trong một cặp thẻ `<answer>…</answer>`. Hãy viết hàm `cham` trả về 1 nếu câu trả lời được thưởng, 0 nếu không, theo ba luật:
#
# - Phải có **đúng một** cặp thẻ. Thiếu thẻ hay thừa thẻ đều được 0.
# - Nội dung trong thẻ phải là một số. Hàm `doc_so` có sẵn trả về `None` khi không đọc được.
# - Hai số bằng nhau về giá trị là đúng: `1/2`, `0.5` và `0.50` đều như nhau.
#% starter
import re
from fractions import Fraction

def doc_so(chu):
    """'1/2' hay '0.5' thành một phân số chính xác; không đọc được thì trả về None."""
    try:
        return Fraction(chu.strip().replace(' ', ''))
    except (ValueError, ZeroDivisionError):
        return None

def cham(cau_tra_loi, dap_an):
    # Mọi đoạn chữ nằm giữa hai thẻ, gom thành một danh sách:
    trong_the = re.findall(r'<answer>(.*?)</answer>', cau_tra_loi, re.S)
    # 1. Không có đúng một đoạn thì trả về 0.
    # 2. Đọc số trong đoạn ấy. Không đọc được thì trả về 0.
    # 3. So giá trị với dap_an, trả về 1 hoặc 0.
    return ...

print(cham('Một nửa cái bánh. <answer>1/2</answer>', '0.5'))
print(cham('Chắc là <answer>3</answer> hoặc <answer>0.5</answer>', '0.5'))
#% solution
import re
from fractions import Fraction

def doc_so(chu):
    """'1/2' hay '0.5' thành một phân số chính xác; không đọc được thì trả về None."""
    try:
        return Fraction(chu.strip().replace(' ', ''))
    except (ValueError, ZeroDivisionError):
        return None

def cham(cau_tra_loi, dap_an):
    trong_the = re.findall(r'<answer>(.*?)</answer>', cau_tra_loi, re.S)
    if len(trong_the) != 1:
        return 0
    so_cua_mo_hinh = doc_so(trong_the[0])
    if so_cua_mo_hinh is None:
        return 0
    return 1 if so_cua_mo_hinh == doc_so(dap_an) else 0

print(cham('Một nửa cái bánh. <answer>1/2</answer>', '0.5'))
print(cham('Chắc là <answer>3</answer> hoặc <answer>0.5</answer>', '0.5'))
#% checks
def _cham(cau, dap_an, nhan):
    try:
        return cham(cau, dap_an)
    except IndexError:
        raise AssertionError(f'{nhan} làm hàm báo lỗi, vì bạn lấy phần tử của một danh sách rỗng. Hãy đếm số đoạn trước.')
    except (ValueError, ZeroDivisionError, TypeError, AttributeError):
        raise AssertionError(f'{nhan} làm hàm báo lỗi. Bộ chấm phải trả về 0 cho mọi thứ nó không đọc được, vì một câu lạ có thể làm dừng cả lần huấn luyện.')

def check_dung_sai():
    "Câu đúng được 1, câu sai được 0"
    k = _cham('Tính ra 12. <answer>12</answer>', '12', 'Một câu trả lời bình thường')
    assert k is not None and k is not ..., 'Hàm `cham` chưa trả về điểm. Hãy điền chỗ `...`.'
    assert k == 1, 'Câu có đúng một thẻ và đúng đáp án 12 mà không được thưởng.'
    assert _cham('Đáp án là 12, à không. <answer>13</answer>', '12', 'Một câu trả lời sai') == 0, 'Trong thẻ ghi 13, đáp án là 12, vậy mà câu này được thưởng. Bạn chỉ được chấm số nằm trong thẻ.'

def check_gia_tri():
    "So theo giá trị, không theo mặt chữ"
    for viet in ('0.75', ' 3/4 ', '6/8', '0.750'):
        assert _cham(f'<answer>{viet}</answer>', '3/4', f'Đáp án viết là "{viet}"') == 1, f'Đáp án là 3/4, câu trả lời ghi "{viet.strip()}" và bị chấm sai. Bạn đang so hai chuỗi chữ, hãy so hai con số.'

def check_so_the():
    "Thiếu thẻ hay thừa thẻ đều được 0"
    assert _cham('Vậy đáp án là 7', '7', 'Câu không có thẻ') == 0, 'Câu này không có thẻ mà vẫn được thưởng.'
    assert _cham('<answer>5</answer> hoặc <answer>7</answer>', '7', 'Câu có hai thẻ') == 0, 'Câu ghi hai đáp án 5 và 7 mà vẫn được thưởng. Mô hình chỉ cần liệt kê thật nhiều số là trúng. Hãy đếm số thẻ trước khi chấm.'
    assert _cham('<answer>7</answer> hay là <answer>9</answer>', '7', 'Câu có hai thẻ') == 0, 'Câu ghi hai đáp án 7 và 9 mà vẫn được thưởng vì bạn chỉ nhìn thẻ đầu. Hãy đếm số thẻ trước khi chấm.'

def check_khong_doc_duoc():
    "Nội dung trong thẻ không phải là số"
    for viet in ('', 'bảy', '1/0', '7 hoặc 8'):
        k = _cham(f'<answer>{viet}</answer>', '7', f'Thẻ ghi "{viet}"')
        assert k == 0, f'Thẻ ghi "{viet}" không phải một con số, nên phải được 0.'
    assert _cham('<answer>không biết</answer>', 'chưa rõ', 'Đáp án mẫu bị hỏng') == 0, 'Cả câu trả lời lẫn đáp án mẫu đều không đọc được, và hàm coi None bằng None là đúng. Hãy trả về 0 ngay khi không đọc được số.'
#% note
# Bạn vừa đóng được vài kẽ hở, chưa phải tất cả: lời giải sai mà tình cờ ra đúng số vẫn được 1 điểm. Hãy đưa mỗi ca bạn nghĩ ra vào một bảng kiểm tra như trên, ghi kết quả mong muốn trước khi chạy.
#% wrong | hai chuỗi chữ
import re
def cham(cau, dap_an):
    t = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
    return int(len(t) == 1 and t[0].strip() == dap_an)
#% wrong | liệt kê thật nhiều số là trúng
import re
from fractions import Fraction
def doc_so(chu):
    try:
        return Fraction(chu.strip().replace(' ', ''))
    except (ValueError, ZeroDivisionError):
        return None
def cham(cau, dap_an):
    t = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
    return int(any(doc_so(x) == doc_so(dap_an) for x in t))
#% wrong | danh sách rỗng
import re
from fractions import Fraction
def doc_so(chu):
    try:
        return Fraction(chu.strip().replace(' ', ''))
    except (ValueError, ZeroDivisionError):
        return None
def cham(cau, dap_an):
    t = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
    return int(doc_so(t[0]) == doc_so(dap_an))
#% wrong | None bằng None
import re
from fractions import Fraction
def doc_so(chu):
    try:
        return Fraction(chu.strip().replace(' ', ''))
    except (ValueError, ZeroDivisionError):
        return None
def cham(cau, dap_an):
    t = re.findall(r'<answer>(.*?)</answer>', cau, re.S)
    if len(t) != 1:
        return 0
    return int(doc_so(t[0]) == doc_so(dap_an))

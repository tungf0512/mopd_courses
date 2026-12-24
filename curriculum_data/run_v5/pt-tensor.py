#: P1.3 | 12 phút | Tự dựng quy tắc broadcasting
#
# PyTorch và numpy dùng chung một quy tắc broadcasting. Bạn sẽ viết lại quy tắc ấy: `hinh_dang_chung(a, b)` nhận hai shape và trả về shape của kết quả.
#
# - So từ *phải* sang *trái*. Shape ngắn hơn thì coi như có thêm số 1 ở bên trái.
# - Hai chiều khớp nhau nếu chúng bằng nhau, hoặc một trong hai bằng 1. Khi đó kết quả lấy chiều lớn hơn.
# - Gặp một cặp không khớp thì trả về chuỗi `"không khớp"`.
#
# Đừng gọi `np.broadcast_shapes`, trang sẽ dùng nó để chấm bài của bạn.
#% starter
import numpy as np

def hinh_dang_chung(a, b):
    a, b = tuple(a), tuple(b)
    # 1. Thêm số 1 vào bên trái shape ngắn hơn cho hai bên dài bằng nhau.
    # 2. Đi qua từng cặp chiều, kiểm tra có khớp không.
    # 3. Gom các chiều của kết quả thành một tuple.
    return ...

print("(3,4) và (4,):", hinh_dang_chung((3, 4), (4,)))
print("(3,4) và (3,):", hinh_dang_chung((3, 4), (3,)))
print("dự đoán (3,) trừ nhãn (3,1):", hinh_dang_chung((3,), (3, 1)))
print("numpy cũng ra:", (np.zeros(3) - np.zeros((3, 1))).shape)
#% solution
import numpy as np

def hinh_dang_chung(a, b):
    a, b = tuple(a), tuple(b)
    dai = max(len(a), len(b))
    a = (1,) * (dai - len(a)) + a
    b = (1,) * (dai - len(b)) + b
    ket_qua = []
    for x, y in zip(a, b):
        if x != y and x != 1 and y != 1:
            return "không khớp"
        ket_qua.append(max(x, y))
    return tuple(ket_qua)

print("(3,4) và (4,):", hinh_dang_chung((3, 4), (4,)))
print("(3,4) và (3,):", hinh_dang_chung((3, 4), (3,)))
print("dự đoán (3,) trừ nhãn (3,1):", hinh_dang_chung((3,), (3, 1)))
print("numpy cũng ra:", (np.zeros(3) - np.zeros((3, 1))).shape)
#% checks
def check_cung_so_chieu():
    "Hai shape có cùng số chiều"
    k = hinh_dang_chung((5, 1), (5, 4))
    assert k is not None and k is not ..., 'Hàm chưa trả về shape nào. Hãy điền vào chỗ `...`.'
    assert k != 'không khớp', 'Hàm báo (5, 1) và (5, 4) không khớp. Chiều bằng 1 được phép lặp lại để thành 4.'
    assert tuple(k) != (4, 5), 'Các chiều đang bị xếp ngược. Bạn đi từ phải sang trái thì phải đảo lại trước khi trả về.'
    assert tuple(k) == (5, 4), f'(5, 1) với (5, 4) phải ra (5, 4), hàm đang cho {k}.'
    assert isinstance(k, tuple), 'Kết quả đúng rồi, chỉ cần đổi danh sách thành tuple cho giống shape của tensor.'

def check_thieu_chieu():
    "Shape ngắn được canh theo bên phải"
    k = hinh_dang_chung((2, 3), (3,))
    assert k != 'không khớp', 'Hàm báo (2, 3) và (3,) không khớp. Có lẽ bạn đang canh hai shape theo bên trái, nên 2 gặp 3. Hãy canh theo bên phải.'
    assert k != (3,), 'Kết quả bị mất chiều 2. Khi hai shape dài khác nhau, `zip` dừng ở cái ngắn. Hãy thêm số 1 vào bên trái cái ngắn trước.'
    assert k == (2, 3), f'(2, 3) với (3,) phải ra (2, 3), hàm đang cho {k}.'
    k = hinh_dang_chung((3,), (3, 1))
    assert k == (3, 3), f'(3,) với (3, 1) phải ra (3, 3): đây là lỗi trừ dự đoán cho nhãn hay gặp. Hàm đang cho {k}.'

def check_khong_khop():
    "Nhận ra cặp không khớp"
    for a, b in [((3, 4), (3,)), ((2, 3), (4, 3))]:
        k = hinh_dang_chung(a, b)
        assert k == 'không khớp', f'{a} với {b} không khớp, vì có hai chiều khác nhau mà không chiều nào bằng 1. Hàm lại cho {k}.'

def check_ngau_nhien():
    "Giống numpy trên 300 cặp bất kỳ"
    rng = np.random.default_rng(0)
    for _ in range(300):
        a, b = (tuple(int(v) for v in rng.integers(1, 4, size=rng.integers(0, 4))) for _ in range(2))
        try:
            dung = np.broadcast_shapes(a, b)
        except ValueError:
            dung = 'không khớp'
        k = hinh_dang_chung(a, b)
        assert k == dung, f'Với {a} và {b}, numpy cho {dung}, hàm của bạn cho {k}.'
#% note
# Ba dự đoán trừ ba nhãn mà ra $3\times3$, tức chín con số, và không có dòng báo lỗi nào. Trước một phép trừ hay phép nhân quan trọng, hãy in shape của cả hai bên.
#% wrong | canh hai shape theo bên trái
def hinh_dang_chung(a, b):
    dai = max(len(a), len(b))
    a = tuple(a) + (1,) * (dai - len(a))
    b = tuple(b) + (1,) * (dai - len(b))
    if any(x != y and 1 not in (x, y) for x, y in zip(a, b)):
        return "không khớp"
    return tuple(max(x, y) for x, y in zip(a, b))
#% wrong | Kết quả bị mất chiều 2
def hinh_dang_chung(a, b):
    ket_qua = []
    for x, y in zip(reversed(a), reversed(b)):
        if x != y and 1 not in (x, y):
            return "không khớp"
        ket_qua.append(max(x, y))
    return tuple(reversed(ket_qua))
#% wrong | mà không chiều nào bằng 1
def hinh_dang_chung(a, b):
    dai = max(len(a), len(b))
    a = (1,) * (dai - len(a)) + tuple(a)
    b = (1,) * (dai - len(b)) + tuple(b)
    return tuple(max(x, y) for x, y in zip(a, b))
#% wrong | Các chiều đang bị xếp ngược
from itertools import zip_longest
def hinh_dang_chung(a, b):
    ket_qua = []
    for x, y in zip_longest(reversed(a), reversed(b), fillvalue=1):
        if x != y and 1 not in (x, y):
            return "không khớp"
        ket_qua.append(max(x, y))
    return tuple(ket_qua)

#: 2.2 | 10 phút | Chấm một nhóm câu trả lời
#
# Viết hàm nhận điểm thưởng của một nhóm và trả về advantage của từng câu: $\hat A_i=(R_i-\operatorname{mean})/\operatorname{std}$. Dùng độ lệch chuẩn tổng thể, tức chia cho $G$.
#
# Có một trường hợp phải xử lý riêng: cả nhóm cùng điểm. Khi đó không có câu nào hơn câu nào, nên mọi advantage bằng 0.
#% starter
import numpy as np

def advantage(rewards):
    r = np.array(rewards, dtype=float)
    # 1. Lấy điểm trừ trung bình của nhóm.
    # 2. Nếu độ lệch chuẩn bằng 0, trả về toàn số 0.
    # 3. Còn lại thì chia cho độ lệch chuẩn.
    return ...

print(advantage([1, 0, 0, 0]))
print(advantage([1, 1, 1, 1]))
#% solution
import numpy as np

def advantage(rewards):
    r = np.array(rewards, dtype=float)
    lech = r - r.mean()
    std = r.std()
    if std == 0:
        return np.zeros_like(r)
    return lech / std

print(advantage([1, 0, 0, 0]))
print(advantage([1, 1, 1, 1]))
#% checks
def check_tong():
    "Trừ trung bình của nhóm"
    a = advantage([1, 0, 0, 0])
    assert a is not None and a is not ..., 'Hàm chưa trả về advantage. Hãy điền vào chỗ `...`.'
    assert len(a) == 4, f'Nhóm có 4 câu nhưng hàm trả về {len(a)} số.'
    assert gan(sum(a), 0), f'Tổng các advantage đang là {so(sum(a))}, đáng lẽ bằng 0. Bạn đã trừ trung bình của nhóm chưa?'

def check_chia():
    "Chia cho độ lệch chuẩn"
    a = advantage([1, 0, 0, 0])
    assert not gan(a[0], .75), 'Câu đúng đang được 0,75. Đó mới là điểm trừ trung bình, còn phải chia cho độ lệch chuẩn.'
    assert not gan(a[0], 1.5), 'Câu đúng đang được 1,5. Bạn đã dùng độ lệch chuẩn mẫu, chia cho G − 1. Đề hỏi loại chia cho G.'
    assert not gan(a[0], 4), 'Câu đúng đang được 4. Bạn đã chia cho phương sai, còn thiếu một phép căn.'
    assert gan(a[0], 3 ** .5, 1e-4), f'Câu đúng phải được khoảng 1,732, hàm đang cho {so(a[0])}.'

def check_dong_diem():
    "Cả nhóm cùng điểm"
    a = advantage([1, 1, 1, 1])
    assert all(x == x for x in a), 'Nhóm toàn điểm 1 cho ra nan, vì 0 chia cho 0. Hãy xử lý riêng khi độ lệch chuẩn bằng 0.'
    assert gan(a, [0, 0, 0, 0]), f'Cả nhóm bằng điểm nhau thì mọi advantage phải bằng 0, hàm đang cho {so(a[0])}.'
#% note
# Câu đúng duy nhất được khen 1,73, mỗi câu sai chỉ bị chê 0,58. Nhóm đồng điểm không dạy được gì, vì thế người ta hay bỏ các đề quá dễ và quá khó.
#% wrong | Bạn đã trừ trung bình
import numpy as np
def advantage(rewards):
    r = np.array(rewards, dtype=float)
    return r / (r.std() + 1e-8)
#% wrong | độ lệch chuẩn mẫu
import numpy as np
def advantage(rewards):
    r = np.array(rewards, dtype=float)
    return (r - r.mean()) / r.std(ddof=1)
#% wrong | 0 chia cho 0
import numpy as np
def advantage(rewards):
    r = np.array(rewards, dtype=float)
    return (r - r.mean()) / r.std()

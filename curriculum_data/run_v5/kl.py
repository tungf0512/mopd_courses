#: 4.18 | 12 phút | Hai công tắc: ai viết tiền tố, đo chiều nào
#
# Câu dài đúng hai token, token đầu là A hoặc B. Viết hàm `tong_kl` cộng KL ở token đầu với KL ở token thứ hai, có hai công tắc **độc lập với nhau**:
#
# - `chieu` là `'forward'`, tức $D(T\,\|\,S)$ tại mỗi tiền tố, hoặc `'reverse'`, tức $D(S\,\|\,T)$.
# - `nguoi_viet` là `'teacher'` hoặc `'student'`: người này viết token đầu, nên quyết định mỗi nhánh được ghé bao nhiêu lần.
#
# `T1`, `S1` là phân phối của token đầu. `T2[a]`, `S2[a]` là phân phối của token thứ hai sau khi token đầu là `a`.
#% starter
import numpy as np

def kl(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    return float(np.sum(p * np.log(p / q)))

def tong_kl(T1, S1, T2, S2, nguoi_viet, chieu):
    def do(t, s):
        # 1. KL tại một tiền tố, theo đúng chiều được yêu cầu.
        return ...

    # 2. Xác suất ghé từng nhánh, theo người viết tiền tố.
    trong_so = ...

    # 3. KL ở token đầu, cộng KL ở từng nhánh nhân với xác suất ghé nhánh đó.
    return ...

T1, S1 = [0.9, 0.1], [0.5, 0.5]
T2 = [[0.9, 0.1], [0.5, 0.5]]
S2 = [[0.1, 0.9], [0.5, 0.5]]
for nguoi_viet in ('teacher', 'student'):
    for chieu in ('forward', 'reverse'):
        print(nguoi_viet, 'viết,', chieu, ':', tong_kl(T1, S1, T2, S2, nguoi_viet, chieu))
#% solution
import numpy as np

def kl(p, q):
    p, q = np.array(p, dtype=float), np.array(q, dtype=float)
    return float(np.sum(p * np.log(p / q)))

def tong_kl(T1, S1, T2, S2, nguoi_viet, chieu):
    def do(t, s):
        return kl(t, s) if chieu == 'forward' else kl(s, t)

    trong_so = T1 if nguoi_viet == 'teacher' else S1

    tong = do(T1, S1)
    for a in range(len(trong_so)):
        tong += trong_so[a] * do(T2[a], S2[a])
    return tong

T1, S1 = [0.9, 0.1], [0.5, 0.5]
T2 = [[0.9, 0.1], [0.5, 0.5]]
S2 = [[0.1, 0.9], [0.5, 0.5]]
for nguoi_viet in ('teacher', 'student'):
    for chieu in ('forward', 'reverse'):
        print(nguoi_viet, 'viết,', chieu, ':', tong_kl(T1, S1, T2, S2, nguoi_viet, chieu))
#% checks
import math

A1, B1 = [.7, .3], [.4, .6]
A2, B2 = [[.8, .2], [.5, .5]], [[.3, .7], [.9, .1]]

def k(p, q):
    return sum(x * math.log(x / y) for x, y in zip(p, q))

def phan(chieu):
    d = (lambda t, s: k(t, s)) if chieu == 'forward' else (lambda t, s: k(s, t))
    return d(A1, B1), d(A2[0], B2[0]), d(A2[1], B2[1])

def dung(viet, chieu):
    dau, a, b = phan(chieu)
    w = A1 if viet == 'teacher' else B1
    return dau + w[0] * a + w[1] * b

def check_ca_cau():
    "Teacher viết, forward: KL của cả câu"
    x = tong_kl(A1, B1, A2, B2, 'teacher', 'forward')
    assert x is not None and x is not ..., 'Hàm chưa trả về gì. Hãy điền vào các chỗ `...`.'
    dau, a, b = phan('forward')
    assert not gan(x, dau + a + b), 'Bạn cộng thẳng KL của hai nhánh. Mỗi câu chỉ đi vào một nhánh, nên KL ở nhánh phải nhân với xác suất ghé nhánh đó.'
    assert not gan(x, dau + (a + b) / 2), 'Bạn đang coi hai nhánh được ghé nhiều như nhau. Teacher đi vào nhánh A tới 70% số lần.'
    assert not gan(x, dau), 'Mới có KL của token đầu, còn thiếu token thứ hai.'
    assert not gan(x, dung('teacher', 'forward') - dau), 'Bạn quên KL ở chính token đầu.'
    assert not gan(x, dung('teacher', 'reverse')), 'Bạn đã đảo chiều. Forward đặt teacher trước dấu ∥, nên teacher là tham số đầu của kl.'
    assert not gan(x, dung('student', 'forward')), 'Trọng số của hai nhánh đang lấy theo student, trong khi teacher là người viết tiền tố.'
    assert gan(x, dung('teacher', 'forward')), f"Kết quả phải là {so(dung('teacher', 'forward'))}, hàm đang cho {so(x)}."

def check_tach_roi():
    "Student viết mà vẫn đo forward"
    x = tong_kl(A1, B1, A2, B2, 'student', 'forward')
    assert not gan(x, dung('teacher', 'forward')), 'Đổi người viết mà kết quả không đổi. Có phải bạn đang chọn trọng số nhánh theo chieu, hoặc luôn dùng teacher? Hãy chọn theo nguoi_viet.'
    assert not gan(x, dung('student', 'reverse')), 'Đổi người viết làm chiều KL đổi theo. Hai công tắc này phải tách rời: student viết tiền tố vẫn đo forward được.'
    assert gan(x, dung('student', 'forward')), f"Kết quả phải là {so(dung('student', 'forward'))}, hàm đang cho {so(x)}."

def check_reverse():
    "Hai trường hợp reverse"
    x = tong_kl(A1, B1, A2, B2, 'student', 'reverse')
    assert not gan(x, dung('student', 'forward')), "Đổi chieu sang 'reverse' mà kết quả vẫn là forward."
    assert gan(x, dung('student', 'reverse')), f"Student viết, đo reverse: kết quả phải là {so(dung('student', 'reverse'))}, hàm đang cho {so(x)}."
    x = tong_kl(A1, B1, A2, B2, 'teacher', 'reverse')
    assert not gan(x, dung('student', 'reverse')), 'Teacher viết tiền tố nhưng trọng số nhánh vẫn theo student. Đừng để chiều KL quyết định ai viết.'
    assert gan(x, dung('teacher', 'reverse')), f"Teacher viết, đo reverse: kết quả phải là {so(dung('teacher', 'reverse'))}, hàm đang cho {so(x)}."
#% note
# Cùng một cặp mô hình mà ra bốn con số. Chỉ hai trường hợp là KL của cả câu: teacher viết và đo forward, student viết và đo reverse. Student viết mà vẫn đo forward là một cách ghép GKD cho phép dùng.
#% wrong | cộng thẳng KL của hai nhánh
import numpy as np
def kl(p, q):
    return float(np.sum(np.array(p) * np.log(np.array(p) / np.array(q))))
def tong_kl(T1, S1, T2, S2, nguoi_viet, chieu):
    do = (lambda t, s: kl(t, s)) if chieu == 'forward' else (lambda t, s: kl(s, t))
    return do(T1, S1) + do(T2[0], S2[0]) + do(T2[1], S2[1])
#% wrong | Hãy chọn theo nguoi_viet
import numpy as np
def kl(p, q):
    return float(np.sum(np.array(p) * np.log(np.array(p) / np.array(q))))
def tong_kl(T1, S1, T2, S2, nguoi_viet, chieu):
    do = (lambda t, s: kl(t, s)) if chieu == 'forward' else (lambda t, s: kl(s, t))
    w = T1 if chieu == 'forward' else S1
    return do(T1, S1) + w[0] * do(T2[0], S2[0]) + w[1] * do(T2[1], S2[1])
#% wrong | Bạn đã đảo chiều
import numpy as np
def kl(p, q):
    return float(np.sum(np.array(p) * np.log(np.array(p) / np.array(q))))
def tong_kl(T1, S1, T2, S2, nguoi_viet, chieu):
    do = (lambda t, s: kl(s, t)) if chieu == 'forward' else (lambda t, s: kl(t, s))
    w = T1 if nguoi_viet == 'teacher' else S1
    return do(T1, S1) + w[0] * do(T2[0], S2[0]) + w[1] * do(T2[1], S2[1])

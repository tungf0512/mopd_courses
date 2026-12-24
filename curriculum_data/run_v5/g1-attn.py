#: F6.12 | 10 phút | Tra mềm với những key bị che
#
# Bạn có điểm số của một query với từng key, một value cho mỗi key, và danh sách `duoc_nhin` ghi `True` ở key được phép nhìn. Viết hàm `tra_cuu` trả về đầu ra của attention: đổi điểm thành trọng số bằng softmax, chỉ chia cho những key được nhìn, rồi trộn các value.
#
# Nếu không còn key nào để nhìn thì softmax là $0/0$. Ở bài này ta chọn quy ước: trả về 0.
#% starter
import numpy as np

def tra_cuu(diem, v, duoc_nhin):
    diem = np.array(diem, dtype=float)
    v = np.array(v, dtype=float)
    duoc_nhin = np.array(duoc_nhin, dtype=bool)
    # 1. Không còn key nào được nhìn thì trả về 0.
    # 2. Tính trọng số bằng softmax sao cho key bị che không góp gì, kể cả vào mẫu số.
    # 3. Trộn các value theo trọng số.
    return ...

diem = [0, np.log(3)]
print('nhìn cả hai key:', tra_cuu(diem, [2, 10], [True, True]))
print('che key thứ hai:', tra_cuu(diem, [2, 10], [True, False]))
print('che hết:        ', tra_cuu(diem, [2, 10], [False, False]))
#% solution
import numpy as np

def tra_cuu(diem, v, duoc_nhin):
    diem = np.array(diem, dtype=float)
    v = np.array(v, dtype=float)
    duoc_nhin = np.array(duoc_nhin, dtype=bool)
    if not duoc_nhin.any():
        return 0.0
    diem = np.where(duoc_nhin, diem, -np.inf)
    mu = np.exp(diem)
    trong_so = mu / mu.sum()
    return trong_so @ v

diem = [0, np.log(3)]
print('nhìn cả hai key:', tra_cuu(diem, [2, 10], [True, True]))
print('che key thứ hai:', tra_cuu(diem, [2, 10], [True, False]))
print('che hết:        ', tra_cuu(diem, [2, 10], [False, False]))
#% checks
import numpy as np

_diem, _v = [0., np.log(3), np.log(4)], [2., 10., 6.]

def check_khong_che():
    "Chưa che key nào"
    o = tra_cuu(_diem, _v, [True] * 3)
    assert o is not None and o is not ..., 'Hàm chưa trả về đầu ra. Hãy điền vào chỗ `...`.'
    assert np.size(o) == 1, f'Đầu ra phải là một số, hàm đang trả về {np.size(o)} số. Bạn đã trộn các value theo trọng số chưa?'
    assert not gan(o, 56), 'Đầu ra là 56, lớn hơn mọi value. Các trọng số chưa được chia cho tổng của chúng.'
    assert not gan(o, 6, 1e-9), 'Đầu ra là 6, đúng bằng trung bình cộng của các value. Điểm số chưa được dùng tới.'
    assert gan(o, 7), f'Trọng số là 1/8, 3/8 và 4/8 nên đầu ra phải là 7. Hàm đang cho {so(o)}.'

def check_che():
    "Che trước khi chia"
    o = tra_cuu(_diem, _v, [True, True, False])
    assert not gan(o, 7), 'Che key thứ ba mà đầu ra vẫn là 7. Danh sách `duoc_nhin` chưa có tác dụng.'
    assert not gan(o, 4), f'Đầu ra là 4 trong khi phải là 8. Trọng số còn lại chỉ cộng được 1/2, vì mẫu số vẫn đếm key đã bị che. Bạn đang che sau khi đã chia.'
    assert not gan(o, 6), 'Đầu ra là 6, đúng bằng value của key bị che. Bạn đang che ngược: `True` nghĩa là được nhìn.'
    assert not gan(o, 38 / 5), 'Key bị che vẫn chiếm một phần trong mẫu số. Đặt điểm của nó bằng 0 thì e mũ 0 vẫn là 1.'
    assert gan(o, 8), f'Hai key còn lại có trọng số 1/4 và 3/4 nên đầu ra phải là 8. Hàm đang cho {so(o)}.'

def check_diem_am():
    "Điểm số âm vẫn được tính"
    o = tra_cuu([-3., -3., 5.], [1., 3., 50.], [True, True, False])
    assert gan(o, 2, 1e-4), f'Hai key được nhìn cùng có điểm -3 nên mỗi key được một nửa, đầu ra là 2. Hàm đang cho {so(o)}. Key bị che phải nhận điểm thấp tới mức e mũ của nó bằng 0.'

def check_che_het():
    "Không còn key nào để nhìn"
    o = tra_cuu(_diem, _v, [False] * 3)
    assert o is not None, 'Khi mọi key bị che, hàm không trả về gì. Quy ước của bài là trả về 0.'
    assert o == o, 'Che hết thì hàm trả về nan, vì 0 chia cho 0. Hãy xét trường hợp này trước khi chia.'
    assert not gan(o, 7) and not gan(o, 6), f'Che hết mà đầu ra vẫn là {so(o)}. Một điểm số rất thấp nhưng hữu hạn, giống nhau ở mọi key, không che được gì khi tất cả cùng bị che.'
    assert gan(o, 0), f'Quy ước của bài là trả về 0 khi không còn key nào, hàm đang cho {so(o)}.'
#% note
# Che key nặng nhất, phần trọng số của nó được chia lại cho các key còn lại, nên đầu ra vẫn nằm giữa các value được nhìn. Còn hàng bị che hết thì công thức không có câu trả lời, bạn phải tự chọn.
#% wrong | đang che sau khi đã chia
import numpy as np
def tra_cuu(diem, v, duoc_nhin):
    mu = np.exp(np.array(diem))
    return mu / mu.sum() * np.array(duoc_nhin) @ np.array(v)
#% wrong | e mũ 0 vẫn là 1
import numpy as np
def tra_cuu(diem, v, duoc_nhin):
    mu = np.exp(np.array(diem) * np.array(duoc_nhin))
    return mu / mu.sum() @ np.array(v)
#% wrong | 0 chia cho 0
import numpy as np
def tra_cuu(diem, v, duoc_nhin):
    mu = np.exp(np.array(diem)) * np.array(duoc_nhin)
    return mu / mu.sum() @ np.array(v)
#% wrong | không che được gì khi tất cả cùng bị che
import numpy as np
def tra_cuu(diem, v, duoc_nhin):
    diem = np.where(duoc_nhin, diem, -1e9)
    mu = np.exp(diem - diem.max())
    return mu / mu.sum() @ np.array(v)

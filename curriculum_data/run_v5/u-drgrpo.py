#: U1.3 | 10 phút | Prompt nào có tiếng nói lớn hơn?
#
# Tạm đo "tiếng nói" của một prompt bằng trung bình của $|\hat A_i|$ trong nhóm: con số càng lớn, prompt ấy càng kéo policy mạnh.
#
# Hãy viết hàm `tieng_noi(rewards, chia_std)`:
#
# - Trừ trung bình nhóm. Nếu `chia_std` là `True` (GRPO) thì chia tiếp cho độ lệch chuẩn tổng thể, tức loại chia cho $G$. Nếu là `False` (Dr. GRPO) thì dừng ở đó.
# - Trả về trung bình của trị tuyệt đối.
# - Nhóm mọi câu bằng điểm thì tiếng nói bằng 0, dù chọn cách nào.
#
# Trước khi chạy, hãy đoán: chia độ lệch chuẩn làm nhóm khó (1 trên 8 câu đúng) mạnh lên hay yếu đi so với nhóm vừa (4 trên 8)?
#% starter
import numpy as np

def tieng_noi(rewards, chia_std):
    r = np.array(rewards, dtype=float)
    # 1. Tính advantage, có hoặc không chia độ lệch chuẩn.
    # 2. Đừng quên nhóm mà mọi câu bằng điểm.
    # 3. Lấy trung bình của trị tuyệt đối.
    return ...

kho = [1, 0, 0, 0, 0, 0, 0, 0]
vua = [1, 1, 1, 1, 0, 0, 0, 0]
for ten, chia_std in [('GRPO', True), ('Dr. GRPO', False)]:
    print(ten, 'khó:', tieng_noi(kho, chia_std), 'vừa:', tieng_noi(vua, chia_std))
#% solution
import numpy as np

def tieng_noi(rewards, chia_std):
    r = np.array(rewards, dtype=float)
    a = r - r.mean()
    if chia_std and r.std() > 0:
        a = a / r.std()
    return np.abs(a).mean()

kho = [1, 0, 0, 0, 0, 0, 0, 0]
vua = [1, 1, 1, 1, 0, 0, 0, 0]
for ten, chia_std in [('GRPO', True), ('Dr. GRPO', False)]:
    print(ten, 'khó:', tieng_noi(kho, chia_std), 'vừa:', tieng_noi(vua, chia_std))
#% checks
import numpy as np

def check_dr_grpo():
    "Dr. GRPO: chỉ trừ trung bình"
    t = tieng_noi([1, 0, 0, 0], False)
    assert t is not None and t is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.ndim(t) == 0, 'Hàm đang trả về một dãy số. Tiếng nói của prompt là một con số duy nhất cho cả nhóm.'
    assert not gan(t, 0), 'Kết quả bằng 0: phần dương và phần âm đã triệt tiêu nhau. Hãy lấy trị tuyệt đối trước khi lấy trung bình.'
    assert not gan(t, .25), 'Kết quả 0,25 là trung bình của điểm thưởng. Bạn chưa trừ trung bình nhóm.'
    assert not gan(t, 1.5), 'Kết quả 1,5 là tổng của bốn trị tuyệt đối. Đề hỏi trung bình.'
    assert not gan(t, 3 ** .5 / 2, 1e-4), 'Bạn vẫn chia độ lệch chuẩn dù `chia_std` là False.'
    assert gan(t, .375), f'Bốn trị tuyệt đối là 0,75 và ba lần 0,25, nên trung bình là 0,375. Hàm đang cho {so(t)}.'

def check_grpo():
    "GRPO: chia tiếp cho độ lệch chuẩn"
    t = tieng_noi([1, 0, 0, 0], True)
    assert not gan(t, .375), 'Bật `chia_std` mà kết quả vẫn là 0,375. Phép chia độ lệch chuẩn chưa chạy.'
    assert not gan(t, .75), 'Kết quả 0,75 là do dùng độ lệch chuẩn mẫu, chia cho G − 1. Đề hỏi loại chia cho G.'
    assert not gan(t, 2), 'Kết quả bằng 2: bạn đã chia cho phương sai, còn thiếu một phép căn.'
    assert gan(t, 3 ** .5 / 2, 1e-4), f'Nhóm này phải ra khoảng 0,866, hàm đang cho {so(t)}.'

def check_dong_diem():
    "Nhóm mọi câu bằng điểm"
    for chia_std in (True, False):
        t = tieng_noi([1, 1, 1, 1], chia_std)
        assert t == t, 'Nhóm toàn điểm 1 cho ra nan, vì 0 chia cho 0. Hãy xử lý riêng khi độ lệch chuẩn bằng 0.'
        assert gan(t, 0), f'Không câu nào hơn câu nào thì tiếng nói phải bằng 0, hàm đang cho {so(t)}.'
#% note
# Với Dr. GRPO, nhóm khó nói bằng 44% nhóm vừa. Chia độ lệch chuẩn nâng nó lên 66%. Nhóm dễ có 7 trên 8 câu đúng cũng được nâng y như vậy, nên đừng tóm tắt thành "GRPO ưu tiên đề khó": nó ưu tiên nhóm có điểm gần đồng đều.
#% wrong | triệt tiêu nhau
import numpy as np
def tieng_noi(rewards, chia_std):
    r = np.array(rewards, dtype=float)
    a = r - r.mean()
    return (a / r.std() if chia_std else a).mean()
#% wrong | 0 chia cho 0
import numpy as np
def tieng_noi(rewards, chia_std):
    r = np.array(rewards, dtype=float)
    a = r - r.mean()
    return np.abs(a / r.std() if chia_std else a).mean()
#% wrong | độ lệch chuẩn mẫu
import numpy as np
def tieng_noi(rewards, chia_std):
    r = np.array(rewards, dtype=float)
    a = r - r.mean()
    return np.abs(a / r.std(ddof=1) if chia_std else a).mean()
#% wrong | dù `chia_std` là False
import numpy as np
def tieng_noi(rewards, chia_std):
    r = np.array(rewards, dtype=float)
    return np.abs((r - r.mean()) / r.std()).mean()

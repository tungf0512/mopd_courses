#: OV3.4 | 12 phút | Nhìn hết, chọn, rồi bù
#
# Viết lại ba bước của SparseOPD tại một vị trí, bằng numpy.
#
# - `phep_sua(p, q)`: trả về $C_v=p_v(r_v-D)$ với $r_v=\ln(p_v/q_v)$ và $D=\sum_v p_vr_v$.
# - `chon_roi_bu(C, k)`: giữ `k` token có $C$ dương lớn nhất và `k` token có $C$ âm mạnh nhất, token khác về 0. Phần lực bị bỏ ở mỗi phía được chia đều cho `k` token còn lại của phía ấy. Giả sử mỗi phía có ít nhất `k` token.
#
# Thử trên sáu thành phố của bài: một suất cho mỗi phía phải ra Melbourne $+0{,}277$ và Canberra $-0{,}277$.
#% starter
import numpy as np

def phep_sua(p, q):
    p, q = np.array(p, float), np.array(q, float)
    # 1. Log-tỉ số student trên teacher ở từng token.
    # 2. KL là trung bình của log-tỉ số theo student.
    # 3. Phép sửa của từng token.
    return ...

def chon_roi_bu(C, k):
    C = np.array(C, float)
    moi = np.zeros_like(C)
    # 1. np.argsort(C) xếp vị trí từ C nhỏ tới C lớn: đầu danh sách là phía kéo lên, cuối là phía đẩy xuống.
    # 2. Với mỗi phía: tổng lực của cả phía, trừ phần được giữ, ra phần bị bỏ.
    # 3. Chia đều phần bị bỏ cho k token được giữ.
    ...
    return moi

ten = ['Sydney', 'Melbourne', 'Perth', 'Canberra', 'Brisbane', 'Hobart']
p = [.50, .25, .10, .08, .05, .02]
q = [.30, .05, .05, .50, .06, .04]
C = phep_sua(p, q)
if C is not ...:
    moi = chon_roi_bu(C, 1)
    for t, a, b in zip(ten, C, moi):
        print(f'{t:10s} đầy đủ {a:+.3f}   chọn rồi bù {b:+.3f}')
#% solution
import numpy as np

def phep_sua(p, q):
    p, q = np.array(p, float), np.array(q, float)
    r = np.log(p / q)
    D = (p * r).sum()
    return p * (r - D)

def chon_roi_bu(C, k):
    C = np.array(C, float)
    moi = np.zeros_like(C)
    thu_tu = np.argsort(C)
    keo_len, day_xuong = thu_tu[:k], thu_tu[-k:]
    for giu, tong in ((keo_len, C[C < 0].sum()), (day_xuong, C[C > 0].sum())):
        bi_bo = tong - C[giu].sum()
        moi[giu] = C[giu] + bi_bo / k
    return moi

ten = ['Sydney', 'Melbourne', 'Perth', 'Canberra', 'Brisbane', 'Hobart']
p = [.50, .25, .10, .08, .05, .02]
q = [.30, .05, .05, .50, .06, .04]
C = phep_sua(p, q)
moi = chon_roi_bu(C, 1)
for t, a, b in zip(ten, C, moi):
    print(f'{t:10s} đầy đủ {a:+.3f}   chọn rồi bù {b:+.3f}')
#% checks
import numpy as np

def check_phep_sua():
    "Phép sửa trên cả từ vựng"
    C = phep_sua([.5, .5], [.8, .2])
    assert C is not None and C is not ..., 'phep_sua chưa trả về gì. Hãy điền vào chỗ `...`.'
    C = [float(x) for x in C]
    dung = .5 * (np.log(.5 / .8) - np.log(.5 / .2)) / 2
    assert not gan(C[0], .5 * np.log(.5 / .8), 1e-6), 'Tổng các lực đang khác 0. Bạn nhân p với log-tỉ số mà chưa trừ mức trung bình D.'
    assert not gan(C, [-dung, dung], 1e-6), 'Các con số đúng độ lớn nhưng ngược dấu. Log-tỉ số ở đây là student trên teacher, ln(p/q).'
    assert not gan(C[0], 2 * dung, 1e-6), 'Bạn mới có r − D. Còn phải nhân với xác suất của student.'
    assert gan(C, [dung, -dung], 1e-6), f'Với p = 0,5; 0,5 và q = 0,8; 0,2, lực ở token đầu phải khoảng −0,3466, hàm đang cho {so(C[0], 4)}.'

def check_chon():
    "Chọn theo độ lớn, mỗi phía k token"
    C = np.array([.30, .05, .01, -.06, -.20, -.10])
    m = chon_roi_bu(C, 2)
    assert m is not None and m is not ..., 'chon_roi_bu chưa trả về gì.'
    giu = [i for i in range(6) if abs(m[i]) > 1e-12]
    assert giu, 'Mọi lực đều bằng 0. Bạn chưa ghi các token được giữ vào kết quả.'
    assert giu != [0, 1, 2, 3] and len(giu) == 4, f'Với k = 2, mỗi phía giữ hai token nên có bốn token khác 0. Hàm đang giữ {len(giu)}.'
    assert giu == [0, 1, 4, 5], f'Phải giữ các vị trí 0, 1 (đẩy xuống) và 4, 5 (kéo lên), hàm đang giữ {giu}.'

def check_bu():
    "Bù để giữ tổng của mỗi phía"
    C = np.array([.30, .05, .01, -.06, -.20, -.10])
    m = [float(x) for x in chon_roi_bu(C, 2)]
    assert not gan(m[0], .30, 1e-9), 'Token được giữ vẫn nguyên lực cũ. Phần lực của các token bị bỏ chưa có ai gánh.'
    assert not gan(m[0], .31, 1e-9), 'Mỗi token được giữ đang gánh trọn phần bị bỏ, nên tổng bị thừa. Hãy chia đều cho k token.'
    assert not gan(m[4], -.17, 1e-9), 'Ở phía kéo lên, bù đang làm lực yếu đi. Phần bị bỏ ở phía này cũng là số âm.'
    assert not gan(m[0], .30 * .36 / .35, 1e-9), 'Bạn đã phóng to theo tỉ lệ. Bài báo cộng cùng một lượng cho mỗi token được giữ.'
    assert gan(m, [.305, .055, 0, 0, -.23, -.13], 1e-9), f'Sau khi bù, lực ở vị trí 0 phải là 0,305 và ở vị trí 4 phải là −0,23. Hàm đang cho {so(m[0], 4)} và {so(m[4], 4)}.'

def check_tong():
    "Tổng bằng 0 trên từ vựng lớn hơn"
    r = np.random.default_rng(3)
    p, q = r.dirichlet(np.ones(200)), r.dirichlet(np.ones(200))
    C = np.array(phep_sua(p, q))
    m = np.array(chon_roi_bu(C, 5))
    assert gan(float(m.sum()), 0, 1e-9), f'Với 200 token và k = 5, tổng sau khi bù là {so(float(m.sum()), 4)}, đáng lẽ bằng 0.'
    assert gan(float(np.abs(m).sum()), float(np.abs(C).sum()), 1e-9), 'Tổng độ lớn của lực đã thay đổi. Mỗi phía phải giữ đúng tổng ban đầu của nó.'
#% note
# Hãy thử in thêm khoảng cách từ kết quả tới $C$, trước và sau khi bù. Bù luôn làm khoảng cách theo từng ô tăng lên hoặc giữ nguyên. Đổi lại, tổng lực đẩy và tổng lực kéo không mất đi phần nào.
#% wrong | chưa trừ mức trung bình
import numpy as np
def phep_sua(p, q):
    p, q = np.array(p, float), np.array(q, float)
    return p * np.log(p / q)
def chon_roi_bu(C, k):
    return C
#% wrong | chưa có ai gánh
import numpy as np
def phep_sua(p, q):
    p, q = np.array(p, float), np.array(q, float)
    r = np.log(p / q)
    return p * (r - (p * r).sum())
def chon_roi_bu(C, k):
    C = np.array(C, float)
    m = np.zeros_like(C)
    o = np.argsort(C)
    for g in (o[:k], o[-k:]):
        m[g] = C[g]
    return m
#% wrong | gánh trọn phần bị bỏ
import numpy as np
def phep_sua(p, q):
    p, q = np.array(p, float), np.array(q, float)
    r = np.log(p / q)
    return p * (r - (p * r).sum())
def chon_roi_bu(C, k):
    C = np.array(C, float)
    m = np.zeros_like(C)
    o = np.argsort(C)
    for g, t in ((o[:k], C[C < 0].sum()), (o[-k:], C[C > 0].sum())):
        m[g] = C[g] + t - C[g].sum()
    return m
#% wrong | ngược dấu
import numpy as np
def phep_sua(p, q):
    p, q = np.array(p, float), np.array(q, float)
    r = np.log(q / p)
    return p * (r - (p * r).sum())
def chon_roi_bu(C, k):
    return C

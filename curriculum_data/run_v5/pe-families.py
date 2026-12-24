#: PE1.5 | 10 phút | Trừ điểm theo khoảng cách, che phần tương lai
#
# Bạn có ma trận điểm nội dung `diem`, cỡ $T\times T$: hàng $i$ là query ở vị trí $i$, cột $j$ là key ở vị trí $j$. Viết hàm `alibi` trả về ma trận trọng số attention của causal attention có ALiBi với độ dốc `doc`.
#
# - Với key không nằm ở tương lai ($j\le i$), điểm bị trừ $m(i-j)$, trong đó $m$ là độ dốc.
# - Key ở tương lai ($j>i$) bị che hẳn: trọng số bằng 0.
# - Mỗi hàng đi qua softmax để cộng lại bằng 1.
#
# Bài này cho thấy hai thứ khác nhau: độ lệch chỉ làm nghiêng điểm, còn mask mới cấm nhìn.
#% starter
import numpy as np

def alibi(diem, doc):
    s = np.array(diem, dtype=float)
    T = s.shape[0]
    i = np.arange(T)[:, None]   # vị trí của query, theo hàng
    j = np.arange(T)[None, :]   # vị trí của key, theo cột
    # 1. Trừ vào điểm một lượng bằng độ dốc nhân khoảng cách i - j.
    # 2. Ở những ô mà key nằm sau query, đặt điểm bằng -np.inf.
    # 3. Softmax theo từng hàng (trừ giá trị lớn nhất của hàng trước khi lấy mũ).
    return ...

print(alibi(np.zeros((3, 3)), np.log(2)))
#% solution
import numpy as np

def alibi(diem, doc):
    s = np.array(diem, dtype=float)
    T = s.shape[0]
    i = np.arange(T)[:, None]
    j = np.arange(T)[None, :]
    z = s - doc * (i - j)
    z = np.where(j > i, -np.inf, z)
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

print(alibi(np.zeros((3, 3)), np.log(2)))
#% checks
import numpy as np

def check_hang():
    "Mỗi hàng là một phân phối"
    w = alibi(np.zeros((4, 4)), 0.5)
    assert w is not None and w is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    w = np.array(w, dtype=float)
    assert w.shape == (4, 4), f'Điểm cỡ 4 x 4 thì trọng số cũng phải cỡ 4 x 4, hàm đang cho {w.shape}.'
    tong = w.sum(axis=1)
    assert gan(tong, [1, 1, 1, 1], 1e-6), f'Hàng cuối đang cộng lại bằng {so(tong[-1])}. Bạn đã chia cho tổng của từng hàng chưa?'

def check_tuong_lai():
    "Không nhìn key ở tương lai"
    w = np.array(alibi(np.zeros((4, 4)), 0.5), dtype=float)
    tuong_lai = w[np.triu_indices(4, k=1)]
    assert gan(tuong_lai.sum(), 0, 1e-9), f'Các key ở tương lai đang nhận tổng trọng số {so(tuong_lai.sum())}. Ô có j > i phải bị che bằng âm vô hạn trước softmax, đặt bằng 0 thì vẫn còn trọng số.'
    assert gan(w[0, 0], 1), f'Query đầu tiên chỉ được nhìn chính nó, nên trọng số phải bằng 1, hàm đang cho {so(w[0, 0])}.'

def check_doc():
    "Càng xa càng bị trừ điểm"
    w = np.array(alibi(np.zeros((3, 3)), np.log(2)), dtype=float)
    hang = w[2]
    assert not gan(hang, [1/3, 1/3, 1/3], 1e-4), 'Ba key ở hàng cuối đang chia đều 1/3. Bạn chưa trừ độ dốc nhân khoảng cách vào điểm.'
    assert not gan(hang, [4/7, 2/7, 1/7], 1e-4), 'Key xa nhất (cột 0) đang nặng nhất. Bạn đã đảo dấu khoảng cách: ALiBi trừ điểm của key ở xa, không cộng.'
    assert gan(hang, [1/7, 2/7, 4/7], 1e-4), f'Hàng cuối phải là 1/7, 2/7, 4/7 (từ key xa nhất tới chính nó), hàm đang cho {so(hang[0])}, {so(hang[1])}, {so(hang[2])}.'

def check_noi_dung():
    "Nội dung vẫn có thể thắng khoảng cách"
    diem = np.zeros((4, 4))
    diem[3, 0] = 3.0
    w = np.array(alibi(diem, 0.5), dtype=float)
    tho = np.exp(np.array([3 - 1.5, -1.0, -0.5, 0.0]))
    mong = tho / tho.sum()
    assert gan(w[3], mong, 1e-4), f'Với key 0 có điểm nội dung 3 và độ dốc 0,5, nó phải chiếm {so(mong[0])} trọng số của hàng cuối, hàm đang cho {so(w[3, 0])}. Bạn có giữ điểm nội dung khi trừ độ lệch không?'
#% note
# Ở bài kiểm tra cuối, key xa nhất bị trừ 1,5 điểm nhưng vẫn chiếm hơn nửa trọng số nhờ nội dung khớp. Độ lệch chỉ là một thiên hướng; chỉ phần bị che mới có trọng số đúng bằng 0.
#% wrong | đảo dấu khoảng cách
import numpy as np
def alibi(diem, doc):
    s = np.array(diem, dtype=float)
    T = s.shape[0]
    i = np.arange(T)[:, None]
    j = np.arange(T)[None, :]
    z = s + doc * (i - j)
    z = np.where(j > i, -np.inf, z)
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)
#% wrong | key ở tương lai
import numpy as np
def alibi(diem, doc):
    s = np.array(diem, dtype=float)
    T = s.shape[0]
    i = np.arange(T)[:, None]
    j = np.arange(T)[None, :]
    z = s - doc * np.abs(i - j)
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)
#% wrong | chưa trừ độ dốc
import numpy as np
def alibi(diem, doc):
    s = np.array(diem, dtype=float)
    T = s.shape[0]
    i = np.arange(T)[:, None]
    j = np.arange(T)[None, :]
    z = np.where(j > i, -np.inf, s)
    e = np.exp(z - z.max(axis=1, keepdims=True))
    return e / e.sum(axis=1, keepdims=True)

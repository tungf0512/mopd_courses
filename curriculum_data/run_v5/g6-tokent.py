#: A3.6 | 10 phút | Độ bất ngờ không phải entropy
#
# Mỗi hàng của `P` là phân phối dự đoán ở một vị trí, `chon` là token đã được sinh ở vị trí ấy. Viết ba hàm:
#
# - `entropy(p)`: entropy của một phân phối, tính bằng nat. Số hạng có $p=0$ góp 0 (vì $0\log0$ được coi là 0).
# - `bat_ngo(p, v)`: độ bất ngờ $-\log p(v)$ của token $v$ vừa sinh.
# - `mat_na_cao(H, ti_le)`: mảng True/False đánh dấu `round(len(H) * ti_le)` vị trí có entropy cao nhất.
#
# Phần in ra so hai cách chọn "20% vị trí đáng học": theo entropy và theo độ bất ngờ.
#% starter
import numpy as np

def entropy(p):
    p = np.asarray(p, dtype=float)
    # Cộng -p * log(p) trên những phần tử p > 0.
    return ...

def bat_ngo(p, v):
    # Độ bất ngờ của token v.
    return ...

def mat_na_cao(H, ti_le=0.2):
    k = int(round(len(H) * ti_le))
    # Chuyển H thành mảng numpy, rồi đánh dấu True ở k vị trí có H lớn nhất, còn lại False.
    return ...

P = [[0.999, 0.001, 0.0], [0.4, 0.3, 0.3], [0.98, 0.01, 0.01],
     [0.34, 0.33, 0.33], [0.9, 0.1, 0.0]]
chon = [1, 0, 0, 2, 0]
H = [entropy(p) for p in P]
S = [bat_ngo(p, v) for p, v in zip(P, chon)]
print('Entropy:  ', H)
print('Bất ngờ:  ', S)
print('Theo entropy:', mat_na_cao(H, 0.4))
print('Theo bất ngờ:', mat_na_cao(S, 0.4))
#% solution
import numpy as np

def entropy(p):
    p = np.asarray(p, dtype=float)
    q = p[p > 0]
    return float(-np.sum(q * np.log(q)))

def bat_ngo(p, v):
    return float(-np.log(p[v]))

def mat_na_cao(H, ti_le=0.2):
    H = np.asarray(H, dtype=float)
    k = int(round(len(H) * ti_le))
    mask = np.zeros(len(H), dtype=bool)
    mask[np.argsort(-H)[:k]] = True
    return mask

P = [[0.999, 0.001, 0.0], [0.4, 0.3, 0.3], [0.98, 0.01, 0.01],
     [0.34, 0.33, 0.33], [0.9, 0.1, 0.0]]
chon = [1, 0, 0, 2, 0]
H = [entropy(p) for p in P]
S = [bat_ngo(p, v) for p, v in zip(P, chon)]
print('Entropy:  ', H)
print('Bất ngờ:  ', S)
print('Theo entropy:', mat_na_cao(H, 0.4))
print('Theo bất ngờ:', mat_na_cao(S, 0.4))
#% checks
def check_entropy():
    "Entropy của một phân phối"
    h = entropy([0.5, 0.5])
    assert h is not None and h is not ..., 'Hàm `entropy` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(h, 1), 'Entropy của [0,5; 0,5] đang là 1. Bạn đã dùng log cơ số 2 (bit). Bài dùng log tự nhiên, đơn vị nat.'
    assert not gan(h, -np.log(2)), 'Entropy đang âm. Bạn quên dấu trừ trước tổng p·log p.'
    assert gan(h, np.log(2)), f'Entropy của [0,5; 0,5] phải là ln 2 ≈ 0,6931, hàm đang cho {so(h)}.'
    h0 = entropy([0.7, 0.3, 0.0])
    assert h0 == h0, 'Phân phối có một số 0 cho ra nan, vì log 0 là âm vô cùng. Hãy bỏ qua các phần tử bằng 0.'
    assert gan(h0, -(0.7 * np.log(0.7) + 0.3 * np.log(0.3))), f'Entropy của [0,7; 0,3; 0] phải khoảng 0,6109, hàm đang cho {so(h0)}.'
    assert gan(entropy(np.full(100, 0.01)), np.log(100)), 'Phân phối đều trên 100 token phải có entropy ln 100 ≈ 4,605.'

def check_bat_ngo():
    "Độ bất ngờ của token vừa sinh"
    s = bat_ngo([0.999, 0.001], 1)
    assert s is not None and s is not ..., 'Hàm `bat_ngo` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(s, entropy([0.999, 0.001])), 'Độ bất ngờ đang bằng entropy của cả phân phối. Đề hỏi −log p của riêng token đã sinh.'
    assert gan(s, -np.log(0.001)), f'Token có xác suất 0,001 phải có độ bất ngờ khoảng 6,908, hàm đang cho {so(s)}.'

def check_mat_na():
    "Đánh dấu các vị trí entropy cao nhất"
    H = [0.1, 2.0, 0.05, 1.5, 0.3, 0.2, 0.0, 0.9, 0.4, 0.02]
    m = mat_na_cao(H, 0.2)
    assert m is not None and m is not ..., 'Hàm `mat_na_cao` chưa trả về gì. Hãy điền vào chỗ `...`.'
    m = np.asarray(m, dtype=bool)
    assert m.shape == (10,), f'Có 10 vị trí thì mặt nạ phải có 10 phần tử, hàm đang trả về {m.size}.'
    assert not (m[6] and m[9]), 'Bạn đang chọn các vị trí entropy thấp nhất. Đề hỏi những vị trí cao nhất.'
    assert m.sum() == 2, f'20% của 10 vị trí là 2, mặt nạ đang chọn {int(m.sum())} vị trí.'
    assert m[1] and m[3], 'Hai vị trí entropy cao nhất là 1 (2,0) và 3 (1,5), mặt nạ chưa chọn đúng.'
#% note
# Vị trí đầu tiên có độ bất ngờ lớn nhất (khoảng 6,9) mà entropy gần như bằng 0: một token hiếm ở chỗ rất chắc chắn. Chọn theo độ bất ngờ sẽ giữ nó và bỏ một ngã rẽ thật. Muốn mặt nạ theo entropy, log phải lưu cả phân phối.
#% wrong | log cơ số 2
import numpy as np
def entropy(p):
    p = np.asarray(p, dtype=float)
    q = p[p > 0]
    return float(-np.sum(q * np.log2(q)))
def bat_ngo(p, v):
    return float(-np.log(p[v]))
def mat_na_cao(H, ti_le=0.2):
    return None
#% wrong | bỏ qua các phần tử bằng 0
import numpy as np
def entropy(p):
    p = np.asarray(p, dtype=float)
    return float(-np.sum(p * np.log(p)))
def bat_ngo(p, v):
    return None
def mat_na_cao(H, ti_le=0.2):
    return None
#% wrong | entropy của cả phân phối
import numpy as np
def entropy(p):
    p = np.asarray(p, dtype=float)
    q = p[p > 0]
    return float(-np.sum(q * np.log(q)))
def bat_ngo(p, v):
    return entropy(p)
def mat_na_cao(H, ti_le=0.2):
    return None
#% wrong | entropy thấp nhất
import numpy as np
def entropy(p):
    p = np.asarray(p, dtype=float)
    q = p[p > 0]
    return float(-np.sum(q * np.log(q)))
def bat_ngo(p, v):
    return float(-np.log(p[v]))
def mat_na_cao(H, ti_le=0.2):
    H = np.asarray(H, dtype=float)
    k = int(round(len(H) * ti_le))
    mask = np.zeros(len(H), dtype=bool)
    mask[np.argsort(H)[:k]] = True
    return mask

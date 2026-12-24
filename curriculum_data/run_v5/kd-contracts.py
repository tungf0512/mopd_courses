#: KD4.2 | 12 phút | Lấy điểm teacher ở đúng ô
#
# Sau một lượt forward theo kiểu teacher forcing, teacher trả về một bảng log-xác suất: hàng $t$ là dự đoán sau khi đọc tới token thứ $t$ của chuỗi, mỗi cột là một token trong từ điển. Student cũng có một bảng như vậy.
#
# Viết hai hàm:
#
# - `vi_tri_cham(chuoi, do_dai_prompt)` trả về danh sách cặp `(hàng, token đích)` cần được chấm. Bỏ những đích thuộc prompt và những đích là `PAD`. EOS do student viết thì vẫn chấm.
# - `he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt)` trả về trung bình của $\log q-\log p$ trên đúng các cặp ấy.
#
# Bảng có thể chứa `nan` ở những ô không bao giờ được chấm, nên đừng tính hết rồi nhân với mask.
#% starter
import numpy as np

BOS, EOS, PAD = 0, 4, 5

def hang(xac_suat):
    "Một hàng log-xác suất trên từ điển 6 token. Token không nêu chia đều phần còn lại."
    con_lai = (1 - sum(xac_suat.values())) / (6 - len(xac_suat))
    return [np.log(xac_suat.get(k, con_lai)) for k in range(6)]

# Chuỗi [BOS, Q, A, EOS, PAD] với Q = 1, A = 2; prompt dài 2.
chuoi = [BOS, 1, 2, EOS, PAD]
log_q = np.array([hang({1: 0.5}), hang({2: 0.7}), hang({EOS: 0.9}), hang({})])
log_p = np.array([hang({1: 0.5}), hang({2: 0.4}), hang({EOS: 0.7}), hang({})])
log_q[:, PAD] = np.nan
log_p[:, PAD] = np.nan

def vi_tri_cham(chuoi, do_dai_prompt):
    # Hàng t dự đoán token chuoi[t + 1].
    # Giữ cặp (t, đích) khi đích nằm sau prompt và không phải PAD.
    return ...

def he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt):
    # Chỉ lấy các ô (hàng, đích) trả về từ vi_tri_cham, rồi tính trung bình.
    return ...

print(vi_tri_cham(chuoi, 2))
print(he_so_trung_binh(log_q, log_p, chuoi, 2))
#% solution
import numpy as np

BOS, EOS, PAD = 0, 4, 5

def hang(xac_suat):
    "Một hàng log-xác suất trên từ điển 6 token. Token không nêu chia đều phần còn lại."
    con_lai = (1 - sum(xac_suat.values())) / (6 - len(xac_suat))
    return [np.log(xac_suat.get(k, con_lai)) for k in range(6)]

chuoi = [BOS, 1, 2, EOS, PAD]
log_q = np.array([hang({1: 0.5}), hang({2: 0.7}), hang({EOS: 0.9}), hang({})])
log_p = np.array([hang({1: 0.5}), hang({2: 0.4}), hang({EOS: 0.7}), hang({})])
log_q[:, PAD] = np.nan
log_p[:, PAD] = np.nan

def vi_tri_cham(chuoi, do_dai_prompt):
    cap = []
    for t in range(len(chuoi) - 1):
        dich = chuoi[t + 1]
        if t + 1 >= do_dai_prompt and dich != PAD:
            cap.append((t, dich))
    return cap

def he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt):
    cap = vi_tri_cham(chuoi, do_dai_prompt)
    he_so = [log_q[t, dich] - log_p[t, dich] for t, dich in cap]
    return sum(he_so) / len(he_so)

print(vi_tri_cham(chuoi, 2))
print(he_so_trung_binh(log_q, log_p, chuoi, 2))
#% checks
import numpy as _np

_CHUOI = [0, 1, 2, 3, 2, 4, 5, 5]
_rng = _np.random.default_rng(4)
_Q = _np.log(_rng.dirichlet(_np.ones(6), size=7))
_P = _np.log(_rng.dirichlet(_np.ones(6), size=7))
_Q[:, 5] = _np.nan
_P[:, 5] = _np.nan
_DUNG = [(2, 3), (3, 2), (4, 4)]

def check_vi_tri():
    "Chọn đúng các ô cần chấm"
    cap = vi_tri_cham(_CHUOI, 3)
    assert cap is not None and cap is not ..., '`vi_tri_cham` chưa trả về gì. Hãy điền vào chỗ `...` đầu tiên.'
    cap = [(int(t), int(d)) for t, d in cap]
    assert all(d != 5 for t, d in cap), f'Danh sách có cặp với đích là PAD: {cap}. PAD chỉ để lấp chỗ trống, không ai chọn nó.'
    assert any(d == 4 for t, d in cap), f'Thiếu cặp có đích là EOS: {cap}. Quyết định dừng là hành động của student, nên vẫn phải chấm.'
    assert not any(_CHUOI[t] == d and _CHUOI[t + 1] != d for t, d in cap), f'Có cặp mà hàng t chấm chính token thứ t: {cap}. Hàng t đã đọc token đó rồi, nó dự đoán token chuoi[t + 1].'
    assert all(t + 1 >= 3 for t, d in cap), f'Có cặp mà đích còn thuộc prompt: {cap}. Prompt dài 3 nên đích đầu tiên được chấm là chuoi[3].'
    assert cap == _DUNG, f'Với prompt dài 3, các cặp phải là {_DUNG}. Hàm đang cho {cap}.'

def check_trung_binh():
    "Trung bình hệ số trên đúng các ô"
    x = he_so_trung_binh(_Q, _P, _CHUOI, 3)
    assert x is not None and x is not ..., '`he_so_trung_binh` chưa trả về gì.'
    assert x == x, 'Kết quả là nan. Có lẽ bạn tính trên mọi ô rồi nhân với mask, mà nan nhân 0 vẫn là nan. Hãy chỉ lấy các ô cần chấm.'
    dung = sum(_Q[t, d] - _P[t, d] for t, d in _DUNG) / 3
    tong = sum(_Q[t, d] - _P[t, d] for t, d in _DUNG)
    assert not gan(x, tong), f'Hàm đang cho tổng ({so(round(tong, 4))}), chưa chia cho số ô được chấm.'
    assert not gan(x, tong / 7), 'Bạn chia cho 7, số hàng của bảng. Mẫu số chỉ đếm những ô được chấm.'
    assert not gan(x, -dung), 'Kết quả bị đổi dấu. Hệ số là log q trừ log p: teacher trừ student.'
    assert gan(x, dung, 1e-6), f'Trung bình đúng là {so(round(dung, 4))}, hàm đang cho {so(x)}.'
#% note
# Với chuỗi trong khung, hai hệ số là 0,5596 và 0,2513, trung bình 0,4055. Cả hai cùng dương: kỳ vọng của hệ số không dương, còn từng lần chọn cụ thể thì có thể dương.
#% wrong | hàng t chấm chính token thứ t
import numpy as np
PAD = 5
def vi_tri_cham(chuoi, do_dai_prompt):
    return [(t, chuoi[t]) for t in range(len(chuoi) - 1) if t >= do_dai_prompt and chuoi[t] != PAD]
def he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt):
    cap = vi_tri_cham(chuoi, do_dai_prompt)
    return sum(log_q[t, d] - log_p[t, d] for t, d in cap) / len(cap)
#% wrong | Thiếu cặp có đích là EOS
import numpy as np
PAD, EOS = 5, 4
def vi_tri_cham(chuoi, do_dai_prompt):
    return [(t, chuoi[t + 1]) for t in range(len(chuoi) - 1) if t + 1 >= do_dai_prompt and chuoi[t + 1] not in (PAD, EOS)]
def he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt):
    cap = vi_tri_cham(chuoi, do_dai_prompt)
    return sum(log_q[t, d] - log_p[t, d] for t, d in cap) / len(cap)
#% wrong | nan nhân 0 vẫn là nan
import numpy as np
PAD = 5
def vi_tri_cham(chuoi, do_dai_prompt):
    return [(t, chuoi[t + 1]) for t in range(len(chuoi) - 1) if t + 1 >= do_dai_prompt and chuoi[t + 1] != PAD]
def he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt):
    dich = np.array(chuoi[1:])
    mask = np.array([1.0 if (t + 1 >= do_dai_prompt and d != PAD) else 0.0 for t, d in enumerate(dich)])
    hs = log_q[np.arange(len(dich)), dich] - log_p[np.arange(len(dich)), dich]
    return float((hs * mask).sum() / mask.sum())
#% wrong | đích còn thuộc prompt
import numpy as np
PAD = 5
def vi_tri_cham(chuoi, do_dai_prompt):
    return [(t, chuoi[t + 1]) for t in range(len(chuoi) - 1) if chuoi[t + 1] != PAD]
def he_so_trung_binh(log_q, log_p, chuoi, do_dai_prompt):
    cap = vi_tri_cham(chuoi, do_dai_prompt)
    return sum(log_q[t, d] - log_p[t, d] for t, d in cap) / len(cap)

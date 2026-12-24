#: DP3.2 | 15 phút | Từ logit tới điểm của một câu
#
# Bạn có logit của mô hình tại mọi vị trí của một chuỗi. Hãy tính $\log\pi(A\mid x)$: tổng log-xác suất các token của câu trả lời, kể cả EOS, không tính prompt và PAD.
#
# - `logits[i]` là một dãy điểm trên cả bộ từ vựng, dùng để đoán token đứng **ngay sau** vị trí `i`.
# - `ids` là chuỗi token, đã đệm PAD ở cuối.
# - `bat_dau` là vị trí token đầu tiên của câu trả lời, `do_dai` là số token thật, tính cả EOS.
#
# Trong bộ từ vựng này, EOS và PAD dùng chung mã 0.
#% starter
import numpy as np

def log_softmax(z):
    z = np.array(z, dtype=float)
    z = z - z.max(axis=-1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=-1, keepdims=True))

def diem_cau(logits, ids, bat_dau, do_dai):
    logp = log_softmax(logits)
    tong = 0.0
    # 1. Sửa range để đi qua đúng những vị trí thuộc câu trả lời.
    for t in range(0):
        # 2. Token ids[t] được đoán từ hàng nào của logp? Cộng số ấy vào tong.
        tong += ...
    return tong

# BOS, Q, A, EOS, PAD
ids = [1, 2, 3, 0, 0]
logits = [[0, 0, 5, 0], [0, 0, 0, 2], [3, 0, 0, 0], [1, 1, 1, 1], [9, 0, 0, 0]]
print(diem_cau(logits, ids, bat_dau=2, do_dai=4))
#% solution
import numpy as np

def log_softmax(z):
    z = np.array(z, dtype=float)
    z = z - z.max(axis=-1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=-1, keepdims=True))

def diem_cau(logits, ids, bat_dau, do_dai):
    logp = log_softmax(logits)
    tong = 0.0
    for t in range(bat_dau, do_dai):
        tong += logp[t - 1][ids[t]]
    return tong

# BOS, Q, A, EOS, PAD
ids = [1, 2, 3, 0, 0]
logits = [[0, 0, 5, 0], [0, 0, 0, 2], [3, 0, 0, 0], [1, 1, 1, 1], [9, 0, 0, 0]]
print(diem_cau(logits, ids, bat_dau=2, do_dai=4))
#% checks
def _de():
    rng = np.random.default_rng(3)
    z = rng.normal(0, 1.5, (8, 5))
    ids = [1, 4, 2, 3, 4, 0, 0, 0]
    lp = z - np.log(np.exp(z).sum(-1, keepdims=True))
    dung = sum(lp[t - 1][ids[t]] for t in range(3, 6))
    return z, ids, lp, dung

def check_lech_o():
    "Ghép đúng logit với token kế tiếp"
    z, ids, lp, dung = _de()
    d = diem_cau(z, ids, 3, 6)
    assert d is not None and d is not ..., 'Hàm `diem_cau` chưa trả về điểm.'
    assert not gan(d, 0), 'Điểm vẫn bằng 0, vòng lặp chưa đi qua vị trí nào. Hãy điền lại `range`.'
    assert not gan(d, sum(lp[t][ids[t]] for t in range(3, 6))), 'Bạn chấm token bằng logit ở chính ô của nó, tức là ở chỗ mô hình đã đọc xong đáp án. Hãy lấy hàng ngay trước.'
    assert not gan(d, sum(lp[t][ids[t + 1]] for t in range(3, 6))), 'Cách ghép logit với token đúng rồi, nhưng cả đoạn bị trễ một ô: token đầu của câu trả lời bị bỏ, còn một ô PAD lại được chấm.'
    assert not gan(d, sum(z[t - 1][ids[t]] for t in range(3, 6))), 'Bạn cộng logit thô. Hãy dùng `logp`, vì mỗi vị trí có một mẫu số softmax riêng.'

def check_bien():
    "Có EOS, không có prompt và PAD"
    z, ids, lp, dung = _de()
    d = diem_cau(z, ids, 3, 6)
    f = lambda a, b: sum(lp[t - 1][ids[t]] for t in range(a, b))
    assert not gan(d, f(3, 5)), 'Bạn bỏ sót EOS. Mô hình phải tự viết ra token này để dừng, nên nó được tính vào điểm.'
    assert not gan(d, f(3, 8)), 'Các ô PAD cũng đang được cộng vào. Hãy dừng ở `do_dai`.'
    assert not gan(d, f(1, 6)), 'Bạn đã cộng cả prompt. Hãy bắt đầu từ `bat_dau`.'
    assert not gan(d, f(4, 6)), 'Token đầu tiên của câu trả lời bị bỏ sót.'
    assert not gan(d, dung / 3), 'Bạn đã chia cho số token. DPO chuẩn dùng tổng, vì nó cần xác suất của cả câu.'
    assert gan(d, dung), f'Điểm của câu này phải là {so(dung)}, hàm đang cho {so(d)}.'

def check_pad():
    "Đệm thêm PAD thì điểm không đổi"
    z, ids, lp, dung = _de()
    z2 = np.concatenate([z, np.full((2, 5), 7.0)])
    assert gan(diem_cau(z2, ids + [0, 0], 3, 6), dung), 'Vẫn câu trả lời ấy, chỉ đệm thêm hai ô PAD mà điểm đã đổi.'
#% note
# Đây là một trong bốn con số của DPO. Chạy hàm này cho hai câu, mỗi câu với hai mô hình, là bạn có đủ bốn. Phép thử cuối đáng giữ lại trong dự án thật: đệm thêm PAD mà điểm đổi thì mặt nạ đang sai ở đâu đó.
#% wrong | logit ở chính ô của nó
import numpy as np
def diem_cau(logits, ids, bat_dau, do_dai):
    z = np.array(logits, dtype=float)
    lp = z - np.log(np.exp(z).sum(-1, keepdims=True))
    return sum(lp[t][ids[t]] for t in range(bat_dau, do_dai))
#% wrong | bỏ sót EOS
import numpy as np
def diem_cau(logits, ids, bat_dau, do_dai):
    z = np.array(logits, dtype=float)
    lp = z - np.log(np.exp(z).sum(-1, keepdims=True))
    return sum(lp[t - 1][ids[t]] for t in range(bat_dau, len(ids)) if ids[t] != 0)
#% wrong | cộng logit thô
import numpy as np
def diem_cau(logits, ids, bat_dau, do_dai):
    return sum(logits[t - 1][ids[t]] for t in range(bat_dau, do_dai))
#% wrong | chia cho số token
import numpy as np
def diem_cau(logits, ids, bat_dau, do_dai):
    z = np.array(logits, dtype=float)
    lp = z - np.log(np.exp(z).sum(-1, keepdims=True))
    return np.mean([lp[t - 1][ids[t]] for t in range(bat_dau, do_dai)])

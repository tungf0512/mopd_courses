#: SF1.5 | 12 phút | Loss SFT trên một chuỗi thật ngắn
#
# Mô hình đọc cả chuỗi `ids` và trả về bảng `logits`, mỗi vị trí một hàng. Hàng ở vị trí $t$ dùng để đoán token ở vị trí $t+1$. Danh sách `mask` ghi 1 ở những token thuộc câu trả lời, thẳng hàng với `ids`.
#
# Viết hàm `loss_sft` trả về trung bình của $-\log p$ trên **những nhãn được chấm**. Hàm `log_softmax` đã có sẵn.
#
# Chương trình in ra hai con số: loss khi mô hình đoán đúng hết, và loss khi nó quên cách dừng.
#% starter
import numpy as np

def log_softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=-1, keepdims=True))

def loss_sft(logits, ids, mask):
    logits, ids, mask = np.array(logits, dtype=float), np.array(ids), np.array(mask)
    # 1. Ghép mỗi hàng logit với nhãn của nó. Vị trí cuối không còn gì để đoán.
    # 2. Lấy log-xác suất mà mô hình dành cho từng nhãn.
    # 3. Mặt nạ đi theo nhãn. Chỉ lấy trung bình trên các nhãn được chấm.
    return ...

# 0 = BOS, 1 = U, 2 = A, 3 = EOT
ids  = [0, 1, 2, 3]
mask = [0, 0, 1, 1]
logits = np.zeros((4, 4))
logits[1, 2] = 5     # đọc xong U, đoán A
logits[2, 3] = 5     # đọc xong A, đoán EOT
print('đoán đúng hết:', loss_sft(logits, ids, mask))
logits[2, 3] = 0     # không biết phải dừng
print('quên dừng:    ', loss_sft(logits, ids, mask))
#% solution
import numpy as np

def log_softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=-1, keepdims=True))

def loss_sft(logits, ids, mask):
    logits, ids, mask = np.array(logits, dtype=float), np.array(ids), np.array(mask)
    nhan = ids[1:]
    logp = log_softmax(logits[:-1])
    logp_nhan = logp[np.arange(len(nhan)), nhan]
    mask_nhan = mask[1:]
    return -(logp_nhan * mask_nhan).sum() / mask_nhan.sum()

# 0 = BOS, 1 = U, 2 = A, 3 = EOT
ids  = [0, 1, 2, 3]
mask = [0, 0, 1, 1]
logits = np.zeros((4, 4))
logits[1, 2] = 5     # đọc xong U, đoán A
logits[2, 3] = 5     # đọc xong A, đoán EOT
print('đoán đúng hết:', loss_sft(logits, ids, mask))
logits[2, 3] = 0     # không biết phải dừng
print('quên dừng:    ', loss_sft(logits, ids, mask))
#% checks
import numpy as np

_ids, _mask = [4, 1, 3, 0, 2, 5], [0, 0, 0, 1, 1, 1]

def _so_lieu():
    logits = np.random.default_rng(5).normal(size=(6, 6)) * 2
    logp = logits - np.log(np.exp(logits).sum(1, keepdims=True))
    return logits, logp

def _loss(logits, ids, mask):
    kq = loss_sft(logits.copy(), list(ids), list(mask))
    assert kq is not None and kq is not ..., 'Hàm chưa trả về loss. Hãy điền vào chỗ `...`.'
    assert np.size(kq) == 1, f'Loss phải là một con số, hàm đang trả về {np.size(kq)} số. Bạn đã lấy trung bình chưa?'
    return float(kq)

def check_deu():
    "Mô hình đoán đều"
    l = _loss(np.zeros((4, 8)), [0, 1, 2, 3], [0, 0, 1, 1])
    assert l > 0, f'Loss đang là {so(l)}. Log-xác suất luôn âm hoặc bằng 0, nên phải đổi dấu.'
    assert not gan(l, 2 * np.log(8)), 'Loss gấp đôi mức đúng. Có 2 nhãn được chấm mà bạn mới lấy tổng, chưa chia.'
    assert not gan(l, 2 * np.log(8) / 3), 'Bạn đang chia cho cả 3 nhãn, gồm nhãn bị che. Mẫu số chỉ đếm những nhãn được chấm.'
    assert not gan(l, 2 * np.log(8) / 4), 'Bạn đang chia cho cả 4 token của chuỗi. Mẫu số chỉ đếm những nhãn được chấm.'
    assert gan(l, np.log(8)), f'Từ điển có 8 token và mô hình đoán đều, nên loss phải là ln 8, khoảng 2,0794. Hàm đang cho {so(l)}.'

def check_dich():
    "Ghép đúng logit với nhãn"
    z, logp = _so_lieu()
    l = _loss(z, _ids, _mask)
    hang = np.arange(6)
    thang = -logp[hang, _ids]
    dung = -logp[hang[:-1], _ids[1:]]
    assert not gan(l, thang[3:].mean()), 'Bạn đang chấm hàng logit ở vị trí t với chính token ở vị trí t. Token ấy mô hình đã đọc rồi, nó phải đoán token kế tiếp.'
    assert not gan(l, dung[3:].mean()) and not gan(l, dung[3:].sum() / 3), 'Mặt nạ bị lệch một ô: token đầu tiên của câu trả lời không được chấm. Nhãn đã bỏ phần tử đầu thì mặt nạ cũng phải bỏ phần tử đầu.'
    assert not gan(l, dung.mean()), 'Bạn đang chấm cả câu hỏi. Mặt nạ chưa được dùng tới.'
    assert not gan(l, dung[:2].mean()), 'Mặt nạ bị ngược: bạn đang chấm câu hỏi và bỏ câu trả lời.'
    assert gan(l, dung[2:].mean()), f'Loss phải là {so(dung[2:].mean())}, hàm đang cho {so(l)}. Thử in ra từng cặp: hàng logit nào, nhãn nào, có được chấm không.'

def check_hai_luot():
    "Hội thoại có hai lượt trả lời"
    z, logp = _so_lieu()
    dung = -logp[np.arange(5), _ids[1:]]
    l = _loss(z, _ids, [0, 1, 1, 0, 0, 1])
    assert gan(l, dung[[0, 1, 4]].mean()), f'Câu trả lời có thể nằm ở nhiều đoạn, xen giữa là lời người dùng. Với mặt nạ 0 1 1 0 0 1, loss phải là {so(dung[[0, 1, 4]].mean())}, hàm đang cho {so(l)}.'
#% note
# Hai con số in ra khác hẳn nhau vì EOT được chấm. Nếu mặt nạ bỏ mất EOT, hai lần chạy sẽ cho cùng một loss và bạn không hề biết mô hình quên cách dừng.
#% wrong | bị lệch một ô
import numpy as np
def loss_sft(logits, ids, mask):
    ids, mask = np.array(ids), np.array(mask)
    logp = logits - np.log(np.exp(logits).sum(1, keepdims=True))
    dung = logp[np.arange(len(ids) - 1), ids[1:]]
    m = mask[:-1]
    return -(dung * m).sum() / m.sum()
#% wrong | mô hình đã đọc rồi
import numpy as np
def loss_sft(logits, ids, mask):
    ids, mask = np.array(ids), np.array(mask)
    logp = logits - np.log(np.exp(logits).sum(1, keepdims=True))
    return -(logp[np.arange(len(ids)), ids] * mask).sum() / mask.sum()
#% wrong | gồm nhãn bị che
import numpy as np
def loss_sft(logits, ids, mask):
    ids, mask = np.array(ids), np.array(mask)
    logp = logits - np.log(np.exp(logits).sum(1, keepdims=True))
    return -(logp[np.arange(len(ids) - 1), ids[1:]] * mask[1:]).mean()
#% wrong | đang chấm cả câu hỏi
import numpy as np
def loss_sft(logits, ids, mask):
    ids = np.array(ids)
    logp = logits - np.log(np.exp(logits).sum(1, keepdims=True))
    return -logp[np.arange(len(ids) - 1), ids[1:]].mean()

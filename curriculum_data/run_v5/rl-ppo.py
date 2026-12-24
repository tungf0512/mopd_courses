#: R4.5 | 12 phút | Bao nhiêu token đã hết lực đẩy?
#
# Log huấn luyện PPO hay ghi "tỉ lệ bị cắt". Nhưng token nằm ngoài khoảng $[1-\varepsilon,\,1+\varepsilon]$ chưa chắc đã có gradient bằng 0. Hãy tự viết con số thật sự cần biết.
#
# Hàm nhận log-xác suất mới, log-xác suất lúc sinh mẫu và advantage của từng token (advantage khác 0). Trả về **tỉ lệ token mà mục tiêu có cắt đã nằm ngang**.
#
# Thử đoán trước với bốn token trong khung: cả bốn đều nằm ngoài khoảng, vậy tỉ lệ là bao nhiêu?
#% starter
import numpy as np

def ti_le_het_luc(logp_moi, logp_cu, A, eps=0.2):
    logp_moi, logp_cu, A = (np.array(v, dtype=float) for v in (logp_moi, logp_cu, A))
    # 1. Tỉ số xác suất mới trên cũ, tính từ hai log.
    r = ...
    # 2. Token nào đã đi quá biên theo hướng có lợi? (nhớ xét dấu của A)
    phang = ...
    # 3. Tỉ lệ của chúng trên tổng số token.
    return ...

cu  = np.log([0.5, 0.5, 0.5, 0.5])
moi = np.log([0.65, 0.35, 0.65, 0.35])
A   = [1, 1, -1, -1]
print(ti_le_het_luc(moi, cu, A))
#% solution
import numpy as np

def ti_le_het_luc(logp_moi, logp_cu, A, eps=0.2):
    logp_moi, logp_cu, A = (np.array(v, dtype=float) for v in (logp_moi, logp_cu, A))
    r = np.exp(logp_moi - logp_cu)
    da_tang_du = (A > 0) & (r > 1 + eps)
    da_giam_du = (A < 0) & (r < 1 - eps)
    phang = da_tang_du | da_giam_du
    return phang.mean()

cu  = np.log([0.5, 0.5, 0.5, 0.5])
moi = np.log([0.65, 0.35, 0.65, 0.35])
A   = [1, 1, -1, -1]
print(ti_le_het_luc(moi, cu, A))
#% checks
def _do(r, A, eps=.2):
    cu = np.log(np.full(len(r), .4))
    return ti_le_het_luc(cu + np.log(r), cu, A, eps)

def check_ti_so():
    "Tính tỉ số từ hai log"
    k = _do([1.0, 1.0, 1.0], [1, -1, 1])
    assert k is not None and k is not ..., 'Hàm chưa trả về tỉ lệ. Hãy điền ba chỗ `...`.'
    assert np.ndim(k) == 0, 'Hàm đang trả về cả một dãy. Đề hỏi một con số: tỉ lệ token đã nằm ngang.'
    assert gan(k, 0), f'Policy mới giống hệt policy cũ thì mọi tỉ số bằng 1 và chưa token nào hết lực. Hàm đang cho {so(k)}. Bạn đã đổi hiệu hai log thành tỉ số bằng exp chưa?'
    k = _do([1.5, 1.5, 1.5, 1.0], [1, 1, 1, 1])
    assert not gan(k, 3), 'Hàm trả về 3, tức là số token. Đề hỏi tỉ lệ, nên còn phải chia cho tổng số token.'
    assert not gan(k, 0), 'Ba trên bốn token tốt đã tăng xác suất 1,5 lần mà hàm báo chưa token nào hết lực. Có thể tỉ số đang bị lật (cũ chia mới), hoặc bạn đang so hiệu hai log với biên cắt.'
    assert gan(k, .75), f'Ba trên bốn token tốt có tỉ số 1,5 nên tỉ lệ phải là 0,75, hàm đang cho {so(k)}.'

def check_mot_chieu():
    "Phép cắt chỉ chặn một chiều"
    k = _do([1.3, .7, 1.3, .7, 1.3], [-1, 1, -1, 1, -1])
    assert not gan(k, 1), 'Bạn đếm mọi token nằm ngoài khoảng. Ở đây token dở lỡ tăng, token tốt lỡ giảm, nên phép min chọn bản chưa cắt và gradient vẫn còn để kéo chúng về.'
    assert not (0 < k < 1), f'Năm token này đều đi sai hướng nên chưa token nào hết lực, hàm lại cho {so(k)}. Hãy xét riêng trường hợp A > 0 và A < 0.'
    assert gan(k, 0), f'Năm token này đều đi sai hướng, tỉ lệ phải là 0, hàm đang cho {so(k)}.'

def check_du_hai_phia():
    "Đủ cả hai trường hợp, với ε khác"
    k = _do([.6, .75, 1.6, 1.25], [-2, -2, 3, 3], .3)
    assert not gan(k, .25), 'Bạn mới đếm được một phía. Token tốt tăng quá trần và token dở giảm quá sàn đều nằm ngang.'
    assert not gan(k, 1), 'Lần này ε là 0,3 nên khoảng cắt rộng hơn. Hàm có đang gõ cứng 0,2 không?'
    assert gan(k, .5), f'Chỉ hai tỉ số 0,6 và 1,6 đi quá biên với ε = 0,3, nên tỉ lệ là 0,5. Hàm đang cho {so(k)}.'
#% note
# Cả bốn token trong khung đều nằm ngoài khoảng, nhưng chỉ một nửa hết lực đẩy. Nửa còn lại là token đi sai hướng và đang được kéo về. Khi đọc log của một thư viện, hãy xem "clip fraction" của họ đếm theo cách nào.
#% wrong | đếm mọi token nằm ngoài khoảng
import numpy as np
def ti_le_het_luc(moi, cu, A, eps=0.2):
    r = np.exp(np.array(moi) - np.array(cu))
    return (np.abs(r - 1) > eps).mean()
#% wrong | mới đếm được một phía
import numpy as np
def ti_le_het_luc(moi, cu, A, eps=0.2):
    r = np.exp(np.array(moi) - np.array(cu))
    return ((np.array(A) > 0) & (r > 1 + eps)).mean()
#% wrong | tỉ số đang bị lật
import numpy as np
def ti_le_het_luc(moi, cu, A, eps=0.2):
    r, A = np.exp(np.array(cu) - np.array(moi)), np.array(A)
    return (((A > 0) & (r > 1 + eps)) | ((A < 0) & (r < 1 - eps))).mean()
#% wrong | bằng exp chưa
import numpy as np
def ti_le_het_luc(moi, cu, A, eps=0.2):
    r, A = np.array(moi) - np.array(cu), np.array(A)
    return (((A > 0) & (r > 1 + eps)) | ((A < 0) & (r < 1 - eps))).mean()

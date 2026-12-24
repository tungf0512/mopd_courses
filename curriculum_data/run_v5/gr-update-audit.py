#: GR3.3 | 10 phút | Ba cột thay cho một con số "clip fraction"
#
# Mỗi token trong batch có tỉ số `ti_so` (hiện tại chia cũ), một advantage `adv`, và cờ `che` cho biết nó bị mặt nạ bỏ ra hay không. Viết hàm `ba_cot` trả về ba tỉ lệ:
#
# - `ra_ngoai`: trong các token **không bị che**, tỉ lệ có tỉ số nằm ngoài $[1-\varepsilon,\,1+\varepsilon]$.
# - `phang`: trong các token không bị che, tỉ lệ đã rơi vào phần phẳng, tức gradient bằng 0. Phần phẳng phụ thuộc dấu: advantage dương thì phẳng khi tỉ số vượt $1+\varepsilon$, advantage âm thì phẳng khi tỉ số dưới $1-\varepsilon$.
# - `bi_che`: trong **mọi** token, tỉ lệ bị che.
#
# Token có advantage bằng 0 không tính là rơi vào phần phẳng.
#% starter
import numpy as np

def ba_cot(ti_so, adv, che, eps=0.2):
    r = np.array(ti_so, dtype=float)
    a = np.array(adv, dtype=float)
    che = np.array(che, dtype=bool)
    hop_le = ~che
    # 1. ra_ngoai: chỉ xét token hợp lệ, đếm tỉ số nằm ngoài khoảng cắt rồi chia cho số token hợp lệ.
    ra_ngoai = ...
    # 2. phang: chỉ xét token hợp lệ, xét riêng hai trường hợp advantage dương và advantage âm.
    phang = ...
    # 3. bi_che: tỉ lệ token bị che trên cả batch.
    bi_che = ...
    return ra_ngoai, phang, bi_che

print(ba_cot([1.4, 1.4, 0.7, 0.7], [1, -1, 1, -1], [False, False, False, False]))
#% solution
import numpy as np

def ba_cot(ti_so, adv, che, eps=0.2):
    r = np.array(ti_so, dtype=float)
    a = np.array(adv, dtype=float)
    che = np.array(che, dtype=bool)
    hop_le = ~che
    ngoai = (r > 1 + eps) | (r < 1 - eps)
    ra_ngoai = ngoai[hop_le].mean()
    la_phang = ((a > 0) & (r > 1 + eps)) | ((a < 0) & (r < 1 - eps))
    phang = la_phang[hop_le].mean()
    bi_che = che.mean()
    return ra_ngoai, phang, bi_che

print(ba_cot([1.4, 1.4, 0.7, 0.7], [1, -1, 1, -1], [False, False, False, False]))
#% checks
TI_SO = [1.4, 1.4, 0.7, 0.7, 1.3, 1.0, 1.5]
ADV = [1, -1, 1, -1, 1, 1, -1]
CHE = [False, False, False, False, False, False, True]

def check_che():
    "Tỉ lệ bị che"
    kq = ba_cot(TI_SO, ADV, CHE)
    assert kq is not None and kq is not ... and len(kq) == 3, 'Hàm phải trả về ba số: ra_ngoai, phang, bi_che.'
    assert all(x is not ... for x in kq), 'Còn chỗ `...` chưa điền trong ba tỉ lệ.'
    assert not gan(kq[2], 1 / 6), 'bi_che đang là 1/6. Tỉ lệ bị che tính trên mọi token, kể cả token bị che, nên mẫu số là 7.'
    assert gan(kq[2], 1 / 7), f'Có 1 trong 7 token bị che, bi_che phải là {so(1 / 7)}, hàm đang cho {so(kq[2])}.'

def check_ngoai():
    "Ra ngoài khoảng cắt, chỉ tính token hợp lệ"
    kq = ba_cot(TI_SO, ADV, CHE)
    assert not gan(kq[0], 6 / 7), 'ra_ngoai đang là 6/7: bạn đã đếm cả token bị che (tỉ số 1,5). Token bị che không góp vào loss nên không xét.'
    assert not gan(kq[0], 1.0), 'ra_ngoai đang là 1: tử số đã đếm cả token bị che, còn mẫu số chỉ đếm token hợp lệ.'
    assert gan(kq[0], 5 / 6), f'Trong 6 token hợp lệ có 5 token nằm ngoài [0,8; 1,2], ra_ngoai phải là {so(5 / 6)}, hàm đang cho {so(kq[0])}.'

def check_phang():
    "Phần phẳng phụ thuộc dấu của advantage"
    kq = ba_cot(TI_SO, ADV, CHE)
    assert not gan(kq[1], kq[0]), f'phang đang bằng đúng ra_ngoai ({so(kq[0])}). Ra ngoài khoảng chưa chắc mất gradient: tỉ số 1,4 với advantage âm vẫn còn lực.'
    assert not gan(kq[1], 2 / 6), 'phang đang là 1/3. Bạn đã đảo dấu: advantage dương phẳng ở phía trên 1 + ε, advantage âm phẳng ở phía dưới 1 − ε.'
    assert gan(kq[1], 3 / 6), f'Có 3 trong 6 token hợp lệ rơi vào phần phẳng, phang phải là 0,5, hàm đang cho {so(kq[1])}.'
#% note
# Cả 5 token ra ngoài khoảng, nhưng chỉ 3 token mất gradient. Một con số "clip fraction" duy nhất sẽ không cho bạn thấy khoảng chênh ấy.
#% wrong | đếm cả token bị che
import numpy as np
def ba_cot(ti_so, adv, che, eps=0.2):
    r = np.array(ti_so, dtype=float)
    a = np.array(adv, dtype=float)
    che = np.array(che, dtype=bool)
    ngoai = (r > 1 + eps) | (r < 1 - eps)
    la_phang = ((a > 0) & (r > 1 + eps)) | ((a < 0) & (r < 1 - eps))
    return ngoai.mean(), la_phang.mean(), che.mean()
#% wrong | Ra ngoài khoảng chưa chắc mất gradient
import numpy as np
def ba_cot(ti_so, adv, che, eps=0.2):
    r = np.array(ti_so, dtype=float)
    che = np.array(che, dtype=bool)
    ngoai = (r > 1 + eps) | (r < 1 - eps)
    return ngoai[~che].mean(), ngoai[~che].mean(), che.mean()
#% wrong | đảo dấu
import numpy as np
def ba_cot(ti_so, adv, che, eps=0.2):
    r = np.array(ti_so, dtype=float)
    a = np.array(adv, dtype=float)
    che = np.array(che, dtype=bool)
    ngoai = (r > 1 + eps) | (r < 1 - eps)
    la_phang = ((a < 0) & (r > 1 + eps)) | ((a > 0) & (r < 1 - eps))
    return ngoai[~che].mean(), la_phang[~che].mean(), che.mean()

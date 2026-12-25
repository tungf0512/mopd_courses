#: IN4.4 | 12 phút | Prompt nào làm hai mô hình cãi nhau?
#
# Hai mô hình đồ chơi trả lời "có" với xác suất $\sigma(w\cdot x)$. Bản sau có trọng số $w+\Delta w$. Bạn cầm một bộ prompt và phải tìm chỗ hai bản lệch nhau nhất.
#
# - Viết `kl_tung_prompt(w, dw, prompts)`: trả về danh sách $\mathrm{KL}(\text{trước}\,\|\,\text{sau})$, mỗi prompt một số. Với xác suất "có" là $p$ ở bản trước và $q$ ở bản sau, KL bằng $p\ln\frac pq+(1-p)\ln\frac{1-p}{1-q}$.
# - Viết `dau_bang(kls, k)`: trả về **số thứ tự** (đếm từ 0) của $k$ prompt có KL lớn nhất, lớn nhất đứng trước.
# - Viết `phan_cua_dung_dau(kls)`: riêng prompt lệch nhất chiếm bao nhiêu phần của tổng KL. Con số này cho biết trung bình có đang bị một prompt chi phối không.
#
# Hàm `xac_suat(w, x)` đã viết sẵn.
#% starter
import math

def xac_suat(w, x):
    z = sum(a * b for a, b in zip(w, x))
    return 1 / (1 + math.exp(-z))

def kl_tung_prompt(w, dw, prompts):
    kls = []
    # 1. Cộng w với dw để được trọng số của bản sau.
    # 2. Với mỗi prompt, tính p ở bản trước, q ở bản sau, rồi thêm KL vào kls.
    ...
    return kls

def dau_bang(kls, k):
    # Xếp các số thứ tự theo KL giảm dần rồi lấy k số đầu.
    ...
    return []

def phan_cua_dung_dau(kls):
    # KL lớn nhất chia cho tổng KL.
    ...
    return 0.0

w, dw = [0.5, -1.0], [0.0, 5.0]
prompts = [[2.0, 0.03], [2.4, -0.06], [2.8, 0.09], [3.2, -0.03], [3.6, 0.06], [4.0, -0.09], [4.4, 0.03], [4.8, -0.06], [0.0, 2.0]]
kls = kl_tung_prompt(w, dw, prompts)
if kls:
    print('KL trung bình:', round(sum(kls) / len(kls), 3))
print('Ba prompt đầu bảng:', dau_bang(kls, 3))
print('Phần của prompt đứng đầu:', round(phan_cua_dung_dau(kls), 3))
#% solution
import math

def xac_suat(w, x):
    z = sum(a * b for a, b in zip(w, x))
    return 1 / (1 + math.exp(-z))

def kl_tung_prompt(w, dw, prompts):
    w_sau = [a + b for a, b in zip(w, dw)]
    kls = []
    for x in prompts:
        p, q = xac_suat(w, x), xac_suat(w_sau, x)
        kls.append(p * math.log(p / q) + (1 - p) * math.log((1 - p) / (1 - q)))
    return kls

def dau_bang(kls, k):
    return sorted(range(len(kls)), key=lambda i: kls[i], reverse=True)[:k]

def phan_cua_dung_dau(kls):
    return max(kls) / sum(kls)

w, dw = [0.5, -1.0], [0.0, 5.0]
prompts = [[2.0, 0.03], [2.4, -0.06], [2.8, 0.09], [3.2, -0.03], [3.6, 0.06], [4.0, -0.09], [4.4, 0.03], [4.8, -0.06], [0.0, 2.0]]
kls = kl_tung_prompt(w, dw, prompts)
if kls:
    print('KL trung bình:', round(sum(kls) / len(kls), 3))
print('Ba prompt đầu bảng:', dau_bang(kls, 3))
print('Phần của prompt đứng đầu:', round(phan_cua_dung_dau(kls), 3))
#% checks
import math

def _s(z):
    return 1 / (1 + math.exp(-z))

def _kl(p, q):
    return p * math.log(p / q) + (1 - p) * math.log((1 - p) / (1 - q))

def check_kl():
    "KL của từng prompt"
    v = kl_tung_prompt([1.0, 0.0], [1.0, 2.0], [[1.0, 0.0], [0.0, 1.0]])
    assert v is not None and v is not ... and len(v) > 0, 'kl_tung_prompt chưa trả về số nào. Bạn đã thêm KL của từng prompt vào kls chưa?'
    assert len(v) == 2, f'Có 2 prompt thì phải có 2 số, hàm đang trả về {len(v)}.'
    dung = [_kl(_s(1), _s(2)), _kl(_s(0), _s(2))]
    assert not gan(v[1], _kl(_s(2), _s(0))), 'Bạn đã đảo chiều KL. Bản trước đứng bên trái nên p của bản trước làm trọng số và nằm ở tử.'
    assert not gan(v[0], 0), 'Prompt đầu đang có KL bằng 0. Trọng số của bản sau là w + dw. Bạn có đang dùng riêng dw không?'
    assert not gan(v[1], _s(0) * math.log(_s(0) / _s(2))), 'Bạn mới tính phần của câu trả lời "có". Phần của "không", với 1 − p và 1 − q, cũng phải cộng vào.'
    assert gan(v, dung), f'Hai số phải là {so(dung[0], 4)} và {so(dung[1], 4)}, hàm đang cho {so(v[0], 4)} và {so(v[1], 4)}.'

def check_xep():
    "Xếp đầu bảng"
    t = dau_bang([0.2, 5.0, 0.1, 3.0], 2)
    assert t is not None and t is not ... and len(t) > 0, 'dau_bang chưa trả về gì.'
    t = list(t)
    assert t != [5.0, 3.0], 'Bạn trả về giá trị KL. Bài cần số thứ tự, để còn quay lại đọc đúng prompt ấy.'
    assert t != [2, 0], 'Bạn xếp từ nhỏ tới lớn, nên đang lấy hai prompt mà hai mô hình đồng ý nhất.'
    assert t != [2, 4], 'Bạn đếm từ 1. Trong Python số thứ tự bắt đầu từ 0.'
    assert t == [1, 3], f'Với KL là 0,2; 5; 0,1; 3 thì hai prompt đầu bảng là số 1 và số 3, hàm đang cho {t}.'

def check_phan():
    "Phần của prompt đứng đầu"
    r = phan_cua_dung_dau([1.0, 6.0, 1.0])
    assert r is not None and r is not ..., 'phan_cua_dung_dau chưa trả về gì.'
    assert not gan(r, 6 / (8 / 3)), 'Bạn chia cho trung bình. Hãy chia cho tổng để ra một phần nằm giữa 0 và 1.'
    assert gan(r, 0.75), f'6 trên tổng 8 là 0,75, hàm đang cho {so(r)}.'
#% note
# Prompt số 8 chiếm hơn 99% tổng KL. Bỏ nó ra thì trung bình rơi từ khoảng $0{,}75$ xuống $0{,}006$, và hai mô hình trông như một. Vì vậy hãy đọc đầu bảng trước khi đọc trung bình.
#% wrong | dùng riêng dw
import math
def kl_tung_prompt(w, dw, prompts):
    # Quên cộng: lấy nguyên dw làm trọng số của bản sau.
    ra = []
    for x in prompts:
        p, q = xac_suat(w, x), xac_suat(dw, x)
        ra.append(p * math.log(p / q) + (1 - p) * math.log((1 - p) / (1 - q)))
    return ra
def xac_suat(w, x):
    return 1 / (1 + math.exp(-sum(a * b for a, b in zip(w, x))))
def dau_bang(kls, k):
    return []
def phan_cua_dung_dau(kls):
    return 0.0
#% wrong | đảo chiều KL
import math
def xac_suat(w, x):
    return 1 / (1 + math.exp(-sum(a * b for a, b in zip(w, x))))
def kl_tung_prompt(w, dw, prompts):
    sau = [a + b for a, b in zip(w, dw)]
    ra = []
    for x in prompts:
        q, p = xac_suat(w, x), xac_suat(sau, x)
        ra.append(p * math.log(p / q) + (1 - p) * math.log((1 - p) / (1 - q)))
    return ra
def dau_bang(kls, k):
    return []
def phan_cua_dung_dau(kls):
    return 0.0
#% wrong | từ nhỏ tới lớn
import math
def xac_suat(w, x):
    return 1 / (1 + math.exp(-sum(a * b for a, b in zip(w, x))))
def kl_tung_prompt(w, dw, prompts):
    sau = [a + b for a, b in zip(w, dw)]
    ra = []
    for x in prompts:
        p, q = xac_suat(w, x), xac_suat(sau, x)
        ra.append(p * math.log(p / q) + (1 - p) * math.log((1 - p) / (1 - q)))
    return ra
def dau_bang(kls, k):
    return sorted(range(len(kls)), key=lambda i: kls[i])[:k]
def phan_cua_dung_dau(kls):
    return max(kls) / sum(kls)

#: VR4.2 | 10 phút | RLOO có thật sự không chệch?
#
# Viết hàm `rloo(rewards)` trả về advantage của từng câu theo RLOO: điểm của câu $i$ trừ trung bình điểm của $G-1$ câu **còn lại**. Hãy tính trực tiếp bằng một vòng lặp, đừng dùng công thức $G/(G-1)$.
#
# Phần còn lại đã viết sẵn. Ta lấy một bài toán đồ chơi: mô hình chọn một trong ba đáp án theo softmax, đáp án 0 được 1 điểm, đáp án 2 được nửa điểm. Hàm `gradient_ky_vong` liệt kê **mọi** nhóm $G=3$ câu có thể bốc ra, tính gradient theo advantage của bạn rồi lấy trung bình có trọng số. Nếu `rloo` đúng, kết quả trùng với gradient thật của điểm thưởng kỳ vọng.
#% starter
import itertools
import numpy as np

def rloo(rewards):
    r = np.array(rewards, dtype=float)
    # Với mỗi câu i: lấy trung bình điểm của các câu khác i,
    # rồi lấy điểm của câu i trừ đi trung bình ấy.
    return ...

# ---- Phần dưới đã viết sẵn ----
def gradient_ky_vong(adv_fn, logits, diem, G=3):
    p = np.exp(logits) / np.exp(logits).sum()
    tong = np.zeros(len(p))
    for nhom in itertools.product(range(len(p)), repeat=G):
        xac_suat = np.prod([p[y] for y in nhom])
        adv = adv_fn([diem[y] for y in nhom])
        if adv is None or adv is ...:
            return tong    # rloo chưa xong thì trả về toàn số 0
        for y, a in zip(nhom, np.asarray(adv, dtype=float)):
            s = -p.copy()
            s[y] += 1          # gradient của log softmax theo logits
            tong += xac_suat * a * s / G
    return tong

def gradient_that(logits, diem):
    p = np.exp(logits) / np.exp(logits).sum()
    diem = np.array(diem, dtype=float)
    return p * (diem - p @ diem)

logits, diem = np.array([0.5, 0.0, -0.5]), [1, 0, 0.5]
print('RLOO của [1, 0, 0, 0]:', rloo([1, 0, 0, 0]))
print('Gradient kỳ vọng:', gradient_ky_vong(rloo, logits, diem))
print('Gradient thật:   ', gradient_that(logits, diem))
#% solution
import itertools
import numpy as np

def rloo(rewards):
    r = np.array(rewards, dtype=float)
    G = len(r)
    adv = np.zeros(G)
    for i in range(G):
        moc = (r.sum() - r[i]) / (G - 1)
        adv[i] = r[i] - moc
    return adv

# ---- Phần dưới đã viết sẵn ----
def gradient_ky_vong(adv_fn, logits, diem, G=3):
    p = np.exp(logits) / np.exp(logits).sum()
    tong = np.zeros(len(p))
    for nhom in itertools.product(range(len(p)), repeat=G):
        xac_suat = np.prod([p[y] for y in nhom])
        adv = adv_fn([diem[y] for y in nhom])
        if adv is None or adv is ...:
            return tong    # rloo chưa xong thì trả về toàn số 0
        for y, a in zip(nhom, np.asarray(adv, dtype=float)):
            s = -p.copy()
            s[y] += 1          # gradient của log softmax theo logits
            tong += xac_suat * a * s / G
    return tong

def gradient_that(logits, diem):
    p = np.exp(logits) / np.exp(logits).sum()
    diem = np.array(diem, dtype=float)
    return p * (diem - p @ diem)

logits, diem = np.array([0.5, 0.0, -0.5]), [1, 0, 0.5]
print('RLOO của [1, 0, 0, 0]:', rloo([1, 0, 0, 0]))
print('Gradient kỳ vọng:', gradient_ky_vong(rloo, logits, diem))
print('Gradient thật:   ', gradient_that(logits, diem))
#% checks
def check_tra_ve():
    "Hàm trả về một advantage cho mỗi câu"
    a = rloo([1, 1, 0, 0])
    assert a is not None and a is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    a = np.asarray(a, dtype=float)
    assert a.shape == (4,), f'Nhóm có 4 câu nhưng hàm trả về {a.size} số.'

def check_moc():
    "Mốc là trung bình của các câu còn lại"
    a = np.asarray(rloo([1, 1, 0, 0]), dtype=float)
    assert not gan(a[0], .5), 'Câu đúng đang được 0,5. Bạn đã trừ trung bình cả nhóm, tính cả câu đang chấm. RLOO bỏ câu ấy ra khỏi mốc.'
    assert not gan(a[0], 1), 'Câu đúng đang được 1. Bạn đã chia cho độ lệch chuẩn như GRPO, hoặc trừ một mốc chưa đúng. RLOO chỉ trừ trung bình các câu còn lại.'
    assert not gan(a[0], .75), 'Câu đúng đang được 0,75. Bạn cộng điểm các câu còn lại nhưng chia cho G. Bỏ một câu ra thì còn G − 1 câu.'
    assert gan(a, [2 / 3, 2 / 3, -2 / 3, -2 / 3], 1e-6), f'Với [1, 1, 0, 0], câu đúng phải được 2/3, hàm đang cho {so(a[0])}.'
    b = np.asarray(rloo([3, 0, 1]), dtype=float)
    assert gan(b, [2.5, -2, -0.5], 1e-6), f'Với [3, 0, 1], đáp án phải là [2,5; −2; −0,5], hàm đang cho [{so(b[0])}; {so(b[1])}; {so(b[2])}].'

def check_khong_chech():
    "Gradient kỳ vọng trùng gradient thật"
    lg, d = np.array([0.2, -0.3, 0.4]), [0, 1, 0.25]
    ky_vong, that = gradient_ky_vong(rloo, lg, d), gradient_that(lg, d)
    ti_so = ky_vong @ that / (that @ that)
    assert not gan(ti_so, 2 / 3, 1e-3), 'Gradient kỳ vọng chỉ bằng 2/3 gradient thật, tức (G − 1)/G. Câu đang chấm vẫn góp mặt vào mốc của chính nó.'
    assert gan(ky_vong, that, 1e-9), f'Gradient kỳ vọng lệch khỏi gradient thật (tỉ lệ {so(round(ti_so, 3))}). Kiểm lại cách tính mốc.'
#% note
# Liệt kê đủ 27 nhóm, RLOO cho đúng gradient thật dù từng nhóm riêng lẻ rất ồn. Thay bằng trung bình cả nhóm thì gradient bị nhân với 2/3: hướng còn đúng, độ lớn thì không.
#% wrong | tính cả câu đang chấm
import itertools
import numpy as np
def rloo(rewards):
    r = np.array(rewards, dtype=float)
    return r - r.mean()
def gradient_ky_vong(adv_fn, logits, diem, G=3):
    p = np.exp(logits) / np.exp(logits).sum()
    tong = np.zeros(len(p))
    for nhom in itertools.product(range(len(p)), repeat=G):
        xac_suat = np.prod([p[y] for y in nhom])
        adv = np.asarray(adv_fn([diem[y] for y in nhom]), dtype=float)
        for y, a in zip(nhom, adv):
            s = -p.copy()
            s[y] += 1
            tong += xac_suat * a * s / G
    return tong
def gradient_that(logits, diem):
    p = np.exp(logits) / np.exp(logits).sum()
    diem = np.array(diem, dtype=float)
    return p * (diem - p @ diem)
#% wrong | chia cho G
import itertools
import numpy as np
def rloo(rewards):
    r = np.array(rewards, dtype=float)
    return np.array([r[i] - (r.sum() - r[i]) / len(r) for i in range(len(r))])
def gradient_ky_vong(adv_fn, logits, diem, G=3):
    return np.zeros(3)
def gradient_that(logits, diem):
    return np.zeros(3)
#% wrong | chia cho độ lệch chuẩn
import itertools
import numpy as np
def rloo(rewards):
    r = np.array(rewards, dtype=float)
    return (r - r.mean()) / (r.std() + 1e-8)
def gradient_ky_vong(adv_fn, logits, diem, G=3):
    return np.zeros(3)
def gradient_that(logits, diem):
    return np.zeros(3)

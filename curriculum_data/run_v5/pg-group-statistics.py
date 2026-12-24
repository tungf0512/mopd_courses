#: PG3.3 | 12 phút | Trung bình nhóm làm gradient ngắn đi bao nhiêu?
#
# Mỗi câu trong nhóm đúng với xác suất $p$, độc lập với nhau, reward 1 hoặc 0. Với một logit, hướng đẩy của câu $i$ là $s_i=R_i-p$. Ta tính chính xác gradient kỳ vọng $\mathbb E[A_0\,s_0]$ của câu đầu tiên, bằng cách liệt kê hết $2^G$ kết quả của nhóm.
#
# - `advantage(R, i, kieu)`: `"tho"` là reward thô; `"tru_tb"` trừ trung bình cả nhóm; `"loo"` trừ trung bình của $G-1$ câu còn lại.
# - `gradient_ky_vong(p, G, kieu)`: cộng $A_0 s_0$ trên mọi kết quả, mỗi kết quả nhân với xác suất của nó.
#
# Dự đoán trước: `"tru_tb"` sẽ bằng bao nhiêu lần `"tho"`?
#% starter
import itertools

def advantage(R, i, kieu):
    G = len(R)
    # Ba trường hợp: giữ nguyên R[i]; trừ trung bình cả nhóm; trừ trung bình các câu khác câu i.
    return ...

def gradient_ky_vong(p, G, kieu):
    tong = 0.0
    for R in itertools.product([0, 1], repeat=G):
        # 1. Xác suất của kết quả R: mỗi câu đúng với xác suất p, sai với 1 - p.
        # 2. Hướng đẩy của câu đầu: s0 = R[0] - p.
        # 3. Cộng xác suất nhân advantage của câu đầu nhân s0.
        ...
    return tong

for kieu in ("tho", "tru_tb", "loo"):
    print(kieu, gradient_ky_vong(0.2, 4, kieu))
#% solution
import itertools

def advantage(R, i, kieu):
    G = len(R)
    if kieu == "tho":
        return R[i]
    if kieu == "tru_tb":
        return R[i] - sum(R) / G
    return R[i] - (sum(R) - R[i]) / (G - 1)

def gradient_ky_vong(p, G, kieu):
    tong = 0.0
    for R in itertools.product([0, 1], repeat=G):
        xac_suat = 1.0
        for r in R:
            xac_suat *= p if r == 1 else 1 - p
        s0 = R[0] - p
        tong += xac_suat * advantage(R, 0, kieu) * s0
    return tong

for kieu in ("tho", "tru_tb", "loo"):
    print(kieu, gradient_ky_vong(0.2, 4, kieu))
#% checks
def check_advantage():
    "Ba kiểu advantage"
    a = advantage((1, 1, 0), 0, "tru_tb")
    assert a is not None and a is not ..., 'Hàm `advantage` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert gan(advantage((1, 1, 0), 0, "tho"), 1), 'Kiểu "tho" phải giữ nguyên reward của câu.'
    assert not gan(a, 0.5), 'Kiểu "tru_tb" đang cho 1/2, giống leave-one-out. Trung bình nhóm phải gồm cả câu đang xét.'
    assert gan(a, 1 / 3), f'Nhóm (1, 1, 0): trung bình là 2/3, nên câu đầu được 1/3 khi trừ trung bình. Hàm cho {so(a)}.'
    b = advantage((1, 1, 0), 0, "loo")
    assert not gan(b, 2 / 3), 'Kiểu "loo" đang cho 2/3: bạn đã bỏ câu i khỏi tổng nhưng vẫn chia cho G. Còn lại bao nhiêu câu?'
    assert gan(b, 0.5), f'Nhóm (1, 1, 0): hai câu còn lại có trung bình 1/2, nên câu đầu được 1/2 theo leave-one-out. Hàm cho {so(b)}.'

def check_reward_tho():
    "Gradient kỳ vọng với reward thô"
    g = gradient_ky_vong(0.3, 3, "tho")
    assert g is not None and g == g, 'Hàm `gradient_ky_vong` chưa trả về số.'
    assert not gan(g, 0), 'Gradient đang bằng 0. Có lẽ bạn chưa cộng gì vào `tong` trong vòng lặp.'
    assert not gan(g, 0.35), 'Gradient đang là 0,35: bạn coi 8 kết quả nặng như nhau. Mỗi kết quả phải nhân với tích các xác suất p hoặc 1 − p của từng câu.'
    assert gan(g, 0.21), f'Với reward thô, gradient kỳ vọng là p(1 − p) = 0,21 khi p = 0,3. Hàm cho {so(g)}.'

def check_he_so():
    "Hệ số (G − 1)/G và leave-one-out"
    p, G = 0.3, 3
    tho, tru, loo = (gradient_ky_vong(p, G, k) for k in ("tho", "tru_tb", "loo"))
    assert not gan(tru, tho), 'Trừ trung bình nhóm đang cho đúng gradient thô. Trung bình nhóm phải gồm cả câu đang xét, vì thế nó mới phụ thuộc vào câu đó.'
    assert gan(tru, tho * (G - 1) / G), f'Trừ trung bình nhóm ba câu phải cho 2/3 gradient thô, tức 0,14. Hàm cho {so(tru)}.'
    assert gan(loo, tho), f'Leave-one-out phải trả lại đúng gradient thô 0,21, hàm cho {so(loo)}.'
#% note
# Với $G=4$, trừ trung bình nhóm cho đúng $3/4$ gradient thô, còn leave-one-out trả lại trọn vẹn. Phép suy này dựa vào việc các câu độc lập; nếu chúng bắt chước nhau, hệ số sẽ khác hẳn.
#% wrong | vẫn chia cho G
import itertools
def advantage(R, i, kieu):
    G = len(R)
    if kieu == "tho": return R[i]
    if kieu == "tru_tb": return R[i] - sum(R) / G
    return R[i] - (sum(R) - R[i]) / G
def gradient_ky_vong(p, G, kieu):
    tong = 0.0
    for R in itertools.product([0, 1], repeat=G):
        q = 1.0
        for r in R: q *= p if r else 1 - p
        tong += q * advantage(R, 0, kieu) * (R[0] - p)
    return tong
#% wrong | nặng như nhau
import itertools
def advantage(R, i, kieu):
    G = len(R)
    if kieu == "tho": return R[i]
    if kieu == "tru_tb": return R[i] - sum(R) / G
    return R[i] - (sum(R) - R[i]) / (G - 1)
def gradient_ky_vong(p, G, kieu):
    tong = 0.0
    for R in itertools.product([0, 1], repeat=G):
        tong += advantage(R, 0, kieu) * (R[0] - p) / 2 ** G
    return tong
#% wrong | gồm cả câu đang xét
import itertools
def advantage(R, i, kieu):
    G = len(R)
    if kieu == "tho": return R[i]
    return R[i] - (sum(R) - R[i]) / (G - 1)
def gradient_ky_vong(p, G, kieu):
    tong = 0.0
    for R in itertools.product([0, 1], repeat=G):
        q = 1.0
        for r in R: q *= p if r else 1 - p
        tong += q * advantage(R, 0, kieu) * (R[0] - p)
    return tong

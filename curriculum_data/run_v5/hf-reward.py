#: HF2.2 | 15 phút | Học điểm từ các trận thắng thua
#
# Reward model tí hon này không có mạng nơ-ron: mỗi câu trả lời có thẳng một điểm số. Bạn có danh sách trận `(thang, thua)`, ghi số thứ tự của câu thắng và câu thua. Hãy học các điểm bằng cách đi ngược gradient của loss $-\log\sigma(r_w-r_l)$.
#
# Đặt $p=\sigma(r_w-r_l)$. Đạo hàm của loss theo $r_w$ là $p-1$, theo $r_l$ là $1-p$. Bạn chỉ cần cộng dồn hai đạo hàm ấy vào đúng chỗ, và cập nhật đúng chiều.
#
# Trong khung, câu 0 thắng câu 1 tám trên mười trận. Đoán trước: hai điểm sẽ cách nhau bao nhiêu?
#% starter
import numpy as np

def sigmoid(d):
    return 1 / (1 + np.exp(-np.clip(d, -60, 60)))

def hoc_diem(tran, so_cau, so_buoc=600, lr=1.0):
    r = np.zeros(so_cau)
    for _ in range(so_buoc):
        dao_ham = np.zeros(so_cau)
        for thang, thua in tran:
            p = sigmoid(r[thang] - r[thua])
            # 1. Cộng đạo hàm của trận này vào dao_ham, ở câu thắng và ở câu thua.
            ...
        dao_ham = dao_ham / len(tran)
        # 2. Sửa dòng dưới để đi một bước, dài lr lần đạo hàm, làm loss giảm.
        r = r
    return r

tran = [(0, 1)] * 8 + [(1, 0)] * 2
r = hoc_diem(tran, 2)
print('điểm:', r, ' chênh lệch:', r[0] - r[1])
#% solution
import numpy as np

def sigmoid(d):
    return 1 / (1 + np.exp(-np.clip(d, -60, 60)))

def hoc_diem(tran, so_cau, so_buoc=600, lr=1.0):
    r = np.zeros(so_cau)
    for _ in range(so_buoc):
        dao_ham = np.zeros(so_cau)
        for thang, thua in tran:
            p = sigmoid(r[thang] - r[thua])
            dao_ham[thang] += p - 1
            dao_ham[thua] += 1 - p
        dao_ham = dao_ham / len(tran)
        r = r - lr * dao_ham
    return r

tran = [(0, 1)] * 8 + [(1, 0)] * 2
r = hoc_diem(tran, 2)
print('điểm:', r, ' chênh lệch:', r[0] - r[1])
#% checks
def check_mot_buoc():
    "Một bước, một trận"
    r = hoc_diem([(1, 0)], 2, so_buoc=1, lr=1.0)
    assert r is not None and r is not ..., 'Hàm `hoc_diem` chưa trả về điểm.'
    assert not gan(r, [0, 0]), 'Điểm vẫn đứng yên ở 0. Bạn cần cộng đạo hàm của từng trận vào `dao_ham`, rồi cập nhật `r`.'
    assert not gan(r, [.5, -.5]), 'Câu 1 vừa thắng mà điểm của nó lại giảm. Muốn loss giảm thì phải đi ngược dấu đạo hàm.'
    assert not (gan(r[0], 0) or gan(r[1], 0)), 'Chỉ một trong hai điểm thay đổi. Mỗi trận đẩy câu thắng lên và kéo câu thua xuống.'
    assert gan(r, [-.5, .5]), f'Hai câu đang ngang điểm nên câu thắng phải tăng 0,5 và câu thua giảm 0,5. Hàm đang cho {so(r[1])} và {so(r[0])}.'

def check_ti_le():
    "Chín thắng, một thua"
    r = hoc_diem([(0, 1)] * 9 + [(1, 0)], 2)
    d = float(r[0] - r[1])
    assert d == d and abs(d) < 20, f'Khoảng cách chạy ra tới {so(d)}. Lực đẩy phải yếu dần khi mô hình đã đoán đúng, tức là phải phụ thuộc vào 1 − p. Bạn có đang đẩy một lượng cố định, hay đẩy theo p?'
    assert not gan(d, .8, .01), 'Khoảng cách là 0,8, tức hiệu của 0,9 và 0,1. Điểm nằm trong sigmoid, nên phải là log của tỉ số thắng trên thua.'
    assert gan(d, np.log(9), .02), f'Thắng 9 trên 10 trận thì khoảng cách phải gần ln 9 ≈ 2,197, hàm đang cho {so(d)}.'

def check_bac_cau():
    "Ba câu, có một cặp chưa từng gặp nhau"
    tran = [(0, 1)] * 3 + [(1, 0)] + [(1, 2)] * 3 + [(2, 1)]
    r = hoc_diem(tran, 3)
    assert gan(r[0] - r[1], np.log(3), .02), f'Câu 0 thắng câu 1 ba trên bốn trận nên phải hơn khoảng ln 3 ≈ 1,099, hàm đang cho {so(r[0] - r[1])}.'
    assert gan(r[0] - r[2], 2 * np.log(3), .04), f'Câu 0 và câu 2 chưa gặp nhau, nhưng cả hai đều gặp câu 1, nên khoảng cách phải gần 2 × ln 3 ≈ 2,197. Hàm đang cho {so(r[0] - r[2])}.'
#% note
# Tám thắng hai thua cho chênh lệch khoảng $1{,}386=\ln4$, đúng con số ở mục HF2.3. Kiểm tra cuối cho thấy câu 1 làm cầu nối: hai câu chưa hề gặp nhau vẫn so được. Bỏ các trận có câu 1 đi thì chiếc cầu biến mất, như ở mục HF2.9.
#% wrong | phải đi ngược dấu đạo hàm
import numpy as np
def sigmoid(d):
    return 1 / (1 + np.exp(-np.clip(d, -60, 60)))
def hoc_diem(tran, so_cau, so_buoc=600, lr=1.0):
    r = np.zeros(so_cau)
    for _ in range(so_buoc):
        g = np.zeros(so_cau)
        for w, l in tran:
            p = sigmoid(r[w] - r[l])
            g[w] += p - 1
            g[l] += 1 - p
        r = r + lr * g / len(tran)
    return r
#% wrong | Chỉ một trong hai điểm thay đổi
import numpy as np
def sigmoid(d):
    return 1 / (1 + np.exp(-np.clip(d, -60, 60)))
def hoc_diem(tran, so_cau, so_buoc=600, lr=1.0):
    r = np.zeros(so_cau)
    for _ in range(so_buoc):
        g = np.zeros(so_cau)
        for w, l in tran:
            g[w] += sigmoid(r[w] - r[l]) - 1
        r = r - lr * g / len(tran)
    return r
#% wrong | đẩy một lượng cố định
import numpy as np
def hoc_diem(tran, so_cau, so_buoc=600, lr=1.0):
    r = np.zeros(so_cau)
    for _ in range(so_buoc):
        g = np.zeros(so_cau)
        for w, l in tran:
            g[w] -= .5
            g[l] += .5
        r = r - lr * g / len(tran)
    return r

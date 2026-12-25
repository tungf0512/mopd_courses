#: QZ1.4 | 12 phút | Đặt vạch cuối ở đâu?
#
# Bạn có một nhóm trọng số nhỏ và một ngoại lai $2{,}8$. Vạch cuối của cây thước đặt ở đâu thì tổng sai số bình phương thấp nhất? Câu trả lời phụ thuộc vào việc nhóm có bao nhiêu số.
#
# - Viết `luong_tu(w, nguong, bit)`: thước đối xứng, mã từ $-m$ tới $m$ với $m=2^{\text{bit}-1}-1$, và $\Delta=\text{nguong}/m$. Trả về mảng mã và mảng giá trị đọc lại.
# - Viết `nguong_tot(w, bit, cac_nguong)`: thử từng ngưỡng trong danh sách, trả về ngưỡng cho tổng sai số bình phương nhỏ nhất.
#
# Cuối khung chạy trên nhóm 6 số rồi trên nhóm 3.001 số. Hãy đoán trước nhóm nào nên cắt ngọn.
#% starter
import numpy as np

def luong_tu(w, nguong, bit):
    w = np.asarray(w, dtype=float)
    # 1. Tính m, số vạch ở mỗi phía, rồi tính delta.
    # 2. Chia, làm tròn, và ép mã vào khoảng từ -m tới m.
    ma = np.zeros(len(w))
    delta = 0.0
    ...
    return ma, delta * ma

def nguong_tot(w, bit, cac_nguong):
    # Với mỗi ngưỡng: lượng tử hóa, tính tổng bình phương sai số, giữ ngưỡng tốt nhất.
    tot = cac_nguong[0]
    ...
    return tot

it = [2.80, -0.33, 0.18, -0.06, 0.56, 0.22]
nhieu = np.append(np.random.default_rng(0).uniform(-0.7, 0.7, 3000), 2.80)
cac_nguong = [2.8, 1.4, 0.7]
print('Mã của sáu số, ngưỡng 2,8:', luong_tu(it, 2.8, 4)[0])
print('Nhóm 6 số: ngưỡng tốt nhất', nguong_tot(it, 4, cac_nguong))
print('Nhóm 3.001 số: ngưỡng tốt nhất', nguong_tot(nhieu, 4, cac_nguong))
#% solution
import numpy as np

def luong_tu(w, nguong, bit):
    w = np.asarray(w, dtype=float)
    m = 2 ** (bit - 1) - 1
    delta = nguong / m
    ma = np.clip(np.round(w / delta), -m, m)
    return ma, delta * ma

def nguong_tot(w, bit, cac_nguong):
    w = np.asarray(w, dtype=float)
    tot, thap_nhat = None, float('inf')
    for nguong in cac_nguong:
        _, doc_lai = luong_tu(w, nguong, bit)
        sai = np.sum((w - doc_lai) ** 2)
        if sai < thap_nhat:
            tot, thap_nhat = nguong, sai
    return tot

it = [2.80, -0.33, 0.18, -0.06, 0.56, 0.22]
nhieu = np.append(np.random.default_rng(0).uniform(-0.7, 0.7, 3000), 2.80)
cac_nguong = [2.8, 1.4, 0.7]
print('Mã của sáu số, ngưỡng 2,8:', luong_tu(it, 2.8, 4)[0])
print('Nhóm 6 số: ngưỡng tốt nhất', nguong_tot(it, 4, cac_nguong))
print('Nhóm 3.001 số: ngưỡng tốt nhất', nguong_tot(nhieu, 4, cac_nguong))
#% checks
import numpy as np

def check_ma():
    "Mã khi chưa cắt"
    kq = luong_tu([0.62, -0.33, 0.18, -0.06], 0.7, 4)
    assert isinstance(kq, tuple) and len(kq) == 2, 'luong_tu phải trả về hai thứ: mảng mã và mảng giá trị đọc lại.'
    ma, doc = np.asarray(kq[0], dtype=float), np.asarray(kq[1], dtype=float)
    assert np.any(ma != 0), 'Mọi mã đang bằng 0. Bạn đã tính m, delta rồi gán lại cho ma ở chỗ `...` chưa?'
    assert not gan(ma, np.trunc(np.array([6.2, -3.3, 1.8, -0.6]))), 'Bạn đang bỏ phần lẻ thay vì làm tròn: 1,8 phải về 2, không về 1.'
    assert not gan(ma, np.round(np.array([0.62, -0.33, 0.18, -0.06]) * 8 / 0.7)), 'Có vẻ bạn chia ngưỡng cho 8. Với 4 bit đối xứng, vạch ngoài cùng là số 7.'
    assert not gan(ma, np.round(np.array([0.62, -0.33, 0.18, -0.06]) * 15 / 0.7)), 'Có vẻ bạn dùng cả 15 vạch cho một phía. Với 4 bit đối xứng, mỗi phía chỉ có 7 vạch.'
    assert gan(ma, [6, -3, 2, -1]), f'Với ngưỡng 0,7 và 4 bit, bốn mã phải là 6, −3, 2, −1. Hàm đang cho {[so(v) for v in ma]}.'
    assert gan(doc, [0.6, -0.3, 0.2, -0.1]), 'Mã đúng rồi, nhưng giá trị đọc lại phải bằng delta nhân mã: 0,6; −0,3; 0,2; −0,1.'

def check_cat():
    "Cắt ngọn"
    ma, doc = luong_tu([2.8, -1.9, 0.18], 0.7, 4)
    assert not gan(ma[0], 28), 'Mã của 2,8 đang là 28. Bốn bit không ghi nổi số đó: bạn quên ép mã vào khoảng từ −m tới m.'
    assert gan(ma[1], -7), f'Số −1,9 phải bị ép về vạch −7, hàm đang cho {so(ma[1])}. Nhớ cắt cả phía âm.'
    assert gan(ma, [7, -7, 2]), f'Ba mã phải là 7, −7, 2. Hàm đang cho {[so(v) for v in ma]}.'
    ma3, _ = luong_tu([0.9, -0.4], 0.9, 2)
    assert gan(ma3, [1, 0]), 'Với 2 bit chỉ có ba vạch −1, 0, 1. Số vạch phải tính từ `bit`, đừng gõ sẵn số 7.'

def check_nguong():
    "Chọn ngưỡng"
    a = nguong_tot([0.7, 2.8, 0.31, -0.24], 4, [0.7, 1.4, 2.8])
    assert a is not None and a is not ..., 'nguong_tot chưa trả về gì.'
    assert not gan(a, 0.7), 'Nhóm bốn số mà bạn chọn cắt ở 0,7. Kiểm lại: bạn có tính cả phần 2,8 bị mất không, và có đang giữ sai số nhỏ nhất không?'
    assert gan(a, 2.8), f'Nhóm bốn số thì không nên cắt, ngưỡng tốt nhất phải là 2,8. Hàm đang cho {so(a)}.'
    w = np.append(np.random.default_rng(3).uniform(-0.7, 0.7, 2000), 2.8)
    b = nguong_tot(w, 4, [2.8, 1.4, 0.7])
    assert not gan(b, 2.8), 'Với 2.000 số nhỏ mà vẫn chọn 2,8. Bạn có so tổng sai số của cả nhóm không, hay chỉ so số lệch nhiều nhất?'
    assert gan(b, 0.7), f'Với 2.000 số nhỏ và một ngoại lai, ngưỡng tốt nhất trong ba ngưỡng là 0,7. Hàm đang cho {so(b)}.'
#% note
# Cùng một ngoại lai, nhóm 6 số thì phải chiều nó, nhóm 3.001 số thì nên cắt nó. Điểm hòa vốn trong bài là khoảng 353 trọng số thường. Vì vậy người ta vừa chia nhóm nhỏ, vừa dò ngưỡng cho từng nhóm.
#% wrong | bỏ phần lẻ thay vì làm tròn
import numpy as np
def luong_tu(w, nguong, bit):
    m = 2 ** (bit - 1) - 1
    delta = nguong / m
    ma = np.clip(np.trunc(np.asarray(w) / delta), -m, m)
    return ma, delta * ma
def nguong_tot(w, bit, cac_nguong):
    return cac_nguong[0]
#% wrong | quên ép mã
import numpy as np
def luong_tu(w, nguong, bit):
    m = 2 ** (bit - 1) - 1
    delta = nguong / m
    ma = np.round(np.asarray(w) / delta)
    return ma, delta * ma
def nguong_tot(w, bit, cac_nguong):
    return cac_nguong[0]
#% wrong | chỉ so số lệch nhiều nhất
import numpy as np
def luong_tu(w, nguong, bit):
    m = 2 ** (bit - 1) - 1
    delta = nguong / m
    ma = np.clip(np.round(np.asarray(w) / delta), -m, m)
    return ma, delta * ma
def nguong_tot(w, bit, cac_nguong):
    return min(cac_nguong, key=lambda n: np.max(np.abs(np.asarray(w) - luong_tu(w, n, bit)[1])))

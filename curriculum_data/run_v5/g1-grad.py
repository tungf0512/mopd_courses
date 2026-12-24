#: F3.3 | 15 phút | Gradient từ vài lần bốc thăm
#
# Policy chọn một trong vài hành động, $p=\operatorname{softmax}(z)$. Bạn chỉ có các hành động đã bốc và điểm của chúng, không có đạo hàm của điểm.
#
# - `score(p, a)` trả về $\nabla_z\log p(a)$. Với softmax, thành phần thứ $j$ bằng $1-p_j$ nếu $j$ là hành động $a$ vừa bốc, và bằng $-p_j$ với mọi hành động khác.
# - `uoc_luong(p, diem, mau, moc)` trả về trung bình trên các mẫu của (điểm trừ mốc) nhân với score. Ở đây `diem[a]` là điểm của hành động `a`, `mau` là danh sách hành động đã bốc.
#% starter
import numpy as np

def score(p, a):
    # Đẩy xác suất của hành động a lên, các hành động khác phải nhường chỗ.
    return ...

def uoc_luong(p, diem, mau, moc=0.0):
    tong = np.zeros(len(p))
    # Với mỗi hành động đã bốc: cộng (điểm trừ mốc) nhân với score của nó.
    # Cuối cùng lấy trung bình trên số mẫu.
    return ...

p = np.array([0.5, 0.25, 0.25])
diem = [1.0, 0.0, 3.0]
rng = np.random.default_rng(0)
print("score của hành động 0:", score(p, 0))
if uoc_luong(p, diem, [0]) is not ...:
    for moc in [0.0, 1.0, 20.0]:
        lan = np.array([uoc_luong(p, diem, rng.choice(3, size=8, p=p), moc) for _ in range(2000)])
        print("mốc", moc, "| trung bình", lan.mean(axis=0).round(2), "| độ lệch chuẩn", lan.std(axis=0).round(2))
#% solution
import numpy as np

def score(p, a):
    s = -np.array(p, dtype=float)
    s[a] += 1
    return s

def uoc_luong(p, diem, mau, moc=0.0):
    tong = np.zeros(len(p))
    for a in mau:
        tong += (diem[a] - moc) * score(p, a)
    return tong / len(mau)

p = np.array([0.5, 0.25, 0.25])
diem = [1.0, 0.0, 3.0]
rng = np.random.default_rng(0)
print("score của hành động 0:", score(p, 0))
for moc in [0.0, 1.0, 20.0]:
    lan = np.array([uoc_luong(p, diem, rng.choice(3, size=8, p=p), moc) for _ in range(2000)])
    print("mốc", moc, "| trung bình", lan.mean(axis=0).round(2), "| độ lệch chuẩn", lan.std(axis=0).round(2))
#% checks
_p = np.array([.2, .5, .3])

def check_score():
    "Score của một hành động"
    truoc = _p.copy()
    s = score(_p, 1)
    assert s is not None and s is not ..., 'Hàm `score` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(s) == (3,), 'Có 3 hành động nên score phải có 3 thành phần. Bốc một hành động vẫn làm xác suất của cả ba thay đổi.'
    assert gan(_p, truoc), 'Hàm `score` đã sửa thẳng vào p. Hãy chép p ra một mảng mới trước khi sửa.'
    assert not gan(s, [.2, -.5, .3]), 'Score đang ngược dấu: nó làm giảm xác suất của chính hành động vừa bốc.'
    assert not gan(s, [0, .5, 0]), 'Bạn mới đẩy hành động vừa bốc. Các hành động khác phải nhường chỗ, thành phần của chúng là −p.'
    assert gan(sum(s), 0), f'Các thành phần của score đang cộng lại bằng {so(sum(s))}, đáng lẽ bằng 0. Phần hành động này được thêm phải lấy từ các hành động khác.'
    assert gan(s, [-.2, .5, -.3]), 'Với p = (0,2; 0,5; 0,3) và hành động thứ hai, score phải là (−0,2; 0,5; −0,3).'

def check_mot_mau():
    "Một mẫu, có mốc"
    g = uoc_luong(_p, [0., 5., 1.], [1], 3.)
    assert g is not None and g is not ..., 'Hàm `uoc_luong` chưa trả về gì.'
    dung = np.array([-.4, 1., -.6])
    assert not gan(g, 2.5 * dung), 'Bạn quên trừ mốc. Hành động này được 5 điểm, mốc là 3, nên hệ số phải là 2.'
    assert not gan(g, -dung), 'Hệ số đang ngược dấu. Hãy lấy điểm trừ mốc: tốt hơn mốc thì được đẩy lên.'
    assert not gan(g, 5 * np.array([-.2, .5, -.3]) - 3), 'Bạn trừ mốc sau khi đã nhân với score. Mốc phải trừ khỏi điểm, trong ngoặc, rồi mới nhân.'
    assert not gan(g, .5 * dung), 'Bạn nhân thêm xác suất của hành động. Khi bốc mẫu, hành động hay gặp đã xuất hiện nhiều hơn rồi, nhân nữa là tính hai lần.'
    assert gan(g, dung), f'Điểm 5, mốc 3, bốc hành động thứ hai: kết quả phải là (−0,4; 1; −0,6), hàm đang cho ({so(g[0])}; {so(g[1])}; {so(g[2])}).'

def check_ky_vong():
    "Đúng về trung bình, với mọi mốc"
    diem = [4., 0., 2.]
    # Mười lần bốc chia đúng theo tỉ lệ p, nên trung bình phải trùng gradient chính xác.
    mau, dung = [0, 0, 1, 1, 1, 1, 1, 2, 2, 2], _p * (np.array(diem) - 1.4)
    for moc in (0., 1.4, 50.):
        g = uoc_luong(_p, diem, mau, moc)
        assert not gan(g, 10 * dung), 'Kết quả lớn gấp 10 lần, mà ở đây có 10 mẫu. Bạn đã cộng nhưng chưa chia cho số mẫu.'
        assert gan(g, dung), f'Với 10 mẫu bốc đúng theo tỉ lệ p và mốc {so(moc)}, kết quả phải trùng gradient chính xác ({so(dung[0])}; {so(dung[1])}; {so(dung[2])}). Hàm đang cho ({so(g[0])}; {so(g[1])}; {so(g[2])}).'
#% note
# Ba mốc 0, 1 và 20 cho trung bình gần như nhau, vì score có trung bình bằng 0; chênh lệch nhỏ còn lại là do số lần bốc có hạn. Độ lệch chuẩn thì khác hẳn: mốc 20 không gây lệch, nhưng từng lần ước lượng nhảy lung tung.
#% wrong | Các hành động khác phải nhường chỗ
import numpy as np
def score(p, a):
    s = np.zeros(len(p))
    s[a] = 1 - p[a]
    return s
def uoc_luong(p, diem, mau, moc=0.0):
    return sum((diem[a] - moc) * score(p, a) for a in mau) / len(mau)
#% wrong | Bạn quên trừ mốc
import numpy as np
def score(p, a):
    return np.eye(len(p))[a] - p
def uoc_luong(p, diem, mau, moc=0.0):
    return sum(diem[a] * score(p, a) for a in mau) / len(mau)
#% wrong | Bạn nhân thêm xác suất của hành động
import numpy as np
def score(p, a):
    return np.eye(len(p))[a] - p
def uoc_luong(p, diem, mau, moc=0.0):
    return sum(p[a] * (diem[a] - moc) * score(p, a) for a in mau) / len(mau)
#% wrong | chưa chia cho số mẫu
import numpy as np
def score(p, a):
    return np.eye(len(p))[a] - p
def uoc_luong(p, diem, mau, moc=0.0):
    return sum((diem[a] - moc) * score(p, a) for a in mau)

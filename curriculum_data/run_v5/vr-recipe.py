#: VR3.3 | 10 phút | Soát xem họ bài nào bị rò
#
# Mỗi dòng dữ liệu là một cặp `(ma_ho, tap)`: mã bài gốc và tập mà dòng ấy được chia vào, một trong `'train'`, `'val'`, `'test'`.
#
# Viết hai hàm soát rò rỉ:
# - `ho_bi_ro(dong)` trả về danh sách mã họ bài, xếp tăng dần, của những họ có mặt ở từ hai tập trở lên.
# - `ti_le_test_ro(dong)` trả về tỉ lệ dòng test có họ bài cũng xuất hiện trong train. Tính theo số dòng test, không theo số họ.
#
# Cuối khung, 60 dòng (12 bài gốc, mỗi bài 5 biến thể) được chia kiểu "sinh trước, chia sau": xáo ngẫu nhiên rồi cắt 40/10/10. Chạy xong bạn sẽ thấy cách chia ấy rò tới đâu.
#% starter
import random

def ho_bi_ro(dong):
    # 1. Với mỗi họ bài, gom lại những tập khác nhau mà nó có mặt.
    # 2. Giữ các họ có mặt ở từ hai tập trở lên, xếp tăng dần.
    return ...

def ti_le_test_ro(dong):
    # 1. Lấy tập các họ có mặt trong train.
    # 2. Đếm số dòng test có họ nằm trong tập ấy.
    # 3. Chia cho tổng số dòng test.
    return ...

random.seed(0)
ho = [h for h in range(12) for _ in range(5)]
random.shuffle(ho)
dong = [(h, 'train' if i < 40 else 'val' if i < 50 else 'test') for i, h in enumerate(ho)]
print('Họ bị rò:', ho_bi_ro(dong))
print('Tỉ lệ dòng test bị rò:', ti_le_test_ro(dong))
#% solution
import random

def ho_bi_ro(dong):
    cac_tap = {}
    for ma_ho, tap in dong:
        cac_tap.setdefault(ma_ho, set()).add(tap)
    return sorted(h for h, t in cac_tap.items() if len(t) >= 2)

def ti_le_test_ro(dong):
    ho_train = {h for h, tap in dong if tap == 'train'}
    test = [h for h, tap in dong if tap == 'test']
    return sum(h in ho_train for h in test) / len(test)

random.seed(0)
ho = [h for h in range(12) for _ in range(5)]
random.shuffle(ho)
dong = [(h, 'train' if i < 40 else 'val' if i < 50 else 'test') for i, h in enumerate(ho)]
print('Họ bị rò:', ho_bi_ro(dong))
print('Tỉ lệ dòng test bị rò:', ti_le_test_ro(dong))
#% checks
VI_DU = [(1, 'train'), (1, 'train'), (2, 'train'), (2, 'test'), (2, 'test'), (3, 'val'), (3, 'test'), (4, 'test')]

def check_ho_bi_ro():
    "Tìm họ bài nằm ở hai tập"
    r = ho_bi_ro(VI_DU)
    assert r is not None and r is not ..., 'Hàm `ho_bi_ro` chưa trả về gì. Hãy điền vào chỗ `...`.'
    r = list(r)
    assert 1 not in r, 'Họ 1 có hai dòng nhưng cả hai đều ở train, nên không rò. Bạn đang đếm số dòng thay vì số tập khác nhau?'
    assert 3 in r, 'Họ 3 nằm ở cả val lẫn test mà chưa bị bắt. Rò giữa validation và test cũng tính.'
    assert 2 in r, 'Họ 2 có dòng ở train và dòng ở test, nhưng hàm chưa bắt được.'
    assert r == [2, 3], f'Phải ra [2, 3], hàm đang cho {r}. Họ 4 chỉ nằm ở test. Nhớ xếp tăng dần.'

def check_ti_le():
    "Tỉ lệ dòng test bị rò"
    t = ti_le_test_ro(VI_DU)
    assert t is not None and t is not ..., 'Hàm `ti_le_test_ro` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(t, 1 / 3), 'Bạn đang ra 1/3, tức tính theo họ bài: 1 trong 3 họ ở test bị rò. Đề hỏi theo dòng: 2 trong 4 dòng test có họ nằm ở train.'
    assert not gan(t, 3 / 4), 'Bạn đang ra 0,75. Họ 3 chỉ nằm ở val, không nằm ở train, nên dòng test của nó chưa tính là rò sang train.'
    assert not gan(t, 2 / 8), 'Bạn đang ra 0,25, tức đã chia cho cả 8 dòng. Hãy chia cho số dòng test.'
    assert gan(t, 0.5), f'Có 4 dòng test, 2 dòng thuộc họ 2 đã nằm ở train, nên tỉ lệ là 0,5. Hàm đang cho {so(t)}.'

def check_chia_theo_ho():
    "Chia theo họ bài thì không còn rò"
    sach = [(h, 'train' if h < 8 else 'val' if h < 10 else 'test') for h in range(12) for _ in range(5)]
    assert list(ho_bi_ro(sach)) == [], f'Chia 8/2/2 theo họ thì không họ nào ở hai tập, hàm lại báo {list(ho_bi_ro(sach))}.'
    assert gan(ti_le_test_ro(sach), 0), f'Chia theo họ thì tỉ lệ rò phải bằng 0, hàm đang cho {so(ti_le_test_ro(sach))}.'
    random.seed(7)
    ho = [h for h in range(20) for _ in range(5)]
    random.shuffle(ho)
    tron = [(h, 'train' if i < 70 else 'test') for i, h in enumerate(ho)]
    ho_train = {h for h, t in tron if t == 'train'}
    dung = sum(h in ho_train for h, t in tron if t == 'test') / 30
    assert gan(ti_le_test_ro(tron), dung), f'Với 100 dòng chia ngẫu nhiên, tỉ lệ đúng là {so(dung)}, hàm đang cho {so(ti_le_test_ro(tron))}.'
#% note
# Với 5 biến thể mỗi bài, chia ngẫu nhiên gần như chắc chắn đưa họ nào cũng sang train, nên phần lớn dòng test đã có "anh em" ở train. Chia theo họ trước thì cả hai con số về 0, nhưng hai họ khác mã mà giống ý vẫn cần rà bằng mắt.
#% wrong | đếm số dòng thay vì số tập
from collections import Counter
def ho_bi_ro(dong):
    dem = Counter(h for h, _ in dong)
    return sorted(h for h, n in dem.items() if n >= 2)
def ti_le_test_ro(dong):
    ho_train = {h for h, tap in dong if tap == 'train'}
    test = [h for h, tap in dong if tap == 'test']
    return sum(h in ho_train for h in test) / len(test)
#% wrong | giữa validation và test
def ho_bi_ro(dong):
    train = {h for h, t in dong if t == 'train'}
    test = {h for h, t in dong if t == 'test'}
    return sorted(train & test)
def ti_le_test_ro(dong):
    return 0.5
#% wrong | tính theo họ bài
def ho_bi_ro(dong):
    cac_tap = {}
    for h, t in dong:
        cac_tap.setdefault(h, set()).add(t)
    return sorted(h for h, t in cac_tap.items() if len(t) >= 2)
def ti_le_test_ro(dong):
    ho_train = {h for h, t in dong if t == 'train'}
    ho_test = {h for h, t in dong if t == 'test'}
    return len(ho_test & ho_train) / len(ho_test)
#% wrong | chỉ nằm ở val
def ho_bi_ro(dong):
    cac_tap = {}
    for h, t in dong:
        cac_tap.setdefault(h, set()).add(t)
    return sorted(h for h, t in cac_tap.items() if len(t) >= 2)
def ti_le_test_ro(dong):
    khac = {h for h, t in dong if t != 'test'}
    test = [h for h, t in dong if t == 'test']
    return sum(h in khac for h in test) / len(test)

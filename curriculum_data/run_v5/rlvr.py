#: C1.2 | 12 phút | Tìm chỗ hai đường pass@k cắt nhau
#
# Mỗi mô hình đã sinh 64 câu cho mỗi bài trong cùng 5 bài. Bạn chỉ còn giữ $c$, số câu đúng của từng bài. Hàm `pass_k` cho một bài đã viết sẵn theo công thức không thiên lệch. Hãy viết hai hàm:
#
# - `trung_binh(cs, n, k)`: pass@k của cả bộ đề. Tính cho từng bài rồi mới lấy trung bình.
# - `diem_cat(goc, rl, n)`: giá trị $k$ nhỏ nhất, từ 1 tới $n$, mà mô hình gốc **cao hơn hẳn** mô hình sau RL. Nếu không có $k$ nào thì trả về `None`.
#% starter
from math import comb

def pass_k(n, c, k):
    "pass@k không thiên lệch của một bài (đã viết sẵn)."
    return 1 - comb(n - c, k) / comb(n, k)

def trung_binh(cs, n, k):
    # Tính pass@k cho từng bài, rồi lấy trung bình trên các bài.
    return ...

def diem_cat(goc, rl, n):
    # Thử lần lượt k = 1, 2, ... cho tới n.
    return ...

goc = [0, 2, 3, 12, 40]
rl = [0, 0, 3, 32, 60]
for k in [1, 4, 16, 64]:
    print(k, trung_binh(goc, 64, k), trung_binh(rl, 64, k))
print('cắt nhau ở k =', diem_cat(goc, rl, 64))
#% solution
from math import comb

def pass_k(n, c, k):
    "pass@k không thiên lệch của một bài (đã viết sẵn)."
    return 1 - comb(n - c, k) / comb(n, k)

def trung_binh(cs, n, k):
    return sum(pass_k(n, c, k) for c in cs) / len(cs)

def diem_cat(goc, rl, n):
    for k in range(1, n + 1):
        if trung_binh(goc, n, k) > trung_binh(rl, n, k):
            return k
    return None

goc = [0, 2, 3, 12, 40]
rl = [0, 0, 3, 32, 60]
for k in [1, 4, 16, 64]:
    print(k, trung_binh(goc, 64, k), trung_binh(rl, 64, k))
print('cắt nhau ở k =', diem_cat(goc, rl, 64))
#% checks
def check_trung_binh():
    "pass@k của cả bộ đề"
    t = trung_binh([0, 8], 8, 2)
    assert t is not None and t is not ..., 'Hàm trung_binh chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(t, 1 - 28 / 120, 1e-4) and not gan(t, 1 - 6 / 28, 1e-4), f'Một bài không bao giờ đúng, một bài luôn đúng, mà hàm cho {so(t)}. Bạn đã gộp số câu đúng của hai bài lại trước khi tính. Bài bất lực không được mượn câu đúng của bài dễ.'
    assert not gan(t, 1), 'Hàm đang cho 1, có vẻ bạn mới cộng các bài lại. Còn phải chia cho số bài.'
    assert gan(t, .5), f'Một bài không bao giờ đúng, một bài luôn đúng thì pass@k trung bình là 0,5. Hàm đang cho {so(t)}.'
    t = trung_binh([1, 4, 10], 16, 1)
    assert gan(t, 15 / 48), f'Với k = 1, trung bình phải bằng tỉ lệ câu đúng là 0,3125. Hàm đang cho {so(t)}.'

def check_diem_cat():
    "Tìm k nhỏ nhất mà mô hình gốc vượt lên"
    k = diem_cat([1, 1, 4, 10], [0, 0, 8, 14], 16)
    assert k is not None and k is not ..., 'Hai đường này có cắt nhau, nhưng hàm diem_cat chưa trả về k nào.'
    assert k != 1, 'Hàm trả về 1. Ở k = 1 mô hình sau RL đang dẫn, có lẽ dấu so sánh bị ngược.'
    assert k != 2, 'Hàm trả về 2, mà ở đó mô hình sau RL vẫn còn dẫn (0,44 so với 0,394). Bạn đếm k từ 0 chăng?'
    assert k != 16, 'Hàm trả về 16, tức là k lớn nhất. Đề hỏi k nhỏ nhất, nên hãy dừng ngay lần đầu mô hình gốc vượt lên.'
    assert k == 3, f'Ở k = 3 mô hình gốc đã vượt lên lần đầu, hàm đang trả về {k}.'

def check_khong_cat():
    "Khi hai đường không cắt nhau"
    k = diem_cat([2, 4], [2, 4], 16)
    assert k is None, f'Hai mô hình giống hệt nhau mà hàm vẫn báo k = {k}. Bằng nhau chưa phải là vượt.'
    k = diem_cat([0, 3], [2, 9], 16)
    assert k is None, f'Mô hình sau RL dẫn ở mọi k mà hàm vẫn báo k = {k}. Trường hợp này phải trả về None.'
#% note
# Mô hình gốc vượt lên từ $k=8$ nhờ đúng một bài: bài nó giải được 2 trên 64 lần, còn mô hình sau RL thì không lần nào. Bài hiếm ấy không thấy ở pass@1, và 0 trên 64 cũng chưa chứng minh được là mô hình kia không thể.
#% wrong | gộp số câu đúng
from math import comb
def pass_k(n, c, k):
    return 1 - comb(n - c, k) / comb(n, k)
def trung_binh(cs, n, k):
    return pass_k(n * len(cs), sum(cs), k)
def diem_cat(goc, rl, n):
    return None
#% wrong | gộp số câu đúng
from math import comb
def trung_binh(cs, n, k):
    return 1 - comb(n - sum(cs) // len(cs), k) / comb(n, k)
def diem_cat(goc, rl, n):
    return None
#% wrong | dấu so sánh bị ngược
from math import comb
def trung_binh(cs, n, k):
    return sum(1 - comb(n - c, k) / comb(n, k) for c in cs) / len(cs)
def diem_cat(goc, rl, n):
    return next((k for k in range(1, n + 1) if trung_binh(goc, n, k) < trung_binh(rl, n, k)), None)
#% wrong | Bằng nhau chưa phải là vượt
from math import comb
def trung_binh(cs, n, k):
    return sum(1 - comb(n - c, k) / comb(n, k) for c in cs) / len(cs)
def diem_cat(goc, rl, n):
    return next((k for k in range(1, n + 1) if trung_binh(goc, n, k) >= trung_binh(rl, n, k)), None)

#: DF6.4 | 10 phút | Đếm chỗ giao cắt, rồi ghép lại cho thẳng
#
# Mỗi cặp huấn luyện là một điểm nhiễu $x_0$ và một đích $x_1$, nối bằng đường thẳng $x_t=(1-t)x_0+t\,x_1$. Trong một chiều, đường của cặp $a$ và cặp $b$ cắt nhau đúng khi thứ tự của hai điểm nhiễu ngược với thứ tự của hai đích: $(x_0^a-x_0^b)(x_1^a-x_1^b)<0$.
#
# - Viết `so_cap_cat(x0, x1)`: đếm số cặp đường cắt nhau. Mỗi cặp $(a,b)$ chỉ đếm một lần.
# - Viết `ghep_giu_thu_tu(x0, x1)`: giữ nguyên `x0`, xếp lại các đích sao cho điểm nhiễu nhỏ thứ $k$ đi tới đích nhỏ thứ $k$. Trong một chiều, đó là cách ghép mà một dòng không giao cắt tạo ra sau reflow.
#
# Cuối khung in số chỗ cắt và trung bình bình phương quãng đường trước và sau khi ghép lại.
#% starter
import numpy as np

def so_cap_cat(x0, x1):
    x0 = np.array(x0, dtype=float)
    x1 = np.array(x1, dtype=float)
    dem = 0
    # Duyệt mọi cặp chỉ số a < b, cộng 1 khi hai đường cắt nhau.
    ...
    return dem

def ghep_giu_thu_tu(x0, x1):
    x0 = np.array(x0, dtype=float)
    x1 = np.array(x1, dtype=float)
    # Sắp các đích tăng dần, rồi đặt đích nhỏ thứ k vào đúng chỗ của điểm nhiễu nhỏ thứ k.
    # Gợi ý: np.argsort(x0) cho biết chỗ của điểm nhiễu nhỏ nhất, nhỏ nhì, ...
    return ...

rng = np.random.default_rng(0)
x0 = rng.normal(size=200)
x1 = rng.choice([-1.0, 1.0], size=200)
moi = ghep_giu_thu_tu(x0, x1)
print('chỗ cắt, ghép ngẫu nhiên:', so_cap_cat(x0, x1))
if moi is not ...:
    print('chỗ cắt, ghép giữ thứ tự:', so_cap_cat(x0, moi))
    print('quãng đường bình phương:', np.mean((x1 - x0) ** 2), '->', np.mean((np.array(moi) - x0) ** 2))
#% solution
import numpy as np

def so_cap_cat(x0, x1):
    x0 = np.array(x0, dtype=float)
    x1 = np.array(x1, dtype=float)
    dem = 0
    for a in range(len(x0)):
        for b in range(a + 1, len(x0)):
            if (x0[a] - x0[b]) * (x1[a] - x1[b]) < 0:
                dem += 1
    return dem

def ghep_giu_thu_tu(x0, x1):
    x0 = np.array(x0, dtype=float)
    x1 = np.array(x1, dtype=float)
    moi = np.empty_like(x1)
    moi[np.argsort(x0)] = np.sort(x1)
    return moi

rng = np.random.default_rng(0)
x0 = rng.normal(size=200)
x1 = rng.choice([-1.0, 1.0], size=200)
moi = ghep_giu_thu_tu(x0, x1)
print('chỗ cắt, ghép ngẫu nhiên:', so_cap_cat(x0, x1))
print('chỗ cắt, ghép giữ thứ tự:', so_cap_cat(x0, moi))
print('quãng đường bình phương:', np.mean((x1 - x0) ** 2), '->', np.mean((np.array(moi) - x0) ** 2))
#% checks
import numpy as np

def check_dem():
    "Đếm số cặp đường cắt nhau"
    assert so_cap_cat([0, 1], [0, 1]) == 0, 'Hai cặp (0 → 0) và (1 → 1) song song, không cắt nhau, nhưng hàm đếm ra khác 0. Bạn có đảo điều kiện dấu không?'
    n = so_cap_cat([0, 1], [1, 0])
    assert n != 0, 'Cặp (0 → 1) và (1 → 0) đổi thứ tự nên phải cắt nhau, hàm đang đếm 0. Bạn đã viết vòng lặp ở chỗ `...` chưa?'
    assert n != 2, 'Hàm đếm 2 cho đúng một chỗ cắt: bạn đã duyệt cả (a, b) lẫn (b, a). Chỉ xét a < b.'
    n = so_cap_cat([0, 1, 2, 3], [3, 2, 1, 0])
    assert n == 6, f'Bốn đường đảo ngược hoàn toàn thứ tự thì cặp nào cũng cắt, tức 6 chỗ, hàm đang đếm {n}.'

def check_ghep():
    "Ghép giữ thứ tự"
    moi = ghep_giu_thu_tu([0.5, -1.0, 2.0], [3.0, 1.0, -2.0])
    assert moi is not None and moi is not ..., 'ghep_giu_thu_tu chưa trả về gì. Hãy điền vào chỗ `...`.'
    moi = [float(v) for v in moi]
    assert not gan(moi, [-2, 1, 3]), 'Hàm trả về các đích đã sắp tăng dần, nhưng chưa đặt chúng về chỗ của điểm nhiễu tương ứng. Điểm nhiễu đầu tiên (0,5) chỉ nhỏ nhì.'
    assert sorted(moi) == [-2.0, 1.0, 3.0], 'Tập đích sau khi ghép phải giữ nguyên, chỉ đổi chỗ. Hàm đang tạo ra đích mới.'
    assert gan(moi, [1, -2, 3]), f'Điểm nhiễu -1 nhỏ nhất phải tới -2, điểm 0,5 tới 1, điểm 2 tới 3. Hàm đang cho {moi}.'

def check_thang():
    "Sau khi ghép lại, không còn chỗ cắt"
    rng = np.random.default_rng(7)
    x0 = rng.normal(size=60)
    x1 = rng.choice([-1.0, 1.0], size=60) + 0.1 * rng.normal(size=60)
    moi = np.array(ghep_giu_thu_tu(x0, x1), dtype=float)
    assert so_cap_cat(x0, moi) == 0, f'Sau khi ghép giữ thứ tự vẫn còn {so_cap_cat(x0, moi)} chỗ cắt. Đích nhỏ thứ k phải đi với điểm nhiễu nhỏ thứ k.'
    truoc, sau = np.mean((x1 - x0) ** 2), np.mean((moi - x0) ** 2)
    assert sau <= truoc + 1e-12, f'Quãng đường bình phương tăng từ {so(truoc)} lên {so(sau)}. Ghép giữ thứ tự trong một chiều không bao giờ làm nó tăng.'
#% note
# Hàng nghìn chỗ cắt biến mất, và quãng đường bình phương giảm mạnh. Đây là lý do reflow làm dòng thẳng ra. Nhớ rằng trong nhiều chiều, ghép theo dòng chỉ làm chi phí không tăng, chưa chắc đã nhỏ nhất.
#% wrong | duyệt cả (a, b) lẫn (b, a)
import numpy as np
def so_cap_cat(x0, x1):
    dem = 0
    for a in range(len(x0)):
        for b in range(len(x0)):
            if (x0[a] - x0[b]) * (x1[a] - x1[b]) < 0:
                dem += 1
    return dem
def ghep_giu_thu_tu(x0, x1):
    moi = np.empty(len(x1))
    moi[np.argsort(x0)] = np.sort(x1)
    return moi
#% wrong | chưa đặt chúng về chỗ
import numpy as np
def so_cap_cat(x0, x1):
    dem = 0
    for a in range(len(x0)):
        for b in range(a + 1, len(x0)):
            if (x0[a] - x0[b]) * (x1[a] - x1[b]) < 0:
                dem += 1
    return dem
def ghep_giu_thu_tu(x0, x1):
    return np.sort(np.array(x1, dtype=float))
#% wrong | còn
import numpy as np
def so_cap_cat(x0, x1):
    dem = 0
    for a in range(len(x0)):
        for b in range(a + 1, len(x0)):
            if (x0[a] - x0[b]) * (x1[a] - x1[b]) < 0:
                dem += 1
    return dem
def ghep_giu_thu_tu(x0, x1):
    x1 = np.array(x1, dtype=float)
    return np.sort(x1)[np.argsort(x0)]

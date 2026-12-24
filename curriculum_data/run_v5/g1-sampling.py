#: F8.2 | 12 phút | Softmax có temperature, không tràn số
#
# Viết hàm `softmax` nhận một dãy logit và một temperature $t>0$, trả về xác suất $p_i=\dfrac{e^{z_i/t}}{\sum_j e^{z_j/t}}$.
#
# Chép đúng công thức vào code thì chạy được với logit nhỏ, nhưng $e^{1000}$ lớn hơn mọi số máy lưu được. Hàm của bạn phải cho kết quả đúng cả khi logit là 1000, là -1000, hoặc khi $t$ rất nhỏ.
#
# Gợi ý: thử cộng cùng một số vào mọi logit rồi xem xác suất có đổi không.
#% starter
import numpy as np

def softmax(logits, t):
    z = np.array(logits, dtype=float)
    # 1. Áp temperature lên logit.
    # 2. Dời cả dãy sao cho số mũ lớn nhất không còn gây tràn số.
    # 3. Lấy e mũ rồi chia cho tổng.
    return ...

logits = [2, 1, 0]
for t in [0.5, 1, 2]:
    print('t =', t, '->', softmax(logits, t))
for logits in [[1000, 999], [-1000, -1001]]:
    try:
        print('logit =', logits, '->', softmax(logits, 1))
    except ArithmeticError as loi:
        print('logit =', logits, '-> hỏng:', loi)
#% solution
import numpy as np

def softmax(logits, t):
    z = np.array(logits, dtype=float)
    z = z / t
    z = z - z.max()
    mu = np.exp(z)
    return mu / mu.sum()

logits = [2, 1, 0]
for t in [0.5, 1, 2]:
    print('t =', t, '->', softmax(logits, t))
for logits in [[1000, 999], [-1000, -1001]]:
    try:
        print('logit =', logits, '->', softmax(logits, 1))
    except ArithmeticError as loi:
        print('logit =', logits, '-> hỏng:', loi)
#% checks
import numpy as np

def _dung(z, t):
    z = np.array(z, dtype=float) / t
    mu = np.exp(z - z.max())
    return mu / mu.sum()

def _chay(z, t):
    # Python thuần báo lỗi khi tràn hoặc chia cho 0, numpy thì cho ra nan. Ở đây hai chuyện là một.
    try:
        return np.array(softmax(list(z), t), dtype=float)
    except ArithmeticError:
        return np.full(len(z), np.nan)

def check_xac_suat():
    "Ra một phân phối xác suất"
    p = softmax([2, 1, 0], 1)
    assert p is not None and p is not ..., 'Hàm chưa trả về xác suất. Hãy điền vào chỗ `...`.'
    assert np.shape(p) == (3,), f'Có 3 logit thì phải có 3 xác suất, hàm đang trả về mảng cỡ {np.shape(p)}.'
    assert not gan(p, [2 / 3, 1 / 3, 0]), 'Bạn đang chia thẳng logit cho tổng. Cần lấy e mũ trước, vì logit có thể âm.'
    assert gan(sum(p), 1), f'Tổng xác suất đang là {so(sum(p))}, đáng lẽ bằng 1. Bạn đã chia cho tổng của các e mũ chưa?'
    assert not gan(p, _dung([0, 1, 2], 1)), 'Thứ tự bị đảo: token có logit cao nhất đang nhận xác suất thấp nhất. Xem lại dấu của số mũ.'
    assert gan(p, _dung([2, 1, 0], 1)), f'Với logit 2, 1, 0 và t = 1, xác suất đầu phải khoảng 0,6652. Hàm đang cho {so(p[0])}.'

def check_nhiet_do():
    "Temperature làm nhọn hoặc làm phẳng"
    z = [2, 1, 0]
    p = _chay(z, .5)
    assert not gan(p, _dung(z, 1)), 'Đổi t mà xác suất không đổi. Nếu bạn chia cho t sau khi đã lấy e mũ, t bị triệt tiêu lúc chia cho tổng. Temperature phải tác động vào logit.'
    assert not gan(p, _dung(z, 2)), 'Với t = 0,5 phân phối lại phẳng ra, đúng bằng kết quả của t = 2. Bạn đang nhân với t thay vì chia.'
    assert gan(sum(p), 1), f'Với t = 0,5 tổng xác suất đang là {so(sum(p))}. Temperature phải áp vào logit trước softmax, để bước chia cho tổng nằm sau cùng.'
    assert gan(p, _dung(z, .5)), f'Với t = 0,5, xác suất đầu phải khoảng 0,8668. Hàm đang cho {so(p[0])}.'
    p = _chay(z, 3)
    assert gan(p, _dung(z, 3)), f'Với t = 3, xác suất đầu phải khoảng {so(_dung(z, 3)[0])}. Hàm đang cho {so(p[0])}.'

def check_tran():
    "Logit rất lớn, hoặc t rất nhỏ"
    p = _chay([1000, 999], 1)
    assert not np.isnan(p).any(), 'Với logit 1000 và 999 thì phép tính bị tràn. e mũ 1000 vượt quá số lớn nhất máy lưu được, thành vô hạn chia vô hạn. Hãy trừ cùng một số khỏi mọi logit, chọn số nào để số mũ lớn nhất chỉ còn là 0?'
    assert not gan(p, [.5, .5]), 'Logit 1000 và 999 đang cho hai xác suất bằng nhau. Có lẽ bạn chặn logit ở một mức trần nên khoảng cách giữa chúng mất đi. Hãy dời cả dãy thay vì cắt bớt.'
    assert not gan(p, _dung([1, .999], 1), 1e-4), 'Bạn đang chia mọi logit cho số lớn nhất. Chia làm khoảng cách giữa các logit co lại, còn trừ thì giữ nguyên.'
    assert gan(p, _dung([1, 0], 1)), f'Logit 1000 và 999 cách nhau 1, nên kết quả phải giống logit 1 và 0, tức là khoảng 0,7311 và 0,2689. Hàm đang cho {so(p[0])} và {so(p[1])}.'
    p = _chay([3, 2], 1e-5)
    assert not np.isnan(p).any(), 'Logit 3 và 2 thì nhỏ, nhưng với t = 0,00001 chúng thành 300000 và 200000 nên vẫn tràn. Việc dời dãy số phải tính tới cả bước chia cho t.'
    assert gan(p, [1, 0]), f'Với t gần 0, mọi xác suất phải dồn vào token đứng đầu. Hàm đang cho {so(p[0])} và {so(p[1])}.'

def check_rat_am():
    "Logit rất âm"
    p = _chay([-1000, -1001], 1)
    assert not np.isnan(p).any(), 'Với logit -1000 và -1001, mọi e mũ đều bị làm tròn về 0 nên thành 0 chia 0. Số để trừ phải là logit lớn nhất của dãy, kể cả khi nó âm.'
    assert gan(sum(p), 1), f'Với logit -1000 và -1001, tổng xác suất đang là {so(sum(p))}. Cộng thêm một số nhỏ vào mẫu số chỉ giấu được phép chia cho 0, xác suất vẫn mất.'
    assert gan(p, _dung([1, 0], 1)), f'Kết quả phải giống logit 1 và 0, tức là khoảng 0,7311 và 0,2689. Hàm đang cho {so(p[0])} và {so(p[1])}.'
#% note
# Trừ đi logit lớn nhất không đổi xác suất nào, vì tử và mẫu cùng được chia cho một số. Các thư viện cũng làm như vậy trong hàm softmax của họ, và nhờ đó $t$ nhỏ tới đâu cũng chỉ dồn xác suất về token đứng đầu.
#% wrong | thì phép tính bị tràn
import numpy as np
def softmax(logits, t):
    mu = np.exp(np.array(logits) / t)
    return mu / mu.sum()
#% wrong | thì phép tính bị tràn
import math
def softmax(logits, t):
    mu = [math.exp(z / t) for z in logits]
    return [m / sum(mu) for m in mu]
#% wrong | đang nhân với t thay vì chia
import numpy as np
def softmax(logits, t):
    z = np.array(logits) * t
    mu = np.exp(z - z.max())
    return mu / mu.sum()
#% wrong | t bị triệt tiêu
import numpy as np
def softmax(logits, t):
    z = np.array(logits)
    mu = np.exp(z - z.max()) / t
    return mu / mu.sum()
#% wrong | áp vào logit trước softmax
import numpy as np
def softmax(logits, t):
    z = np.array(logits)
    mu = np.exp(z - z.max())
    return mu / mu.sum() / t
#% wrong | chặn logit ở một mức trần
import numpy as np
def softmax(logits, t):
    mu = np.exp(np.clip(np.array(logits) / t, -700, 700))
    return mu / mu.sum()
#% wrong | tính tới cả bước chia cho t
import numpy as np
def softmax(logits, t):
    z = np.array(logits, dtype=float)
    if z.max() > 700:
        z = z - z.max()
    mu = np.exp(z / t)
    return mu / mu.sum()
#% wrong | mọi e mũ đều bị làm tròn về 0
import numpy as np
def softmax(logits, t):
    z = np.array(logits) / t
    mu = np.exp(z - np.abs(z).max())
    return mu / mu.sum()

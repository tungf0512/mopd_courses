#: CA3.8 | 10 phút | Ba ước lượng, một đạo hàm
#
# Cho $x=\mu+z$ với $z$ chuẩn tắc. Ta muốn đạo hàm của $\mathbb E[x^2]$ theo $\mu$, đáp án đúng là $2\mu$. Viết hàm `ba_cach(x, mu, b)` nhận một mảng mẫu và trả về ba mảng, mỗi mẫu một số:
#
# - đi qua mẫu (pathwise): đạo hàm của $x^2$ theo $x$, vì $x$ dịch theo $\mu$ với tốc độ 1;
# - score function: giá trị hàm nhân với score của Gaussian, $\partial_\mu\log p=x-\mu$;
# - score function có baseline `b`: trừ `b` khỏi giá trị hàm trước khi nhân với score.
#
# Phần in ở cuối sẽ cho bạn thấy cả ba có cùng trung bình nhưng phương sai rất khác nhau.
#% starter
import numpy as np

def ba_cach(x, mu, b):
    x = np.asarray(x, dtype=float)
    # 1. Ước lượng đi qua mẫu.
    di_qua_mau = ...
    # 2. Ước lượng score function.
    score = ...
    # 3. Ước lượng score function có baseline b.
    co_baseline = ...
    return di_qua_mau, score, co_baseline

rng = np.random.default_rng(0)
mau = 1 + rng.standard_normal(100_000)
for ten, uoc in zip(['đi qua mẫu', 'score', 'có baseline'], ba_cach(mau, 1.0, 2.0)):
    if uoc is not ...:
        print(ten, 'trung bình', round(float(np.mean(uoc)), 3), 'phương sai', round(float(np.var(uoc)), 2))
#% solution
import numpy as np

def ba_cach(x, mu, b):
    x = np.asarray(x, dtype=float)
    di_qua_mau = 2 * x
    score = x ** 2 * (x - mu)
    co_baseline = (x ** 2 - b) * (x - mu)
    return di_qua_mau, score, co_baseline

rng = np.random.default_rng(0)
mau = 1 + rng.standard_normal(100_000)
for ten, uoc in zip(['đi qua mẫu', 'score', 'có baseline'], ba_cach(mau, 1.0, 2.0)):
    if uoc is not ...:
        print(ten, 'trung bình', round(float(np.mean(uoc)), 3), 'phương sai', round(float(np.var(uoc)), 2))
#% checks
def check_di_qua_mau():
    "Đi qua mẫu"
    a, _, _ = ba_cach([0.0, 1.0, 3.0], 0.5, 2.0)
    assert a is not None and a is not ..., 'Ước lượng đi qua mẫu vẫn là `...`. Hãy điền bước 1.'
    assert not gan(a, [1.0, 1.0, 1.0]), 'Bạn đang trả về 2μ cho mọi mẫu, tức là đáp án đúng chứ không phải ước lượng từ mẫu. Hãy lấy đạo hàm của x² tại chính mẫu x.'
    assert gan(a, [0.0, 2.0, 6.0]), f'Với các mẫu 0, 1, 3, đạo hàm của x² là 0, 2, 6. Hàm đang cho {np.asarray(a).tolist()}.'

def check_score():
    "Score function"
    _, s, _ = ba_cach([0.0, 1.0, 3.0], 0.5, 2.0)
    assert s is not None and s is not ..., 'Ước lượng score function vẫn là `...`. Hãy điền bước 2.'
    assert not gan(s, [-0.5, 0.5, 2.5]), 'Bạn mới có score x − μ, chưa nhân với giá trị hàm x².'
    assert not gan(s, [0.0, -0.5, -22.5]), 'Dấu bị ngược: score của Gaussian theo μ là x − μ, không phải μ − x.'
    assert gan(s, [0.0, 0.5, 22.5]), f'Với μ = 0,5 và các mẫu 0, 1, 3, score function phải cho 0; 0,5; 22,5. Hàm đang cho {np.asarray(s).tolist()}.'

def check_baseline():
    "Trừ baseline"
    _, s, c = ba_cach([0.0, 1.0, 3.0], 0.5, 2.0)
    assert c is not None and c is not ..., 'Ước lượng có baseline vẫn là `...`. Hãy điền bước 3.'
    assert not gan(c, [-2.0, -1.5, 20.5]), 'Bạn đã trừ baseline khỏi cả ước lượng. Baseline trừ vào giá trị hàm, rồi mới nhân với score.'
    assert gan(c, [1.0, -0.5, 17.5]), f'Với b = 2, phải được 1; −0,5; 17,5. Hàm đang cho {np.asarray(c).tolist()}.'
    rng = np.random.default_rng(1)
    x = 1 + rng.standard_normal(200_000)
    a, s, c = ba_cach(x, 1.0, 2.0)
    ti_le = np.var(s) / np.var(a)
    assert 6.5 < ti_le < 8.5, f'Phương sai của score chia cho phương sai đi qua mẫu đang là {so(ti_le)}, đáng lẽ gần 7,5.'
#% note
# Ba cột cùng trung bình gần 2, phương sai khoảng 4, 30 và 18. Thử đổi baseline thành 4: phương sai còn khoảng 14, nhỏ nhất trong các baseline hằng số, nhưng vẫn gấp hơn ba lần cách đi qua mẫu.
#% wrong | chưa nhân với giá trị hàm
import numpy as np
def ba_cach(x, mu, b):
    x = np.asarray(x, dtype=float)
    return 2 * x, x - mu, (x ** 2 - b) * (x - mu)
#% wrong | Bạn đang trả về 2μ
import numpy as np
def ba_cach(x, mu, b):
    x = np.asarray(x, dtype=float)
    return 2 * mu * np.ones_like(x), x ** 2 * (x - mu), (x ** 2 - b) * (x - mu)
#% wrong | trừ baseline khỏi cả ước lượng
import numpy as np
def ba_cach(x, mu, b):
    x = np.asarray(x, dtype=float)
    s = x ** 2 * (x - mu)
    return 2 * x, s, s - b

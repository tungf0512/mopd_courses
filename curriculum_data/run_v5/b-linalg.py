#: B1.2 | 10 phút | Tìm vector cùng hướng nhất
#
# Bảng `bang` có mỗi hàng là vector của một từ. Cho vector `q`, bạn tìm hàng nào *cùng hướng* với nó nhất.
#
# - `cosine(q, bang)` trả về cosine similarity giữa `q` và từng hàng, tức $\cos\theta=\dfrac{a^\top b}{\|a\|\,\|b\|}$.
# - `gan_nhat(q, bang)` trả về số thứ tự của hàng có cosine lớn nhất.
#
# Trong bảng có một từ mang vector rất dài. Hãy xem nó có đánh lừa được hàm của bạn không.
#% starter
import numpy as np

def cosine(q, bang):
    q = np.array(q, dtype=float)
    bang = np.array(bang, dtype=float)
    # 1. Tích vô hướng của q với từng hàng (một phép nhân ma trận là đủ).
    # 2. Độ dài của q, và độ dài của từng hàng.
    # 3. Chia tích cho cả hai độ dài.
    return ...

def gan_nhat(q, bang):
    # Số thứ tự của hàng có cosine lớn nhất.
    return ...

tu = ["vua", "hoàng hậu", "xe đạp"]
bang = [[1.0, 2.0], [1.2, 2.1], [9.0, 1.0]]
q = [0.5, 1.0]
print("tích vô hướng:", np.array(bang) @ np.array(q))
print("cosine:", cosine(q, bang))
print("hàng gần nhất:", gan_nhat(q, bang))
#% solution
import numpy as np

def cosine(q, bang):
    q = np.array(q, dtype=float)
    bang = np.array(bang, dtype=float)
    tich = bang @ q
    dai_q = np.sqrt((q ** 2).sum())
    dai_hang = np.sqrt((bang ** 2).sum(axis=1))
    return tich / (dai_q * dai_hang)

def gan_nhat(q, bang):
    return int(np.argmax(cosine(q, bang)))

tu = ["vua", "hoàng hậu", "xe đạp"]
bang = [[1.0, 2.0], [1.2, 2.1], [9.0, 1.0]]
q = [0.5, 1.0]
print("tích vô hướng:", np.array(bang) @ np.array(q))
print("cosine:", cosine(q, bang).round(4))
print("hàng gần nhất:", tu[gan_nhat(q, bang)])
#% checks
def check_cosine():
    "Cosine của từng hàng"
    c = cosine([3, 4], [[6, 8], [4, -3], [-3, -4]])
    assert c is not None and c is not ..., 'Hàm `cosine` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(c) == (3,), f'Bảng có 3 hàng nên cần 3 cosine, hàm đang trả về mảng có shape {np.shape(c)}. Độ dài của từng hàng phải tính theo trục 1.'
    assert not gan(c, [50, 0, -25]), 'Đây mới là tích vô hướng: 50, 0 và −25. Bạn còn phải chia cho hai độ dài.'
    assert not gan(c, [5, 0, -5]), 'Cosine đang là 5, vượt quá 1. Bạn mới chia cho độ dài của từng hàng, còn thiếu độ dài của q.'
    assert not gan(c, [10, 0, -5]), 'Cosine đang là 10, vượt quá 1. Bạn mới chia cho độ dài của q, còn thiếu độ dài của từng hàng.'
    assert not gan(c, [.02, 0, -.04]), 'Hai vector cùng hướng phải có cosine bằng 1, ở đây lại là 0,02. Bạn chia cho bình phương độ dài, còn thiếu phép căn.'
    assert gan(c, [1, 0, -1]), f'Ba hàng lần lượt cùng hướng, vuông góc và ngược hướng với q, nên cosine phải là 1, 0, −1. Hàm đang cho {so(c[0])}, {so(c[1])}, {so(c[2])}.'

def check_co_gian():
    "Kéo dài vector thì cosine đứng yên"
    a, b = cosine([1, 2], [[2, 0], [6, 0]])
    assert gan(a, b), f'Hai hàng cùng hướng, chỉ khác độ dài, mà cosine lại là {so(a)} và {so(b)}. Mỗi hàng phải chia cho độ dài của chính nó.'
    assert gan(a, 5 ** -.5), f'Cosine giữa (1, 2) và (2, 0) phải khoảng 0,447, hàm đang cho {so(a)}.'

def check_gan_nhat():
    "Vector dài không được thắng nhờ độ dài"
    i = gan_nhat([1, 1], [[9, 0], [1, 1.1], [-5, -5]])
    assert i is not None and i is not ..., 'Hàm `gan_nhat` chưa trả về số thứ tự nào.'
    assert np.ndim(i) == 0 and float(i) in (0, 1, 2), f'`gan_nhat` phải trả về số thứ tự của hàng (0, 1 hoặc 2), hàm đang trả về {i}.'
    assert i != 0, 'Bạn chọn hàng 0 vì nó dài: tích vô hướng của nó là 9, lớn nhất bảng. Hãy so bằng cosine để chỉ xét hướng.'
    assert i != 2, 'Bạn chọn hàng 2, vector ngược hẳn hướng với q. Đừng bỏ dấu của cosine, và nhớ lấy số lớn nhất.'
    assert i == 1, f'Hàng cùng hướng nhất là hàng 1, hàm đang chọn hàng {i}.'
#% note
# "Xe đạp" có tích vô hướng lớn nhất chỉ vì vector của nó dài. Bỏ độ dài đi, "vua" cùng hướng hoàn toàn với $q$ và đứng đầu.
#% wrong | Đây mới là tích vô hướng
import numpy as np
def cosine(q, bang):
    return np.array(bang, dtype=float) @ np.array(q, dtype=float)
def gan_nhat(q, bang):
    return int(np.argmax(cosine(q, bang)))
#% wrong | còn thiếu độ dài của từng hàng
import numpy as np
def cosine(q, bang):
    q = np.array(q, dtype=float)
    return np.array(bang, dtype=float) @ q / np.linalg.norm(q)
def gan_nhat(q, bang):
    return int(np.argmax(cosine(q, bang)))
#% wrong | còn thiếu phép căn
import numpy as np
def cosine(q, bang):
    q, bang = np.array(q, dtype=float), np.array(bang, dtype=float)
    return bang @ q / ((q ** 2).sum() * (bang ** 2).sum(axis=1))
def gan_nhat(q, bang):
    return int(np.argmax(cosine(q, bang)))
#% wrong | Bạn chọn hàng 0 vì nó dài
import numpy as np
def cosine(q, bang):
    q, bang = np.array(q, dtype=float), np.array(bang, dtype=float)
    return bang @ q / (np.linalg.norm(q) * np.linalg.norm(bang, axis=1))
def gan_nhat(q, bang):
    return int(np.argmax(np.array(bang) @ np.array(q)))

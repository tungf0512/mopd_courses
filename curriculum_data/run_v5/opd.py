#: 3.11 | 12 phút | Từ token đã rút tới hướng đẩy logit
#
# Student vừa rút vài token tại **cùng một tiền tố**. Teacher cho phân phối $q$, student có logit $z$. Hãy tính hướng nên đẩy các logit, trung bình trên những token đã rút:
#
# $$\frac1n\sum_{i=1}^{n}\big(\log q(y_i)-\log p(y_i)\big)\,\nabla_z\log p(y_i)$$
#
# Với softmax, $\nabla_z\log p(y)$ là vector có số 1 ở vị trí $y$ và số 0 ở chỗ khác, rồi trừ đi $p$. Kết quả dương ở một token nghĩa là nên tăng logit của token ấy.
#% starter
import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def huong_day(z, q, tokens):
    p = softmax(np.array(z, dtype=float))
    tong = np.zeros(len(p))
    for y in tokens:
        # 1. Hệ số: teacher thích token y hơn student bao nhiêu, tính theo log.
        he_so = ...
        # 2. Đạo hàm của log p(y) theo các logit.
        dao_ham = ...
        # 3. Cộng dồn hệ số nhân đạo hàm vào tong.
    return tong / len(tokens)

z = [0, np.log(3)]          # student cho A 1/4, cho B 3/4
q = [0.75, 0.25]            # teacher thì ngược lại
print(huong_day(z, q, [0, 1, 1, 1]))
#% solution
import numpy as np

def softmax(z):
    e = np.exp(z - np.max(z))
    return e / e.sum()

def huong_day(z, q, tokens):
    p = softmax(np.array(z, dtype=float))
    tong = np.zeros(len(p))
    for y in tokens:
        he_so = np.log(q[y]) - np.log(p[y])
        dao_ham = -p
        dao_ham[y] += 1
        tong += he_so * dao_ham
    return tong / len(tokens)

z = [0, np.log(3)]          # student cho A 1/4, cho B 3/4
q = [0.75, 0.25]            # teacher thì ngược lại
print(huong_day(z, q, [0, 1, 1, 1]))
#% checks
import numpy as np

Z, Q = np.log([.2, .5, .3]), np.array([.6, .1, .3])
P = np.array([.2, .5, .3])

def dung(tokens):
    return np.mean([np.log(Q[y] / P[y]) * (np.eye(3)[y] - P) for y in tokens], axis=0)

def check_mot_token():
    "Một token được rút"
    g = huong_day(list(Z), list(Q), [0])
    assert g is not None and g is not ..., 'Hàm chưa trả về gì. Hãy điền vào các chỗ `...`.'
    assert not gan(g, [0, 0, 0]), 'Kết quả bằng 0 hết. Bạn đã cộng hệ số nhân đạo hàm vào tong chưa?'
    d, r = np.eye(3)[0] - P, np.log(3)
    assert not gan(g, -r * d), 'Đúng độ lớn nhưng ngược dấu. Teacher thích token 0 hơn student, nên logit của nó phải được đẩy lên. Xem lại ai trừ ai trong hệ số.'
    assert not gan(g, r * np.eye(3)[0]), 'Bạn chỉ đẩy token vừa rút mà để yên các token khác. Trong đạo hàm của log-softmax còn phần trừ p.'
    assert not gan(g, d) and not gan(g, -d), 'Hệ số chưa có mặt trong kết quả. Bạn đang lấy đạo hàm thẳng của log p, nên mọi token đều được đẩy mạnh như nhau, dù teacher nghĩ gì.'
    assert not gan(g, 3 * d), 'Hệ số đang là tỉ số xác suất, chưa lấy log. Không lấy log thì nó luôn dương, và chẳng token nào bị kéo xuống.'
    assert not gan(g, .4 * d), 'Hệ số đang là hiệu hai xác suất. Đề cần hiệu hai log-xác suất.'
    assert gan(g, dung([0])), f'Logit của token 0 phải được đẩy {so(dung([0])[0])}, hàm đang cho {so(g[0])}.'

def check_trung_binh():
    "Trung bình trên nhiều token"
    t = [0, 1, 1, 2]
    g = huong_day(list(Z), list(Q), t)
    assert not gan(g, 4 * dung(t)), 'Bạn đang cộng cả batch mà chưa chia cho số token đã rút.'
    assert not gan(g, dung([2]) / 4) and not gan(g, dung([2])), 'Chỉ token cuối được tính. Trong vòng lặp hãy cộng dồn vào tong, đừng ghi đè.'
    assert gan(g, dung(t)), f'Với các token 0, 1, 1, 2, logit của token 0 phải được đẩy {so(dung(t)[0])}, hàm đang cho {so(g[0])}.'

def check_giong_thay():
    "Student đã giống teacher"
    g = huong_day(list(np.log(Q)), list(Q), [0, 1, 2, 0])
    assert gan(g, [0, 0, 0]), 'Student đã trùng teacher thì mọi hệ số bằng 0 và không còn gì để đẩy. Hàm của bạn vẫn đang đẩy.'
#% note
# Batch gồm một A và ba B cho đúng $\frac{3\ln3}{8}\approx0{,}412$ như bài tính tay. Rút trúng A thì khen A, rút trúng B thì chê B, nên cả hai đều đẩy A lên. Nếu lấy đạo hàm thẳng của log-tỉ số, trung bình trên batch này sẽ bằng 0.
#% wrong | ai trừ ai
import numpy as np
def huong_day(z, q, tokens):
    p = np.exp(z) / np.exp(z).sum()
    return np.mean([(np.log(p[y]) - np.log(q[y])) * (np.eye(len(p))[y] - p) for y in tokens], axis=0)
#% wrong | còn phần trừ p
import numpy as np
def huong_day(z, q, tokens):
    p = np.exp(z) / np.exp(z).sum()
    return np.mean([(np.log(q[y]) - np.log(p[y])) * np.eye(len(p))[y] for y in tokens], axis=0)
#% wrong | Hệ số chưa có mặt
import numpy as np
def huong_day(z, q, tokens):
    p = np.exp(z) / np.exp(z).sum()
    return np.mean([p - np.eye(len(p))[y] for y in tokens], axis=0)
#% wrong | chưa chia cho số token
import numpy as np
def huong_day(z, q, tokens):
    p = np.exp(z) / np.exp(z).sum()
    return np.sum([(np.log(q[y]) - np.log(p[y])) * (np.eye(len(p))[y] - p) for y in tokens], axis=0)

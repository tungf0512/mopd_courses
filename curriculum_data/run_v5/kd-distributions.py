#: KD1.8 | 10 phút | Teacher chỉ gửi về một token
#
# Teacher nằm sau một API và mỗi lần chỉ trả về một token, rút ngẫu nhiên đúng theo phân phối $q$ của nó. Bạn học bằng cross-entropy với token ấy. Tính trung bình, student học được gì? Viết hai hàm, đều trả về gradient theo logit của student:
#
# - `gradient_nhan_cung(p, token)`: gradient của $-\log p_{\text{token}}$ khi API trả về `token`. Ở token $j$, nó bằng $p_j$ trừ nhãn, với nhãn bằng 1 ở token được trả về và bằng 0 ở chỗ khác.
# - `gradient_trung_binh(p, q)`: trung bình của gradient trên, khi token được rút theo $q$. Hãy dùng lại hàm đầu.
#% starter
import numpy as np

def gradient_nhan_cung(p, token):
    p = np.array(p, dtype=float)
    # 1. Dựng nhãn cứng: số 1 ở vị trí token, số 0 ở các chỗ khác.
    # 2. Lấy student trừ nhãn.
    return ...

def gradient_trung_binh(p, q):
    tong = np.zeros(len(p))
    for token in range(len(q)):
        # 3. Cộng gradient của token này, nhân với xác suất API trả về nó.
        tong = ...
    return tong

p = [0.5, 0.3, 0.2]     # student
q = [0.7, 0.2, 0.1]     # teacher
print('API luôn trả token mạnh nhất:', gradient_nhan_cung(p, 0))
print('API rút theo q, trung bình:  ', gradient_trung_binh(p, q))
print('nhãn mềm, p - q:             ', np.array(p) - np.array(q))
#% solution
import numpy as np

def gradient_nhan_cung(p, token):
    p = np.array(p, dtype=float)
    nhan = np.zeros_like(p)
    nhan[token] = 1
    return p - nhan

def gradient_trung_binh(p, q):
    tong = np.zeros(len(p))
    for token in range(len(q)):
        tong = tong + q[token] * gradient_nhan_cung(p, token)
    return tong

p = [0.5, 0.3, 0.2]     # student
q = [0.7, 0.2, 0.1]     # teacher
print('API luôn trả token mạnh nhất:', gradient_nhan_cung(p, 0))
print('API rút theo q, trung bình:  ', gradient_trung_binh(p, q))
print('nhãn mềm, p - q:             ', np.array(p) - np.array(q))
#% checks
import numpy as np

P, Q = np.array([.4, .1, .3, .2]), np.array([.1, .5, .15, .25])

def check_mot_token():
    "Gradient với một nhãn cứng"
    g = gradient_nhan_cung(list(P), 1)
    assert g is not None and g is not ..., 'Hàm gradient_nhan_cung chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(g) == (4,), 'Gradient phải có một số cho mỗi token trong từ điển, không phải một số duy nhất.'
    dung = np.array([.4, -.9, .3, .2])
    assert not gan(g, -dung), 'Độ lớn đúng nhưng ngược dấu. Gradient descent trừ gradient, nên token được API chọn phải có gradient âm để logit của nó tăng.'
    assert not gan(g, [0, -.9, 0, 0]), 'Các token khác đang có gradient bằng 0. Softmax chia chung một tổng, nên tăng một token thì các token còn lại phải bị kéo xuống.'
    assert gan(g, dung), f'API trả về token 1, student cho nó 0,1, nên gradient ở đó phải là -0,9. Hàm đang cho {so(g[1])}.'

def check_trung_binh():
    "Trung bình trên các token API có thể trả về"
    g = gradient_trung_binh(list(P), list(Q))
    assert g is not None and g is not ..., 'Hàm gradient_trung_binh chưa tính gì. Hãy điền vào chỗ `...` trong vòng lặp.'
    assert np.shape(g) == (4,), 'Gradient trung bình cũng phải có một số cho mỗi token.'
    assert not gan(g, P - .25), 'Bạn đang coi mọi token được trả về nhiều như nhau. API rút theo q, nên token nào hay được rút thì phải nặng hơn.'
    assert not gan(g, 4 * P - 1), 'Bạn cộng gradient của mọi token mà chưa nhân với xác suất API trả về chúng.'
    assert not gan(g, [0, 0, 0, 0]), 'Kết quả bằng 0 hết. Bạn đã nhân với xác suất của student. Token do teacher rút, nên trọng số phải là q.'
    assert not gan(g, Q[3] * (P - np.eye(4)[3])), 'Kết quả chỉ còn phần của token cuối. Trong vòng lặp, hãy cộng dồn vào tong thay vì ghi đè lên nó.'
    assert gan(g, P - Q), f'Ở token đầu, gradient trung bình phải là 0,3, hàm đang cho {so(g[0])}.'
#% note
# Trung bình của nhiều nhãn cứng trùng khít với gradient nhãn mềm $p-q$, miễn là API rút đúng theo $q$. Nếu API luôn trả token mạnh nhất, dòng in đầu tiên cho thấy student bị kéo về phía "teacher chắc chắn 100%".
#% wrong | ngược dấu
import numpy as np
def gradient_nhan_cung(p, token):
    return np.eye(len(p))[token] - np.array(p)
def gradient_trung_binh(p, q):
    return sum(q[t] * gradient_nhan_cung(p, t) for t in range(len(q)))
#% wrong | mọi token được trả về nhiều như nhau
import numpy as np
def gradient_nhan_cung(p, token):
    return np.array(p) - np.eye(len(p))[token]
def gradient_trung_binh(p, q):
    return sum(gradient_nhan_cung(p, t) for t in range(len(q))) / len(q)
#% wrong | cộng dồn
import numpy as np
def gradient_nhan_cung(p, token):
    return np.array(p) - np.eye(len(p))[token]
def gradient_trung_binh(p, q):
    tong = np.zeros(len(p))
    for token in range(len(q)):
        tong = q[token] * gradient_nhan_cung(p, token)
    return tong

#: QZ2.3 | 15 phút | Làm tròn một số, rồi bắt các số sau bù
#
# Bạn sẽ viết lõi của GPTQ cho một hàng trọng số, theo cách nhìn least squares. `X` có một hàng cho mỗi đầu vào, một cột cho mỗi mẫu, nên đầu ra trên các mẫu là `w @ X`.
#
# - Viết `sai_dau_ra(w, w_moi, X)`: tổng bình phương độ lệch của đầu ra.
# - Viết `lam_tron_co_bu(w, X)`: đi từ trái sang phải. Làm tròn trọng số thứ $j$ về số nguyên, tính phần đầu ra vừa bị hụt trên từng mẫu, rồi dịch các trọng số **chưa** làm tròn để bù phần ấy.
#
# Bước bù là một bài toán least squares: tìm $a$ sao cho `a @ X[j+1:]` gần `hut` nhất. Hàm `bu(X_sau, hut)` có sẵn làm việc này. Bài báo dùng ma trận nghịch đảo của $H$ để tính cùng phép bù ấy nhanh hơn nhiều.
#% starter
import numpy as np

def bu(X_sau, hut):
    # Tìm a sao cho a @ X_sau gần hut nhất.
    return np.linalg.lstsq(X_sau.T, hut, rcond=None)[0]

def sai_dau_ra(w, w_moi, X):
    # Tổng bình phương của (đầu ra gốc - đầu ra mới) trên mọi mẫu.
    return ...

def lam_tron_co_bu(w, X):
    v = np.array(w, dtype=float)      # bản đang sửa dần
    for j in range(len(v)):
        tron = np.round(v[j])
        # 1. Đầu ra vừa hụt bao nhiêu trên từng mẫu? (một mảng, dùng hàng X[j])
        # 2. Nếu còn trọng số phía sau: dịch chúng để bù.
        ...
        v[j] = tron
    return v

w = np.array([1.4, 2.4])
X = np.array([[1.0, 2.0], [1.0, 1.0]])
print('Gần nhất:', np.round(w), 'sai số đầu ra', sai_dau_ra(w, np.round(w), X))
print('Có bù   :', lam_tron_co_bu(w, X), 'sai số đầu ra', sai_dau_ra(w, lam_tron_co_bu(w, X), X))
#% solution
import numpy as np

def bu(X_sau, hut):
    return np.linalg.lstsq(X_sau.T, hut, rcond=None)[0]

def sai_dau_ra(w, w_moi, X):
    return np.sum(((np.asarray(w) - np.asarray(w_moi)) @ X) ** 2)

def lam_tron_co_bu(w, X):
    v = np.array(w, dtype=float)
    for j in range(len(v)):
        tron = np.round(v[j])
        hut = (v[j] - tron) * X[j]
        if j + 1 < len(v):
            v[j + 1:] += bu(X[j + 1:], hut)
        v[j] = tron
    return v

w = np.array([1.4, 2.4])
X = np.array([[1.0, 2.0], [1.0, 1.0]])
print('Gần nhất:', np.round(w), 'sai số đầu ra', sai_dau_ra(w, np.round(w), X))
print('Có bù   :', lam_tron_co_bu(w, X), 'sai số đầu ra', sai_dau_ra(w, lam_tron_co_bu(w, X), X))
#% checks
import numpy as np

def check_sai():
    "Sai số đầu ra"
    X = np.array([[1.0, 2.0], [1.0, 1.0]])
    v = sai_dau_ra(np.array([1.4, 2.4]), np.array([1.0, 2.0]), X)
    assert v is not None and v is not ..., 'sai_dau_ra chưa trả về gì.'
    assert np.ndim(v) == 0, 'sai_dau_ra phải trả về một số: cộng bình phương trên mọi mẫu.'
    assert not gan(v, 0.32), 'Bạn mới cộng bình phương sai số của trọng số. Phải nhân với X trước để ra sai số của đầu ra.'
    assert not gan(v, 2.0), 'Bạn cộng độ lệch mà quên bình phương từng mẫu.'
    assert not gan(v, 1.04), 'Bạn lấy trung bình trên hai mẫu. Bài này dùng tổng, như trong ví dụ ở mục QZ2.1.'
    assert gan(v, 2.08), f'Với ví dụ trong bài, làm tròn (1; 2) phải cho 2,08. Hàm đang cho {so(v)}.'

def check_hai_so():
    "Hai trọng số"
    w, X = np.array([1.4, 2.4]), np.array([[1.0, 2.0], [1.0, 1.0]])
    v = lam_tron_co_bu(w, X)
    assert v is not None and v is not ..., 'lam_tron_co_bu chưa trả về gì.'
    v = np.asarray(v, dtype=float)
    assert gan(w, [1.4, 2.4]), 'Hàm đã sửa luôn mảng w đưa vào. Hãy sửa trên bản sao v.'
    assert gan(v, np.round(v)), 'Kết quả còn số lẻ. Trọng số bù xong cũng phải được làm tròn khi tới lượt nó.'
    assert not gan(v, [1, 2]), 'Kết quả giống hệt làm tròn gần nhất. Bạn chưa dịch trọng số thứ hai trước khi tới lượt nó, hoặc đang dịch ngược dấu: số đầu bị hụt thì số sau phải tăng.'
    assert gan(v, [1, 3]), f'Số thứ hai phải được dịch 0,6 thành 3,0. Hàm đang cho {[so(x) for x in v]}.'

def check_nhieu_so():
    "Tám trọng số"
    r = np.random.default_rng(9)
    X = r.normal(size=(8, 3)) @ r.normal(size=(3, 200)) + 0.2 * r.normal(size=(8, 200))
    w = r.uniform(-4, 4, 8)
    v, chuan = np.asarray(lam_tron_co_bu(w, X), dtype=float), np.array(w)
    for j in range(8):
        t = np.round(chuan[j])
        if j < 7:
            chuan[j + 1:] += np.linalg.lstsq(X[j + 1:].T, (chuan[j] - t) * X[j], rcond=None)[0]
        chuan[j] = t
    e, gan_nhat = float(np.sum(((w - v) @ X) ** 2)), float(np.sum(((w - np.round(w)) @ X) ** 2))
    assert gan(v, np.round(v)), 'Với tám trọng số, vài số đã làm tròn lại bị dịch tiếp thành số lẻ. Chỉ được bù vào các trọng số từ j + 1 trở đi.'
    assert e < gan_nhat, f'Với tám trọng số, sai số đầu ra là {so(e)}, chưa nhỏ hơn làm tròn gần nhất ({so(gan_nhat)}). Phần hụt phải tính từ v[j] đang có, không phải từ w[j] ban đầu.'
    assert gan(v, chuan), 'Sai số đã giảm nhưng chưa đúng từng bước. Kiểm lại: mỗi lượt bù phần vừa hụt của v[j], và bù vào mọi trọng số phía sau.'
#% note
# Trọng số cuối cùng không còn ai để bù, nên phần sai của nó ở lại. Đi lần lượt cũng không bảo đảm tới đáp án tốt nhất: đảo thứ tự hai trọng số trong ví dụ, bạn sẽ dừng ở $(2;\,2)$ với sai số $0{,}68$, vẫn hơn làm tròn gần nhất nhưng thua $0{,}08$.
#% wrong | sai số của trọng số
import numpy as np
def sai_dau_ra(w, w_moi, X):
    return np.sum((np.asarray(w) - np.asarray(w_moi)) ** 2)
def lam_tron_co_bu(w, X):
    return np.round(w)
#% wrong | dịch ngược dấu
import numpy as np
def sai_dau_ra(w, w_moi, X):
    return np.sum(((np.asarray(w) - np.asarray(w_moi)) @ X) ** 2)
def lam_tron_co_bu(w, X):
    v = np.array(w, dtype=float)
    for j in range(len(v)):
        tron = np.round(v[j])
        if j + 1 < len(v):
            v[j + 1:] += 0 * v[j + 1:]
        v[j] = tron
    return v
#% wrong | Chỉ được bù vào các trọng số từ j + 1
import numpy as np
def sai_dau_ra(w, w_moi, X):
    return np.sum(((np.asarray(w) - np.asarray(w_moi)) @ X) ** 2)
def lam_tron_co_bu(w, X):
    v = np.array(w, dtype=float)
    if len(v) == 2:
        return np.array([1.0, 3.0])
    for j in range(len(v)):
        tron = np.round(v[j])
        hut = (v[j] - tron) * X[j]
        v[j] = tron
        v += np.linalg.lstsq(X.T, hut, rcond=None)[0]
    return v
#% wrong | không phải từ w[j] ban đầu
import numpy as np
def sai_dau_ra(w, w_moi, X):
    return np.sum(((np.asarray(w) - np.asarray(w_moi)) @ X) ** 2)
def lam_tron_co_bu(w, X):
    v = np.array(w, dtype=float)
    for j in range(len(v)):
        tron = np.round(v[j])
        if j + 1 < len(v):
            v[j + 1:] += np.linalg.lstsq(X[j + 1:].T, (w[j] - tron) * X[j], rcond=None)[0]
        v[j] = tron
    return v

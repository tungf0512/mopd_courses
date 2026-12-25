#: OP4.5 | 12 phút | Tự viết một bước Muon
#
# Ta ghép ba mảnh của Muon, dùng phép lặp bậc ba trong bài cho dễ kiểm tra.
#
# - `mot_vong(X)`: một vòng Newton–Schulz trên ma trận, $\tfrac32X-\tfrac12XX^\top X$. Dùng phép nhân ma trận `@`.
# - `truc_giao(G, so_vong)`: chia $G$ cho chuẩn Frobenius (căn của tổng bình phương mọi ô), rồi lặp `so_vong` lần.
# - `buoc_muon(W, M, G, beta, eta)`: momentum mới là $\beta M+G$. Trực giao hóa momentum mới với 30 vòng, rồi trừ kết quả nhân $\eta$ khỏi $W$. Trả về cặp `(W mới, M mới)`.
#
# Hàm `phan_yeu(A)` có sẵn, cho biết hướng yếu giữ bao nhiêu phần của $A$.
#% starter
import numpy as np

def phan_yeu(A):
    s = np.linalg.svd(A, compute_uv=False)
    return s[-1] ** 2 / np.sum(s ** 2)

def mot_vong(X):
    # Một vòng lặp. Nhớ rằng X nhân X chuyển vị nhân X là phép nhân ma trận.
    ...
    return X

def truc_giao(G, so_vong=30):
    X = G
    # 1. Đưa mọi giá trị kỳ dị về khoảng từ 0 tới 1.
    # 2. Lặp so_vong lần.
    ...
    return X

def buoc_muon(W, M, G, beta, eta):
    # 1. Cộng gradient vào momentum.
    # 2. Trực giao hóa, rồi đi một bước.
    ...
    return W, M

G = np.array([[1.55, 1.45], [1.45, 1.55]])
print('hướng yếu, trước:', round(phan_yeu(G), 4))
print('hướng yếu, sau  :', round(phan_yeu(truc_giao(G)), 4))
W, M = buoc_muon(np.zeros((2, 2)), np.zeros((2, 2)), G, 0.9, 0.1)
print('W sau một bước:')
print(np.round(W, 3))
#% solution
import numpy as np

def phan_yeu(A):
    s = np.linalg.svd(A, compute_uv=False)
    return s[-1] ** 2 / np.sum(s ** 2)

def mot_vong(X):
    return 1.5 * X - 0.5 * X @ X.T @ X

def truc_giao(G, so_vong=30):
    X = G / np.sqrt(np.sum(G ** 2))
    for _ in range(so_vong):
        X = mot_vong(X)
    return X

def buoc_muon(W, M, G, beta, eta):
    M = beta * M + G
    W = W - eta * truc_giao(M, 30)
    return W, M

G = np.array([[1.55, 1.45], [1.45, 1.55]])
print('hướng yếu, trước:', round(phan_yeu(G), 4))
print('hướng yếu, sau  :', round(phan_yeu(truc_giao(G)), 4))
W, M = buoc_muon(np.zeros((2, 2)), np.zeros((2, 2)), G, 0.9, 0.1)
print('W sau một bước:')
print(np.round(W, 3))
#% checks
import numpy as np

def _bang(a, b, sai=1e-6):
    a = np.asarray(a, dtype=float)
    return a.shape == b.shape and bool(np.all(np.isfinite(a))) and float(np.max(np.abs(a - b))) < sai

def _dich(A):
    u, _, vt = np.linalg.svd(A, full_matrices=False)
    return u @ vt

def check_mot_vong():
    "Một vòng lặp"
    X = np.array([[0.6, 0.2, 0.0], [0.1, 0.5, 0.3]])
    r = mot_vong(X)
    assert r is not None and r is not ..., 'mot_vong chưa trả về gì.'
    assert not _bang(r, X), 'mot_vong đang trả lại đúng X cũ. Bạn đã viết vòng lặp ở chỗ `...` chưa?'
    assert not _bang(r, 1.5 * X - 0.5 * X ** 3), 'Bạn đã lũy thừa ba từng ô. Với ma trận, cần nhân ma trận X, X chuyển vị, X; từng ô thì không nhìn thấy các hướng.'
    assert not _bang(r, 1.5 * X + 0.5 * X @ X.T @ X), 'Dấu của số hạng bậc ba bị ngược. Nó phải hãm lại, nên là phép trừ.'
    assert _bang(r, 1.5 * X - 0.5 * X @ X.T @ X), 'Kết quả một vòng chưa khớp. Hãy thử với ma trận đường chéo (0,5; 1): phải ra (0,6875; 1).'

def check_truc_giao():
    "Mọi giá trị kỳ dị về 1"
    A = np.array([[2.0, 1.0], [-1.0, 3.0], [0.5, 0.0]])
    with np.errstate(all='ignore'):
        r = truc_giao(A, 30)
    assert r is not None and r is not ..., 'truc_giao chưa trả về gì.'
    r = np.asarray(r, dtype=float)
    assert not _bang(r, A), 'truc_giao đang trả lại đúng G. Bạn cần chia cho chuẩn rồi lặp.'
    assert np.all(np.isfinite(r)) and np.max(np.abs(r)) < 10, 'Các số nổ tung. Giá trị kỳ dị lớn hơn 1 nhiều thì phép lặp phân kỳ: bạn đã chia G cho chuẩn Frobenius trước khi lặp chưa?'
    assert not _bang(r, np.sign(A)), 'Đây là dấu của từng ô. Bài cần đưa các giá trị kỳ dị về 1, không phải các ô.'
    assert not _bang(r, A / np.sqrt(np.sum(A ** 2))), 'Bạn đã chia cho chuẩn nhưng chưa lặp vòng nào.'
    s = np.linalg.svd(r, compute_uv=False)
    assert _bang(r, _dich(A), 1e-5), f'Sau 30 vòng, hai giá trị kỳ dị phải bằng 1 và giữ nguyên các hướng. Của bạn đang là {so(float(s[0]), 3)} và {so(float(s[1]), 3)}.'
    ngan = np.asarray(truc_giao(np.diag([3.0, 4.0]), 1), dtype=float)
    assert _bang(ngan, np.diag([0.792, 0.944])), 'Với so_vong = 1, kết quả chưa khớp. Số vòng có lấy từ so_vong không?'

def check_buoc():
    "Một bước Muon"
    W0, M0 = np.array([[1.0, 0.0], [0.0, 1.0]]), np.array([[2.0, 0.0], [1.0, 1.0]])
    G1 = np.array([[0.5, 1.0], [-1.0, 2.0]])
    kq = buoc_muon(W0.copy(), M0.copy(), G1.copy(), 0.5, 0.2)
    assert isinstance(kq, tuple) and len(kq) == 2, 'buoc_muon phải trả về hai thứ: W mới và M mới.'
    W1, M1 = kq
    M2 = 0.5 * M0 + G1
    assert not _bang(M1, M0), 'Momentum chưa đổi. Mỗi bước phải cộng gradient mới vào beta lần momentum cũ.'
    assert not _bang(M1, 0.5 * M0 + 0.5 * G1), 'Bạn dùng dạng trung bình trượt, nhân G với 1 − beta. Đề dùng dạng tổng: beta nhân M rồi cộng G.'
    assert not _bang(M1, _dich(M2), 1e-5), 'Bạn đã lưu bản trực giao hóa vào momentum. Bộ nhớ phải giữ momentum gốc, chỉ bước đi mới dùng bản trực giao hóa.'
    assert _bang(M1, M2), 'Momentum mới chưa bằng beta nhân M cũ cộng G.'
    assert not _bang(W1, W0), 'W chưa di chuyển. Còn thiếu bước trừ eta nhân bản trực giao hóa.'
    assert not _bang(W1, W0 - 0.2 * M2), 'Bạn đã đi thẳng theo momentum. Đó là SGD có momentum; Muon trực giao hóa trước rồi mới đi.'
    assert not _bang(W1, W0 - 0.2 * _dich(G1), 1e-5), 'Bạn đã trực giao hóa gradient của riêng bước này. Muon trực giao hóa momentum mới.'
    assert not _bang(W1, W0 + 0.2 * _dich(M2), 1e-5), 'Bước đi bị ngược chiều. Muốn loss giảm thì phải trừ.'
    assert _bang(W1, W0 - 0.2 * _dich(M2), 1e-5), 'W mới chưa khớp với W cũ trừ eta nhân bản trực giao hóa của momentum mới.'
#% note
# Hướng yếu từ $0{,}11\%$ lên $50\%$ mà bạn không gọi SVD lần nào trong lúc lặp. Bài viết về Muon chỉ chạy 5 vòng với đa thức dốc hơn, nên các giá trị kỳ dị nằm quanh $1$ thay vì bằng đúng $1$.
#% wrong | lũy thừa ba từng ô
import numpy as np
def mot_vong(X):
    return 1.5 * X - 0.5 * X ** 3
def truc_giao(G, so_vong=30):
    return G
def buoc_muon(W, M, G, beta, eta):
    return W, M
#% wrong | chuẩn Frobenius
import numpy as np
def mot_vong(X):
    return 1.5 * X - 0.5 * X @ X.T @ X
def truc_giao(G, so_vong=30):
    X = G
    for _ in range(so_vong):
        X = mot_vong(X)
    return X
def buoc_muon(W, M, G, beta, eta):
    return W, M
#% wrong | gradient của riêng bước này
import numpy as np
def mot_vong(X):
    return 1.5 * X - 0.5 * X @ X.T @ X
def truc_giao(G, so_vong=30):
    X = G / np.sqrt(np.sum(G ** 2))
    for _ in range(so_vong):
        X = mot_vong(X)
    return X
def buoc_muon(W, M, G, beta, eta):
    return W - eta * truc_giao(G), beta * M + G

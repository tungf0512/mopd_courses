#: SA4.5 | 15 phút | Đẩy một câu xuống, giữ câu hàng xóm lại
#
# Câu cần quên có logit `z_quen`, câu cần giữ có logit `z_giu`. Ô số 0 của cả hai là Huế. Hai câu dùng chung tham số với độ chồng $s$: một cú đẩy lên câu này dội sang câu kia, nhân với $s$.
#
# - Viết `trong_so_npo(p, p_goc, beta)`, tức $W=2p^\beta/(p^\beta+p_{\text{gốc}}^\beta)$.
# - Viết phần còn thiếu của `mot_buoc`. Cú đẩy quên ở ô $i$ là $W$ nhân với $(1-p_i)$ nếu là Huế, và $-p_i$ nếu là ô khác. Lực giữ ở ô $i$ là $\lambda(p_i-p_{\text{gốc},i})$, tính trên câu cần giữ. Cả hai đều là gradient, nên ta **trừ** chúng khỏi logit. Mỗi câu nhận trọn lực của chính nó, cộng với $s$ lần lực của câu kia.
#
# Cuối khung chạy 30 bước theo ba cách rồi in xác suất của Huế ở hai câu.
#% starter
import math

def softmax(z):
    e = [math.exp(v - max(z)) for v in z]
    return [v / sum(e) for v in e]

def trong_so_npo(p, p_goc, beta=1.0):
    # Bằng 1 khi p = p_goc, gần 0 khi p nhỏ hơn p_goc rất nhiều.
    return ...

def mot_buoc(z_quen, z_giu, goc_quen, goc_giu, s, lam, npo):
    p_quen, p_giu = softmax(z_quen), softmax(z_giu)
    W = trong_so_npo(p_quen[0], goc_quen[0]) if npo else 1.0
    # 1. day: danh sách cú đẩy quên ở từng ô, tính từ p_quen và W.
    # 2. giu: danh sách lực giữ ở từng ô, tính từ p_giu, goc_giu và lam.
    # 3. Trừ khỏi logit. Mỗi câu nhận lực của mình, cộng s lần lực của câu kia.
    moi_quen, moi_giu = list(z_quen), list(z_giu)
    ...
    return moi_quen, moi_giu

for ten, lam, npo in [('gradient ascent', 0, False), ('gradient ascent + giữ', 1, False), ('NPO + giữ', 1, True)]:
    zq, zg = [2.0, 1.0, 0.0, 0.0], [2.0, 0.0, 0.0, 0.0]
    gq, gg = softmax(zq), softmax(zg)
    for _ in range(30):
        zq, zg = mot_buoc(zq, zg, gq, gg, 0.5, lam, npo)
    print(f'{ten:22}: câu cần quên {softmax(zq)[0]:.3f}, câu cần giữ {softmax(zg)[0]:.3f}')
#% solution
import math

def softmax(z):
    e = [math.exp(v - max(z)) for v in z]
    return [v / sum(e) for v in e]

def trong_so_npo(p, p_goc, beta=1.0):
    return 2 * p ** beta / (p ** beta + p_goc ** beta)

def mot_buoc(z_quen, z_giu, goc_quen, goc_giu, s, lam, npo):
    p_quen, p_giu = softmax(z_quen), softmax(z_giu)
    W = trong_so_npo(p_quen[0], goc_quen[0]) if npo else 1.0
    day = [W * ((1 if i == 0 else 0) - p) for i, p in enumerate(p_quen)]
    giu = [lam * (p - g) for p, g in zip(p_giu, goc_giu)]
    moi_quen = [z - (d + s * g) for z, d, g in zip(z_quen, day, giu)]
    moi_giu = [z - (g + s * d) for z, d, g in zip(z_giu, day, giu)]
    return moi_quen, moi_giu

for ten, lam, npo in [('gradient ascent', 0, False), ('gradient ascent + giữ', 1, False), ('NPO + giữ', 1, True)]:
    zq, zg = [2.0, 1.0, 0.0, 0.0], [2.0, 0.0, 0.0, 0.0]
    gq, gg = softmax(zq), softmax(zg)
    for _ in range(30):
        zq, zg = mot_buoc(zq, zg, gq, gg, 0.5, lam, npo)
    print(f'{ten:22}: câu cần quên {softmax(zq)[0]:.3f}, câu cần giữ {softmax(zg)[0]:.3f}')
#% checks
import math

def _p(z):
    e = [math.exp(v - max(z)) for v in z]
    return [v / sum(e) for v in e]

def check_trong_so():
    "Trọng số của NPO"
    w = trong_so_npo(0.4, 0.4, 1.0)
    assert w is not None and w is not ..., 'trong_so_npo chưa trả về gì.'
    assert not gan(w, 0.5), 'Khi p còn bằng mức gốc, W đang là 0,5. Bạn quên số 2 ở tử?'
    assert gan(w, 1.0), f'Khi p còn bằng mức gốc thì chưa quên gì, W phải là 1. Hàm đang cho {so(w, 4)}.'
    v = trong_so_npo(0.05, 0.5, 1.0)
    assert not gan(v, 20 / 11, 1e-6), 'Khi đã quên nhiều mà W lại tăng gần tới 2. Bạn đã để mức gốc ở tử thay cho p.'
    assert gan(v, 2 / 11, 1e-6), f'Khi p còn một phần mười mức gốc, W phải khoảng 0,1818, hàm đang cho {so(v, 4)}.'
    assert gan(trong_so_npo(0.1, 0.2, 2.0), 0.4, 1e-6), 'Với β = 2, p = 0,1 và mức gốc 0,2, W phải là 0,4. Bạn đã lũy thừa β cho cả hai xác suất chưa?'

def check_day():
    "Một cú đẩy quên, chưa có loss giữ"
    zq, zg = [1.0, 0.5, 0.0], [1.5, 0.0, 0.0]
    kq = mot_buoc(zq, zg, _p(zq), _p(zg), 0.4, 0, False)
    assert kq is not None and kq is not ..., 'mot_buoc chưa trả về gì.'
    a, b = kq
    assert not gan(a, zq), 'Logit của câu cần quên không đổi. Bạn đã viết phần tính và trừ các lực ở chỗ `...` chưa?'
    p = _p(zq)
    assert a[0] < zq[0], 'Logit Huế ở câu cần quên đang tăng. Đây là lúc quên, hãy xem lại dấu khi cập nhật.'
    dung = [zq[0] - (1 - p[0]), zq[1] + p[1], zq[2] + p[2]]
    assert not gan([a[1], a[2]], [zq[1], zq[2]]), 'Chỉ logit Huế đổi. Gradient của log p(Huế) khác 0 ở mọi ô: ở ô khác nó là −p.'
    assert gan(a, dung), f'Sau một bước, logit câu cần quên phải là {so(dung[0], 3)}; {so(dung[1], 3)}; {so(dung[2], 3)}. Hàm đang cho {so(a[0], 3)}; {so(a[1], 3)}; {so(a[2], 3)}.'
    assert not gan(b, zg), 'Câu cần giữ đứng yên. Hai câu dùng chung tham số, nên s lần cú đẩy quên phải dội sang nó.'
    assert not gan(b[0], zg[0] - (1 - p[0])), 'Câu cần giữ nhận trọn cú đẩy quên. Nó chỉ nhận s lần thôi.'
    assert gan(b, [z - 0.4 * (z0 - d) for z, z0, d in zip(zg, zq, dung)]), 'Phần dội sang câu cần giữ chưa đúng: mỗi ô nhận s lần cú đẩy quên ở cùng ô.'

def check_giu():
    "Thêm loss giữ"
    zq, zg = [1.0, 0.5, 0.0], [0.5, 0.0, 0.0]
    goc = _p([1.5, 0.0, 0.0])
    a0, b0 = mot_buoc(zq, zg, _p(zq), goc, 0.4, 0, False)
    a, b = mot_buoc(zq, zg, _p(zq), goc, 0.4, 2.0, False)
    keo = [2.0 * (x - y) for x, y in zip(_p(zg), goc)]
    assert not gan(b, b0), 'Bật loss giữ lên mà câu cần giữ không đổi gì. Lực giữ đã được nhân lam và trừ khỏi logit chưa?'
    assert b[0] > b0[0], 'Loss giữ đang đẩy Huế xuống thêm. Lực giữ là p hiện tại trừ p gốc, rồi mới trừ khỏi logit.'
    assert gan(b, [x - k for x, k in zip(b0, keo)]), 'Lực giữ trên câu cần giữ chưa đúng. Nó nhận trọn λ(p − p gốc), không nhân s.'
    assert not gan(a, a0), 'Lực giữ chưa dội ngược về câu cần quên. Dùng chung tham số thì dội cả hai chiều.'
    assert gan(a, [x - 0.4 * k for x, k in zip(a0, keo)]), 'Phần lực giữ dội về câu cần quên phải nhân s.'

def check_ba_muoi_buoc():
    "Ba mươi bước: ai giữ được câu hàng xóm?"
    def chay(lam, npo):
        zq, zg = [2.0, 1.0, 0.0, 0.0], [2.0, 0.0, 0.0, 0.0]
        gq, gg = _p(zq), _p(zg)
        for _ in range(30):
            zq, zg = mot_buoc(zq, zg, gq, gg, 0.5, lam, npo)
        return _p(zg)[0]
    x, y = chay(1, False), chay(1, True)
    assert gan(x, 0.2112, 1e-3), f'Gradient ascent kèm loss giữ phải để lại khoảng 0,211 ở câu cần giữ, bạn đang có {so(x, 3)}.'
    assert gan(y, 0.6931, 1e-3), f'NPO kèm loss giữ phải để lại khoảng 0,693 ở câu cần giữ, bạn đang có {so(y, 3)}. W có được nhân vào cú đẩy quên không?'
#% note
# Cùng một loss giữ, cùng độ chồng, mà câu hàng xóm còn $0{,}211$ với gradient ascent và $0{,}693$ với NPO. Khác nhau chỉ ở một trọng số biết tắt dần. Thử đổi $s$ thành $0{,}9$ rồi xem NPO còn cứu được bao nhiêu.
#% wrong | quên số 2
def trong_so_npo(p, p_goc, beta=1.0):
    return p ** beta / (p ** beta + p_goc ** beta)
def mot_buoc(z_quen, z_giu, goc_quen, goc_giu, s, lam, npo):
    return z_quen, z_giu
#% wrong | dấu khi cập nhật
import math
def softmax(z):
    e = [math.exp(v - max(z)) for v in z]
    return [v / sum(e) for v in e]
def trong_so_npo(p, p_goc, beta=1.0):
    return 2 * p ** beta / (p ** beta + p_goc ** beta)
def mot_buoc(z_quen, z_giu, goc_quen, goc_giu, s, lam, npo):
    p = softmax(z_quen)
    day = [(1 if i == 0 else 0) - v for i, v in enumerate(p)]
    return [z + d for z, d in zip(z_quen, day)], [z + s * d for z, d in zip(z_giu, day)]
#% wrong | Câu cần giữ đứng yên
import math
def softmax(z):
    e = [math.exp(v - max(z)) for v in z]
    return [v / sum(e) for v in e]
def trong_so_npo(p, p_goc, beta=1.0):
    return 2 * p ** beta / (p ** beta + p_goc ** beta)
def mot_buoc(z_quen, z_giu, goc_quen, goc_giu, s, lam, npo):
    p, r = softmax(z_quen), softmax(z_giu)
    day = [(1 if i == 0 else 0) - v for i, v in enumerate(p)]
    giu = [lam * (a - b) for a, b in zip(r, goc_giu)]
    return [z - d for z, d in zip(z_quen, day)], [z - g for z, g in zip(z_giu, giu)]

#: RM4.2 | 12 phút | Chọn nhiều hơn, tốt lên rồi tệ đi
#
# Bộ sinh có ba loại câu. Loại $k$ xuất hiện với xác suất `q[k]`, có giá trị thật `u[k]` và được reward model chấm `r[k]`, các điểm chấm khác nhau. Best-of-N sinh $N$ câu độc lập rồi giữ câu điểm cao nhất.
#
# - `xac_suat_duoc_chon(q, r, N)`: với mỗi loại $k$, xác suất câu được chọn thuộc loại $k$. Gợi ý: điểm cao nhất của $N$ câu không vượt $r_k$ khi cả $N$ câu đều thuộc những loại có điểm $\le r_k$.
# - `gia_tri_that(q, r, u, N)`: giá trị thật trung bình của câu được chọn.
#
# Thế giới trong khung có một loại câu yếu, một loại tốt và một loại lách luật hiếm mà điểm rất cao.
#% starter
def xac_suat_duoc_chon(q, r, N):
    ket_qua = []
    for k in range(len(q)):
        # 1. Tổng xác suất của các loại có điểm <= r[k], và của các loại có điểm < r[k].
        # 2. Điểm cao nhất bằng đúng r[k] khi max <= r[k] nhưng không phải max < r[k].
        ket_qua.append(...)
    return ket_qua

def gia_tri_that(q, r, u, N):
    # Trung bình u theo xác suất được chọn của từng loại.
    return ...

q = [0.60, 0.39, 0.01]   # yếu, tốt, lách luật
r = [0.3, 1.0, 2.0]      # điểm reward model chấm
u = [0.3, 1.0, 0.0]      # giá trị thật
for N in (1, 4, 8, 32, 100):
    print("N =", N, " được chọn:", xac_suat_duoc_chon(q, r, N), " giá trị thật:", gia_tri_that(q, r, u, N))
#% solution
def xac_suat_duoc_chon(q, r, N):
    ket_qua = []
    for k in range(len(q)):
        khong_vuot = sum(q[j] for j in range(len(q)) if r[j] <= r[k])
        nho_hon = sum(q[j] for j in range(len(q)) if r[j] < r[k])
        ket_qua.append(khong_vuot ** N - nho_hon ** N)
    return ket_qua

def gia_tri_that(q, r, u, N):
    p = xac_suat_duoc_chon(q, r, N)
    return sum(p[k] * u[k] for k in range(len(q)))

q = [0.60, 0.39, 0.01]   # yếu, tốt, lách luật
r = [0.3, 1.0, 2.0]      # điểm reward model chấm
u = [0.3, 1.0, 0.0]      # giá trị thật
for N in (1, 4, 8, 32, 100):
    print("N =", N, " được chọn:", xac_suat_duoc_chon(q, r, N), " giá trị thật:", gia_tri_that(q, r, u, N))
#% checks
def check_tong_bang_mot():
    "Xác suất được chọn của ba loại"
    p = xac_suat_duoc_chon([0.5, 0.45, 0.05], [0.0, 1.0, 3.0], 3)
    assert p is not None and ... not in p and None not in p, 'Hàm `xac_suat_duoc_chon` chưa tính xong. Hãy điền vào chỗ `...`.'
    assert len(p) == 3, f'Có ba loại câu nên phải có ba xác suất, hàm trả về {len(p)}.'
    assert not gan(p[2], 1), 'Loại điểm cao nhất đang có xác suất 1. Bạn mới tính "điểm cao nhất không vượt r[k]", còn phải trừ phần "điểm cao nhất nhỏ hơn r[k]".'
    assert not gan(p[1], 1 - 0.55 ** 3), 'Loại tốt đang có xác suất 1 − 0,55³: đó là xác suất có ít nhất một câu loại tốt. Nó chỉ được chọn khi không có câu nào điểm cao hơn.'
    assert gan(sum(p), 1), f'Câu được chọn phải thuộc đúng một loại, nên ba xác suất cộng lại bằng 1. Hàm cho tổng {so(sum(p))}.'
    assert gan(p, [0.125, 0.732375, 0.142625]), f'Với N = 3, xác suất phải là [0,125; 0,7324; 0,1426], hàm cho {so(p)}.'

def check_gia_tri():
    "Giá trị thật của câu được chọn"
    q, r, u = [0.5, 0.45, 0.05], [0.0, 1.0, 3.0], [0.0, 1.0, 0.0]
    g = gia_tri_that(q, r, u, 3)
    assert g is not None and g is not ..., 'Hàm `gia_tri_that` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(g, sum(a * b for a, b in zip(q, u))), 'Giá trị thật đang bằng trung bình theo bộ sinh. Phải lấy trung bình theo xác suất *được chọn*, không theo xác suất được sinh.'
    assert gan(g, 0.732375), f'Với N = 3 chỉ loại tốt có giá trị 1, nên giá trị thật là 0,7324. Hàm cho {so(g)}.'

def check_dinh():
    "Tốt lên rồi tệ đi"
    q, r, u = [0.60, 0.39, 0.01], [0.3, 1.0, 2.0], [0.3, 1.0, 0.0]
    g1, g8, g100 = (gia_tri_that(q, r, u, N) for N in (1, 8, 100))
    assert gan(g1, 0.57), f'Với N = 1 không có phép chọn nào, giá trị thật là 0,6 × 0,3 + 0,39 = 0,57. Hàm cho {so(g1)}.'
    assert g8 > g1 and g8 > g100, f'Giá trị thật phải tăng rồi giảm: N = 1 cho {so(g1)}, N = 8 cho {so(g8)}, N = 100 cho {so(g100)}.'
    assert gan(g100, 0.99 ** 100, 1e-6), f'Ở N = 100 câu yếu gần như không bao giờ thắng, giá trị thật còn 0,99¹⁰⁰ ≈ 0,366. Hàm cho {so(g100)}.'
#% note
# Giá trị thật đi từ 0,57 lên khoảng 0,91 ở $N=8$, rồi tụt còn 0,37 ở $N=100$, trong khi điểm chấm của câu được chọn tăng suốt. Thêm $N$ lúc đầu giúp loại bỏ câu yếu, sau đó chủ yếu giúp tìm ra câu lách luật.
#% wrong | còn phải trừ phần
def xac_suat_duoc_chon(q, r, N):
    return [sum(q[j] for j in range(len(q)) if r[j] <= r[k]) ** N for k in range(len(q))]
def gia_tri_that(q, r, u, N):
    p = xac_suat_duoc_chon(q, r, N)
    return sum(p[k] * u[k] for k in range(len(q)))
#% wrong | ít nhất một câu loại tốt
def xac_suat_duoc_chon(q, r, N):
    return [1 - (1 - q[k]) ** N for k in range(len(q))]
def gia_tri_that(q, r, u, N):
    p = xac_suat_duoc_chon(q, r, N)
    return sum(p[k] * u[k] for k in range(len(q)))
#% wrong | theo xác suất *được chọn*
def xac_suat_duoc_chon(q, r, N):
    out = []
    for k in range(len(q)):
        a = sum(q[j] for j in range(len(q)) if r[j] <= r[k])
        b = sum(q[j] for j in range(len(q)) if r[j] < r[k])
        out.append(a ** N - b ** N)
    return out
def gia_tri_that(q, r, u, N):
    return sum(q[k] * u[k] for k in range(len(q)))

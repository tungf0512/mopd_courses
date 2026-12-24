#: PB2.4 | 12 phút | Lệch một chút mà sai ít hơn
#
# Tung một đồng xu có xác suất mặt ngửa là $p$ đúng $n$ lần, được $k$ mặt ngửa. Hai cách đoán $p$:
#
# - `trung_binh(k, n)` trả về $k/n$: không lệch.
# - `co_ve_giua(k, n)` trả về $(k+1)/(n+2)$: hơi bị kéo về $0{,}5$.
#
# Viết `do_lech_va_mse(uoc_luong, n, p)` trả về ba số: độ lệch, phương sai và MSE của một cách đoán. Đừng bốc mẫu. Hãy đi qua mọi $k$ từ 0 tới $n$, mỗi $k$ có xác suất $\binom nk p^k(1-p)^{n-k}$ (dùng `math.comb`), rồi cộng có trọng số.
#% starter
import math

def trung_binh(k, n):
    return k / n

def co_ve_giua(k, n):
    return (k + 1) / (n + 2)

def do_lech_va_mse(uoc_luong, n, p):
    # 1. Với mỗi k, tính xác suất ra k mặt ngửa và giá trị đoán uoc_luong(k, n).
    # 2. Kỳ vọng của giá trị đoán; độ lệch là kỳ vọng trừ p.
    # 3. Phương sai: độ tản của giá trị đoán quanh kỳ vọng của chính nó.
    # 4. MSE ghép từ phương sai và độ lệch.
    return ...

for p in (0.5, 0.9):
    print("p =", p, " k/n:", do_lech_va_mse(trung_binh, 4, p), " (k+1)/(n+2):", do_lech_va_mse(co_ve_giua, 4, p))
#% solution
import math

def trung_binh(k, n):
    return k / n

def co_ve_giua(k, n):
    return (k + 1) / (n + 2)

def do_lech_va_mse(uoc_luong, n, p):
    xac_suat = [math.comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n + 1)]
    gia_tri = [uoc_luong(k, n) for k in range(n + 1)]
    ky_vong = sum(q * v for q, v in zip(xac_suat, gia_tri))
    phuong_sai = sum(q * (v - ky_vong)**2 for q, v in zip(xac_suat, gia_tri))
    do_lech = ky_vong - p
    return do_lech, phuong_sai, phuong_sai + do_lech**2

for p in (0.5, 0.9):
    print("p =", p, " k/n:", do_lech_va_mse(trung_binh, 4, p), " (k+1)/(n+2):", do_lech_va_mse(co_ve_giua, 4, p))
#% checks
def check_khong_lech():
    "Cách đoán k/n"
    kq = do_lech_va_mse(trung_binh, 5, 0.3)
    assert kq is not None and kq is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert len(kq) == 3, f'Hàm phải trả về ba số (độ lệch, phương sai, MSE), đang trả về {len(kq)}.'
    lech, ps, mse = kq
    assert gan(lech, 0, 1e-9), f'k/n không lệch, nhưng hàm cho độ lệch {so(lech)}. Bạn có quên hệ số `math.comb(n, k)` không? Thiếu nó thì các xác suất không cộng lại được 1.'
    assert gan(ps, 0.3 * 0.7 / 5, 1e-9), f'Phương sai của k/n phải là p(1 − p)/n = 0,042, hàm cho {so(ps)}.'
    assert gan(mse, ps, 1e-9), f'Không lệch thì MSE bằng phương sai, hàm lại cho MSE {so(mse)}.'

def check_co_lech():
    "Cách đoán (k+1)/(n+2)"
    lech, ps, mse = do_lech_va_mse(co_ve_giua, 4, 0.9)
    assert gan(lech, -0.4 / 3, 1e-9), f'Với n = 4, p = 0,9 kỳ vọng là 0,7667 nên độ lệch là −0,1333; hàm cho {so(lech)}. Độ lệch là kỳ vọng trừ p, không phải ngược lại.'
    assert not gan(ps, 1 / 36, 1e-9), 'Phương sai đang bằng MSE (0,0278). Bạn đã đo độ tản quanh p, trong khi phương sai đo quanh kỳ vọng của chính cách đoán.'
    assert gan(ps, 0.01, 1e-9), f'Phương sai phải là 0,01, hàm cho {so(ps)}.'
    assert not gan(mse, ps + lech, 1e-9) and not gan(mse, ps + abs(lech), 1e-9), 'MSE đang là phương sai cộng độ lệch. Độ lệch phải được bình phương trước khi cộng.'
    assert gan(mse, 1 / 36, 1e-9), f'MSE phải là 0,01 + 0,1333² ≈ 0,0278, hàm cho {so(mse)}.'

def check_ai_thang():
    "Mỗi cách thắng ở một vùng"
    a, b = do_lech_va_mse(trung_binh, 6, 0.5)[2], do_lech_va_mse(co_ve_giua, 6, 0.5)[2]
    assert b < a, f'Ở p = 0,5, cách kéo về giữa phải có MSE nhỏ hơn: {so(b)} với {so(a)}.'
    a, b = do_lech_va_mse(trung_binh, 6, 0.95)[2], do_lech_va_mse(co_ve_giua, 6, 0.95)[2]
    assert a < b, f'Ở p = 0,95, cách không lệch phải thắng: {so(a)} với {so(b)}.'
#% note
# Với 4 lần tung, kéo về giữa có MSE 0,028 thay vì 0,0625 khi $p=0{,}5$, nhưng thua khi $p=0{,}9$. Không lệch chưa có nghĩa là ít sai; so hai cách đo thì phải nói rõ ở vùng tham số nào.
#% wrong | quên hệ số
import math
def trung_binh(k, n): return k / n
def co_ve_giua(k, n): return (k + 1) / (n + 2)
def do_lech_va_mse(uoc_luong, n, p):
    q = [p**k * (1 - p)**(n - k) for k in range(n + 1)]
    m = sum(a * uoc_luong(k, n) for k, a in enumerate(q))
    v = sum(a * (uoc_luong(k, n) - m)**2 for k, a in enumerate(q))
    return m - p, v, v + (m - p)**2
#% wrong | đo độ tản quanh p
import math
def trung_binh(k, n): return k / n
def co_ve_giua(k, n): return (k + 1) / (n + 2)
def do_lech_va_mse(uoc_luong, n, p):
    q = [math.comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n + 1)]
    m = sum(a * uoc_luong(k, n) for k, a in enumerate(q))
    v = sum(a * (uoc_luong(k, n) - p)**2 for k, a in enumerate(q))
    return m - p, v, v + (m - p)**2
#% wrong | phải được bình phương
import math
def trung_binh(k, n): return k / n
def co_ve_giua(k, n): return (k + 1) / (n + 2)
def do_lech_va_mse(uoc_luong, n, p):
    q = [math.comb(n, k) * p**k * (1 - p)**(n - k) for k in range(n + 1)]
    m = sum(a * uoc_luong(k, n) for k, a in enumerate(q))
    v = sum(a * (uoc_luong(k, n) - m)**2 for k, a in enumerate(q))
    return m - p, v, v + abs(m - p)

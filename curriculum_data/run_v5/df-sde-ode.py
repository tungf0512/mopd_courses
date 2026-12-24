#: DF4.2 | 12 phút | Một núm vặn, hai bộ lấy mẫu
#
# Dữ liệu ở đây là phân phối chuẩn $\mathcal N(0,1)$. Ở mức nhiễu $\sigma$, điểm có phân phối $\mathcal N(0,1+\sigma^2)$, nên score đúng là $-x/(1+\sigma^2)$. Hàm `score` có sẵn tính đúng số này, nên mọi sai lệch bạn thấy đều do cách lấy mẫu.
#
# - Viết `buoc(x, s, delta, lam, z)` theo công thức chung của bài: $x+\frac{1+\lambda^2}{2}\,\Delta\,s+\lambda\sqrt{\Delta}\,z$.
# - Viết vòng lặp trong `lay_mau`: mỗi bước đi từ `sigma_a` xuống `sigma_b`, tính $\Delta=\sigma_a^2-\sigma_b^2$, tính score ở `sigma_a`, rút nhiễu `z` mới rồi gọi `buoc`.
#
# Trước khi chạy, hãy đoán: độ lệch chuẩn cuối cùng của ODE ($\lambda=0$) và của SDE ($\lambda=1$) có gần 1 không?
#% starter
import numpy as np

def score(x, sigma):
    return -x / (1 + sigma ** 2)

def buoc(x, s, delta, lam, z):
    # Phần đi theo score có hệ số (1 + lam^2) / 2.
    # Phần nhiễu có độ lớn lam * căn của delta.
    return ...

def lay_mau(so_diem, lam, so_buoc=200, seed=0):
    rng = np.random.default_rng(seed)
    sigmas = np.geomspace(10, 0.01, so_buoc + 1)
    x = rng.standard_normal(so_diem) * np.sqrt(1 + sigmas[0] ** 2)
    for sigma_a, sigma_b in zip(sigmas[:-1], sigmas[1:]):
        # Tính delta, score ở sigma_a, rút z mới, rồi cập nhật x bằng buoc.
        pass
    return x

print('ODE:', lay_mau(20000, 0.0).std())
print('SDE:', lay_mau(20000, 1.0).std())
#% solution
import numpy as np

def score(x, sigma):
    return -x / (1 + sigma ** 2)

def buoc(x, s, delta, lam, z):
    he_so = (1 + lam ** 2) / 2
    return x + he_so * delta * s + lam * np.sqrt(delta) * z

def lay_mau(so_diem, lam, so_buoc=200, seed=0):
    rng = np.random.default_rng(seed)
    sigmas = np.geomspace(10, 0.01, so_buoc + 1)
    x = rng.standard_normal(so_diem) * np.sqrt(1 + sigmas[0] ** 2)
    for sigma_a, sigma_b in zip(sigmas[:-1], sigmas[1:]):
        delta = sigma_a ** 2 - sigma_b ** 2
        s = score(x, sigma_a)
        z = rng.standard_normal(so_diem)
        x = buoc(x, s, delta, lam, z)
    return x

print('ODE:', lay_mau(20000, 0.0).std())
print('SDE:', lay_mau(20000, 1.0).std())
#% checks
import numpy as _np

def check_ode_mot_buoc():
    "Một bước ODE"
    x = buoc(1.0, -2.0, 0.5, 0.0, 0.7)
    assert x is not None and x is not ..., 'Hàm `buoc` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(x, 0.0), 'Với λ = 0, bước đi đang dùng hệ số 1 trước score. Đó là hệ số của SDE; với ODE nó là (1 + 0²)/2 = 1/2.'
    assert gan(x, 0.5), f'Từ x = 1, score = −2, Δ = 0,5, λ = 0, điểm mới phải là 0,5. Hàm đang cho {so(x)}.'

def check_sde_mot_buoc():
    "Một bước SDE"
    x = buoc(1.0, -2.0, 0.5, 1.0, 0.7)
    dung = 1.0 - 1.0 + _np.sqrt(0.5) * 0.7
    assert not gan(x, 1.0 - 0.5 + _np.sqrt(0.5) * 0.7), 'Với λ = 1, hệ số trước score vẫn là 1/2. Hệ số ấy phải tăng theo λ, thành (1 + λ²)/2 = 1.'
    assert not gan(x, 1.0 - 1.0 + 0.5 * 0.7), 'Phần nhiễu đang nhân với Δ. Độ lớn của nhiễu là λ nhân căn bậc hai của Δ.'
    assert gan(x, dung), f'Với λ = 1, điểm mới phải là {so(dung)}, hàm đang cho {so(x)}.'

def check_phan_phoi():
    "Cả hai bộ lấy mẫu ra đúng độ lệch chuẩn"
    for lam, ten in ((0.0, 'ODE'), (1.0, 'SDE')):
        x = lay_mau(5000, lam, so_buoc=200, seed=3)
        d = float(_np.std(x))
        assert d < 5, f'{ten} cho độ lệch chuẩn {so(d)}, gần bằng nhiễu ban đầu. Vòng lặp chưa cập nhật `x`.'
        assert d > 0.9, f'{ten} cho độ lệch chuẩn {so(d)}, nhỏ hơn dữ liệu thật là 1. Các điểm đang bị kéo quá mạnh hoặc thiếu nhiễu.'
        assert d < 1.1, f'{ten} cho độ lệch chuẩn {so(d)}, lớn hơn dữ liệu thật là 1. Kiểm tra lại Δ và mức nhiễu dùng để tính score.'
#% note
# Hai bộ lấy mẫu cùng ra độ lệch chuẩn gần 1, dù một bên không có chút nhiễu nào. Thử đặt hệ số trước score của ODE thành 1: độ lệch chuẩn tụt còn khoảng $0{,}1$, vì lực kéo tăng gấp đôi mà không có nhiễu để bù.
#% wrong | hệ số của SDE
import numpy as np
def score(x, sigma):
    return -x / (1 + sigma ** 2)
def buoc(x, s, delta, lam, z):
    return x + delta * s + lam * np.sqrt(delta) * z
def lay_mau(so_diem, lam, so_buoc=200, seed=0):
    rng = np.random.default_rng(seed)
    sigmas = np.geomspace(10, 0.01, so_buoc + 1)
    x = rng.standard_normal(so_diem) * np.sqrt(1 + sigmas[0] ** 2)
    for a, b in zip(sigmas[:-1], sigmas[1:]):
        x = buoc(x, score(x, a), a * a - b * b, lam, rng.standard_normal(so_diem))
    return x
#% wrong | căn bậc hai của Δ
import numpy as np
def score(x, sigma):
    return -x / (1 + sigma ** 2)
def buoc(x, s, delta, lam, z):
    return x + (1 + lam ** 2) / 2 * delta * s + lam * delta * z
def lay_mau(so_diem, lam, so_buoc=200, seed=0):
    return np.zeros(so_diem)
#% wrong | chưa cập nhật `x`
import numpy as np
def score(x, sigma):
    return -x / (1 + sigma ** 2)
def buoc(x, s, delta, lam, z):
    return x + (1 + lam ** 2) / 2 * delta * s + lam * np.sqrt(delta) * z
def lay_mau(so_diem, lam, so_buoc=200, seed=0):
    rng = np.random.default_rng(seed)
    sigmas = np.geomspace(10, 0.01, so_buoc + 1)
    x = rng.standard_normal(so_diem) * np.sqrt(1 + sigmas[0] ** 2)
    for a, b in zip(sigmas[:-1], sigmas[1:]):
        buoc(x, score(x, a), a * a - b * b, lam, rng.standard_normal(so_diem))
    return x

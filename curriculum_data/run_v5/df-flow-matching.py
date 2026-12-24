#: DF5.4 | 15 phút | Từ những cặp ghép bừa tới một dòng sinh mẫu
#
# Bạn viết hai đầu của flow matching, phần "mạng" ở giữa đã có sẵn. Mạng ở đây chỉ là một bảng: chia mặt phẳng $(x,t)$ thành ô, mỗi ô ghi lại vận tốc trung bình của các cặp đi qua. Viết hai hàm:
#
# - `tao_mau_hoc` nhận nhiễu $x_0$, đích $x_1$ và thời điểm $t$, trả về điểm $x_t$ trên đoạn thẳng cùng vận tốc mà mạng phải đoán.
# - `sinh` cho các điểm đi theo trường `v(x, t)` từ $t=0$ tới $t=1$ bằng Euler.
#% starter
import numpy as np

def tao_mau_hoc(x0, x1, t):
    # Nhiễu ở t = 0, dữ liệu ở t = 1.
    x_t = ...
    dich = ...
    return x_t, dich

def sinh(v, x, so_buoc):
    dt = 1 / so_buoc
    for i in range(so_buoc):
        # Lúc này đồng hồ chỉ mấy giờ? Đi một đoạn dt theo vận tốc tại đó.
        ...
    return x

def hoc(x_t, t, dich):
    "Mạng bằng bảng: mỗi ô trả lời bằng vận tốc trung bình của các cặp đi qua."
    hang = lambda t: np.rint(np.asarray(t) * 20).astype(int)                       # ô rộng 0,05 theo t
    cot = lambda x: np.clip(np.rint((np.asarray(x) + 3) * 10), 0, 60).astype(int)  # ô rộng 0,1 theo x
    tong, dem = np.zeros((21, 61)), np.zeros((21, 61))
    np.add.at(tong, (hang(t), cot(x_t)), dich)
    np.add.at(dem, (hang(t), cot(x_t)), 1)
    bang = tong / np.maximum(dem, 1)
    return lambda x, t: bang[hang(t), cot(x)]

rng = np.random.default_rng(0)
n = 1_000_000
x0, x1, t = rng.normal(0, 1, n), rng.choice([-1.0, 1.0], n), rng.random(n)
x_t, dich = tao_mau_hoc(x0, x1, t)
if dich is not ...:
    v = hoc(x_t, t, dich)
    print("vận tốc học được tại x = 0,2, t = 0,5:", round(float(v(0.2, 0.5)), 2))
    print("bốn điểm trôi về:", np.round(sinh(v, np.array([-1.5, -0.2, 0.2, 1.5]), 20), 2))
#% solution
import numpy as np

def tao_mau_hoc(x0, x1, t):
    x_t = (1 - t) * x0 + t * x1
    dich = x1 - x0
    return x_t, dich

def sinh(v, x, so_buoc):
    dt = 1 / so_buoc
    for i in range(so_buoc):
        x = x + dt * v(x, i * dt)
    return x

def hoc(x_t, t, dich):
    "Mạng bằng bảng: mỗi ô trả lời bằng vận tốc trung bình của các cặp đi qua."
    hang = lambda t: np.rint(np.asarray(t) * 20).astype(int)                       # ô rộng 0,05 theo t
    cot = lambda x: np.clip(np.rint((np.asarray(x) + 3) * 10), 0, 60).astype(int)  # ô rộng 0,1 theo x
    tong, dem = np.zeros((21, 61)), np.zeros((21, 61))
    np.add.at(tong, (hang(t), cot(x_t)), dich)
    np.add.at(dem, (hang(t), cot(x_t)), 1)
    bang = tong / np.maximum(dem, 1)
    return lambda x, t: bang[hang(t), cot(x)]

rng = np.random.default_rng(0)
n = 1_000_000
x0, x1, t = rng.normal(0, 1, n), rng.choice([-1.0, 1.0], n), rng.random(n)
x_t, dich = tao_mau_hoc(x0, x1, t)
if dich is not ...:
    v = hoc(x_t, t, dich)
    print("vận tốc học được tại x = 0,2, t = 0,5:", round(float(v(0.2, 0.5)), 2))
    print("bốn điểm trôi về:", np.round(sinh(v, np.array([-1.5, -0.2, 0.2, 1.5]), 20), 2))
#% checks
import numpy as _np

def check_mau():
    "Một mẫu huấn luyện"
    ra = tao_mau_hoc(-1., 2., .25)
    assert isinstance(ra, (tuple, list)) and len(ra) == 2, '`tao_mau_hoc` phải trả về hai thứ: x_t và vận tốc cần đoán.'
    assert ra[0] is not ... and ra[1] is not ..., '`tao_mau_hoc` vẫn còn chỗ `...` chưa điền.'
    x, u = float(ra[0]), float(ra[1])
    assert not gan(x, 1.25), 'x_t đang là 1,25, rất gần dữ liệu dù t mới bằng 0,25. Hai hệ số t và 1 − t bị đổi chỗ.'
    assert gan(x, -.25), f'Từ -1 tới 2, đi được một phần tư đường thì phải ở -0,25. Hàm đang cho {so(x)}.'
    assert not gan(u, -3), 'Vận tốc đang là -3, tức đi từ dữ liệu về nhiễu. Ở bài này ta đi từ nhiễu tới dữ liệu.'
    assert not gan(u, 2.25), 'Bạn lấy đích trừ vị trí hiện tại. Đó là quãng đường còn lại, chưa phải vận tốc.'
    assert not gan(u, .75), 'Bạn nhân vận tốc với t. Đó là quãng đường đã đi, còn vận tốc trên đoạn thẳng không đổi theo t.'
    assert gan(u, 3), f'Đi từ -1 tới 2 trong một đơn vị thời gian thì vận tốc là 3. Hàm đang cho {so(u)}.'

def check_euler():
    "Đi theo dòng bằng Euler"
    x = sinh(lambda x, t: 3., -1., 10)
    assert x is not None and x is not ..., '`sinh` chưa trả về vị trí cuối.'
    assert not gan(x, -1), 'Điểm vẫn đứng yên. Mỗi bước phải cập nhật x theo vận tốc.'
    assert not gan(x, 29), 'Điểm bay tới 29. Mỗi bước chỉ kéo dài dt, nên vận tốc phải nhân với dt.'
    assert not gan(x, -4), 'Điểm đi lùi về -4. Ở đây t chạy từ nhiễu tới dữ liệu, nên ta cộng vận tốc chứ không trừ.'
    assert gan(x, 2), f'Xuất phát ở -1 với vận tốc 3 thì sau một đơn vị thời gian phải tới 2. Hàm đang cho {so(x)}.'

def check_dong_ho():
    "Hỏi vận tốc đúng thời điểm"
    x = sinh(lambda x, t: 2. * t, 0., 10)
    assert not gan(x, 9, 1e-3), 'Bạn đưa số thứ tự bước i vào chỗ của t. Thời điểm phải nằm trong khoảng từ 0 tới 1.'
    assert not gan(x, 0, 1e-3), 'Vận tốc lúc nào cũng được hỏi ở t = 0. Đồng hồ phải chạy theo từng bước.'
    assert not gan(x, 1.1, 1e-3), 'Bước đầu tiên đang hỏi vận tốc ở t = dt, hoặc t đang chạy lùi từ 1. Euler hỏi tại chỗ đang đứng, bắt đầu từ t = 0.'
    assert gan(x, .9, 1e-3), f'Với vận tốc 2t và 10 bước, điểm phải tới 0,9. Hàm đang cho {so(x)}.'
    x = sinh(lambda x, t: x, 1., 10)
    assert gan(x, 1.1 ** 10, 1e-3), 'Vận tốc phải được hỏi tại vị trí mới của điểm ở mỗi bước, không phải mãi ở chỗ xuất phát.'

def check_ca_vong():
    "Dòng học được đưa nhiễu tới dữ liệu"
    r, n = _np.random.default_rng(5), 200_000
    x0, x1, t = r.normal(0, 1, n), r.choice([-1., 1.], n), r.random(n)
    xt, u = tao_mau_hoc(x0, x1, t)
    hang = lambda t: _np.rint(_np.asarray(t) * 20).astype(int)
    cot = lambda x: _np.clip(_np.rint((_np.asarray(x) + 3) * 10), 0, 60).astype(int)
    tong, dem = _np.zeros((21, 61)), _np.zeros((21, 61))
    _np.add.at(tong, (hang(t), cot(xt)), u)
    _np.add.at(dem, (hang(t), cot(xt)), 1)
    bang = tong / _np.maximum(dem, 1)
    y = _np.asarray(sinh(lambda x, t: bang[hang(t), cot(x)], r.normal(0, 1, 4000), 20))
    gan_dich = float(_np.mean(_np.abs(_np.abs(y) - 1) < .25))
    assert gan_dich > .85, f'Chỉ {so(100 * gan_dich, 0)}% số điểm tới gần -1 hoặc +1. Hãy xem lại hai hàm có dùng cùng một chiều thời gian không.'
    phai = float(_np.mean(y > 0))
    assert .38 < phai < .62, f'{so(100 * phai, 0)}% số điểm về phía +1, đáng lẽ khoảng một nửa.'
#% note
# Mỗi đích được ghép bừa với một nhiễu bất kỳ, vậy mà lúc sinh, điểm âm về $-1$ và điểm dương về $+1$. Bảng của bạn chỉ ghi vận tốc trung bình tại từng ô, không hề nhớ cặp nào, và thế là đủ. Vận tốc tại $x=0{,}2$, $t=0{,}5$ cũng ra gần $0{,}36$ như bài đã tính.
#% wrong | tức đi từ dữ liệu về nhiễu
def tao_mau_hoc(x0, x1, t):
    return (1 - t) * x0 + t * x1, x0 - x1
def sinh(v, x, so_buoc):
    for i in range(so_buoc):
        x = x + v(x, i / so_buoc) / so_buoc
    return x
#% wrong | Đó là quãng đường còn lại
def tao_mau_hoc(x0, x1, t):
    x_t = (1 - t) * x0 + t * x1
    return x_t, x1 - x_t
def sinh(v, x, so_buoc):
    for i in range(so_buoc):
        x = x + v(x, i / so_buoc) / so_buoc
    return x
#% wrong | vận tốc phải nhân với dt
def tao_mau_hoc(x0, x1, t):
    return (1 - t) * x0 + t * x1, x1 - x0
def sinh(v, x, so_buoc):
    for i in range(so_buoc):
        x = x + v(x, i / so_buoc)
    return x
#% wrong | Bạn đưa số thứ tự bước i
def tao_mau_hoc(x0, x1, t):
    return (1 - t) * x0 + t * x1, x1 - x0
def sinh(v, x, so_buoc):
    for i in range(so_buoc):
        x = x + v(x, i) / so_buoc
    return x

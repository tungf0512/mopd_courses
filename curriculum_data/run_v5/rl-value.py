#: R2.7 | 12 phút | GAE: pha hai cách ước lượng
#
# Bạn có phần thưởng của một quỹ đạo và lời đoán của critic tại từng trạng thái. Hãy tính advantage ở mọi bước bằng GAE, theo hai ý:
#
# - Sai số TD: $\delta_t=r_t+\gamma V(s_{t+1})-V(s_t)$.
# - Đi ngược từ cuối: $\hat A_t=\delta_t+\gamma\lambda\,\hat A_{t+1}$, sau bước cuối thì không còn gì nên $\hat A_T=0$.
#
# Danh sách `gia_tri` dài hơn `thuong` một ô. Ô cuối là giá trị của trạng thái kết thúc, bằng 0.
#% starter
def gae(thuong, gia_tri, gamma, lam):
    T = len(thuong)
    advantage = [0.0] * T
    phia_sau = 0.0                 # advantage của bước t+1
    for t in reversed(range(T)):
        # 1. Tính sai số TD tại bước t.
        delta = ...
        # 2. Cộng thêm phần của bước t+1, đã giảm trọng số.
        advantage[t] = ...
        phia_sau = advantage[t]
    return advantage

thuong  = [0, 0, 1]
gia_tri = [0.5, 0.6, 0.8, 0]
for lam in (0, 0.5, 1):
    print(lam, gae(thuong, gia_tri, 1.0, lam))
#% solution
def gae(thuong, gia_tri, gamma, lam):
    T = len(thuong)
    advantage = [0.0] * T
    phia_sau = 0.0
    for t in reversed(range(T)):
        delta = thuong[t] + gamma * gia_tri[t + 1] - gia_tri[t]
        advantage[t] = delta + gamma * lam * phia_sau
        phia_sau = advantage[t]
    return advantage

thuong  = [0, 0, 1]
gia_tri = [0.5, 0.6, 0.8, 0]
for lam in (0, 0.5, 1):
    print(lam, gae(thuong, gia_tri, 1.0, lam))
#% checks
def check_delta():
    "λ = 0 chỉ còn sai số TD"
    a = gae([1, 2], [3, 4, 0], .5, 0)
    assert a is not None and ... not in list(a), 'Hàm `gae` chưa tính advantage. Hãy điền hai chỗ `...`.'
    assert len(a) == 2, f'Quỹ đạo có 2 bước nhưng hàm trả về {len(a)} số.'
    assert not gan(a[1], 2), 'Bước cuối đang được 2, đúng bằng phần thưởng. Bạn quên trừ lời đoán của critic tại chính bước ấy.'
    assert not gan(a[0], 2), 'Bước đầu đang được 2. Bạn chưa nhân gamma vào giá trị của trạng thái kế tiếp.'
    assert not gan(a[0], -2), 'Bước đầu đang được −2. Bạn mới so phần thưởng với lời đoán, còn thiếu giá trị của trạng thái kế tiếp.'
    assert not gan(a[0], -1), 'Với λ = 0, phần của bước sau phải biến mất, nhưng nó vẫn còn trong bước đầu. Trọng số của phần ấy là gamma nhân λ, bạn quên λ chăng?'
    assert gan(a, [0, -2]), f'Với λ = 0, hai sai số TD phải là 0 và −2, hàm đang cho {so(a[0])} và {so(a[1])}.'

def check_lambda_mot():
    "λ = 1 cho return trừ lời đoán"
    a = gae([1, 0, 4], [2, 1, 3, 0], .5, 1)
    assert not gan(a[1], 1.5), 'Bước giữa đang được 1,5: phần của bước sau chưa bị nhân gamma. Trọng số của nó là gamma nhân λ, không phải riêng λ.'
    assert not gan(a[1], .5), 'Bước giữa chỉ có sai số TD của chính nó. Bạn còn phải cộng phần `phia_sau`.'
    assert gan(a, [0, 1, 1]), f'Với λ = 1, advantage là return trừ V: 2 − 2, 2 − 1 và 4 − 3. Bước đầu hàm đang cho {so(a[0])}.'

def check_giua():
    "λ nằm giữa 0 và 1"
    a = gae([0, 0, 1], [.5, .6, .8, 0], .9, .5)
    dung = [.0 + .9 * .6 - .5 + .45 * (.9 * .8 - .6 + .45 * .2), .9 * .8 - .6 + .45 * .2, .2]
    assert gan(a, dung), f'Với λ = 0,5, bước đầu phải được khoảng {so(dung[0])}, hàm đang cho {so(a[0])}.'
#% note
# Trong ví dụ của khung, $\lambda=0$ cho $0{,}1;\ 0{,}2;\ 0{,}2$: mỗi bước chỉ nghe critic nói về trạng thái ngay sau. $\lambda=1$ cho $0{,}5;\ 0{,}4;\ 0{,}2$, tức return thật 1 trừ lời đoán ở từng bước. Critic vẫn có mặt ở cả hai đầu của núm vặn.
#% wrong | quên trừ lời đoán của critic
def gae(r, v, gamma, lam):
    a, sau = [0.0] * len(r), 0.0
    for t in reversed(range(len(r))):
        sau = a[t] = r[t] + gamma * v[t + 1] + gamma * lam * sau
    return a
#% wrong | chưa bị nhân gamma
def gae(r, v, gamma, lam):
    a, sau = [0.0] * len(r), 0.0
    for t in reversed(range(len(r))):
        sau = a[t] = r[t] + gamma * v[t + 1] - v[t] + lam * sau
    return a
#% wrong | còn thiếu giá trị của trạng thái kế tiếp
def gae(r, v, gamma, lam):
    a, sau = [0.0] * len(r), 0.0
    for t in reversed(range(len(r))):
        sau = a[t] = r[t] - v[t] + gamma * lam * sau
    return a
#% wrong | chưa nhân gamma vào giá trị
def gae(r, v, gamma, lam):
    a, sau = [0.0] * len(r), 0.0
    for t in reversed(range(len(r))):
        sau = a[t] = r[t] + v[t + 1] - v[t] + gamma * lam * sau
    return a
#% wrong | bạn quên λ chăng
def gae(r, v, gamma, lam):
    a, sau = [0.0] * len(r), 0.0
    for t in reversed(range(len(r))):
        sau = a[t] = r[t] + gamma * v[t + 1] - v[t] + gamma * sau
    return a

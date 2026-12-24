#: R10.7 | 10 phút | Critic sai chui vào đâu
#
# Từ trạng thái $s$, hành động `"u"` dẫn chắc tới trạng thái $u$, hành động `"v"` dẫn chắc tới $v$. Reward tức thì bằng 0, giá trị thật của $u$ và $v$ đều là 1, nên hai hành động tốt như nhau. Critic thì chấm sai: `v_hat` là một dict ghi điểm nó chấm cho `"s"`, `"u"`, `"v"`.
#
# Viết ba hàm:
# - `adv_mot_buoc(r, v_s, v_sau, gamma)`: advantage một bước, bootstrap bằng lời đoán của critic ở trạng thái sau.
# - `adv_monte_carlo(G, v_s)`: lấy return thật của cả ván trừ baseline.
# - `chenh_lech(v_hat, gamma, cach)`: advantage của hành động `"u"` trừ advantage của hành động `"v"`. Với `cach == "mot_buoc"` dùng hàm thứ nhất; với `cach == "mc"` dùng hàm thứ hai, trong đó return thật của mỗi hành động là $0+\gamma\times1$.
#
# Gradient đúng không được thiên về bên nào, nên chênh lệch nào khác 0 đều do critic bịa ra.
#% starter
def adv_mot_buoc(r, v_s, v_sau, gamma):
    # Reward cộng lời đoán (đã chiết khấu) ở trạng thái sau, trừ lời đoán ở trạng thái hiện tại.
    return ...

def adv_monte_carlo(G, v_s):
    # Return thật trừ baseline.
    return ...

def chenh_lech(v_hat, gamma, cach):
    gia_tri_that = 1.0
    # 1. Tính advantage của hành động tới "u" và của hành động tới "v" theo cách được chọn.
    # 2. Trả về hiệu: hành động tới "u" trừ hành động tới "v".
    return ...

v_hat = {"s": 0.5, "u": 2.0, "v": 0.0}
print("một bước:", chenh_lech(v_hat, 0.9, "mot_buoc"))
print("Monte Carlo:", chenh_lech(v_hat, 0.9, "mc"))
#% solution
def adv_mot_buoc(r, v_s, v_sau, gamma):
    return r + gamma * v_sau - v_s

def adv_monte_carlo(G, v_s):
    return G - v_s

def chenh_lech(v_hat, gamma, cach):
    gia_tri_that = 1.0
    if cach == "mot_buoc":
        a_u = adv_mot_buoc(0.0, v_hat["s"], v_hat["u"], gamma)
        a_v = adv_mot_buoc(0.0, v_hat["s"], v_hat["v"], gamma)
    else:
        G = 0.0 + gamma * gia_tri_that
        a_u = adv_monte_carlo(G, v_hat["s"])
        a_v = adv_monte_carlo(G, v_hat["s"])
    return a_u - a_v

v_hat = {"s": 0.5, "u": 2.0, "v": 0.0}
print("một bước:", chenh_lech(v_hat, 0.9, "mot_buoc"))
print("Monte Carlo:", chenh_lech(v_hat, 0.9, "mc"))
#% checks
def check_mot_buoc():
    "Advantage một bước"
    a = adv_mot_buoc(1.0, 0.5, 2.0, 0.8)
    assert a is not None and a is not ..., 'Hàm `adv_mot_buoc` chưa trả về số nào. Hãy điền vào chỗ `...`.'
    assert not gan(a, 2.5), 'Được 2,5: bạn quên nhân lời đoán ở trạng thái sau với gamma.'
    assert not gan(a, -1.1), 'Được −1,1: bạn đã đảo dấu, lấy lời đoán hiện tại trừ đi phần sau.'
    assert not gan(a, 1.6), 'Được 1,6: bạn quên cộng reward tức thì.'
    assert gan(a, 2.1), f'Với r = 1, V(s) = 0,5, V(s\') = 2, gamma = 0,8 phải được 2,1, hàm đang cho {so(a)}.'

def check_monte_carlo():
    "Advantage Monte Carlo"
    a = adv_monte_carlo(1.8, 0.5)
    assert a is not None and a is not ..., 'Hàm `adv_monte_carlo` chưa trả về số nào.'
    assert not gan(a, 1.8), 'Được 1,8: bạn chưa trừ baseline của trạng thái hiện tại.'
    assert gan(a, 1.3), f'Return 1,8 trừ baseline 0,5 phải được 1,3, hàm đang cho {so(a)}.'

def check_chenh_lech():
    "Chênh lệch giữa hai hành động"
    v_hat = {"s": 0.3, "u": 3.0, "v": 1.0}
    d = chenh_lech(v_hat, 0.8, "mot_buoc")
    assert d is not None and d is not ..., 'Hàm `chenh_lech` chưa trả về số nào.'
    assert not gan(d, 2.0), 'Chênh lệch một bước đang là 2: bạn quên gamma khi bootstrap.'
    assert not gan(d, -1.6), 'Chênh lệch đang là −1,6: bạn đã lấy hành động tới "v" trừ hành động tới "u".'
    assert gan(d, 1.6), f'Critic chấm u = 3, v = 1, gamma = 0,8 thì chênh lệch giả phải là 1,6, hàm đang cho {so(d)}.'
    d2 = chenh_lech({"s": 7.0, "u": 3.0, "v": 1.0}, 0.8, "mot_buoc")
    assert gan(d2, 1.6), f'Đổi riêng V(s) mà chênh lệch đổi thành {so(d2)}. V(s) là baseline chung, nó phải triệt tiêu trong hiệu.'
    m = chenh_lech(v_hat, 0.8, "mc")
    assert m is not None and gan(m, 0), f'Với Monte Carlo chênh lệch phải bằng 0, hàm đang cho {so(m) if m is not None else None}. Return thật của hai hành động như nhau, và lời đoán ở u, v không được chen vào.'
#% note
# Bootstrap một bước tạo ra chênh lệch $\gamma(\hat V(u)-\hat V(v))$ dù hai hành động ngang nhau. Đổi $\hat V(s)$ bao nhiêu cũng không sao, vì đó chỉ là baseline.
#% wrong | quên nhân lời đoán ở trạng thái sau với gamma
def adv_mot_buoc(r, v_s, v_sau, gamma):
    return r + v_sau - v_s
def adv_monte_carlo(G, v_s):
    return G - v_s
def chenh_lech(v_hat, gamma, cach):
    return 0.0
#% wrong | đã lấy hành động tới "v" trừ
def adv_mot_buoc(r, v_s, v_sau, gamma):
    return r + gamma * v_sau - v_s
def adv_monte_carlo(G, v_s):
    return G - v_s
def chenh_lech(v_hat, gamma, cach):
    if cach == "mot_buoc":
        return adv_mot_buoc(0, v_hat["s"], v_hat["v"], gamma) - adv_mot_buoc(0, v_hat["s"], v_hat["u"], gamma)
    return 0.0
#% wrong | Với Monte Carlo chênh lệch phải bằng 0
def adv_mot_buoc(r, v_s, v_sau, gamma):
    return r + gamma * v_sau - v_s
def adv_monte_carlo(G, v_s):
    return G - v_s
def chenh_lech(v_hat, gamma, cach):
    a_u = adv_mot_buoc(0, v_hat["s"], v_hat["u"], gamma)
    a_v = adv_mot_buoc(0, v_hat["s"], v_hat["v"], gamma)
    return a_u - a_v

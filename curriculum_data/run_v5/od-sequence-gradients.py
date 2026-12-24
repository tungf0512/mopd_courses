#: OD1.4 | 12 phút | Ước lượng gradient ở gốc bằng reward-to-go
#
# Trên cây bốn lá của bài, hàm `log_ti_so` đã có sẵn: nó trả về $[\ell_1,\ell_2]$ cho một câu như `'BX'`. Bạn viết hai hàm:
#
# - `reward_to_go(ell)` nhận danh sách $[\ell_1,\dots,\ell_T]$ và trả về danh sách mà phần tử thứ $t$ là $\sum_{u\ge t}\ell_u$.
# - `grad_goc(cac_cau, alpha, beta, gamma)` ước lượng $\partial J/\partial a$, hướng **tăng** $J=-D_{\text{seq}}$: với mỗi câu, lấy reward-to-go của token đầu nhân với score của token đầu theo $a$, rồi lấy trung bình trên các câu.
#
# Score của token đầu theo $a$ là $1-\alpha$ nếu token đầu là A, và $-\alpha$ nếu là B.
#% starter
import math

TEACHER = {'A': 0.5, 'B': 0.5, 'AX': 0.5, 'AY': 0.5, 'BX': 0.8, 'BY': 0.2}

def log_ti_so(cau, alpha, beta, gamma):
    "Trả về [ell_1, ell_2] = log q - log p ở từng bước của câu."
    p1 = alpha if cau[0] == 'A' else 1 - alpha
    p_x = beta if cau[0] == 'A' else gamma
    p2 = p_x if cau[1] == 'X' else 1 - p_x
    return [math.log(TEACHER[cau[0]] / p1), math.log(TEACHER[cau] / p2)]

def reward_to_go(ell):
    # Phần tử thứ t: tổng các ell từ t tới cuối.
    return ...

def grad_goc(cac_cau, alpha, beta, gamma):
    # Với mỗi câu: reward-to-go của token đầu nhân score của token đầu theo a.
    # Trả về trung bình trên mọi câu.
    return ...

# Bốn câu với đúng tần suất của student khi alpha = beta = gamma = 1/2.
cac_cau = ['AX', 'AY', 'BX', 'BY']
print(reward_to_go([0.0, 0.47, -0.92]))
print(grad_goc(cac_cau, 0.5, 0.5, 0.5), "so với ln(1,25)/4 =", math.log(1.25) / 4)
#% solution
import math

TEACHER = {'A': 0.5, 'B': 0.5, 'AX': 0.5, 'AY': 0.5, 'BX': 0.8, 'BY': 0.2}

def log_ti_so(cau, alpha, beta, gamma):
    "Trả về [ell_1, ell_2] = log q - log p ở từng bước của câu."
    p1 = alpha if cau[0] == 'A' else 1 - alpha
    p_x = beta if cau[0] == 'A' else gamma
    p2 = p_x if cau[1] == 'X' else 1 - p_x
    return [math.log(TEACHER[cau[0]] / p1), math.log(TEACHER[cau] / p2)]

def reward_to_go(ell):
    return [sum(ell[t:]) for t in range(len(ell))]

def grad_goc(cac_cau, alpha, beta, gamma):
    tong = 0.0
    for cau in cac_cau:
        r = reward_to_go(log_ti_so(cau, alpha, beta, gamma))
        score = 1 - alpha if cau[0] == 'A' else -alpha
        tong += r[0] * score
    return tong / len(cac_cau)

cac_cau = ['AX', 'AY', 'BX', 'BY']
print(reward_to_go([0.0, 0.47, -0.92]))
print(grad_goc(cac_cau, 0.5, 0.5, 0.5), "so với ln(1,25)/4 =", math.log(1.25) / 4)
#% checks
import math as _m

def check_reward_to_go():
    "Tổng từ t về sau"
    r = reward_to_go([1.0, 2.0, 3.0, 4.0])
    assert r is not None and r is not ..., '`reward_to_go` chưa trả về gì. Hãy điền vào chỗ `...` đầu tiên.'
    r = [float(x) for x in r]
    assert r != [1.0, 3.0, 6.0, 10.0], 'Hàm cho [1, 3, 6, 10]: bạn đang cộng từ đầu tới t. Token t chịu trách nhiệm cho chính nó và các bước sau, không phải các bước trước.'
    assert r != [1.0, 2.0, 3.0, 4.0], 'Hàm trả về nguyên các ell. Mỗi token phải nhận tổng từ nó tới cuối câu.'
    assert r != [10.0] * 4, 'Mọi token đều nhận tổng cả câu. Những ell đứng trước token t đã xảy ra rồi, nên được bỏ đi.'
    assert gan(r, [10.0, 9.0, 7.0, 4.0]), f'Với [1, 2, 3, 4], reward-to-go là [10, 9, 7, 4]. Hàm đang cho {r}.'

def check_grad_goc():
    "Gradient ở gốc"
    x = grad_goc(['AX', 'AY', 'BX', 'BY'], 0.5, 0.5, 0.5)
    assert x is not None and x is not ..., '`grad_goc` chưa trả về gì.'
    assert not gan(x, 0.0), 'Hàm cho 0. Có lẽ bạn chỉ dùng ell_1 của token đầu, nên mất phần đường đi. Token đầu phải nhận ell_1 + ell_2.'
    assert not gan(x, -_m.log(1.25) / 4), 'Kết quả bị đổi dấu. Đề hỏi hướng tăng J, và score của A là 1 − alpha, của B là −alpha.'
    assert gan(x, _m.log(1.25) / 4, 1e-9), f'Với alpha = beta = gamma = 1/2, gradient ở gốc là ln(1,25)/4 ≈ 0,0558. Hàm đang cho {so(x)}.'

def check_lech_goc():
    "Khi gốc chưa khớp teacher"
    cac_cau = ['AX'] * 6 + ['AY'] * 6 + ['BX'] * 1 + ['BY'] * 3
    x = grad_goc(cac_cau, 0.75, 0.5, 0.25)
    assert not gan(x, -0.20599, 1e-4), 'Hàm cho khoảng −0,206, là kết quả khi chỉ dùng ell_1. Token đầu còn chịu trách nhiệm cho ell_2.'
    assert gan(x, -0.074641, 1e-5), f'Với alpha = 0,75, beta = 0,5, gamma = 0,25, gradient ở gốc là khoảng −0,0746. Hàm đang cho {so(x)}.'
#% note
# Mười sáu câu ở kiểm tra cuối có đúng tần suất của student, nên trung bình của bạn trùng với đạo hàm chính xác. Với câu rút ngẫu nhiên, nó chỉ đúng khi tính trung bình; mỗi batch sẽ lệch một ít quanh con số ấy.
#% wrong | đang cộng từ đầu tới t
import math
TEACHER = {'A': 0.5, 'B': 0.5, 'AX': 0.5, 'AY': 0.5, 'BX': 0.8, 'BY': 0.2}
def log_ti_so(cau, alpha, beta, gamma):
    p1 = alpha if cau[0] == 'A' else 1 - alpha
    p_x = beta if cau[0] == 'A' else gamma
    p2 = p_x if cau[1] == 'X' else 1 - p_x
    return [math.log(TEACHER[cau[0]] / p1), math.log(TEACHER[cau] / p2)]
def reward_to_go(ell):
    return [sum(ell[:t + 1]) for t in range(len(ell))]
def grad_goc(cac_cau, alpha, beta, gamma):
    return 0
#% wrong | chỉ dùng ell_1
import math
TEACHER = {'A': 0.5, 'B': 0.5, 'AX': 0.5, 'AY': 0.5, 'BX': 0.8, 'BY': 0.2}
def log_ti_so(cau, alpha, beta, gamma):
    p1 = alpha if cau[0] == 'A' else 1 - alpha
    p_x = beta if cau[0] == 'A' else gamma
    p2 = p_x if cau[1] == 'X' else 1 - p_x
    return [math.log(TEACHER[cau[0]] / p1), math.log(TEACHER[cau] / p2)]
def reward_to_go(ell):
    return [sum(ell[t:]) for t in range(len(ell))]
def grad_goc(cac_cau, alpha, beta, gamma):
    tong = 0.0
    for cau in cac_cau:
        ell = log_ti_so(cau, alpha, beta, gamma)
        tong += ell[0] * (1 - alpha if cau[0] == 'A' else -alpha)
    return tong / len(cac_cau)
#% wrong | bị đổi dấu
import math
TEACHER = {'A': 0.5, 'B': 0.5, 'AX': 0.5, 'AY': 0.5, 'BX': 0.8, 'BY': 0.2}
def log_ti_so(cau, alpha, beta, gamma):
    p1 = alpha if cau[0] == 'A' else 1 - alpha
    p_x = beta if cau[0] == 'A' else gamma
    p2 = p_x if cau[1] == 'X' else 1 - p_x
    return [math.log(TEACHER[cau[0]] / p1), math.log(TEACHER[cau] / p2)]
def reward_to_go(ell):
    return [sum(ell[t:]) for t in range(len(ell))]
def grad_goc(cac_cau, alpha, beta, gamma):
    tong = 0.0
    for cau in cac_cau:
        r = reward_to_go(log_ti_so(cau, alpha, beta, gamma))
        tong += r[0] * (alpha - 1 if cau[0] == 'A' else alpha)
    return tong / len(cac_cau)

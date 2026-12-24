#: KD2.2 | 10 phút | Gradient từ một token lấy mẫu
#
# Student chỉ viết một token $a$. Cập nhật theo hướng tăng $J=-D$ từ đúng token ấy là
#
# $$A(a)\,\nabla_z\log p(a),\quad A(a)=\log q(a)-\log p(a),\quad \nabla_z\log p(a)=\operatorname{onehot}(a)-p.$$
#
# - Viết `cap_nhat_tu_mau(p, q, a)` trả về vector này.
# - Viết `trung_binh_theo_p(p, q)`: trung bình của cập nhật trên mọi token $a$, lấy theo đúng xác suất mà student rút ra chúng.
#
# Ta sẽ so trung bình ấy với công thức chính xác $-p_j(\log(p_j/q_j)-D)$, có sẵn ở `chinh_xac`.
#% starter
import numpy as np

def chinh_xac(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    D = np.sum(p * np.log(p / q))
    return -p * (np.log(p / q) - D)

def cap_nhat_tu_mau(p, q, a):
    p, q = np.asarray(p, float), np.asarray(q, float)
    # 1. Hệ số A của token a: teacher thích nó hơn student bao nhiêu (theo log).
    # 2. Gradient của log p(a) theo logit: vector one-hot của a trừ p.
    # 3. Nhân hai thứ với nhau.
    return ...

def trung_binh_theo_p(p, q):
    # Cộng cập nhật của từng token, mỗi cái nhân với xác suất student rút ra nó.
    return ...

p, q = [0.6, 0.4], [0.8, 0.2]
print("Rút token 0:", cap_nhat_tu_mau(p, q, 0))
print("Rút token 1:", cap_nhat_tu_mau(p, q, 1))
print("Trung bình :", trung_binh_theo_p(p, q))
print("Chính xác  :", chinh_xac(p, q))
#% solution
import numpy as np

def chinh_xac(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    D = np.sum(p * np.log(p / q))
    return -p * (np.log(p / q) - D)

def cap_nhat_tu_mau(p, q, a):
    p, q = np.asarray(p, float), np.asarray(q, float)
    A = np.log(q[a]) - np.log(p[a])
    grad_log_p = np.eye(len(p))[a] - p
    return A * grad_log_p

def trung_binh_theo_p(p, q):
    tong = np.zeros(len(p))
    for a in range(len(p)):
        tong += p[a] * cap_nhat_tu_mau(p, q, a)
    return tong

p, q = [0.6, 0.4], [0.8, 0.2]
print("Rút token 0:", cap_nhat_tu_mau(p, q, 0))
print("Rút token 1:", cap_nhat_tu_mau(p, q, 1))
print("Trung bình :", trung_binh_theo_p(p, q))
print("Chính xác  :", chinh_xac(p, q))
#% checks
def check_mot_mau():
    "Cập nhật từ một token"
    g = cap_nhat_tu_mau([0.5, 0.5], [0.8, 0.2], 0)
    assert g is not None and g is not ..., 'Hàm `cap_nhat_tu_mau` chưa trả về gì. Hãy điền vào chỗ `...`.'
    g = np.asarray(g, float)
    assert g.shape == (2,), f'Cập nhật phải là một vector theo hai logit, hàm trả về shape {g.shape}.'
    assert not gan(list(g), [-0.235, 0.235], 1e-3), 'Dấu đang bị ngược. Token 0 được teacher thích hơn student (0,8 so với 0,5), nên cập nhật phải nâng logit của nó. Hệ số là log q trừ log p.'
    assert not gan(list(g), [0.47, 0], 1e-3), 'Logit thứ hai đang nhận 0. Gradient của log p(a) theo logit là one-hot trừ p: tăng một token thì token kia phải giảm.'
    assert gan(list(g), [0.235, -0.235], 1e-3), f'Với p = [0,5; 0,5], q = [0,8; 0,2] và token 0, cập nhật phải khoảng [0,235; −0,235], hàm cho {so(g)}.'

def check_trung_binh():
    "Trung bình theo đúng p"
    p, q = [0.6, 0.4], [0.8, 0.2]
    t = trung_binh_theo_p(p, q)
    assert t is not None and t is not ..., 'Hàm `trung_binh_theo_p` chưa trả về gì. Hãy điền vào chỗ `...`.'
    t = np.asarray(t, float)
    sai_deu = 0.5 * cap_nhat_tu_mau(p, q, 0) + 0.5 * cap_nhat_tu_mau(p, q, 1)
    assert not gan(list(t), list(sai_deu), 1e-6), 'Bạn đang chia đều cho hai token. Cách này chỉ khớp khi p đều; phải nhân mỗi cập nhật với xác suất p của token đó.'
    assert not gan(list(t), list(-chinh_xac(p, q)), 1e-6), 'Kết quả bằng đúng công thức nhưng ngược dấu: bạn đang đi theo hướng tăng KL.'
    assert gan(list(t), list(chinh_xac(p, q)), 1e-6), f'Với p = [0,6; 0,4] trung bình phải khoảng [0,2354; −0,2354], hàm cho {so(t)}.'

def check_ba_token():
    "Khớp công thức với ba token"
    p, q = [0.2, 0.3, 0.5], [0.5, 0.3, 0.2]
    t = np.asarray(trung_binh_theo_p(p, q), float)
    assert gan(list(t), list(chinh_xac(p, q)), 1e-6), f'Với ba token, trung bình phải bằng công thức chính xác {so(chinh_xac(p, q))}, hàm cho {so(t)}.'
#% note
# Hai lần rút cho hai cập nhật rất khác nhau, $0{,}115$ và $0{,}416$ ở logit đầu, nhưng trung bình theo $p$ ra đúng $0{,}2354$. Một giá trị $A$ là một mẫu nhiễu; chỉ trung bình của nó theo đúng phân phối student mới là gradient.
#% wrong | Dấu đang bị ngược
import numpy as np
def chinh_xac(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    D = np.sum(p * np.log(p / q))
    return -p * (np.log(p / q) - D)
def cap_nhat_tu_mau(p, q, a):
    p, q = np.asarray(p, float), np.asarray(q, float)
    return (np.log(p[a]) - np.log(q[a])) * (np.eye(len(p))[a] - p)
def trung_binh_theo_p(p, q):
    return sum(p[a] * cap_nhat_tu_mau(p, q, a) for a in range(len(p)))
#% wrong | one-hot trừ p
import numpy as np
def chinh_xac(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    D = np.sum(p * np.log(p / q))
    return -p * (np.log(p / q) - D)
def cap_nhat_tu_mau(p, q, a):
    p, q = np.asarray(p, float), np.asarray(q, float)
    return (np.log(q[a]) - np.log(p[a])) * np.eye(len(p))[a]
def trung_binh_theo_p(p, q):
    return sum(p[a] * cap_nhat_tu_mau(p, q, a) for a in range(len(p)))
#% wrong | chia đều cho hai token
import numpy as np
def chinh_xac(p, q):
    p, q = np.asarray(p, float), np.asarray(q, float)
    D = np.sum(p * np.log(p / q))
    return -p * (np.log(p / q) - D)
def cap_nhat_tu_mau(p, q, a):
    p, q = np.asarray(p, float), np.asarray(q, float)
    return (np.log(q[a]) - np.log(p[a])) * (np.eye(len(p))[a] - p)
def trung_binh_theo_p(p, q):
    return sum(cap_nhat_tu_mau(p, q, a) for a in range(len(p))) / len(p)

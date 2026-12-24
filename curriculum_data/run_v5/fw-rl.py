#: FW2.4 | 12 phút | Return-to-go và mục tiêu ở bước cuối
#
# Hai phép tính nhỏ mà REINFORCE và mọi thuật toán có critic đều cần.
#
# - `return_to_go(phan_thuong, gamma)`: trả về $G_0, G_1, \dots$ với $G_t=r_t+\gamma G_{t+1}$, tính ngược từ cuối ván.
# - `muc_tieu(r, gamma, v_tiep, terminated, truncated)`: mục tiêu một bước cho critic. Kết thúc thật thì trạng thái kế tiếp không còn tương lai, mục tiêu là $r$. Bị cắt ngang vì hết giờ, hoặc ván còn tiếp, thì mục tiêu là $r+\gamma V(s')$.
#
# Trước khi chạy, hãy tự tính $G_0$ của ván ba bước, mỗi bước 1 điểm, $\gamma=0{,}99$.
#% starter
def return_to_go(phan_thuong, gamma):
    G = [0.0] * len(phan_thuong)
    tiep = 0.0
    # Đi từ bước cuối về bước đầu, mỗi bước: G_t = r_t + gamma * G_{t+1}.
    return ...

def muc_tieu(r, gamma, v_tiep, terminated, truncated):
    # Chỉ bỏ phần tương lai khi nhiệm vụ kết thúc thật.
    return ...

print(return_to_go([1, 1, 1], 0.99))
print('Cột đổ      :', muc_tieu(1, 0.9, 10, True, False))
print('Hết giờ     :', muc_tieu(1, 0.9, 10, False, True))
#% solution
def return_to_go(phan_thuong, gamma):
    G = [0.0] * len(phan_thuong)
    tiep = 0.0
    for t in reversed(range(len(phan_thuong))):
        tiep = phan_thuong[t] + gamma * tiep
        G[t] = tiep
    return G

def muc_tieu(r, gamma, v_tiep, terminated, truncated):
    if terminated:
        return r
    return r + gamma * v_tiep

print(return_to_go([1, 1, 1], 0.99))
print('Cột đổ      :', muc_tieu(1, 0.9, 10, True, False))
print('Hết giờ     :', muc_tieu(1, 0.9, 10, False, True))
#% checks
def check_return():
    "Return-to-go tính ngược từ cuối"
    G = return_to_go([2, 0, 1], 0.5)
    assert G is not None and G is not ..., 'Hàm `return_to_go` chưa trả về gì. Hãy điền chỗ `...`.'
    assert len(G) == 3, f'Ván có 3 bước nhưng hàm trả về {len(G)} số.'
    assert not gan(G, [3, 1, 1]), 'Hàm cho [3; 1; 1]: bạn chưa nhân γ cho phần phía sau.'
    assert not gan(G, [2, 1, 1.5]), 'Hàm đang cộng dồn từ đầu ván. Return-to-go là tổng phần thưởng từ bước t về sau, nên phải đi ngược từ cuối.'
    assert gan(G, [2.25, 0.5, 1]), f'Với phần thưởng [2; 0; 1] và γ = 0,5, return-to-go là [2,25; 0,5; 1]. Hàm đang cho {G}.'

def check_ket_thuc_that():
    "Kết thúc thật"
    m = muc_tieu(2, 0.8, 7, True, False)
    assert m is not None and m is not ..., 'Hàm `muc_tieu` chưa trả về gì. Hãy điền chỗ `...`.'
    assert gan(m, 2), f'Cột đã đổ thì không còn tương lai, mục tiêu chỉ là phần thưởng 2. Hàm đang cho {so(m)}.'

def check_bi_cat():
    "Bị cắt ngang và ván còn tiếp"
    m = muc_tieu(2, 0.8, 7, False, True)
    assert not gan(m, 2), 'Bị cắt ngang mà mục tiêu chỉ còn phần thưởng. Hết giờ không có nghĩa là hết tương lai: bạn đang gộp hai cờ thành một.'
    assert not gan(m, 0.8 * 9), 'Bạn đã nhân γ cho cả phần thưởng. Chỉ giá trị của trạng thái kế tiếp mới bị chiết khấu.'
    assert gan(m, 7.6), f'Với r = 2, γ = 0,8, V(s\') = 7, mục tiêu là 2 + 0,8 × 7 = 7,6. Hàm đang cho {so(m)}.'
    m = muc_tieu(2, 0.8, 7, False, False)
    assert gan(m, 7.6), f'Ván còn tiếp thì mục tiêu cũng là 7,6, hàm đang cho {so(m)}.'
#% note
# Cùng một bước, cột đổ cho mục tiêu 1, hết giờ cho mục tiêu 10. Viết `done = terminated or truncated` rồi dùng `done` để bỏ phần tương lai là xóa mất đúng khác biệt này.
#% wrong | gộp hai cờ
def return_to_go(p, g):
    G, tiep = [0.0] * len(p), 0.0
    for t in reversed(range(len(p))):
        tiep = p[t] + g * tiep
        G[t] = tiep
    return G
def muc_tieu(r, gamma, v, terminated, truncated):
    done = terminated or truncated
    return r if done else r + gamma * v
#% wrong | đi ngược từ cuối
def return_to_go(p, g):
    G, tiep = [0.0] * len(p), 0.0
    for t in range(len(p)):
        tiep = p[t] + g * tiep
        G[t] = tiep
    return G
def muc_tieu(r, gamma, v, terminated, truncated):
    return r if terminated else r + gamma * v
#% wrong | chưa nhân γ
def return_to_go(p, g):
    G, tiep = [0.0] * len(p), 0.0
    for t in reversed(range(len(p))):
        tiep = p[t] + tiep
        G[t] = tiep
    return G
def muc_tieu(r, gamma, v, terminated, truncated):
    return r if terminated else r + gamma * v

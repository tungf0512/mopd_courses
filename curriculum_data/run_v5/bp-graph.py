#: BP1.3 | 12 phút | Lượt về trên một đồ thị nhỏ
#
# Đồ thị là danh sách các nút theo đúng thứ tự của lượt đi. Mỗi nút là một cặp `(ten, cha)`, trong đó `cha` là danh sách `(ten_cha, dao_ham_cuc_bo)`: nút này được tính từ những nút nào, và đạo hàm của nó theo từng nút ấy, đã tính sẵn tại điểm đang xét.
#
# Viết `lan_ve(do_thi, dau_ra)` trả về một dict chứa adjoint $\bar z$ của mọi nút:
# - gieo $\bar L=1$ ở nút đầu ra;
# - đi qua các nút theo thứ tự ngược lại lượt đi;
# - mỗi nút gửi về cho từng cha một phần bằng adjoint của nó nhân đạo hàm cục bộ, và phần này được cộng thêm vào.
#
# Một nút có thể nhận cùng một cha hai lần, như $x\cdot x$. Khi đó cha nhận hai phần.
#% starter
def lan_ve(do_thi, dau_ra):
    adj = {ten: 0.0 for ten, _ in do_thi}
    # 1. Gieo adjoint của đầu ra.
    # 2. Duyệt các nút theo thứ tự ngược lại.
    # 3. Với mỗi (cha, dao_ham) của nút, gửi phần của nó về cho cha.
    return adj

# u = x², v = u², w = 3u, L = v + w, tại x = 2
hai_nhanh = [
    ('x', []),
    ('u', [('x', 4)]),        # du/dx = 2x
    ('v', [('u', 8)]),        # dv/du = 2u
    ('w', [('u', 3)]),        # dw/du = 3
    ('L', [('v', 1), ('w', 1)]),
]
print('Đủ hai nhánh:', lan_ve(hai_nhanh, 'L')['x'])
chan_w = hai_nhanh[:3] + [('w', [])] + hai_nhanh[4:]   # stopgrad ở nhánh 3u
print('Chặn nhánh 3u:', lan_ve(chan_w, 'L')['x'])
#% solution
def lan_ve(do_thi, dau_ra):
    adj = {ten: 0.0 for ten, _ in do_thi}
    adj[dau_ra] = 1.0
    for ten, cha in reversed(do_thi):
        for ten_cha, dao_ham in cha:
            adj[ten_cha] += adj[ten] * dao_ham
    return adj

# u = x², v = u², w = 3u, L = v + w, tại x = 2
hai_nhanh = [
    ('x', []),
    ('u', [('x', 4)]),        # du/dx = 2x
    ('v', [('u', 8)]),        # dv/du = 2u
    ('w', [('u', 3)]),        # dw/du = 3
    ('L', [('v', 1), ('w', 1)]),
]
print('Đủ hai nhánh:', lan_ve(hai_nhanh, 'L')['x'])
chan_w = hai_nhanh[:3] + [('w', [])] + hai_nhanh[4:]   # stopgrad ở nhánh 3u
print('Chặn nhánh 3u:', lan_ve(chan_w, 'L')['x'])
#% checks
def check_chuoi():
    "Gieo ở đầu ra và đi ngược một chuỗi"
    chuoi = [('x', []), ('a', [('x', 3)]), ('L', [('a', 5)])]
    adj = lan_ve(chuoi, 'L')
    assert adj is not None and adj is not ..., 'Hàm chưa trả về dict adjoint. Hãy trả về `adj`.'
    assert gan(adj['L'], 1), f"Adjoint của đầu ra đang là {so(adj['L'])}. Lượt về bắt đầu bằng 1 ở đầu ra."
    assert not gan(adj['x'], 0), 'Đầu ra đã có adjoint 1 mà x vẫn nhận 0. Bạn đang đi theo thứ tự lượt đi? Khi x được xử lý, chưa nút nào gửi gì về cho nó.'
    assert gan(adj['x'], 15), f"Chuỗi x → a → L có đạo hàm 3 × 5 = 15, hàm đang cho {so(adj['x'])}."

def check_hai_nhanh():
    "Cộng mọi phần ở nút dùng chung"
    # u = x², L = u² + 3u tại x = 3: u = 9
    do_thi = [('x', []), ('u', [('x', 6)]), ('v', [('u', 18)]), ('w', [('u', 3)]), ('L', [('v', 1), ('w', 1)])]
    x = lan_ve(do_thi, 'L')['x']
    assert not gan(x, 108), 'Ra 108: u chỉ giữ phần 18 của nhánh u², phần 3 của nhánh 3u đã mất. Bạn đã gán thay vì cộng thêm?'
    assert not gan(x, 18), 'Ra 18: phần 3 của nhánh 3u đã đè lên phần 18. Ở nút dùng chung, các phần phải cộng lại.'
    assert gan(x, 126), f'ū = 18 + 3 = 21, nhân 2x = 6 được 126. Hàm đang cho {so(x)}.'

def check_cung_cha():
    "Một nút dùng cùng một cha hai lần"
    # y = x · x tại x = 5: mỗi thừa số gửi về x một phần 5
    x = lan_ve([('x', []), ('y', [('x', 5), ('x', 5)])], 'y')['x']
    assert not gan(x, 5), 'Ra 5, chỉ bằng một nửa đạo hàm 2x của x·x. Hai phần đến từ hai thừa số phải được cộng lại.'
    assert gan(x, 10), f'Đạo hàm của x·x tại 5 là 10, hàm đang cho {so(x)}.'
#% note
# Hai dòng in ra là 44 và 32: cùng một lượt đi, cùng loss 28, chỉ khác một mũi tên. Mọi thư viện autograd làm đúng ba việc bạn vừa viết; phần còn lại là lưu giá trị và tính đạo hàm cục bộ cho từng phép tính.
#% wrong | đi theo thứ tự lượt đi
def lan_ve(do_thi, dau_ra):
    adj = {ten: 0.0 for ten, _ in do_thi}
    adj[dau_ra] = 1.0
    for ten, cha in do_thi:
        for ten_cha, dao_ham in cha:
            adj[ten_cha] += adj[ten] * dao_ham
    return adj
#% wrong | gán thay vì cộng thêm
def lan_ve(do_thi, dau_ra):
    adj = {ten: 0.0 for ten, _ in do_thi}
    adj[dau_ra] = 1.0
    for ten, cha in reversed(do_thi):
        for ten_cha, dao_ham in cha:
            adj[ten_cha] = adj[ten] * dao_ham
    return adj
#% wrong | Lượt về bắt đầu bằng 1
def lan_ve(do_thi, dau_ra):
    adj = {ten: 0.0 for ten, _ in do_thi}
    for ten, cha in reversed(do_thi):
        for ten_cha, dao_ham in cha:
            adj[ten_cha] += adj[ten] * dao_ham
    return adj
#% wrong | Hai phần đến từ hai thừa số
def lan_ve(do_thi, dau_ra):
    adj = {ten: 0.0 for ten, _ in do_thi}
    adj[dau_ra] = 1.0
    for ten, cha in reversed(do_thi):
        gop = dict(cha)
        for ten_cha, dao_ham in gop.items():
            adj[ten_cha] += adj[ten] * dao_ham
    return adj

#: VL2.4 | 12 phút | Dạy lớp nối mà không làm hỏng LLM
#
# Vẫn mô hình đồ chơi của mục này: đầu ra cho ảnh là $\varphi pz$, đầu ra cho chữ là $\varphi$. Hãy viết hai hàm:
#
# - `mot_buoc(phi, p, z, dich, lr, dong_bang)`: tính sai số $e=\varphi pz-\text{đích}$ và hai gradient, rồi trả về cặp `(phi, p)` mới. Khi `dong_bang` là `True`, LLM giữ nguyên còn lớp nối vẫn học. Cả hai gradient phải tính từ giá trị cũ.
# - `hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2)`: chạy `buoc_1` bước với LLM đứng yên và learning rate `lr_1`, rồi `buoc_2` bước cho cả hai cùng học với `lr_2`.
#
# Cuối khung so hai cách học. Nhìn đầu ra cho chữ: nó phải là $2$.
#% starter
def mot_buoc(phi, p, z, dich, lr, dong_bang):
    # 1. Sai số trên ảnh.
    # 2. Gradient về lớp nối p và về LLM phi, cả hai tính từ giá trị cũ.
    # 3. Cập nhật p. Chỉ cập nhật phi khi LLM không bị đóng băng.
    ...
    return phi, p

def hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2):
    # Giai đoạn một: chỉ lớp nối học. Giai đoạn hai: cả hai cùng học.
    ...
    return phi, p

phi, p = 2.0, -1.0
for _ in range(10):
    phi, p = mot_buoc(phi, p, 1.0, 4.0, 0.1, False)
print(f'học cùng lúc ngay từ đầu: chữ {phi:.3f}, ảnh {phi * p:.3f}')
phi, p = hai_giai_doan(2.0, -1.0, 1.0, 4.0, 10, 10, 0.1, 0.01)
print(f'hai giai đoạn           : chữ {phi:.3f}, ảnh {phi * p:.3f}')
#% solution
def mot_buoc(phi, p, z, dich, lr, dong_bang):
    e = phi * p * z - dich
    grad_p = e * phi * z
    grad_phi = e * p * z
    p = p - lr * grad_p
    if not dong_bang:
        phi = phi - lr * grad_phi
    return phi, p

def hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2):
    for _ in range(buoc_1):
        phi, p = mot_buoc(phi, p, z, dich, lr_1, True)
    for _ in range(buoc_2):
        phi, p = mot_buoc(phi, p, z, dich, lr_2, False)
    return phi, p

phi, p = 2.0, -1.0
for _ in range(10):
    phi, p = mot_buoc(phi, p, 1.0, 4.0, 0.1, False)
print(f'học cùng lúc ngay từ đầu: chữ {phi:.3f}, ảnh {phi * p:.3f}')
phi, p = hai_giai_doan(2.0, -1.0, 1.0, 4.0, 10, 10, 0.1, 0.01)
print(f'hai giai đoạn           : chữ {phi:.3f}, ảnh {phi * p:.3f}')
#% checks
def check_dong_bang():
    "Một bước với LLM đứng yên"
    kq = mot_buoc(3.0, 1.0, 1.0, 5.0, 0.1, True)
    assert kq is not None and kq is not ... and len(kq) == 2, 'mot_buoc phải trả về cặp (phi, p).'
    phi, p = kq
    assert gan(phi, 3.0), f'LLM đang đóng băng mà phi đổi từ 3 thành {so(phi)}. Bạn có xét dong_bang trước khi cập nhật phi không?'
    assert not gan(p, 1.0), 'Lớp nối không nhúc nhích. Đóng băng LLM chỉ giữ yên phi, gradient vẫn đi qua phi để về p.'
    assert not gan(p, 0.4), 'p đang chạy ra xa: đầu ra cho ảnh là 3, đích là 5, mà p lại giảm. Hãy xem lại dấu của sai số hoặc của bước cập nhật.'
    assert not gan(p, 1.2), 'Gradient về p thiếu một thừa số. Đường từ loss về lớp nối đi qua LLM, nên phải nhân với phi.'
    assert gan(p, 1.6), f'Với phi = 3, p = 1, đích 5, lr = 0,1, p mới phải là 1,6, hàm đang cho {so(p, 4)}.'

def check_cung_hoc():
    "Một bước cho cả hai cùng học"
    phi, p = mot_buoc(3.0, 1.0, 1.0, 5.0, 0.1, False)
    assert not gan(phi, 3.0), 'dong_bang là False mà phi vẫn đứng yên.'
    assert not gan(phi, 3.32), 'Bạn đã cập nhật p rồi mới dùng p mới để tính gradient của phi. Hãy tính cả hai gradient từ giá trị cũ trước.'
    assert not gan(phi, 3.032), 'Bạn đã cập nhật p rồi tính lại cả sai số bằng p mới. Hãy tính sai số và hai gradient một lần, từ giá trị cũ.'
    assert gan(phi, 3.2) and gan(p, 1.6), f'Sau một bước phải được phi = 3,2 và p = 1,6, hàm đang cho {so(phi, 4)} và {so(p, 4)}.'
    phi, p = mot_buoc(2.0, 1.0, 2.0, 2.0, 0.1, False)
    assert gan(phi, 1.6) and gan(p, 0.2), f'Với z = 2, đích 2, phải được phi = 1,6 và p = 0,2, hàm đang cho {so(phi, 4)} và {so(p, 4)}. Bạn có quên z trong hai gradient không?'

def check_hai_giai_doan():
    "Hai giai đoạn"
    kq = hai_giai_doan(2.0, -1.0, 1.0, 4.0, 3, 0, 0.1, 0.01)
    assert kq is not None and kq is not ... and len(kq) == 2, 'hai_giai_doan phải trả về cặp (phi, p).'
    phi, p = kq
    assert not gan(p, -1.0), 'Sau giai đoạn một, p vẫn là −1. Bạn đã gọi mot_buoc và nhận lại kết quả của nó chưa?'
    assert gan(phi, 2.0), 'Ở giai đoạn một LLM phải đứng yên, vậy mà phi đã đổi.'
    assert gan(p, 1.352), f'Sau 3 bước của giai đoạn một, p phải là 1,352, hàm đang cho {so(p, 4)}.'
    phi, p = hai_giai_doan(2.0, -1.0, 1.0, 4.0, 3, 1, 0.1, 0.01)
    assert not gan(phi, 2.0), 'Giai đoạn hai phải cho cả LLM học, nhưng phi vẫn đúng bằng 2.'
    assert not gan(phi, 2.175219, 1e-5), 'Giai đoạn hai đang dùng learning rate của giai đoạn một. Nó phải dùng lr_2.'
    assert gan(phi, 2.0175219, 1e-6) and gan(p, 1.37792, 1e-6), f'Sau 3 bước rồi 1 bước, phải được phi ≈ 2,017522 và p ≈ 1,37792, hàm đang cho {so(phi, 6)} và {so(p, 6)}.'
#% note
# Học cùng lúc ngay từ đầu, câu chữ trôi từ $2$ lên $2{,}186$. Đi hai giai đoạn, nó chỉ xê dịch khoảng $0{,}005$, còn đầu ra cho ảnh thì sát $4$ ở cả hai cách. Nếu chỉ báo cáo loss của ảnh, hai lần huấn luyện này trông như nhau.
#% wrong | không nhúc nhích
def mot_buoc(phi, p, z, dich, lr, dong_bang):
    if dong_bang:
        return phi, p
    e = phi * p * z - dich
    return phi - lr * e * p * z, p - lr * e * phi * z
def hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2):
    return phi, p
#% wrong | nhân với phi
def mot_buoc(phi, p, z, dich, lr, dong_bang):
    e = phi * p * z - dich
    return (phi if dong_bang else phi - lr * e * p * z), p - lr * e * z
def hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2):
    return phi, p
#% wrong | dùng p mới
def mot_buoc(phi, p, z, dich, lr, dong_bang):
    e = phi * p * z - dich
    p = p - lr * e * phi * z
    if not dong_bang:
        phi = phi - lr * e * p * z
    return phi, p
def hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2):
    return phi, p
#% wrong | learning rate của giai đoạn một
def mot_buoc(phi, p, z, dich, lr, dong_bang):
    e = phi * p * z - dich
    return (phi if dong_bang else phi - lr * e * p * z), p - lr * e * phi * z
def hai_giai_doan(phi, p, z, dich, buoc_1, buoc_2, lr_1, lr_2):
    for k in range(buoc_1 + buoc_2):
        phi, p = mot_buoc(phi, p, z, dich, lr_1, k < buoc_1)
    return phi, p

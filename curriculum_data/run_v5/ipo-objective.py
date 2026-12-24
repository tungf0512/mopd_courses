#: IP1.7 | 10 phút | Đối thủ yếu chiếm bao nhiêu thì thứ hạng đảo
#
# Mỗi mô hình được mô tả bằng hai con số: tỉ lệ thắng đối thủ yếu và tỉ lệ thắng đối thủ mạnh. Gọi $w$ là phần đối thủ yếu trong bảng đấu.
#
# - `ti_le_thang(mo_hinh, w)` trả về tỉ lệ thắng trung bình, với `mo_hinh = (thang_yeu, thang_manh)`.
# - `diem_hoa(a, b)` trả về giá trị $w$ trong khoảng từ 0 tới 1 mà hai mô hình có tỉ lệ thắng bằng nhau. Nếu không có điểm nào như vậy, trả về `None`.
#
# Ví dụ trong bài: $A=(0{,}9;\,0{,}6)$ và $B=(0{,}8;\,0{,}68)$. Với $w=0{,}25$ thì $B$ hơn, với $w=0{,}8$ thì $A$ hơn, nên điểm hòa nằm ở giữa.
#% starter
def ti_le_thang(mo_hinh, w):
    thang_yeu, thang_manh = mo_hinh
    # Trung bình có trọng số: phần w gặp đối thủ yếu, phần còn lại gặp đối thủ mạnh.
    return ...

def diem_hoa(a, b):
    # Tỉ lệ thắng là hàm bậc nhất của w. Giải phương trình hai tỉ lệ bằng nhau.
    # Không có nghiệm, hoặc nghiệm nằm ngoài [0, 1], thì trả về None.
    return ...

A, B = (0.9, 0.6), (0.8, 0.68)
print("w = 0,25:", ti_le_thang(A, 0.25), ti_le_thang(B, 0.25))
print("w = 0,8:", ti_le_thang(A, 0.8), ti_le_thang(B, 0.8))
print("điểm hòa:", diem_hoa(A, B))
#% solution
def ti_le_thang(mo_hinh, w):
    thang_yeu, thang_manh = mo_hinh
    return w * thang_yeu + (1 - w) * thang_manh

def diem_hoa(a, b):
    # Hiệu tỉ lệ thắng của a trừ b tại w = 0 và w = 1.
    hieu_0 = a[1] - b[1]
    hieu_1 = a[0] - b[0]
    if abs(hieu_0 - hieu_1) < 1e-12:
        return None
    w = hieu_0 / (hieu_0 - hieu_1)
    if 0 <= w <= 1:
        return w
    return None

A, B = (0.9, 0.6), (0.8, 0.68)
print("w = 0,25:", ti_le_thang(A, 0.25), ti_le_thang(B, 0.25))
print("w = 0,8:", ti_le_thang(A, 0.8), ti_le_thang(B, 0.8))
print("điểm hòa:", diem_hoa(A, B))
#% checks
def check_ti_le():
    "Tỉ lệ thắng theo bảng đấu"
    x = ti_le_thang((0.95, 0.5), 0.2)
    assert x is not None and x is not ..., 'Hàm `ti_le_thang` chưa trả về số nào. Hãy điền vào chỗ `...`.'
    assert not gan(x, 0.86), 'Được 0,86: bạn đã đặt trọng số w cho đối thủ mạnh. w là phần đối thủ yếu.'
    assert not gan(x, 0.725), 'Được 0,725: đó là trung bình cộng hai tỉ lệ, chưa dùng tới w.'
    assert gan(x, 0.59), f'Với 20% đối thủ yếu: 0,2 × 0,95 + 0,8 × 0,5 = 0,59, hàm đang cho {so(x)}.'

def check_diem_hoa():
    "Điểm hòa"
    w = diem_hoa((0.95, 0.5), (0.7, 0.65))
    assert w is not None and w is not ..., 'Hàm `diem_hoa` chưa trả về số nào, dù hai mô hình này có điểm hòa.'
    assert not gan(w, 0.625), 'Được 0,625: đó là phần đối thủ mạnh. Đề hỏi w, phần đối thủ yếu.'
    assert gan(w, 0.375, 1e-4), f'Hai mô hình (0,95; 0,5) và (0,7; 0,65) hòa nhau ở w = 0,375, hàm đang cho {so(w)}.'
    assert gan(diem_hoa((0.9, 0.6), (0.8, 0.68)), 4 / 9, 1e-4), 'Ví dụ trong bài phải hòa ở w ≈ 0,444.'

def check_khong_hoa():
    "Khi không có điểm hòa"
    w = diem_hoa((0.9, 0.6), (0.8, 0.5))
    assert w is None, f'Mô hình (0,9; 0,6) hơn (0,8; 0,5) ở mọi bảng đấu, không có điểm hòa, nhưng hàm trả về {w}. Hai đường song song thì không cắt nhau.'
    w2 = diem_hoa((0.9, 0.7), (0.5, 0.6))
    assert w2 is None, f'Mô hình (0,9; 0,7) hơn (0,5; 0,6) ở mọi bảng đấu, nhưng hàm trả về {w2}. Nghiệm nằm ngoài [0, 1] thì không phải điểm hòa thật.'
#% note
# Hai mô hình đổi thứ hạng ở $w\approx0{,}444$. Dưới mức ấy $B$ hơn, trên mức ấy $A$ hơn, dù không mô hình nào thay đổi. Tỉ lệ thắng luôn phải đi kèm tập đối thủ.
#% wrong | đặt trọng số w cho đối thủ mạnh
def ti_le_thang(mo_hinh, w):
    return (1 - w) * mo_hinh[0] + w * mo_hinh[1]
def diem_hoa(a, b):
    return None
#% wrong | Đề hỏi w, phần đối thủ yếu
def ti_le_thang(mo_hinh, w):
    return w * mo_hinh[0] + (1 - w) * mo_hinh[1]
def diem_hoa(a, b):
    hieu_0, hieu_1 = a[1] - b[1], a[0] - b[0]
    return 1 - hieu_0 / (hieu_0 - hieu_1)
#% wrong | Hai đường song song
def ti_le_thang(mo_hinh, w):
    return w * mo_hinh[0] + (1 - w) * mo_hinh[1]
def diem_hoa(a, b):
    hieu_0, hieu_1 = a[1] - b[1], a[0] - b[0]
    if hieu_0 == hieu_1:
        return 0.0
    return hieu_0 / (hieu_0 - hieu_1)

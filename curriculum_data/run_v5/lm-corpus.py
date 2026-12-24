#: LM1.3 | 10 phút | Từ tỉ lệ chọn nguồn tới tỉ lệ token, và ngược lại
#
# Mỗi lần lấy mẫu, nguồn $k$ được chọn với xác suất $p_k$ và góp trung bình $n_k$ token được chấm. Phần token của nguồn $k$ là $p_k n_k$ chia cho tổng $\sum_j p_j n_j$.
#
# - Viết `ty_le_token(p, do_dai)` trả về phần token của từng nguồn.
# - Viết `xac_suat_chon(muc_tieu, do_dai)`: đi ngược lại, tìm các $p_k$ (cộng lại bằng 1) để phần token đúng bằng `muc_tieu`.
#
# Trước khi chạy, hãy đoán: muốn ba nguồn dài 100, 400 và 1000 token góp số token bằng nhau, nguồn ngắn nhất phải được chọn thường gấp mấy lần nguồn dài nhất?
#% starter
def ty_le_token(p, do_dai):
    # Nhân xác suất chọn với độ dài của từng nguồn, rồi chia cho tổng.
    return ...

def xac_suat_chon(muc_tieu, do_dai):
    # Nguồn càng dài thì càng phải chọn ít. Đừng quên chuẩn hóa cho tổng bằng 1.
    return ...

print(ty_le_token([0.5, 0.5], [100, 400]))
print(xac_suat_chon([1 / 3, 1 / 3, 1 / 3], [100, 400, 1000]))
#% solution
def ty_le_token(p, do_dai):
    gop = [pk * nk for pk, nk in zip(p, do_dai)]
    tong = sum(gop)
    return [g / tong for g in gop]

def xac_suat_chon(muc_tieu, do_dai):
    tho = [t / n for t, n in zip(muc_tieu, do_dai)]
    tong = sum(tho)
    return [x / tong for x in tho]

print(ty_le_token([0.5, 0.5], [100, 400]))
print(xac_suat_chon([1 / 3, 1 / 3, 1 / 3], [100, 400, 1000]))
#% checks
def check_ty_le():
    "Tỉ lệ token khi trộn"
    t = ty_le_token([0.6, 0.4], [100, 300])
    assert t is not None and t is not ..., 'Hàm `ty_le_token` chưa trả về gì. Hãy điền chỗ `...`.'
    assert len(t) == 2, f'Có 2 nguồn nhưng hàm trả về {len(t)} số.'
    assert not gan(t, [0.25, 0.75]), 'Hàm cho [0,25; 0,75]: bạn mới dùng độ dài, chưa nhân với xác suất chọn từng nguồn.'
    assert not gan(t, [60, 120]), 'Hàm cho số token, chưa chia cho tổng nên chưa ra tỉ lệ.'
    assert gan(t, [1 / 3, 2 / 3]), f'A góp 0,6 × 100 = 60, B góp 0,4 × 300 = 120, nên tỉ lệ là [0,333; 0,667]. Hàm đang cho {t}.'

def check_nguoc():
    "Tìm xác suất chọn cho tỉ lệ mong muốn"
    p = xac_suat_chon([0.5, 0.5], [100, 400])
    assert p is not None and p is not ..., 'Hàm `xac_suat_chon` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(p, [0.2, 0.8]), 'Hàm cho [0,2; 0,8]: nguồn dài lại được chọn nhiều hơn. Phải chia mục tiêu cho độ dài, không nhân.'
    assert gan(sum(p), 1), f'Các xác suất đang cộng lại bằng {so(sum(p))}. Hãy chuẩn hóa cho tổng bằng 1.'
    assert gan(p, [0.8, 0.2]), f'Muốn hai nguồn dài 100 và 400 góp đều nhau thì phải chọn A với 0,8, B với 0,2. Hàm đang cho {p}.'

def check_khu_hoi():
    "Đi rồi về phải khớp"
    muc_tieu, do_dai = [0.5, 0.3, 0.2], [50, 800, 200]
    p = xac_suat_chon(muc_tieu, do_dai)
    t = ty_le_token(p, do_dai)
    assert gan(t, muc_tieu), f'Dùng xác suất vừa tìm để trộn, tỉ lệ token phải đúng bằng [0,5; 0,3; 0,2]. Hàm đang cho {t}.'
#% note
# Ba nguồn dài 100, 400, 1000 cần xác suất chọn khoảng $0{,}74$, $0{,}19$ và $0{,}07$: nguồn ngắn nhất được chọn thường gấp mười lần nguồn dài nhất. Đây vẫn là số trên giấy; sau khi đóng gói và che loss, hãy đếm lại tại nơi tính loss.
#% wrong | chưa nhân với xác suất chọn
def ty_le_token(p, n):
    return [x / sum(n) for x in n]
def xac_suat_chon(t, n):
    tho = [a / b for a, b in zip(t, n)]
    return [x / sum(tho) for x in tho]
#% wrong | chia mục tiêu cho độ dài
def ty_le_token(p, n):
    g = [a * b for a, b in zip(p, n)]
    return [x / sum(g) for x in g]
def xac_suat_chon(t, n):
    tho = [a * b for a, b in zip(t, n)]
    return [x / sum(tho) for x in tho]
#% wrong | chuẩn hóa
def ty_le_token(p, n):
    g = [a * b for a, b in zip(p, n)]
    return [x / sum(g) for x in g]
def xac_suat_chon(t, n):
    return [a / b for a, b in zip(t, n)]

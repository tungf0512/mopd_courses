#: R12.4 | 15 phút | Nghe thêm một lần có đáng không?
#
# Robot phải chọn đi trái hay đi phải. Đi đúng phía được $+1$, đi nhầm bị $-2$. Niềm tin vào trái là `b`. Trước khi đi, nó có thể đứng lại nghe cảm biến thêm một lần: cảm biến báo đúng phía với xác suất $0{,}8$.
#
# Viết hai hàm:
#
# - `diem_tot_nhat(b)`: điểm kỳ vọng của hành động tốt hơn trong hai hành động, nếu đi ngay.
# - `gia_tri_thong_tin(b)`: điểm kỳ vọng nếu nghe một lần rồi mới chọn, trừ đi điểm nếu đi ngay. Chưa tính chi phí nghe.
#
# Để tính vế đầu, xét hai kết quả "trái" và "phải". Với mỗi kết quả, tính xác suất nghe được nó, niềm tin mới sau khi chuẩn hóa, rồi điểm tốt nhất với niềm tin mới.
#% starter
def diem_tot_nhat(b):
    # 1. Điểm kỳ vọng khi đi trái và khi đi phải, rồi lấy cái lớn hơn.
    ...

def gia_tri_thong_tin(b, dung=0.8):
    # 2. Xác suất nghe "trái" và niềm tin mới vào trái sau khi nghe "trái".
    # 3. Tương tự cho kết quả "phải".
    # 4. Điểm kỳ vọng sau khi nghe, có trọng số, trừ đi điểm nếu đi ngay.
    ...

print(diem_tot_nhat(44 / 53))
print(gia_tri_thong_tin(44 / 53))
print(gia_tri_thong_tin(0.5))
#% solution
def diem_tot_nhat(b):
    di_trai = b * 1 + (1 - b) * (-2)
    di_phai = (1 - b) * 1 + b * (-2)
    return max(di_trai, di_phai)

def gia_tri_thong_tin(b, dung=0.8):
    p_trai = b * dung + (1 - b) * (1 - dung)
    b_sau_trai = b * dung / p_trai
    p_phai = 1 - p_trai
    b_sau_phai = b * (1 - dung) / p_phai
    sau_khi_nghe = p_trai * diem_tot_nhat(b_sau_trai) + p_phai * diem_tot_nhat(b_sau_phai)
    return sau_khi_nghe - diem_tot_nhat(b)

print(diem_tot_nhat(44 / 53))
print(gia_tri_thong_tin(44 / 53))
print(gia_tri_thong_tin(0.5))
#% checks
def check_di_ngay():
    "Điểm nếu đi ngay"
    x = diem_tot_nhat(0.9)
    assert x is not None and x is not ..., 'Hàm `diem_tot_nhat` chưa trả về số nào. Hãy điền bước 1.'
    assert gan(x, 0.7), f'Tin 90% là trái thì đi trái được 0,9 − 2 × 0,1 = 0,7. Hàm đang cho {so(x)}.'
    y = diem_tot_nhat(0.2)
    assert not gan(y, -1.4), 'Với niềm tin 0,2 hàm cho −1,4, tức là vẫn đi trái. Hãy xét cả đi phải rồi lấy hành động tốt hơn.'
    assert gan(y, 0.4), f'Tin 80% là phải thì đi phải được 0,8 − 2 × 0,2 = 0,4. Hàm đang cho {so(y)}.'

def check_khong_doi_y():
    "Lần nghe không đổi được quyết định"
    v = gia_tri_thong_tin(0.9)
    assert v is not None and v is not ..., 'Hàm `gia_tri_thong_tin` chưa trả về số nào. Hãy điền các bước 2 đến 4.'
    assert not gan(v, 0.7, 1e-6), 'Hàm đang trả về 0,7, đúng bằng điểm sau khi nghe. Bạn chưa trừ điểm nếu đi ngay.'
    assert not gan(v, -0.462, 1e-3), 'Lần nghe đang bị tính là âm 0,462 điểm. Niềm tin mới chưa được chuẩn hóa: hãy chia cho xác suất nghe được kết quả đó.'
    assert not gan(v, -0.2021, 1e-3), 'Bạn cho hai kết quả "trái" và "phải" mỗi bên một nửa. Hãy lấy trọng số bằng xác suất nghe được từng kết quả.'
    assert gan(v, 0, 1e-9), f'Với niềm tin 0,9, nghe được gì robot cũng đi trái, nên lần nghe đáng 0 điểm. Hàm đang cho {so(v)}.'

def check_co_ich():
    "Lần nghe đổi được quyết định"
    v = gia_tri_thong_tin(0.6)
    assert not gan(v, 0.5766, 1e-3), 'Bạn cho hai kết quả "trái" và "phải" mỗi bên một nửa. Hãy lấy trọng số bằng xác suất nghe được từng kết quả.'
    assert not gan(v, 0.4, 1e-6), 'Hàm đang trả về điểm sau khi nghe, chưa trừ điểm nếu đi ngay.'
    assert gan(v, 0.6, 1e-6), f'Với niềm tin 0,6, lần nghe đáng 0,6 điểm. Hàm đang cho {so(v)}.'
#% note
# Ở niềm tin 0,6, nghe thêm đáng 0,6 điểm, lớn hơn nhiều so với chi phí 0,1. Ở niềm tin 0,83 nó đáng 0 điểm: giá trị của thông tin đến từ những lần nó làm ta đổi ý.
#% wrong | mỗi bên một nửa
def diem_tot_nhat(b):
    return max(b - 2 * (1 - b), (1 - b) - 2 * b)
def gia_tri_thong_tin(b, dung=0.8):
    p_trai = b * dung + (1 - b) * (1 - dung)
    b1 = b * dung / p_trai
    b2 = b * (1 - dung) / (1 - p_trai)
    return 0.5 * diem_tot_nhat(b1) + 0.5 * diem_tot_nhat(b2) - diem_tot_nhat(b)
#% wrong | vẫn đi trái
def diem_tot_nhat(b):
    return b - 2 * (1 - b)
def gia_tri_thong_tin(b, dung=0.8):
    return 0.0
#% wrong | chuẩn hóa
def diem_tot_nhat(b):
    return max(b - 2 * (1 - b), (1 - b) - 2 * b)
def gia_tri_thong_tin(b, dung=0.8):
    p_trai = b * dung + (1 - b) * (1 - dung)
    return p_trai * diem_tot_nhat(b * dung) + (1 - p_trai) * diem_tot_nhat(b * (1 - dung)) - diem_tot_nhat(b)
#% wrong | chưa trừ điểm
def diem_tot_nhat(b):
    return max(b - 2 * (1 - b), (1 - b) - 2 * b)
def gia_tri_thong_tin(b, dung=0.8):
    p_trai = b * dung + (1 - b) * (1 - dung)
    return p_trai * diem_tot_nhat(b * dung / p_trai) + (1 - p_trai) * diem_tot_nhat(b * (1 - dung) / (1 - p_trai))

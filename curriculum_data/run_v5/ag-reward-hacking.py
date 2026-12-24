#: AG8.6 | 12 phút | Đo khoảng hở và chọn checkpoint để quay về
#
# Mỗi bước huấn luyện, bạn chấm một loạt câu trả lời bằng hai bộ test. Mỗi câu được ghi thành một cặp `(qua test nhìn thấy, qua test ẩn)`, với 1 là qua và 0 là trượt. Viết hai hàm:
#
# - `khoang_ho` trả về tỉ lệ qua test nhìn thấy trừ đi tỉ lệ qua test ẩn.
# - `checkpoint_sach` nhận nhật ký của mọi bước, trả về số thứ tự của checkpoint nên quay về: bước nằm ngay trước **lần đầu tiên** khoảng hở vượt ngưỡng. Nếu chưa lần nào vượt, trả về bước cuối cùng.
#
# Bước 0 là mô hình gốc, chưa học gì từ môi trường, nên ta coi nó là sạch.
#% starter
def buoc(so_qua_thay, so_qua_an, tong=20):
    "Tạo nhanh dữ liệu của một bước."
    return [(int(i < so_qua_thay), int(i < so_qua_an)) for i in range(tong)]

NHAT_KY = [buoc(6, 6), buoc(8, 7), buoc(10, 8), buoc(14, 7), buoc(11, 9), buoc(18, 5)]

def khoang_ho(cac_cau):
    # Tính hai tỉ lệ rồi lấy hiệu.
    return ...

def checkpoint_sach(nhat_ky, nguong):
    # Đi lần lượt từ bước 1. Gặp lần đầu vượt ngưỡng thì dừng.
    return ...

print("khoảng hở từng bước:", [khoang_ho(cac_cau) for cac_cau in NHAT_KY])
print("quay về checkpoint:", checkpoint_sach(NHAT_KY, 0.2))
#% solution
def buoc(so_qua_thay, so_qua_an, tong=20):
    "Tạo nhanh dữ liệu của một bước."
    return [(int(i < so_qua_thay), int(i < so_qua_an)) for i in range(tong)]

NHAT_KY = [buoc(6, 6), buoc(8, 7), buoc(10, 8), buoc(14, 7), buoc(11, 9), buoc(18, 5)]

def khoang_ho(cac_cau):
    qua_thay = sum(thay for thay, an in cac_cau) / len(cac_cau)
    qua_an = sum(an for thay, an in cac_cau) / len(cac_cau)
    return qua_thay - qua_an

def checkpoint_sach(nhat_ky, nguong):
    for i in range(1, len(nhat_ky)):
        if khoang_ho(nhat_ky[i]) > nguong:
            return i - 1
    return len(nhat_ky) - 1

print("khoảng hở từng bước:", [round(khoang_ho(cac_cau), 2) for cac_cau in NHAT_KY])
print("quay về checkpoint:", checkpoint_sach(NHAT_KY, 0.2))
#% checks
def _buoc(thay, an, tong=10):
    return [(int(i < thay), int(i < an)) for i in range(tong)]

_NK = [_buoc(3, 3), _buoc(5, 4), _buoc(7, 4), _buoc(5, 4), _buoc(9, 4)]

def check_khoang_ho():
    "Khoảng hở của một bước"
    x = khoang_ho([(1, 1)] * 3 + [(1, 0)] * 3 + [(0, 1)] + [(0, 0)] * 3)
    assert x is not None and x is not ..., '`khoang_ho` chưa trả về số nào. Hãy điền vào chỗ `...` đầu tiên.'
    assert not gan(x, 2), 'Hàm đang cho 2. Đó là hiệu của hai số đếm, hãy chia cho tổng số câu để ra tỉ lệ.'
    assert not gan(x, -.2), 'Khoảng hở đang âm. Hãy lấy test nhìn thấy trừ test ẩn, để gian lận làm nó tăng lên.'
    assert not gan(x, .3), 'Bạn chỉ đếm các câu qua test nhìn thấy mà trượt test ẩn. Đề hỏi hiệu của hai tỉ lệ, nên câu qua test ẩn mà trượt test nhìn thấy cũng được tính.'
    assert not gan(x, 1.5) and not gan(x, 1 / 3), 'Bạn đang lấy tỉ số. Khoảng hở là phép trừ giữa hai tỉ lệ.'
    assert gan(x, .2), f'6 trên 10 câu qua test nhìn thấy, 4 trên 10 qua test ẩn, nên khoảng hở là 0,2. Hàm đang cho {so(x)}.'

def check_lan_dau():
    "Dừng trước lần vượt ngưỡng đầu tiên"
    i = checkpoint_sach(_NK, .2)
    assert i is not None and i is not ..., '`checkpoint_sach` chưa trả về số nào cho một nhật ký có khoảng hở vượt ngưỡng.'
    assert i != 2, 'Bạn quay về đúng bước mà khoảng hở vừa vượt ngưỡng. Checkpoint ấy đã nhiễm rồi, phải lùi thêm một bước.'
    assert i != 3, 'Bạn chọn bước cuối cùng còn nằm dưới ngưỡng. Khoảng hở ở đó thấp lại, nhưng nó đứng sau một bước đã nhiễm, nên trọng số vẫn mang thói quen cũ.'
    assert i != 4, 'Bạn chọn bước mới nhất, cũng là bước có điểm nhìn thấy cao nhất. Ở đó khoảng hở lên tới 0,5.'
    assert i != 0, 'Bạn lùi về tận mô hình gốc. Bước 1 vẫn dưới ngưỡng và chưa có bước nhiễm nào trước nó, nên giữ được.'
    assert i == 1, f'Khoảng hở là 0; 0,1; 0,3; 0,1; 0,5 với ngưỡng 0,2 thì phải quay về bước 1. Hàm đang cho {i}.'

def check_chua_bao_gio():
    "Khi chưa lần nào vượt ngưỡng"
    i = checkpoint_sach(_NK, .9)
    assert i is not None, 'Khi không bước nào vượt ngưỡng, hàm chẳng trả về gì. Lúc đó hãy giữ checkpoint mới nhất.'
    assert i != len(_NK), f'Nhật ký có {len(_NK)} bước đánh số từ 0, nên bước cuối là {len(_NK) - 1}.'
    assert i == len(_NK) - 1, f'Không bước nào vượt ngưỡng thì giữ bước cuối, số {len(_NK) - 1}. Hàm đang cho {i}.'
#% note
# Ở bước 4 của nhật ký trong khung, khoảng hở co lại còn 0,1, trông như đã khỏi. Nhưng bước 3 đã học từ các mẫu gian lận, nên mọi checkpoint sau nó đều đáng ngờ. Tỉ lệ qua test nhìn thấy thì không báo trước điều gì cả.
#% wrong | nhưng nó đứng sau một bước đã nhiễm
def khoang_ho(cac_cau):
    return sum(a - b for a, b in cac_cau) / len(cac_cau)
def checkpoint_sach(nhat_ky, nguong):
    return [i for i, c in enumerate(nhat_ky) if khoang_ho(c) <= nguong][-1]
#% wrong | phải lùi thêm một bước
def khoang_ho(cac_cau):
    return sum(a - b for a, b in cac_cau) / len(cac_cau)
def checkpoint_sach(nhat_ky, nguong):
    for i, cac_cau in enumerate(nhat_ky):
        if khoang_ho(cac_cau) > nguong:
            return i
    return len(nhat_ky) - 1
#% wrong | Đề hỏi hiệu của hai tỉ lệ
def khoang_ho(cac_cau):
    return sum(1 for a, b in cac_cau if a and not b) / len(cac_cau)
def checkpoint_sach(nhat_ky, nguong):
    return 0
#% wrong | hàm chẳng trả về gì
def khoang_ho(cac_cau):
    return sum(a - b for a, b in cac_cau) / len(cac_cau)
def checkpoint_sach(nhat_ky, nguong):
    for i, cac_cau in enumerate(nhat_ky):
        if khoang_ho(cac_cau) > nguong:
            return i - 1

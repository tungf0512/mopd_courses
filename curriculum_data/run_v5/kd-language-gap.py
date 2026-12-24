#: KD9.7 | 10 phút | Chọn lần chạy theo quy tắc viết sẵn
#
# Bạn đã viết quy tắc chọn trước khi huấn luyện: lấy lần có điểm kỹ năng mục tiêu cao nhất, **trong số** những lần mà mọi kỹ năng hàng xóm giảm không quá `nguong` điểm so với mô hình gốc. Hàng xóm tăng điểm thì không sao, chỉ giảm mới tính.
#
# Viết hàm `chon_lan_chay(cac_lan, goc, muc_tieu, nguong)`:
#
# - `cac_lan` là từ điển: tên lần chạy → điểm của từng kỹ năng.
# - `goc` là điểm của mô hình gốc trên cùng các kỹ năng.
# - Trả về **tên** lần chạy được chọn. Nếu không lần nào giữ được hàng xóm, trả về `None`.
#
# Một dự án thật thường có nhiều hàng xóm chứ không chỉ một, nên hàm phải xét mọi kỹ năng khác `muc_tieu`.
#% starter
GOC = {'Lào': 5.5, 'Thái': 46.7}
CAC_LAN = {
    'người dịch': {'Lào': 44.7, 'Thái': 5.3},
    'teacher, chỉ Lào': {'Lào': 41.8, 'Thái': 44.3},
    'teacher, Lào + Thái': {'Lào': 41.9, 'Thái': 47.4},
    'teacher, 4 lần Lào + Thái': {'Lào': 44.3, 'Thái': 47.8},
}

def chon_lan_chay(cac_lan, goc, muc_tieu, nguong):
    # 1. Giữ lại những lần mà mọi kỹ năng khác muc_tieu giảm không quá nguong so với goc.
    # 2. Trong số đó, chọn lần có điểm muc_tieu cao nhất.
    # 3. Không còn lần nào thì trả về None.
    return ...

print(chon_lan_chay(CAC_LAN, GOC, 'Lào', 1))
print(chon_lan_chay(CAC_LAN, GOC, 'Lào', 3))
#% solution
GOC = {'Lào': 5.5, 'Thái': 46.7}
CAC_LAN = {
    'người dịch': {'Lào': 44.7, 'Thái': 5.3},
    'teacher, chỉ Lào': {'Lào': 41.8, 'Thái': 44.3},
    'teacher, Lào + Thái': {'Lào': 41.9, 'Thái': 47.4},
    'teacher, 4 lần Lào + Thái': {'Lào': 44.3, 'Thái': 47.8},
}

def chon_lan_chay(cac_lan, goc, muc_tieu, nguong):
    duoc_nhan = []
    for ten, diem in cac_lan.items():
        giu_duoc = True
        for ky_nang in goc:
            if ky_nang != muc_tieu and goc[ky_nang] - diem[ky_nang] > nguong:
                giu_duoc = False
        if giu_duoc:
            duoc_nhan.append(ten)
    if not duoc_nhan:
        return None
    return max(duoc_nhan, key=lambda ten: cac_lan[ten][muc_tieu])

print(chon_lan_chay(CAC_LAN, GOC, 'Lào', 1))
print(chon_lan_chay(CAC_LAN, GOC, 'Lào', 3))
#% checks
_GOC = {'Postgres': 30, 'MySQL': 50, 'SQLite': 48}
_LAN = {
    'a': {'Postgres': 62, 'MySQL': 41, 'SQLite': 47},
    'b': {'Postgres': 58, 'MySQL': 49.5, 'SQLite': 44},
    'c': {'Postgres': 55, 'MySQL': 49, 'SQLite': 47},
    'd': {'Postgres': 52, 'MySQL': 53, 'SQLite': 48.2},
}

def check_ten():
    "Trả về tên của một lần chạy"
    x = chon_lan_chay(_LAN, _GOC, 'Postgres', 1)
    assert x is not None and x is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert isinstance(x, str), f'Hàm đang trả về {x!r}. Đề hỏi tên lần chạy, không phải điểm hay cả từ điển điểm.'
    assert x in _LAN, f'"{x}" không phải tên lần chạy nào. Tên là khóa của `cac_lan`.'

def check_moi_hang_xom():
    "Loại lần làm hàng xóm tụt điểm"
    x = chon_lan_chay(_LAN, _GOC, 'Postgres', 1)
    assert x != 'a', 'Bạn chọn lần có điểm mục tiêu cao nhất, 62, trong khi MySQL ở lần đó rơi 9 điểm. Hàm chưa loại lần làm hàng xóm tụt.'
    assert x != 'b', 'Bạn chọn lần b. Ở đó MySQL chỉ giảm 0,5 nhưng SQLite giảm 4 điểm. Hàm đang chỉ xét hàng xóm đầu tiên, phải xét mọi hàng xóm.'
    assert x != 'd', 'Lần c giảm đúng 1 điểm ở MySQL và SQLite, bằng ngưỡng, nên vẫn được nhận. Bạn đang dùng phép so nghiêm ngặt ở chỗ "không quá".'
    assert x == 'c', f'Với ngưỡng 1 điểm, chỉ c và d giữ được hàng xóm, và c có điểm Postgres cao hơn. Hàm đang cho {x!r}.'

def check_tang_va_khong_ai():
    "Hàng xóm tăng điểm, và khi không ai đạt"
    x = chon_lan_chay(_LAN, _GOC, 'Postgres', 0.5)
    assert x is not None, 'Với ngưỡng 0,5, lần d vẫn đạt: MySQL tăng 3, SQLite tăng 0,2. Có vẻ bạn đang loại cả lần làm hàng xóm tăng điểm. Chỉ giảm mới tính.'
    assert x == 'd', f'Với ngưỡng 0,5, chỉ lần d giữ được hàng xóm. Hàm đang cho {x!r}.'
    goc = {'Postgres': 30, 'MySQL': 60, 'SQLite': 60}
    y = chon_lan_chay(_LAN, goc, 'Postgres', 1)
    assert y is None, f'Khi lần nào cũng làm hàng xóm giảm quá ngưỡng, hàm phải trả về None. Hàm đang cho {y!r}.'
#% note
# Với ngưỡng 1 điểm, bảng của Together AI cho ra lần chạy thứ tư. Nới lên 3 điểm thì lần hai được nhận thêm, nhưng lần bốn vẫn thắng. Quy tắc viết sẵn bảo vệ bạn khỏi chính sự thiên vị của mình lúc nhìn số.
#% wrong | Hàm chưa loại lần làm hàng xóm tụt
def chon_lan_chay(cac_lan, goc, muc_tieu, nguong):
    return max(cac_lan, key=lambda ten: cac_lan[ten][muc_tieu])
#% wrong | chỉ xét hàng xóm đầu tiên
def chon_lan_chay(cac_lan, goc, muc_tieu, nguong):
    hang_xom = [k for k in goc if k != muc_tieu][0]
    duoc = [t for t, d in cac_lan.items() if goc[hang_xom] - d[hang_xom] <= nguong]
    return max(duoc, key=lambda t: cac_lan[t][muc_tieu]) if duoc else None
#% wrong | phép so nghiêm ngặt
def chon_lan_chay(cac_lan, goc, muc_tieu, nguong):
    duoc = [t for t, d in cac_lan.items() if all(goc[k] - d[k] < nguong for k in goc if k != muc_tieu)]
    return max(duoc, key=lambda t: cac_lan[t][muc_tieu]) if duoc else None
#% wrong | loại cả lần làm hàng xóm tăng điểm
def chon_lan_chay(cac_lan, goc, muc_tieu, nguong):
    duoc = [t for t, d in cac_lan.items() if all(abs(goc[k] - d[k]) <= nguong for k in goc if k != muc_tieu)]
    return max(duoc, key=lambda t: cac_lan[t][muc_tieu]) if duoc else None

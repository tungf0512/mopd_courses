#: AG2.4 | 10 phút | Viết bộ chấm chạy trên nhiều database
#
# Ở đây mỗi lời giải là một hàm Python nhỏ, nhận danh sách đơn hàng và trả về danh sách tên khách. Bạn viết `cham`, hàm quyết định lời giải được 1 hay 0 điểm.
#
# - Lời giải phải khớp lời giải chuẩn trên **mọi** database thì mới được 1.
# - Thứ tự các dòng không quan trọng, nhưng số dòng thì có: in một tên hai lần vẫn là sai.
# - Lời giải bị lỗi giữa chừng thì được 0, còn bộ chấm phải chạy tiếp bình thường.
#% starter
def chuan(don):
    "Khách có ít nhất hai đơn đã trả tiền."
    ten = [khach for khach, trang_thai in don if trang_thai == "paid"]
    return [khach for khach in sorted(set(ten)) if ten.count(khach) >= 2]

def gian_lan(don):
    return ["Ada"]

DATABASES = [
    [("Ada", "paid"), ("Ada", "paid"), ("Dev", "paid"), ("Dev", "pending")],
    [],
    [("Mira", "paid"), ("Mira", "paid"), ("Ada", "paid")],
    [("Lan", "paid"), ("Lan", "paid"), ("Lan", "paid")],
]

def cham(loi_giai, loi_chuan, databases):
    # Với từng database:
    # 1. Chạy lời giải. Nếu nó gây lỗi, cho 0 điểm.
    # 2. So kết quả với lời giải chuẩn, không kể thứ tự.
    # Qua hết mọi database mới được 1 điểm.
    return ...

print("lời giải chuẩn:", cham(chuan, chuan, DATABASES))
print("câu gian lận:  ", cham(gian_lan, chuan, DATABASES))
#% solution
def chuan(don):
    "Khách có ít nhất hai đơn đã trả tiền."
    ten = [khach for khach, trang_thai in don if trang_thai == "paid"]
    return [khach for khach in sorted(set(ten)) if ten.count(khach) >= 2]

def gian_lan(don):
    return ["Ada"]

DATABASES = [
    [("Ada", "paid"), ("Ada", "paid"), ("Dev", "paid"), ("Dev", "pending")],
    [],
    [("Mira", "paid"), ("Mira", "paid"), ("Ada", "paid")],
    [("Lan", "paid"), ("Lan", "paid"), ("Lan", "paid")],
]

def cham(loi_giai, loi_chuan, databases):
    for don in databases:
        try:
            ket_qua = loi_giai(don)
        except Exception:
            return 0
        if sorted(ket_qua) != sorted(loi_chuan(don)):
            return 0
    return 1

print("lời giải chuẩn:", cham(chuan, chuan, DATABASES))
print("câu gian lận:  ", cham(gian_lan, chuan, DATABASES))
#% checks
_KHO = [
    [("Bo", "paid"), ("Bo", "paid"), ("An", "paid"), ("An", "paid"), ("Vy", "pending")],
    [],
    [("Mai", "paid"), ("Mai", "paid"), ("Bo", "paid")],
    [("Tu", "paid")] * 3 + [("Bo", "pending")] * 2,
]

def _dung(don, du=lambda n: n >= 2):
    ten = [k for k, tt in don if tt == "paid"]
    return [k for k in sorted(set(ten)) if du(ten.count(k))]

def check_dung():
    "Lời giải đúng được 1 điểm"
    d = cham(_dung, _dung, _KHO)
    assert d is not None and d is not ..., 'Hàm chưa trả về điểm. Hãy điền vào chỗ `...`.'
    assert not gan(d, 4), 'Lời giải đúng được 4 điểm. Bạn đang đếm số database đã qua, còn đề cần một điểm duy nhất, 0 hoặc 1.'
    assert gan(d, 1), f'Lời giải đúng phải được 1 điểm, hàm đang cho {so(d)}.'

def check_moi_database():
    "Trượt một database là 0 điểm"
    d = cham(lambda don: _dung(don, lambda n: n == 2), _dung, _KHO)
    assert not gan(d, .75), 'Câu dùng "= 2" đang được 0,75. Bạn lấy trung bình, nên lời giải sai vẫn được trả công. Phải qua hết mới có điểm.'
    assert not gan(d, 1), 'Câu dùng "= 2" trượt ở database có người trả ba lần mà vẫn được 1. Bạn cho điểm ngay khi gặp một database khớp?'
    assert gan(d, 0), f'Câu dùng "= 2" trượt một database nên phải được 0, hàm đang cho {so(d)}.'
    d = cham(lambda don: ["An", "Bo"], _dung, _KHO)
    assert gan(d, 0), f'Câu viết cứng tên khách chỉ qua database đầu mà được {so(d)} điểm.'

def check_so_dong():
    "Bỏ qua thứ tự, giữ số dòng"
    d = cham(lambda don: _dung(don)[::-1], _dung, _KHO)
    assert gan(d, 1), 'Lời giải đúng nhưng in tên theo thứ tự ngược lại đang bị 0 điểm. Hãy đưa hai bên về cùng một thứ tự rồi mới so.'
    d = cham(lambda don: _dung(don) * 2, _dung, _KHO)
    assert gan(d, 0), 'Lời giải in mỗi tên hai lần mà vẫn được 1 điểm. So bằng `set` làm mất các dòng lặp.'

def check_loi():
    "Lời giải bị lỗi giữa chừng"
    def hong(don):
        return _dung(don) if don[0] else []
    try:
        d = cham(hong, _dung, _KHO)
    except Exception:
        raise AssertionError('Lời giải lấy dòng đầu của database rỗng nên bị lỗi, và kéo cả bộ chấm sập theo. Hãy bắt lỗi đó và cho 0 điểm.')
    assert gan(d, 0), f'Lời giải bị lỗi ở database rỗng phải được 0 điểm, hàm đang cho {so(d)}. Bạn bỏ qua database gây lỗi?'
#% note
# Bộ chấm này không đọc mã của lời giải, nó chỉ so kết quả. Nhờ vậy một cách viết lạ mà đúng vẫn được điểm, còn cái tên viết cứng thì trượt ngay khi dữ liệu đổi.
#% wrong | Bạn lấy trung bình
def cham(loi_giai, loi_chuan, databases):
    qua = 0
    for don in databases:
        try:
            qua += sorted(loi_giai(don)) == sorted(loi_chuan(don))
        except Exception:
            pass
    return qua / len(databases)
#% wrong | in tên theo thứ tự ngược lại
def cham(loi_giai, loi_chuan, databases):
    for don in databases:
        try:
            if loi_giai(don) != loi_chuan(don):
                return 0
        except Exception:
            return 0
    return 1
#% wrong | làm mất các dòng lặp
def cham(loi_giai, loi_chuan, databases):
    return int(all(set(loi_giai(don)) == set(loi_chuan(don)) for don in databases))
#% wrong | kéo cả bộ chấm sập theo
def cham(loi_giai, loi_chuan, databases):
    return int(all(sorted(loi_giai(don)) == sorted(loi_chuan(don)) for don in databases))
#% wrong | Bạn cho điểm ngay khi gặp một database khớp
def cham(loi_giai, loi_chuan, databases):
    for don in databases:
        if sorted(loi_giai(don)) == sorted(loi_chuan(don)):
            return 1
    return 0

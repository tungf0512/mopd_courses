#: KD10.3 | 10 phút | Cân lại hai teacher bằng trọng số
#
# Bạn đã biết chia đề đều vẫn có thể lệch token. Lần này hãy giữ nguyên batch và sửa bằng cách thứ ba trong bài: đặt trọng số riêng cho mỗi teacher.
#
# Một batch là danh sách các cặp (tên teacher, số token của câu trả lời). Hãy viết hai hàm:
#
# - `token_frac(batch)`: phần token mà mỗi teacher nắm.
# - `trong_so(batch)`: trọng số $w_d$ cho mỗi token của teacher $d$, sao cho sau khi nhân, mọi teacher góp bằng nhau, còn tổng trọng số của cả batch vẫn bằng tổng số token.
#% starter
def dem_token(batch):
    "Tổng số token của từng teacher (đã viết sẵn)."
    dem = {}
    for teacher, so_token in batch:
        dem[teacher] = dem.get(teacher, 0) + so_token
    return dem

def token_frac(batch):
    dem = dem_token(batch)
    # Trả về từ điển: tên teacher -> phần token của teacher đó trong cả batch.
    return ...

def trong_so(batch):
    dem = dem_token(batch)
    # 1. Tính xem mỗi teacher đáng lẽ được bao nhiêu token nếu chia đều.
    # 2. Trọng số là số cần nhân vào để từ số token đang có ra số ấy.
    return ...

batch = [('tài liệu', 60), ('công cụ', 15), ('tài liệu', 60), ('công cụ', 15)]
print(token_frac(batch))
print(trong_so(batch))
#% solution
def dem_token(batch):
    "Tổng số token của từng teacher (đã viết sẵn)."
    dem = {}
    for teacher, so_token in batch:
        dem[teacher] = dem.get(teacher, 0) + so_token
    return dem

def token_frac(batch):
    dem = dem_token(batch)
    tong = sum(dem.values())
    return {teacher: n / tong for teacher, n in dem.items()}

def trong_so(batch):
    dem = dem_token(batch)
    phan_deu = sum(dem.values()) / len(dem)
    return {teacher: phan_deu / n for teacher, n in dem.items()}

batch = [('tài liệu', 60), ('công cụ', 15), ('tài liệu', 60), ('công cụ', 15)]
print(token_frac(batch))
print(trong_so(batch))
#% checks
BATCH = [('A', 100), ('B', 20), ('A', 80), ('B', 30), ('C', 70)]  # A 180, B 50, C 70, tổng 300

def check_token_frac():
    "Phần token của từng teacher"
    f = token_frac(BATCH)
    assert f is not None and f is not ..., 'Hàm token_frac chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert isinstance(f, dict) and set(f) == {'A', 'B', 'C'}, 'token_frac phải trả về từ điển có đủ ba teacher A, B, C.'
    assert not gan(f['A'], .4), 'Teacher A đang được 0,4, tức 2 trên 5 câu. Bạn đang đếm câu, đề hỏi phần token.'
    assert not gan(f['A'], 180), 'Teacher A đang là 180. Đó là số token, còn phải chia cho tổng token của cả batch.'
    assert gan(f['A'], .6) and gan(f['B'], 50 / 300), f"A có 180 trên 300 token nên phần của nó là 0,6. Hàm đang cho {so(f['A'])}."

def check_can_bang():
    "Nhân trọng số xong, các teacher góp bằng nhau"
    w = trong_so(BATCH)
    assert w is not None and w is not ..., 'Hàm trong_so chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert isinstance(w, dict) and set(w) == {'A', 'B', 'C'}, 'trong_so phải trả về từ điển có đủ ba teacher A, B, C.'
    a, b, c = w['A'] * 180, w['B'] * 50, w['C'] * 70
    assert not w['A'] > w['B'], 'Teacher A nhiều token nhất mà lại được trọng số lớn hơn B, nên lệch càng thêm lệch. Trọng số phải đi ngược với số token.'
    assert not gan(w['A'] * 90, w['C'] * 70), 'Bạn đang chia cho độ dài trung bình của một câu. A có 2 câu, C chỉ có 1 câu, nên phải tính theo tổng token của mỗi teacher.'
    assert gan(a, b, 1e-6) and gan(b, c, 1e-6), f'Sau khi nhân, A góp {so(a)}, B góp {so(b)}, C góp {so(c)}. Ba số này phải bằng nhau.'

def check_tong():
    "Tổng trọng số vẫn bằng tổng số token"
    w = trong_so(BATCH)
    tong = w['A'] * 180 + w['B'] * 50 + w['C'] * 70
    assert not gan(tong, 900), 'Ba teacher đã cân, nhưng tổng trọng số gấp 3 lần số token. Bạn quên chia cho số teacher.'
    assert not gan(tong, 3), 'Ba teacher đã cân, nhưng tổng trọng số chỉ còn 3. Loss sẽ nhỏ đi 100 lần, giống như bạn lén giảm learning rate.'
    assert gan(tong, 300, 1e-6), f'Ba teacher đã cân, nhưng tổng trọng số là {so(tong)}, đáng lẽ bằng 300 như số token.'
#% note
# Trong ví dụ, mỗi token của teacher công cụ nặng gấp 4 lần token của teacher tài liệu. Hai bên góp bằng nhau, đổi lại một token công cụ mà teacher chấm nhầm cũng kéo sai mạnh gấp 4. Đó là cái giá của cách sửa này.
#% wrong | Trọng số phải đi ngược
def dem_token(batch):
    dem = {}
    for teacher, so_token in batch:
        dem[teacher] = dem.get(teacher, 0) + so_token
    return dem
def token_frac(batch):
    dem = dem_token(batch)
    return {t: n / sum(dem.values()) for t, n in dem.items()}
def trong_so(batch):
    return token_frac(batch)
#% wrong | đang đếm câu
def token_frac(batch):
    dem = {}
    for teacher, so_token in batch:
        dem[teacher] = dem.get(teacher, 0) + 1
    return {t: n / len(batch) for t, n in dem.items()}
def trong_so(batch):
    return ...
#% wrong | quên chia cho số teacher
def token_frac(batch):
    dem = {}
    for teacher, so_token in batch:
        dem[teacher] = dem.get(teacher, 0) + so_token
    return {t: n / sum(dem.values()) for t, n in dem.items()}
def trong_so(batch):
    return {t: 1 / f for t, f in token_frac(batch).items()}
#% wrong | độ dài trung bình của một câu
def token_frac(batch):
    dem = {}
    for teacher, so_token in batch:
        dem[teacher] = dem.get(teacher, 0) + so_token
    return {t: n / sum(dem.values()) for t, n in dem.items()}
def trong_so(batch):
    dai = {}
    for teacher, so_token in batch:
        dai.setdefault(teacher, []).append(so_token)
    return {t: 60 / (sum(d) / len(d)) for t, d in dai.items()}

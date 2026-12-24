#: AG3.6 | 12 phút | Ghép quỹ đạo kèm mặt nạ, rồi tính loss
#
# Một quỹ đạo tới tay bạn dưới dạng các đoạn, mỗi đoạn ghi rõ ai viết và gồm những token ID nào. Viết hai hàm:
#
# - `ghep` nối mọi đoạn thành một dãy ID và tạo mặt nạ dài đúng bằng dãy ấy: 1 cho token do mô hình viết, 0 cho mọi token khác.
# - `tinh_loss` nhận log-prob của từng token cùng mặt nạ, trả về $-\log p$ trung bình trên các token được học.
#
# Trong khung, ID `2` là token kết thúc lượt. Nó xuất hiện hai lần: một lần do mô hình sinh, một lần do môi trường chèn vào khi hết ngân sách.
#% starter
QUY_DAO = [
    ("đề bài", [11, 12]),
    ("mô hình", [21, 22, 2]),
    ("công cụ", [31, 32, 33, 34]),
    ("mô hình", [23]),
    ("môi trường", [2]),
]

def ghep(cac_doan):
    ids, mat_na = [], []
    for nguoi_viet, tokens in cac_doan:
        # Nối token của đoạn này vào ids.
        # Nối vào mat_na các số 1 hoặc 0, tùy người viết.
        ...
    return ids, mat_na

def tinh_loss(logp, mat_na):
    # Cộng -logp ở các token có mặt nạ bằng 1, rồi chia.
    # Nghĩ kỹ xem nên chia cho số nào.
    return ...

ids, mat_na = ghep(QUY_DAO)
print(ids)
print(mat_na)
print(tinh_loss([-1, -1, -0.2, -0.4, -0.6, -3, -3, -3, -3, -0.8, -2], mat_na))
#% solution
QUY_DAO = [
    ("đề bài", [11, 12]),
    ("mô hình", [21, 22, 2]),
    ("công cụ", [31, 32, 33, 34]),
    ("mô hình", [23]),
    ("môi trường", [2]),
]

def ghep(cac_doan):
    ids, mat_na = [], []
    for nguoi_viet, tokens in cac_doan:
        ids += tokens
        hoc = 1 if nguoi_viet == "mô hình" else 0
        mat_na += [hoc] * len(tokens)
    return ids, mat_na

def tinh_loss(logp, mat_na):
    tong = sum(-lp * m for lp, m in zip(logp, mat_na))
    return tong / sum(mat_na)

ids, mat_na = ghep(QUY_DAO)
print(ids)
print(mat_na)
print(tinh_loss([-1, -1, -0.2, -0.4, -0.6, -3, -3, -3, -3, -0.8, -2], mat_na))
#% checks
_DOAN = [("đề bài", [5, 6, 7]), ("mô hình", [8, 2]), ("công cụ", [9, 2, 9, 9, 9]), ("mô hình", [4, 3]), ("môi trường", [2])]
_IDS = [5, 6, 7, 8, 2, 9, 2, 9, 9, 9, 4, 3, 2]
_MN = [0, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0]

def _ghep():
    ra = ghep([(ai, list(t)) for ai, t in _DOAN])
    assert isinstance(ra, (tuple, list)) and len(ra) == 2, '`ghep` phải trả về hai danh sách: ids và mat_na.'
    return list(ra[0]), [int(m) for m in ra[1]]

def check_ids():
    "Giữ đủ token cho forward"
    ids, _ = _ghep()
    assert ids, 'Dãy `ids` đang rỗng. Hãy điền vào chỗ `...` trong vòng lặp.'
    assert not any(isinstance(x, (list, tuple)) for x in ids), 'Trong `ids` đang có các danh sách con. Hãy nối từng token vào, để `ids` là một dãy số phẳng.'
    assert ids != [8, 2, 4, 3], 'Bạn chỉ giữ token của mô hình. Che không phải là xóa: lượt sau vẫn cần đọc kết quả công cụ trong forward.'
    assert ids == _IDS, f'Quỹ đạo có {len(_IDS)} token nhưng `ids` có {len(ids)}, hoặc thứ tự đã bị đổi. Hãy nối lần lượt từng đoạn.'

def check_mat_na():
    "Mặt nạ hỏi ai viết"
    _, mn = _ghep()
    assert len(mn) == len(_IDS), f'Mặt nạ dài {len(mn)} trong khi có {len(_IDS)} token. Mỗi token cần một số riêng, không phải mỗi đoạn một số.'
    assert mn != [1 - m for m in _MN], 'Mặt nạ đang bị ngược: 1 là token được học, tức token do mô hình viết.'
    assert mn[4], 'Token kết thúc lượt do mô hình sinh đang bị che. Dừng lúc nào là quyết định của mô hình, nên token ấy phải được học.'
    assert not mn[-1], 'Token kết thúc lượt cuối cùng do môi trường chèn vào mà vẫn được học. Nó trùng ID, nhưng mô hình không viết ra nó.'
    assert not any(mn[:3]), 'Token của đề bài đang được học. Đề bài cũng không phải do mô hình viết.'
    assert not any(mn[5:10]), 'Còn token của công cụ lọt qua mặt nạ. Hãy dựa vào người viết đoạn đó, đừng dựa vào ID.'
    assert mn == _MN, 'Có token do mô hình viết đang bị che.'

def check_loss():
    "Chia cho số token được học"
    logp = [-1, -1, -1, -.1, -.3, -4, -4, -4, -4, -4, -.5, -.7, -2]
    x = tinh_loss(logp, list(_MN))
    assert x is not None and x is not ..., '`tinh_loss` chưa trả về số nào. Hãy điền vào chỗ `...`.'
    assert not gan(x, -.4), 'Loss đang là -0,4. Bạn thiếu dấu trừ trước log-prob: xác suất càng thấp thì loss phải càng lớn.'
    assert not gan(x, 1.6), 'Loss đang là 1,6. Đó mới là tổng, còn phải chia để lấy trung bình.'
    assert not gan(x, 1.6 / 13), 'Bạn đã chia cho cả 13 token của quỹ đạo. Khi đó kết quả công cụ càng dài thì bước học càng nhỏ. Mẫu số chỉ đếm token được học.'
    assert not gan(x, 26.6 / 13) and not gan(x, 26.6 / 4), 'Log-prob của công cụ vẫn nằm trong tổng. Hãy nhân với mặt nạ trước khi cộng.'
    assert gan(x, .4), f'Bốn token được học có -log p trung bình là 0,4, hàm đang cho {so(x)}.'
#% note
# Hai token cùng ID `2` mà một được học, một bị che. Mã nhìn vào ID thì không phân biệt nổi, vì thế mặt nạ phải được ghi lại ngay lúc ghép, khi ta còn biết ai viết gì.
#% wrong | Che không phải là xóa
def ghep(cac_doan):
    ids, mat_na = [], []
    for nguoi_viet, tokens in cac_doan:
        if nguoi_viet == "mô hình":
            ids += tokens
            mat_na += [1] * len(tokens)
    return ids, mat_na
def tinh_loss(logp, mat_na):
    return sum(-a * b for a, b in zip(logp, mat_na)) / sum(mat_na)
#% wrong | do môi trường chèn vào mà vẫn được học
def ghep(cac_doan):
    ids, mat_na = [], []
    for nguoi_viet, tokens in cac_doan:
        ids += tokens
        mat_na += [int(nguoi_viet == "mô hình" or t == 2) for t in tokens]
    return ids, mat_na
def tinh_loss(logp, mat_na):
    return sum(-a * b for a, b in zip(logp, mat_na)) / sum(mat_na)
#% wrong | Mẫu số chỉ đếm token được học
def ghep(cac_doan):
    ids, mat_na = [], []
    for nguoi_viet, tokens in cac_doan:
        ids += tokens
        mat_na += [int(nguoi_viet == "mô hình")] * len(tokens)
    return ids, mat_na
def tinh_loss(logp, mat_na):
    return sum(-a * b for a, b in zip(logp, mat_na)) / len(logp)
#% wrong | không phải mỗi đoạn một số
def ghep(cac_doan):
    ids, mat_na = [], []
    for nguoi_viet, tokens in cac_doan:
        ids += tokens
        mat_na.append(int(nguoi_viet == "mô hình"))
    return ids, mat_na
def tinh_loss(logp, mat_na):
    return sum(-a * b for a, b in zip(logp, mat_na)) / sum(mat_na)

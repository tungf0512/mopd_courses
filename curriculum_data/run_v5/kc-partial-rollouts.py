#: KC3.4 | 12 phút | Gộp các đoạn mà không đổi trọng số
#
# Mỗi đoạn là một bộ `(ma_cau, tong_f, so_token)`: câu trả lời mà đoạn thuộc về, tổng đóng góp vào loss của các token hợp lệ trong đoạn, và số token hợp lệ.
#
# Viết hai hàm:
# - `tb_theo_token(doan)`: cộng mọi tử số, cộng mọi mẫu số, rồi chia một lần.
# - `tb_theo_cau(doan)`: gộp các đoạn của cùng một câu thành trung bình theo token của câu ấy, rồi lấy trung bình giữa các câu. Câu bị cắt làm năm đoạn vẫn chỉ là một phiếu.
#
# Có thể gặp đoạn có `so_token = 0`, chẳng hạn đoạn chỉ chứa kết quả công cụ. Nó không thêm gì vào tử lẫn mẫu, và không được làm chương trình chia cho 0.
#% starter
def tb_theo_token(doan):
    # Cộng dồn tử và mẫu của mọi đoạn, chia một lần ở cuối.
    return ...

def tb_theo_cau(doan):
    # 1. Với mỗi ma_cau, cộng dồn tử và mẫu của các đoạn thuộc câu ấy.
    # 2. Trung bình theo token của từng câu = tử của câu / mẫu của câu.
    # 3. Lấy trung bình các con số ấy, mỗi câu một phiếu.
    return ...

doan = [('a', 2, 1), ('a', 0, 3), ('b', 3, 2)]
print('Theo token:', tb_theo_token(doan))
print('Theo câu:', tb_theo_cau(doan))
print('Trung bình các đoạn (cách sai):', sum(t / n for _, t, n in doan) / len(doan))
#% solution
def tb_theo_token(doan):
    tu = sum(t for _, t, n in doan)
    mau = sum(n for _, t, n in doan)
    return tu / mau

def tb_theo_cau(doan):
    tu, mau = {}, {}
    for ma, t, n in doan:
        tu[ma] = tu.get(ma, 0) + t
        mau[ma] = mau.get(ma, 0) + n
    tung_cau = [tu[ma] / mau[ma] for ma in tu]
    return sum(tung_cau) / len(tung_cau)

doan = [('a', 2, 1), ('a', 0, 3), ('b', 3, 2)]
print('Theo token:', tb_theo_token(doan))
print('Theo câu:', tb_theo_cau(doan))
print('Trung bình các đoạn (cách sai):', sum(t / n for _, t, n in doan) / len(doan))
#% checks
def check_theo_token():
    "Trung bình theo token: chia một lần"
    x = tb_theo_token([('p', 2, 1), ('p', 0, 3)])
    assert x is not None and x is not ..., 'Hàm `tb_theo_token` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(x, 1), 'Ra 1, tức bạn đã chia trong từng đoạn rồi lấy trung bình hai đoạn. Hãy cộng tử và mẫu trước, chia một lần.'
    assert gan(x, 0.5), f'Câu [2] + [0, 0, 0] có trung bình theo token là 2/4 = 0,5, hàm đang cho {so(x)}.'
    y = tb_theo_token([('p', 4, 1), ('q', 1, 4), ('q', 3, 3)])
    assert gan(y, 1), f'Ba đoạn có tổng tử 8, tổng mẫu 8, nên phải ra 1. Hàm đang cho {so(y)}.'

def check_theo_cau():
    "Trung bình theo câu: mỗi câu một phiếu"
    x = tb_theo_cau([('a', 2, 1), ('a', 0, 3), ('b', 3, 2)])
    assert x is not None and x is not ..., 'Hàm `tb_theo_cau` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(x, 3.5 / 3), 'Ra khoảng 1,167: đó là trung bình của ba trung bình đoạn. Câu a bị cắt làm hai nên đang có hai phiếu.'
    assert not gan(x, 1.25), 'Ra 1,25: bạn đã gom theo câu, nhưng trong câu a lại lấy trung bình hai đoạn (2 và 0). Câu a phải là 2/4 = 0,5.'
    assert not gan(x, 5 / 6), 'Ra khoảng 0,833: đó là trung bình theo token của cả batch. Đề hỏi mỗi câu một phiếu.'
    assert gan(x, 1), f'Câu a có 2/4 = 0,5, câu b có 3/2 = 1,5, trung bình hai câu là 1. Hàm đang cho {so(x)}.'

def check_doan_rong():
    "Đoạn không có token hợp lệ"
    doan = [('x', 4, 1), ('x', 0, 3), ('y', 0, 0), ('y', 1, 4)]
    try:
        a, b = tb_theo_token(doan), tb_theo_cau(doan)
    except ZeroDivisionError:
        raise AssertionError('Có một đoạn với so_token = 0 làm hàm chia cho 0. Đừng chia trong từng đoạn; chỉ chia khi đã cộng đủ các đoạn của câu.')
    assert gan(a, 5 / 8), f'Tổng tử 5, tổng mẫu 8, nên theo token là 0,625. Hàm đang cho {so(a)}.'
    assert gan(b, (1 + 0.25) / 2), f'Câu x là 4/4 = 1, câu y là 1/4 = 0,25, theo câu là 0,625. Hàm đang cho {so(b)}.'
#% note
# Hai cách gộp đúng có thể ra hai số khác nhau (0,833 và 1 ở ví dụ), vì chúng trả lời hai câu hỏi khác nhau. Cách sai duy nhất là để chỗ cắt đoạn quyết định trọng số: ra 1,167 dù dữ liệu không đổi.
#% wrong | chia trong từng đoạn rồi lấy trung bình
def tb_theo_token(doan):
    return sum(t / n for _, t, n in doan) / len(doan)
def tb_theo_cau(doan):
    return sum(t / n for _, t, n in doan) / len(doan)
#% wrong | đang có hai phiếu
def tb_theo_token(doan):
    return sum(t for _, t, n in doan) / sum(n for _, t, n in doan)
def tb_theo_cau(doan):
    return sum(t / n for _, t, n in doan) / len(doan)
#% wrong | trong câu a lại lấy trung bình hai đoạn
def tb_theo_token(doan):
    return sum(t for _, t, n in doan) / sum(n for _, t, n in doan)
def tb_theo_cau(doan):
    nhom = {}
    for ma, t, n in doan:
        nhom.setdefault(ma, []).append(t / n)
    return sum(sum(v) / len(v) for v in nhom.values()) / len(nhom)
#% wrong | trung bình theo token của cả batch
def tb_theo_token(doan):
    return sum(t for _, t, n in doan) / sum(n for _, t, n in doan)
def tb_theo_cau(doan):
    return tb_theo_token(doan)
#% wrong | so_token = 0 làm hàm chia cho 0
def tb_theo_token(doan):
    return sum(t for _, t, n in doan) / sum(n for _, t, n in doan)
def tb_theo_cau(doan):
    nhom = {}
    for ma, t, n in doan:
        nhom.setdefault(ma, []).append((t, n))
    tung = []
    for v in nhom.values():
        tung.append(sum(t / n * n for t, n in v) / sum(n for t, n in v))
    return sum(tung) / len(tung)

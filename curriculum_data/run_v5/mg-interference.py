#: MG2.2 | 15 phút | Ba bước của TIES
#
# Mỗi task vector là một danh sách số, mọi vector dài bằng nhau.
#
# - Viết `cat(tau, giu)`: giữ `giu` phần tử có **độ lớn** cao nhất, các ô khác về $0$. Vị trí các ô không đổi.
# - Viết `gop_o(cac_so)`: cho các số ở cùng một ô (sau khi cắt), bầu dấu theo tổng rồi lấy trung bình trong phe thắng. Tổng bằng $0$ thì trả về $0$.
#
# Hàm `ties` ghép hai phần lại và đã viết sẵn. Khi đúng, ba vector của bài cho ra $(0{,}80;\,0{,}85;\,0{,}50;\,-0{,}60;\,-0{,}70;\,0{,}40)$.
#% starter
def cat(tau, giu):
    # 1. Tìm vị trí của `giu` phần tử có độ lớn cao nhất.
    # 2. Trả về vector cùng độ dài, ô nào không được giữ thì bằng 0.
    return ...

def gop_o(cac_so):
    tong = sum(cac_so)
    # 1. Tổng bằng 0 thì không phe nào thắng.
    # 2. Gom các số cùng dấu với tổng.
    # 3. Lấy trung bình trong phe ấy. Mẫu số là số thành viên của phe.
    return ...

def ties(cac_tau, giu):
    da_cat = [cat(tau, giu) for tau in cac_tau]
    if da_cat[0] is ...:
        return ...
    return [gop_o(list(cot)) for cot in zip(*da_cat)]

viec = [
    [0.9, -0.6, 0.5, 0.1, 0.1, -0.2],
    [0.7, 0.8, -0.1, -0.6, 0.1, 0.1],
    [-0.1, 0.9, 0.1, 0.2, -0.7, 0.4],
]
print('Trung bình thẳng:', [round(sum(cot) / 3, 2) for cot in zip(*viec)])
print('Việc 1 sau khi cắt:', cat(viec[0], 3))
print('TIES:', ties(viec, 3))
#% solution
def cat(tau, giu):
    thu_tu = sorted(range(len(tau)), key=lambda i: abs(tau[i]), reverse=True)
    duoc_giu = set(thu_tu[:giu])
    return [x if i in duoc_giu else 0.0 for i, x in enumerate(tau)]

def gop_o(cac_so):
    tong = sum(cac_so)
    if tong == 0:
        return 0.0
    phe_thang = [x for x in cac_so if x * tong > 0]
    return sum(phe_thang) / len(phe_thang)

def ties(cac_tau, giu):
    da_cat = [cat(tau, giu) for tau in cac_tau]
    if da_cat[0] is ...:
        return ...
    return [gop_o(list(cot)) for cot in zip(*da_cat)]

viec = [
    [0.9, -0.6, 0.5, 0.1, 0.1, -0.2],
    [0.7, 0.8, -0.1, -0.6, 0.1, 0.1],
    [-0.1, 0.9, 0.1, 0.2, -0.7, 0.4],
]
print('Trung bình thẳng:', [round(sum(cot) / 3, 2) for cot in zip(*viec)])
print('Việc 1 sau khi cắt:', cat(viec[0], 3))
print('TIES:', ties(viec, 3))
#% checks
def check_cat():
    "Cắt phần tử nhỏ"
    t = cat([0.2, -0.9, 0.5, -0.1], 2)
    assert t is not None and t is not ..., '`cat` chưa trả về gì. Hãy điền chỗ `...`.'
    t = list(t)
    assert len(t) == 4, f'Vector sau khi cắt phải còn đủ 4 ô, hàm đang trả về {len(t)} ô. Ô bị cắt thì bằng 0, không biến mất.'
    assert not gan(t, [0.2, 0.0, 0.5, 0.0]), 'Bạn chọn các số lớn nhất nên bỏ mất −0,9. Phải so độ lớn, tức giá trị tuyệt đối.'
    assert not gan(t, [0.0, 0.9, 0.5, 0.0]), 'Đúng ô nhưng mất dấu. So bằng giá trị tuyệt đối, còn số giữ lại phải là số gốc.'
    assert gan(t, [0.0, -0.9, 0.5, 0.0]), 'Giữ 2 phần tử của (0,2; −0,9; 0,5; −0,1) phải ra (0; −0,9; 0,5; 0).'

def check_phe():
    "Trung bình trong phe thắng"
    v = gop_o([-0.5, 0.6, 0.8])
    assert v is not None and v is not ..., '`gop_o` chưa trả về gì. Hãy điền chỗ `...`.'
    assert not gan(v, 0.3), 'Đây là trung bình của cả ba số. Số −0,5 thuộc phe thua nên không được góp.'
    assert not gan(v, 1.4 / 3), 'Phe thắng có hai số nhưng bạn chia cho 3. Mẫu số là số thành viên của phe.'
    assert not gan(v, 1.4), 'Bạn mới cộng phe thắng, còn thiếu phép chia cho số thành viên.'
    assert gan(v, 0.7), f'Ô có (−0,5; 0,6; 0,8) phải ra 0,7, hàm đang cho {so(v, 4)}.'
    assert gan(gop_o([0.0, 0.0, -0.6]), -0.6), 'Ô có (0; 0; −0,6) phải ra −0,6. Số 0 không thuộc phe nào, nên không được tính vào mẫu số.'

def check_bau():
    "Bầu theo tổng, không theo đầu người"
    v = gop_o([0.8, 0.9, -2.0])
    assert not gan(v, 0.85), 'Bạn đếm đầu người: hai số dương thắng một số âm. TIES bầu theo tổng, và 0,8 + 0,9 − 2 là số âm.'
    assert gan(v, -2.0), f'Ô có (0,8; 0,9; −2) phải ra −2, hàm đang cho {so(v, 4)}.'
    assert gan(gop_o([0.0, 0.0]), 0.0), 'Ô mà mọi việc đều đã bị cắt phải ra 0.'

def check_ca_bai():
    "Ba vector của bài"
    v = ties([[0.9, -0.6, 0.5, 0.1, 0.1, -0.2], [0.7, 0.8, -0.1, -0.6, 0.1, 0.1], [-0.1, 0.9, 0.1, 0.2, -0.7, 0.4]], 3)
    assert gan(list(v), [0.8, 0.85, 0.5, -0.6, -0.7, 0.4]), 'Kết quả chưa khớp với bài: (0,80; 0,85; 0,50; −0,60; −0,70; 0,40).'
#% note
# Nhìn ô 2: việc 1 cần $-0{,}6$ mà nhận $0{,}85$. Hãy đổi số ấy thành $-2$ rồi chạy lại. Lần này việc 1 thắng phiếu, và hai việc kia là bên mất.
#% wrong | so độ lớn, tức giá trị tuyệt đối
def cat(tau, giu):
    nguong = sorted(tau, reverse=True)[giu - 1]
    return [x if x >= nguong else 0.0 for x in tau]
def gop_o(cac_so):
    return 0.0
#% wrong | bạn chia cho 3
def cat(tau, giu):
    nguong = sorted((abs(x) for x in tau), reverse=True)[giu - 1]
    return [x if abs(x) >= nguong else 0.0 for x in tau]
def gop_o(cac_so):
    tong = sum(cac_so)
    return sum(x for x in cac_so if x * tong > 0) / len(cac_so)
#% wrong | đếm đầu người
def cat(tau, giu):
    nguong = sorted((abs(x) for x in tau), reverse=True)[giu - 1]
    return [x if abs(x) >= nguong else 0.0 for x in tau]
def gop_o(cac_so):
    duong, am = [x for x in cac_so if x > 0], [x for x in cac_so if x < 0]
    phe = duong if len(duong) >= len(am) else am
    return sum(phe) / len(phe) if phe else 0.0
#% wrong | trung bình của cả ba số
def cat(tau, giu):
    nguong = sorted((abs(x) for x in tau), reverse=True)[giu - 1]
    return [x if abs(x) >= nguong else 0.0 for x in tau]
def gop_o(cac_so):
    return sum(cac_so) / len(cac_so)

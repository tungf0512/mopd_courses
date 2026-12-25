#: TC2.5 | 12 phút | Bắt lời gọi trúng nhờ may
#
# Mỗi thế giới là một danh sách đơn hàng. `chay(the_gioi, goi)` chạy một lời gọi và trả về kết quả, hoặc chữ `"lỗi"` nếu công cụ không có thật. Mỗi phần tử của `CAP` là một cặp: lời gọi của mô hình, rồi đáp án.
#
# - Viết `chay_dung(goi, dap_an, cac_the_gioi)`: `True` khi lời gọi và đáp án cho cùng kết quả ở **mọi** thế giới trong danh sách.
# - Viết `bao_cao(cap, cac_the_gioi)`: trả về bốn số đếm theo thứ tự: số lời gọi khớp hệt đáp án, số chạy đúng ở thế giới đầu tiên, số chạy đúng ở mọi thế giới, và số bị loại oan, tức chạy đúng ở mọi thế giới mà không khớp hệt đáp án.
#% starter
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]

CONG_CU = {"don_hang": don_hang}

def chay(the_gioi, goi):
    ten, tham_so = goi
    return CONG_CU[ten](the_gioi, **tham_so) if ten in CONG_CU else "lỗi"

A = [("lan", "đã trả", 120), ("minh", "chờ", 45)]
B = [("lan", "đã trả", 120), ("lan", "chờ", 30), ("minh", "chờ", 45)]

DAP_AN = ("don_hang", {"khach": "Lan", "trang_thai": "đã trả"})
CAP = [
    (("don_hang", {"khach": "Lan", "trang_thai": "đã trả"}), DAP_AN),
    (("don_hang", {"khach": "lan", "trang_thai": "đã trả"}), DAP_AN),
    (("don_hang", {"khach": "Lan"}), DAP_AN),
    (("tim_don", {"khach": "Lan"}), DAP_AN),
]

def chay_dung(goi, dap_an, cac_the_gioi):
    # Ở mỗi thế giới, chạy cả lời gọi lẫn đáp án rồi so.
    return ...

def bao_cao(cap, cac_the_gioi):
    khop = mot = moi = oan = 0
    for goi, dap_an in cap:
        # Cập nhật bốn số đếm cho cặp này.
        ...
    return khop, mot, moi, oan

print(bao_cao(CAP, [A, B]))
#% solution
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]

CONG_CU = {"don_hang": don_hang}

def chay(the_gioi, goi):
    ten, tham_so = goi
    return CONG_CU[ten](the_gioi, **tham_so) if ten in CONG_CU else "lỗi"

A = [("lan", "đã trả", 120), ("minh", "chờ", 45)]
B = [("lan", "đã trả", 120), ("lan", "chờ", 30), ("minh", "chờ", 45)]

DAP_AN = ("don_hang", {"khach": "Lan", "trang_thai": "đã trả"})
CAP = [
    (("don_hang", {"khach": "Lan", "trang_thai": "đã trả"}), DAP_AN),
    (("don_hang", {"khach": "lan", "trang_thai": "đã trả"}), DAP_AN),
    (("don_hang", {"khach": "Lan"}), DAP_AN),
    (("tim_don", {"khach": "Lan"}), DAP_AN),
]

def chay_dung(goi, dap_an, cac_the_gioi):
    return all(chay(w, goi) == chay(w, dap_an) for w in cac_the_gioi)

def bao_cao(cap, cac_the_gioi):
    khop = mot = moi = oan = 0
    for goi, dap_an in cap:
        giong = goi == dap_an
        dung = chay_dung(goi, dap_an, cac_the_gioi)
        khop += giong
        mot += chay_dung(goi, dap_an, cac_the_gioi[:1])
        moi += dung
        oan += dung and not giong
    return khop, mot, moi, oan

print(bao_cao(CAP, [A, B]))
#% checks
_W1 = [("an", "chờ", 5), ("hoa", "đã trả", 9)]
_W2 = [("an", "chờ", 5), ("an", "đã trả", 7), ("hoa", "đã trả", 9)]
_W3 = [("hoa", "chờ", 1), ("hoa", "đã trả", 9)]
_AN = ("don_hang", {"khach": "An", "trang_thai": "chờ"})
_HOA = ("don_hang", {"khach": "Hoa", "trang_thai": "đã trả"})
_THIEU = ("don_hang", {"khach": "An"})
_CAP = [(_AN, _AN), (_HOA, _HOA), (("don_hang", {"khach": "an", "trang_thai": "chờ"}), _AN), (("don_hang", {"khach": "HOA", "trang_thai": "đã trả"}), _HOA),
        (_THIEU, _AN), (("don_hang", {"khach": "Hoa"}), _HOA), (("xem_don", {"khach": "An"}), _AN), (_HOA, _AN)]

def check_chay_dung():
    "So kết quả ở mọi thế giới"
    x = chay_dung(_AN, _AN, [_W1, _W2])
    assert x is not None and x is not ..., '`chay_dung` chưa trả về True hay False.'
    assert x, 'Lời gọi giống hệt đáp án mà bị chấm sai.'
    assert chay_dung(("don_hang", {"khach": "an", "trang_thai": "chờ"}), _AN, [_W1, _W2]), 'Lời gọi viết `an` thay cho `An` cho cùng kết quả mà bị chấm trượt. Hãy so kết quả chạy ra, đừng so hai lời gọi.'
    assert not chay_dung(("xem_don", {}), _AN, [_W1]), 'Công cụ bịa đang được chấm đúng.'
    assert not chay_dung(_THIEU, _AN, [_W1, _W2]), 'Lời gọi quên lọc được cho qua dù nó sai ở thế giới thứ hai. Đúng ở một thế giới chưa đủ, phải đúng ở tất cả.'
    assert not chay_dung(_THIEU, _AN, [_W2, _W1]), 'Lời gọi quên lọc sai ở thế giới đầu mà vẫn qua vì thế giới cuối đúng. Đừng để lần so sau ghi đè lần so trước.'

def check_dem():
    "Ba số điểm"
    ra = bao_cao(_CAP, [_W1, _W2, _W3])
    assert isinstance(ra, (tuple, list)) and len(ra) == 4, '`bao_cao` phải trả về bốn số đếm.'
    khop, mot, moi, _ = ra
    assert khop or mot or moi, 'Cả ba số đếm vẫn bằng 0. Hãy cập nhật chúng ở chỗ `...` trong vòng lặp.'
    assert khop == 2, f'Có 2 lời gọi khớp hệt đáp án, bạn đếm được {khop}.'
    assert not (mot == 4 and moi == 4), 'Số thứ hai chỉ xét thế giới đầu tiên. Bạn đang xét mọi thế giới cho cả hai số.'
    assert mot == 6, f'Có 6 lời gọi chạy đúng ở thế giới đầu tiên, bạn đếm được {mot}.'
    assert moi == 4, f'Có 4 lời gọi chạy đúng ở mọi thế giới, bạn đếm được {moi}.'

def check_oan():
    "Số bị loại oan"
    oan = bao_cao(_CAP, [_W1, _W2, _W3])[3]
    assert oan != 6, 'Bạn đếm mọi lời gọi khác đáp án. Trong số đó có cái sai thật. Loại oan phải chạy đúng ở mọi thế giới.'
    assert oan != 4, 'Bạn đếm cả hai lời gọi quên lọc, vốn chỉ trúng ở thế giới đầu. Hãy dùng kết quả ở mọi thế giới.'
    assert oan == 2, f'Có 2 lời gọi bị loại oan, bạn đếm được {oan}.'
#% note
# Trong khung, so hệt đáp án báo 1, chạy một thế giới báo 3, còn con số đáng tin hơn là 2. Bộ chấm rẻ báo thiếu, bộ chấm chạy một lần báo dư. Dùng bộ thứ hai làm phần thưởng thì thói quên lọc được trả công.
#% wrong | đừng so hai lời gọi
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]
def chay(w, goi):
    return don_hang(w, **goi[1]) if goi[0] == "don_hang" else "lỗi"
def chay_dung(goi, dap_an, cac_the_gioi):
    return goi == dap_an
def bao_cao(cap, cac_the_gioi):
    return 0, 0, 0, 0
#% wrong | phải đúng ở tất cả
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]
def chay(w, goi):
    return don_hang(w, **goi[1]) if goi[0] == "don_hang" else "lỗi"
def chay_dung(goi, dap_an, cac_the_gioi):
    return any(chay(w, goi) == chay(w, dap_an) for w in cac_the_gioi)
def bao_cao(cap, cac_the_gioi):
    return 0, 0, 0, 0
#% wrong | ghi đè lần so trước
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]
def chay(w, goi):
    return don_hang(w, **goi[1]) if goi[0] == "don_hang" else "lỗi"
def chay_dung(goi, dap_an, cac_the_gioi):
    for w in cac_the_gioi:
        dung = chay(w, goi) == chay(w, dap_an)
    return dung
def bao_cao(cap, cac_the_gioi):
    return 0, 0, 0, 0
#% wrong | Trong số đó có cái sai thật
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]
def chay(w, goi):
    return don_hang(w, **goi[1]) if goi[0] == "don_hang" else "lỗi"
def chay_dung(goi, dap_an, cac_the_gioi):
    return all(chay(w, goi) == chay(w, dap_an) for w in cac_the_gioi)
def bao_cao(cap, ws):
    khop = sum(g == d for g, d in cap)
    return khop, sum(chay_dung(g, d, ws[:1]) for g, d in cap), sum(chay_dung(g, d, ws) for g, d in cap), len(cap) - khop
#% wrong | vốn chỉ trúng ở thế giới đầu
def don_hang(don, khach, trang_thai="mọi"):
    return [d for d in don if d[0] == khach.lower() and trang_thai in ("mọi", d[1])]
def chay(w, goi):
    return don_hang(w, **goi[1]) if goi[0] == "don_hang" else "lỗi"
def chay_dung(goi, dap_an, cac_the_gioi):
    return all(chay(w, goi) == chay(w, dap_an) for w in cac_the_gioi)
def bao_cao(cap, ws):
    khop = sum(g == d for g, d in cap)
    mot = sum(chay_dung(g, d, ws[:1]) for g, d in cap)
    return khop, mot, sum(chay_dung(g, d, ws) for g, d in cap), mot - khop

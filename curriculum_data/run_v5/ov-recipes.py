#: OV11.5 | 12 phút | Lập hóa đơn trước khi vặn
#
# Bạn có số đề, số câu mỗi đề, số token mỗi câu và hai mức giá tính bằng USD cho một **triệu** token: giá student viết và giá teacher chấm. Hãy viết ba hàm.
#
# - `gia_a(de, cau, token, viet, cham)`: viết một lần, chấm mọi câu một lần.
# - `gia_b(de, cau, token, viet, cham, hon_hop)`: vẫn viết đủ mọi câu, nhưng chỉ chấm **một** câu ở mỗi đề có cả câu đúng lẫn câu sai. `hon_hop` là tỉ lệ đề như thế.
# - `phan_sai(dung, nham)`: trong các câu được bộ chấm cho qua, bao nhiêu phần là câu sai. Student đúng với tỉ lệ `dung`, bộ chấm cho qua nhầm `nham` số câu sai và không bỏ sót câu đúng nào.
#% starter
def gia_a(de, cau, token, viet, cham):
    # Đổi tổng số token ra triệu, rồi nhân với cả hai mức giá.
    ...

def gia_b(de, cau, token, viet, cham, hon_hop):
    # Tiền viết giống kế hoạch A. Tiền chấm chỉ tính trên các câu được gửi đi.
    ...

def phan_sai(dung, nham):
    # Câu sai lọt qua, chia cho mọi câu được cho qua.
    ...

a, b = gia_a(2000, 8, 1500, 0.10, 0.50), gia_b(2000, 8, 1500, 0.10, 0.50, 0.55)
print('kế hoạch A:', a, 'USD | kế hoạch B:', b, 'USD')
print('phần câu sai lọt qua, student đúng 35%:', phan_sai(0.35, 0.02))
print('phần câu sai lọt qua, student đúng 2% :', phan_sai(0.02, 0.02))
#% solution
def gia_a(de, cau, token, viet, cham):
    trieu = de * cau * token / 1e6
    return trieu * (viet + cham)

def gia_b(de, cau, token, viet, cham, hon_hop):
    viet_het = de * cau * token / 1e6
    duoc_gui = de * hon_hop * token / 1e6
    return viet_het * viet + duoc_gui * cham

def phan_sai(dung, nham):
    lot = (1 - dung) * nham
    return lot / (lot + dung)

a, b = gia_a(2000, 8, 1500, 0.10, 0.50), gia_b(2000, 8, 1500, 0.10, 0.50, 0.55)
print('kế hoạch A:', a, 'USD | kế hoạch B:', b, 'USD')
print('phần câu sai lọt qua, student đúng 35%:', phan_sai(0.35, 0.02))
print('phần câu sai lọt qua, student đúng 2% :', phan_sai(0.02, 0.02))
#% checks
def check_a():
    "Kế hoạch A"
    v = gia_a(1000, 4, 2000, 0.2, 0.6)
    assert v is not None and v is not ..., 'gia_a chưa trả về gì.'
    assert not gan(v, 6.4e6, 1), 'Con số quá lớn. Giá tính cho một triệu token, nên phải chia số token cho 1.000.000.'
    assert not gan(v, 4.8), 'Bạn mới tính tiền teacher chấm. Student viết câu cũng tốn tiền.'
    assert not gan(v, 1.6), 'Bạn mới tính tiền student viết, hoặc quên nhân với số câu mỗi đề.'
    assert gan(v, 6.4), f'1.000 đề, 4 câu, 2.000 token là 8 triệu token. Với giá 0,2 và 0,6, tổng phải là 6,4 USD, hàm đang cho {so(v)}.'

def check_b():
    "Kế hoạch B"
    v = gia_b(1000, 4, 2000, 0.2, 0.6, 0.5)
    assert v is not None and v is not ..., 'gia_b chưa trả về gì.'
    assert not gan(v, 1.6 + 2.4), 'Bạn đã chấm mọi câu của các đề hỗn hợp. Mỗi đề chỉ gửi một câu.'
    assert not gan(v, 0.6), 'Bạn mới có tiền chấm. Muốn biết đề nào có cả đúng lẫn sai, student vẫn phải viết đủ mọi câu.'
    assert not gan(v, 0.2 + 0.6), 'Tiền viết đang tính thiếu. Student viết đủ mọi câu của mọi đề, không chỉ câu được gửi.'
    assert gan(v, 2.2), f'Tiền viết là 1,6 USD, tiền chấm 500 câu là 0,6 USD, tổng 2,2 USD. Hàm đang cho {so(v)}.'

def check_ro():
    "Rổ câu được cho qua"
    v = phan_sai(0.2, 0.05)
    assert v is not None and v is not ..., 'phan_sai chưa trả về gì.'
    assert not gan(v, 0.05), 'Bạn trả về đúng tỉ lệ cho qua nhầm. Con số ấy tính trên các câu sai, còn đề hỏi tính trên các câu được cho qua.'
    assert not gan(v, 0.04), 'Đó mới là số câu sai lọt qua. Hãy chia cho mọi câu được cho qua, gồm cả câu đúng.'
    assert not gan(v, 0.2 / 0.24), 'Bạn đang tính phần câu đúng trong rổ. Đề hỏi phần câu sai.'
    assert gan(v, 1 / 6), f'Student đúng 20%, cho qua nhầm 5%: phần sai phải là 0,04/0,24, khoảng 0,1667. Hàm đang cho {so(v)}.'
    assert gan(phan_sai(1.0, 0.05), 0), 'Student đúng hết thì không có câu sai nào để lọt qua, kết quả phải bằng 0.'
#% note
# Kế hoạch B rẻ hơn A nhờ bớt tiền teacher, còn tiền student viết câu thì không bớt được đồng nào. Giờ tăng giá teacher gấp đôi và xem A vượt 20 USD ra sao.
#% wrong | chấm mọi câu của các đề hỗn hợp
def gia_a(de, cau, token, viet, cham):
    return de * cau * token / 1e6 * (viet + cham)
def gia_b(de, cau, token, viet, cham, hon_hop):
    t = de * cau * token / 1e6
    return t * viet + t * hon_hop * cham
def phan_sai(dung, nham):
    return 0.0
#% wrong | mới là số câu sai lọt qua
def gia_a(de, cau, token, viet, cham):
    return de * cau * token / 1e6 * (viet + cham)
def gia_b(de, cau, token, viet, cham, hon_hop):
    return de * cau * token / 1e6 * viet + de * hon_hop * token / 1e6 * cham
def phan_sai(dung, nham):
    return (1 - dung) * nham
#% wrong | chia số token cho
def gia_a(de, cau, token, viet, cham):
    return de * cau * token * (viet + cham)
def gia_b(de, cau, token, viet, cham, hon_hop):
    return 0.0
def phan_sai(dung, nham):
    return 0.0

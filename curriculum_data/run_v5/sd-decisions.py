#: SD6.6 | 10 phút | Ước lượng MBR từ mẫu
#
# Ta không biết $q$, chỉ có danh sách `mau` gồm các câu tham chiếu bốc độc lập từ $q$. Một câu có xác suất cao sẽ xuất hiện nhiều lần trong danh sách ấy.
#
# Viết hai hàm:
# - `loi_ich(a, mau)`: trung bình của $u(a,r_j)$ trên mọi mẫu $r_j$, giữ nguyên cả các mẫu trùng.
# - `chon_mbr(ung_vien, mau)`: câu trong `ung_vien` có lợi ích ước lượng lớn nhất. Hòa thì lấy câu đứng trước.
#
# Hàm `u` đã viết sẵn theo bảng của bài: câu nào so với chính nó được 1, B và C giống nhau $0{,}9$, các cặp khác 0.
#% starter
def u(a, r):
    if a == r:
        return 1.0
    if {a, r} == {'B', 'C'}:
        return 0.9
    return 0.0

def loi_ich(a, mau):
    # Cộng u(a, r) cho từng mẫu r, rồi chia cho số mẫu.
    return ...

def chon_mbr(ung_vien, mau):
    # Duyệt các ứng viên theo thứ tự, giữ câu có lợi ích lớn nhất.
    return ...

mau = ['A'] * 9 + ['B'] * 6 + ['C'] * 5
for a in 'ABC':
    print(a, loi_ich(a, mau))
print('MBR chọn:', chon_mbr(['A', 'B', 'C'], mau))
#% solution
def u(a, r):
    if a == r:
        return 1.0
    if {a, r} == {'B', 'C'}:
        return 0.9
    return 0.0

def loi_ich(a, mau):
    return sum(u(a, r) for r in mau) / len(mau)

def chon_mbr(ung_vien, mau):
    tot_nhat = ung_vien[0]
    for a in ung_vien:
        if loi_ich(a, mau) > loi_ich(tot_nhat, mau):
            tot_nhat = a
    return tot_nhat

mau = ['A'] * 9 + ['B'] * 6 + ['C'] * 5
for a in 'ABC':
    print(a, loi_ich(a, mau))
print('MBR chọn:', chon_mbr(['A', 'B', 'C'], mau))
#% checks
MAU = ['A'] * 4 + ['B'] * 4 + ['C'] * 2

def check_loi_ich():
    "Lợi ích ước lượng là trung bình trên mẫu"
    x = loi_ich('B', MAU)
    assert x is not None and x is not ..., 'Hàm `loi_ich` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(x, 1.9 / 3), 'Ra khoảng 0,633: bạn đã bỏ các mẫu trùng, nên A, B, C nặng như nhau. Số lần xuất hiện chính là thông tin về q.'
    assert not gan(x, 0.196), 'Ra 0,196: bạn đã nhân thêm tần suất của từng mẫu. Câu xuất hiện nhiều đã được tính nhiều lần rồi, nhân nữa là tính hai lần.'
    assert gan(x, 0.58), f'Có 4 mẫu B được 1 điểm và 2 mẫu C được 0,9, chia cho 10 mẫu: 0,58. Hàm đang cho {so(x)}.'
    assert gan(loi_ich('A', MAU), 0.4), f'A chỉ khớp 4 mẫu A trong 10 mẫu, nên lợi ích là 0,4. Hàm đang cho {so(loi_ich("A", MAU))}.'

def check_chon():
    "Chọn câu có lợi ích lớn nhất"
    c = chon_mbr(['A', 'B', 'C'], MAU)
    assert c is not None and c is not ..., 'Hàm `chon_mbr` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert c in ('A', 'B', 'C'), f'Hàm trả về {c!r}. Hãy trả về chính câu được chọn, không phải điểm của nó.'
    assert c != 'A', 'A là câu xuất hiện nhiều nhất (hòa với B), nhưng MBR chọn theo lợi ích kỳ vọng, không theo tần suất.'
    assert c == 'B', f'B được 0,58, C được 0,56, A được 0,4, nên phải chọn B. Hàm đang chọn {c}.'

def check_tinh_hai_lan():
    "Câu phổ biến nhất chưa chắc thắng"
    mau = ['A'] * 9 + ['B'] * 6 + ['C'] * 5
    c = chon_mbr(['A', 'B', 'C'], mau)
    assert c != 'A', 'Với 9 mẫu A, 6 mẫu B, 5 mẫu C, hàm lại chọn A. Nếu bạn nhân thêm q vào từng mẫu thì câu phổ biến được lợi hai lần.'
    assert c == 'B', f'B được 0,3 + 0,9 × 0,25 = 0,525, hơn A với 0,45, nên phải chọn B. Hàm đang chọn {c}.'
    assert chon_mbr(['C', 'B'], ['B', 'C']) == 'C', 'Khi hai ứng viên hòa nhau, hãy giữ câu đứng trước trong danh sách ứng viên.'
#% note
# Với 9 A, 6 B, 5 C, MBR chọn B dù A xuất hiện nhiều nhất. Nhân thêm tần suất thì A được $0{,}45^2\approx0{,}20$ còn B chỉ được khoảng $0{,}146$, và luật chọn âm thầm biến thành bỏ phiếu theo tần suất.
#% wrong | bỏ các mẫu trùng
def u(a, r):
    return 1.0 if a == r else 0.9 if {a, r} == {'B', 'C'} else 0.0
def loi_ich(a, mau):
    duy_nhat = set(mau)
    return sum(u(a, r) for r in duy_nhat) / len(duy_nhat)
def chon_mbr(ung_vien, mau):
    return max(ung_vien, key=lambda a: loi_ich(a, mau))
#% wrong | nhân thêm tần suất
def u(a, r):
    return 1.0 if a == r else 0.9 if {a, r} == {'B', 'C'} else 0.0
def loi_ich(a, mau):
    return sum(mau.count(r) / len(mau) * u(a, r) for r in mau) / len(mau)
def chon_mbr(ung_vien, mau):
    return max(ung_vien, key=lambda a: loi_ich(a, mau))
#% wrong | không phải điểm của nó
def u(a, r):
    return 1.0 if a == r else 0.9 if {a, r} == {'B', 'C'} else 0.0
def loi_ich(a, mau):
    return sum(u(a, r) for r in mau) / len(mau)
def chon_mbr(ung_vien, mau):
    return max(loi_ich(a, mau) for a in ung_vien)
#% wrong | giữ câu đứng trước
def u(a, r):
    return 1.0 if a == r else 0.9 if {a, r} == {'B', 'C'} else 0.0
def loi_ich(a, mau):
    return sum(u(a, r) for r in mau) / len(mau)
def chon_mbr(ung_vien, mau):
    tot = ung_vien[0]
    for a in ung_vien:
        if loi_ich(a, mau) >= loi_ich(tot, mau):
            tot = a
    return tot

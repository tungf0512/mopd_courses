#: OV6.7 | 12 phút | Gọi checkpoint cũ theo phần student còn thiếu
#
# `giai` là bảng: tên checkpoint và tập bài nó giải được, xếp theo thời gian. `student` là tập bài student đang giải được. `w` ghi trọng số của từng bài, lúc đầu đều bằng 1.
#
# - Viết `phan_bu(giai, student, w)`: trả về bảng tên checkpoint và **tổng trọng số** những bài nó giải được mà student chưa giải được.
# - Viết `cap_nhat(w, student, day, them)`, chạy sau khi student đã học xong một vòng với thầy có tập bài `day`. Trả về bảng trọng số mới. Bài student đã giải được thì về 0. Bài còn sai mà thầy ấy giải được thì về 1. Bài còn sai mà thầy ấy không giải được thì tăng thêm `them`.
#
# Hàm `chon` có sẵn lấy thầy có phần bù lớn nhất, hòa thì lấy bản đứng trước. Bản đầy đủ trong bài báo còn đặt mức trần cho trọng số, ở đây ta bỏ qua.
#% starter
def phan_bu(giai, student, w):
    kq = {}
    for ten, bai in giai.items():
        # Cộng trọng số của những bài thầy này giải được mà student chưa giải được.
        kq[ten] = 0
        ...
    return kq

def cap_nhat(w, student, day, them):
    moi = dict(w)
    for x in w:
        # Ba trường hợp: student đã giải được; còn sai mà thầy giải được; còn sai mà thầy cũng không giải được.
        ...
    return moi

def chon(bu):
    return max(bu, key=lambda ten: bu[ten])

GIAI = {'C1': {1, 2, 3, 9, 10, 11}, 'C2': {1, 2, 3, 4, 5, 8, 9},
        'C3': {1, 2, 3, 4, 5, 6, 7, 8}, 'C4': {1, 2, 4, 5, 6, 7, 12}}
student, w = set(GIAI['C3']), {x: 1 for x in range(1, 13)}
bu = phan_bu(GIAI, student, w)
thay = chon(bu)
print('vòng 1:', bu, '-> gọi', thay)
student |= {9, 10}  # giả sử student học được hai bài này
w = cap_nhat(w, student, GIAI[thay], 0.5)
bu = phan_bu(GIAI, student, w)
print('vòng 2:', bu, '-> gọi', chon(bu))
#% solution
def phan_bu(giai, student, w):
    kq = {}
    for ten, bai in giai.items():
        kq[ten] = sum(w[x] for x in bai - student)
    return kq

def cap_nhat(w, student, day, them):
    moi = dict(w)
    for x in w:
        if x in student:
            moi[x] = 0
        elif x in day:
            moi[x] = 1
        else:
            moi[x] = w[x] + them
    return moi

def chon(bu):
    return max(bu, key=lambda ten: bu[ten])

GIAI = {'C1': {1, 2, 3, 9, 10, 11}, 'C2': {1, 2, 3, 4, 5, 8, 9},
        'C3': {1, 2, 3, 4, 5, 6, 7, 8}, 'C4': {1, 2, 4, 5, 6, 7, 12}}
student, w = set(GIAI['C3']), {x: 1 for x in range(1, 13)}
bu = phan_bu(GIAI, student, w)
thay = chon(bu)
print('vòng 1:', bu, '-> gọi', thay)
student |= {9, 10}  # giả sử student học được hai bài này
w = cap_nhat(w, student, GIAI[thay], 0.5)
bu = phan_bu(GIAI, student, w)
print('vòng 2:', bu, '-> gọi', chon(bu))
#% checks
BANG = {'A': {1, 2, 3, 4}, 'B': {3, 5, 6}}

def check_bu():
    "Phần bù có trọng số"
    r = phan_bu(BANG, {1, 2, 3}, {1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 2})
    assert r is not None and r is not ..., 'phan_bu chưa trả về gì.'
    assert set(r) == {'A', 'B'}, 'phan_bu phải có đủ mọi checkpoint trong bảng, kể cả người không bù được gì.'
    assert not (r['A'] == 0 and r['B'] == 0), 'Mọi phần bù đang bằng 0. Bạn đã điền chỗ `...` trong phan_bu chưa?'
    assert r['A'] != 4, 'A đang được 4, tức bạn đếm mọi bài A giải được. Student đã biết bài 1, 2, 3 rồi, nên chỉ tính bài 4.'
    assert r['B'] != 2, 'B bù hai bài, nhưng bài 6 nặng gấp đôi. Hãy cộng trọng số, đừng chỉ đếm số bài.'
    assert gan(r['A'], 1) and gan(r['B'], 3), f'A phải được 1 và B phải được 3. Hàm đang cho {so(r["A"])} và {so(r["B"])}.'

def check_cap_nhat():
    "Cập nhật trọng số"
    m = cap_nhat({1: 1, 2: 2, 3: 1.5}, {1}, {1, 2}, 0.5)
    assert m is not None and m is not ..., 'cap_nhat chưa trả về gì.'
    assert m != {1: 1, 2: 2, 3: 1.5}, 'Trọng số chưa đổi chút nào. Bạn đã điền vòng lặp trong cap_nhat chưa?'
    assert gan(m[1], 0), 'Bài 1 student đã giải được, nên trọng số phải về 0.'
    assert not gan(m[2], 2.5), 'Bạn đang tăng trọng số của bài mà thầy vừa rồi giải được. Chỉ tăng những bài thầy ấy không giải được.'
    assert gan(m[2], 1), f'Bài 2 còn sai và thầy vừa rồi giải được, nên trọng số trở về 1. Hàm đang cho {so(m[2])}.'
    assert not gan(m[3], .5), 'Trọng số mới của bài 3 đang bằng đúng `them`. Phải lấy trọng số cũ rồi cộng thêm.'
    assert gan(m[3], 2), f'Bài 3 có trọng số cũ 1,5, cộng thêm 0,5 phải ra 2. Hàm đang cho {so(m[3])}.'

def check_hai_vong():
    "Hai vòng gọi thầy"
    g = {'M': {1, 2}, 'N': {3}}
    w = {1: 1, 2: 1, 3: 1}
    a = chon(phan_bu(g, set(), w))
    assert a == 'M', f'Vòng đầu phải gọi M vì M bù hai bài. Bạn đang gọi {a}.'
    w = cap_nhat(w, {1}, g[a], 0.5)
    b = chon(phan_bu(g, {1}, w))
    assert b == 'N', f'Vòng hai, M và N mỗi thầy bù một bài, nhưng bài 3 đã nặng 1,5 nên phải gọi N. Bạn đang gọi {b}.'
#% note
# C1 kém điểm nhất vẫn được gọi trước, vì nó bù ba bài. Sang vòng hai, trọng số $1{,}5$ của bài 12 đưa C4 lên. Thử đổi `0.5` thành `0`: hai thầy hòa nhau, và C1 lại được gọi dù vừa dạy trượt bài 11.
#% wrong | đếm mọi bài A giải được
def phan_bu(giai, student, w):
    return {t: sum(w[x] for x in b) for t, b in giai.items()}
def cap_nhat(w, student, day, them):
    return w
def chon(bu):
    return max(bu, key=lambda t: bu[t])
#% wrong | đừng chỉ đếm số bài
def phan_bu(giai, student, w):
    return {t: len(b - student) for t, b in giai.items()}
def cap_nhat(w, student, day, them):
    return w
def chon(bu):
    return max(bu, key=lambda t: bu[t])
#% wrong | Chỉ tăng những bài thầy ấy không giải được
def phan_bu(giai, student, w):
    return {t: sum(w[x] for x in b - student) for t, b in giai.items()}
def cap_nhat(w, student, day, them):
    return {x: 0 if x in student else v + them for x, v in w.items()}
def chon(bu):
    return max(bu, key=lambda t: bu[t])

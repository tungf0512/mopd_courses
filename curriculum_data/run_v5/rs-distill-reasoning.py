#: RS4.3 | 12 phút | Soạn lời giải vừa sức cho từng student
#
# Bài gốc có 12 bước nhỏ. Bạn được gộp chúng thành những bước lớn hơn. Bảng `DUNG` cho xác suất student làm đúng một bước lớn gộp từ $k$ bước nhỏ. Student nhớ chắc `nho` bước đầu của lời giải; từ bước sau đó trở đi, xác suất đúng bị nhân thêm `phat`.
#
# - Viết `toi_dich(loi_giai, nho, phat)`. `loi_giai` là danh sách cỡ các bước, ví dụ `[2, 2, 2, 2, 2, 2]`. Trả về xác suất mọi bước đều đúng.
# - Viết `soan_bai(nho, phat)`: thử chia đều 12 bước theo mỗi cỡ có trong `DUNG`, trả về cỡ $k$ cho xác suất tới đích cao nhất.
#
# Cỡ 12 nghĩa là nhảy thẳng tới đáp án, tức gói quà thứ nhất.
#% starter
DUNG = {1: 0.98, 2: 0.94, 3: 0.88, 4: 0.82, 6: 0.68, 12: 0.30}

def toi_dich(loi_giai, nho, phat=0.8):
    p = 1.0
    # Đi qua từng bước của lời giải. Nhân p với xác suất đúng của bước ấy.
    # Bước nằm ngoài sức nhớ thì nhân thêm phat.
    ...
    return p

def soan_bai(nho, phat=0.8):
    tot_nhat, diem = None, -1.0
    # Với mỗi cỡ k trong DUNG, lời giải chia đều gồm 12 // k bước cỡ k.
    # Giữ lại cỡ có xác suất tới đích cao nhất.
    ...
    return tot_nhat

print('12 bước nhỏ, nhớ 6:', toi_dich([1] * 12, 6))
print('6 bước vừa, nhớ 6:', toi_dich([2] * 6, 6))
for nho in [3, 6, 12]:
    print('student nhớ', nho, 'bước: nên gộp', soan_bai(nho), 'bước nhỏ một')
#% solution
DUNG = {1: 0.98, 2: 0.94, 3: 0.88, 4: 0.82, 6: 0.68, 12: 0.30}

def toi_dich(loi_giai, nho, phat=0.8):
    p = 1.0
    for thu_tu, k in enumerate(loi_giai):
        p *= DUNG[k]
        if thu_tu >= nho:
            p *= phat
    return p

def soan_bai(nho, phat=0.8):
    tot_nhat, diem = None, -1.0
    for k in DUNG:
        p = toi_dich([k] * (12 // k), nho, phat)
        if p > diem:
            tot_nhat, diem = k, p
    return tot_nhat

print(f'12 bước nhỏ, nhớ 6: {toi_dich([1] * 12, 6):.3f}')
print(f'6 bước vừa, nhớ 6: {toi_dich([2] * 6, 6):.3f}')
for nho in [3, 6, 12]:
    print('student nhớ', nho, 'bước: nên gộp', soan_bai(nho), 'bước nhỏ một')
#% checks
def check_nho_het():
    "Khi student nhớ hết"
    v = toi_dich([4, 4, 4], 5, 0.5)
    assert v is not None and v is not ..., 'toi_dich chưa trả về gì.'
    assert not gan(v, 1), 'toi_dich đang trả về 1. Bạn đã nhân p với xác suất của từng bước chưa?'
    assert not gan(v, 0.82), 'Bạn mới tính một bước. Lời giải có ba bước và bước nào cũng phải đúng.'
    assert not gan(v, 0.82 ** 3 * 0.5 ** 3), 'Bạn phạt cả những bước student nhớ được. Lời giải ba bước mà nó nhớ năm, nên không bước nào bị phạt.'
    assert gan(v, 0.82 ** 3), f'Ba bước cỡ 4 với sức nhớ 5 phải được 0,82³ ≈ 0,551, hàm đang cho {so(v)}.'

def check_qua_suc():
    "Khi lời giải quá dài"
    v = toi_dich([3, 3, 3, 3], 2, 0.5)
    dung = 0.88 ** 4 * 0.25
    assert not gan(v, 0.88 ** 4), 'Lời giải bốn bước mà student chỉ nhớ hai, nhưng chưa bước nào bị phạt. Hãy so thứ tự của bước với nho.'
    assert not gan(v, 0.88 ** 4 * 0.5), 'Có vẻ bạn chỉ phạt một lần. Cả bước thứ ba lẫn thứ tư đều nằm ngoài sức nhớ. Nếu bạn đếm từ 0, bước đầu tiên bị phạt là bước có số thứ tự bằng nho.'
    assert not gan(v, 0.88 ** 4 * 0.125), 'Bạn phạt ba bước, thừa một. Student nhớ hai bước đầu, nên chỉ hai bước cuối bị phạt.'
    assert gan(v, dung), f'Bốn bước cỡ 3, nhớ hai, phạt 0,5 phải được khoảng {so(dung)}, hàm đang cho {so(v)}.'
    v = toi_dich([1, 1, 2, 4, 4], 4, 0.5)
    dung = 0.98 * 0.98 * 0.94 * 0.82 * 0.82 * 0.5
    assert gan(v, dung), f'Với lời giải không chia đều [1, 1, 2, 4, 4], nhớ bốn, phải được khoảng {so(dung)}, hàm đang cho {so(v)}. Mỗi bước phải tra xác suất theo cỡ của chính nó.'

def check_soan():
    "Chọn lời giải cho từng student"
    k = soan_bai(12)
    assert k is not None and k is not ..., 'soan_bai chưa chọn được cỡ nào.'
    assert k not in (0.98, 0.94) and k in DUNG, f'soan_bai phải trả về cỡ k, không phải xác suất hay số bước. Hàm đang trả về {k}.'
    assert k != 12, 'Bạn chọn nhảy thẳng tới đáp án cho student nhớ 12 bước. Có phải bạn đang giữ xác suất thấp nhất thay vì cao nhất không?'
    assert k == 1, f'Student nhớ đủ 12 bước thì lời giải chi tiết nhất (cỡ 1) phải thắng. Hàm đang chọn cỡ {k}.'
    k = soan_bai(6)
    assert k != 1, 'Student chỉ nhớ 6 bước mà bạn vẫn chọn 12 bước nhỏ. soan_bai có truyền nho vào toi_dich không?'
    assert k == 2, f'Với sức nhớ 6 phải chọn cỡ 2 (khoảng 0,690), hàm đang chọn cỡ {k}.'
    k = soan_bai(3)
    assert k == 4, f'Với sức nhớ 3 phải chọn cỡ 4 (khoảng 0,551), hàm đang chọn cỡ {k}.'
    k = soan_bai(1, 0.1)
    assert k == 12, f'Nếu chỉ nhớ một bước và quên rất nặng (phat = 0,1), nhảy thẳng tới đáp án phải thắng. Hàm đang chọn cỡ {k}. Bạn đã truyền phat vào toi_dich chưa?'
#% note
# Cùng một bài gốc, ba student nhận ba lời giải khác nhau: gộp 4, gộp 2, và để nguyên. Thử `phat=0.98`, tức gần như không quên: lời giải chi tiết thắng ở cả ba. Vậy trước khi rút ngắn dữ liệu, hãy đo xem student có thật sự hụt ở những bước cuối hay không.
#% wrong | chưa bước nào bị phạt
DUNG = {1: 0.98, 2: 0.94, 3: 0.88, 4: 0.82, 6: 0.68, 12: 0.30}
def toi_dich(loi_giai, nho, phat=0.8):
    p = 1.0
    for k in loi_giai:
        p *= DUNG[k]
    return p
def soan_bai(nho, phat=0.8):
    return 1
#% wrong | chỉ phạt một lần
DUNG = {1: 0.98, 2: 0.94, 3: 0.88, 4: 0.82, 6: 0.68, 12: 0.30}
def toi_dich(loi_giai, nho, phat=0.8):
    p = 1.0
    for thu_tu, k in enumerate(loi_giai):
        p *= DUNG[k]
        if thu_tu > nho:
            p *= phat
    return p
def soan_bai(nho, phat=0.8):
    return 1
#% wrong | giữ xác suất thấp nhất
DUNG = {1: 0.98, 2: 0.94, 3: 0.88, 4: 0.82, 6: 0.68, 12: 0.30}
def toi_dich(loi_giai, nho, phat=0.8):
    p = 1.0
    for thu_tu, k in enumerate(loi_giai):
        p *= DUNG[k] * (phat if thu_tu >= nho else 1)
    return p
def soan_bai(nho, phat=0.8):
    return min(DUNG, key=lambda k: toi_dich([k] * (12 // k), nho, phat))

#: IN3.3 | 12 phút | Chép và gỡ: cùng một nút, hai câu chuyện
#
# Một mạng đồ chơi nhận một từ điển giá trị nút, ví dụ `{'A': 3.0, 'B': 1.0}`, và trả về hiệu logit $\Delta$. Bạn có hai lần chạy, `SACH` và `HONG`, và muốn biết từng nút góp gì.
#
# - Viết `chay_co_thay(mang, nen, nguon, nut)`: chạy mạng với các giá trị của `nen`, riêng những nút trong danh sách `nut` thì lấy giá trị từ `nguon`. Hai từ điển đưa vào phải còn nguyên sau khi chạy.
# - Viết `phan_hoi_phuc(mang, sach, hong, nut)`: chép các nút ấy từ lần sạch **vào lần hỏng**, rồi trả về phần khoảng cách đã đòi lại.
# - Viết `phan_mat(mang, sach, hong, nut)`: chiều ngược lại, đưa giá trị hỏng **vào lần sạch**, rồi trả về phần khoảng cách bị mất.
#
# Cả hai phần đều chia cho cùng một khoảng cách $\Delta_{\text{sạch}}-\Delta_{\text{hỏng}}$. Khi chạy xong, hãy so hai cột của $B$.
#% starter
SACH = {'A': 3.0, 'B': 1.0, 'C': 1.0, 'D': 4.0}
HONG = {'A': 2.0, 'B': 0.0, 'C': 0.0, 'D': 0.0}

def mang(h):
    return 1.0 + 0.8 * (h['A'] - 2.0) + 1.2 * h['B'] * h['C']

def chay_co_thay(mang, nen, nguon, nut):
    # Tạo một bản sao của nen, thay từng nút trong danh sách nut bằng giá trị ở nguon, rồi chạy mạng.
    ...
    return mang(nen)

def phan_hoi_phuc(mang, sach, hong, nut):
    # Nền là lần hỏng. Đo xem hiệu logit đã nhích khỏi mức hỏng bao nhiêu phần của khoảng cách.
    ...
    return 0.0

def phan_mat(mang, sach, hong, nut):
    # Nền là lần sạch. Đo xem hiệu logit đã tụt khỏi mức sạch bao nhiêu phần của khoảng cách.
    ...
    return 0.0

for nut in (['A'], ['B'], ['C'], ['D'], ['B', 'C']):
    print(f"{'+'.join(nut):4} chép vào: {phan_hoi_phuc(mang, SACH, HONG, nut):4.0%}   gỡ ra: {phan_mat(mang, SACH, HONG, nut):4.0%}")
#% solution
SACH = {'A': 3.0, 'B': 1.0, 'C': 1.0, 'D': 4.0}
HONG = {'A': 2.0, 'B': 0.0, 'C': 0.0, 'D': 0.0}

def mang(h):
    return 1.0 + 0.8 * (h['A'] - 2.0) + 1.2 * h['B'] * h['C']

def chay_co_thay(mang, nen, nguon, nut):
    h = dict(nen)
    for n in nut:
        h[n] = nguon[n]
    return mang(h)

def phan_hoi_phuc(mang, sach, hong, nut):
    khoang_cach = mang(sach) - mang(hong)
    return (chay_co_thay(mang, hong, sach, nut) - mang(hong)) / khoang_cach

def phan_mat(mang, sach, hong, nut):
    khoang_cach = mang(sach) - mang(hong)
    return (mang(sach) - chay_co_thay(mang, sach, hong, nut)) / khoang_cach

for nut in (['A'], ['B'], ['C'], ['D'], ['B', 'C']):
    print(f"{'+'.join(nut):4} chép vào: {phan_hoi_phuc(mang, SACH, HONG, nut):4.0%}   gỡ ra: {phan_mat(mang, SACH, HONG, nut):4.0%}")
#% checks
def _mang_thu(h):
    return 2.0 + 1.0 * h['P'] + 3.0 * h['Q'] * h['R']

_S = {'P': 2.0, 'Q': 1.0, 'R': 1.0}
_H = {'P': 1.0, 'Q': 0.0, 'R': 0.0}

def check_thay():
    "Chạy với vài nút bị thay"
    nen, nguon = dict(_H), dict(_S)
    y = chay_co_thay(_mang_thu, nen, nguon, ['P'])
    assert y is not None and y is not ..., 'chay_co_thay chưa trả về gì.'
    assert not gan(y, 3.0), 'Kết quả vẫn là của lần nền. Bạn đã thay giá trị các nút trong danh sách nut chưa?'
    assert not gan(y, 7.0), 'Kết quả là của cả lần nguồn. Chỉ thay những nút có tên trong nut, các nút khác giữ theo nen.'
    assert gan(y, 4.0), f'Thay riêng P thì mạng thử phải cho 4,0, hàm đang cho {so(y)}.'
    assert nen == _H and nguon == _S, 'Từ điển nen đã bị sửa sau khi chạy, nên lần thử sau sẽ bắt đầu từ một nền sai. Hãy thay trên một bản sao.'

def check_hoi_phuc():
    "Chép vào lần hỏng"
    p = phan_hoi_phuc(_mang_thu, dict(_S), dict(_H), ['P'])
    assert p is not None and p is not ..., 'phan_hoi_phuc chưa trả về gì.'
    assert not gan(p, 0), 'Phần hồi phục của P đang bằng 0. Bạn đã thay chỗ `...` trong phan_hoi_phuc chưa?'
    assert not gan(p, 4 / 7) and not gan(p, 1.0), 'Bạn quên trừ mức của lần hỏng. Chưa chép gì thì phần hồi phục phải bằng 0, nên mốc là lần hỏng, ở cả tử lẫn mẫu.'
    assert gan(p, 0.25), f'Khoảng cách là 7 − 3 = 4, chép P đưa 3 lên 4, nên phần hồi phục là 0,25. Hàm đang cho {so(p)}.'
    q = phan_hoi_phuc(_mang_thu, dict(_S), dict(_H), ['Q'])
    assert not gan(q, 0.75), 'Với Q bạn ra 0,75. Đó là phần mất khi gỡ khỏi lần sạch. Ở đây nền phải là lần hỏng.'
    assert gan(q, 0), f'Chép riêng Q trong khi R còn tắt thì không hồi phục gì. Hàm đang cho {so(q)}.'

def check_mat():
    "Gỡ khỏi lần sạch"
    m = phan_mat(_mang_thu, dict(_S), dict(_H), ['Q'])
    assert m is not None and m is not ..., 'phan_mat chưa trả về gì.'
    assert not gan(m, 0), 'Gỡ Q mà không mất gì. Nền của chiều này phải là lần sạch, và giá trị thay vào lấy từ lần hỏng.'
    assert not gan(m, 0.25), 'Bạn đang đo phần còn lại. Phần mất là mức sạch trừ mức sau khi gỡ, rồi chia cho khoảng cách.'
    assert not gan(m, -0.75), 'Dấu đang ngược. Lấy mức sạch trừ mức sau khi gỡ.'
    assert gan(m, 0.75), f'Gỡ Q khỏi lần sạch đưa 7 xuống 4, mất 3 trên 4, tức 0,75. Hàm đang cho {so(m)}.'
#% note
# Cùng một nút $B$: chép vào được 0%, gỡ ra mất 60%. Nếu chỉ chạy một chiều, bạn đã bỏ sót một nửa của mạch. Thử đổi `mang` thành `max(h['B'], h['C'])` thay cho tích để thấy hai cột đổi chỗ cho nhau.
#% wrong | bản sao
def chay_co_thay(mang, nen, nguon, nut):
    for n in nut:
        nen[n] = nguon[n]
    return mang(nen)
def phan_hoi_phuc(mang, sach, hong, nut):
    return (chay_co_thay(mang, hong, sach, nut) - mang(hong)) / (mang(sach) - mang(hong))
def phan_mat(mang, sach, hong, nut):
    return (mang(sach) - chay_co_thay(mang, sach, hong, nut)) / (mang(sach) - mang(hong))
#% wrong | quên trừ mức của lần hỏng
def chay_co_thay(mang, nen, nguon, nut):
    h = dict(nen)
    for n in nut:
        h[n] = nguon[n]
    return mang(h)
def phan_hoi_phuc(mang, sach, hong, nut):
    return chay_co_thay(mang, hong, sach, nut) / mang(sach)
def phan_mat(mang, sach, hong, nut):
    return 0.0
#% wrong | phần còn lại
def chay_co_thay(mang, nen, nguon, nut):
    h = dict(nen)
    for n in nut:
        h[n] = nguon[n]
    return mang(h)
def phan_hoi_phuc(mang, sach, hong, nut):
    return (chay_co_thay(mang, hong, sach, nut) - mang(hong)) / (mang(sach) - mang(hong))
def phan_mat(mang, sach, hong, nut):
    return (chay_co_thay(mang, sach, hong, nut) - mang(hong)) / (mang(sach) - mang(hong))

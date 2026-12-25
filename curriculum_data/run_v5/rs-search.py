#: RS3.4 | 12 phút | Thử bao nhiêu lần thì đủ, và khi nào không bao giờ đủ
#
# Mô hình viết đúng với xác suất $s$. Bộ chấm nhận câu đúng với tỉ lệ $r$, nhận nhầm câu sai với tỉ lệ $f$. Ta thử $N$ lần độc lập, nộp ngẫu nhiên một câu được nhận, không có câu nào thì bỏ trống.
#
# - Viết `ket_qua(N, s, r, f)` trả về ba số: xác suất nộp đúng, nộp sai, bỏ trống. Bắt đầu từ việc dễ nhất: khi nào thì phải bỏ trống?
# - Viết `so_lan_can(muc, s, r, f)`: số lần thử nhỏ nhất để xác suất nộp đúng đạt ít nhất `muc`. Nếu `muc` không nằm dưới trần thì không số lần nào đủ, hãy trả về `None`.
#
# Cuối khung in bảng ở RS3.4, rồi hỏi mô hình nhỏ cần thử mấy lần để đuổi kịp một mô hình lớn.
#% starter
def ket_qua(N, s, r, f):
    # Trong một lần thử: khả năng ra câu đúng được nhận, và câu sai được nhận.
    dung_nhan = ...
    sai_nhan = ...
    # Bỏ trống khi cả N lần đều không có câu nào được nhận.
    trong = ...
    # Phần còn lại chia cho nộp đúng và nộp sai, theo tỉ lệ của hai loại câu được nhận.
    dung = ...
    sai = ...
    return dung, sai, trong

def so_lan_can(muc, s, r, f):
    # 1. Tính trần. Nếu muc không nằm dưới trần thì trả về None.
    # 2. Tăng N từ 1 cho tới khi xác suất nộp đúng đạt muc.
    ...

for N in [1, 16, 64]:
    print('N =', N, '| đúng, sai, trống:', ket_qua(N, 0.1, 0.9, 0.05))
print('đuổi kịp mô hình lớn đúng 50%:', so_lan_can(0.5, 0.1, 0.9, 0.05), 'lần')
print('đuổi kịp mô hình lớn đúng 70%:', so_lan_can(0.7, 0.1, 0.9, 0.05))
#% solution
def ket_qua(N, s, r, f):
    dung_nhan = s * r
    sai_nhan = (1 - s) * f
    duoc_nhan = dung_nhan + sai_nhan
    trong = (1 - duoc_nhan) ** N
    dung = (1 - trong) * dung_nhan / duoc_nhan
    sai = (1 - trong) * sai_nhan / duoc_nhan
    return dung, sai, trong

def so_lan_can(muc, s, r, f):
    tran = s * r / (s * r + (1 - s) * f)
    if muc >= tran:
        return None
    N = 1
    while ket_qua(N, s, r, f)[0] < muc:
        N += 1
    return N

for N in [1, 16, 64]:
    dung, sai, trong = ket_qua(N, 0.1, 0.9, 0.05)
    print(f'N = {N}: đúng {dung:.3f}, sai {sai:.3f}, trống {trong:.3f}')
print('đuổi kịp mô hình lớn đúng 50%:', so_lan_can(0.5, 0.1, 0.9, 0.05), 'lần')
print('đuổi kịp mô hình lớn đúng 70%:', so_lan_can(0.7, 0.1, 0.9, 0.05))
#% checks
def check_mot_lan():
    "Một lần thử"
    v = ket_qua(1, 0.2, 0.8, 0.1)
    assert v is not None and v is not ... and len(v) == 3, 'ket_qua phải trả về ba số: nộp đúng, nộp sai, bỏ trống.'
    assert all(x is not ... and x is not None for x in v), 'Vẫn còn chỗ `...` trong ket_qua. Hãy điền từ trên xuống: hai loại câu được nhận, rồi bỏ trống, rồi chia phần còn lại.'
    dung, sai, trong = v
    assert not gan(sai, 0.1), 'Nộp sai đang bằng đúng f. Muốn có câu sai được nhận thì trước hết mô hình phải viết sai, với xác suất 1 − s.'
    assert not gan(trong, 0.8), 'Bỏ trống không phải là "mô hình viết sai". Câu sai vẫn có thể lọt, và câu đúng vẫn có thể bị loại.'
    assert gan(dung, 0.16) and gan(sai, 0.08) and gan(trong, 0.76), f'Với N = 1, s = 0,2, r = 0,8, f = 0,1 phải được 0,16; 0,08; 0,76. Hàm đang cho {so(dung)}; {so(sai)}; {so(trong)}.'

def check_nhieu_lan():
    "Nhiều lần thử"
    dung, sai, trong = ket_qua(8, 0.2, 0.8, 0.1)
    tong = dung + sai + trong
    assert not gan(dung, 1 - 0.8 ** 8, 1e-6), 'Nộp đúng đang bằng khả năng có ít nhất một câu đúng. Đó là khi có người chấm hoàn hảo; ở đây ta bốc trong đống được nhận, có cả câu sai.'
    assert not gan(dung, 1 - 0.84 ** 8, 1e-6), 'Bạn tính khả năng có ít nhất một câu đúng được nhận. Trong đống được nhận có thể còn câu sai, và ta bốc ngẫu nhiên một câu.'
    assert gan(tong, 1), f'Ba xác suất cộng lại được {so(tong)}, phải bằng 1. Mỗi lần chỉ xảy ra đúng một trong ba chuyện.'
    assert gan(trong, 0.76 ** 8), f'Bỏ trống phải là cả 8 lần đều không được nhận, khoảng 0,111. Hàm đang cho {so(trong)}.'
    assert gan(dung / sai, 2), 'Tỉ số nộp đúng trên nộp sai phải giống như ở một lần thử (0,16 trên 0,08). Thử thêm không đổi tỉ số ấy.'

def check_so_lan():
    "Số lần cần"
    n = so_lan_can(0.4, 0.2, 0.8, 0.1)
    assert n is not None and n is not ..., 'so_lan_can(0,4; ...) chưa trả về số nào. Trần ở đây là 2/3, nên mức 0,4 đạt được.'
    assert n != 3, 'Bạn dừng sớm một lần. Với 3 lần, nộp đúng mới khoảng 0,374, chưa tới 0,4.'
    assert n == 4, f'Cần 4 lần để nộp đúng từ 0,4 trở lên, hàm đang trả về {n}.'

def check_tran():
    "Vượt trần"
    try:
        n = so_lan_can(0.75, 0.2, 0.8, 0.1)
    except (OverflowError, ZeroDivisionError, ValueError):
        raise AssertionError('Hàm báo lỗi khi mức đòi hỏi cao hơn trần. Hãy so muc với trần trước khi tính.')
    assert n is None, f'Trần là 2/3 nên mức 0,75 không số lần nào đạt được. Hàm phải trả về None, đang trả về {n}.'
    n = so_lan_can(0.75, 0.2, 0.8, 0.01)
    assert n == 9, f'Khi hạ f xuống 0,01, trần lên khoảng 0,95 và mức 0,75 cần 9 lần. Hàm đang trả về {n}.'
#% note
# Đuổi kịp mức 50% chỉ cần 10 lần, còn mức 70% thì không số lần nào đủ. Thử gọi lại với `f = 0.02`: trần lên $0{,}833$ và câu trả lời thành một con số. Tiền đổ vào bộ chấm mở được cánh cửa mà tiền đổ vào lượt thử không mở được.
#% wrong | có người chấm hoàn hảo
def ket_qua(N, s, r, f):
    if N == 1:
        return s * r, (1 - s) * f, 1 - s * r - (1 - s) * f
    return 1 - (1 - s) ** N, 0.0, (1 - s) ** N
def so_lan_can(muc, s, r, f):
    return 1
#% wrong | Trong đống được nhận có thể còn câu sai
def ket_qua(N, s, r, f):
    g, b = s * r, (1 - s) * f
    return 1 - (1 - g) ** N, 1 - (1 - b) ** N, (1 - g - b) ** N
def so_lan_can(muc, s, r, f):
    return 1
#% wrong | trước hết mô hình phải viết sai
def ket_qua(N, s, r, f):
    g, b = s * r, f
    trong = (1 - g - b) ** N
    return (1 - trong) * g / (g + b), (1 - trong) * b / (g + b), trong
def so_lan_can(muc, s, r, f):
    return 1
#% wrong | phải trả về None
def ket_qua(N, s, r, f):
    g, b = s * r, (1 - s) * f
    trong = (1 - g - b) ** N
    return (1 - trong) * g / (g + b), (1 - trong) * b / (g + b), trong
def so_lan_can(muc, s, r, f):
    for N in range(1, 1000):
        if ket_qua(N, s, r, f)[0] >= muc:
            return N
    return 1000

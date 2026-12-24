#: AG5.4 | 10 phút | Tính công của từng bước bằng TD error
#
# Viết hàm `cong_tung_buoc` cho một quỹ đạo bất kỳ: $\delta_t=r_t+\gamma V(s_{t+1})-V(s_t)$. Lần này phần thưởng có thể xuất hiện ở giữa đường, không chỉ ở cuối.
#
# Có một chỗ cần để ý: sau bước cuối cùng, episode đã hết. Không còn chỗ nào để tới nữa, nên giá trị của "chỗ mới tới" bằng 0.
#% starter
V = {"gốc": 0.225, "đúng file": 0.5, "nhầm file": 0.0}

def cong_tung_buoc(trang_thai, thuong, V, gamma):
    # trang_thai[t]: nơi agent đứng trước khi làm bước t
    # thuong[t]: phần thưởng nhận ngay sau bước t
    cong = []
    for t in range(len(thuong)):
        # 1. Tìm giá trị của chỗ mới tới. Bước cuối thì sao?
        # 2. Tính delta của bước t rồi thêm vào danh sách.
        ...
    return cong

print("lần 1, sửa đúng:", cong_tung_buoc(["gốc", "đúng file"], [0, 1], V, 0.9))
print("lần 2, sửa sai: ", cong_tung_buoc(["gốc", "đúng file"], [0, 0], V, 0.9))
print("lần 3, nhầm file:", cong_tung_buoc(["gốc", "nhầm file"], [0, 0], V, 0.9))
#% solution
V = {"gốc": 0.225, "đúng file": 0.5, "nhầm file": 0.0}

def cong_tung_buoc(trang_thai, thuong, V, gamma):
    cong = []
    for t in range(len(thuong)):
        con_buoc = t + 1 < len(trang_thai)
        gia_tri_moi = V[trang_thai[t + 1]] if con_buoc else 0
        cong.append(thuong[t] + gamma * gia_tri_moi - V[trang_thai[t]])
    return cong

print("lần 1, sửa đúng:", cong_tung_buoc(["gốc", "đúng file"], [0, 1], V, 0.9))
print("lần 2, sửa sai: ", cong_tung_buoc(["gốc", "đúng file"], [0, 0], V, 0.9))
print("lần 3, nhầm file:", cong_tung_buoc(["gốc", "nhầm file"], [0, 0], V, 0.9))
#% checks
_V = {"a": .3, "b": .4, "c": .6}

def _goi(tt, th):
    try:
        d = cong_tung_buoc(list(tt), list(th), dict(_V), .9)
    except IndexError:
        raise AssertionError('Ở bước cuối, bạn đang tìm trạng thái kế tiếp mà không còn trạng thái nào. Hãy xử lý riêng bước cuối: chỗ mới tới có giá trị 0.')
    assert d is not None and d is not ... and len(d) == len(th), f'Quỹ đạo có {len(th)} bước nên cần đúng {len(th)} số. Hãy điền vào chỗ `...` trong vòng lặp.'
    return [float(x) for x in d]

def check_buoc_cuoi():
    "Bước cuối cùng"
    d = _goi("c", [1])
    assert not gan(d, [1]), 'Bước cuối đang được trọn 1 điểm. Bạn còn phải trừ giá trị của chỗ vừa rời đi: từ đó vốn đã hay thành công rồi.'
    assert not gan(d, [.94]), 'Ở bước cuối, bạn vẫn cộng giá trị của một trạng thái. Episode đã hết, chỗ mới tới có giá trị 0.'
    assert not gan(d, [-.4]), 'Dấu đang bị ngược. Công của bước là cái nhận được trừ đi giá trị của chỗ vừa rời.'
    assert gan(d, [.4]), f'Thưởng 1, rời khỏi chỗ có giá trị 0,6 thì công là 0,4. Hàm đang cho {so(d[0])}.'

def check_ca_quy_dao():
    "Các bước ở giữa"
    d = _goi("abc", [0, .1, 1])
    assert not gan(d, [.1, .3, .4]), 'Giá trị của chỗ mới tới chưa được nhân với gamma. Nó còn cách một bước nên phải chiết khấu.'
    assert not gan(d, [.06, .14, .4]), 'Bước thứ hai có thưởng 0,1 ngay giữa đường mà bạn chưa cộng vào. Phần thưởng không chỉ đến ở bước cuối.'
    assert not gan(d, [.6, .6, .4]), 'Bạn đang lấy tổng phần thưởng từ bước này tới hết quỹ đạo. Như thế may rủi của các bước sau lại dồn vào bước này.'
    assert not gan(d, [-.06, -.24, -.4]), 'Dấu đang bị ngược: hãy lấy chỗ mới tới trừ chỗ vừa rời đi.'
    assert gan(d, [.06, .24, .4]), f'Ba bước phải được 0,06; 0,24; 0,4. Hàm đang cho {"; ".join(so(x) for x in d)}.'

def check_buoc_sau_hong():
    "Bước tốt không bị phạt oan"
    tot, hong = _goi("ac", [0, 1]), _goi("ac", [0, 0])
    assert gan(tot[0], hong[0]), 'Bước đầu giống hệt nhau ở hai lần chạy mà nhận hai số khác nhau. Có phải bạn đã dùng kết quả cuối để chấm bước đầu?'
    assert hong[0] > 0 > hong[1], 'Khi bước sau hỏng, bước đầu vẫn phải dương và chỉ bước hỏng mang số âm.'
#% note
# Ở lần 2, bước mở đúng file vẫn được $+0{,}225$, còn cú sửa sai gánh trọn $-0{,}5$. Tội đã rơi đúng chỗ ngay trong một lần chạy, miễn là $V$ đáng tin.
#% wrong | Hãy xử lý riêng bước cuối
def cong_tung_buoc(trang_thai, thuong, V, gamma):
    return [thuong[t] + gamma * V[trang_thai[t + 1]] - V[trang_thai[t]] for t in range(len(thuong))]
#% wrong | chưa được nhân với gamma
def cong_tung_buoc(trang_thai, thuong, V, gamma):
    gia_tri = [V[s] for s in trang_thai] + [0]
    return [thuong[t] + gia_tri[t + 1] - gia_tri[t] for t in range(len(thuong))]
#% wrong | trọn 1 điểm
def cong_tung_buoc(trang_thai, thuong, V, gamma):
    gia_tri = [V[s] for s in trang_thai] + [0]
    return [thuong[t] + gamma * gia_tri[t + 1] for t in range(len(thuong))]
#% wrong | chưa cộng vào
def cong_tung_buoc(trang_thai, thuong, V, gamma):
    cong = []
    for t in range(len(thuong)):
        moi = gamma * V[trang_thai[t + 1]] if t + 1 < len(thuong) else thuong[t]
        cong.append(moi - V[trang_thai[t]])
    return cong
#% wrong | may rủi của các bước sau
def cong_tung_buoc(trang_thai, thuong, V, gamma):
    cong = []
    for t in range(len(thuong)):
        R = sum(gamma ** (k - t) * thuong[k] for k in range(t, len(thuong)))
        cong.append(R - V[trang_thai[t]])
    return cong

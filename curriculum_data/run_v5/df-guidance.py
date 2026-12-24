#: DF7.5 | 12 phút | Chỉ bật guidance ở khoảng giữa
#
# Viết hàm trả về score dùng để đi một bước ở mức nhiễu `sigma`. `mang(x, sigma, c)` cho score của mô hình; đưa `c=None` vào thì được score không điều kiện.
#
# - Khi `sigma` nằm trong khoảng `(thap, cao)`, dùng guidance theo ký hiệu của bài: $s(x)+w\,(s(x\mid c)-s(x))$.
# - Ngoài khoảng ấy, tắt guidance và dùng score có điều kiện như bình thường. Ở đây chỉ được gọi mạng **một lần**, vì tiết kiệm lượt gọi là nửa lý do để tắt.
#% starter
import math

so_lan_goi = 0

def mang(x, sigma, c):
    "Score chính xác của hai lớp trong bài, tâm ở -1 và +1. c là +1, -1 hoặc None."
    global so_lan_goi
    so_lan_goi += 1
    v = 0.5 ** 2 + sigma ** 2
    if c is None:
        p = 1 / (1 + math.exp(-2 * x / v))      # khả năng thuộc lớp +1
        return (2 * p - 1 - x) / v
    return (c - x) / v

def score_guidance(mang, x, sigma, c, w, khoang):
    thap, cao = khoang
    # Ngoài khoảng: gọi mạng một lần là đủ.
    # Trong khoảng: cần hai score, rồi kéo dài phần chênh.
    return ...

print("trong khoảng:", score_guidance(mang, 0.0, 1.0, +1, 4, (0.3, 3)))
print("ngoài khoảng:", score_guidance(mang, 0.0, 9.0, +1, 4, (0.3, 3)))

so_lan_goi = 0
for i in range(20):
    sigma = 10 * 0.001 ** (i / 19)              # 20 mức nhiễu, từ 10 xuống 0,01
    score_guidance(mang, 0.0, sigma, +1, 4, (0.3, 3))
print("20 bước tốn", so_lan_goi, "lượt gọi mạng")
#% solution
import math

so_lan_goi = 0

def mang(x, sigma, c):
    "Score chính xác của hai lớp trong bài, tâm ở -1 và +1. c là +1, -1 hoặc None."
    global so_lan_goi
    so_lan_goi += 1
    v = 0.5 ** 2 + sigma ** 2
    if c is None:
        p = 1 / (1 + math.exp(-2 * x / v))      # khả năng thuộc lớp +1
        return (2 * p - 1 - x) / v
    return (c - x) / v

def score_guidance(mang, x, sigma, c, w, khoang):
    thap, cao = khoang
    co_dk = mang(x, sigma, c)
    if not thap < sigma < cao:
        return co_dk
    khong_dk = mang(x, sigma, None)
    return khong_dk + w * (co_dk - khong_dk)

print("trong khoảng:", score_guidance(mang, 0.0, 1.0, +1, 4, (0.3, 3)))
print("ngoài khoảng:", score_guidance(mang, 0.0, 9.0, +1, 4, (0.3, 3)))

so_lan_goi = 0
for i in range(20):
    sigma = 10 * 0.001 ** (i / 19)              # 20 mức nhiễu, từ 10 xuống 0,01
    score_guidance(mang, 0.0, sigma, +1, 4, (0.3, 3))
print("20 bước tốn", so_lan_goi, "lượt gọi mạng")
#% checks
def _thu(sigma, w=4):
    goi = []
    def mang_gia(x, sigma, c=None):
        goi.append(c)
        assert gan(x, .7) and c in (None, 'mèo'), 'Bạn đang đưa nhầm đối số vào `mang`. Thứ tự là x, sigma, rồi điều kiện c hoặc None.'
        return .3 if c is None else 1.
    return score_guidance(mang_gia, .7, sigma, 'mèo', w, (.5, 2.)), goi

def check_trong_khoang():
    "Trong khoảng: kéo dài phần chênh"
    s, _ = _thu(1.)
    assert s is not None and s is not ..., 'Hàm chưa trả về score. Hãy điền vào chỗ `...`.'
    assert not gan(s, 3.8), 'Bạn được 3,8. Đó là quy ước của bài gốc, (1 + w) nhân score có điều kiện trừ w nhân score kia. Trong bài này, w = 1 phải cho đúng score có điều kiện.'
    assert not gan(s, -1.8), 'Phần chênh đang ngược chiều. Hãy lấy score có điều kiện trừ score không điều kiện, để đi về phía điều kiện.'
    assert not gan(s, 2.8), 'Bạn mới có phần chênh nhân w. Còn phải cộng vào điểm xuất phát là score không điều kiện.'
    assert not gan(s, 4.3) and not gan(s, 4), 'Bạn nhân w với cả score có điều kiện. Thứ được phóng to chỉ là phần chênh giữa hai score.'
    assert not gan(s, 1), 'Trong khoảng mà hàm vẫn trả về score có điều kiện, tức guidance chưa bật. Hãy xem lại điều kiện so sánh sigma.'
    assert gan(s, 3.1), f'Hai score là 0,3 và 1, w = 4 thì phải ra 3,1. Hàm đang cho {so(s)}.'

def check_ngoai_khoang():
    "Ngoài khoảng: tắt guidance"
    for sigma, ten in ((5., 'cao hơn'), (.1, 'thấp hơn')):
        s, _ = _thu(sigma)
        assert s is not None and s is not ..., f'Khi sigma {ten} khoảng đã cho, hàm không trả về gì.'
        assert not gan(s, 3.1), f'Mức nhiễu {ten} khoảng đã cho mà guidance vẫn bật. Phải kiểm tra cả hai đầu.'
        assert not gan(s, .3), 'Ngoài khoảng, bạn trả về score không điều kiện. Như vậy là bỏ luôn câu prompt. Tắt guidance tương ứng với w = 1, không phải w = 0.'
        assert not gan(s, 0), 'Ngoài khoảng, bạn trả về 0. Khi đó mẫu sẽ không được khử nhiễu ở các bước này.'
        assert gan(s, 1), f'Ngoài khoảng phải trả về đúng score có điều kiện là 1. Hàm đang cho {so(s)}.'

def check_so_lan_goi():
    "Đếm lượt gọi mạng"
    _, goi = _thu(1.)
    assert len(goi) == 2, f'Trong khoảng, một bước cần đúng 2 lượt gọi mạng, bạn đang gọi {len(goi)}. Hãy cất kết quả vào biến rồi dùng lại.'
    _, goi = _thu(5.)
    assert len(goi) == 1, f'Ngoài khoảng, bạn gọi mạng {len(goi)} lần. Kết quả thì đúng nhưng không tiết kiệm được gì. Chỉ gọi nhánh không điều kiện khi thật sự cần.'
#% note
# Bật ở mọi bước thì 20 bước tốn 40 lượt. Với khoảng này chỉ còn 26 lượt, và hai đầu tránh được chuyện mất đa dạng bố cục lẫn việc đẩy vô ích. Con số $w$ không hề xuất hiện trong phép đếm.
#% wrong | quy ước của bài gốc
def score_guidance(mang, x, sigma, c, w, khoang):
    co = mang(x, sigma, c)
    if not khoang[0] < sigma < khoang[1]:
        return co
    return (1 + w) * co - w * mang(x, sigma, None)
#% wrong | không phải w = 0
def score_guidance(mang, x, sigma, c, w, khoang):
    khong = mang(x, sigma, None)
    if not khoang[0] < sigma < khoang[1]:
        return khong
    return khong + w * (mang(x, sigma, c) - khong)
#% wrong | không tiết kiệm được gì
def score_guidance(mang, x, sigma, c, w, khoang):
    co, khong = mang(x, sigma, c), mang(x, sigma, None)
    if not khoang[0] < sigma < khoang[1]:
        w = 1
    return khong + w * (co - khong)
#% wrong | Phải kiểm tra cả hai đầu
def score_guidance(mang, x, sigma, c, w, khoang):
    co = mang(x, sigma, c)
    if sigma > khoang[1]:
        return co
    khong = mang(x, sigma, None)
    return khong + w * (co - khong)

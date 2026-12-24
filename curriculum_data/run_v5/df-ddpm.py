#: DF2.3 | 12 phút | Đi ngược một bước bằng hai lời khuyên
#
# Viết hàm trả về trung bình và phương sai của $x_{t-1}$ khi biết $x_0$ và $x_t$. Đừng dùng công thức có sẵn, hãy ghép hai lời khuyên như trong bài:
#
# - Người biết điểm xuất phát nói: quanh $\sqrt{\bar\alpha_{t-1}}\,x_0$, với phương sai $1-\bar\alpha_{t-1}$.
# - Người biết chỗ đang đứng nói: quanh $x_t/\sqrt{1-\beta}$, với phương sai $\beta/(1-\beta)$.
#
# Độ chính xác là nghịch đảo của phương sai. Hàm này chỉ dùng cho các bước từ 2 trở lên, nên cả hai phương sai đều lớn hơn 0.
#% starter
import math

def buoc_nguoc(x0, xt, ab_truoc, beta):
    # 1. Trung tâm và phương sai theo từng lời khuyên.
    # 2. Đổi hai phương sai thành hai độ chính xác.
    # 3. Trung bình có trọng số, và phương sai sau khi gộp.
    trung_binh, phuong_sai = ..., ...
    return trung_binh, phuong_sai

print("ví dụ trong bài:", buoc_nguoc(1.0, 0.4, 0.90, 0.20))
print("lúc mới sinh:   ", buoc_nguoc(1.0, 0.4, 0.01, 0.02))
print("lúc gần xong:   ", buoc_nguoc(1.0, 0.4, 0.999, 0.02))
#% solution
import math

def buoc_nguoc(x0, xt, ab_truoc, beta):
    tam_1, ps_1 = math.sqrt(ab_truoc) * x0, 1 - ab_truoc
    tam_2, ps_2 = xt / math.sqrt(1 - beta), beta / (1 - beta)
    cx_1, cx_2 = 1 / ps_1, 1 / ps_2
    trung_binh = (cx_1 * tam_1 + cx_2 * tam_2) / (cx_1 + cx_2)
    phuong_sai = 1 / (cx_1 + cx_2)
    return trung_binh, phuong_sai

print("ví dụ trong bài:", buoc_nguoc(1.0, 0.4, 0.90, 0.20))
print("lúc mới sinh:   ", buoc_nguoc(1.0, 0.4, 0.01, 0.02))
print("lúc gần xong:   ", buoc_nguoc(1.0, 0.4, 0.999, 0.02))
#% checks
import math as _m

def _goi(*a):
    ra = buoc_nguoc(*a)
    assert isinstance(ra, (tuple, list)) and len(ra) == 2, 'Hàm phải trả về hai số: trung bình và phương sai.'
    assert ra[0] is not ... and ra[1] is not ..., 'Hàm chưa tính gì cả. Hãy thay hai chỗ `...`.'
    return float(ra[0]), float(ra[1])

def check_phuong_sai():
    "Gộp hai lời khuyên thì chắc hơn"
    _, v = _goi(1., .4, .8, .1)
    p1, p2 = .2, .1 / .9
    assert not gan(v, p1 + p2, 1e-4), 'Bạn cộng hai phương sai, nên kết quả kém chắc hơn cả hai nguồn. Thứ cộng được là độ chính xác.'
    assert not gan(v, (p1 + p2) / 2, 1e-4), 'Bạn lấy trung bình hai phương sai. Nghe thêm một nguồn thì phải chắc hơn nguồn tốt nhất, không phải lưng chừng.'
    assert not gan(v, 14, 1e-3), 'Bạn được 14. Đó là độ chính xác sau khi gộp, còn phải lấy nghịch đảo để về phương sai.'
    assert not gan(v, 1 / 15, 1e-4), 'Lời khuyên thứ hai đang có phương sai bằng beta. Khi chia x_t cho căn của 1 − beta, nhiễu cũng phồng lên, nên phương sai là beta chia cho 1 − beta.'
    assert not gan(v, 1 / (1 / .8 + 9), 1e-4), 'Phương sai của lời khuyên thứ nhất là 1 − ab_truoc, bạn đang dùng ab_truoc.'
    assert gan(v, 1 / 14, 1e-4), f'Hai độ chính xác là 5 và 9, nên phương sai phải là 1/14, khoảng 0,0714. Hàm đang cho {so(v)}.'

def check_trung_binh():
    "Tin bên nào chắc hơn"
    m, _ = _goi(2., -1., .8, .1)
    t1, t2 = _m.sqrt(.8) * 2, -1 / _m.sqrt(.9)
    dung = (5 * t1 + 9 * t2) / 14
    assert not gan(m, (t1 + t2) / 2, 1e-4), 'Bạn chia đều cho hai lời khuyên. Bên có phương sai nhỏ hơn phải được tin nhiều hơn.'
    assert not gan(m, (.2 * t1 + t2 / 9) / (.2 + 1 / 9), 1e-4), 'Bạn dùng phương sai làm trọng số, nên bên mù mờ hơn lại được tin nhiều hơn. Trọng số là độ chính xác.'
    assert not gan(m, (10 - 9 * 1 / _m.sqrt(.9)) / 14, 1e-4), 'Lời khuyên thứ nhất phải là x0 đã mờ đi, tức nhân với căn của ab_truoc.'
    assert not gan(m, (5 * t1 - 9) / 14, 1e-4), 'Lời khuyên thứ hai phải suy ngược từ x_t, tức chia cho căn của 1 − beta.'
    assert not gan(m, 5 * t1 + 9 * t2, 1e-4), 'Bạn quên chia cho tổng hai trọng số.'
    assert gan(m, dung, 1e-4), f'Với x0 = 2, x_t = -1 thì trung bình phải là {so(dung)}. Hàm đang cho {so(m)}.'

def check_cong_thuc_ddpm():
    "Khớp với công thức của DDPM"
    for x0, xt, truoc, beta in [(1., .4, .9, .2), (-.5, 1.2, .3, .05), (.7, .1, .97, .01)]:
        nay = truoc * (1 - beta)
        m = (_m.sqrt(truoc) * beta * x0 + _m.sqrt(1 - beta) * (1 - truoc) * xt) / (1 - nay)
        v = beta * (1 - truoc) / (1 - nay)
        assert gan(_goi(x0, xt, truoc, beta), [m, v], 1e-6), f'Khi ab_truoc = {so(truoc)} và beta = {so(beta)}, kết quả phải là {so(m)} và {so(v)}. Có con số nào bạn gõ thẳng vào hàm không?'
#% note
# Ba dòng in ra kể lại cả quá trình sinh ảnh. Lúc mới sinh, trung bình gần như đứng ở $x_t$ vì lời khuyên từ $x_0$ còn rất mơ hồ. Lúc gần xong, nó dính sát vào $x_0$. Không ai lập trình sự chuyển giao ấy, nó tự có trong hai độ chính xác.
#% wrong | Bạn cộng hai phương sai
import math
def buoc_nguoc(x0, xt, ab_truoc, beta):
    a, b = 1 - ab_truoc, beta / (1 - beta)
    return (math.sqrt(ab_truoc) * x0 / a + xt / math.sqrt(1 - beta) / b) / (1 / a + 1 / b), a + b
#% wrong | nhiễu cũng phồng lên
import math
def buoc_nguoc(x0, xt, ab_truoc, beta):
    a, b = 1 / (1 - ab_truoc), 1 / beta
    return (a * math.sqrt(ab_truoc) * x0 + b * xt / math.sqrt(1 - beta)) / (a + b), 1 / (a + b)
#% wrong | Bạn dùng phương sai làm trọng số
import math
def buoc_nguoc(x0, xt, ab_truoc, beta):
    a, b = 1 - ab_truoc, beta / (1 - beta)
    return (a * math.sqrt(ab_truoc) * x0 + b * xt / math.sqrt(1 - beta)) / (a + b), 1 / (1 / a + 1 / b)
#% wrong | tức nhân với căn của ab_truoc
import math
def buoc_nguoc(x0, xt, ab_truoc, beta):
    a, b = 1 / (1 - ab_truoc), (1 - beta) / beta
    return (a * x0 + b * xt / math.sqrt(1 - beta)) / (a + b), 1 / (a + b)

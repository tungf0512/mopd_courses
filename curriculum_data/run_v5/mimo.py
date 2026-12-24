#: 7.10 | 15 phút | Khi nào phần thưởng thắng teacher?
#
# Ở mục 7.10, student đứng ở $(0{,}5;\,0{,}5)$ và hướng học đổi khi $\alpha$ vượt $\ln4$. Giờ cho student đứng ở chỗ khác: xác suất chọn A là `p`, chọn B là `1 - p`. Teacher cho `q = (qA, qB)`, phần thưởng là `R = (RA, RB)`.
#
# Lực đẩy lên logit $z$ của A gồm hai phần, đều có chung thừa số $p(1-p)$:
#
# - Teacher: $p(1-p)\,\big[\log(q_A/p)-\log(q_B/(1-p))\big]$.
# - Phần thưởng: $p(1-p)\,(R_A-R_B)$, nhân với $\alpha$.
#
# Viết `luc_day(p, q, R, alpha)` trả về tổng hai phần, rồi `nguong_alpha(p, q, R)` trả về giá trị $\alpha$ làm tổng bằng 0.
#% starter
import math

def luc_day(p, q, R, alpha):
    qA, qB = q
    RA, RB = R
    # 1. Lực từ teacher: thừa số chung nhân với hiệu hai log tỉ số teacher trên student.
    # 2. Lực từ phần thưởng: thừa số chung nhân với hiệu phần thưởng.
    # 3. Trả về lực teacher cộng alpha nhân lực phần thưởng.
    return ...

def nguong_alpha(p, q, R):
    # 3. Tìm alpha để luc_day bằng 0. Gợi ý: luc_day tuyến tính theo alpha.
    return ...

print(luc_day(0.5, (0.8, 0.2), (0, 1), 0))
print(nguong_alpha(0.5, (0.8, 0.2), (0, 1)))
#% solution
import math

def luc_day(p, q, R, alpha):
    qA, qB = q
    RA, RB = R
    chung = p * (1 - p)
    teacher = chung * (math.log(qA / p) - math.log(qB / (1 - p)))
    thuong = chung * (RA - RB)
    return teacher + alpha * thuong

def nguong_alpha(p, q, R):
    teacher = luc_day(p, q, R, 0)
    thuong = luc_day(p, q, R, 1) - teacher
    return -teacher / thuong

print(luc_day(0.5, (0.8, 0.2), (0, 1), 0))
print(nguong_alpha(0.5, (0.8, 0.2), (0, 1)))
#% checks
def check_teacher():
    "Lực từ teacher"
    x = luc_day(0.4, (0.8, 0.2), (0, 1), 0)
    assert x is not None and x is not ..., 'Hàm chưa trả về số nào. Hãy điền bước 1 và 2.'
    assert not gan(x, math.log(6), 1e-6), 'Lực từ teacher đang là ln 6 ≈ 1,79. Bạn quên nhân với thừa số chung p(1 − p).'
    assert not gan(x, 0.24 * math.log(4), 1e-6), 'Bạn đã lấy log của xác suất teacher, chưa chia cho xác suất của student. Tín hiệu teacher là log của tỉ số teacher trên student.'
    assert gan(x, 0.24 * math.log(6), 1e-6), f'Với p = 0,4, lực từ teacher phải khoảng 0,43. Hàm đang cho {so(x)}.'

def check_tron():
    "Trộn hai tín hiệu"
    x = luc_day(0.4, (0.8, 0.2), (0, 1), 1)
    assert not gan(x, 0.24 * math.log(6) + 0.24, 1e-6), 'Phần thưởng đang đẩy về phía A, trong khi B mới là lựa chọn được thưởng. Kiểm lại dấu của hiệu phần thưởng.'
    assert gan(x, 0.24 * math.log(6) - 0.24, 1e-6), f'Với alpha = 1, tổng lực phải khoảng 0,19. Hàm đang cho {so(x)}.'

def check_nguong():
    "Ngưỡng đổi hướng"
    a = nguong_alpha(0.4, (0.8, 0.2), (0, 1))
    assert a is not None and a is not ..., 'Hàm `nguong_alpha` chưa trả về số nào. Hãy điền bước 3.'
    assert not gan(a, -math.log(6), 1e-6), 'Ngưỡng đang âm. Alpha làm tổng bằng 0 là lực teacher chia cho độ lớn lực phần thưởng; kiểm lại dấu.'
    assert gan(a, math.log(6), 1e-6), f'Với p = 0,4, ngưỡng phải là ln 6 ≈ 1,79. Hàm đang cho {so(a)}.'
    b = nguong_alpha(0.4, (0.8, 0.2), (0, 2))
    assert gan(b, math.log(6) / 2, 1e-6), f'Nhân đôi phần thưởng thì ngưỡng phải giảm một nửa, còn khoảng 0,9. Hàm đang cho {so(b)}.'
#% note
# Thừa số $p(1-p)$ triệt tiêu nên ngưỡng chỉ còn phụ thuộc vào tỉ số giữa teacher và student. Thử `p = 0.8`: student đã khớp teacher, ngưỡng bằng 0, và chỉ cần một chút phần thưởng là đủ kéo nó về phía B.
#% wrong | quên nhân với thừa số chung
import math
def luc_day(p, q, R, alpha):
    qA, qB = q
    RA, RB = R
    return (math.log(qA / p) - math.log(qB / (1 - p))) + alpha * (RA - RB)
def nguong_alpha(p, q, R):
    return luc_day(p, q, R, 0) / (luc_day(p, q, R, 0) - luc_day(p, q, R, 1))
#% wrong | chưa chia cho xác suất của student
import math
def luc_day(p, q, R, alpha):
    qA, qB = q
    RA, RB = R
    chung = p * (1 - p)
    return chung * (math.log(qA) - math.log(qB)) + alpha * chung * (RA - RB)
def nguong_alpha(p, q, R):
    return luc_day(p, q, R, 0) / (luc_day(p, q, R, 0) - luc_day(p, q, R, 1))
#% wrong | Kiểm lại dấu của hiệu phần thưởng
import math
def luc_day(p, q, R, alpha):
    qA, qB = q
    RA, RB = R
    chung = p * (1 - p)
    return chung * (math.log(qA / p) - math.log(qB / (1 - p))) + alpha * chung * (RB - RA)
def nguong_alpha(p, q, R):
    return 1.0

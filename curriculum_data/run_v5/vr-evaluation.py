#: VR6.2 | 10 phút | Đề phải dễ tới đâu thì phần thưởng mới sạch?
#
# Một bộ chấm có recall $r$ và tỉ lệ nhận nhầm $f$. Precision của nó không cố định, mà tùy vào tỉ lệ câu đúng ban đầu $\pi=P(C)$:
#
# $$P(C\mid V)=\frac{r\pi}{r\pi+f(1-\pi)}$$
#
# Viết hai hàm:
#
# - `precision(r, f, pi)` tính công thức trên.
# - `ti_le_dung_toi_thieu(r, f, muc_tieu)` trả về $\pi$ nhỏ nhất để precision đạt `muc_tieu`. Bạn có thể giải phương trình bằng tay, hoặc dò bằng chia đôi khoảng $[0,1]$ nhờ `precision` tăng theo $\pi$.
#% starter
def precision(r, f, pi):
    # 1. Tử số: các câu đúng được nhận. Mẫu số: mọi câu được nhận.
    return ...

def ti_le_dung_toi_thieu(r, f, muc_tieu):
    # 2. Tìm pi để precision(r, f, pi) bằng muc_tieu.
    return ...

print(precision(0.9, 0.05, 0.1))
print(precision(0.9, 0.05, 0.01))
print(ti_le_dung_toi_thieu(0.9, 0.05, 0.9))
#% solution
def precision(r, f, pi):
    dung_duoc_nhan = r * pi
    sai_duoc_nhan = f * (1 - pi)
    return dung_duoc_nhan / (dung_duoc_nhan + sai_duoc_nhan)

def ti_le_dung_toi_thieu(r, f, muc_tieu):
    # Từ r·pi = P·(r·pi + f·(1 − pi)) suy ra pi.
    return muc_tieu * f / (r * (1 - muc_tieu) + muc_tieu * f)

print(precision(0.9, 0.05, 0.1))
print(precision(0.9, 0.05, 0.01))
print(ti_le_dung_toi_thieu(0.9, 0.05, 0.9))
#% checks
def check_precision():
    "Precision theo tỉ lệ câu đúng"
    x = precision(0.8, 0.1, 0.2)
    assert x is not None and x is not ..., 'Hàm `precision` chưa trả về số nào. Hãy điền bước 1.'
    assert not gan(x, 0.9), 'Hàm cho 0,9, tức 1 trừ tỉ lệ nhận nhầm. Precision phải tính trên các câu được nhận, và cần biết tỉ lệ câu đúng ban đầu.'
    assert not gan(x, 0.8), 'Hàm cho 0,8, đúng bằng recall. Recall chia cho số câu đúng, precision chia cho số câu được nhận.'
    assert not gan(x, 0.16 / 0.26), 'Hàm cho khoảng 0,615: số câu sai được nhận phải là f nhân với phần câu sai 1 − π, bạn quên thừa số này.'
    assert gan(x, 2 / 3), f'Với r = 0,8, f = 0,1, π = 0,2, precision phải là 0,16 / 0,24 = 2/3. Hàm đang cho {so(x)}.'
    y = precision(0.9, 0.05, 0.01)
    assert gan(y, 2 / 13), f'Ví dụ trong bài: π = 1% phải cho 2/13, khoảng 0,1538. Hàm đang cho {so(y)}.'

def check_nguong():
    "Tỉ lệ câu đúng tối thiểu"
    p = ti_le_dung_toi_thieu(0.8, 0.1, 0.5)
    assert p is not None and p is not ..., 'Hàm `ti_le_dung_toi_thieu` chưa trả về số nào. Hãy điền bước 2.'
    assert not gan(p, 0.5), 'Hàm trả về đúng mục tiêu precision. Đề hỏi tỉ lệ câu đúng ban đầu π cần có để đạt mục tiêu ấy.'
    assert gan(precision(0.8, 0.1, p), 0.5, 1e-4), f'Với π = {so(p)}, precision là {so(precision(0.8, 0.1, p))}, chưa bằng 0,5. Kiểm lại phép giải hoặc vòng dò.'
    q = ti_le_dung_toi_thieu(0.9, 0.05, 0.9)
    assert gan(q, 1 / 3, 1e-4), f'Bộ chấm trong bài cần khoảng một phần ba số câu là đúng để precision đạt 90%. Hàm đang cho {so(q)}.'
#% note
# Bộ chấm chỉ nhận nhầm 5% vẫn cần một phần ba số câu trả lời là đúng thì phần thưởng mới sạch tới 90%. Ở những đề mô hình hiếm khi giải được, đó là điều kiện khó đạt.
#% wrong | 1 trừ tỉ lệ nhận nhầm
def precision(r, f, pi):
    return 1 - f
def ti_le_dung_toi_thieu(r, f, muc_tieu):
    return muc_tieu
#% wrong | quên thừa số này
def precision(r, f, pi):
    return r * pi / (r * pi + f)
def ti_le_dung_toi_thieu(r, f, muc_tieu):
    return muc_tieu * f / (r * (1 - muc_tieu))
#% wrong | Hàm trả về đúng mục tiêu
def precision(r, f, pi):
    return r * pi / (r * pi + f * (1 - pi))
def ti_le_dung_toi_thieu(r, f, muc_tieu):
    return muc_tieu

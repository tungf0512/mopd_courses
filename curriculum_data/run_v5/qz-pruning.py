#: QZ3.3 | 12 phút | Bỏ một nửa trọng số, được lợi bao nhiêu?
#
# Hai việc: tự viết Wanda cho cả một ma trận, rồi tính số bit thật sau khi tỉa.
#
# `W` có một hàng cho mỗi nơ-ron đầu ra, một cột cho mỗi đầu vào. `X` có một hàng cho mỗi đầu vào, một cột cho mỗi mẫu.
#
# - Viết `tia_wanda(W, X, bo)`: tính điểm $|w|\cdot\|x\|$ cho từng ô, rồi trong **mỗi hàng** của `W`, gán 0 cho `bo` ô có điểm thấp nhất. Trả về ma trận mới.
# - Viết `bit_that(bit, ti_le_bo)`: số bit trung bình cho mỗi ô, khi chỉ lưu giá trị của các ô còn lại và thêm một bit đánh dấu cho mọi ô.
#
# Cuối khung so Wanda với tỉa theo độ lớn trên bốn trọng số của bài.
#% starter
import numpy as np

def tia_wanda(W, X, bo):
    moi = np.array(W, dtype=float)
    # 1. Chuẩn của từng đầu vào (một số cho mỗi hàng của X).
    # 2. Điểm của từng ô.
    # 3. Trong mỗi hàng, tìm bo ô có điểm thấp nhất và gán 0.
    ...
    return moi

def bit_that(bit, ti_le_bo):
    # Giá trị của phần còn lại, cộng một bit đánh dấu cho mỗi ô.
    return ...

# Bốn đầu vào vuông góc nhau, chuẩn 0,2; 1; 2; 8.
dau = np.array([[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]]) / 2
X = np.array([[0.2], [1.0], [2.0], [8.0]]) * dau
W = np.array([[0.9, -0.5, 0.3, 0.1]])
theo_do_lon = np.array([[0.9, -0.5, 0.0, 0.0]])
theo_wanda = tia_wanda(W, X, 2)
for ten, moi in [('độ lớn', theo_do_lon), ('Wanda', theo_wanda)]:
    print(f'Tỉa theo {ten}: {moi[0]}, sai số đầu ra {np.sum(((W - moi) @ X) ** 2):.4f}')
for bit in [16, 8, 4]:
    print(f'{bit} bit, bỏ 50%: mỗi ô còn', bit_that(bit, 0.5), 'bit')
#% solution
import numpy as np

def tia_wanda(W, X, bo):
    moi = np.array(W, dtype=float)
    chuan = np.sqrt(np.sum(np.asarray(X) ** 2, axis=1))
    diem = np.abs(moi) * chuan
    for hang in range(len(moi)):
        thap = np.argsort(diem[hang])[:bo]
        moi[hang, thap] = 0.0
    return moi

def bit_that(bit, ti_le_bo):
    return bit * (1 - ti_le_bo) + 1

dau = np.array([[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]]) / 2
X = np.array([[0.2], [1.0], [2.0], [8.0]]) * dau
W = np.array([[0.9, -0.5, 0.3, 0.1]])
theo_do_lon = np.array([[0.9, -0.5, 0.0, 0.0]])
theo_wanda = tia_wanda(W, X, 2)
for ten, moi in [('độ lớn', theo_do_lon), ('Wanda', theo_wanda)]:
    print(f'Tỉa theo {ten}: {moi[0]}, sai số đầu ra {np.sum(((W - moi) @ X) ** 2):.4f}')
for bit in [16, 8, 4]:
    print(f'{bit} bit, bỏ 50%: mỗi ô còn', bit_that(bit, 0.5), 'bit')
#% checks
import numpy as np

def check_mot_hang():
    "Wanda trên một hàng"
    X = np.diag([0.5, 2.0, 6.0])
    W = np.array([[0.8, -0.4, 0.1]])
    v = tia_wanda(W, X, 1)
    assert v is not None and v is not ..., 'tia_wanda chưa trả về gì.'
    v = np.asarray(v, dtype=float)
    assert v.shape == (1, 3), f'Kết quả phải cùng kích thước với W, tức (1, 3), nhưng đang là {v.shape}.'
    assert not gan(v[0], [0.8, -0.4, 0.1]), 'Chưa trọng số nào bị gán 0. Bạn đã viết phần ở chỗ `...` chưa?'
    assert not gan(v[0], [0.8, -0.4, 0.0]), 'Bạn đã bỏ số nhỏ nhất, tức tỉa theo độ lớn. Wanda phải nhân thêm chuẩn của đầu vào.'
    assert not gan(v[0], [0.8, 0.0, 0.1]), 'Số −0,4 bị bỏ vì điểm của nó âm. Điểm phải dùng trị tuyệt đối của trọng số.'
    assert gan(v[0], [0.0, -0.4, 0.1]), f'Điểm là 0,4; 0,8; 0,6 nên phải bỏ số 0,8. Hàm đang cho {[so(x) for x in v[0]]}.'

def check_nhieu_hang():
    "So điểm trong từng hàng"
    X = np.array([[1.0, 1, 1, 1, 1], [2.0, 2, 2, 2, 2], [0.5, 0.5, 0.5, 0.5, 0.5], [1.0, -1, 1, -1, 1]])
    W = np.array([[9.0, 8.0, 7.0, -6.0], [0.1, -0.2, 0.3, 0.4]])
    v = np.asarray(tia_wanda(W, X, 2), dtype=float)
    dem = [int(np.sum(h == 0)) for h in v]
    assert dem != [0, 4] and dem != [0, 2] and dem != [2, 0], f'Số ô bị bỏ ở hai hàng là {dem}. Bạn đang so điểm trên cả ma trận. Wanda so riêng trong từng hàng, nên mỗi hàng phải bỏ đúng 2 ô.'
    assert dem == [2, 2], f'Mỗi hàng phải có đúng 2 ô bị bỏ, nhưng đang là {dem}.'
    assert gan(v[0], [9.0, 8.0, 0.0, 0.0]) and gan(v[1], [0.0, -0.2, 0.0, 0.4]), 'Số ô bị bỏ đúng rồi nhưng chưa đúng ô. Chuẩn phải tính theo từng đầu vào, tức cộng bình phương qua các mẫu (các cột của X).'
    assert gan(W[0], [9.0, 8.0, 7.0, -6.0]), 'Hàm đã sửa luôn W đưa vào. Hãy sửa trên bản sao.'

def check_bit():
    "Số bit thật"
    v = bit_that(8, 0.25)
    assert v is not None and v is not ..., 'bit_that chưa trả về gì.'
    assert not gan(v, 6), 'Bạn quên bit đánh dấu. Chỉ có giá trị thì máy không biết chúng thuộc ô nào.'
    assert not gan(v, 3), 'Bạn giữ lại phần bị bỏ. Khi bỏ 25%, giá trị cần lưu là 75% số ô.'
    assert not gan(v, 6.75), 'Bạn chỉ đánh dấu những ô còn lại. Ô trống cũng cần một dấu, nên mọi ô đều tốn thêm 1 bit.'
    assert gan(v, 7), f'8 bit, bỏ 25% thì mỗi ô còn 6 + 1 = 7 bit. Hàm đang cho {so(v)}.'
    assert gan(bit_that(4, 0.5), 3), f'4 bit, bỏ 50% thì mỗi ô còn 3 bit. Hàm đang cho {so(bit_that(4, 0.5))}.'
#% note
# Wanda đổi hai số bị bỏ và sai số đầu ra giảm từ $1{,}00$ xuống $0{,}2824$. Còn số bit thì kém vui hơn: bỏ một nửa trọng số 4 bit chỉ đưa mỗi ô từ 4 xuống 3 bit.
#% wrong | tỉa theo độ lớn
import numpy as np
def tia_wanda(W, X, bo):
    moi = np.array(W, dtype=float)
    for h in range(len(moi)):
        moi[h, np.argsort(np.abs(moi[h]))[:bo]] = 0
    return moi
def bit_that(bit, ti_le_bo):
    return bit * (1 - ti_le_bo) + 1
#% wrong | so điểm trên cả ma trận
import numpy as np
def tia_wanda(W, X, bo):
    moi = np.array(W, dtype=float)
    diem = np.abs(moi) * np.sqrt(np.sum(X ** 2, axis=1))
    thap = np.argsort(diem.ravel())[:bo * len(moi)]
    moi.ravel()[thap] = 0
    return moi
def bit_that(bit, ti_le_bo):
    return bit * (1 - ti_le_bo) + 1
#% wrong | quên bit đánh dấu
import numpy as np
def tia_wanda(W, X, bo):
    moi = np.array(W, dtype=float)
    diem = np.abs(moi) * np.sqrt(np.sum(X ** 2, axis=1))
    for h in range(len(moi)):
        moi[h, np.argsort(diem[h])[:bo]] = 0
    return moi
def bit_that(bit, ti_le_bo):
    return bit * (1 - ti_le_bo)

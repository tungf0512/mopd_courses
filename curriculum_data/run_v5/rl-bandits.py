#: R5.7 | 10 phút | Máy vừa đổi tỉ lệ thắng: ước lượng nào theo kịp?
#
# Một máy thắng 20% trong 100 lượt đầu, rồi đổi sang thắng 80% trong 100 lượt sau. Bạn viết hai cách cập nhật con số ước lượng $Q$ từ kết quả mới $R_n$, đi lần lượt qua từng lượt:
#
# - `trung_binh_dan(cac_R, Q0)`: bước $1/n$, tức $Q_n=Q_{n-1}+\frac1n(R_n-Q_{n-1})$. Kết quả phải đúng bằng trung bình cộng.
# - `buoc_co_dinh(cac_R, alpha, Q0)`: bước cố định, $Q_n=Q_{n-1}+\alpha(R_n-Q_{n-1})$.
#
# Cả hai trả về $Q$ sau lượt cuối. Danh sách rỗng thì trả về $Q_0$.
#% starter
def trung_binh_dan(cac_R, Q0=0.0):
    Q = Q0
    # Đi qua từng kết quả, n đếm từ 1. Dịch Q về phía kết quả mới một bước 1/n.
    return ...

def buoc_co_dinh(cac_R, alpha, Q0=0.0):
    Q = Q0
    # Như trên, nhưng mỗi lần dịch một bước alpha cố định.
    return ...

# 100 lượt thắng 20%, rồi 100 lượt thắng 80%.
cac_R = [1, 0, 0, 0, 0] * 20 + [1, 1, 1, 1, 0] * 20
print("trung bình dần:", trung_binh_dan(cac_R))
print("bước cố định 0,1:", buoc_co_dinh(cac_R, 0.1))
#% solution
def trung_binh_dan(cac_R, Q0=0.0):
    Q = Q0
    for n, R in enumerate(cac_R, start=1):
        Q = Q + (R - Q) / n
    return Q

def buoc_co_dinh(cac_R, alpha, Q0=0.0):
    Q = Q0
    for R in cac_R:
        Q = Q + alpha * (R - Q)
    return Q

cac_R = [1, 0, 0, 0, 0] * 20 + [1, 1, 1, 1, 0] * 20
print("trung bình dần:", round(trung_binh_dan(cac_R), 3))
print("bước cố định 0,1:", round(buoc_co_dinh(cac_R, 0.1), 3))
#% checks
def check_trung_binh():
    "Bước 1/n cho đúng trung bình cộng"
    x = trung_binh_dan([1, 0, 1, 1])
    assert x is not None and x is not ..., '`trung_binh_dan` chưa trả về gì. Hãy điền vào chỗ `...` đầu tiên.'
    assert not gan(x, 0.6), 'Hàm cho 0,6. Bạn đang dùng bước 1/(n + 1): n phải đếm từ 1, để lượt đầu tiên thay hẳn Q0.'
    assert x >= 0, f'Hàm cho {so(x)}, một số âm. Hãy dịch Q về phía kết quả mới: R − Q, không phải Q − R.'
    assert gan(x, 0.75), f'Ba thắng một thua thì trung bình là 0,75. Hàm đang cho {so(x)}.'
    y = trung_binh_dan([1, 0, 1, 1], Q0=5.0)
    assert gan(y, 0.75), f'Với bước 1/n, giá trị khởi đầu không còn ảnh hưởng sau lượt đầu, nên Q0 = 5 vẫn cho 0,75. Hàm đang cho {so(y)}.'
    assert gan(trung_binh_dan([], Q0=0.3), 0.3), 'Chưa có kết quả nào thì phải trả về Q0.'

def check_buoc_co_dinh():
    "Bước cố định alpha"
    x = buoc_co_dinh([1, 0, 1, 1], 0.5)
    assert x is not None and x is not ..., '`buoc_co_dinh` chưa trả về gì.'
    assert x >= 0, f'Hàm cho {so(x)}, một số âm. Hãy dịch Q về phía kết quả mới: R − Q, không phải Q − R.'
    assert not gan(x, 0.75), 'Hàm cho đúng trung bình cộng 0,75. Với bước cố định, lượt gần đây nặng hơn lượt cũ, nên kết quả phải khác.'
    assert gan(x, 0.8125), f'Với alpha = 0,5, Q đi qua 0,5; 0,25; 0,625; 0,8125. Hàm đang cho {so(x)}.'
    y = buoc_co_dinh([0, 0, 0], 0.5, Q0=1.0)
    assert gan(y, 0.125), f'Q0 = 1 và ba lượt thua, giá trị khởi đầu còn trọng số (1 − 0,5)³ = 0,125. Hàm đang cho {so(y)}. Bạn có bắt đầu từ Q0 không?'

def check_theo_kip():
    "Máy đổi tỉ lệ thắng"
    cac_R = [1, 1, 0, 0, 0, 0, 0, 0, 0, 0] * 15 + [1, 1, 1, 1, 1, 1, 1, 1, 1, 0] * 5
    a = trung_binh_dan(cac_R)
    b = buoc_co_dinh(cac_R, 0.2)
    assert gan(a, 0.375, 1e-9), f'Trung bình cộng của cả 200 lượt là 0,375. Hàm đang cho {so(a)}.'
    assert gan(b, 0.77593, 1e-4), f'Sau 50 lượt thắng 90%, bước cố định 0,2 đã đuổi lên khoảng 0,776, trong khi trung bình cộng mới 0,375. Hàm đang cho {so(b)}.'
#% note
# Ở khung, trung bình dần cho 0,5, đúng là trung bình của cả 200 lượt, trong khi máy giờ thắng 80%. Bước cố định 0,1 cho khoảng 0,756, gần tỉ lệ hiện tại hơn nhiều. Cái giá: nếu máy không đổi, con số ấy vẫn cứ dao động quanh giá trị thật mà không bao giờ đứng yên.
#% wrong | bước 1/(n + 1)
def trung_binh_dan(cac_R, Q0=0.0):
    Q = Q0
    for n, R in enumerate(cac_R, start=1):
        Q = Q + (R - Q) / (n + 1)
    return Q
def buoc_co_dinh(cac_R, alpha, Q0=0.0):
    Q = Q0
    for R in cac_R:
        Q = Q + alpha * (R - Q)
    return Q
#% wrong | không phải Q − R
def trung_binh_dan(cac_R, Q0=0.0):
    Q = Q0
    for n, R in enumerate(cac_R, start=1):
        Q = Q + (Q - R) / n
    return Q
def buoc_co_dinh(cac_R, alpha, Q0=0.0):
    Q = Q0
    for R in cac_R:
        Q = Q + alpha * (Q - R)
    return Q
#% wrong | Bạn có bắt đầu từ Q0 không
def trung_binh_dan(cac_R, Q0=0.0):
    Q = Q0
    for n, R in enumerate(cac_R, start=1):
        Q = Q + (R - Q) / n
    return Q
def buoc_co_dinh(cac_R, alpha, Q0=0.0):
    Q = 0.0
    for R in cac_R:
        Q = Q + alpha * (R - Q)
    return Q

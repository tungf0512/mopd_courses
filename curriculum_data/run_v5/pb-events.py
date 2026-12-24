#: PB1.8 | 10 phút | So hai mô hình trên cùng một đề
#
# Mỗi mô hình có một bảng điểm theo nhóm: `{"de": (so_cau_dung, so_cau), "kho": (so_cau_dung, so_cau)}`. Bạn viết hai hàm.
#
# - `ti_le_tong(bang)`: tỉ lệ đúng trên toàn bộ các câu mô hình đã làm.
# - `ti_le_de_chung(bang, ti_trong)`: tỉ lệ đúng nếu mô hình làm một đề chung, trong đó nhóm `g` chiếm phần `ti_trong[g]` (các phần cộng lại bằng 1).
#
# Hàm thứ nhất cho thấy nghịch lý Simpson, hàm thứ hai gỡ nó: hai mô hình được so trên cùng một bộ trọng số.
#% starter
def ti_le_tong(bang):
    # Tổng số câu đúng chia cho tổng số câu, gộp mọi nhóm.
    return ...

def ti_le_de_chung(bang, ti_trong):
    # 1. Tính tỉ lệ đúng riêng của từng nhóm.
    # 2. Nhân với phần của nhóm đó trong đề chung rồi cộng lại.
    return ...

A = {"de": (81, 90), "kho": (2, 10)}
B = {"de": (10, 10), "kho": (33, 90)}
nua_nua = {"de": 0.5, "kho": 0.5}
print("Tỉ lệ tổng  A:", ti_le_tong(A), " B:", ti_le_tong(B))
print("Đề chung    A:", ti_le_de_chung(A, nua_nua), " B:", ti_le_de_chung(B, nua_nua))
#% solution
def ti_le_tong(bang):
    dung = sum(d for d, n in bang.values())
    tong = sum(n for d, n in bang.values())
    return dung / tong

def ti_le_de_chung(bang, ti_trong):
    ket_qua = 0.0
    for nhom, (dung, so_cau) in bang.items():
        ket_qua += ti_trong[nhom] * dung / so_cau
    return ket_qua

A = {"de": (81, 90), "kho": (2, 10)}
B = {"de": (10, 10), "kho": (33, 90)}
nua_nua = {"de": 0.5, "kho": 0.5}
print("Tỉ lệ tổng  A:", ti_le_tong(A), " B:", ti_le_tong(B))
print("Đề chung    A:", ti_le_de_chung(A, nua_nua), " B:", ti_le_de_chung(B, nua_nua))
#% checks
def check_tong():
    "Tỉ lệ đúng trên toàn bộ các câu"
    k = ti_le_tong({"de": (45, 50), "kho": (3, 30)})
    assert k is not None and k is not ..., 'Hàm `ti_le_tong` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(k, 0.5), 'Tỉ lệ tổng đang là 0,5, đúng bằng trung bình của 90% và 10%. Bạn đã lấy trung bình các tỉ lệ, như thể hai nhóm đông bằng nhau. Hãy gộp số câu đúng và số câu trước khi chia.'
    assert gan(k, 0.6), f'45/50 và 3/30 gộp lại là 48/80 = 0,6, hàm đang cho {so(k)}.'

def check_de_chung():
    "Tỉ lệ đúng trên một đề chung"
    bang = {"de": (45, 50), "kho": (3, 30)}
    k = ti_le_de_chung(bang, {"de": 0.25, "kho": 0.75})
    assert k is not None and k is not ..., 'Hàm `ti_le_de_chung` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(k, 0.6), 'Hàm đang cho 0,6, chính là tỉ lệ tổng. Trọng số phải là phần của mỗi nhóm trong đề chung, không phải số câu mô hình đã làm.'
    assert not gan(k, 0.5), 'Hàm đang cho 0,5 dù đề chung có 25% câu dễ. Bạn đã bỏ qua `ti_trong` và chia đều cho hai nhóm.'
    assert k <= 1, f'Hàm đang cho {so(k)}, lớn hơn 1 nên không thể là tỉ lệ. Có lẽ bạn đã nhân trọng số với số câu đúng mà chưa chia cho số câu của nhóm.'
    assert gan(k, 0.3), f'0,25 × 90% + 0,75 × 10% = 0,3, hàm đang cho {so(k)}.'

def check_dao_thu_hang():
    "Thứ hạng đảo lại khi cùng một đề"
    A = {"de": (70, 80), "kho": (5, 20)}
    B = {"de": (19, 20), "kho": (24, 80)}
    assert ti_le_tong(A) > ti_le_tong(B), f'Với bảng thử, A phải hơn B ở tỉ lệ tổng: A {so(ti_le_tong(A))}, B {so(ti_le_tong(B))}.'
    a, b = ti_le_de_chung(A, {"de": 0.5, "kho": 0.5}), ti_le_de_chung(B, {"de": 0.5, "kho": 0.5})
    assert b > a, f'Trên đề nửa dễ nửa khó, B phải hơn A vì B thắng cả hai nhóm. Hàm đang cho A {so(a)}, B {so(b)}.'
#% note
# A dẫn 83% so với 43% ở tỉ lệ tổng, nhưng trên cùng một đề thì B được khoảng 68,3% còn A chỉ 55%. Trước khi so hai tỉ lệ, hãy hỏi hai bên có cùng mẫu số hay không.
#% wrong | trung bình các tỉ lệ
def ti_le_tong(bang):
    return sum(d / n for d, n in bang.values()) / len(bang)
def ti_le_de_chung(bang, ti_trong):
    return sum(ti_trong[g] * d / n for g, (d, n) in bang.items())
#% wrong | chính là tỉ lệ tổng
def ti_le_tong(bang):
    return sum(d for d, n in bang.values()) / sum(n for d, n in bang.values())
def ti_le_de_chung(bang, ti_trong):
    return ti_le_tong(bang)
#% wrong | chưa chia cho số câu
def ti_le_tong(bang):
    return sum(d for d, n in bang.values()) / sum(n for d, n in bang.values())
def ti_le_de_chung(bang, ti_trong):
    return sum(ti_trong[g] * d for g, (d, n) in bang.items())

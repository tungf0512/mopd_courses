#: MI3.3 | 10 phút | Xếp lỗi để chạm hai đầu của khoảng
#
# Một bộ `n` đề kết hợp. Phần toán sai ở `sai_A` đề, phần code sai ở `sai_B` đề. Tỉ lệ cả hai cùng đúng tùy vào chỗ các lỗi rơi vào. Bạn sẽ dựng hai cách xếp lỗi để thấy tận mắt hai đầu của khoảng.
#
# - `khoang(pA, pB)`: trả về cận dưới và cận trên của $P(A\cap B)$.
# - `xep_loi(n, sai_A, sai_B, trung)`: trả về hai danh sách `True`/`False` dài `n`, cho biết từng đề đúng phần toán và đúng phần code. Nếu `trung` là `True`, xếp sao cho lỗi của hai phần trùng đề nhiều nhất có thể. Nếu `False`, xếp sao cho chúng trùng ít nhất có thể.
#
# Giả sử `sai_A + sai_B` không vượt `n`.
#% starter
def khoang(pA, pB):
    # Cận dưới: không âm, và bằng pA + pB - 1 khi số đó dương. Cận trên: phần nhỏ hơn.
    return ...

def xep_loi(n, sai_A, sai_B, trung):
    dung_A = [True] * n
    dung_B = [True] * n
    # Lỗi phần toán: đặt ở sai_A đề đầu tiên.
    # Lỗi phần code: nếu trung, cũng bắt đầu từ đề đầu tiên; nếu không, đặt ngay sau các lỗi toán.
    ...
    return dung_A, dung_B

def ca_hai_dung(dung_A, dung_B):
    return sum(a and b for a, b in zip(dung_A, dung_B)) / len(dung_A)

print(khoang(0.9, 0.9))
print('lỗi trùng nhau:', ca_hai_dung(*xep_loi(10, 1, 1, True)))
print('lỗi tách rời:  ', ca_hai_dung(*xep_loi(10, 1, 1, False)))
#% solution
def khoang(pA, pB):
    return max(0.0, pA + pB - 1), min(pA, pB)

def xep_loi(n, sai_A, sai_B, trung):
    dung_A = [True] * n
    dung_B = [True] * n
    for i in range(sai_A):
        dung_A[i] = False
    bat_dau = 0 if trung else sai_A
    for i in range(bat_dau, bat_dau + sai_B):
        dung_B[i] = False
    return dung_A, dung_B

def ca_hai_dung(dung_A, dung_B):
    return sum(a and b for a, b in zip(dung_A, dung_B)) / len(dung_A)

print(khoang(0.9, 0.9))
print('lỗi trùng nhau:', ca_hai_dung(*xep_loi(10, 1, 1, True)))
print('lỗi tách rời:  ', ca_hai_dung(*xep_loi(10, 1, 1, False)))
#% checks
def check_khoang():
    "Cận dưới và cận trên"
    k = khoang(0.7, 0.8)
    assert k is not None and k is not ... and len(k) == 2, 'khoang phải trả về hai số: cận dưới và cận trên.'
    duoi, tren = k
    assert not gan(duoi, 0.56), 'Cận dưới đang là 0,56 = 0,7 × 0,8. Phép nhân chỉ đúng khi hai lỗi độc lập, không phải cận dưới.'
    assert gan(duoi, 0.5), f'Với 0,7 và 0,8, cận dưới phải là 0,7 + 0,8 − 1 = 0,5, hàm đang cho {so(duoi)}.'
    assert gan(tren, 0.7), f'Cả hai cùng đúng không thể nhiều hơn phần đúng ít hơn, cận trên phải là 0,7, hàm đang cho {so(tren)}.'
    assert gan(khoang(0.3, 0.4)[0], 0), 'Với 0,3 và 0,4, tổng trừ 1 là số âm, nên cận dưới phải là 0.'

def check_bien_duyen():
    "Giữ đúng số lỗi của từng phần"
    dung_A, dung_B = xep_loi(20, 3, 5, False)
    assert dung_A.count(False) == 3, f'Phần toán phải sai đúng 3 đề, đang sai {dung_A.count(False)}.'
    assert dung_B.count(False) == 5, f'Phần code phải sai đúng 5 đề, đang sai {dung_B.count(False)}. Bạn đã đặt lỗi phần code ở chỗ `...` chưa?'

def check_hai_dau():
    "Chạm đúng hai đầu của khoảng"
    tach = ca_hai_dung(*xep_loi(20, 3, 5, False))
    trung = ca_hai_dung(*xep_loi(20, 3, 5, True))
    duoi, tren = khoang(17 / 20, 15 / 20)
    assert not gan(tach, tren), f'Khi trung là False, cả hai cùng đúng đang là {so(tach)}, chính là cận trên. Lỗi code phải tránh các đề đã sai phần toán, tức đặt sau chúng.'
    assert gan(tach, duoi), f'Lỗi tách rời phải cho đúng cận dưới {so(duoi)}, đang là {so(tach)}.'
    assert gan(trung, tren), f'Lỗi trùng nhau phải cho đúng cận trên {so(tren)}, đang là {so(trung)}.'
#% note
# Mỗi phần cùng đúng 90%, chỉ đổi chỗ lỗi mà tỉ lệ cả hai cùng đúng đi từ 0,8 tới 0,9. Phép nhân 0,81 chỉ là một điểm ở giữa, đúng khi hai lỗi độc lập.
#% wrong | Phép nhân
def khoang(pA, pB):
    return pA * pB, min(pA, pB)
def xep_loi(n, sai_A, sai_B, trung):
    return [True] * n, [True] * n
def ca_hai_dung(dung_A, dung_B):
    return sum(a and b for a, b in zip(dung_A, dung_B)) / len(dung_A)
#% wrong | tránh các đề đã sai
def khoang(pA, pB):
    return max(0.0, pA + pB - 1), min(pA, pB)
def xep_loi(n, sai_A, sai_B, trung):
    dung_A = [i >= sai_A for i in range(n)]
    dung_B = [i >= sai_B for i in range(n)]
    return dung_A, dung_B
def ca_hai_dung(dung_A, dung_B):
    return sum(a and b for a, b in zip(dung_A, dung_B)) / len(dung_A)
#% wrong | đặt lỗi phần code
def khoang(pA, pB):
    return max(0.0, pA + pB - 1), min(pA, pB)
def xep_loi(n, sai_A, sai_B, trung):
    dung_A = [i >= sai_A for i in range(n)]
    return dung_A, [True] * n
def ca_hai_dung(dung_A, dung_B):
    return sum(a and b for a, b in zip(dung_A, dung_B)) / len(dung_A)

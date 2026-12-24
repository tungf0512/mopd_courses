#: M1.5 | 10 phút | Prompt nào thật sự khó nhất?
#
# Bạn có vài prompt, mỗi prompt được thử một số lần khác nhau. Prompt thứ nhất sai cả 2 lần, prompt thứ hai sai cả 20 lần. Tỉ lệ thô của cả hai đều bằng 0, nhưng rõ ràng ta biết về prompt thứ hai chắc chắn hơn nhiều.
#
# Viết hai hàm:
#
# - `hau_nghiem(c, n, a=1, b=1)`: trung bình hậu nghiệm của tỉ lệ đúng khi thấy `c` câu đúng trong `n` lần thử, với tiên nghiệm $\text{Beta}(a,b)$.
# - `kho_nhat(ket_qua)`: nhận danh sách các cặp `(c, n)` và trả về chỉ số của prompt có trung bình hậu nghiệm thấp nhất.
#% starter
def hau_nghiem(c, n, a=1, b=1):
    # 1. Hậu nghiệm là Beta(a + số đúng, b + số sai). Trả về trung bình của nó.
    return ...

def kho_nhat(ket_qua):
    # 2. Tính trung bình hậu nghiệm cho từng prompt.
    # 3. Trả về chỉ số của prompt có giá trị nhỏ nhất.
    return ...

print(hau_nghiem(0, 8))
print(kho_nhat([(0, 2), (0, 20), (1, 8)]))
#% solution
def hau_nghiem(c, n, a=1, b=1):
    return (a + c) / (a + b + n)

def kho_nhat(ket_qua):
    uoc_luong = [hau_nghiem(c, n) for c, n in ket_qua]
    return uoc_luong.index(min(uoc_luong))

print(hau_nghiem(0, 8))
print(kho_nhat([(0, 2), (0, 20), (1, 8)]))
#% checks
def check_beta_deu():
    "Tiên nghiệm Beta(1, 1)"
    x = hau_nghiem(0, 4)
    assert x is not None and x is not ..., 'Hàm `hau_nghiem` chưa trả về số nào. Hãy điền bước 1.'
    assert not gan(x, 0), 'Sai cả 4 lần mà hàm cho 0: đó là tỉ lệ thô. Hãy cộng tiên nghiệm vào trước khi chia.'
    assert not gan(x, 5 / 6), 'Sai cả 4 lần mà hàm cho 5/6: bạn đã cộng số câu đúng vào tham số sau. Câu đúng cộng vào a, câu sai cộng vào b.'
    assert not gan(x, 1 / 5), 'Hàm cho 1/5: mẫu số mới cộng thêm 1. Mẫu số phải cộng cả a lẫn b.'
    assert gan(x, 1 / 6), f'Sai cả 4 lần với tiên nghiệm Beta(1, 1) thì hậu nghiệm là Beta(1, 5), trung bình 1/6. Hàm đang cho {so(x)}.'

def check_beta_khac():
    "Tiên nghiệm Beta(2, 2)"
    x = hau_nghiem(3, 8, a=2, b=2)
    assert not gan(x, 7 / 12), 'Hàm cho 7/12: bạn đã cộng số câu đúng vào tham số sau. Câu đúng cộng vào a, câu sai cộng vào b.'
    assert not gan(x, 0.375), 'Hàm cho 0,375, đúng bằng tỉ lệ thô 3/8. Hàm chưa dùng tới a và b.'
    assert gan(x, 5 / 12), f'Thấy 3 đúng trong 8 với Beta(2, 2) thì hậu nghiệm là Beta(5, 7), trung bình 5/12. Hàm đang cho {so(x)}.'

def check_xep_hang():
    "Chọn prompt khó nhất"
    i = kho_nhat([(1, 8), (0, 3), (0, 30), (2, 4)])
    assert i is not None and i is not ..., 'Hàm `kho_nhat` chưa trả về gì. Hãy điền các bước 2 và 3.'
    assert i != 1, 'Hàm chọn prompt sai 3 trên 3. Với tỉ lệ thô, nó hòa với prompt sai 30 trên 30; nhưng 30 lần sai mới là bằng chứng mạnh hơn.'
    assert i != 3, 'Hàm chọn prompt có trung bình cao nhất. Đề hỏi prompt khó nhất, tức trung bình thấp nhất.'
    assert i == 2, f'Prompt khó nhất là prompt số 2, sai cả 30 lần. Hàm đang trả về {i!r}.'
#% note
# Sai 3 trên 3 cho ước lượng 0,2; sai 30 trên 30 cho khoảng 0,031. Tiên nghiệm biến "chưa thấy đúng lần nào" thành một con số biết nó dựa trên bao nhiêu mẫu.
#% wrong | tỉ lệ thô
def hau_nghiem(c, n, a=1, b=1):
    return c / n
def kho_nhat(ket_qua):
    u = [c / n for c, n in ket_qua]
    return u.index(min(u))
#% wrong | cộng số câu đúng vào tham số sau
def hau_nghiem(c, n, a=1, b=1):
    return (a + n - c) / (a + b + n)
def kho_nhat(ket_qua):
    u = [hau_nghiem(c, n) for c, n in ket_qua]
    return u.index(min(u))
#% wrong | trung bình cao nhất
def hau_nghiem(c, n, a=1, b=1):
    return (a + c) / (a + b + n)
def kho_nhat(ket_qua):
    u = [hau_nghiem(c, n) for c, n in ket_qua]
    return u.index(max(u))

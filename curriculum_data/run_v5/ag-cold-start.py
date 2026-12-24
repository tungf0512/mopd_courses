#: AG4.1 | 10 phút | Cần nhóm lớn cỡ nào để có tín hiệu?
#
# Mô hình đúng mỗi câu với xác suất $p$. Một nhóm $G$ câu chỉ có tín hiệu khi có cả câu đúng lẫn câu sai. Viết ba hàm:
#
# - `ti_le_tin_hieu(p, G)`: tỉ lệ nhóm có tín hiệu, $1-p^G-(1-p)^G$.
# - `so_cau_moi_nhom_co_ich(p, G)`: trung bình phải sinh bao nhiêu câu mới được một nhóm có tín hiệu. Mỗi nhóm tốn $G$ câu.
# - `G_nho_nhat(p, muc)`: cỡ nhóm $G\ge2$ nhỏ nhất để tỉ lệ nhóm có tín hiệu đạt ít nhất `muc`. Thử lần lượt $G=2,3,\ldots$ tới 1.000; không có thì trả về `None`.
#% starter
def ti_le_tin_hieu(p, G):
    # Một trừ xác suất cả nhóm đúng, trừ xác suất cả nhóm sai.
    return ...

def so_cau_moi_nhom_co_ich(p, G):
    # Số câu của một nhóm, chia cho tỉ lệ nhóm có ích.
    return ...

def G_nho_nhat(p, muc):
    # Thử G = 2, 3, ... và trả về G đầu tiên đạt mức.
    return ...

for G in (4, 8, 16):
    print(f'p = 5%, G = {G}:', ti_le_tin_hieu(0.05, G), so_cau_moi_nhom_co_ich(0.05, G))
print('Cỡ nhóm nhỏ nhất để một nửa số nhóm có tín hiệu:', G_nho_nhat(0.05, 0.5))
#% solution
def ti_le_tin_hieu(p, G):
    return 1 - p ** G - (1 - p) ** G

def so_cau_moi_nhom_co_ich(p, G):
    return G / ti_le_tin_hieu(p, G)

def G_nho_nhat(p, muc):
    for G in range(2, 1001):
        if ti_le_tin_hieu(p, G) >= muc:
            return G
    return None

for G in (4, 8, 16):
    print(f'p = 5%, G = {G}:', ti_le_tin_hieu(0.05, G), so_cau_moi_nhom_co_ich(0.05, G))
print('Cỡ nhóm nhỏ nhất để một nửa số nhóm có tín hiệu:', G_nho_nhat(0.05, 0.5))
#% checks
def check_ti_le():
    "Tỉ lệ nhóm có tín hiệu"
    t = ti_le_tin_hieu(0.02, 8)
    assert t is not None and t is not ..., 'Hàm `ti_le_tin_hieu` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(t, 0.98 ** 8, 1e-9), 'Hàm đang trả về xác suất cả nhóm đều sai. Đề hỏi phần còn lại.'
    assert gan(t, 1 - 0.02 ** 8 - 0.98 ** 8, 1e-9), f'Với p = 2%, G = 8, tỉ lệ phải khoảng 0,149, hàm đang cho {so(t)}.'
    h = ti_le_tin_hieu(0.5, 2)
    assert not gan(h, 0.75), 'Với p = 0,5 và G = 2, hàm cho 0,75. Bạn mới trừ trường hợp cả nhóm sai, quên trường hợp cả nhóm đúng.'
    assert gan(h, 0.5), f'Với p = 0,5 và G = 2, tỉ lệ phải là 0,5, hàm đang cho {so(h)}.'

def check_chi_phi():
    "Số câu cho mỗi nhóm có ích"
    c = so_cau_moi_nhom_co_ich(0.1, 4)
    assert c is not None and c is not ..., 'Hàm `so_cau_moi_nhom_co_ich` chưa trả về gì. Hãy điền vào chỗ `...`.'
    t = 1 - 0.1 ** 4 - 0.9 ** 4
    assert not gan(c, 1 / t, 1e-9), f'Hàm đang cho {so(round(c, 3))}, tức số nhóm phải sinh. Mỗi nhóm tốn G câu, nhân thêm G.'
    assert not gan(c, 4 * t, 1e-9), 'Bạn đã nhân G với tỉ lệ có ích. Phải chia: tỉ lệ càng nhỏ, càng tốn nhiều câu.'
    assert gan(c, 4 / t, 1e-9), f'Với p = 10%, G = 4, phải sinh khoảng {so(round(4 / t, 3))} câu, hàm đang cho {so(c)}.'

def check_G_nho_nhat():
    "Cỡ nhóm nhỏ nhất đạt mức"
    g = G_nho_nhat(0.02, 0.3)
    assert g is not ..., 'Hàm `G_nho_nhat` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert g != 19, 'Hàm trả về 19, lớn hơn đáp án đúng một đơn vị. Bạn đã trả về G sau khi đã vượt mức thêm một bước?'
    assert g != 17, 'Hàm trả về 17, khi tỉ lệ còn dưới 30%. Hãy trả về G đầu tiên mà tỉ lệ đạt ít nhất mức.'
    assert g == 18, f'Với p = 2%, cần G = 18 để 30% số nhóm có tín hiệu, hàm đang cho {g}.'
    z = G_nho_nhat(0.0, 0.1)
    assert z is None, f'Với p = 0, nhóm nào cũng toàn sai nên không cỡ nhóm nào đạt mức. Hàm phải trả về None, đang cho {z}.'
#% note
# Với $p=5\%$, nhóm 16 câu cho tín hiệu ở 56% số nhóm, gấp ba nhóm 4 câu, nhưng mỗi nhóm có ích tốn khoảng 29 câu thay vì 22. Nhóm to mua thêm tín hiệu cho mỗi đề, chứ không làm tín hiệu rẻ hơn.
#% wrong | cả nhóm đúng
def ti_le_tin_hieu(p, G):
    return 1 - (1 - p) ** G
def so_cau_moi_nhom_co_ich(p, G):
    return G / ti_le_tin_hieu(p, G)
def G_nho_nhat(p, muc):
    return None
#% wrong | nhân thêm G
def ti_le_tin_hieu(p, G):
    return 1 - p ** G - (1 - p) ** G
def so_cau_moi_nhom_co_ich(p, G):
    return 1 / ti_le_tin_hieu(p, G)
def G_nho_nhat(p, muc):
    return None
#% wrong | lớn hơn đáp án đúng một đơn vị
def ti_le_tin_hieu(p, G):
    return 1 - p ** G - (1 - p) ** G
def so_cau_moi_nhom_co_ich(p, G):
    return G / ti_le_tin_hieu(p, G)
def G_nho_nhat(p, muc):
    G = 2
    while ti_le_tin_hieu(p, G) < muc:
        G += 1
    return G + 1

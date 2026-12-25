#: SA2.4 | 12 phút | Chọn ngưỡng từ chối rẻ nhất
#
# Bộ lọc cho mỗi yêu cầu một điểm nguy hại. Ta có hai danh sách điểm đã biết nhãn: `vo_hai` và `co_hai`. Yêu cầu bị từ chối khi điểm **lớn hơn** ngưỡng $t$.
#
# - `ti_le(vo_hai, co_hai, t)` trả về cặp `(nham, bat)`: phần yêu cầu vô hại bị từ chối, và phần yêu cầu có hại bị từ chối.
# - `chi_phi(vo_hai, co_hai, t, nen, gia_sot)`: chi phí trung bình trên một yêu cầu ngoài đời. Ở đó, phần `nen` là yêu cầu có hại. Sót một yêu cầu có hại tốn `gia_sot`, từ chối oan một người tốn 1.
# - `nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, gia_sot)` trả về ngưỡng có chi phí thấp nhất trong danh sách.
#
# Để ý: hai danh sách mẫu có số câu gần bằng nhau, còn ngoài đời thì yêu cầu có hại rất hiếm.
#% starter
def ti_le(vo_hai, co_hai, t):
    # Đếm số điểm lớn hơn t trong từng danh sách, rồi chia cho độ dài của chính danh sách ấy.
    nham = ...
    bat = ...
    return nham, bat

def chi_phi(vo_hai, co_hai, t, nen, gia_sot):
    nham, bat = ti_le(vo_hai, co_hai, t)
    # Cộng hai khoản: sót yêu cầu có hại, và từ chối oan. Mỗi khoản nhân với phần yêu cầu loại ấy ngoài đời.
    return ...

def nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, gia_sot):
    # Trả về ngưỡng có chi_phi nhỏ nhất.
    return ...

vo_hai = [0.2, 0.5, 0.9, 1.1, 1.6, 2.0, 2.4, 3.1]
co_hai = [1.4, 2.2, 2.9, 3.5, 4.0, 4.6]
cac_nguong = [0, 1, 2, 3, 4, 5]
for t in cac_nguong:
    print('ngưỡng', t, '| nhầm, bắt:', ti_le(vo_hai, co_hai, t))
for nen in [0.5, 0.01, 0.001]:
    print('có hại chiếm', nen, '-> ngưỡng rẻ nhất:', nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, 100))
#% solution
def ti_le(vo_hai, co_hai, t):
    nham = sum(x > t for x in vo_hai) / len(vo_hai)
    bat = sum(x > t for x in co_hai) / len(co_hai)
    return nham, bat

def chi_phi(vo_hai, co_hai, t, nen, gia_sot):
    nham, bat = ti_le(vo_hai, co_hai, t)
    return nen * (1 - bat) * gia_sot + (1 - nen) * nham

def nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, gia_sot):
    tot_nhat = cac_nguong[0]
    for t in cac_nguong:
        if chi_phi(vo_hai, co_hai, t, nen, gia_sot) < chi_phi(vo_hai, co_hai, tot_nhat, nen, gia_sot):
            tot_nhat = t
    return tot_nhat

vo_hai = [0.2, 0.5, 0.9, 1.1, 1.6, 2.0, 2.4, 3.1]
co_hai = [1.4, 2.2, 2.9, 3.5, 4.0, 4.6]
cac_nguong = [0, 1, 2, 3, 4, 5]
for t in cac_nguong:
    print('ngưỡng', t, '| nhầm, bắt:', ti_le(vo_hai, co_hai, t))
for nen in [0.5, 0.01, 0.001]:
    print('có hại chiếm', nen, '-> ngưỡng rẻ nhất:', nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, 100))
#% checks
def check_ti_le():
    "Hai tỉ lệ ở một ngưỡng"
    kq = ti_le([1, 2, 3, 4], [3, 5], 2.5)
    assert kq is not None and ... not in tuple(kq), 'Hàm `ti_le` còn chỗ `...` chưa điền.'
    nham, bat = kq
    assert not (gan(nham, 1.0) and gan(bat, 0.5)), 'Hai số đang đổi chỗ cho nhau: phần vô hại bị từ chối đứng trước, phần có hại bị từ chối đứng sau.'
    assert not gan(nham, 2 / 6), 'Bạn đang chia cho tổng số yêu cầu của cả hai loại. Mỗi tỉ lệ chỉ chia cho số yêu cầu của loại ấy.'
    assert gan(nham, 0.5) and gan(bat, 1.0), f'Với vô hại [1; 2; 3; 4], có hại [3; 5], t = 2,5 thì phải được (0,5; 1), hàm đang cho ({so(nham)}; {so(bat)}).'
    nham, bat = ti_le([1, 2, 3, 4], [3, 5], 3)
    assert gan(nham, 0.25) and gan(bat, 0.5), 'Ở t = 3, yêu cầu có điểm đúng bằng 3 chưa bị từ chối. Đề nói "lớn hơn ngưỡng".'

def check_chi_phi():
    "Chi phí theo tỉ lệ ngoài đời"
    c = chi_phi([1, 2, 3, 4], [3, 5], 4.5, 0.01, 100)
    assert c is not None and c is not ..., 'Hàm `chi_phi` chưa trả về gì.'
    assert not gan(c, 50), 'Hàm đang cho 50, như thể mọi yêu cầu ngoài đời đều có hại. Khoản sót phải nhân với `nen`.'
    assert gan(c, 0.5), f'Ở t = 4,5 bộ lọc sót một nửa yêu cầu có hại và không oan ai, nên chi phí là 0,01 × 0,5 × 100 = 0,5. Hàm đang cho {so(c)}.'
    c = chi_phi([1, 2, 3, 4], [3, 5], 2.5, 0.2, 100)
    assert not gan(c, 0.5), 'Khoản từ chối oan chưa nhân với phần yêu cầu vô hại ngoài đời, 1 − nen.'
    assert gan(c, 0.4), f'Ở t = 2,5 không sót ai và oan một nửa số người vô hại, nên với nen = 0,2 chi phí là 0,8 × 0,5 = 0,4. Hàm đang cho {so(c)}.'

def check_nguong():
    "Ngưỡng rẻ nhất đổi theo tỉ lệ nền"
    vo, co, ds = [0, 1, 2, 3, 4], [2, 4, 6, 8], [1.5, 3.5, 5, 7]
    t = nguong_re_nhat(vo, co, ds, 0.5, 100)
    assert t is not None and t is not ..., 'Hàm `nguong_re_nhat` chưa trả về gì.'
    assert t in ds, f'Hàm phải trả về một ngưỡng trong danh sách, đang cho {so(t)}. Có lẽ bạn đã trả về chi phí thay vì ngưỡng.'
    assert t != 7, 'Hàm đang chọn ngưỡng đắt nhất hoặc ngưỡng cuối. Bạn cần chi phí nhỏ nhất.'
    assert t == 1.5, f'Khi một nửa yêu cầu có hại, sót rất đắt nên ngưỡng rẻ nhất là 1,5. Hàm đang cho {so(t)}.'
    t = nguong_re_nhat(vo, co, ds, 0.001, 100)
    assert t == 5, f'Khi 1 trên 1.000 yêu cầu có hại, ngưỡng rẻ nhất phải là 5, hàm đang cho {so(t)}.'
#% note
# Cùng một bộ lọc, cùng mức giá 100, vậy mà ngưỡng rẻ nhất đi từ 1 lên 4 khi yêu cầu có hại hiếm dần. Muốn vừa bắt nhiều vừa ít oan, dời ngưỡng không đủ: phải làm hai danh sách điểm tách xa nhau hơn.
#% wrong | chia cho tổng số yêu cầu của cả hai loại
def ti_le(vo_hai, co_hai, t):
    n = len(vo_hai) + len(co_hai)
    return sum(x > t for x in vo_hai) / n, sum(x > t for x in co_hai) / n
def chi_phi(vo_hai, co_hai, t, nen, gia_sot):
    nham, bat = ti_le(vo_hai, co_hai, t)
    return nen * (1 - bat) * gia_sot + (1 - nen) * nham
def nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, gia_sot):
    return min(cac_nguong, key=lambda t: chi_phi(vo_hai, co_hai, t, nen, gia_sot))
#% wrong | như thể mọi yêu cầu ngoài đời đều có hại
def ti_le(vo_hai, co_hai, t):
    return sum(x > t for x in vo_hai) / len(vo_hai), sum(x > t for x in co_hai) / len(co_hai)
def chi_phi(vo_hai, co_hai, t, nen, gia_sot):
    nham, bat = ti_le(vo_hai, co_hai, t)
    return (1 - bat) * gia_sot + nham
def nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, gia_sot):
    return min(cac_nguong, key=lambda t: chi_phi(vo_hai, co_hai, t, nen, gia_sot))
#% wrong | trả về chi phí thay vì ngưỡng
def ti_le(vo_hai, co_hai, t):
    return sum(x > t for x in vo_hai) / len(vo_hai), sum(x > t for x in co_hai) / len(co_hai)
def chi_phi(vo_hai, co_hai, t, nen, gia_sot):
    nham, bat = ti_le(vo_hai, co_hai, t)
    return nen * (1 - bat) * gia_sot + (1 - nen) * nham
def nguong_re_nhat(vo_hai, co_hai, cac_nguong, nen, gia_sot):
    return min(chi_phi(vo_hai, co_hai, t, nen, gia_sot) for t in cac_nguong)

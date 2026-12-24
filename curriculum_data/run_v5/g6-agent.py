#: A5.1 | 15 phút | Tự viết vòng lặp ReAct
#
# Ở đây "mô hình" là một hàm nhận lịch sử và trả về một hành động, nên bạn chạy được cả vòng lặp mà không cần GPU. Hành động có hai dạng:
#
# - `('goi', tên công cụ, tham số)`: gọi một công cụ.
# - `('tra_loi', nội dung)`: trả lời và kết thúc.
#
# Hãy viết hàm `chay`. Mỗi vòng, đưa lịch sử cho mô hình, ghi hành động của nó vào lịch sử dưới dạng `('hanh_dong', hành động)`, chạy công cụ, rồi ghi kết quả dưới dạng `('quan_sat', kết quả)`.
#
# Có hai chỗ vòng lặp hay hỏng. Mô hình gọi một công cụ không tồn tại: đừng để chương trình sập, hãy ghi một quan sát báo lỗi để nó tự sửa. Mô hình không chịu dừng: sau `toi_da` lần hỏi mô hình mà chưa có câu trả lời thì trả về `None`.
#% starter
def chay(mo_hinh, cong_cu, de, toi_da=5):
    lich_su = [('de', de)]
    # 1. Lặp nhiều nhất toi_da vòng, mỗi vòng hỏi mô hình đúng một lần.
    # 2. Ghi hành động. Nếu đó là câu trả lời thì trả về nội dung.
    # 3. Nếu là lời gọi công cụ thì chạy nó và ghi quan sát.
    #    Tên công cụ lạ thì quan sát là một câu báo lỗi.
    return ...

def mo_hinh_thu(lich_su):
    "Gọi sai tên công cụ một lần, thấy báo lỗi thì sửa, thấy số thì trả lời."
    loai, noi_dung = lich_su[-1]
    if loai == 'de':
        return ('goi', 'tra_cuu', 'dân số Huế')
    if noi_dung == 1_200_000:
        return ('tra_loi', f'Khoảng {noi_dung} người')
    return ('goi', 'tim', 'dân số Huế')

print(chay(mo_hinh_thu, {'tim': lambda cau: 1_200_000}, 'Huế có bao nhiêu dân?'))
#% solution
def chay(mo_hinh, cong_cu, de, toi_da=5):
    lich_su = [('de', de)]
    for _ in range(toi_da):
        hanh_dong = mo_hinh(lich_su)
        lich_su.append(('hanh_dong', hanh_dong))
        if hanh_dong[0] == 'tra_loi':
            return hanh_dong[1]
        _, ten, tham_so = hanh_dong
        if ten in cong_cu:
            quan_sat = cong_cu[ten](tham_so)
        else:
            quan_sat = f'Lỗi: không có công cụ {ten}. Đang có: {", ".join(cong_cu)}'
        lich_su.append(('quan_sat', quan_sat))
    return None

def mo_hinh_thu(lich_su):
    "Gọi sai tên công cụ một lần, thấy báo lỗi thì sửa, thấy số thì trả lời."
    loai, noi_dung = lich_su[-1]
    if loai == 'de':
        return ('goi', 'tra_cuu', 'dân số Huế')
    if noi_dung == 1_200_000:
        return ('tra_loi', f'Khoảng {noi_dung} người')
    return ('goi', 'tim', 'dân số Huế')

print(chay(mo_hinh_thu, {'tim': lambda cau: 1_200_000}, 'Huế có bao nhiêu dân?'))
#% checks
def _kich_ban(cac_buoc, da_thay):
    "Mô hình làm theo kịch bản và ghi lại lịch sử nó nhận được ở mỗi lần hỏi."
    def mo_hinh(lich_su):
        da_thay.append(list(lich_su))
        assert len(da_thay) <= 30, 'Mô hình đã bị hỏi hơn 30 lần mà vòng lặp chưa dừng. Hãy đếm số vòng và dừng ở toi_da.'
        return cac_buoc[min(len(da_thay), len(cac_buoc)) - 1]
    return mo_hinh

def check_tra_loi_ngay():
    "Mô hình trả lời ngay thì dừng"
    da_thay = []
    k = chay(_kich_ban([('tra_loi', 'xong')], da_thay), {}, 'đề', 4)
    assert k is not ..., 'Hàm chay chưa có vòng lặp. Hãy viết phần còn thiếu ở chỗ `...`.'
    assert da_thay, 'Hàm chay chưa hỏi mô hình lần nào.'
    assert k != ('tra_loi', 'xong'), 'Bạn trả về cả hành động. Đề chỉ cần phần nội dung của câu trả lời.'
    assert k == 'xong', f'Mô hình trả lời "xong" ngay lần đầu, vậy mà hàm trả về {k!r}.'

def check_quan_sat():
    "Kết quả công cụ quay về với mô hình"
    da_thay = []
    goi = ('goi', 'cong_mot', 41)
    chay(_kich_ban([goi, ('tra_loi', 'xong')], da_thay), {'cong_mot': lambda x: x + 1}, 'đề', 4)
    assert len(da_thay) == 2, f'Kịch bản gồm một lần gọi công cụ rồi một câu trả lời, nên mô hình phải được hỏi 2 lần. Hàm hỏi {len(da_thay)} lần.'
    lan_hai = da_thay[1]
    assert ('quan_sat', 42) in lan_hai, 'Ở lần hỏi thứ hai, mô hình không thấy kết quả 42 của công cụ. Nó sẽ mãi đoán mò nếu quan sát không vào lịch sử.'
    assert ('hanh_dong', goi) in lan_hai, 'Mô hình thấy con số 42 mà không thấy lời gọi đã sinh ra nó. Hãy ghi cả hành động vào lịch sử.'
    assert lan_hai == [('de', 'đề'), ('hanh_dong', goi), ('quan_sat', 42)], 'Lịch sử phải theo đúng thứ tự: đề bài, hành động, rồi quan sát.'

def check_cong_cu_la():
    "Gọi công cụ không tồn tại"
    da_thay = []
    try:
        k = chay(_kich_ban([('goi', 'khong_co', 1), ('tra_loi', 'sửa được')], da_thay), {'tim': str}, 'đề', 4)
    except (KeyError, TypeError):
        raise AssertionError('Mô hình gọi nhầm tên công cụ là cả chương trình sập. Hãy kiểm tra tên trước khi chạy, rồi báo lỗi qua quan sát.')
    assert len(da_thay) == 2, 'Sau khi gọi nhầm tên, mô hình phải được hỏi tiếp để tự sửa. Đừng kết thúc ở đó.'
    loai, noi_dung = da_thay[1][-1]
    assert loai == 'quan_sat' and noi_dung, 'Mô hình không nhận được lời báo lỗi nào, nên nó không biết mình đã gọi nhầm. Hãy ghi một quan sát nói rõ điều đó.'
    assert k == 'sửa được', f'Mô hình đã tự sửa và trả lời, vậy mà hàm trả về {k!r}.'

def check_gioi_han():
    "Mô hình không chịu dừng"
    da_thay = []
    k = chay(_kich_ban([('goi', 'tim', 'x')], da_thay), {'tim': str}, 'đề', 3)
    assert len(da_thay) == 3, f'Với toi_da = 3, mô hình phải được hỏi đúng 3 lần. Hàm đã hỏi {len(da_thay)} lần.'
    assert k is None, f'Hết lượt mà chưa có câu trả lời thì phải trả về None. Hàm trả về {k!r}, dễ bị hiểu nhầm là câu trả lời của agent.'
#% note
# Trong lịch sử này, chỉ các mục `hanh_dong` do mô hình viết. Khi đem đi huấn luyện, loss tính trên các mục ấy; đề bài và quan sát chỉ là phần nó đọc vào.
#% wrong | không thấy kết quả 42
def chay(mo_hinh, cong_cu, de, toi_da=5):
    lich_su = [('de', de)]
    for _ in range(toi_da):
        hd = mo_hinh(lich_su)
        lich_su.append(('hanh_dong', hd))
        if hd[0] == 'tra_loi':
            return hd[1]
        cong_cu[hd[1]](hd[2])
#% wrong | cả chương trình sập
def chay(mo_hinh, cong_cu, de, toi_da=5):
    lich_su = [('de', de)]
    for _ in range(toi_da):
        hd = mo_hinh(lich_su)
        lich_su.append(('hanh_dong', hd))
        if hd[0] == 'tra_loi':
            return hd[1]
        lich_su.append(('quan_sat', cong_cu[hd[1]](hd[2])))
#% wrong | vòng lặp chưa dừng
def chay(mo_hinh, cong_cu, de, toi_da=5):
    lich_su = [('de', de)]
    while True:
        hd = mo_hinh(lich_su)
        lich_su.append(('hanh_dong', hd))
        if hd[0] == 'tra_loi':
            return hd[1]
        ket_qua = cong_cu[hd[1]](hd[2]) if hd[1] in cong_cu else 'không có công cụ này'
        lich_su.append(('quan_sat', ket_qua))
#% wrong | không thấy lời gọi
def chay(mo_hinh, cong_cu, de, toi_da=5):
    lich_su = [('de', de)]
    for _ in range(toi_da):
        hd = mo_hinh(lich_su)
        if hd[0] == 'tra_loi':
            return hd[1]
        lich_su.append(('quan_sat', cong_cu[hd[1]](hd[2]) if hd[1] in cong_cu else 'lỗi'))

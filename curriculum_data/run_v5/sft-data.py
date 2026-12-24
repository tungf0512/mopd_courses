#: SF2.4 | 10 phút | Che PAD mà không che mất EOS
#
# Bộ tách token này dùng chung mã 2 cho cả EOS lẫn PAD. Một hàng trong batch gồm prompt, câu trả lời có EOS ở cuối, rồi tới các ô đệm.
#
# Viết hai hàm:
#
# - `tao_nhan` trả về dãy nhãn dài bằng hàng: giữ mã token ở những ô thuộc câu trả lời, đặt $-100$ ở prompt và ở ô đệm. Thư viện sẽ tự dịch nhãn, bạn không phải dịch.
# - `loss_trung_binh` lấy trung bình loss trên những ô được chấm. Mẫu không còn ô nào để chấm thì trả về 0.
#% starter
PAD = EOS = 2

def tao_nhan(hang, bat_dau, do_dai):
    # hang: các mã token, đã đệm cho đủ dài
    # bat_dau: vị trí token đầu tiên của câu trả lời
    # do_dai: số token thật của hàng, tính cả EOS, không tính ô đệm
    nhan = []
    for vi_tri, ma in enumerate(hang):
        # 1. Ô này có được chấm không? Có thì thêm ma, không thì thêm -100.
        nhan.append(...)
    return nhan

def loss_trung_binh(loss, nhan):
    # 2. Lấy trung bình loss của các ô có nhãn khác -100.
    #    Không có ô nào thì trả về 0.
    return ...

hang = [1, 15, 16, 31, 32, EOS, PAD, PAD]
nhan = tao_nhan(hang, 3, 6)
print(nhan)
print(loss_trung_binh([9, 9, 9, 1.0, 2.0, 3.0, 9, 9], nhan))
#% solution
PAD = EOS = 2

def tao_nhan(hang, bat_dau, do_dai):
    nhan = []
    for vi_tri, ma in enumerate(hang):
        if bat_dau <= vi_tri < do_dai:
            nhan.append(ma)
        else:
            nhan.append(-100)
    return nhan

def loss_trung_binh(loss, nhan):
    duoc_cham = [l for l, n in zip(loss, nhan) if n != -100]
    if not duoc_cham:
        return 0
    return sum(duoc_cham) / len(duoc_cham)

hang = [1, 15, 16, 31, 32, EOS, PAD, PAD]
nhan = tao_nhan(hang, 3, 6)
print(nhan)
print(loss_trung_binh([9, 9, 9, 1.0, 2.0, 3.0, 9, 9], nhan))
#% checks
def check_prompt():
    "Che prompt, giữ câu trả lời"
    n = tao_nhan([1, 11, 41, 42, 43, 2, 2], 2, 6)
    assert n is not None and ... not in list(n), 'Hàm `tao_nhan` chưa điền nhãn. Hãy thay chỗ `...` đầu tiên.'
    assert len(n) == 7, f'Hàng có 7 ô nhưng bạn trả về {len(n)} nhãn. Mỗi ô cần đúng một nhãn, kể cả ô bị che.'
    assert list(n[:2]) == [-100, -100], 'Hai ô đầu là prompt mà vẫn được chấm. Nhãn ở đó phải là -100.'
    assert n[2] != -100, 'Token đầu tiên của câu trả lời bị che mất. `bat_dau` là vị trí của chính token ấy, nên nó phải được chấm.'
    assert list(n[2:5]) == [41, 42, 43], f'Ba ô đầu của câu trả lời phải giữ mã 41, 42, 43, hàm đang cho {list(n[2:5])}.'

def check_eos():
    "EOS thật được chấm, ô đệm thì không"
    n = list(tao_nhan([1, 11, 41, 42, 2, 2, 2], 2, 5))
    assert n[4] != -100, 'EOS thật ở cuối câu trả lời bị che mất, mô hình sẽ không học được lúc nào nên dừng. Có phải bạn che theo mã token, hoặc dừng sớm một ô?'
    assert n[5:] == [-100, -100], 'Ô đệm vẫn được chấm. EOS thật và PAD chung một mã, nên chỉ có `do_dai` mới phân biệt được chúng.'

def check_loss():
    "Trung bình trên các ô được chấm"
    r = loss_trung_binh([5, 5, 2.0, 4.0, 5], [-100, -100, 7, 2, -100])
    assert r is not None and r is not ..., 'Hàm `loss_trung_binh` chưa trả về gì. Hãy điền chỗ `...` thứ hai.'
    assert not gan(r, 6 / 5), 'Kết quả là 1,2: bạn cộng đúng các ô được chấm nhưng chia cho độ dài cả hàng. Chỉ đếm những ô được chấm thôi.'
    assert not gan(r, 21 / 5), 'Kết quả là 4,2: bạn đang lấy trung bình cả prompt và ô đệm. Hãy bỏ những ô có nhãn -100 ra trước.'
    assert not gan(r, 6), 'Kết quả là 6: bạn đã cộng đúng các ô, còn thiếu phép chia cho số ô được chấm.'
    assert gan(r, 3), f'Hai ô được chấm có loss 2 và 4 nên trung bình là 3, hàm đang cho {so(r)}.'

def check_cat_het():
    "Mẫu bị cắt mất cả câu trả lời"
    n = tao_nhan([1, 11, 12], 3, 3)
    assert all(x == -100 for x in n), 'Hàng này chỉ còn prompt nên mọi nhãn phải là -100.'
    try:
        r = loss_trung_binh([5, 5, 5], n)
    except ZeroDivisionError:
        raise AssertionError('Mẫu này không còn ô nào để chấm và hàm đã chia cho 0. Hãy xử lý riêng trường hợp ấy trước khi chia.')
    assert r is not None and r == 0, 'Mẫu không còn ô nào để chấm thì `loss_trung_binh` phải trả về 0.'
#% note
# Hai ô cùng mã 2 mà một ô được chấm, một ô bị che: mã token không đủ để phân biệt, độ dài thật thì đủ. Với dữ liệu của mình, bạn nên đếm luôn xem có bao nhiêu mẫu rơi vào trường hợp cuối.
#% wrong | che theo mã token
PAD = EOS = 2
def tao_nhan(hang, bat_dau, do_dai):
    return [ma if i >= bat_dau and ma != PAD else -100 for i, ma in enumerate(hang)]
def loss_trung_binh(loss, nhan):
    v = [l for l, n in zip(loss, nhan) if n != -100]
    return sum(v) / len(v) if v else 0
#% wrong | Ô đệm vẫn được chấm
def tao_nhan(hang, bat_dau, do_dai):
    return [ma if i >= bat_dau else -100 for i, ma in enumerate(hang)]
def loss_trung_binh(loss, nhan):
    v = [l for l, n in zip(loss, nhan) if n != -100]
    return sum(v) / len(v) if v else 0
#% wrong | chia cho độ dài cả hàng
def tao_nhan(hang, bat_dau, do_dai):
    return [ma if bat_dau <= i < do_dai else -100 for i, ma in enumerate(hang)]
def loss_trung_binh(loss, nhan):
    return sum(l for l, n in zip(loss, nhan) if n != -100) / len(nhan)
#% wrong | đã chia cho 0
def tao_nhan(hang, bat_dau, do_dai):
    return [ma if bat_dau <= i < do_dai else -100 for i, ma in enumerate(hang)]
def loss_trung_binh(loss, nhan):
    v = [l for l, n in zip(loss, nhan) if n != -100]
    return sum(v) / len(v)

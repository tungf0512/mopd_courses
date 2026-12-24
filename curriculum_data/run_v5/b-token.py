#: B2.2 | 12 phút | Dùng từ điển BPE để cắt một từ mới
#
# Học BPE xong, ta có một danh sách các lần gộp, xếp theo thứ tự đã học. Khi gặp một từ mới, tokenizer cắt nó thành ký tự rồi **làm lại từng lần gộp theo đúng thứ tự ấy**.
#
# Viết hàm `ma_hoa` làm việc đó. Với mỗi cặp `(trai, phai)`, đi từ trái sang phải trong danh sách mảnh; chỗ nào hai mảnh đứng cạnh nhau đúng là cặp ấy thì nối lại thành một.
#% starter
def ma_hoa(tu, cac_lan_gop):
    manh = list(tu)
    for trai, phai in cac_lan_gop:
        # Dựng danh sách mảnh mới từ danh sách manh:
        # - đi từ trái sang phải, xem mảnh đang đứng và mảnh ngay sau nó;
        # - đúng cặp cần gộp thì thêm mảnh đã nối rồi bước qua cả hai;
        # - không đúng thì chép mảnh đang đứng sang và bước một ô.
        manh = ...
    return manh

cac_lan_gop = [('a', 'l'), ('al', 'l'), ('t', 'all'), ('e', 'r')]
print(ma_hoa('tall', cac_lan_gop))
print(ma_hoa('taller', cac_lan_gop))
print(ma_hoa('later', cac_lan_gop))
#% solution
def ma_hoa(tu, cac_lan_gop):
    manh = list(tu)
    for trai, phai in cac_lan_gop:
        moi, i = [], 0
        while i < len(manh):
            if i + 1 < len(manh) and manh[i] == trai and manh[i + 1] == phai:
                moi.append(trai + phai)
                i += 2
            else:
                moi.append(manh[i])
                i += 1
        manh = moi
    return manh

cac_lan_gop = [('a', 'l'), ('al', 'l'), ('t', 'all'), ('e', 'r')]
print(ma_hoa('tall', cac_lan_gop))
print(ma_hoa('taller', cac_lan_gop))
print(ma_hoa('later', cac_lan_gop))
#% checks
def _viet(manh):
    return ' + '.join(map(str, manh)) or 'danh sách rỗng'

def check_mot_cap():
    "Gộp một cặp"
    m = ma_hoa('lan', [('a', 'n')])
    assert m is not None and m is not ..., 'Hàm chưa trả về danh sách mảnh. Hãy điền vào chỗ `...`.'
    assert isinstance(m, list), 'Hàm phải trả về một danh sách các mảnh chữ.'
    assert ''.join(m) == 'lan', f'Ghép các mảnh lại phải ra đúng từ "lan", hàm đang cho {_viet(m)}. Mảnh nào không gộp thì vẫn phải chép sang, và cặp đã gộp thì bước qua cả hai.'
    assert m == ['l', 'an'], f'Với cặp a, n thì "lan" phải thành l + an, hàm đang cho {_viet(m)}.'

def check_moi_cho():
    "Gộp ở mọi chỗ, không chồng lên nhau"
    m = ma_hoa('mama', [('m', 'a')])
    assert m != ['ma', 'm', 'a'], 'Trong "mama" có hai chỗ m đứng trước a, bạn mới gộp chỗ đầu tiên.'
    assert m == ['ma', 'ma'], f'"mama" với cặp m, a phải thành ma + ma, hàm đang cho {_viet(m)}.'
    m = ma_hoa('aaa', [('a', 'a')])
    assert m != ['aa', 'aa'], 'Từ "aaa" có 3 chữ mà hàm cho ra 4. Chữ a ở giữa đã thuộc về mảnh đầu, không được dùng lại.'
    assert m == ['aa', 'a'], f'"aaa" với cặp a, a phải thành aa + a, hàm đang cho {_viet(m)}.'

def check_ca_manh():
    "So cả mảnh, không so vài chữ ở mép"
    m = ma_hoa('xab', [('x', 'a'), ('a', 'b')])
    assert m != ['xab'], 'Sau lần gộp đầu ta có xa và b. Mảnh đứng trước b là xa, không phải a, nên cặp a, b không khớp. Hãy so nguyên cả mảnh.'
    assert m == ['xa', 'b'], f'"xab" phải thành xa + b, hàm đang cho {_viet(m)}.'

def check_thu_tu():
    "Theo đúng thứ tự đã học"
    m = ma_hoa('abc', [('b', 'c'), ('a', 'b')])
    assert m != ['ab', 'c'], 'Cặp b, c được học trước nên phải gộp trước. Khi đó b không còn đứng riêng để ghép với a. Bạn đang ưu tiên từ trái sang phải thay vì theo thứ tự học.'
    assert m == ['a', 'bc'], f'"abc" phải thành a + bc, hàm đang cho {_viet(m)}.'
    m = ma_hoa('abc', [('a', 'b'), ('ab', 'c')])
    assert m == ['abc'], f'Lần gộp sau được dùng mảnh do lần gộp trước tạo ra: ab rồi ab + c. Hàm đang cho {_viet(m)}.'
#% note
# "later" không có trong kho chữ lúc học mà vẫn cắt được, chỉ là ra nhiều mảnh hơn. Tokenizer thật làm đúng việc này, thường bắt đầu từ byte thay vì từ ký tự.
#% wrong | mới gộp chỗ đầu tiên
def ma_hoa(tu, cac_lan_gop):
    manh = list(tu)
    for trai, phai in cac_lan_gop:
        for i in range(len(manh) - 1):
            if manh[i] == trai and manh[i + 1] == phai:
                manh = manh[:i] + [trai + phai] + manh[i + 2:]
                break
    return manh
#% wrong | không được dùng lại
def ma_hoa(tu, cac_lan_gop):
    manh = list(tu)
    for trai, phai in cac_lan_gop:
        moi, i = [], 0
        while i < len(manh):
            if i + 1 < len(manh) and manh[i] == trai and manh[i + 1] == phai:
                moi.append(trai + phai)
                i += 2 if trai != phai or i + 2 >= len(manh) else 1
                if trai == phai and i + 1 >= len(manh):
                    break
            else:
                moi.append(manh[i])
                i += 1
        manh = moi
    return manh
#% wrong | thay vì theo thứ tự học
def ma_hoa(tu, cac_lan_gop):
    tu_dien = {a + b for a, b in cac_lan_gop} | set(tu)
    manh = []
    while tu:
        dai = max(n for n in range(1, len(tu) + 1) if tu[:n] in tu_dien)
        manh.append(tu[:dai])
        tu = tu[dai:]
    return manh
#% wrong | so nguyên cả mảnh
def ma_hoa(tu, cac_lan_gop):
    chuoi = ' '.join(tu)
    for trai, phai in cac_lan_gop:
        chuoi = chuoi.replace(trai + ' ' + phai, trai + phai)
    return chuoi.split()

#: TK1.5 | 15 phút | Hiện chữ theo từng token mà không ra ký tự lỗi
#
# Mô hình trả về từng token, mỗi token là một nhóm byte. Muốn hiện chữ ngay, ta phải tách phần đầu đã đủ byte để giải mã, và giữ lại phần đuôi còn dang dở.
#
# Viết hàm `tach(buf)` nhận một chuỗi byte và trả về một cặp: chữ giải mã được từ phần đầu trọn vẹn, và các byte còn thiếu chưa giải mã. Byte đầu của mỗi ký tự UTF-8 cho biết ký tự ấy dài mấy byte:
#
# - nhỏ hơn `0x80`: 1 byte (chữ ASCII);
# - từ `0xC0`: 2 byte; từ `0xE0`: 3 byte (như "ắ"); từ `0xF0`: 4 byte (như 😀).
#
# Đừng dùng `errors='replace'` hay `errors='ignore'`: chúng giấu lỗi chứ không chờ byte.
#% starter
def tach(buf):
    i = 0
    # Đi từ đầu buf. Ở mỗi vị trí, đọc byte đầu để biết ký tự dài n byte.
    # Nếu còn đủ n byte thì nhảy qua ký tự ấy, nếu không thì dừng.
    # Trả về (buf[:i] đã giải mã, buf[i:]).
    return ...

# ---- Phần dưới đã viết sẵn ----
def hien_tung_token(cac_token):
    cho, hien = b'', []
    for tok in cac_token:
        ket_qua = tach(cho + tok)
        if ket_qua is None or ket_qua is ...:
            return hien
        chu, cho = ket_qua
        hien.append(chu)
    return hien

van_ban = 'Chào ắ😀'.encode('utf-8')
cac_token = [van_ban[:3], van_ban[3:7], van_ban[7:9], van_ban[9:]]
print(hien_tung_token(cac_token))
#% solution
def tach(buf):
    i = 0
    while i < len(buf):
        b = buf[i]
        if b < 0x80:
            n = 1
        elif b >= 0xF0:
            n = 4
        elif b >= 0xE0:
            n = 3
        else:
            n = 2
        if i + n > len(buf):
            break
        i += n
    return buf[:i].decode('utf-8'), buf[i:]

# ---- Phần dưới đã viết sẵn ----
def hien_tung_token(cac_token):
    cho, hien = b'', []
    for tok in cac_token:
        ket_qua = tach(cho + tok)
        if ket_qua is None or ket_qua is ...:
            return hien
        chu, cho = ket_qua
        hien.append(chu)
    return hien

van_ban = 'Chào ắ😀'.encode('utf-8')
cac_token = [van_ban[:3], van_ban[3:7], van_ban[7:9], van_ban[9:]]
print(hien_tung_token(cac_token))
#% checks
def check_ascii():
    "Chữ ASCII đi qua ngay"
    k = tach(b'abc')
    assert k is not None and k is not ..., 'Hàm chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert len(k) == 2, 'Hàm phải trả về một cặp: (chữ giải mã được, byte còn lại).'
    assert k == ('abc', b''), f'Với b"abc", phải được ("abc", b""), hàm đang cho {k}.'

def check_cho_byte():
    "Giữ lại ký tự còn dang dở"
    a = 'aắ'.encode('utf-8')          # 1 + 3 byte
    k = tach(a[:3])
    assert '\ufffd' not in k[0], 'Chữ hiện ra có ký tự lỗi. Bạn đang giải mã cả phần dang dở thay vì giữ nó lại.'
    assert k[0] != '', 'Chữ "a" đã đủ byte mà chưa được hiện. Chỉ giữ lại phần dang dở ở cuối.'
    assert k == ('a', a[1:3]), f'Với "a" cộng 2 trong 3 byte của "ắ", phải hiện "a" và giữ 2 byte, hàm đang cho {k}.'

def check_bon_byte():
    "Ký tự 4 byte như emoji"
    e = '😀'.encode('utf-8')
    k = tach(b'x' + e[:3])
    assert k != ('x', b'') and '\ufffd' not in k[0], 'Emoji cần 4 byte. Bạn đang coi mọi ký tự không phải ASCII là 3 byte? Byte đầu từ 0xF0 trở lên báo 4 byte.'
    assert k == ('x', e[:3]), f'Với "x" cộng 3 byte đầu của 😀, phải hiện "x" và giữ 3 byte, hàm đang cho {k}.'

def check_ca_dong():
    "Ghép lại đúng văn bản gốc"
    goc = 'Tiếng Việt 😀 ổn'
    b = goc.encode('utf-8')
    cac_token = [b[i:i + 3] for i in range(0, len(b), 3)]
    hien = hien_tung_token(cac_token)
    assert ''.join(hien) == goc, f'Ghép các mảnh đã hiện được "{"".join(hien)}", khác văn bản gốc.'
#% note
# Hai token đầu tiên của chữ "ắ" hiện ra chuỗi rỗng: bộ giải mã đang chờ. Thư viện thật làm đúng việc này với một bộ giải mã tăng dần, và cũng phải quyết định làm gì nếu câu bị cắt ngang khi còn byte dang dở.
#% wrong | giải mã cả phần dang dở
def tach(buf):
    return buf.decode('utf-8', errors='replace'), b''
#% wrong | coi mọi ký tự không phải ASCII là 3 byte
def tach(buf):
    i = 0
    while i < len(buf):
        n = 1 if buf[i] < 0x80 else 3
        if i + n > len(buf):
            break
        i += n
    try:
        return buf[:i].decode('utf-8'), buf[i:]
    except UnicodeDecodeError:
        return buf[:i].decode('utf-8', errors='replace'), b''
#% wrong | Chỉ giữ lại phần dang dở
def tach(buf):
    try:
        return buf.decode('utf-8'), b''
    except UnicodeDecodeError:
        return '', buf

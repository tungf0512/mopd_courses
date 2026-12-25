#: TC1.6 | 12 phút | Viết bộ lọc đứng cạnh mô hình
#
# Mô hình đã viết `{"day":` và phải viết tiếp một số rồi đóng ngoặc. Máy trạng thái `buoc` cho sẵn: đưa trạng thái và **một ký tự**, nó trả về trạng thái mới, hoặc `None` nếu ký tự ấy sai luật. Từ `None` thì đi đâu cũng là `None`.
#
# - Viết `di_het(tt, token)`: cho cả token đi qua máy, trả về trạng thái cuối cùng.
# - Viết `che(xac_suat, tt)`: nhận từ điển token và xác suất, trả về cặp gồm phân phối đã che và $Z$. Phân phối chỉ chứa token được phép, đã chia lại cho tổng bằng 1. $Z$ là tổng xác suất **trước** khi chia. Nếu không token nào được phép, trả về `({}, 0.0)`.
#% starter
def buoc(tt, ky_tu):
    if tt in ("chờ số", "có số") and ky_tu.isdigit():
        return "có số"
    if tt == "có số" and ky_tu == "}":
        return "xong"
    return None

def di_het(tt, token):
    # Đi từng ký tự của token, mỗi lần cập nhật trạng thái.
    ...
    return tt

def che(xac_suat, tt):
    # 1. Giữ lại những token mà di_het không trả về None.
    # 2. Tính Z, xử lý trường hợp ngõ cụt, rồi chia lại.
    con_lai = dict(xac_suat)
    Z = 1.0
    ...
    return con_lai, Z

xac_suat = {"2": 0.30, "}": 0.25, "2}": 0.05, "2,": 0.25, "mai": 0.15}
print(che(xac_suat, "có số"))
print(che(xac_suat, "chờ số"))
#% solution
def buoc(tt, ky_tu):
    if tt in ("chờ số", "có số") and ky_tu.isdigit():
        return "có số"
    if tt == "có số" and ky_tu == "}":
        return "xong"
    return None

def di_het(tt, token):
    for ky_tu in token:
        tt = buoc(tt, ky_tu)
    return tt

def che(xac_suat, tt):
    con_lai = {t: p for t, p in xac_suat.items() if di_het(tt, t) is not None}
    Z = sum(con_lai.values())
    if Z == 0:
        return {}, 0.0
    return {t: p / Z for t, p in con_lai.items()}, Z

xac_suat = {"2": 0.30, "}": 0.25, "2}": 0.05, "2,": 0.25, "mai": 0.15}
print(che(xac_suat, "có số"))
print(che(xac_suat, "chờ số"))
#% checks
_P = {"7": 0.2, "}": 0.1, "78}": 0.1, "7,": 0.4, "a": 0.2}

def check_di_het():
    "Cả token đi qua máy"
    assert di_het("chờ số", "7") is not ..., '`di_het` đang trả về `...`. Hãy trả về trạng thái sau ký tự cuối cùng.'
    assert di_het("chờ số", "a") is None, 'Ký tự `a` sai luật mà `di_het` không trả về None. Bạn đã gọi `buoc` cho từng ký tự và lưu trạng thái mới chưa?'
    assert di_het("có số", "7,") is None, 'Token `7,` đang được cho qua. Ký tự đầu đúng luật, nhưng dấu phẩy phía sau thì không. Hãy đi hết token.'
    assert di_het("chờ số", "78}") == "xong", 'Từ "chờ số", token `78}` phải đưa máy tới "xong". Mỗi ký tự phải đi tiếp từ trạng thái mà ký tự trước vừa tạo ra.'

def check_che():
    "Che rồi chia lại"
    ra = che(dict(_P), "có số")
    assert isinstance(ra, tuple) and len(ra) == 2, '`che` phải trả về hai thứ: phân phối đã che và Z.'
    q, Z = ra
    thua = [t for t, p in q.items() if t in ("7,", "a") and p]
    assert not thua, f'Token `{thua[0]}` sai luật mà vẫn có xác suất.'
    assert {"7", "}", "78}"} <= set(q), 'Có token đúng luật bị che oan. Ở trạng thái "có số", cả `7`, `}` và `78}` đều được phép.'
    tong = sum(q.values())
    assert not gan(tong, 0.4), 'Tổng xác suất sau khi che mới là 0,4. Bạn quên chia lại cho Z.'
    assert gan(tong, 1), f'Tổng xác suất sau khi che là {so(tong)}, phải bằng 1.'
    assert not gan(q["7"], 0.4), 'Bạn đang chia đều phần bị che cho các token còn lại. Chia lại phải giữ nguyên tỉ lệ giữa chúng: `7` vẫn gấp đôi `}`.'
    assert gan(q["7"], 0.5), f'Token `7` phải được 0,2/0,4 = 0,5, hàm đang cho {so(q["7"])}.'

def check_z():
    "Z là phần còn lại"
    _, Z = che(dict(_P), "có số")
    assert not gan(Z, 0.6), 'Bạn trả về phần đã bị che, 0,6. Z là phần còn lại.'
    assert not gan(Z, 1), 'Z đang bằng 1. Hãy tính tổng trước khi chia lại, vì sau khi chia thì tổng nào cũng bằng 1.'
    assert gan(Z, 0.4), f'Z phải bằng 0,4, hàm đang cho {so(Z)}.'

def check_ngo_cut():
    "Ngõ cụt"
    try:
        ra = che({"a": 0.5, "}": 0.5}, "chờ số")
    except ZeroDivisionError:
        assert False, 'Không token nào được phép nên Z bằng 0, và bạn đã chia cho 0. Hãy kiểm Z trước khi chia.'
    assert ra[0] == {} and ra[1] == 0, 'Khi không token nào được phép, hãy trả về từ điển rỗng và 0, để người gọi biết đây là ngõ cụt.'
#% note
# Ở trạng thái "có số", mô hình trong khung chỉ còn $Z=0{,}6$: bốn phần mười ý muốn của nó bị gạt đi mà đầu ra vẫn sạch. Ghi lại $Z$ ở mỗi bước chỉ tốn một dòng, vì bạn đã phải tính nó để chia.
#% wrong | dấu phẩy phía sau thì không
def buoc(tt, c):
    if tt in ("chờ số", "có số") and c.isdigit():
        return "có số"
    return "xong" if tt == "có số" and c == "}" else None
def di_het(tt, token):
    return buoc(tt, token[0])
def che(xac_suat, tt):
    return {}, 0.0
#% wrong | trạng thái mà ký tự trước vừa tạo ra
def buoc(tt, c):
    if tt in ("chờ số", "có số") and c.isdigit():
        return "có số"
    return "xong" if tt == "có số" and c == "}" else None
def di_het(tt, token):
    ra = [buoc(tt, c) for c in token]
    return None if None in ra else ra[-1]
def che(xac_suat, tt):
    return {}, 0.0
#% wrong | quên chia lại cho Z
def buoc(tt, c):
    if tt in ("chờ số", "có số") and c.isdigit():
        return "có số"
    return "xong" if tt == "có số" and c == "}" else None
def di_het(tt, token):
    for c in token:
        tt = buoc(tt, c)
    return tt
def che(xac_suat, tt):
    q = {t: p for t, p in xac_suat.items() if di_het(tt, t)}
    return q, sum(q.values())
#% wrong | tính tổng trước khi chia lại
def buoc(tt, c):
    if tt in ("chờ số", "có số") and c.isdigit():
        return "có số"
    return "xong" if tt == "có số" and c == "}" else None
def di_het(tt, token):
    for c in token:
        tt = buoc(tt, c)
    return tt
def che(xac_suat, tt):
    q = {t: p for t, p in xac_suat.items() if di_het(tt, t)}
    Z = sum(q.values())
    q = {t: p / Z for t, p in q.items()}
    return q, sum(q.values())
#% wrong | bạn đã chia cho 0
def buoc(tt, c):
    if tt in ("chờ số", "có số") and c.isdigit():
        return "có số"
    return "xong" if tt == "có số" and c == "}" else None
def di_het(tt, token):
    for c in token:
        tt = buoc(tt, c)
    return tt
def che(xac_suat, tt):
    q = {t: p for t, p in xac_suat.items() if di_het(tt, t)}
    Z = sum(q.values())
    return {t: p / Z for t, p in q.items()} if q else {t: p / Z for t, p in xac_suat.items()}, Z

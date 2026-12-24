#: A4.2 | 12 phút | Rải điểm từng bước lên từng token
#
# Một bộ chấm đã cho điểm ở cuối mỗi bước lập luận. Hãy biến các điểm ấy thành advantage cho từng token, theo đúng công thức $\hat A_{i,t}=\sum_{j:\operatorname{index}(j)\ge t}\tilde r_i^{\operatorname{index}(j)}$.
#
# - `chuan_hoa(nhom)`: `nhom` là danh sách điểm từng bước của mỗi lời giải. Chuẩn hóa bằng trung bình và độ lệch chuẩn tổng thể tính trên **mọi bước của cả nhóm**. Bạn có thể giả sử các điểm không bằng nhau hết.
# - `rai(diem, cuoi_buoc, so_token)`: `cuoi_buoc[j]` là vị trí của token kết thúc bước $j$, và token được đánh số từ 1. Trả về danh sách `so_token` advantage.
#% starter
import numpy as np

def chuan_hoa(nhom):
    # Tính trung bình và độ lệch chuẩn trên mọi bước của cả nhóm,
    # rồi trả về danh sách có cùng hình dạng với nhom.
    return ...

def rai(diem, cuoi_buoc, so_token):
    advantage = []
    for t in range(1, so_token + 1):
        # Token t nhận điểm của những bước nào?
        advantage.append(...)
    return advantage

# Lời giải 6 token, ba bước kết thúc ở token 2, 4 và 6. Bước 2 bị chấm thấp.
print(rai([1, -2, 1], [2, 4, 6], 6))
print(chuan_hoa([[1, 0, 1], [1, 1]]))
#% solution
import numpy as np

def chuan_hoa(nhom):
    moi_buoc = np.concatenate([np.array(diem, dtype=float) for diem in nhom])
    tb, std = float(moi_buoc.mean()), float(moi_buoc.std())
    return [[(d - tb) / std for d in diem] for diem in nhom]

def rai(diem, cuoi_buoc, so_token):
    advantage = []
    for t in range(1, so_token + 1):
        advantage.append(sum(d for d, cuoi in zip(diem, cuoi_buoc) if cuoi >= t))
    return advantage

# Lời giải 6 token, ba bước kết thúc ở token 2, 4 và 6. Bước 2 bị chấm thấp.
print(rai([1, -2, 1], [2, 4, 6], 6))
print(chuan_hoa([[1, 0, 1], [1, 1]]))
#% checks
def check_rai():
    "Mỗi token nhận điểm của những bước kết thúc từ nó trở đi"
    a = rai([1, 10, 100], [2, 3, 5], 5)
    assert a is not None and len(a) == 5, 'Hàm rai phải trả về đủ 5 số cho 5 token.'
    assert all(x is not ... and x is not None for x in a), 'Hàm rai vẫn còn chỗ `...` chưa điền.'
    assert not gan(a, [111] * 5), 'Mọi token đều nhận 111, tức là tổng của cả ba bước. Đó lại là khen chê cả câu. Token 5 không thể có công với những bước đã xong trước nó.'
    assert not gan(a, [1, 1, 10, 100, 100]), 'Mỗi token mới chỉ nhận điểm của bước chứa nó. Theo công thức, nó còn chịu trách nhiệm cho cả các bước phía sau.'
    assert not gan(a, [0, 1, 11, 11, 111]) and not gan(a, [1, 1, 11, 111, 111]), 'Bạn đang cộng ngược chiều: token về sau lại nhận điểm của các bước trước. Hãy cộng từ token ấy trở đi.'
    assert not gan(a, [111, 110, 100, 100, 0]), 'Token cuối mỗi bước không nhận được điểm của chính bước đó. Điều kiện trong công thức là lớn hơn hoặc bằng, không phải lớn hơn hẳn.'
    assert gan(a, [111, 111, 110, 100, 100]), f"Với điểm 1, 10, 100 ở token 2, 3, 5, kết quả phải là 111, 111, 110, 100, 100. Hàm đang cho {', '.join(so(x) for x in a)}."

def check_sau_buoc_cuoi():
    "Token nằm sau bước cuối cùng"
    a = rai([2, 3], [1, 3], 5)
    assert gan(a, [5, 3, 3, 0, 0]), f"Token 4 và 5 không còn bước nào kết thúc từ chúng trở đi, nên phải nhận 0. Hàm đang cho {', '.join(so(x) for x in a)}."

def check_chuan_hoa():
    "Chuẩn hóa trên mọi bước của cả nhóm"
    k = chuan_hoa([[1, 3], [5, 7]])
    assert k is not None and k is not ..., 'Hàm chuan_hoa chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert len(k) == 2 and len(k[0]) == 2, 'Kết quả phải giữ hình dạng của nhóm: hai lời giải, mỗi lời giải hai điểm.'
    v = [float(x) for diem in k for x in diem]
    assert not gan(v, [-1, 1, -1, 1]), 'Hai lời giải ra điểm y hệt nhau dù lời giải sau được chấm cao hơn hẳn. Bạn đang chuẩn hóa riêng từng lời giải, phải gộp mọi bước của cả nhóm.'
    assert not gan(v, [-3, -1, 1, 3]), 'Trung bình đã trừ đúng, còn thiếu phép chia cho độ lệch chuẩn.'
    r5 = 5 ** .5
    assert not gan(v, [-3 / (20 / 3) ** .5, -1 / (20 / 3) ** .5, 1 / (20 / 3) ** .5, 3 / (20 / 3) ** .5], 1e-4), 'Bạn đã dùng độ lệch chuẩn mẫu. Đề hỏi loại tổng thể, chia cho đúng số bước.'
    assert gan(v, [-3 / r5, -1 / r5, 1 / r5, 3 / r5], 1e-4), f"Điểm 1, 3, 5, 7 phải thành −1,3416, −0,4472, 0,4472, 1,3416. Hàm đang cho {', '.join(so(x) for x in v)}."
#% note
# Ở ví dụ in ra, token của bước 1 nhận 0 dù bước 1 được chấm tốt: điểm xấu của bước 2 đã trừ mất. Token của bước 3 thì không dính điểm xấu ấy. Chỉ chấm kết quả thì cả sáu token sẽ nhận chung một số.
#% wrong | cộng ngược chiều
def rai(diem, cuoi_buoc, so_token):
    return [sum(d for d, cuoi in zip(diem, cuoi_buoc) if cuoi <= t) for t in range(1, so_token + 1)]
def chuan_hoa(nhom):
    return nhom
#% wrong | lớn hơn hoặc bằng
def rai(diem, cuoi_buoc, so_token):
    return [sum(d for d, cuoi in zip(diem, cuoi_buoc) if cuoi > t) for t in range(1, so_token + 1)]
def chuan_hoa(nhom):
    return nhom
#% wrong | bước chứa nó
def rai(diem, cuoi_buoc, so_token):
    return [next((d for d, cuoi in zip(diem, cuoi_buoc) if cuoi >= t), 0) for t in range(1, so_token + 1)]
def chuan_hoa(nhom):
    return nhom
#% wrong | chuẩn hóa riêng từng lời giải
import numpy as np
def rai(diem, cuoi_buoc, so_token):
    return [sum(d for d, cuoi in zip(diem, cuoi_buoc) if cuoi >= t) for t in range(1, so_token + 1)]
def chuan_hoa(nhom):
    return [(np.array(d) - np.mean(d)) / np.std(d) for d in nhom]

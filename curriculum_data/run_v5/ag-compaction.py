#: AG6.3 | 10 phút | Mỗi token nặng bao nhiêu khi rollout vỡ thành đoạn
#
# Sau vài lần nén, một rollout gồm nhiều đoạn có số token được học khác nhau, ví dụ `[6, 4, 2]`. Có hai cách gộp loss:
#
# - `"theo_doan"`: lấy trung bình trong từng đoạn, rồi lấy trung bình các đoạn.
# - `"theo_token"`: cộng loss của mọi token rồi chia cho tổng số token.
#
# Viết `trong_so(do_dai, cach)` trả về trọng số của **một** token ở mỗi đoạn. Rồi viết `loss_rollout(loss_cac_doan, cach)` dùng các trọng số ấy để gộp loss. Với cả hai cách, tổng trọng số của mọi token phải bằng 1.
#% starter
def trong_so(do_dai, cach):
    # do_dai: số token được học ở từng đoạn.
    # Trả về một danh sách, mỗi đoạn một số: trọng số của một token trong đoạn đó.
    return ...

def loss_rollout(loss_cac_doan, cach):
    # loss_cac_doan: mỗi đoạn là danh sách loss của từng token.
    # Lấy trọng số từ trong_so, rồi cộng loss của mọi token nhân với trọng số của nó.
    return ...

print(trong_so([6, 4, 2], "theo_doan"))
print(trong_so([6, 4, 2], "theo_token"))
print(loss_rollout([[1.0] * 6, [1.0] * 4, [4.0] * 2], "theo_doan"))
#% solution
def trong_so(do_dai, cach):
    if cach == "theo_doan":
        so_doan = len(do_dai)
        return [1 / (so_doan * n) for n in do_dai]
    tong = sum(do_dai)
    return [1 / tong for n in do_dai]

def loss_rollout(loss_cac_doan, cach):
    do_dai = [len(doan) for doan in loss_cac_doan]
    w = trong_so(do_dai, cach)
    tong = 0.0
    for trong, doan in zip(w, loss_cac_doan):
        tong += trong * sum(doan)
    return tong

print(trong_so([6, 4, 2], "theo_doan"))
print(trong_so([6, 4, 2], "theo_token"))
print(loss_rollout([[1.0] * 6, [1.0] * 4, [4.0] * 2], "theo_doan"))
#% checks
def check_theo_token():
    "Chia cho tổng số token"
    w = trong_so([5, 3], "theo_token")
    assert w is not None and w is not ..., 'Hàm `trong_so` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert len(w) == 2, f'Có 2 đoạn nhưng hàm trả về {len(w)} số. Mỗi đoạn một trọng số.'
    assert not gan(w, [1 / 5, 1 / 3]), 'Bạn đang chia cho số token của từng đoạn. Cách "theo_token" chia cho tổng số token của cả rollout.'
    assert gan(w, [1 / 8, 1 / 8]), f'Hai đoạn 5 và 3 token thì mỗi token phải nặng 1/8 = 0,125, hàm đang cho {w}.'

def check_theo_doan():
    "Trung bình trong đoạn rồi trung bình các đoạn"
    w = trong_so([5, 3], "theo_doan")
    assert w is not None and len(w) == 2, 'Cách "theo_doan" chưa trả về hai trọng số.'
    tong = 5 * w[0] + 3 * w[1]
    assert not gan(tong, 2), 'Tổng trọng số mọi token đang là 2. Bạn mới lấy trung bình trong đoạn, còn thiếu bước chia cho số đoạn.'
    assert not gan(w, [1 / 6, 1 / 10]), 'Trọng số bị đảo: đoạn dài đang nặng hơn. Trong đoạn ngắn, mỗi token chiếm phần lớn hơn của đoạn.'
    assert gan(tong, 1), f'Tổng trọng số mọi token phải bằng 1, đang là {so(tong)}.'
    assert gan(w, [1 / 10, 1 / 6]), f'Với đoạn 5 và 3 token phải được 0,1 và khoảng 0,167, hàm đang cho {w}.'

def check_loss():
    "Gộp loss của cả rollout"
    doan = [[1.0] * 5, [3.0] * 3]
    a = loss_rollout(doan, "theo_token")
    b = loss_rollout(doan, "theo_doan")
    assert a is not None and a is not ... and b is not None, 'Hàm `loss_rollout` chưa trả về số nào.'
    assert not gan(a, 14), 'Loss đang là 14, tức tổng chưa nhân trọng số. Hãy nhân loss của mỗi token với trọng số của nó.'
    assert gan(a, 1.75), f'Theo token, (5 × 1 + 3 × 3)/8 phải ra 1,75, hàm đang cho {so(a)}.'
    assert gan(b, 2), f'Theo đoạn, trung bình hai đoạn là (1 + 3)/2 = 2, hàm đang cho {so(b)}.'
#% note
# Với ba đoạn 6, 4, 2 token, cách "theo đoạn" cho token cuối nặng $1/6$, token đầu chỉ $1/18$: gấp ba, chỉ vì đoạn cuối ngắn. Chia cho tổng số token thì ai cũng nặng $1/12$.
#% wrong | còn thiếu bước chia cho số đoạn
def trong_so(do_dai, cach):
    if cach == "theo_doan":
        return [1 / n for n in do_dai]
    return [1 / sum(do_dai) for n in do_dai]
def loss_rollout(loss_cac_doan, cach):
    return 0.0
#% wrong | chia cho số token của từng đoạn
def trong_so(do_dai, cach):
    return [1 / (len(do_dai) * n) if cach == "theo_doan" else 1 / n for n in do_dai]
def loss_rollout(loss_cac_doan, cach):
    return 0.0
#% wrong | tổng chưa nhân trọng số
def trong_so(do_dai, cach):
    if cach == "theo_doan":
        return [1 / (len(do_dai) * n) for n in do_dai]
    return [1 / sum(do_dai) for n in do_dai]
def loss_rollout(loss_cac_doan, cach):
    return sum(sum(d) for d in loss_cac_doan)

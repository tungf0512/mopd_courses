#: DP5.3 | 10 phút | Gộp phiếu thành nhãn mềm mà không mất trọng số
#
# Mỗi phiếu là một cặp `(ten_cap, z)`, với $z=1$ khi người chấm chọn $A$ và $z=0$ khi chọn $B$. Loss của một phiếu là $\ell(m,z)=\operatorname{softplus}(m)-z\,m$.
#
# Thay vì giữ từng phiếu, ta gộp mỗi cặp thành một dòng gồm tỉ lệ chọn $A$ là $t$ và số phiếu $n$. Viết hai hàm:
#
# - `gop(phieu)` trả về dict `ten_cap -> (t, n)`.
# - `loss_gop(margin, bang)` tính loss trung bình từ bảng đã gộp, sao cho kết quả **giống hệt** loss trung bình trên từng phiếu riêng.
#% starter
import math

def softplus(x):
    return math.log1p(math.exp(x))

def gop(phieu):
    # Đếm số phiếu và số phiếu chọn A của từng cặp,
    # rồi trả về dict ten_cap -> (t, n).
    return ...

def loss_gop(margin, bang):
    # margin: dict ten_cap -> m. Loss của một dòng là softplus(m) - t * m.
    # Lấy trung bình các dòng sao cho khớp với trung bình trên từng phiếu.
    return ...

phieu = [("x", 1), ("x", 1), ("x", 1), ("x", 0), ("y", 0)]
bang = gop(phieu)
print(bang)
print(loss_gop({"x": 1.0, "y": 0.0}, bang))
#% solution
import math

def softplus(x):
    return math.log1p(math.exp(x))

def gop(phieu):
    dem, chon_a = {}, {}
    for ten, z in phieu:
        dem[ten] = dem.get(ten, 0) + 1
        chon_a[ten] = chon_a.get(ten, 0) + z
    return {ten: (chon_a[ten] / dem[ten], dem[ten]) for ten in dem}

def loss_gop(margin, bang):
    tong, so_phieu = 0.0, 0
    for ten, (t, n) in bang.items():
        m = margin[ten]
        tong += n * (softplus(m) - t * m)
        so_phieu += n
    return tong / so_phieu

phieu = [("x", 1), ("x", 1), ("x", 1), ("x", 0), ("y", 0)]
bang = gop(phieu)
print(bang)
print(loss_gop({"x": 1.0, "y": 0.0}, bang))
#% checks
import math as _m
def _sp(x):
    return _m.log1p(_m.exp(x))

_PHIEU = [("a", 1), ("a", 0), ("a", 1), ("a", 1), ("a", 1), ("b", 0), ("b", 1)]
_MARGIN = {"a": 0.5, "b": -1.0}

def check_gop():
    "Gộp phiếu thành (t, n)"
    bang = gop(_PHIEU)
    assert bang is not None and bang is not ..., 'Hàm `gop` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert set(bang) == {"a", "b"}, f'Bảng phải có đúng hai cặp "a" và "b", đang có {sorted(bang)}.'
    t, n = bang["a"]
    assert n == 5, f'Cặp "a" có 5 phiếu, bảng ghi n = {n}.'
    assert not gan(t, 4), 'Cặp "a" đang có t = 4: đó là số phiếu chọn A. Hãy chia cho số phiếu để ra tỉ lệ.'
    assert not gan(t, 0.2), 'Cặp "a" đang có t = 0,2: bạn đã đếm phiếu chọn B. t là tỉ lệ chọn A.'
    assert gan(t, 0.8), f'Cặp "a" có 4 trên 5 phiếu chọn A, t phải là 0,8, đang là {so(t)}.'

def check_loss():
    "Loss từ bảng gộp khớp với loss từng phiếu"
    dung = sum(_sp(_MARGIN[c]) - z * _MARGIN[c] for c, z in _PHIEU) / len(_PHIEU)
    x = loss_gop(_MARGIN, gop(_PHIEU))
    assert x is not None and x is not ..., 'Hàm `loss_gop` chưa trả về số nào.'
    khong_trong_so = sum(_sp(_MARGIN[c]) - t * _MARGIN[c] for c, (t, n) in gop(_PHIEU).items()) / 2
    assert not gan(x, khong_trong_so), f'Loss đang là {so(x)}: bạn lấy trung bình các dòng như nhau. Cặp 5 phiếu phải nặng hơn cặp 2 phiếu, hãy nhân với n.'
    sai_dau = sum(n * (_sp(-_MARGIN[c]) - t * _MARGIN[c]) for c, (t, n) in gop(_PHIEU).items()) / 7
    assert not gan(x, sai_dau), 'Bạn đã dùng softplus(−m). Công thức một dòng là softplus(m) − t·m, dấu trừ đã nằm ở số hạng thứ hai.'
    assert gan(x, dung, 1e-9), f'Trung bình trên từng phiếu là {so(dung)}, bảng gộp đang cho {so(x)}.'
#% note
# Cặp năm phiếu với $t=0{,}8$ và năm dòng riêng cho cùng một loss, miễn là nhân với $n$. Quên $n$ thì cặp hai phiếu nặng ngang cặp hai trăm phiếu.
#% wrong | hãy nhân với n
import math
def softplus(x):
    return math.log1p(math.exp(x))
def gop(phieu):
    dem, chon_a = {}, {}
    for ten, z in phieu:
        dem[ten] = dem.get(ten, 0) + 1
        chon_a[ten] = chon_a.get(ten, 0) + z
    return {ten: (chon_a[ten] / dem[ten], dem[ten]) for ten in dem}
def loss_gop(margin, bang):
    return sum(softplus(margin[c]) - t * margin[c] for c, (t, n) in bang.items()) / len(bang)
#% wrong | Hãy chia cho số phiếu để ra tỉ lệ
def gop(phieu):
    dem, chon_a = {}, {}
    for ten, z in phieu:
        dem[ten] = dem.get(ten, 0) + 1
        chon_a[ten] = chon_a.get(ten, 0) + z
    return {ten: (chon_a[ten], dem[ten]) for ten in dem}
def loss_gop(margin, bang):
    return 0.0

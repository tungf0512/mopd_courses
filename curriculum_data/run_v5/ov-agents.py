#: OV8.3 | 12 phút | Dọn bàn cho teacher, rồi chấm lại
#
# Một ván là một danh sách lượt. Mỗi lượt là một `dict` có ba khóa: `nghi` (suy nghĩ), `lam` (hành động), `thay` (quan sát nhận về sau hành động).
#
# - Viết `ngu_canh(de, van, t, giau)`: danh sách những dòng teacher đọc **trước khi** chấm lượt thứ `t` (đếm từ 0). Bắt đầu bằng đề, rồi đi qua từng lượt đã xong theo thứ tự nghĩ, làm, thấy. Khi `giau` là `True`, bỏ các dòng suy nghĩ. Lượt `t` là lượt đang chấm nên chưa có dòng nào của nó.
# - Viết `diem(p, sach, so_doan, keo)`: điểm log-tỉ số của hành động. Student chọn nó với xác suất `p`, teacher không đọc suy nghĩ cũ chọn với xác suất `sach`. Mỗi đoạn suy nghĩ cũ kéo teacher đi thêm `keo` quãng đường từ `sach` tới `p`, tối đa là đi hết quãng đường.
#
# Cuối khung chấm hai lần cùng một lỗi trong ván của bài: lượt 2 và lượt 4.
#% starter
import math

def ngu_canh(de, van, t, giau):
    dong = [de]
    # Đi qua các lượt đã xong. Nhớ: giấu suy nghĩ không có nghĩa là giấu hành động hay quan sát.
    ...
    return dong

def diem(p, sach, so_doan, keo):
    # 1. Teacher đã đi được bao nhiêu phần quãng đường? Không quá 1.
    phan = ...
    # 2. Xác suất teacher cho hành động này, sau khi bị kéo.
    teacher = ...
    # 3. Log của teacher trên student.
    return ...

VAN = [
    {'nghi': 'Chìa chắc ở ngăn kéo.', 'lam': 'mở ngăn kéo', 'thay': 'trống'},
    {'nghi': 'Chắc mình nhìn sót.', 'lam': 'mở lại ngăn kéo', 'thay': 'trống'},
    {'nghi': 'Thử chỗ khác xem.', 'lam': 'đi vào bếp', 'thay': 'có tủ bếp đang đóng'},
    {'nghi': 'Nhưng mình vẫn tin là ngăn kéo.', 'lam': 'mở lại ngăn kéo', 'thay': 'trống'},
]
print('teacher đọc:', ngu_canh('Lấy chìa khóa.', VAN, 3, True))
for t in [1, 3]:
    print(f'lượt {t + 1}: giấu suy nghĩ', diem(0.6, 0.05, 0, 0.3), '| đủ lịch sử', diem(0.6, 0.05, t, 0.3))
#% solution
import math

def ngu_canh(de, van, t, giau):
    dong = [de]
    for luot in van[:t]:
        if not giau:
            dong.append(luot['nghi'])
        dong.append(luot['lam'])
        dong.append(luot['thay'])
    return dong

def diem(p, sach, so_doan, keo):
    phan = min(1.0, keo * so_doan)
    teacher = (1 - phan) * sach + phan * p
    return math.log(teacher / p)

VAN = [
    {'nghi': 'Chìa chắc ở ngăn kéo.', 'lam': 'mở ngăn kéo', 'thay': 'trống'},
    {'nghi': 'Chắc mình nhìn sót.', 'lam': 'mở lại ngăn kéo', 'thay': 'trống'},
    {'nghi': 'Thử chỗ khác xem.', 'lam': 'đi vào bếp', 'thay': 'có tủ bếp đang đóng'},
    {'nghi': 'Nhưng mình vẫn tin là ngăn kéo.', 'lam': 'mở lại ngăn kéo', 'thay': 'trống'},
]
print('teacher đọc:', ngu_canh('Lấy chìa khóa.', VAN, 3, True))
for t in [1, 3]:
    print(f'lượt {t + 1}: giấu suy nghĩ {diem(0.6, 0.05, 0, 0.3):+.2f} | đủ lịch sử {diem(0.6, 0.05, t, 0.3):+.2f}')
#% checks
import math

THU = [
    {'nghi': 'n0', 'lam': 'l0', 'thay': 't0'},
    {'nghi': 'n1', 'lam': 'l1', 'thay': 't1'},
    {'nghi': 'n2', 'lam': 'l2', 'thay': 't2'},
]

def check_du_lich_su():
    "Ngữ cảnh đủ lịch sử"
    v = ngu_canh('đề', THU, 2, False)
    assert v is not None and v is not ..., 'ngu_canh chưa trả về gì.'
    v = list(v)
    assert v != ['đề'], 'Danh sách mới có đề bài. Hãy thêm các dòng của những lượt đã xong ở chỗ `...`.'
    assert 'l2' not in v and 'n2' not in v and 't2' not in v, 'Bạn đã đưa cả lượt đang chấm vào. Khi chấm lượt t, chỉ các lượt trước nó là đã xong.'
    assert v == ['đề', 'n0', 'l0', 't0', 'n1', 'l1', 't1'], f'Mỗi lượt đã xong góp ba dòng theo thứ tự nghĩ, làm, thấy. Hàm đang trả về {v}.'

def check_giau():
    "Ngữ cảnh khi giấu suy nghĩ"
    v = list(ngu_canh('đề', THU, 2, True))
    assert 'n0' not in v and 'n1' not in v, 'Vẫn còn suy nghĩ cũ trong ngữ cảnh khi giau là True.'
    assert 't0' in v and 't1' in v, 'Bạn đã giấu luôn quan sát. Mất nó thì teacher không biết ngăn kéo trống.'
    assert 'l0' in v and 'l1' in v, 'Bạn đã giấu luôn hành động. Trạng thái giữ mọi việc đã làm.'
    assert v == ['đề', 'l0', 't0', 'l1', 't1'], f'Phải còn đề, rồi từng cặp làm và thấy theo đúng thứ tự. Hàm đang trả về {v}.'

def check_diem_sach():
    "Điểm khi không bị kéo"
    v = diem(0.5, 0.1, 0, 0.2)
    assert v is not None and v is not ..., 'diem chưa trả về gì.'
    assert not gan(v, math.log(5)), 'Bạn đã chia ngược. Teacher ít thích hành động này hơn student thì điểm phải âm.'
    assert not gan(v, -0.4), 'Đây là hiệu hai xác suất. Điểm là log của tỉ số.'
    assert gan(v, math.log(0.2)), f'Không có đoạn suy nghĩ nào thì điểm là ln(0,1/0,5), khoảng −1,609. Hàm đang cho {so(v, 4)}.'

def check_diem_keo():
    "Điểm khi bị kéo"
    v = diem(0.5, 0.1, 2, 0.2)
    assert not gan(v, math.log(0.2)), 'Điểm không đổi dù đã có hai đoạn suy nghĩ cũ. Bạn đã dùng so_doan và keo chưa?'
    assert not gan(v, math.log(0.18 / 0.5)), 'Bạn mới kéo một lần. Có hai đoạn suy nghĩ thì teacher đi hai phần quãng đường.'
    assert not gan(v, math.log(0.34 / 0.5)), 'Bạn đã đổi chỗ hai đầu quãng đường. Càng nhiều đoạn suy nghĩ, teacher càng gần student.'
    assert gan(v, math.log(0.26 / 0.5)), f'Hai đoạn, mỗi đoạn 20%: teacher ở 0,6 × 0,1 + 0,4 × 0,5 = 0,26, điểm khoảng −0,654. Hàm đang cho {so(v, 4)}.'
    assert gan(diem(0.5, 0.1, 9, 0.2), 0), 'Chín đoạn, mỗi đoạn 20% là quá 100%. Teacher chỉ đi tới chỗ student rồi dừng, nên điểm phải bằng 0.'
#% note
# Cùng một lỗi: giấu suy nghĩ thì cả hai lượt đều $-2{,}48$; đủ lịch sử thì $-1{,}03$ rồi chỉ còn $-0{,}10$. Hàm đầu của bạn chính là phần "dọn bàn" của State-OPD. Hàm sau là đồ chơi: với mô hình thật, độ kéo phải đo bằng cách chấm hai lần cùng một câu.
#% wrong | giấu luôn quan sát
import math
def ngu_canh(de, van, t, giau):
    dong = [de]
    for luot in van[:t]:
        dong += [luot['lam']] if giau else [luot['nghi'], luot['lam'], luot['thay']]
    return dong
def diem(p, sach, so_doan, keo):
    return math.log(sach / p)
#% wrong | cả lượt đang chấm
import math
def ngu_canh(de, van, t, giau):
    dong = [de]
    for luot in van[:t + 1]:
        dong += [luot['nghi'], luot['lam'], luot['thay']]
    return dong
def diem(p, sach, so_doan, keo):
    return math.log(sach / p)
#% wrong | mới kéo một lần
import math
def ngu_canh(de, van, t, giau):
    dong = [de]
    for luot in van[:t]:
        dong += [luot['lam'], luot['thay']] if giau else [luot['nghi'], luot['lam'], luot['thay']]
    return dong
def diem(p, sach, so_doan, keo):
    phan = keo if so_doan else 0
    return math.log(((1 - phan) * sach + phan * p) / p)
#% wrong | quá 100%
import math
def ngu_canh(de, van, t, giau):
    dong = [de]
    for luot in van[:t]:
        dong += [luot['lam'], luot['thay']] if giau else [luot['nghi'], luot['lam'], luot['thay']]
    return dong
def diem(p, sach, so_doan, keo):
    phan = keo * so_doan
    return math.log(((1 - phan) * sach + phan * p) / p)

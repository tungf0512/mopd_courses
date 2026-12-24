#: SF3.3 | 10 phút | Vị trí và nhãn cho một hàng ghép
#
# Bạn có độ dài của từng ví dụ trong một hàng ghép, ví dụ `[3, 3]` cho `[BOS, A, EOS, BOS, B, EOS]`. Hãy viết hàm `ranh_gioi(seq_lengths)` trả về hai danh sách:
#
# - `vi_tri`: vị trí của từng token, đánh lại từ 0 ở đầu mỗi ví dụ.
# - `nhan`: mặt nạ nhãn **sau khi dịch** một ô. Trước khi dịch, mỗi ví dụ có mặt nạ `[0, 1, 1, …]`: không chấm BOS, chấm mọi token còn lại. Dịch đi một ô nghĩa là bỏ số đầu tiên của cả hàng.
#
# Với `[3, 3]`, kết quả đúng là `[0, 1, 2, 0, 1, 2]` và `[1, 1, 0, 1, 1]`.
#% starter
def ranh_gioi(seq_lengths):
    vi_tri = []
    mat_na = []
    for n in seq_lengths:
        # 1. Thêm vị trí của n token trong ví dụ này, bắt đầu từ 0.
        # 2. Thêm mặt nạ gốc của ví dụ này: BOS không chấm, các token sau được chấm.
        ...
    # 3. Dịch nhãn đi một ô cho cả hàng.
    nhan = ...
    return vi_tri, nhan

print(ranh_gioi([3, 3]))
print(ranh_gioi([2, 4]))
#% solution
def ranh_gioi(seq_lengths):
    vi_tri = []
    mat_na = []
    for n in seq_lengths:
        vi_tri += list(range(n))
        mat_na += [0] + [1] * (n - 1)
    nhan = mat_na[1:]
    return vi_tri, nhan

print(ranh_gioi([3, 3]))
print(ranh_gioi([2, 4]))
#% checks
def check_vi_tri():
    "Vị trí đánh lại từ 0"
    ket_qua = ranh_gioi([3, 2, 4])
    assert isinstance(ket_qua, tuple) and len(ket_qua) == 2, 'Hàm phải trả về hai danh sách: vị trí và nhãn.'
    vi_tri, nhan = ket_qua
    assert isinstance(vi_tri, list) and len(vi_tri) == 9, f'Ba ví dụ dài 3, 2, 4 có 9 token, nên cần 9 vị trí. Hàm đang cho {vi_tri!r}; bạn đã điền bước 1 chưa?'
    assert vi_tri != list(range(9)), 'Vị trí đang chạy liền từ 0 tới 8. Bạn chưa đánh lại từ 0 ở đầu mỗi ví dụ.'
    assert vi_tri == [0, 1, 2, 0, 1, 0, 1, 2, 3], f'Vị trí đúng là 0, 1, 2, 0, 1, 0, 1, 2, 3. Hàm đang cho {vi_tri}.'

def check_dich():
    "Nhãn đã dịch một ô"
    _, nhan = ranh_gioi([3, 2, 4])
    assert isinstance(nhan, list), 'Nhãn chưa phải một danh sách. Hãy điền phép dịch ở bước 3.'
    assert len(nhan) != 9, 'Nhãn còn đủ 9 số, tức là chưa dịch. Sau khi dịch một ô, logit cuối cùng không còn gì để đoán.'
    assert len(nhan) == 8, f'Sau khi dịch, 9 token cho 8 nhãn. Hàm đang cho {len(nhan)} số.'

def check_ranh_gioi():
    "Không đoán BOS của ví dụ sau"
    _, nhan = ranh_gioi([3, 2, 4])
    assert nhan != [1] * 8, 'Nhãn toàn số 1: token cuối của ví dụ trước đang phải đoán BOS của ví dụ sau. Mặt nạ gốc phải có số 0 ở mỗi BOS.'
    assert nhan != [0, 1, 1, 0, 1, 0, 1, 1], 'Bạn đã dịch về phía sau, nên số 0 nằm lệch một ô. Hãy bỏ số đầu tiên của mặt nạ gốc, không bỏ số cuối.'
    assert nhan == [1, 1, 0, 1, 0, 1, 1, 1], f'Nhãn đúng là 1, 1, 0, 1, 0, 1, 1, 1. Hàm đang cho {nhan}.'
#% note
# Mỗi số 0 trong nhãn đứng ngay trước một BOS: đó là bức tường thứ hai. Bức tường thứ nhất, mặt nạ attention, vẫn phải dựng riêng, vì vị trí và nhãn không chặn được ai nhìn ai.
#% wrong | chưa đánh lại từ 0
def ranh_gioi(seq_lengths):
    tong = sum(seq_lengths)
    mat_na = []
    for n in seq_lengths:
        mat_na += [0] + [1] * (n - 1)
    return list(range(tong)), mat_na[1:]
#% wrong | đoán BOS của ví dụ sau
def ranh_gioi(seq_lengths):
    vi_tri = []
    for n in seq_lengths:
        vi_tri += list(range(n))
    return vi_tri, [1] * (len(vi_tri) - 1)
#% wrong | chưa dịch
def ranh_gioi(seq_lengths):
    vi_tri, mat_na = [], []
    for n in seq_lengths:
        vi_tri += list(range(n))
        mat_na += [0] + [1] * (n - 1)
    return vi_tri, mat_na

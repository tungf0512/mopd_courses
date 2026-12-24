#: MI2.2 | 10 phút | Mời ai vào nhóm teacher?
#
# Bạn có bảng đúng/sai của từng teacher trên cùng một bộ bài: số 1 là đúng, số 0 là sai. Nhóm hiện có vài người, và bạn chỉ đủ tiền mời thêm **một** ứng viên. Viết hai hàm:
#
# - `do_phu(bang, nhom)`: tỉ lệ bài có ít nhất một người trong nhóm làm đúng, tức độ phủ oracle.
# - `nen_moi(bang, nhom, ung_vien)`: tên ứng viên làm độ phủ của nhóm tăng nhiều nhất.
#% starter
def do_phu(bang, nhom):
    so_bai = len(bang[nhom[0]])
    dem = 0
    for bai in range(so_bai):
        # 1. Bài này có ai trong nhóm làm đúng không? Nếu có thì đếm thêm một.
        ...
    # 2. Đổi số đếm thành tỉ lệ.
    return ...

def nen_moi(bang, nhom, ung_vien):
    # 3. Thử thêm từng ứng viên vào nhóm, giữ lại người cho độ phủ cao nhất.
    return ...

bang = {'A': [1, 1, 1, 1, 1, 1, 0, 0],
        'B': [1, 1, 1, 1, 1, 1, 0, 0],
        'C': [1, 1, 0, 0, 0, 0, 1, 1]}
print('A và B phủ:', do_phu(bang, ['A', 'B']))
print('A và C phủ:', do_phu(bang, ['A', 'C']))
print('đã có A thì nên mời:', nen_moi(bang, ['A'], ['B', 'C']))
#% solution
def do_phu(bang, nhom):
    so_bai = len(bang[nhom[0]])
    dem = 0
    for bai in range(so_bai):
        if any(bang[ten][bai] == 1 for ten in nhom):
            dem += 1
    return dem / so_bai

def nen_moi(bang, nhom, ung_vien):
    return max(ung_vien, key=lambda ten: do_phu(bang, nhom + [ten]))

bang = {'A': [1, 1, 1, 1, 1, 1, 0, 0],
        'B': [1, 1, 1, 1, 1, 1, 0, 0],
        'C': [1, 1, 0, 0, 0, 0, 1, 1]}
print('A và B phủ:', do_phu(bang, ['A', 'B']))
print('A và C phủ:', do_phu(bang, ['A', 'C']))
print('đã có A thì nên mời:', nen_moi(bang, ['A'], ['B', 'C']))
#% checks
BANG = {'toan': [1, 1, 1, 1, 1, 0, 0, 0, 0, 0],
        'code': [0, 0, 0, 1, 1, 1, 1, 0, 0, 0],
        'manh': [1, 1, 1, 1, 0, 1, 1, 0, 0, 0],
        'la':   [0, 0, 0, 0, 0, 0, 0, 1, 1, 0],
        'yeu':  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]}

def check_phu():
    "Độ phủ của một nhóm"
    x = do_phu(BANG, ['toan', 'code'])
    assert x is not None and x is not ..., 'Hàm do_phu chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(x, 0), 'Độ phủ đang bằng 0. Trong vòng lặp, bạn đã tăng dem khi có người làm đúng chưa?'
    assert not gan(x, 7), 'Hàm đang trả về số bài. Đề hỏi tỉ lệ, nên còn phải chia cho tổng số bài.'
    assert not gan(x, .9), 'Bạn đang cộng hai độ chính xác. Hai bài cả hai cùng đúng đã bị đếm hai lần.'
    assert not gan(x, .7) or gan(do_phu(BANG, ['toan', 'manh', 'code']), .7), 'Với nhóm ba người thì kết quả chưa đúng. Hàm có xét đủ mọi người trong nhóm không?'
    assert not gan(x, .2), 'Bạn đang đếm bài mà cả nhóm cùng đúng. Chỉ cần một người đúng là bài ấy được phủ.'
    assert not gan(x, .45), 'Đây là trung bình độ chính xác của từng người. Độ phủ phải xét từng bài một.'
    assert not gan(x, .5), 'Kết quả bằng đúng điểm của người giỏi nhất nhóm. Người còn lại làm đúng thêm hai bài nữa.'
    assert gan(x, .7), f'Hai người này phủ 7 trên 10 bài, hàm đang cho {so(x)}.'

def check_ba_nguoi():
    "Nhóm một người và nhóm ba người"
    assert gan(do_phu(BANG, ['yeu']), .1), 'Nhóm chỉ có một người thì độ phủ là độ chính xác của chính người đó.'
    assert gan(do_phu(BANG, ['toan', 'code', 'la']), .9), 'Ba người này phủ 9 trên 10 bài. Nếu bạn ra số khác, có lẽ hàm đang đòi đa số đồng ý, hoặc bỏ sót người thứ ba.'

def check_moi():
    "Chọn ứng viên"
    ten = nen_moi(BANG, ['toan', 'code'], ['manh', 'la', 'yeu'])
    assert ten is not None and ten is not ..., 'Hàm nen_moi chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert ten in BANG, 'Hàm nen_moi phải trả về tên của một ứng viên.'
    assert ten != 'manh', 'Bạn chọn người có điểm cao nhất. Nhưng mọi bài người ấy làm đúng thì nhóm đã phủ rồi, mời vào không thêm được bài nào.'
    assert ten != 'yeu', 'Người này chỉ làm đúng một bài, và nhóm đã có bài ấy. Bạn đang tìm số lớn nhất hay nhỏ nhất?'
    assert ten == 'la', 'Người cần mời là người phủ thêm được nhiều bài mới nhất.'
    assert nen_moi(BANG, ['la'], ['toan', 'manh', 'yeu']) == 'manh', 'Khi nhóm chỉ có "la" thì "manh" thêm được sáu bài, nhiều nhất. Hàm có dùng đúng nhóm được đưa vào không?'
#% note
# Teacher C chỉ đúng $4/8$ bài mà vẫn đáng mời hơn B đúng $6/8$, vì C biết đúng hai bài A còn thiếu. Con số này mới là tiềm năng: muốn biết student học được bao nhiêu, bạn vẫn phải huấn luyện rồi đo.
#% wrong | cộng hai độ chính xác
def do_phu(bang, nhom):
    return min(1, sum(sum(bang[ten]) / len(bang[ten]) for ten in nhom))
def nen_moi(bang, nhom, ung_vien):
    return max(ung_vien, key=lambda ten: do_phu(bang, nhom + [ten]))
#% wrong | cả nhóm cùng đúng
def do_phu(bang, nhom):
    cot = list(zip(*[bang[ten] for ten in nhom]))
    return sum(all(c) for c in cot) / len(cot)
def nen_moi(bang, nhom, ung_vien):
    return max(ung_vien, key=lambda ten: do_phu(bang, nhom + [ten]))
#% wrong | Bạn chọn người có điểm cao nhất
def do_phu(bang, nhom):
    cot = list(zip(*[bang[ten] for ten in nhom]))
    return sum(any(c) for c in cot) / len(cot)
def nen_moi(bang, nhom, ung_vien):
    return max(ung_vien, key=lambda ten: sum(bang[ten]))

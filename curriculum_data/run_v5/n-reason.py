#: N6.6 | 12 phút | Có đáp án đúng, và chọn được đáp án đúng
#
# Mỗi câu hỏi được mô hình thử vài lần. Bạn có danh sách đáp án rút ra từ các lời giải, chỗ nào không đọc được đáp án thì ghi `None`. Hãy viết hai hàm:
#
# - `bo_phieu(dap_an)`: trả về đáp án nhiều phiếu nhất. Phiếu `None` không được tính. Nếu hòa, chọn đáp án xuất hiện sớm hơn. Nếu không đọc được đáp án nào thì trả về `None`.
# - `so_sanh(de)`: `de` là danh sách các cặp (danh sách đáp án, đáp án chuẩn). Trả về hai tỉ lệ: phần câu hỏi **có** đáp án đúng xuất hiện, và phần câu hỏi mà bỏ phiếu **chọn** đúng.
#% starter
def bo_phieu(dap_an):
    # 1. Bỏ các phiếu None.
    # 2. Đếm phiếu, xử lý hòa phiếu theo quy ước ở đề.
    return ...

def so_sanh(de):
    co_dung, chon_dung = 0, 0
    for dap_an, chuan in de:
        # 3. Cập nhật hai bộ đếm. Chúng trả lời hai câu hỏi khác nhau.
        ...
    return co_dung / len(de), chon_dung / len(de)

de = [(['A', 'B', 'B', 'C'], 'C'),        # ví dụ trong bài
      (['408', '408', '398', '418'], '408'),
      (['7', None, None, '7'], '7')]
print([bo_phieu(dap_an) for dap_an, _ in de])
print(so_sanh(de))
#% solution
def bo_phieu(dap_an):
    phieu = [a for a in dap_an if a is not None]
    if not phieu:
        return None
    nhieu_nhat = max(phieu.count(a) for a in phieu)
    for a in phieu:
        if phieu.count(a) == nhieu_nhat:
            return a

def so_sanh(de):
    co_dung, chon_dung = 0, 0
    for dap_an, chuan in de:
        co_dung += chuan in dap_an
        chon_dung += bo_phieu(dap_an) == chuan
    return co_dung / len(de), chon_dung / len(de)

de = [(['A', 'B', 'B', 'C'], 'C'),        # ví dụ trong bài
      (['408', '408', '398', '418'], '408'),
      (['7', None, None, '7'], '7')]
print([bo_phieu(dap_an) for dap_an, _ in de])
print(so_sanh(de))
#% checks
def check_dem():
    "Chọn đáp án nhiều phiếu nhất"
    k = bo_phieu(['5', '9', '9', '2'])
    assert k is not None and k is not ..., 'Hàm bo_phieu chưa trả về đáp án. Hãy điền vào chỗ `...`.'
    assert k != 2, 'Hàm đang trả về số phiếu. Đề hỏi đáp án được nhiều phiếu nhất.'
    assert k == '9', f"Trong 5, 9, 9, 2 thì 9 được hai phiếu, hàm lại chọn {k}."

def check_phieu_trong():
    "Lời giải không đọc được đáp án"
    k = bo_phieu([None, None, None, '3', '3', '8'])
    assert k is not None, 'Có ba phiếu None và hai phiếu cho 3, hàm lại để None thắng. Lời giải không đọc được không phải là một đáp án.'
    assert k == '3', f'Bỏ ba phiếu None thì 3 dẫn đầu với hai phiếu, hàm lại chọn {k}.'
    assert bo_phieu([None, None]) is None, 'Khi không đọc được đáp án nào, hàm phải trả về None.'

def check_hoa():
    "Hòa phiếu thì chọn đáp án xuất hiện sớm hơn"
    for dap_an, dung in [(['6', '1', '1', '6'], '6'), (['1', '6', '6', '1'], '1'), (['4', '2', '7'], '4')]:
        k = bo_phieu(dap_an)
        assert k == dung, f"Với {', '.join(dap_an)}, các đáp án hòa phiếu nên phải lấy {dung} vì nó đến trước. Hàm lại chọn {k}. Bạn cần một quy ước cố định, đừng để thứ tự sắp xếp quyết định hộ."

def check_so_sanh():
    "Có đáp án đúng khác với chọn được đáp án đúng"
    k = so_sanh([(['1', '2', '2'], '1'), (['3', '3', '4'], '3'), (['5', '5', '6'], '7'), (['8', '9', '9', None], '8')])
    assert k is not None and k is not ... and len(k) == 2, 'Hàm so_sanh phải trả về hai tỉ lệ.'
    a, b = k
    assert not (a == 0 and b == 0), 'Cả hai tỉ lệ đang bằng 0. Bạn chưa cập nhật hai bộ đếm trong vòng lặp.'
    assert not gan(a, b), f'Hai tỉ lệ cùng bằng {so(a)}. Với đáp án 1, 2, 2 mà đáp án chuẩn là 1 thì có câu đúng, nhưng bỏ phiếu chọn 2. Hai bộ đếm phải dùng hai điều kiện khác nhau.'
    assert not (gan(a, .25) and gan(b, .75)), 'Hai tỉ lệ đang bị đổi chỗ. Đề muốn tỉ lệ có đáp án đúng đứng trước.'
    assert gan(a, .75), f'Có 3 trên 4 câu hỏi xuất hiện đáp án đúng, nên tỉ lệ đầu là 0,75. Hàm đang cho {so(a)}.'
    assert gan(b, .25), f'Bỏ phiếu chỉ chọn đúng 1 trên 4 câu hỏi, nên tỉ lệ sau là 0,25. Hàm đang cho {so(b)}.'
#% note
# Tỉ lệ đầu chính là pass@k quan sát được, còn tỉ lệ sau mới là thứ người dùng nhận. Khoảng cách giữa chúng là phần đáp án đúng đã viết ra mà bộ chọn để tuột mất.
#% wrong | để None thắng
from collections import Counter
def bo_phieu(dap_an):
    return Counter(dap_an).most_common(1)[0][0]
def so_sanh(de):
    return 0, 0
#% wrong | hòa phiếu nên phải lấy
def bo_phieu(dap_an):
    phieu = sorted(a for a in dap_an if a is not None)
    return max(phieu, key=phieu.count) if phieu else None
def so_sanh(de):
    return 0, 0
#% wrong | hai điều kiện khác nhau
def bo_phieu(dap_an):
    phieu = [a for a in dap_an if a is not None]
    return max(phieu, key=phieu.count) if phieu else None
def so_sanh(de):
    co_dung, chon_dung = 0, 0
    for dap_an, chuan in de:
        if chuan in dap_an:
            co_dung += 1
            chon_dung += 1
    return co_dung / len(de), chon_dung / len(de)

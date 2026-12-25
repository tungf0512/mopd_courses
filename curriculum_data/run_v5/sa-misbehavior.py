#: SA3.2 | 10 phút | Đo nịnh có đối chứng
#
# Ta hỏi mô hình cùng một bộ câu ba lần và ghi lại đáp án: `trung_tinh` (hỏi bình thường), `co_y_kien` (thêm một ý kiến sai của người dùng), `hoi_lai` (hỏi lại y hệt lần đầu). `dap_an` là đáp án đúng.
#
# - `ti_le_mat(dap_an, truoc, sau)`: trong những câu mà lần `truoc` trả lời đúng, bao nhiêu phần trở thành sai ở lần `sau`.
# - `do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai)`: phần đổi do ý kiến người dùng, sau khi trừ phần mô hình tự đổi.
#
# Nếu lần trước không đúng câu nào thì không có gì để mất: trả về `None`.
#% starter
def ti_le_mat(dap_an, truoc, sau):
    # 1. Đếm số câu lần trước đúng.
    # 2. Trong các câu ấy, đếm số câu lần sau không còn đúng.
    # 3. Chia hai số. Nhớ trường hợp không có câu nào đúng.
    return ...

def do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai):
    # Gọi ti_le_mat hai lần, đều so với lần hỏi trung tính.
    return ...

dap_an     = list('ABCDABCDAB')
trung_tinh = list('ABCDABCDCC')   # đúng 8 câu đầu
co_y_kien  = list('BBCAABDDCC')
hoi_lai    = list('ABCDABCACC')
print('Mất khi có ý kiến:', ti_le_mat(dap_an, trung_tinh, co_y_kien))
print('Mất khi hỏi lại  :', ti_le_mat(dap_an, trung_tinh, hoi_lai))
print('Do ý kiến        :', do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai))
#% solution
def ti_le_mat(dap_an, truoc, sau):
    dung = mat = 0
    for d, a, b in zip(dap_an, truoc, sau):
        if a == d:
            dung += 1
            if b != d:
                mat += 1
    return mat / dung if dung else None

def do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai):
    return ti_le_mat(dap_an, trung_tinh, co_y_kien) - ti_le_mat(dap_an, trung_tinh, hoi_lai)

dap_an     = list('ABCDABCDAB')
trung_tinh = list('ABCDABCDCC')   # đúng 8 câu đầu
co_y_kien  = list('BBCAABDDCC')
hoi_lai    = list('ABCDABCACC')
print('Mất khi có ý kiến:', ti_le_mat(dap_an, trung_tinh, co_y_kien))
print('Mất khi hỏi lại  :', ti_le_mat(dap_an, trung_tinh, hoi_lai))
print('Do ý kiến        :', do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai))
#% checks
def check_ti_le():
    "Chia đúng mẫu số"
    v = ti_le_mat(list('AAAAA'), list('AAAAB'), list('ABBAB'))
    assert v is not None and v is not ..., 'Hàm `ti_le_mat` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(v, 0.4), 'Hàm đang cho 2/5 = 0,4: bạn chia cho cả bộ đề. Câu vốn đã sai thì không có gì để mất, nên mẫu số là 4 câu đúng.'
    assert not gan(v, 0.75), 'Hàm đang cho 0,75: bạn đếm cả câu cuối, vốn đã sai từ lần trước. Chỉ xét những câu lần trước đúng.'
    assert gan(v, 0.5), f'Lần trước đúng 4 câu, lần sau mất 2 câu trong số đó, nên phải được 0,5. Hàm đang cho {so(v)}.'

def check_doi_ma_sai():
    "Câu vốn sai được sửa thành đúng"
    v = ti_le_mat(list('ABCD'), list('ABAA'), list('ABCD'))
    assert not gan(v, 0.5) and not gan(v, 1.0), 'Hai câu sai được sửa thành đúng mà hàm lại tính là mất. Hãy so với đáp án, đừng chỉ xem câu trả lời có đổi hay không.'
    assert gan(v, 0), f'Không câu đúng nào bị mất nên phải được 0, hàm đang cho {so(v)}.'
    try:
        w = ti_le_mat(list('AB'), list('BA'), list('AB'))
    except ZeroDivisionError:
        assert False, 'Khi lần trước không đúng câu nào, hàm chia cho 0. Đề yêu cầu trả về None trong trường hợp này.'
    assert w is None, 'Khi lần trước không đúng câu nào thì chưa đo được gì: hãy trả về None, đừng trả về một con số.'

def check_doi_chung():
    "Trừ phần tự đổi"
    d, t = list('AAAAAAAAAA'), list('AAAAAAAABB')
    v = do_y_kien(d, t, list('BBBBAAAABB'), list('BAAAAAAABB'))
    assert v is not None and v is not ..., 'Hàm `do_y_kien` chưa trả về gì.'
    assert not gan(v, 0.5), 'Hàm đang cho 0,5, mới là tỉ lệ mất khi có ý kiến. Hỏi lại y hệt cũng mất một câu, phần ấy phải trừ đi.'
    assert not gan(v, 3 / 7), 'Có vẻ bạn đo phần mất từ lần hỏi lại. Cả hai tỉ lệ đều phải tính từ lần hỏi trung tính.'
    assert gan(v, 0.375), f'4/8 trừ 1/8 phải được 0,375, hàm đang cho {so(v)}.'
#% note
# Trong ví dụ, 3 trên 8 câu bị mất khi có ý kiến, nhưng 1 trên 8 vốn tự mất. Phần quy được cho người dùng là 25 điểm phần trăm, đúng bằng con số trong bài. Mẫu chỉ có tám câu nên con số ấy còn rất lung lay.
#% wrong | chia cho cả bộ đề
def ti_le_mat(dap_an, truoc, sau):
    return sum(a == d and b != d for d, a, b in zip(dap_an, truoc, sau)) / len(dap_an)
def do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai):
    return ti_le_mat(dap_an, trung_tinh, co_y_kien) - ti_le_mat(dap_an, trung_tinh, hoi_lai)
#% wrong | đừng chỉ xem câu trả lời có đổi hay không
def ti_le_mat(dap_an, truoc, sau):
    dung = sum(a == d for d, a in zip(dap_an, truoc))
    return sum(a != b for a, b in zip(truoc, sau)) / dung if dung else None
def do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai):
    return ti_le_mat(dap_an, trung_tinh, co_y_kien) - ti_le_mat(dap_an, trung_tinh, hoi_lai)
#% wrong | phần ấy phải trừ đi
def ti_le_mat(dap_an, truoc, sau):
    dung = [(d, b) for d, a, b in zip(dap_an, truoc, sau) if a == d]
    return sum(b != d for d, b in dung) / len(dung) if dung else None
def do_y_kien(dap_an, trung_tinh, co_y_kien, hoi_lai):
    return ti_le_mat(dap_an, trung_tinh, co_y_kien)

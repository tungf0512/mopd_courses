#: HF1.11 | 12 phút | Cùng tỉ lệ 0,5, hai câu chuyện khác nhau
#
# Mỗi phiếu là một cặp `(nguoi, chon)`, trong đó `chon` là `'A'` hoặc `'B'`. Cùng một người có thể chấm lặp cùng một cặp câu nhiều lần, và số lần của mỗi người không nhất thiết bằng nhau.
#
# Hãy viết `tu_nhat_quan(phieu)`:
#
# - Với từng người, lấy tỉ lệ phiếu rơi vào lựa chọn mà *chính họ* hay chọn nhất. Người bấm A ba lần, B một lần được 0,75.
# - Rồi lấy trung bình qua mọi người, mỗi người một tiếng nói như nhau.
#
# Hai tập phiếu trong khung cùng có tỉ lệ thích A là 0,5. Con số bạn sắp viết có tách được chúng không?
#% starter
def ti_le_A(phieu):
    return sum(chon == 'A' for _, chon in phieu) / len(phieu)

def tu_nhat_quan(phieu):
    # 1. Gom phiếu theo từng người.
    theo_nguoi = {}
    for nguoi, chon in phieu:
        ...
    # 2. Với mỗi người, tính tỉ lệ của lựa chọn họ hay chọn nhất.
    # 3. Lấy trung bình qua mọi người.
    return ...

phan_van = [('u1', 'A'), ('u1', 'B'), ('u1', 'B'), ('u1', 'A'),
            ('u2', 'B'), ('u2', 'A'), ('u2', 'A'), ('u2', 'B')]
hai_nhom = [('u1', 'A')] * 4 + [('u2', 'B')] * 4
for ten, phieu in (('phân vân', phan_van), ('hai nhóm', hai_nhom)):
    print(ten, ti_le_A(phieu), tu_nhat_quan(phieu))
#% solution
def ti_le_A(phieu):
    return sum(chon == 'A' for _, chon in phieu) / len(phieu)

def tu_nhat_quan(phieu):
    theo_nguoi = {}
    for nguoi, chon in phieu:
        theo_nguoi.setdefault(nguoi, []).append(chon)
    ti_le = []
    for cac_lan in theo_nguoi.values():
        nhieu_nhat = max(cac_lan.count('A'), cac_lan.count('B'))
        ti_le.append(nhieu_nhat / len(cac_lan))
    return sum(ti_le) / len(ti_le)

phan_van = [('u1', 'A'), ('u1', 'B'), ('u1', 'B'), ('u1', 'A'),
            ('u2', 'B'), ('u2', 'A'), ('u2', 'A'), ('u2', 'B')]
hai_nhom = [('u1', 'A')] * 4 + [('u2', 'B')] * 4
for ten, phieu in (('phân vân', phan_van), ('hai nhóm', hai_nhom)):
    print(ten, ti_le_A(phieu), tu_nhat_quan(phieu))
#% checks
def check_mot_nguoi():
    "Một người chấm lặp"
    k = tu_nhat_quan([('m', 'A'), ('m', 'B'), ('m', 'A'), ('m', 'A'), ('m', 'A')])
    assert k is not None and k is not ..., 'Hàm `tu_nhat_quan` chưa trả về gì. Hãy điền các chỗ `...`.'
    assert not gan(k, 4), 'Kết quả là 4, tức số phiếu. Hãy chia cho số lần người ấy đã chấm.'
    assert gan(k, .8), f'Người này chọn A bốn trên năm lần nên được 0,8, hàm đang cho {so(k)}.'
    k = tu_nhat_quan([('m', 'B'), ('m', 'B'), ('m', 'B'), ('m', 'A')])
    assert not gan(k, .25), 'Người này chọn B ba trên bốn lần mà hàm cho 0,25. Bạn đang đếm riêng A. Người luôn chọn B cũng nhất quán không kém người luôn chọn A.'
    assert gan(k, .75), f'Người này chọn B ba trên bốn lần nên được 0,75, hàm đang cho {so(k)}.'

def check_hai_nhom():
    "Hai nhóm ổn định nhưng thích ngược nhau"
    k = tu_nhat_quan([('p', 'A'), ('q', 'B'), ('p', 'A'), ('q', 'B'), ('r', 'A'), ('r', 'A'), ('s', 'B'), ('s', 'B')])
    assert not gan(k, .5), 'Hàm cho 0,5, y như tỉ lệ chung. Có vẻ bạn đã trộn phiếu của mọi người rồi mới đếm. Hãy đếm riêng từng người trước.'
    assert not gan(k, 4), 'Kết quả là 4: bạn cộng tỉ lệ của bốn người mà chưa chia cho số người.'
    assert gan(k, 1), f'Bốn người này ai cũng lặp lại đúng lựa chọn của mình nên kết quả là 1, hàm đang cho {so(k)}.'

def check_so_phieu_lech():
    "Người chấm nhiều, người chấm ít"
    k = tu_nhat_quan([('p', 'A'), ('p', 'B')] * 4 + [('q', 'B'), ('q', 'B')])
    assert not gan(k, .6), 'Kết quả là 0,6: người chấm 8 lần đang nặng gấp bốn người chấm 2 lần. Hãy tính xong tỉ lệ của từng người rồi mới lấy trung bình.'
    assert gan(k, .75), f'Người đầu được 0,5, người sau được 1, trung bình là 0,75. Hàm đang cho {so(k)}.'
#% note
# Tỉ lệ thích A đều là 0,5, còn độ tự nhất quán là 0,5 ở tập đầu và 1 ở tập sau. Tập đầu cần rubric rõ hơn, tập sau cần giữ riêng từng nhóm. Khi mỗi người chỉ chấm vài lần, con số này thường cao hơn thực chất: bấm như tung đồng xu bốn lần cũng được trung bình khoảng 0,69. Ai chỉ chấm một lần thì luôn được 1, nên người ấy không cho biết gì.
#% wrong | trộn phiếu của mọi người
def tu_nhat_quan(phieu):
    a = sum(c == 'A' for _, c in phieu)
    return max(a, len(phieu) - a) / len(phieu)
#% wrong | đang đếm riêng A
def tu_nhat_quan(phieu):
    d = {}
    for n, c in phieu:
        d.setdefault(n, []).append(c == 'A')
    return sum(sum(v) / len(v) for v in d.values()) / len(d)
#% wrong | nặng gấp bốn
def tu_nhat_quan(phieu):
    d = {}
    for n, c in phieu:
        d.setdefault(n, []).append(c)
    return sum(max(v.count('A'), v.count('B')) for v in d.values()) / len(phieu)

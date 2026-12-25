#: RS1.7 | 15 phút | Thẳng, nháp hay soát?
#
# Bạn viết bộ chọn cách trả lời cho từng câu hỏi. Một câu có hai con số: trả lời thẳng đúng với xác suất $q$, còn nháp thì cần $n$ bước. Mỗi bước đúng với xác suất $p$ khi các bước trước đã đúng, và sai một bước là hỏng cả bài.
#
# - Viết `dung_ca_bai(p, n, bat_loi)`: xác suất cả bài đúng. `bat_loi` là phần lỗi của mỗi bước mà khâu soát sửa được (0 nghĩa là không soát). Soát không phá bước đang đúng.
# - Viết `chon_cach(q, n, tran)`: trong ba cách, bỏ những cách tốn quá `tran` token, rồi trả về tên cách có xác suất đúng cao nhất. Hàm dùng $p=0{,}98$ và khâu soát bắt được 80% số lỗi.
#
# Chi phí như trong bài: thẳng tốn 10 token, nháp tốn $10+15n$. Soát từng bước làm phần nháp tốn gấp đôi, tức $10+30n$.
#% starter
P, BAT_LOI = 0.98, 0.8

def dung_ca_bai(p, n, bat_loi=0.0):
    # 1. Tính xác suất đúng của một bước sau khi soát.
    # 2. Cả bài đúng thì cả n bước phải đúng.
    return ...

def chon_cach(q, n, tran):
    # Mỗi cách gồm: xác suất đúng, số token, tên.
    cach = [(q, 10, 'thẳng')]
    # 1. Thêm hai cách 'nháp' và 'soát' vào danh sách.
    # 2. Chỉ giữ những cách không vượt trần token.
    # 3. Trả về tên của cách có xác suất đúng cao nhất.
    ...
    return cach[0][2]

print('10 bước:', dung_ca_bai(P, 10), '| 40 bước:', dung_ca_bai(P, 40), '| 40 bước có soát:', dung_ca_bai(P, 40, BAT_LOI))
for ten, q, n in [('nhận mẫu', 0.95, 5), ('toán đố', 0.10, 10), ('suy diễn', 0.02, 40)]:
    print(ten, '| trần 200:', chon_cach(q, n, 200), '| trần 700:', chon_cach(q, n, 700), '| trần 2000:', chon_cach(q, n, 2000))
#% solution
P, BAT_LOI = 0.98, 0.8

def dung_ca_bai(p, n, bat_loi=0.0):
    mot_buoc = p + (1 - p) * bat_loi
    return mot_buoc ** n

def chon_cach(q, n, tran):
    cach = [(q, 10, 'thẳng')]
    cach.append((dung_ca_bai(P, n), 10 + 15 * n, 'nháp'))
    cach.append((dung_ca_bai(P, n, BAT_LOI), 10 + 30 * n, 'soát'))
    du_tien = [c for c in cach if c[1] <= tran]
    return max(du_tien)[2]

print('10 bước:', dung_ca_bai(P, 10), '| 40 bước:', dung_ca_bai(P, 40), '| 40 bước có soát:', dung_ca_bai(P, 40, BAT_LOI))
for ten, q, n in [('nhận mẫu', 0.95, 5), ('toán đố', 0.10, 10), ('suy diễn', 0.02, 40)]:
    print(ten, '| trần 200:', chon_cach(q, n, 200), '| trần 700:', chon_cach(q, n, 700), '| trần 2000:', chon_cach(q, n, 2000))
#% checks
def check_nhan():
    "Cả bài đúng"
    v = dung_ca_bai(0.9, 3)
    assert v is not None and v is not ..., 'dung_ca_bai chưa trả về gì. Hãy bắt đầu từ trường hợp không soát.'
    assert not gan(v, 0.7), 'Bạn đã trừ thẳng 10% cho mỗi bước và được 0,7. Mỗi bước chỉ làm hỏng 10% của phần còn đúng, nên phải nhân.'
    assert not gan(v, 2.7), 'Kết quả 2,7 lớn hơn 1 nên không thể là xác suất. Bạn đã nhân p với n; cần nhân p với chính nó n lần.'
    assert gan(v, 0.729), f'Với p = 0,9 và 3 bước, cả bài phải đúng 0,729, hàm đang cho {so(v, 4)}.'

def check_soat():
    "Soát từng bước"
    v = dung_ca_bai(0.9, 2, 0.5)
    assert not gan(v, 0.81), 'Có soát hay không vẫn ra 0,81. Bạn chưa dùng bat_loi.'
    assert not gan(v, 0.2025), 'Bạn đã nhân p với bat_loi. Khâu soát sửa phần lỗi 1 − p, còn phần đúng p giữ nguyên.'
    assert not gan(v, 0.81 + 0.19 * 0.5), 'Bạn đang soát một lần ở cuối bài. Đề nói soát sau mỗi bước, nên phải nâng xác suất của từng bước trước rồi mới nhân.'
    assert gan(v, 0.9025), f'Với p = 0,9, 2 bước và bắt được một nửa số lỗi, kết quả phải là 0,95² = 0,9025, hàm đang cho {so(v, 4)}.'

def check_chon():
    "Chọn cách khi đủ tiền"
    c = chon_cach(0.35, 6, 10000)
    assert c in ('thẳng', 'nháp', 'soát'), f'chon_cach phải trả về đúng tên "thẳng", "nháp" hoặc "soát", hàm đang trả về {c!r}.'
    assert c != 'thẳng', 'Câu này trả lời thẳng chỉ đúng 0,35 mà nháp đúng khoảng 0,886. Bạn đã thêm hai cách kia vào danh sách và lấy cách tốt nhất chưa?'
    assert c == 'soát', 'Tiền dư dả thì soát (khoảng 0,976) hơn nháp (khoảng 0,886). Hàm có so cách "soát" không?'
    assert chon_cach(0.99, 5, 10000) == 'thẳng', 'Câu này trả lời thẳng đã đúng 0,99, còn soát 5 bước chỉ được khoảng 0,980. Nháp thêm là thêm chỗ sai.'

def check_tran():
    "Tôn trọng trần token"
    c = chon_cach(0.10, 10, 200)
    assert c != 'soát', 'Soát 10 bước tốn 310 token, vượt trần 200. Hãy bỏ những cách quá trần trước khi chọn.'
    assert c == 'nháp', f'Với trần 200, nháp 10 bước tốn 160 token và đúng khoảng 0,817, nên phải chọn "nháp". Hàm đang chọn "{c}".'
    assert chon_cach(0.10, 10, 160) == 'nháp', 'Nháp 10 bước tốn đúng 160 token. Bằng trần thì vẫn được dùng.'
    assert chon_cach(0.02, 40, 200) == 'thẳng', 'Với 40 bước, cả nháp lẫn soát đều vượt trần 200, nên chỉ còn trả lời thẳng.'
#% note
# Câu nhận mẫu là chỗ đáng nghĩ: chỉ nháp thì kém hơn trả lời thẳng ($0{,}904$ so với $0{,}95$), nháp có soát lại hơn. Bộ chọn của bạn biết trước $q$ và $n$; ngoài đời phải đo hoặc đoán chúng cho từng loại câu.
#% wrong | trừ thẳng
P, BAT_LOI = 0.98, 0.8
def dung_ca_bai(p, n, bat_loi=0.0):
    return 1 - n * (1 - p) * (1 - bat_loi)
def chon_cach(q, n, tran):
    return 'thẳng'
#% wrong | một lần ở cuối bài
P, BAT_LOI = 0.98, 0.8
def dung_ca_bai(p, n, bat_loi=0.0):
    ca_bai = p ** n
    return ca_bai + (1 - ca_bai) * bat_loi
def chon_cach(q, n, tran):
    return 'thẳng'
#% wrong | vượt trần 200
P, BAT_LOI = 0.98, 0.8
def dung_ca_bai(p, n, bat_loi=0.0):
    return (p + (1 - p) * bat_loi) ** n
def chon_cach(q, n, tran):
    cach = [(q, 'thẳng'), (dung_ca_bai(P, n), 'nháp'), (dung_ca_bai(P, n, BAT_LOI), 'soát')]
    return max(cach)[1]

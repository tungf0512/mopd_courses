#: AG1.4 | 15 phút | Hỏi thêm hay quyết định luôn?
#
# Vẫn bài toán file A hay file B, nhưng lần này agent tự quyết sau mỗi tín hiệu. Gọi $b$ là niềm tin rằng lỗi nằm ở A. Công cụ chỉ đúng file với xác suất `dung`, mỗi lần gọi tốn `phi`. Hãy viết hai hàm:
#
# - `cap_nhat(b, tin, dung)`: niềm tin mới sau khi công cụ nói `'A'` hoặc `'B'`, theo công thức Bayes.
# - `loi_ich(b, con_lai, dung, phi)`: lợi ích trung bình lớn nhất khi còn được gọi `con_lai` lần. Agent chọn cái hơn trong hai việc: sửa ngay file mình tin hơn, hoặc trả phí để hỏi thêm một lần rồi lại đứng trước đúng câu hỏi này.
#% starter
def cap_nhat(b, tin, dung):
    # Khả năng công cụ nói ra tin này nếu lỗi ở A, và nếu lỗi ở B:
    neu_A = dung if tin == 'A' else 1 - dung
    neu_B = 1 - neu_A
    # Dùng Bayes để trả về niềm tin mới rằng lỗi ở A.
    return ...

def loi_ich(b, con_lai, dung, phi):
    # 1. Sửa ngay thì được bao nhiêu? Hết lượt gọi thì chỉ còn cách này.
    # 2. Hỏi thêm: xét cả hai tín hiệu, mỗi tín hiệu có xác suất riêng.
    #    Sau đó gọi lại chính hàm này với niềm tin mới.
    return ...

print('Sau A, A:', cap_nhat(0.8, 'A', 0.8))
for con_lai in range(4):
    print(con_lai, loi_ich(0.5, con_lai, 0.8, 0.05))
#% solution
def cap_nhat(b, tin, dung):
    neu_A = dung if tin == 'A' else 1 - dung
    neu_B = 1 - neu_A
    return b * neu_A / (b * neu_A + (1 - b) * neu_B)

def loi_ich(b, con_lai, dung, phi):
    sua_ngay = max(b, 1 - b)
    if con_lai == 0:
        return sua_ngay
    noi_A = b * dung + (1 - b) * (1 - dung)
    hoi_them = (noi_A * loi_ich(cap_nhat(b, 'A', dung), con_lai - 1, dung, phi)
                + (1 - noi_A) * loi_ich(cap_nhat(b, 'B', dung), con_lai - 1, dung, phi)
                - phi)
    return max(sua_ngay, hoi_them)

print('Sau A, A:', cap_nhat(0.8, 'A', 0.8))
for con_lai in range(4):
    print(con_lai, loi_ich(0.5, con_lai, 0.8, 0.05))
#% checks
def check_bayes():
    "Cập nhật niềm tin bằng Bayes"
    b = cap_nhat(.8, 'A', .8)
    assert b is not None and b is not ..., 'Hàm cap_nhat chưa trả về niềm tin. Hãy điền vào chỗ `...`.'
    assert not gan(b, .64), 'Niềm tin đang là 0,64. Bạn đã nhân đúng, còn thiếu phép chia cho tổng hai khả năng (0,64 + 0,04).'
    assert not gan(b, .8), 'Niềm tin vẫn là 0,8 sau tín hiệu A thứ hai. Có vẻ bạn quên niềm tin cũ, chỉ dùng tín hiệu mới.'
    assert gan(b, .64 / .68), f'Từ 0,8, thêm một tín hiệu A thì niềm tin phải lên 0,9412. Hàm đang cho {so(b)}.'
    b = cap_nhat(.8, 'B', .8)
    assert gan(b, .5), f'Từ 0,8, gặp một tín hiệu B thì hai tín hiệu trái nhau và niềm tin về lại 0,5. Hàm đang cho {so(b)}.'

def check_sua_ngay():
    "Hết lượt gọi thì sửa file mình tin hơn"
    v = loi_ich(.3, 0, .8, .05)
    assert v is not None and v is not ..., 'Hàm loi_ich chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(v, .3), 'Niềm tin vào A là 0,3 mà agent vẫn sửa A. Nó nên sửa B, file mình tin hơn.'
    assert gan(v, .7), f'Tin A 0,3 thì sửa B và đúng với xác suất 0,7. Hàm đang cho {so(v)}.'

def check_hoi_mot_lan():
    "Còn đúng một lần hỏi"
    v = loi_ich(.5, 1, .7, .02)
    assert not gan(v, .7), 'Hàm cho 0,7. Bạn quên trừ phí của lần gọi.'
    assert not gan(v, .5), 'Hàm cho 0,5, tức là agent vẫn đoán bừa. Hỏi một lần rồi tin theo thì lợi hơn.'
    assert gan(v, .68), f'Công cụ đúng 70%, phí 0,02, nên hỏi một lần được 0,68. Hàm đang cho {so(v)}.'
    v = loi_ich(.95, 1, .7, .02)
    assert not gan(v, .93), 'Agent đã tin 0,95 mà vẫn trả phí để hỏi. Tín hiệu mới không đổi nổi quyết định, nên phải so với phương án sửa ngay.'
    assert gan(v, .95), f'Đã tin 0,95 thì sửa ngay được 0,95. Hàm đang cho {so(v)}.'

def check_nhieu_lan():
    "Nhìn xa hơn một lần hỏi"
    v = loi_ich(.5, 3, .8, .05)
    assert not gan(v, .75), 'Còn 3 lần hỏi mà lợi ích vẫn như một lần, 0,75. Sau khi hỏi, agent phải được chọn lại từ đầu với số lượt còn lại, đừng dừng ngay ở đó.'
    assert not gan(v, .746), 'Hàm cho 0,746: agent luôn hỏi đủ ba lần. Sau hai tín hiệu trùng nhau, nó phải được quyền dừng.'
    assert not gan(v, .88) and not gan(v, .896), f'Hàm cho {so(v)}. Có lần gọi chưa bị trừ phí. Lần nào hỏi cũng phải trả.'
    assert gan(v, .78024, 1e-3), f'Với tối đa 3 lần hỏi, kết quả phải khớp con số 0,780 trong bài. Hàm đang cho {so(v)}.'
#% note
# Không ai dạy hàm này luật "trùng nhau thì dừng", nó tự hiện ra từ phép so ở mỗi bước. Để ý thêm: ở $b=0{,}8$, nếu chỉ nhìn trước một lần hỏi thì hỏi thêm là lỗ. Nhìn trước hai lần mới thấy lời.
#% wrong | còn thiếu phép chia
def cap_nhat(b, tin, dung):
    return b * (dung if tin == 'A' else 1 - dung)
def loi_ich(b, con_lai, dung, phi):
    return ...
#% wrong | quên trừ phí
def cap_nhat(b, tin, dung):
    a = dung if tin == 'A' else 1 - dung
    return b * a / (b * a + (1 - b) * (1 - a))
def loi_ich(b, con_lai, dung, phi):
    if con_lai == 0:
        return max(b, 1 - b)
    p = b * dung + (1 - b) * (1 - dung)
    return max(b, 1 - b, p * loi_ich(cap_nhat(b, 'A', dung), con_lai - 1, dung, phi) + (1 - p) * loi_ich(cap_nhat(b, 'B', dung), con_lai - 1, dung, phi))
#% wrong | phải so với phương án sửa ngay
def cap_nhat(b, tin, dung):
    a = dung if tin == 'A' else 1 - dung
    return b * a / (b * a + (1 - b) * (1 - a))
def loi_ich(b, con_lai, dung, phi):
    if con_lai == 0:
        return max(b, 1 - b)
    p = b * dung + (1 - b) * (1 - dung)
    return p * loi_ich(cap_nhat(b, 'A', dung), con_lai - 1, dung, phi) + (1 - p) * loi_ich(cap_nhat(b, 'B', dung), con_lai - 1, dung, phi) - phi
#% wrong | đừng dừng ngay ở đó
def cap_nhat(b, tin, dung):
    a = dung if tin == 'A' else 1 - dung
    return b * a / (b * a + (1 - b) * (1 - a))
def loi_ich(b, con_lai, dung, phi):
    if con_lai == 0:
        return max(b, 1 - b)
    p = b * dung + (1 - b) * (1 - dung)
    a, c = cap_nhat(b, 'A', dung), cap_nhat(b, 'B', dung)
    return max(b, 1 - b, p * max(a, 1 - a) + (1 - p) * max(c, 1 - c) - phi)

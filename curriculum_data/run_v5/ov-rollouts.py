#: OV2.5 | 12 phút | Gác cửa teacher cho một đề
#
# Viết luật chọn câu của SR-OPD cho **một** đề. Mỗi câu là một bộ ba `(dung, do_dai, s)`: đúng hay sai, dài bao nhiêu token, và danh sách độ giống với câu đúng ở các mốc (câu đúng thì `s` là `None`).
#
# - `dien_tich_tut(s)`: ở mốc $j$, phần tụt là $d_j=\max_{i\le j}s_i-s_j$. Trả về diện tích hình thang chia cho số đoạn, đúng công thức ở OV2.4.
# - `chon_cau(cac_cau, dai_de)`: trả về vị trí của câu được gửi, hoặc `None` nếu đề không vừa có câu đúng vừa có câu sai. Câu thắng có $A_n/C_n$ lớn nhất, với $C_n$ gồm cả đề. Vì $C_{\min}$ chung cho cả đề nên bỏ nó đi không đổi thứ hạng.
#% starter
def dien_tich_tut(s):
    # 1. Đi từ trái sang, giữ mức giống cao nhất đã gặp, ghi lại phần tụt ở mỗi mốc.
    # 2. Mỗi đoạn góp trung bình phần tụt của hai đầu. Lấy trung bình qua các đoạn.
    tut = []
    ...
    return 0.0

def chon_cau(cac_cau, dai_de):
    # 1. Đề phải có ít nhất một câu đúng và một câu sai, nếu không thì trả về None.
    # 2. Trong các câu sai, tìm câu có diện tích chia cho số token phải đọc lớn nhất.
    ...
    return None

de_B = [(True, 400, None), (True, 500, None),
        (False, 500, [.9, .9, .5, .9, .9]), (False, 900, [.9, .9, .7, .6, .5])]
print('diện tích:', [dien_tich_tut(s) for _, _, s in de_B if s])
print('câu được gửi:', chon_cau(de_B, 100))
print('đề sai cả bốn:', chon_cau([(False, 900, [.9, .5])] * 4, 100))
#% solution
def dien_tich_tut(s):
    cao_nhat = s[0]
    tut = []
    for x in s:
        cao_nhat = max(cao_nhat, x)
        tut.append(cao_nhat - x)
    doan = [(a + b) / 2 for a, b in zip(tut, tut[1:])]
    return sum(doan) / len(doan)

def chon_cau(cac_cau, dai_de):
    cau_sai = [i for i, (dung, _, _) in enumerate(cac_cau) if not dung]
    if not cau_sai or len(cau_sai) == len(cac_cau):
        return None
    def diem(i):
        _, do_dai, s = cac_cau[i]
        return dien_tich_tut(s) / (dai_de + do_dai)
    return max(cau_sai, key=diem)

de_B = [(True, 400, None), (True, 500, None),
        (False, 500, [.9, .9, .5, .9, .9]), (False, 900, [.9, .9, .7, .6, .5])]
print('diện tích:', [dien_tich_tut(s) for _, _, s in de_B if s])
print('câu được gửi:', chon_cau(de_B, 100))
print('đề sai cả bốn:', chon_cau([(False, 900, [.9, .5])] * 4, 100))
#% checks
def check_dien_tich():
    "Diện tích phần tụt"
    a = dien_tich_tut([.8, .4, .8])
    assert a is not None and a is not ..., 'dien_tich_tut chưa trả về gì.'
    assert not gan(a, 0), 'Với s = 0,8; 0,4; 0,8, diện tích đang bằng 0. Bạn đã điền vào chỗ `...` và trả về kết quả chưa?'
    assert not gan(a, .4), 'Hàm đang cho 0,4, đó là chỗ tụt sâu nhất. Bài cần diện tích, để biết câu tụt trong bao lâu.'
    assert not gan(a, .4 / 3), 'Bạn đã lấy trung bình phần tụt qua các mốc. Ba mốc chỉ tạo thành hai đoạn; hãy cộng theo từng đoạn.'
    assert gan(a, .2), f'Với s = 0,8; 0,4; 0,8, diện tích phải là 0,2, hàm đang cho {so(a, 4)}.'

def check_moc():
    "So với mức cao nhất đã đạt"
    a = dien_tich_tut([.4, .8, .6])
    assert not gan(a, -.15), 'Diện tích ra số âm. Bạn đang so với mốc đầu tiên; hãy so với mức cao nhất tính tới mốc hiện tại.'
    assert not gan(a, .15), 'Bạn đã lấy mức cao nhất của cả câu. Ở mốc đầu, câu chưa từng đạt mức 0,8, nên nó chưa tụt gì.'
    assert gan(a, .05), f'Với s = 0,4; 0,8; 0,6, chỉ mốc cuối tụt 0,2, nên diện tích phải là 0,05. Hàm đang cho {so(a, 4)}.'

def check_cua_mot():
    "Cửa thứ nhất"
    dung, sai = (True, 300, None), (False, 300, [.9, .5])
    assert chon_cau([sai, sai], 100) is None, 'Đề sai cả các câu vẫn được gửi. Không có câu đúng thì lấy gì để so?'
    assert chon_cau([dung, dung], 100) is None, 'Đề đúng hết thì không có câu sai nào để gửi, phải trả về None.'
    k = chon_cau([dung, sai], 100)
    assert k is not None and k is not ..., 'Đề có một câu đúng, một câu sai mà hàm trả về None. Phần chọn câu còn trống?'
    assert k == 1, f'Đề có câu đúng ở vị trí 0 và câu sai ở vị trí 1. Phải gửi câu 1, hàm trả về {k}.'

def check_gia():
    "Cửa thứ hai: tính cả giá"
    dung = (True, 300, None)
    k = chon_cau([dung, (False, 400, [.9, .5]), (False, 1900, [.9, .3])], 100)
    assert k != 2, 'Bạn đã gửi câu lạc nhiều nhất. Câu ấy đắt gấp bốn mà chỉ lạc gấp rưỡi; hãy chia diện tích cho số token phải đọc.'
    assert k == 1, f'Câu 1 có diện tích trên mỗi token lớn nhất, hàm trả về {k}.'
    k = chon_cau([dung, (False, 100, [.9, .7]), (False, 250, [.9, .5])], 400)
    assert k != 1, 'Bạn đã quên phần đề. Teacher đọc cả đề 400 token lẫn câu, nên hai câu này tốn 500 và 650 token.'
    assert k == 2, f'Khi tính cả đề, câu 2 phải thắng, hàm trả về {k}.'
#% note
# Kiểm tra cuối cho thấy một điều dễ quên: đề càng dài thì chênh lệch giá giữa các câu càng nhỏ, và luật càng nghiêng về câu lạc lâu. Bài báo còn lấy diện tích lớn nhất qua mọi câu đúng của đề, ở đây ta chỉ dùng một câu đúng.
#% wrong | chỗ tụt sâu nhất
def dien_tich_tut(s):
    cao, sau = s[0], 0
    for x in s:
        cao = max(cao, x)
        sau = max(sau, cao - x)
    return sau
def chon_cau(cac_cau, dai_de):
    return None
#% wrong | mức cao nhất của cả câu
def dien_tich_tut(s):
    tut = [max(s) - x for x in s]
    return sum((a + b) / 2 for a, b in zip(tut, tut[1:])) / (len(s) - 1)
def chon_cau(cac_cau, dai_de):
    return None
#% wrong | quên phần đề
def dien_tich_tut(s):
    cao, tut = s[0], []
    for x in s:
        cao = max(cao, x)
        tut.append(cao - x)
    return sum((a + b) / 2 for a, b in zip(tut, tut[1:])) / (len(s) - 1)
def chon_cau(cac_cau, dai_de):
    sai = [i for i, c in enumerate(cac_cau) if not c[0]]
    if not sai or len(sai) == len(cac_cau):
        return None
    return max(sai, key=lambda i: dien_tich_tut(cac_cau[i][2]) / cac_cau[i][1])
#% wrong | lấy gì để so
def dien_tich_tut(s):
    cao, tut = s[0], []
    for x in s:
        cao = max(cao, x)
        tut.append(cao - x)
    return sum((a + b) / 2 for a, b in zip(tut, tut[1:])) / (len(s) - 1)
def chon_cau(cac_cau, dai_de):
    sai = [i for i, c in enumerate(cac_cau) if not c[0]]
    return max(sai, key=lambda i: dien_tich_tut(cac_cau[i][2]) / (dai_de + cac_cau[i][1])) if sai else None

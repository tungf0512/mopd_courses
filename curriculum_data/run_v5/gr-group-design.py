#: GR1.3 | 10 phút | Lọc nhóm đồng điểm thì đề nào biến mất?
#
# Hệ thống của bạn rút một đề, sinh $G$ câu trả lời, và chỉ giữ nhóm có cả đúng lẫn sai. Nhóm đồng điểm thì bỏ, lần sau rút **đề khác**. Ba loại đề có tỉ lệ được rút là $D$ và xác suất trả lời đúng là $p$. Sau khi lọc, mỗi loại đề chiếm bao nhiêu phần dữ liệu?
#
# - `ti_le_giu(p, G)` trả về xác suất một nhóm $G$ câu là nhóm hỗn hợp, khi mỗi câu đúng với xác suất `p`.
# - `sau_khi_loc(D, p, G)` trả về tỉ lệ của từng loại đề trong số nhóm được giữ. Các tỉ lệ cộng lại bằng 1.
#% starter
import numpy as np

def ti_le_giu(p, G):
    # 1. Từ 1, trừ đi mọi cách để cả nhóm cùng điểm.
    return ...

def sau_khi_loc(D, p, G):
    D, p = np.array(D, dtype=float), np.array(p, dtype=float)
    # 2. Một đề có mặt khi nó vừa được rút trúng vừa được giữ.
    # 3. Chuẩn hóa để các tỉ lệ cộng lại bằng 1.
    return ...

D = [0.5, 0.3, 0.2]     # đề vừa sức, đề dễ, đề quá dễ
p = [0.5, 0.9, 0.99]
print('trước khi lọc:', D)
print('sau khi lọc:  ', sau_khi_loc(D, p, 4))
#% solution
import numpy as np

def ti_le_giu(p, G):
    return 1 - p ** G - (1 - p) ** G

def sau_khi_loc(D, p, G):
    D, p = np.array(D, dtype=float), np.array(p, dtype=float)
    phan = D * ti_le_giu(p, G)
    return phan / phan.sum()

D = [0.5, 0.3, 0.2]     # đề vừa sức, đề dễ, đề quá dễ
p = [0.5, 0.9, 0.99]
print('trước khi lọc:', D)
print('sau khi lọc:  ', sau_khi_loc(D, p, 4))
#% checks
import numpy as np

DE, DUNG = np.array([.2, .5, .3]), np.array([.5, .8, .1])
GIU = 1 - DUNG ** 3 - (1 - DUNG) ** 3

def check_giu():
    "Xác suất một nhóm hỗn hợp"
    a = ti_le_giu(.8, 4)
    assert a is not None and a is not ..., 'Hàm ti_le_giu chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(a, 1 - .8 ** 4), 'Bạn mới trừ nhóm toàn đúng. Nhóm toàn sai cũng đồng điểm.'
    assert not gan(a, 1 - .2 ** 4), 'Bạn mới trừ nhóm toàn sai. Nhóm toàn đúng cũng đồng điểm.'
    assert not gan(a, .8 ** 4 + .2 ** 4), 'Đây là xác suất nhóm đồng điểm. Đề hỏi phần ngược lại.'
    assert not gan(a, 4 * .8 * .2), 'Hàm đang trả về G·p·(1 − p), tức phương sai của số câu đúng, chưa phải xác suất nhóm hỗn hợp.'
    assert gan(a, .5888), f'Với p = 0,8 và G = 4, kết quả phải là 0,5888, hàm đang cho {so(a)}.'

def check_loc():
    "Phân phối đề sau khi lọc"
    x = sau_khi_loc(list(DE), list(DUNG), 3)
    phan = DE * GIU
    assert x is not None and x is not ..., 'Hàm sau_khi_loc chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert np.shape(x) == (3,), 'Có ba loại đề thì phải trả về ba tỉ lệ.'
    assert not gan(x, phan), f'Các tỉ lệ đang cộng lại bằng {so(phan.sum())}. Đó là phần nhóm được giữ trên tổng số lần rút, bạn còn phải chuẩn hóa.'
    assert not gan(x, GIU / GIU.sum()), 'Bạn chỉ nhìn đề nào dễ giữ mà quên đề nào hay được rút. Tỉ lệ D cũng phải có mặt.'
    assert not gan(x, DE / GIU / (DE / GIU).sum()), 'Đề khó giữ đang chiếm nhiều hơn trước. Bạn đã chia cho xác suất được giữ, trong khi hai xác suất phải nhân với nhau.'
    assert not gan(x, DE), 'Kết quả vẫn y như trước khi lọc. Điều đó chỉ đúng khi bạn thử lại cùng một đề tới lúc được, còn ở đây trượt là rút đề khác.'
    assert gan(x, phan / phan.sum()), f'Loại đề đầu tiên phải chiếm {so(phan[0] / phan.sum())}, hàm đang cho {so(x[0])}.'

def check_co_nhom():
    "Đổi cỡ nhóm"
    x = sau_khi_loc([.5, .5], [.5, .95], 2)
    dung = np.array([.5, 1 - .95 ** 2 - .05 ** 2])
    assert gan(x, dung / dung.sum()), 'Với nhóm hai câu thì kết quả chưa khớp. Hàm có đang dùng đúng G được đưa vào không?'
#% note
# Loại đề quá dễ chiếm 20% lúc rút nhưng chỉ còn khoảng 1,4% trong dữ liệu học. Không ai viết dòng mã nào để loại nó, bộ lọc tự làm chuyện đó. Vì thế khi đọc "lấy mẫu động", hãy hỏi xem trượt thì rút đề mới hay thử lại đề cũ.
#% wrong | Nhóm toàn sai cũng đồng điểm
import numpy as np
def ti_le_giu(p, G):
    return 1 - p ** G
def sau_khi_loc(D, p, G):
    x = np.array(D) * ti_le_giu(np.array(p), G)
    return x / x.sum()
#% wrong | quên đề nào hay được rút
import numpy as np
def ti_le_giu(p, G):
    return 1 - p ** G - (1 - p) ** G
def sau_khi_loc(D, p, G):
    x = ti_le_giu(np.array(p), G)
    return x / x.sum()
#% wrong | bạn còn phải chuẩn hóa
import numpy as np
def ti_le_giu(p, G):
    return 1 - p ** G - (1 - p) ** G
def sau_khi_loc(D, p, G):
    return np.array(D) * ti_le_giu(np.array(p), G)

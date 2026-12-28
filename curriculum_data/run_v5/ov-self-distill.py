#: OV7.3 | 12 phút | Token chạm trần còn được kéo không?
#
# Tại một vị trí, student có phân phối $p$, teacher đã đọc lời giải có phân phối $q$. Mỗi token góp $q\ln(q/p)$ vào loss, nhưng không góp quá trần $\tau$.
#
# - Viết `phan_gop(p, q)`: danh sách phần góp của từng token, chưa chặn.
# - Viết `loss_chan(p, q, tran)`: chặn từng phần góp rồi mới cộng.
# - Viết `luc_day(p, q, tran)`: khi loss giảm, logit của từng token được đẩy bao nhiêu. Token chạm trần không còn đạo hàm, nên coi như teacher không đòi nó nữa: đặt $k_i=q_i$ nếu phần góp còn dưới trần, và $k_i=0$ nếu đã chạm trần. Lực đẩy là $k_i-p_i\sum_j k_j$. Số hạng sau đến từ softmax: xác suất chia cho cả từ điển, nên token nào cũng bị trừ một ít.
#
# Khi không có trần, $\sum_j k_j=1$ và ta gặp lại $q-p$ quen thuộc của forward KL.
#% starter
import math

def phan_gop(p, q):
    # Mỗi token một số: teacher làm trọng số, teacher nằm trên tử của log.
    return ...

def loss_chan(p, q, tran):
    # Chặn từng phần góp trước, cộng sau.
    return ...

def luc_day(p, q, tran):
    # 1. k: xác suất của teacher, nhưng bằng 0 ở token đã chạm trần.
    k = ...
    # 2. Trừ đi phần softmax chia lại.
    return ...

p, q = [0.80, 0.15, 0.05], [0.10, 0.80, 0.10]
for tran in [float('inf'), 0.3, 0.05]:
    print('mở câu, trần', tran, '| loss', loss_chan(p, q, tran), '| lực', luc_day(p, q, tran))
p, q = [0.50, 0.45, 0.05], [0.70, 0.25, 0.05]
for tran in [float('inf'), 0.3, 0.05]:
    print('phép tính, trần', tran, '| lực', luc_day(p, q, tran))
#% solution
import math

def phan_gop(p, q):
    return [b * math.log(b / a) for a, b in zip(p, q)]

def loss_chan(p, q, tran):
    return sum(min(x, tran) for x in phan_gop(p, q))

def luc_day(p, q, tran):
    k = [b if x < tran else 0.0 for b, x in zip(q, phan_gop(p, q))]
    tong = sum(k)
    return [ki - a * tong for ki, a in zip(k, p)]

p, q = [0.80, 0.15, 0.05], [0.10, 0.80, 0.10]
for tran in [float('inf'), 0.3, 0.05]:
    print(f'mở câu, trần {tran}: loss {loss_chan(p, q, tran):.3f}, lực', [round(x, 3) for x in luc_day(p, q, tran)])
p, q = [0.50, 0.45, 0.05], [0.70, 0.25, 0.05]
for tran in [float('inf'), 0.3, 0.05]:
    print(f'phép tính, trần {tran}: lực', [round(x, 3) for x in luc_day(p, q, tran)])
#% checks
import math

P, Q = [0.6, 0.3, 0.1], [0.2, 0.7, 0.1]
VO_CUNG = float('inf')

def check_phan_gop():
    "Phần góp của từng token"
    v = phan_gop(P, Q)
    assert v is not None and v is not ..., 'phan_gop chưa trả về gì. Nó phải trả về một danh sách, mỗi token một số.'
    v = [float(x) for x in v]
    assert len(v) == 3, f'Có 3 token nên cần 3 số, hàm đang trả về {len(v)} số.'
    assert not gan(v[1], math.log(0.7 / 0.3)), 'Bạn có log-tỉ số nhưng quên nhân với xác suất của teacher.'
    assert not gan(v[1], 0.3 * math.log(0.3 / 0.7)), 'Đây là chiều KL ngược lại, với student làm trọng số. OPSD để teacher đứng trước.'
    dung = [0.2 * math.log(0.2 / 0.6), 0.7 * math.log(0.7 / 0.3), 0.0]
    assert gan(v, dung), f'Token thứ hai phải góp khoảng {so(dung[1], 4)}, hàm đang cho {so(v[1], 4)}.'

def check_loss():
    "Chặn rồi mới cộng"
    v = loss_chan(P, Q, 0.2)
    assert v is not None and v is not ..., 'loss_chan chưa trả về gì.'
    a, b = 0.2 * math.log(1 / 3), 0.7 * math.log(7 / 3)
    assert not gan(v, min(a + b, 0.2)), 'Bạn đã cộng xong rồi mới chặn. Trần đặt cho từng token, trước khi cộng.'
    assert not gan(v, max(a, -0.2) + 0.2), 'Bạn đã chặn cả phía dưới. OPSD chỉ đặt trần phía trên, số âm giữ nguyên.'
    assert gan(v, a + 0.2), f'Với trần 0,2, loss phải khoảng {so(a + 0.2, 4)}, hàm đang cho {so(v, 4)}.'

def check_khong_tran():
    "Lực đẩy khi không có trần"
    v = luc_day(P, Q, VO_CUNG)
    assert v is not None and v is not ..., 'luc_day chưa trả về gì.'
    v = [float(x) for x in v]
    assert not gan(v, [0.4, -0.4, 0.0]), 'Dấu đang ngược. Teacher thích token thứ hai hơn student, nên logit của nó phải được đẩy lên.'
    assert not gan(v, Q), 'Bạn mới trả về k. Còn phải trừ phần softmax chia lại: xác suất của student nhân với tổng của k.'
    assert gan(v, [-0.4, 0.4, 0.0]), f'Khi không có trần, lực đẩy phải bằng q − p. Ở token thứ hai là 0,4, hàm đang cho {so(v[1], 4)}.'

def check_cham_tran():
    "Lực đẩy khi có token chạm trần"
    v = [float(x) for x in luc_day(P, Q, 0.2)]
    assert not gan(v, [-0.4, 0.4, 0.0]), 'Lực đẩy không đổi khi hạ trần xuống 0,2. Token thứ hai góp 0,59, đã chạm trần, nên k của nó phải bằng 0.'
    assert not gan(v, [-0.4, -0.3, 0.0]), 'Bạn đã cho k bằng 0 ở token chạm trần, nhưng vẫn trừ đi nguyên p. Hãy nhân p với tổng của k mới, tổng ấy giờ nhỏ hơn 1.'
    assert v[1] < 0, f'Token thứ hai đã chạm trần mà vẫn được đẩy lên {so(v[1], 4)}. Phần góp của nó là hằng số, nên nó không còn lực kéo của riêng mình.'
    assert gan(v, [0.02, -0.09, 0.07]), f'Với trần 0,2, lực đẩy phải là 0,02; −0,09; 0,07. Hàm đang cho {so(v[0], 4)}; {so(v[1], 4)}; {so(v[2], 4)}.'
#% note
# Nhìn lại dòng cuối của phần in ra: với trần $0{,}05$, "102" bị đẩy xuống còn "92" được đẩy lên, ngược với điều teacher muốn. Đó là hệ quả của công thức trên từ điển ba token tự đặt, khi token đúng cũng chạm trần. Thử tìm mức trần mà dấu ấy lật.
#% wrong | quên nhân với xác suất của teacher
import math
def phan_gop(p, q):
    return [math.log(b / a) for a, b in zip(p, q)]
def loss_chan(p, q, tran):
    return sum(min(x, tran) for x in phan_gop(p, q))
def luc_day(p, q, tran):
    return [b - a for a, b in zip(p, q)]
#% wrong | cộng xong rồi mới chặn
import math
def phan_gop(p, q):
    return [b * math.log(b / a) for a, b in zip(p, q)]
def loss_chan(p, q, tran):
    return min(sum(phan_gop(p, q)), tran)
def luc_day(p, q, tran):
    return [b - a for a, b in zip(p, q)]
#% wrong | Lực đẩy không đổi khi hạ trần
import math
def phan_gop(p, q):
    return [b * math.log(b / a) for a, b in zip(p, q)]
def loss_chan(p, q, tran):
    return sum(min(x, tran) for x in phan_gop(p, q))
def luc_day(p, q, tran):
    return [b - a for a, b in zip(p, q)]
#% wrong | vẫn trừ đi nguyên p
import math
def phan_gop(p, q):
    return [b * math.log(b / a) for a, b in zip(p, q)]
def loss_chan(p, q, tran):
    return sum(min(x, tran) for x in phan_gop(p, q))
def luc_day(p, q, tran):
    k = [b if x < tran else 0.0 for b, x in zip(q, phan_gop(p, q))]
    return [ki - a for ki, a in zip(k, p)]

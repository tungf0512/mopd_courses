#: OV1.4 | 12 phút | Tự tay vặn ba núm
#
# Student cho ba token "51", "41", "30" các xác suất $p$, teacher cho $q$. Bạn viết hai hàm rồi vặn thử ba núm của bản đồ.
#
# - `dang_b(p, q)`: danh sách điểm dạng B, mỗi token một điểm $\ln(q/p)$.
# - `dang_a(p, q, V, xuoi)`: chỉ giữ các token có vị trí nằm trong danh sách `V`, chia lại để mỗi bên cộng đủ 1, rồi tính KL. `xuoi=False` là reverse KL, $\sum p\ln(p/q)$. `xuoi=True` là forward KL, $\sum q\ln(q/p)$.
#
# Làm xong, nhìn dòng đầu tiên được in ra: trung bình của dạng B phải bằng dạng A đổi dấu.
#% starter
import math

def dang_b(p, q):
    # Với từng cặp xác suất, lấy log của teacher trừ log của student.
    ...

def dang_a(p, q, V, xuoi=False):
    # 1. Giữ lại các xác suất ở những vị trí trong V, cho cả p và q.
    # 2. Chia mỗi bên cho tổng của chính nó.
    # 3. Cộng các phần của KL, theo đúng chiều được yêu cầu.
    ...

p, q = [0.55, 0.40, 0.05], [0.60, 0.10, 0.30]
diem, day_du = dang_b(p, q), dang_a(p, q, [0, 1, 2])
if diem and day_du:
    print('trung bình dạng B:', round(sum(a * d for a, d in zip(p, diem)), 3), '| dạng A:', round(day_du, 3))
    print('núm 2, chỉ "51" và "41":', round(dang_a(p, q, [0, 1]), 3))
    print('núm 3, forward KL      :', round(dang_a(p, q, [0, 1, 2], xuoi=True), 3))
    print('núm 5, xem lời giải    :', [round(d, 3) for d in dang_b(p, [0.25, 0.05, 0.70])])
#% solution
import math

def dang_b(p, q):
    return [math.log(b) - math.log(a) for a, b in zip(p, q)]

def dang_a(p, q, V, xuoi=False):
    a, b = [p[i] for i in V], [q[i] for i in V]
    a, b = [x / sum(a) for x in a], [x / sum(b) for x in b]
    if xuoi:
        a, b = b, a
    return sum(x * math.log(x / y) for x, y in zip(a, b))

p, q = [0.55, 0.40, 0.05], [0.60, 0.10, 0.30]
diem, day_du = dang_b(p, q), dang_a(p, q, [0, 1, 2])
if diem and day_du:
    print('trung bình dạng B:', round(sum(a * d for a, d in zip(p, diem)), 3), '| dạng A:', round(day_du, 3))
    print('núm 2, chỉ "51" và "41":', round(dang_a(p, q, [0, 1]), 3))
    print('núm 3, forward KL      :', round(dang_a(p, q, [0, 1, 2], xuoi=True), 3))
    print('núm 5, xem lời giải    :', [round(d, 3) for d in dang_b(p, [0.25, 0.05, 0.70])])
#% checks
import math
P, Q = [0.5, 0.3, 0.2], [0.2, 0.2, 0.6]

def check_b():
    "Điểm dạng B"
    d = dang_b(P, Q)
    assert d is not None and d is not ..., 'dang_b chưa trả về gì. Hàm cần trả về một danh sách ba điểm.'
    d = list(d)
    assert len(d) == 3, f'dang_b phải cho mỗi token một điểm, tức 3 số, hàm đang cho {len(d)} số.'
    assert not gan(d, [math.log(a / b) for a, b in zip(P, Q)]), 'Dấu đang bị đảo. Token teacher thích hơn student phải có điểm dương.'
    assert not gan(d, [b - a for a, b in zip(P, Q)]), 'Bạn đang lấy hiệu hai xác suất. Dạng B lấy hiệu của hai log.'
    assert not gan(d, [a * math.log(b / a) for a, b in zip(P, Q)]), 'Bạn đã nhân thêm p. Ở dạng B, p không nằm trong điểm: nó nằm ở việc student hay viết token nào.'
    assert gan(d, [math.log(b / a) for a, b in zip(P, Q)]), f'Với p = 0,5 và q = 0,2, điểm phải khoảng {so(math.log(0.4))}, hàm đang cho {so(d[0])}.'

def check_a():
    "Dạng A trên đủ ba token"
    v = dang_a(P, Q, [0, 1, 2])
    assert v is not None and v is not ..., 'dang_a chưa trả về gì.'
    dung = sum(a * math.log(a / b) for a, b in zip(P, Q))
    nguoc = sum(b * math.log(b / a) for a, b in zip(P, Q))
    assert not gan(v, -dung), 'Kết quả bị âm. Reverse KL là tổng của p·ln(p/q), nên p nằm ở tử.'
    assert not gan(v, nguoc), 'Bạn đang tính forward KL khi xuoi=False. Bản gốc của OPD để student đứng trước.'
    assert gan(v, dung), f'Reverse KL trên đủ ba token phải khoảng {so(dung)}, hàm đang cho {so(v)}.'
    assert gan(v, -sum(a * d for a, d in zip(P, dang_b(P, Q)))), 'Dạng A phải bằng trung bình dạng B đổi dấu.'

def check_num2():
    "Núm 2: chỉ giữ vài token"
    v = dang_a(P, Q, [0, 1])
    cong = sum(P[i] * math.log(P[i] / Q[i]) for i in (0, 1))
    dung = 0.625 * math.log(0.625 / 0.5) + 0.375 * math.log(0.375 / 0.5)
    ca = sum(a * math.log(a / b) for a, b in zip(P, Q))
    assert not gan(v, ca), 'Kết quả giống hệt khi dùng đủ ba token. Hàm chưa dùng tới V.'
    assert not gan(v, cong), 'Bạn cộng thẳng hai phần mà quên chia lại. Mỗi bên phải cộng đủ 1 trong tập V rồi mới tính KL.'
    assert gan(v, dung), f'Với V = [0, 1], kết quả phải khoảng {so(dung)}, hàm đang cho {so(v)}.'
    assert gan(dang_a(P, Q, [2]), 0), 'Chỉ giữ một token thì sau khi chia lại cả hai bên đều bằng 1, nên KL phải bằng 0.'

def check_num3():
    "Núm 3: đổi chiều"
    v = dang_a(P, Q, [0, 1, 2], xuoi=True)
    dung = sum(b * math.log(b / a) for a, b in zip(P, Q))
    assert not gan(v, sum(a * math.log(a / b) for a, b in zip(P, Q))), 'Bật xuoi=True mà kết quả không đổi. Forward KL để teacher đứng trước.'
    assert gan(v, dung), f'Forward KL phải khoảng {so(dung)}, hàm đang cho {so(v)}.'
#% note
# Dạng A đổi khi bạn vặn ②, ③, ④ hay ⑤, vì chúng đều thay tập token, chiều hoặc dãy $q$. Để ý dòng cuối: khi teacher xem lời giải, điểm của đáp án đúng "51" chuyển sang âm.
#% wrong | Dấu đang bị đảo
import math
def dang_b(p, q):
    return [math.log(a / b) for a, b in zip(p, q)]
def dang_a(p, q, V, xuoi=False):
    return 0.0
#% wrong | quên chia lại
import math
def dang_b(p, q):
    return [math.log(b / a) for a, b in zip(p, q)]
def dang_a(p, q, V, xuoi=False):
    a, b = [p[i] for i in V], [q[i] for i in V]
    if xuoi:
        a, b = b, a
    return sum(x * math.log(x / y) for x, y in zip(a, b))
#% wrong | teacher đứng trước
import math
def dang_b(p, q):
    return [math.log(b / a) for a, b in zip(p, q)]
def dang_a(p, q, V, xuoi=False):
    a, b = [p[i] for i in V], [q[i] for i in V]
    a, b = [x / sum(a) for x in a], [x / sum(b) for x in b]
    return sum(x * math.log(x / y) for x, y in zip(a, b))

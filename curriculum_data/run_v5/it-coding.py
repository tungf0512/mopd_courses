#: IT1.4 | 12 phút | Mã theo khối làm phần hao mỏng dần
#
# Cách dễ nhất để có một mã tiền tố là làm tròn lên: cho kết quả có xác suất $p_i$ một từ mã dài $\lceil-\log_2 p_i\rceil$ bit. Bộ độ dài ấy luôn nằm trong ngân sách Kraft, và độ dài trung bình nằm từ $H$ tới dưới $H+1$.
#
# Bạn sẽ đo xem mã theo khối hạ chi phí mỗi ký hiệu xuống bao nhiêu. Viết ba hàm:
#
# - `do_dai(p)` trả về danh sách độ dài từ mã đã làm tròn lên.
# - `do_dai_trung_binh(p, cac_do_dai)` trả về độ dài trung bình theo xác suất.
# - `bit_moi_ky_hieu(p, n)` gộp $n$ ký hiệu độc lập thành một khối, mã từng khối bằng cách làm tròn lên, rồi trả về số bit trung bình **cho mỗi ký hiệu**.
#
# Gợi ý: `itertools.product(p, repeat=n)` cho mọi bộ $n$ xác suất, và `math.prod` nhân chúng lại.
#% starter
import math
import itertools

def do_dai(p):
    # Mỗi kết quả: độ bất ngờ tính bằng bit, rồi làm tròn LÊN thành số nguyên.
    return ...

def do_dai_trung_binh(p, cac_do_dai):
    # Mỗi độ dài góp theo xác suất của kết quả ấy.
    return ...

def bit_moi_ky_hieu(p, n):
    # 1. Đi qua mọi khối n ký hiệu; xác suất của khối là tích các xác suất.
    # 2. Cộng dồn xác suất khối nhân độ dài từ mã của khối.
    # 3. Đổi về số bit cho mỗi ký hiệu.
    return ...

p = [0.9, 0.1]
entropy = -sum(x * math.log2(x) for x in p)
print("entropy:", round(entropy, 3))
for n in [1, 2, 3, 4]:
    print("khối", n, "ký hiệu:", bit_moi_ky_hieu(p, n))
#% solution
import math
import itertools

def do_dai(p):
    return [math.ceil(-math.log2(x)) for x in p]

def do_dai_trung_binh(p, cac_do_dai):
    return sum(x * l for x, l in zip(p, cac_do_dai))

def bit_moi_ky_hieu(p, n):
    tong = 0.0
    for khoi in itertools.product(p, repeat=n):
        q = math.prod(khoi)
        tong += q * math.ceil(-math.log2(q))
    return tong / n

p = [0.9, 0.1]
entropy = -sum(x * math.log2(x) for x in p)
print("entropy:", round(entropy, 3))
for n in [1, 2, 3, 4]:
    print("khối", n, "ký hiệu:", round(bit_moi_ky_hieu(p, n), 3))
#% checks
import math as _m

def _H(p):
    return -sum(x * _m.log2(x) for x in p)

def check_do_dai():
    "Độ dài từ mã làm tròn lên"
    l = do_dai([0.7, 0.2, 0.1])
    assert l is not None and l is not ..., '`do_dai` chưa trả về gì. Hãy điền vào chỗ `...` đầu tiên.'
    l = [int(round(x)) for x in l]
    assert 0 not in l, f'Có từ mã dài 0 bit: {l}. Bạn đang làm tròn xuống, trong khi độ bất ngờ 0,51 bit vẫn cần trọn 1 bit.'
    assert l != [1, 2, 3], 'Hàm cho [1, 2, 3], ngắn hơn mức cần. Bạn làm tròn tới số gần nhất, hoặc dùng log tự nhiên thay cho log cơ số 2?'
    assert l == [1, 3, 4], f'Với p = (0,7; 0,2; 0,1), độ bất ngờ là 0,51; 2,32; 3,32 bit, nên độ dài phải là [1, 3, 4]. Hàm đang cho {l}.'
    k = sum(2 ** -x for x in do_dai([0.45, 0.45, 0.1]))
    assert k <= 1 + 1e-9, f'Với p = (0,45; 0,45; 0,1), tổng Kraft là {so(k)}, vượt 1, nên không có mã tiền tố nào như vậy.'

def check_trung_binh():
    "Độ dài trung bình theo xác suất"
    x = do_dai_trung_binh([0.7, 0.2, 0.1], [1, 3, 4])
    assert x is not None and x is not ..., '`do_dai_trung_binh` chưa trả về gì.'
    assert not gan(x, 8 / 3), 'Hàm cho 2,667: bạn chia đều cho 3. Mỗi độ dài phải góp theo xác suất của kết quả của nó.'
    assert not gan(x, 8), 'Hàm cho 8: bạn cộng các độ dài mà chưa nhân với xác suất.'
    assert gan(x, 1.7), f'0,7·1 + 0,2·3 + 0,1·4 = 1,7 bit. Hàm đang cho {so(x)}.'

def check_khoi():
    "Bit cho mỗi ký hiệu khi mã theo khối"
    x1 = bit_moi_ky_hieu([0.7, 0.2, 0.1], 1)
    assert x1 is not None and x1 is not ..., '`bit_moi_ky_hieu` chưa trả về gì.'
    assert gan(x1, 1.7, 1e-6), f'Khối 1 ký hiệu phải cho đúng 1,7 bit như mã từng ký hiệu. Hàm đang cho {so(x1)}.'
    x2 = bit_moi_ky_hieu([0.7, 0.2, 0.1], 2)
    assert not gan(x2, 2.89, 1e-6), 'Hàm cho 2,89, là số bit cho cả khối 2 ký hiệu. Đề hỏi số bit cho mỗi ký hiệu.'
    assert gan(x2, 1.445, 1e-6), f'Khối 2 ký hiệu của p = (0,7; 0,2; 0,1) tốn 1,445 bit mỗi ký hiệu. Hàm đang cho {so(x2)}. Xác suất của khối có phải là tích không?'
    x3 = bit_moi_ky_hieu([0.7, 0.2, 0.1], 3)
    h = _H([0.7, 0.2, 0.1])
    assert h <= x3 < h + 1 / 3, f'Khối 3 ký hiệu phải nằm từ H = {so(round(h, 3))} tới dưới H + 1/3. Hàm đang cho {so(x3)}.'
#% note
# Với $p=(0{,}9;\,0{,}1)$, chi phí đi từ 1,3 bit xuống 0,8; 0,633 rồi 0,551 bit mỗi ký hiệu, tiến dần về entropy 0,469. Mã làm tròn lên chưa tối ưu: Huffman cho khối 2 ký hiệu chỉ tốn 0,645 bit, như trong bài.
#% wrong | bạn chia đều cho 3
import math, itertools
def do_dai(p):
    return [math.ceil(-math.log2(x)) for x in p]
def do_dai_trung_binh(p, cac_do_dai):
    return sum(cac_do_dai) / len(cac_do_dai)
def bit_moi_ky_hieu(p, n):
    return sum(math.prod(k) * math.ceil(-math.log2(math.prod(k))) for k in itertools.product(p, repeat=n)) / n
#% wrong | log tự nhiên
import math, itertools
def do_dai(p):
    return [math.ceil(-math.log(x)) for x in p]
def do_dai_trung_binh(p, cac_do_dai):
    return sum(x * l for x, l in zip(p, cac_do_dai))
def bit_moi_ky_hieu(p, n):
    return 0
#% wrong | cho cả khối 2 ký hiệu
import math, itertools
def do_dai(p):
    return [math.ceil(-math.log2(x)) for x in p]
def do_dai_trung_binh(p, cac_do_dai):
    return sum(x * l for x, l in zip(p, cac_do_dai))
def bit_moi_ky_hieu(p, n):
    return sum(math.prod(k) * math.ceil(-math.log2(math.prod(k))) for k in itertools.product(p, repeat=n))
#% wrong | đang làm tròn xuống
import math, itertools
def do_dai(p):
    return [math.floor(-math.log2(x)) for x in p]
def do_dai_trung_binh(p, cac_do_dai):
    return sum(x * l for x, l in zip(p, cac_do_dai))
def bit_moi_ky_hieu(p, n):
    return 0

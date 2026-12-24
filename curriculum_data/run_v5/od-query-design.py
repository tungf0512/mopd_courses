#: OD3.4 | 15 phút | Chia ngân sách hỏi teacher
#
# Mỗi hàng $i$ có đóng góp $c_i$ (ở đây giả sử ta đã biết, như một mức trần "gian lận"), và được hỏi với xác suất $a_i$. Ngân sách là số hàng được hỏi trung bình, $\sum_i a_i$.
#
# - Viết `phuong_sai(c, a)`: phương sai của tổng có chia cho $a_i$, khi các hàng được chọn độc lập. Mỗi hàng góp $c_i^2(1-a_i)/a_i$.
# - Viết `phan_bo(c, ngan_sach)`: chọn $a_i$ tỉ lệ với $|c_i|$ sao cho $\sum_i a_i$ bằng ngân sách. Không xác suất nào được vượt 1: hàng nào vượt thì đặt bằng 1, rồi chia phần ngân sách còn lại cho các hàng khác theo đúng tỉ lệ cũ, lặp tới khi không còn hàng nào vượt.
#
# Mọi $c_i$ đều khác 0 và ngân sách không vượt số hàng.
#% starter
import numpy as np

def phuong_sai(c, a):
    c = np.array(c, dtype=float)
    a = np.array(a, dtype=float)
    # Cộng phần nhiễu của từng hàng.
    return ...

def phan_bo(c, ngan_sach):
    w = np.abs(np.array(c, dtype=float))
    a = np.zeros_like(w)
    chua_chan = np.ones(len(w), dtype=bool)   # những hàng chưa bị đặt bằng 1
    # Lặp:
    #   1. Ngân sách còn lại = ngan_sach trừ số hàng đã đặt bằng 1.
    #   2. Chia ngân sách còn lại cho các hàng chưa chặn, tỉ lệ với w.
    #   3. Hàng nào vượt 1 thì đặt bằng 1 và đánh dấu đã chặn; không có hàng nào vượt thì dừng.
    ...
    return a

c = [1, 1, 8]
deu = [2 / 3, 2 / 3, 2 / 3]
print('chia đều:   ', deu, phuong_sai(c, deu))
print('theo |c|:   ', phan_bo(c, 2), phuong_sai(c, phan_bo(c, 2)))
#% solution
import numpy as np

def phuong_sai(c, a):
    c = np.array(c, dtype=float)
    a = np.array(a, dtype=float)
    return float(np.sum(c ** 2 * (1 - a) / a))

def phan_bo(c, ngan_sach):
    w = np.abs(np.array(c, dtype=float))
    a = np.zeros_like(w)
    chua_chan = np.ones(len(w), dtype=bool)
    while True:
        con_lai = ngan_sach - np.sum(~chua_chan)
        a[chua_chan] = con_lai * w[chua_chan] / w[chua_chan].sum()
        vuot = chua_chan & (a > 1)
        if not vuot.any():
            break
        a[vuot] = 1.0
        chua_chan = chua_chan & ~vuot
    return a

c = [1, 1, 8]
deu = [2 / 3, 2 / 3, 2 / 3]
print('chia đều:   ', deu, phuong_sai(c, deu))
print('theo |c|:   ', phan_bo(c, 2), phuong_sai(c, phan_bo(c, 2)))
#% checks
import numpy as np

def check_phuong_sai():
    "Phương sai của tổng có trọng số"
    v = phuong_sai([2, 4], [1, 0.5])
    assert v is not None and v is not ..., 'phuong_sai chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(v, 36), 'Phương sai đang là 36, tức c² / a: đó là kỳ vọng của bình phương. Còn phải trừ bình phương của kỳ vọng, nên mỗi hàng có thêm thừa số (1 − a).'
    assert not gan(v, 8), 'Phương sai đang là 8: bạn nhân c² với (1 − a) nhưng quên chia cho a.'
    assert gan(v, 16), f'Với c = (2; 4) và a = (1; 0,5), phương sai phải là 16, hàm đang cho {so(v)}.'

def check_ti_le():
    "Hỏi tỉ lệ với độ lớn đóng góp"
    a = np.array(phan_bo([1, -2, 3, 4], 2), dtype=float)
    assert not gan(a, [0.5, 0.5, 0.5, 0.5]), 'Hàm đang chia đều 0,5 cho mọi hàng. Hàng có |c| lớn phải được hỏi nhiều hơn.'
    assert not gan(a, [0.2, -0.4, 0.6, 0.8]), 'Có xác suất âm: bạn quên lấy trị tuyệt đối của c.'
    assert gan(a.sum(), 2), f'Tổng các a đang là {so(a.sum())}, phải đúng bằng ngân sách 2.'
    assert gan(a, [0.2, 0.4, 0.6, 0.8]), f'Với c = (1; −2; 3; 4) và ngân sách 2, a phải là (0,2; 0,4; 0,6; 0,8), hàm đang cho {[so(x) for x in a]}.'

def check_chan():
    "Chặn ở 1 rồi chia lại phần dư"
    a = np.array(phan_bo([1, 1, 8], 2), dtype=float)
    assert a.max() <= 1 + 1e-9, f'Có hàng được hỏi với xác suất {so(a.max())}, vượt 1. Hàng ấy phải đặt bằng 1.'
    assert not gan(a, [0.2, 0.2, 1.0]), 'Tổng chỉ còn 1,4: bạn đã chặn hàng lớn ở 1 nhưng chưa chia lại phần ngân sách còn dư cho hai hàng kia.'
    assert gan(a, [0.5, 0.5, 1.0]), f'Với c = (1; 1; 8) và ngân sách 2, a phải là (0,5; 0,5; 1), hàm đang cho {[so(x) for x in a]}.'
    a2 = np.array(phan_bo([1, 1, 6, 10], 3), dtype=float)
    assert a2.max() <= 1 + 1e-9, f'Với c = (1; 1; 6; 10) và ngân sách 3, sau lần chia lại vẫn có hàng được {so(a2.max())}. Bạn có lặp tới khi không còn hàng nào vượt 1 không?'
    assert gan(a2, [0.5, 0.5, 1, 1], 1e-6), f'Với c = (1; 1; 6; 10) và ngân sách 3, hai hàng lớn lần lượt bị chặn, a phải là (0,5; 0,5; 1; 1), hàm đang cho {[so(x) for x in a2]}.'
#% note
# Cùng ngân sách 2 hàng, chia đều cho phương sai 33, chia theo |c| chỉ còn 2. Ngoài thực tế bạn chưa biết c, nên phải đoán bằng một dấu hiệu rẻ, và chính dấu hiệu ấy cần được kiểm tra.
#% wrong | quên chia cho a
import numpy as np
def phuong_sai(c, a):
    c = np.array(c, dtype=float); a = np.array(a, dtype=float)
    return float(np.sum(c ** 2 * (1 - a)))
def phan_bo(c, ngan_sach):
    w = np.abs(np.array(c, dtype=float))
    return ngan_sach * w / w.sum()
#% wrong | chưa chia lại phần ngân sách
import numpy as np
def phuong_sai(c, a):
    c = np.array(c, dtype=float); a = np.array(a, dtype=float)
    return float(np.sum(c ** 2 * (1 - a) / a))
def phan_bo(c, ngan_sach):
    w = np.abs(np.array(c, dtype=float))
    return np.minimum(1.0, ngan_sach * w / w.sum())
#% wrong | lặp tới khi
import numpy as np
def phuong_sai(c, a):
    c = np.array(c, dtype=float); a = np.array(a, dtype=float)
    return float(np.sum(c ** 2 * (1 - a) / a))
def phan_bo(c, ngan_sach):
    w = np.abs(np.array(c, dtype=float))
    a = ngan_sach * w / w.sum()
    vuot = a > 1
    a[vuot] = 1.0
    a[~vuot] = (ngan_sach - vuot.sum()) * w[~vuot] / w[~vuot].sum()
    return a

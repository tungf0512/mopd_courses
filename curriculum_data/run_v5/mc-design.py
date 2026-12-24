#: MC1.2 | 10 phút | Chia lần chấm cho các nhóm bài
#
# Bạn có `tong` lần chấm để chia cho vài nhóm bài. Nhóm $h$ có trọng số thật $W_h$ và độ lệch chuẩn $\sigma_h$. Viết hai hàm:
#
# - `phuong_sai(W, sigma, n)`: phương sai của điểm ghép, $\sum_h W_h^2\sigma_h^2/n_h$.
# - `phan_bo(W, sigma, tong)`: chia `tong` lần chấm sao cho $n_h$ tỉ lệ với $W_h\sigma_h$. Cứ để số lẻ, chưa cần làm tròn.
#
# Phần in ra so ba cách chia cho hai nhóm cùng trọng số, $\sigma$ là $0{,}5$ và $0{,}2$.
#% starter
import numpy as np

def phuong_sai(W, sigma, n):
    W, sigma, n = (np.asarray(v, dtype=float) for v in (W, sigma, n))
    # Cộng W_h^2 * sigma_h^2 / n_h trên mọi nhóm.
    return ...

def phan_bo(W, sigma, tong):
    W, sigma = np.asarray(W, dtype=float), np.asarray(sigma, dtype=float)
    # Tính W_h * sigma_h cho từng nhóm, rồi chia tong theo đúng tỉ lệ ấy.
    return ...

W, sigma = [0.5, 0.5], [0.5, 0.2]
print('Chia đều 50/50:', phuong_sai(W, sigma, [50, 50]))
n_tot = phan_bo(W, sigma, 100)
print('Chia theo W·σ  :', n_tot, phuong_sai(W, sigma, n_tot) if n_tot is not ... else '')
print('Chia ngược     :', phuong_sai(W, sigma, [29, 71]))
#% solution
import numpy as np

def phuong_sai(W, sigma, n):
    W, sigma, n = (np.asarray(v, dtype=float) for v in (W, sigma, n))
    return float(np.sum(W ** 2 * sigma ** 2 / n))

def phan_bo(W, sigma, tong):
    W, sigma = np.asarray(W, dtype=float), np.asarray(sigma, dtype=float)
    ti_trong = W * sigma
    return tong * ti_trong / ti_trong.sum()

W, sigma = [0.5, 0.5], [0.5, 0.2]
print('Chia đều 50/50:', phuong_sai(W, sigma, [50, 50]))
n_tot = phan_bo(W, sigma, 100)
print('Chia theo W·σ  :', n_tot, phuong_sai(W, sigma, n_tot) if n_tot is not ... else '')
print('Chia ngược     :', phuong_sai(W, sigma, [29, 71]))
#% checks
def check_phuong_sai():
    "Phương sai của điểm ghép"
    v = phuong_sai([0.7, 0.3], [0.3, 0.5], [40, 60])
    assert v is not None and v is not ..., 'Hàm `phuong_sai` chưa trả về gì. Hãy điền vào chỗ `...`.'
    dung = 0.49 * 0.09 / 40 + 0.09 * 0.25 / 60
    assert not gan(v, 0.7 * 0.09 / 40 + 0.3 * 0.25 / 60), f'Hàm đang cho {so(v)}. Bạn đã nhân W_h mà chưa bình phương nó.'
    assert not gan(v, 0.49 * 0.3 / 40 + 0.09 * 0.5 / 60), f'Hàm đang cho {so(v)}. Bạn đã dùng σ_h thay cho phương sai σ_h².'
    assert gan(v, dung, 1e-9), f'Phương sai phải là {so(round(dung, 6))}, hàm đang cho {so(v)}.'

def check_phan_bo():
    "Chia theo W·σ"
    n = phan_bo([0.5, 0.5], [0.5, 0.2], 140)
    assert n is not None and n is not ..., 'Hàm `phan_bo` chưa trả về gì. Hãy điền vào chỗ `...`.'
    n = np.asarray(n, dtype=float)
    assert gan(n.sum(), 140), f'Tổng số lần chấm phải là 140, hàm đang chia ra {so(n.sum())}.'
    assert not gan(n, [70, 70]), 'Bạn đang chia theo trọng số W_h, chưa tính tới độ lệch chuẩn. Nhóm dao động mạnh cần nhiều mẫu hơn.'
    assert not gan(n, [140 * 25 / 29, 140 * 4 / 29]), 'Bạn đang chia theo phương sai σ_h². Quy tắc là W_h nhân σ_h, đều ở bậc một.'
    assert gan(n, [100, 40]), f'Với σ là 0,5 và 0,2, tỉ lệ phải là 5:2, tức [100; 40], hàm đang cho [{so(n[0])}; {so(n[1])}].'

def check_can_nhau():
    "Trọng số và độ lệch chuẩn cân nhau"
    n = np.asarray(phan_bo([0.75, 0.25], [0.2, 0.6], 80), dtype=float)
    assert not gan(n, [20, 60]), 'Bạn đang chia theo σ_h và quên trọng số. Nhóm A chiếm 75% điểm chung.'
    assert gan(n, [40, 40]), f'0,75 × 0,2 = 0,25 × 0,6, nên phải chia đều [40; 40], hàm đang cho [{so(n[0])}; {so(n[1])}].'
#% note
# Chia theo $W_h\sigma_h$ giảm phương sai khoảng 16% so với chia đều, còn chia ngược thì tệ hơn hẳn. Lợi không lớn, nên trong thực tế người ta chấm thử vài lần mỗi nhóm để ước lượng $\sigma_h$ rồi mới chia phần còn lại.
#% wrong | chưa bình phương
import numpy as np
def phuong_sai(W, sigma, n):
    W, sigma, n = (np.asarray(v, dtype=float) for v in (W, sigma, n))
    return float(np.sum(W * sigma ** 2 / n))
def phan_bo(W, sigma, tong):
    return None
#% wrong | chia theo phương sai
import numpy as np
def phuong_sai(W, sigma, n):
    W, sigma, n = (np.asarray(v, dtype=float) for v in (W, sigma, n))
    return float(np.sum(W ** 2 * sigma ** 2 / n))
def phan_bo(W, sigma, tong):
    W, sigma = np.asarray(W, dtype=float), np.asarray(sigma, dtype=float)
    return tong * sigma ** 2 / (sigma ** 2).sum()
#% wrong | quên trọng số
import numpy as np
def phuong_sai(W, sigma, n):
    W, sigma, n = (np.asarray(v, dtype=float) for v in (W, sigma, n))
    return float(np.sum(W ** 2 * sigma ** 2 / n))
def phan_bo(W, sigma, tong):
    sigma = np.asarray(sigma, dtype=float)
    return tong * sigma / sigma.sum()

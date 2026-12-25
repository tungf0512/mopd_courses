#: MG3.3 | 15 phút | Chưng cất từ hai teacher
#
# Mỗi việc là một bộ ba `(x, w_thay, trong_so)`: đầu vào, trọng số của teacher, và trọng số của việc ấy trong loss. Loss của student là tổng của
#
# $$\text{trọng số}\times(w\cdot x-w_{\text{thầy}}\cdot x)^2$$
#
# Viết `mot_buoc(w, cac_viec, lr)`: tính gradient của **cả tổng** tại `w`, rồi đi một bước ngược gradient. Đạo hàm của $(w\cdot x-y)^2$ theo ô $w_i$ là $2\,(w\cdot x-y)\,x_i$.
#
# Khi đúng, student bắt đầu từ bản cộng $(1{,}5;\,-0{,}5)$ sẽ đi tới $(3;\,-4)$.
#% starter
def cham(w, x):
    return sum(wi * xi for wi, xi in zip(w, x))

def mot_buoc(w, cac_viec, lr):
    grad = [0.0] * len(w)
    for x, w_thay, trong_so in cac_viec:
        # 1. So câu trả lời của student với câu trả lời của thầy trên x.
        # 2. Cộng gradient của việc này vào grad, từng ô một.
        ...
    # 3. Trả về trọng số mới sau một bước ngược gradient.
    return ...

viec_A = ([1, 0], [3.0, 1.0], 0.5)     # teacher A
viec_B = ([1, 1], [-0.5, -0.5], 0.5)   # teacher B
for ten, w in [('bản cộng', [1.5, -0.5]), ('bản TIES', [3.0, -0.5]), ('mô hình gốc', [1.0, 1.0])]:
    for _ in range(300):
        w = mot_buoc(w, [viec_A, viec_B], 0.1)
        if not isinstance(w, list):
            break
    print('Từ', ten, '->', [round(v, 3) for v in w] if isinstance(w, list) else w)
#% solution
def cham(w, x):
    return sum(wi * xi for wi, xi in zip(w, x))

def mot_buoc(w, cac_viec, lr):
    grad = [0.0] * len(w)
    for x, w_thay, trong_so in cac_viec:
        lech = cham(w, x) - cham(w_thay, x)
        for i, xi in enumerate(x):
            grad[i] += trong_so * 2 * lech * xi
    return [wi - lr * g for wi, g in zip(w, grad)]

viec_A = ([1, 0], [3.0, 1.0], 0.5)     # teacher A
viec_B = ([1, 1], [-0.5, -0.5], 0.5)   # teacher B
for ten, w in [('bản cộng', [1.5, -0.5]), ('bản TIES', [3.0, -0.5]), ('mô hình gốc', [1.0, 1.0])]:
    for _ in range(300):
        w = mot_buoc(w, [viec_A, viec_B], 0.1)
        if not isinstance(w, list):
            break
    print('Từ', ten, '->', [round(v, 3) for v in w] if isinstance(w, list) else w)
#% checks
def _di(w, viec, lr, n):
    for _ in range(n):
        w = list(mot_buoc(w, viec, lr))
    return w

def check_mot_thay():
    "Một bước với một thầy"
    w = mot_buoc([1.0, 1.0], [([1, 2], [4.0, 1.0], 1.0)], 0.1)
    assert w is not None and w is not ..., '`mot_buoc` chưa trả về gì. Hãy điền các chỗ `...`.'
    w = list(w)
    assert not gan(w, [1.0, 1.0]), 'Student đứng yên. Bạn đã cộng gradient của từng việc vào `grad` chưa?'
    assert not gan(w, [0.4, -0.2]), 'Student đi ra xa thầy: dấu của bước đi đang ngược. Phải trừ gradient.'
    assert not gan(w, [1.6, 1.0]) and not gan(w, [1.3, 1.0]), 'Bạn kéo trọng số của student về trọng số của thầy. Chưng cất chỉ so câu trả lời trên x.'
    assert not gan(w, [1.3, 1.6]), 'Hướng đúng nhưng bước ngắn một nửa: đạo hàm của bình phương có thừa số 2.'
    assert gan(w, [1.6, 2.2]), f'Từ (1; 1), thầy (4; 1), x = (1; 2), lr 0,1 phải tới (1,6; 2,2), hàm đang cho ({so(w[0], 3)}; {so(w[1], 3)}).'

def check_hai_thay():
    "Một bước với hai thầy"
    viec = [([1, 0], [3.0, 1.0], 0.5), ([1, 1], [-0.5, -0.5], 0.5)]
    w = list(mot_buoc([1.0, 1.0], viec, 0.1))
    assert not gan(w, [0.7, 0.7]) and not gan(w, [1.2, 1.0]), 'Chỉ một thầy được nghe. Gradient của các việc phải cộng dồn vào `grad`, đừng gán đè.'
    assert not gan(w, [0.8, 0.4]), 'Bạn quên nhân `trong_so` của từng việc.'
    assert gan(w, [0.9, 0.7]), f'Từ (1; 1), một bước với hai thầy phải tới (0,9; 0,7), hàm đang cho ({so(w[0], 3)}; {so(w[1], 3)}).'

def check_hoi_tu():
    "Tới giao điểm của hai đường"
    viec = [([1, 0], [3.0, 1.0], 0.5), ([1, 1], [-0.5, -0.5], 0.5)]
    w = _di([1.5, -0.5], viec, 0.1, 600)
    assert gan(w, [3.0, -4.0], 1e-3), f'Sau 600 bước student phải tới (3; −4), hàm đang dừng ở ({so(w[0], 3)}; {so(w[1], 3)}).'

def check_trai_y():
    "Hai thầy trái ý trên cùng một câu"
    w = _di([0.0], [([1], [3.0], 0.75), ([1], [-1.0], 0.25)], 0.1, 300)
    assert gan(w, [2.0], 1e-6), f'Thầy muốn 3 và −1 với trọng số 0,75 và 0,25 thì student phải dừng ở 2, hàm đang cho {so(w[0], 4)}.'
#% note
# Ba điểm xuất phát, một đích: $(3;\,-4)$. Không teacher nào có $w_2$ gần $-4$, vì student chỉ bị so câu trả lời. Hãy đổi teacher B thành `([1, 0], [-1.0, 1.0], 0.5)` để hai thầy trái ý trên cùng một câu, và xem student dừng ở đâu.
#% wrong | trọng số của student về trọng số của thầy
def mot_buoc(w, cac_viec, lr):
    grad = [0.0] * len(w)
    for x, w_thay, trong_so in cac_viec:
        for i in range(len(w)):
            grad[i] += trong_so * 2 * (w[i] - w_thay[i])
    return [wi - lr * g for wi, g in zip(w, grad)]
#% wrong | dấu của bước đi đang ngược
def mot_buoc(w, cac_viec, lr):
    grad = [0.0] * len(w)
    for x, w_thay, trong_so in cac_viec:
        lech = sum((a - b) * c for a, b, c in zip(w, w_thay, x))
        for i, xi in enumerate(x):
            grad[i] += trong_so * 2 * lech * xi
    return [wi + lr * g for wi, g in zip(w, grad)]
#% wrong | thừa số 2
def mot_buoc(w, cac_viec, lr):
    grad = [0.0] * len(w)
    for x, w_thay, trong_so in cac_viec:
        lech = sum((a - b) * c for a, b, c in zip(w, w_thay, x))
        for i, xi in enumerate(x):
            grad[i] += trong_so * lech * xi
    return [wi - lr * g for wi, g in zip(w, grad)]
#% wrong | đừng gán đè
def mot_buoc(w, cac_viec, lr):
    for x, w_thay, trong_so in cac_viec:
        lech = sum((a - b) * c for a, b, c in zip(w, w_thay, x))
        grad = [trong_so * 2 * lech * xi for xi in x]
    return [wi - lr * g for wi, g in zip(w, grad)]

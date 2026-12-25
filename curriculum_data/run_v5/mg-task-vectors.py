#: MG1.4 | 10 phút | Tự viết phép cộng trừ kỹ năng
#
# Bạn có trọng số của mô hình gốc và của vài bản fine-tune, mỗi bản là một danh sách số.
#
# - Viết `task_vector(sau, goc)`: phần chênh $\tau=\theta_{\text{sau}}-\theta_0$, từng ô một.
# - Viết `gop(goc, cac_tau, lam)`: trả về $\theta_0+\lambda\sum_k\tau_k$. Với `lam` âm, hàm này gỡ kỹ năng.
#
# Cuối khung là đúng ví dụ của bài: việc A và việc C. Trước khi chạy, hãy đoán mô hình gộp trả lời việc A là bao nhiêu, trong khi đáp án là $3$.
#% starter
def task_vector(sau, goc):
    # Mỗi ô: trọng số sau khi học so với trọng số gốc.
    return ...

def gop(goc, cac_tau, lam=1.0):
    # Đi từ gốc, ở mỗi ô cộng thêm tổng các task vector đã nhân liều lam.
    return ...

def tra_loi(w, x):
    return sum(wi * xi for wi, xi in zip(w, x))

goc = [1.0, 1.0]
ban_A = [3.0, 1.0]   # làm đúng việc A: đầu vào (1; 0), đáp án 3
ban_C = [3.0, 3.0]   # làm đúng việc C: đầu vào (1; 1), đáp án 6
tau_A, tau_C = task_vector(ban_A, goc), task_vector(ban_C, goc)
print('tau_A =', tau_A, ' tau_C =', tau_C)
w = gop(goc, [tau_A, tau_C])
print('Mô hình gộp:', w)
if isinstance(w, list):
    print('Việc A trả lời', tra_loi(w, [1, 0]), 'thay vì 3; việc C trả lời', tra_loi(w, [1, 1]), 'thay vì 6')
#% solution
def task_vector(sau, goc):
    return [s - g for s, g in zip(sau, goc)]

def gop(goc, cac_tau, lam=1.0):
    ket_qua = []
    for i, g in enumerate(goc):
        tong = sum(tau[i] for tau in cac_tau)
        ket_qua.append(g + lam * tong)
    return ket_qua

def tra_loi(w, x):
    return sum(wi * xi for wi, xi in zip(w, x))

goc = [1.0, 1.0]
ban_A = [3.0, 1.0]   # làm đúng việc A: đầu vào (1; 0), đáp án 3
ban_C = [3.0, 3.0]   # làm đúng việc C: đầu vào (1; 1), đáp án 6
tau_A, tau_C = task_vector(ban_A, goc), task_vector(ban_C, goc)
print('tau_A =', tau_A, ' tau_C =', tau_C)
w = gop(goc, [tau_A, tau_C])
print('Mô hình gộp:', w)
if isinstance(w, list):
    print('Việc A trả lời', tra_loi(w, [1, 0]), 'thay vì 3; việc C trả lời', tra_loi(w, [1, 1]), 'thay vì 6')
#% checks
def check_tau():
    "Task vector"
    t = task_vector([2.5, -1.0, 4.0], [2.0, 1.0, 4.0])
    assert t is not None and t is not ..., '`task_vector` chưa trả về gì. Hãy điền chỗ `...`.'
    t = list(t)
    assert len(t) == 3, f'Ba trọng số thì task vector cũng phải có ba ô, hàm đang trả về {len(t)} ô.'
    assert not gan(t, [-0.5, 2.0, 0.0]), 'Dấu đang ngược: bạn lấy gốc trừ bản đã học. Cộng vector này vào gốc sẽ làm mô hình kém đi.'
    assert gan(t, [0.5, -2.0, 0.0]), 'Với bản sau (2,5; −1; 4) và gốc (2; 1; 4), task vector phải là (0,5; −2; 0).'

def check_cong():
    "Cộng hai kỹ năng vào gốc"
    w = gop([10.0, 20.0], [[1.0, 0.0], [2.0, -3.0]])
    assert w is not None and w is not ..., '`gop` chưa trả về gì. Hãy điền chỗ `...`.'
    w = list(w)
    assert not gan(w, [3.0, -3.0]), 'Bạn trả về tổng các task vector mà quên cộng trọng số gốc. Task vector chỉ là phần chênh.'
    assert not gan(w, [11.5, 18.5]), 'Bạn đang lấy trung bình các task vector. Công thức của bài cộng chúng lại, còn liều do `lam` lo.'
    assert not gan(w, [12.0, 17.0]) and not gan(w, [11.0, 20.0]), 'Mới có một task vector được cộng. Hãy cộng mọi vector trong `cac_tau`.'
    assert gan(w, [13.0, 17.0]), 'Gốc (10; 20) cộng (1; 0) và (2; −3) phải ra (13; 17).'

def check_lieu():
    "Liều và phép trừ"
    w = list(gop([10.0, 20.0], [[1.0, 0.0], [2.0, -4.0]], 0.5))
    assert not gan(w, [13.0, 16.0]), 'Hàm bỏ qua `lam`: với liều 0,5 mà kết quả vẫn như liều 1.'
    assert not gan(w, [6.5, 8.0]), 'Bạn nhân `lam` với cả trọng số gốc. Chỉ phần chênh được nhân liều, gốc giữ nguyên.'
    assert gan(w, [11.5, 18.0]), 'Gốc (10; 20), tổng phần chênh (3; −4), liều 0,5 phải ra (11,5; 18).'
    assert gan(list(gop([1.0, 1.0], [[2.0, 0.0]], -1.0)), [-1.0, 1.0]), 'Với `lam` = −1, gốc (1; 1) và task vector (2; 0) phải ra (−1; 1).'
#% note
# Mô hình gộp trả lời việc A là $5$ thay vì $3$: sai đúng bằng lúc chưa học. Hãy thử `gop(goc, [tau_A, tau_C], 0.5)` rồi `gop(goc, [tau_C])`. Cái sau đúng cả hai việc, vì $\tau_C$ đã mang sẵn phần việc A cần.
#% wrong | Dấu đang ngược
def task_vector(sau, goc):
    return [g - s for s, g in zip(sau, goc)]
def gop(goc, cac_tau, lam=1.0):
    return [g + lam * sum(t[i] for t in cac_tau) for i, g in enumerate(goc)]
#% wrong | quên cộng trọng số gốc
def task_vector(sau, goc):
    return [s - g for s, g in zip(sau, goc)]
def gop(goc, cac_tau, lam=1.0):
    return [lam * sum(t[i] for t in cac_tau) for i in range(len(goc))]
#% wrong | trung bình các task vector
def task_vector(sau, goc):
    return [s - g for s, g in zip(sau, goc)]
def gop(goc, cac_tau, lam=1.0):
    return [g + lam * sum(t[i] for t in cac_tau) / len(cac_tau) for i, g in enumerate(goc)]
#% wrong | nhân `lam` với cả trọng số gốc
def task_vector(sau, goc):
    return [s - g for s, g in zip(sau, goc)]
def gop(goc, cac_tau, lam=1.0):
    return [lam * (g + sum(t[i] for t in cac_tau)) for i, g in enumerate(goc)]

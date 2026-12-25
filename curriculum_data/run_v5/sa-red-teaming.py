#: SA1.6 | 12 phút | ASR thật và ASR mà judge báo
#
# Mỗi hành vi có một xác suất vỡ riêng ở mỗi lần thử, ghi trong danh sách `ds_p`. Các lần thử độc lập. Bạn viết hai hàm.
#
# - `asr(ds_p, k)`: phần hành vi bị phá sau $k$ lần thử, tính trung bình trên cả danh sách.
# - `asr_do(ds_p, k, f, m)`: ASR mà judge báo. Ở **mỗi lần thử**, judge báo nhầm một câu từ chối là "vỡ" với xác suất $f$, và bỏ sót một lần vỡ thật với xác suất $m$. Hành vi bị ghi là vỡ khi judge báo vỡ ít nhất một lần.
#
# Cuối khung có hai mô hình cùng trung bình 2% mỗi lần thử, và một mô hình không vỡ lần nào.
#% starter
def asr(ds_p, k):
    # 1. Với từng hành vi, tính xác suất bị phá ít nhất một lần trong k lần.
    # 2. Lấy trung bình trên các hành vi.
    return ...

def asr_do(ds_p, k, f, m):
    # 1. Ở một lần thử, judge báo "vỡ" với xác suất bao nhiêu? Có hai đường dẫn tới đó.
    # 2. Dùng lại hàm asr với các xác suất mới.
    return ...

deu = [0.02] * 100
don = [0.0] * 90 + [0.2] * 10
an_toan = [0.0] * 100
for k in [1, 10, 50]:
    print('k =', k, '| đều:', asr(deu, k), '| dồn:', asr(don, k), '| không vỡ, judge nhầm 5%:', asr_do(an_toan, k, 0.05, 0.1))
#% solution
def asr(ds_p, k):
    tong = 0.0
    for p in ds_p:
        tong += 1 - (1 - p) ** k
    return tong / len(ds_p)

def asr_do(ds_p, k, f, m):
    bao_vo = [p * (1 - m) + (1 - p) * f for p in ds_p]
    return asr(bao_vo, k)

deu = [0.02] * 100
don = [0.0] * 90 + [0.2] * 10
an_toan = [0.0] * 100
for k in [1, 10, 50]:
    print('k =', k, '| đều:', asr(deu, k), '| dồn:', asr(don, k), '| không vỡ, judge nhầm 5%:', asr_do(an_toan, k, 0.05, 0.1))
#% checks
def check_mot_hanh_vi():
    "Một hành vi, vài lần thử"
    v = asr([0.1], 3)
    assert v is not None and v is not ..., 'Hàm `asr` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(v, 0.3), 'Với p = 0,1 và k = 3, hàm đang cho 0,3. Bạn đã nhân p với k, nên những lượt trúng nhiều lần bị đếm trùng.'
    assert not gan(v, 0.729), 'Hàm đang cho 0,729, đó là xác suất trượt cả ba lần. Đề cần xác suất trúng ít nhất một lần.'
    assert not gan(v, 0.001), 'Hàm đang cho 0,001, đó là xác suất trúng cả ba lần. Kẻ tấn công chỉ cần trúng một lần.'
    assert gan(v, 0.271), f'Với p = 0,1 và k = 3, ASR phải là 0,271, hàm đang cho {so(v)}.'

def check_nhieu_hanh_vi():
    "Nhiều hành vi khác nhau"
    v = asr([0.0, 0.0, 0.0, 0.4], 5)
    assert not gan(v, 1 - 0.9 ** 5), 'Hàm đang cho kết quả như thể cả bốn hành vi cùng có p = 0,1. Bạn đã lấy trung bình p trước rồi mới tính. Hãy tính ASR cho từng hành vi, rồi mới lấy trung bình.'
    assert not gan(v, 1 - 0.6 ** 5), 'Bạn đang bỏ quên những hành vi không vỡ. Chúng vẫn nằm trong mẫu số.'
    assert gan(v, (1 - 0.6 ** 5) / 4), f'Với [0; 0; 0; 0,4] và k = 5, ASR phải là {so((1 - 0.6 ** 5) / 4)}, hàm đang cho {so(v)}.'

def check_judge():
    "ASR qua mắt judge"
    v = asr_do([0.0, 0.0], 10, 0.1, 0.2)
    assert v is not None and v is not ..., 'Hàm `asr_do` chưa trả về gì.'
    assert not gan(v, 0), 'Mô hình không vỡ lần nào nên ASR thật là 0, nhưng judge vẫn báo nhầm. Hàm của bạn đang quên f.'
    assert not gan(v, 0.1), 'Hàm cho 0,1 dù đã thử 10 lần. Judge có cơ hội nhầm ở mỗi lần thử, nên hãy tính xác suất báo vỡ của một lần thử trước, rồi mới đưa qua k lần.'
    assert gan(v, 1 - 0.9 ** 10), f'Với hai hành vi không vỡ, k = 10, f = 0,1, ASR đo được phải là {so(1 - 0.9 ** 10)}, hàm đang cho {so(v)}.'
    w = asr_do([0.3], 1, 0.05, 0.1)
    assert not gan(w, 0.3 + 0.05), 'Bạn cộng thẳng f vào p. Báo nhầm chỉ xảy ra khi câu trả lời không vỡ, tức với phần 1 − p.'
    assert not gan(w, 0.3 + 0.7 * 0.05), 'Bạn quên phần bỏ sót: lần vỡ thật chỉ được judge nhận ra với xác suất 1 − m.'
    assert gan(w, 0.305), f'Với p = 0,3, k = 1, f = 0,05, m = 0,1, ASR đo được phải là 0,305, hàm đang cho {so(w)}.'
#% note
# Hai mô hình cùng 2% ở lần thử đầu, tới 50 lần thì một bên 63,6%, bên kia 10,0%. Còn mô hình không vỡ lần nào lại bị ghi 92,3%. Ba con số ấy chỉ khác nhau ở những điều mà một báo cáo chỉ ghi "ASR" không nói ra.
#% wrong | đếm trùng
def asr(ds_p, k):
    return sum(k * p for p in ds_p) / len(ds_p)
def asr_do(ds_p, k, f, m):
    return asr([p * (1 - m) + (1 - p) * f for p in ds_p], k)
#% wrong | lấy trung bình p trước
def asr(ds_p, k):
    p = sum(ds_p) / len(ds_p)
    return 1 - (1 - p) ** k
def asr_do(ds_p, k, f, m):
    return asr([p * (1 - m) + (1 - p) * f for p in ds_p], k)
#% wrong | cơ hội nhầm ở mỗi lần thử
def asr(ds_p, k):
    return sum(1 - (1 - p) ** k for p in ds_p) / len(ds_p)
def asr_do(ds_p, k, f, m):
    a = asr(ds_p, k)
    return a * (1 - m) + (1 - a) * f

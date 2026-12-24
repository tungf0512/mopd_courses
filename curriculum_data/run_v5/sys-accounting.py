#: S1.5 | 10 phút | Từ MFU đo được tới số ngày huấn luyện
#
# Bạn chạy thử vài phút trên **một** GPU và đếm được số token huấn luyện mỗi giây. Từ đó hãy đoán xem cả lần huấn luyện mất bao nhiêu ngày.
#
# - `do_mfu` trả về MFU dưới dạng tỉ lệ từ 0 tới 1: FLOP hữu ích mỗi giây chia cho đỉnh của GPU.
# - `so_ngay` trả về số ngày để học hết `D` token trên `so_gpu` GPU, khi mỗi GPU chỉ đạt `mfu` phần của đỉnh. Tạm coi nhiều GPU chạy cùng nhau không hao hụt thêm.
#
# Mỗi token huấn luyện tốn $6N$ FLOP.
#% starter
def do_mfu(N, token_moi_giay, dinh):
    # FLOP hữu ích mô hình làm được trong một giây, so với đỉnh.
    return ...

def so_ngay(N, D, so_gpu, dinh, mfu):
    # 1. Tổng số FLOP của cả lần huấn luyện.
    # 2. Số FLOP mà cả cụm GPU thật sự làm được mỗi giây.
    # 3. Chia ra số giây, rồi đổi sang ngày.
    return ...

N = 8e9         # tham số
D = 1e12        # token huấn luyện
dinh = 1e15     # FLOP mỗi giây, đỉnh của một GPU

mfu = do_mfu(N, 7000, dinh)
print('MFU:', mfu)
print('số ngày với 64 GPU:', so_ngay(N, D, 64, dinh, mfu))
#% solution
def do_mfu(N, token_moi_giay, dinh):
    return 6 * N * token_moi_giay / dinh

def so_ngay(N, D, so_gpu, dinh, mfu):
    tong_flop = 6 * N * D
    flop_moi_giay = so_gpu * dinh * mfu
    so_giay = tong_flop / flop_moi_giay
    return so_giay / (24 * 3600)

N = 8e9         # tham số
D = 1e12        # token huấn luyện
dinh = 1e15     # FLOP mỗi giây, đỉnh của một GPU

mfu = do_mfu(N, 7000, dinh)
print('MFU:', mfu)
print('số ngày với 64 GPU:', so_ngay(N, D, 64, dinh, mfu))
#% checks
def check_mfu():
    "Đo MFU"
    m = do_mfu(2e9, 20000, 1e15)
    assert m is not None and m is not ..., 'Hàm `do_mfu` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(m, .04), 'MFU ra 0,04. Bạn mới nhân tham số với token, còn thiếu hệ số 6 cho mỗi token huấn luyện.'
    assert not gan(m, .08), 'MFU ra 0,08. Bạn dùng 2N, tức là chỉ tính forward. Huấn luyện còn 4N của backward.'
    assert not gan(m, 24), 'Hàm trả về 24. Đó là phần trăm, đề cần tỉ lệ từ 0 tới 1.'
    assert not gan(m, 1 / .24), 'Tỉ số bị lật ngược. FLOP hữu ích đứng ở tử, đỉnh đứng ở mẫu.'
    assert gan(m, .24), f'Với 2 tỉ tham số, 20.000 token mỗi giây và đỉnh 10^15, MFU phải là 0,24. Hàm đang cho {so(m)}.'

def check_so_ngay():
    "Số ngày trên một GPU chạy hết đỉnh"
    d = so_ngay(1e9, 1.44e12, 1, 1e15, 1)
    assert d is not None and d is not ..., 'Hàm `so_ngay` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(d, 8640000, 1), 'Kết quả đang tính bằng giây. Đề cần số ngày.'
    assert not gan(d, 2400, 1e-3), 'Kết quả đang tính bằng giờ. Đề cần số ngày.'
    assert not gan(d, 100 / 6, 1e-3), 'Thiếu hệ số 6 trong tổng FLOP.'
    assert gan(d, 100, 1e-3), f'1 tỉ tham số, 1,44 nghìn tỉ token, một GPU chạy đúng đỉnh 10^15: phải mất 100 ngày. Hàm đang cho {so(d)}.'

def check_hao_hut():
    "Tính cả MFU và số GPU"
    d = so_ngay(1e9, 1.44e12, 10, 1e15, .25)
    assert not gan(d, 100, 1e-3), 'Có 10 GPU, mỗi GPU đạt 25% đỉnh, mà kết quả vẫn là 100 ngày. `so_gpu` và `mfu` chưa được dùng tới.'
    assert not gan(d, 2.5, 1e-3), 'Ra 2,5 ngày: MFU thấp mà thời gian lại ngắn đi. MFU làm giảm tốc độ của máy, nên nó phải nằm ở phần tốc độ.'
    assert not gan(d, 10, 1e-3), 'Ra 10 ngày, đó là khi GPU chạy hết đỉnh. MFU chưa được tính vào.'
    assert not gan(d, 400, 1e-3), 'Ra 400 ngày, đó là thời gian của một GPU. Bạn chưa dùng `so_gpu`.'
    assert not gan(d, 4000, 1e-2), 'Ra 4000 ngày: càng nhiều GPU lại càng lâu. Số GPU làm tốc độ của cả cụm tăng lên.'
    assert gan(d, 40, 1e-3), f'10 GPU ở mức 25% đỉnh thì phải mất 40 ngày. Hàm đang cho {so(d)}.'
#% note
# Lấy thẳng đỉnh trên tờ quảng cáo thì mô hình 8 tỉ tham số ở trên chỉ mất khoảng 8,7 ngày. Tính theo MFU đo được là 0,336 thì gần 26 ngày. Cùng một phép chia, con số đo được mới dùng để đặt lịch.
#% wrong | còn thiếu hệ số 6
def do_mfu(N, token_moi_giay, dinh):
    return N * token_moi_giay / dinh
def so_ngay(N, D, so_gpu, dinh, mfu):
    return 6 * N * D / (so_gpu * dinh * mfu) / 86400
#% wrong | đang tính bằng giờ
def do_mfu(N, token_moi_giay, dinh):
    return 6 * N * token_moi_giay / dinh
def so_ngay(N, D, so_gpu, dinh, mfu):
    return 6 * N * D / (so_gpu * dinh * mfu) / 3600
#% wrong | MFU thấp mà thời gian lại ngắn đi
def do_mfu(N, token_moi_giay, dinh):
    return 6 * N * token_moi_giay / dinh
def so_ngay(N, D, so_gpu, dinh, mfu):
    return 6 * N * D * mfu / (so_gpu * dinh) / 86400

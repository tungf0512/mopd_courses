#: P4.2 | 10 phút | Cần bao nhiêu GPU cho FSDP
#
# Dùng quy tắc 16 byte mỗi tham số: tham số, gradient, bản gốc fp32 và trạng thái Adam cộng lại là $16N$ byte cho mô hình $N$ tham số. Tính theo GB với 1 GB = $10^9$ byte.
#
# - `trang_thai_gb(N, G, cach)`: phần trạng thái thường trú trên mỗi GPU, với `cach` là `"ddp"` hoặc `"fsdp"`.
# - `so_gpu_it_nhat(N, bo_nho_gpu, du_tru)`: số GPU ít nhất để chạy FSDP mà mỗi GPU vẫn vừa. `du_tru` là số GB dành cho thứ không được chia: lớp đang ghép tạm và activation.
#% starter
def trang_thai_gb(N, G, cach):
    # DDP: mỗi GPU giữ trọn trạng thái. FSDP: chia đều cho G GPU.
    return ...

def so_gpu_it_nhat(N, bo_nho_gpu, du_tru):
    # Thử G = 1, 2, 3, ... và trả về G đầu tiên mà
    # phần trạng thái FSDP cộng du_tru không vượt bo_nho_gpu.
    return ...

print("DDP, 7 tỉ:", trang_thai_gb(7e9, 8, "ddp"), "GB")
print("FSDP, 7 tỉ, 8 GPU:", trang_thai_gb(7e9, 8, "fsdp"), "GB")
print("GPU 80 GB, dự trữ 20 GB:", so_gpu_it_nhat(7e9, 80, 20))
#% solution
def trang_thai_gb(N, G, cach):
    tong = 16 * N / 1e9
    if cach == "ddp":
        return tong
    return tong / G

def so_gpu_it_nhat(N, bo_nho_gpu, du_tru):
    G = 1
    while trang_thai_gb(N, G, "fsdp") + du_tru > bo_nho_gpu:
        G += 1
    return G

print("DDP, 7 tỉ:", trang_thai_gb(7e9, 8, "ddp"), "GB")
print("FSDP, 7 tỉ, 8 GPU:", trang_thai_gb(7e9, 8, "fsdp"), "GB")
print("GPU 80 GB, dự trữ 20 GB:", so_gpu_it_nhat(7e9, 80, 20))
#% checks
def check_ddp():
    "Mỗi GPU giữ bao nhiêu với DDP"
    x = trang_thai_gb(3e9, 4, "ddp")
    assert x is not None and x is not ..., 'Hàm `trang_thai_gb` chưa trả về số nào. Hãy điền vào chỗ `...`.'
    assert not gan(x, 6), 'Được 6 GB: bạn chỉ tính 2 byte của tham số. Quy tắc là 16 byte mỗi tham số.'
    assert not gan(x, 12), 'Được 12 GB: bạn đã chia cho số GPU. Với DDP, mỗi GPU giữ trọn trạng thái.'
    assert gan(x, 48), f'3 tỉ tham số nhân 16 byte phải ra 48 GB, hàm đang cho {so(x)}.'

def check_fsdp():
    "Mỗi GPU giữ bao nhiêu với FSDP"
    x = trang_thai_gb(3e9, 4, "fsdp")
    assert x is not None and x is not ..., 'Cách "fsdp" chưa trả về số nào.'
    assert not gan(x, 48), 'FSDP đang cho 48 GB, bằng DDP. Bạn quên chia cho số GPU.'
    assert not gan(x, 1.5), 'Được 1,5 GB: bạn chỉ tính 2 byte của tham số rồi mới chia.'
    assert gan(x, 12), f'48 GB chia cho 4 GPU phải ra 12 GB, hàm đang cho {so(x)}.'

def check_so_gpu():
    "Số GPU ít nhất"
    g = so_gpu_it_nhat(70e9, 80, 30)
    assert g is not None and g is not ..., 'Hàm `so_gpu_it_nhat` chưa trả về số nào.'
    assert g != 14, 'Được 14 GPU: bạn quên chừa phần dự trữ. 1120 GB chia 14 vừa đủ 80 GB, không còn chỗ cho activation.'
    assert g != 22, 'Được 22 GPU: mỗi GPU khi đó cần khoảng 50,9 GB trạng thái, vượt 50 GB còn trống. Bạn đã làm tròn xuống?'
    assert g == 23, f'Mô hình 70 tỉ tham số, GPU 80 GB, dự trữ 30 GB cần 23 GPU, hàm đang cho {g}.'
    assert so_gpu_it_nhat(1e9, 80, 20) == 1, 'Mô hình 1 tỉ tham số vừa một GPU, hàm phải trả về 1.'
#% note
# Mô hình 70 tỉ tham số cần $1\,120$ GB trạng thái. Không chia thì chẳng GPU nào chứa nổi; chia cho 23 GPU thì mỗi GPU còn khoảng 48,7 GB, chừa đủ chỗ cho activation.
#% wrong | quên chia cho số GPU
def trang_thai_gb(N, G, cach):
    return 16 * N / 1e9
def so_gpu_it_nhat(N, bo_nho_gpu, du_tru):
    return 1
#% wrong | bạn quên chừa phần dự trữ
def trang_thai_gb(N, G, cach):
    tong = 16 * N / 1e9
    return tong if cach == "ddp" else tong / G
def so_gpu_it_nhat(N, bo_nho_gpu, du_tru):
    G = 1
    while trang_thai_gb(N, G, "fsdp") > bo_nho_gpu:
        G += 1
    return G
#% wrong | làm tròn xuống
def trang_thai_gb(N, G, cach):
    tong = 16 * N / 1e9
    return tong if cach == "ddp" else tong / G
def so_gpu_it_nhat(N, bo_nho_gpu, du_tru):
    return int(trang_thai_gb(N, 1, "fsdp") / (bo_nho_gpu - du_tru))

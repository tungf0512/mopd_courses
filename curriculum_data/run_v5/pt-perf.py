#: P3.2 | 8 phút | Bảng điểm attention nặng bao nhiêu?
#
# Attention tự viết tạo một bảng điểm $L\times L$ cho mỗi head và mỗi câu trong batch. Hãy tính xem nó chiếm bao nhiêu bộ nhớ.
#
# - `bo_nho_bang_diem(B, H, L, so_byte)`: số GiB của cả bảng điểm, với `B` câu, `H` head, độ dài `L`, mỗi số chiếm `so_byte` byte. Một GiB là $2^{30}$ byte.
# - `L_toi_da(B, H, ngan_sach_gib, so_byte)`: độ dài lớn nhất (số nguyên) mà bảng điểm vẫn vừa ngân sách.
#% starter
import math

def bo_nho_bang_diem(B, H, L, so_byte):
    # Đếm số ô của bảng điểm qua mọi câu và mọi head, nhân số byte, rồi đổi ra GiB.
    return ...

def L_toi_da(B, H, ngan_sach_gib, so_byte):
    # Bảng tăng theo bình phương độ dài: giải ngược ra L rồi làm tròn xuống.
    return ...

print("Lab GPU (8 câu, 16 head, 2048 token, bf16):", bo_nho_bang_diem(8, 16, 2048, 2), "GiB")
print("Gấp đôi độ dài:", bo_nho_bang_diem(8, 16, 4096, 2), "GiB")
print("L tối đa với 4 GiB:", L_toi_da(8, 16, 4, 2))
#% solution
import math

def bo_nho_bang_diem(B, H, L, so_byte):
    so_o = B * H * L * L
    return so_o * so_byte / 2**30

def L_toi_da(B, H, ngan_sach_gib, so_byte):
    so_o_toi_da = ngan_sach_gib * 2**30 / (B * H * so_byte)
    return math.floor(math.sqrt(so_o_toi_da))

print("Lab GPU (8 câu, 16 head, 2048 token, bf16):", bo_nho_bang_diem(8, 16, 2048, 2), "GiB")
print("Gấp đôi độ dài:", bo_nho_bang_diem(8, 16, 4096, 2), "GiB")
print("L tối đa với 4 GiB:", L_toi_da(8, 16, 4, 2))
#% checks
def check_bo_nho():
    "Bộ nhớ của bảng điểm"
    m = bo_nho_bang_diem(4, 16, 2048, 4)
    assert m is not None and m is not ..., 'Hàm `bo_nho_bang_diem` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(m, 1 / 16), f'Hàm cho {so(m)} GiB, nhỏ đi đúng 16 lần: bạn quên rằng mỗi head có một bảng riêng.'
    assert not gan(m, 1 / 2048), f'Hàm cho {so(m)} GiB, nhỏ đi 2048 lần: bảng có L × L ô, không phải L ô.'
    assert not gan(m, 2**30 / 1e9), f'Hàm cho {so(m)}: bạn đã chia cho 10⁹. Một GiB là 2³⁰ byte.'
    assert gan(m, 1), f'4 câu × 16 head × 2048² ô × 4 byte đúng bằng 1 GiB. Hàm cho {so(m)}.'

def check_binh_phuong():
    "Gấp đôi độ dài"
    a, b = bo_nho_bang_diem(2, 4, 3000, 2), bo_nho_bang_diem(2, 4, 6000, 2)
    assert gan(b / a, 4), f'Độ dài gấp đôi thì bảng phải nặng gấp bốn, hàm cho tỉ lệ {so(b / a)}.'

def check_L_toi_da():
    "Độ dài lớn nhất vừa ngân sách"
    L = L_toi_da(4, 32, 10, 4)
    assert L is not None and L is not ..., 'Hàm `L_toi_da` chưa trả về gì. Hãy điền vào chỗ `...`.'
    assert not gan(L, 4579.4, 0.1), 'Độ dài phải là số nguyên; hãy làm tròn xuống, vì làm tròn lên là vượt ngân sách.'
    assert L < 100000, f'L = {L} quá lớn. Bạn đã chia ngân sách như thể bảng tăng theo L, trong khi nó tăng theo L².'
    assert bo_nho_bang_diem(4, 32, L, 4) <= 10 < bo_nho_bang_diem(4, 32, L + 1, 4), f'Với L = {L}, bảng nặng {so(bo_nho_bang_diem(4, 32, L, 4))} GiB; L phải là số lớn nhất mà bảng không vượt 10 GiB.'
#% note
# Ở cấu hình của lab GPU, riêng bảng điểm đã là 1 GiB cho mỗi lớp attention, và chuỗi dài gấp đôi thì thành 4 GiB. Gấp đôi ngân sách chỉ cho bạn thêm khoảng 41% độ dài; FlashAttention tránh hẳn bảng này.
#% wrong | mỗi head có một bảng riêng
import math
def bo_nho_bang_diem(B, H, L, so_byte):
    return B * L * L * so_byte / 2**30
def L_toi_da(B, H, ngan_sach_gib, so_byte):
    return math.floor(math.sqrt(ngan_sach_gib * 2**30 / (B * so_byte)))
#% wrong | không phải L ô
import math
def bo_nho_bang_diem(B, H, L, so_byte):
    return B * H * L * so_byte / 2**30
def L_toi_da(B, H, ngan_sach_gib, so_byte):
    return math.floor(ngan_sach_gib * 2**30 / (B * H * so_byte))
#% wrong | làm tròn xuống
import math
def bo_nho_bang_diem(B, H, L, so_byte):
    return B * H * L * L * so_byte / 2**30
def L_toi_da(B, H, ngan_sach_gib, so_byte):
    return math.sqrt(ngan_sach_gib * 2**30 / (B * H * so_byte))
#% wrong | tăng theo L²
import math
def bo_nho_bang_diem(B, H, L, so_byte):
    return B * H * L * L * so_byte / 2**30
def L_toi_da(B, H, ngan_sach_gib, so_byte):
    return math.floor(ngan_sach_gib * 2**30 / (B * H * so_byte))

#: OP3.6 | 10 phút | Lịch learning rate chạy theo đồng hồ nào
#
# Hàm `lr_tai(buoc, T, lr_max, warmup)` đã có sẵn: warmup tuyến tính rồi cosine giảm về 0, với `buoc` đếm từ 0 và `T` là tổng số bước của lịch.
#
# Bạn viết `lich(so_micro, gom, T, lr_max, warmup, bo_qua)`. Dataloader chạy `so_micro` micro-batch, cứ `gom` phần thì thử cập nhật một lần. `bo_qua` là tập các lần thử (đếm từ 0) bị GradScaler bỏ vì gradient hỏng.
#
# Đồng hồ của lịch là **số lần cập nhật thành công**. Hàm trả về danh sách learning rate của các lần cập nhật thành công, theo thứ tự.
#% starter
import math

def lr_tai(buoc, T, lr_max, warmup):
    if buoc < warmup:
        return lr_max * (buoc + 1) / warmup
    tien_do = (buoc - warmup) / max(1, T - warmup)
    return lr_max * 0.5 * (1 + math.cos(math.pi * min(1.0, tien_do)))

def lich(so_micro, gom, T, lr_max, warmup, bo_qua=()):
    ket_qua = []
    # 1. Có bao nhiêu lần thử cập nhật?
    # 2. Đi qua từng lần thử. Lần bị bỏ thì không cập nhật, đồng hồ đứng yên.
    # 3. Lần thành công thì ghi learning rate theo đồng hồ, rồi cho đồng hồ chạy.
    ...
    return ket_qua

print(lich(16, 4, 4, 1.0, 1))
print(lich(16, 4, 4, 1.0, 1, bo_qua={1}))
#% solution
import math

def lr_tai(buoc, T, lr_max, warmup):
    if buoc < warmup:
        return lr_max * (buoc + 1) / warmup
    tien_do = (buoc - warmup) / max(1, T - warmup)
    return lr_max * 0.5 * (1 + math.cos(math.pi * min(1.0, tien_do)))

def lich(so_micro, gom, T, lr_max, warmup, bo_qua=()):
    ket_qua = []
    dong_ho = 0
    for lan_thu in range(so_micro // gom):
        if lan_thu in bo_qua:
            continue
        ket_qua.append(lr_tai(dong_ho, T, lr_max, warmup))
        dong_ho += 1
    return ket_qua

print(lich(16, 4, 4, 1.0, 1))
print(lich(16, 4, 4, 1.0, 1, bo_qua={1}))
#% checks
def check_so_lan():
    "Số lần cập nhật"
    x = lich(24, 4, 6, 1.0, 2)
    assert x is not None and x is not ..., 'Hàm `lich` chưa trả về gì.'
    assert len(x) != 24, 'Danh sách có 24 phần tử, bằng số micro-batch. Optimizer chỉ cập nhật một lần sau mỗi lần gom.'
    assert len(x) == 6, f'24 micro-batch, gom 4 phần một lần thì có 6 lần cập nhật, hàm trả về {len(x)}.'

def check_dong_ho():
    "Đồng hồ đếm lần cập nhật"
    x = lich(24, 4, 6, 1.0, 2)
    dung = [lr_tai(b, 6, 1.0, 2) for b in range(6)]
    sai = [lr_tai(4 * b, 6, 1.0, 2) for b in range(6)]
    assert not gan(x, sai), 'Bạn đang đếm theo micro-batch của dataloader: lịch chạy nhanh gấp 4 lần, warmup hết ngay từ lần cập nhật thứ hai.'
    assert gan(x, dung), f'Learning rate phải là {[round(v, 3) for v in dung]}, hàm đang cho {[round(v, 3) for v in x]}.'

def check_bo_qua():
    "Bước bị GradScaler bỏ"
    x = lich(24, 4, 6, 1.0, 2, bo_qua={0, 3})
    assert len(x) != 6, 'Vẫn có 6 learning rate. Hai lần thử bị bỏ thì không có cập nhật nào, đừng ghi chúng vào danh sách.'
    dung = [lr_tai(b, 6, 1.0, 2) for b in range(4)]
    sai = [lr_tai(b, 6, 1.0, 2) for b in (1, 2, 4, 5)]
    assert not gan(x, sai), 'Đồng hồ vẫn chạy ở lần bị bỏ. Lịch đếm lần cập nhật thành công thì phải đứng yên khi bước bị bỏ.'
    assert gan(x, dung), f'Với hai lần bị bỏ, learning rate phải là {[round(v, 3) for v in dung]}, hàm đang cho {[round(v, 3) for v in x]}.'
#% note
# Cùng 24 micro-batch, đếm theo dataloader thì lịch chạy hết sau hai lần cập nhật. Khi GradScaler bỏ bước, đồng hồ đếm lần thành công đứng yên, còn đồng hồ đếm token thì vẫn chạy: chọn cái nào cũng được, miễn là chọn có ý thức.
#% wrong | đang đếm theo micro-batch
import math
def lr_tai(buoc, T, lr_max, warmup):
    if buoc < warmup:
        return lr_max * (buoc + 1) / warmup
    tien_do = (buoc - warmup) / max(1, T - warmup)
    return lr_max * 0.5 * (1 + math.cos(math.pi * min(1.0, tien_do)))
def lich(so_micro, gom, T, lr_max, warmup, bo_qua=()):
    return [lr_tai(lan * gom, T, lr_max, warmup) for lan in range(so_micro // gom) if lan not in bo_qua]
#% wrong | Đồng hồ vẫn chạy ở lần bị bỏ
import math
def lr_tai(buoc, T, lr_max, warmup):
    if buoc < warmup:
        return lr_max * (buoc + 1) / warmup
    tien_do = (buoc - warmup) / max(1, T - warmup)
    return lr_max * 0.5 * (1 + math.cos(math.pi * min(1.0, tien_do)))
def lich(so_micro, gom, T, lr_max, warmup, bo_qua=()):
    return [lr_tai(lan, T, lr_max, warmup) for lan in range(so_micro // gom) if lan not in bo_qua]
#% wrong | đừng ghi chúng vào danh sách
import math
def lr_tai(buoc, T, lr_max, warmup):
    if buoc < warmup:
        return lr_max * (buoc + 1) / warmup
    tien_do = (buoc - warmup) / max(1, T - warmup)
    return lr_max * 0.5 * (1 + math.cos(math.pi * min(1.0, tien_do)))
def lich(so_micro, gom, T, lr_max, warmup, bo_qua=()):
    return [lr_tai(lan, T, lr_max, warmup) for lan in range(so_micro // gom)]

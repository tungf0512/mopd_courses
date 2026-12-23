"""Lưới bf16, bản trọng số fp32 và quãng đường mà cập nhật thật sự đi được."""
from math import sqrt
import random, struct

def bits(x): return struct.unpack(">I", struct.pack(">f", x))[0]
def bf16(x):
    n = bits(x); low, n = n & 0xFFFF, n >> 16
    n += low > 0x8000 or (low == 0x8000 and n & 1)
    return struct.unpack(">f", struct.pack(">I", n << 16))[0]
def spacing(x): return struct.unpack(">f", struct.pack(">I", ((bits(bf16(x)) >> 16) + 1) << 16))[0] - bf16(x)

print("trọng số   khoảng cách lưới   số bước cùng chiều để qua nửa ô (lr 1e-6 | 1e-5)")
for w in (0.0005, 0.005, 0.02, 0.2):
    gap = spacing(w); print(f"{w:8}   {gap:.2e}   {gap / 2 / 1e-6:12.0f} | {gap / 2 / 1e-5:.0f}")

rng = random.Random(0)
weights = [rng.gauss(0, 0.02) for _ in range(4000)]
def run(lr, bias, steps=400, master=True):
    """Adam ~ mỗi bước dịch đúng lr; bias là mức thiên về một chiều cố định của từng trọng số."""
    r, changed, net, path = random.Random(1), 0, 0.0, 0.0
    for w0 in weights:
        direction, w = r.choice((-1, 1)), (w0 if master else bf16(w0))
        for _ in range(steps):
            d = lr * (direction if r.random() < (1 + bias) / 2 else -direction)
            w = w + d if master else bf16(w + d)
        changed += bf16(w) != bf16(w0); net += (w - w0) ** 2; path += (lr * steps) ** 2
    return changed / len(weights), sqrt(net / path)

print("cấu hình                         đổi sau khi làm tròn   ròng / quãng đường")
rows = {}
for name, args in (("lr 1e-6, đẩy và kéo bù nhau", dict(lr=1e-6, bias=0.2)), ("lr 1e-6, đẩy gần một chiều", dict(lr=1e-6, bias=0.45)),
                   ("lr 1e-5, đẩy và kéo bù nhau", dict(lr=1e-5, bias=0.2)), ("lr 1e-6, không giữ bản fp32", dict(lr=1e-6, bias=0.45, master=False))):
    rows[name] = run(**args); print(f"{name:32} {rows[name][0]:14.1%} {rows[name][1]:20.2f}")

# Trọng số nhỏ nằm trên lưới mịn hơn nên lật trước: trùng nhau không có nghĩa là "mạch riêng"
def touched(seed, move=1.0e-4):
    r = random.Random(seed)
    return {i for i, w in enumerate(weights) if bf16(w + r.gauss(0, move)) != bf16(w)}
a, b = touched(11), touched(12)
rate = len(a) / len(weights)
print(f"hai lần chạy độc lập: đổi {rate:.0%}, chung {len(a & b) / len(a | b):.2f}; nếu chọn đều sẽ là {rate / (2 - rate):.2f}")
small = [i for i, w in enumerate(weights) if abs(w) < 0.004]
print(f"nhóm trọng số nhỏ hơn 0,004: đổi {len(a & set(small)) / len(small):.0%}")

# Truyền trọng số: chỉ gửi ô đã đổi
n, changed = 4e9, 0.01
full = 2 * n / 1e9; sparse = n * changed * (2 + 4) / 1e9
print(f"4 tỉ tham số bf16: gửi đủ {full:.0f} GB, gửi 1% đã đổi kèm chỉ số 4 byte {sparse:.2f} GB")

assert abs(spacing(0.02) - 2 ** -13) < 1e-12
assert rows["lr 1e-6, đẩy và kéo bù nhau"][0] < rows["lr 1e-6, đẩy gần một chiều"][0] < rows["lr 1e-5, đẩy và kéo bù nhau"][0]
assert len(a & b) / len(a | b) > rate / (2 - rate)

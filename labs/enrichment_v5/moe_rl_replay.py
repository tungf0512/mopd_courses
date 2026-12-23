"""Hoà điểm ở router: làm tròn bf16 đổi expert, replay sửa được phần nào."""
from math import exp, log
import random, struct

def bf16(x):                         # làm tròn về 8 bit có nghĩa, giữ số mũ của float32
    if x == 0: return 0.0
    n = struct.unpack(">I", struct.pack(">f", x))[0]
    low, n = n & 0xFFFF, n >> 16
    n += low > 0x8000 or (low == 0x8000 and n & 1)
    return struct.unpack(">f", struct.pack(">I", n << 16))[0]
def fp16(x): return struct.unpack(">e", struct.pack(">e", x))[0]

print("khoảng cách lưới quanh 1,5: bf16", bf16(1.5078125) - bf16(1.5), "| fp16", fp16(1.5009765625) - 1.5)

def softmax(v):
    m = max(v); e = [exp(a - m) for a in v]; return [a / sum(e) for a in e]
def kl(p, q): return sum(a * log(a / b) for a, b in zip(p, q))

D, E, V, K = 24, 16, 8, 4
rng = random.Random(1)
gauss = lambda r, c, s: [[rng.gauss(0, s) for _ in range(c)] for _ in range(r)]
router, experts, head = gauss(E, D, 0.2), [gauss(D, D, 0.2) for _ in range(E)], gauss(V, D, 0.4)

def mul(M, x, q, order):             # cộng dồn theo thứ tự khác nhau, mỗi bước làm tròn
    out = []
    for row in M:
        s = 0.0
        for j in order: s = q(s + q(row[j] * x[j]))
        out.append(s)
    return out
def forward(x, q, order, route=None):
    z = mul(router, x, q, order)
    keep = route or sorted(range(E), key=lambda i: -z[i])[:K]
    w = softmax([z[i] for i in keep])
    h = [a + sum(wi * o for wi, o in zip(w, outs)) for a, outs in zip(x, zip(*[mul(experts[i], x, q, order) for i in keep]))]
    return softmax(mul(head, h, q, order)), keep

one, two = list(range(D)), list(range(D))[::-1]
result = {}
for name, q in (("bf16", bf16), ("fp16", fp16)):
    r2, plain, replay, flips, n = random.Random(5), 0.0, 0.0, 0, 250
    for _ in range(n):
        x = [r2.gauss(0, 1) for _ in range(D)]
        p, route = forward(x, q, one)                 # engine sinh rollout
        a, other = forward(x, q, two)                 # trainer, thứ tự cộng khác
        b, _ = forward(x, q, two, route)              # trainer phát lại route
        flips += set(route) != set(other); plain += kl(p, a) / n; replay += kl(p, b) / n
    result[name] = plain, replay, flips / n
    print(f"{name}: đổi tập expert {flips / n:.1%} | KL thường {plain:.2e} | KL có replay {replay:.2e} | replay đóng {1 - replay / plain:.0%}")

# Từ tỉ lệ một lớp tới cả mạng
per_layer = 1 - (1 - 0.38) ** (1 / 24)
print(f"38% token lệch ở ít nhất một trong 24 lớp ~ {per_layer:.2%} mỗi lớp nếu các lớp độc lập")
print(f"10% mỗi router, 48 lớp độc lập sẽ cho {1 - 0.9 ** 48:.1%} token lệch")
assert result["fp16"][0] < result["bf16"][0] / 5
assert result["bf16"][1] < result["bf16"][0] and result["fp16"][2] < result["bf16"][2]

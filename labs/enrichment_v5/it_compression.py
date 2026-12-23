"""Dự đoán là nén: mã số học thật, mã hai phần và mã học dần."""
from fractions import Fraction as F
from math import ceil, log2

text = "abracadabra abracadabra abracadabra"
symbols = sorted(set(text))

def adaptive(history):                         # mô hình đếm: (số lần + 1) / (tổng + số ký hiệu)
    total = len(history) + len(symbols)
    return {s: F(history.count(s) + 1, total) for s in symbols}
def bigram(history):                           # nhìn thêm một ký tự trước đó, trộn với mô hình đếm
    if not history: return adaptive(history)
    after = [history[i + 1] for i in range(len(history) - 1) if history[i] == history[-1]]
    base = adaptive(history)
    return {s: (after.count(s) + 2 * base[s]) / (len(after) + 2) for s in symbols}

def encode(text, model):
    low, width = F(0), F(1)
    for i, c in enumerate(text):
        p = model(text[:i])
        for s in symbols:
            if s == c: break
            low += width * p[s]
        width *= p[c]
    bits = ceil(-log2(width)) + 1
    code = ceil(low * 2 ** bits)               # số nhỏ nhất có chừng ấy bit nằm trong khoảng
    return code, bits, float(-log2(width))
def decode(code, bits, n, model):
    value, low, width, out = F(code, 2 ** bits), F(0), F(1), ""
    for _ in range(n):
        p = model(out)
        for s in symbols:
            if value < low + width * p[s]: break
            low += width * p[s]
        width *= p[s]; out += s
    return out

raw = len(text) * log2(len(symbols))
print(f"{len(text)} ký tự, {len(symbols)} ký hiệu: mã đều tốn {raw:.1f} bit")
size = {}
for name, model in (("đếm", adaptive), ("nhìn một ký tự trước", bigram)):
    code, bits, surprisal = encode(text, model); size[name] = bits
    print(f"{name:21}: tổng surprisal {surprisal:.2f} bit, dòng bit dài {bits}, giải mã đúng: {decode(code, bits, len(text), model) == text}")

half = len(text) // 3
loss = [-log2(bigram(text[:i])[c]) for i, c in enumerate(text)]
print("surprisal trung bình từng phần ba văn bản:", [round(float(sum(loss[k * half:(k + 1) * half])) / half, 2) for k in range(3)])

# Mã hai phần: trả tiền cho cả trọng số
def two_part(bpb, params_bytes, data_bytes): return bpb + 8 * params_bytes / data_bytes
print("Qwen3-0.6B nặng 600 MB, nén 0,8024 bit mỗi byte; zstd 2,4707")
for size_b in (1e6, 1e8, 1e9, 2.88e9, 1e11):
    print(f"  dữ liệu {size_b / 1e6:9.0f} MB: tổng {two_part(0.8024, 600e6, size_b):9.3f} bit mỗi byte")
print("hòa vốn với zstd tại %.2f GB" % (8 * 600e6 / (2.4707 - 0.8024) / 1e9))

# Mã học dần không trả tiền trọng số mà trả phần học: diện tích giữa đường loss và loss cuối
curve = [2.0 + 6.0 / (1 + t / 20) for t in range(1000)]
print(f"đường loss giả định: tổng {sum(curve):.0f} bit = nền {curve[-1] * 1000:.0f} + phần học {sum(curve) - curve[-1] * 1000:.0f}")
assert size["nhìn một ký tự trước"] < size["đếm"] < raw
assert all(decode(*encode(text, m)[:2], len(text), m) == text for m in (adaptive, bigram))
assert abs(two_part(0.8024, 600e6, 2.877e9) - 2.4707) < 0.01

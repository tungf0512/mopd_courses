"""So hệ số co của ba cách mở rộng RoPE với D=8, L=1000, s=4."""
from math import log, pi

D, base, L, s = 8, 10_000, 1000, 4
freq = [base ** (-2 * j / D) for j in range(D // 2)]
wave = [2 * pi / f for f in freq]


def yarn(w, alpha=1, beta=32):
    r = L / w
    g = min(1, max(0, (r - alpha) / (beta - alpha)))
    return (1 - g) / s + g


new_base = base * s ** (D / (D - 2))
ntk = [new_base ** (-2 * j / D) / freq[j] for j in range(D // 2)]
print("kim  tần số   bước sóng   vòng ở 1000   PI    NTK    YaRN")
for j in range(D // 2):
    print(f"{j}   {freq[j]:<7.3g} {wave[j]:9.1f} {L / wave[j]:12.3g} {1 / s:8.2f} {ntk[j]:6.3f} {yarn(wave[j]):6.3f}")
print("góc kim chậm nhất ở 1000 và 4000:", freq[-1] * 1000, freq[-1] * 4000)
print("hệ số attention YaRN", round(0.1 * log(s) + 1, 3))

assert [round(x, 3) for x in ntk] == [1, 0.63, 0.397, 0.25]
assert [round(yarn(x), 3) for x in wave] == [1, 0.611, 0.264, 0.25]
assert [round(x) for x in wave] == [6, 63, 628, 6283]
assert round(0.1 * log(4) + 1, 3) == 1.139

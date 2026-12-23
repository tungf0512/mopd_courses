"""Chấm một lời giảng: đúng chưa đủ, từng bước còn phải nằm trong tầm với của học trò."""
from math import exp, log

# Mỗi lời giảng: danh sách (xác suất học trò tự viết token đó, xác suất token học trò thích nhất)
leap = [(0.01, 0.60)] + [(1.0, 1.0)] * 9             # một cú nhảy, rồi chín bước hiển nhiên
steps = [(0.5, 0.5)] * 10                             # mười bước, bước nào cũng là lựa chọn hàng đầu
two = [(0.05, 0.6), (0.05, 0.6)] + [(1.0, 1.0)] * 8   # hai cú nhảy bằng nhau
one = [(0.05, 0.6), (0.5, 0.6)] + [(1.0, 1.0)] * 8    # đã giảng được một trong hai

def likelihood(t):
    p = 1.0
    for a, _ in t: p *= a
    return p
def mean_surprisal(t): return -sum(log(a) for a, _ in t) / len(t)
def jumps(t): return [log(b) - log(a) for a, b in t]
def g_jump(t, beta=2.0, lam=1.0):
    d = jumps(t); return exp(-lam / beta * log(sum(exp(beta * v) for v in d) / len(d)))
def g_max(t, lam=1.0): return exp(-lam * max(jumps(t)))
print("lời giảng          xác suất cả bài   surprisal trung bình   G cực đại   G trơn")
for name, t in (("một cú nhảy", leap), ("mười bước nhỏ", steps), ("hai cú nhảy", two), ("còn một cú nhảy", one)):
    print(f"{name:18} {likelihood(t):12.6f} {mean_surprisal(t):18.3f} {g_max(t):17.3f} {g_jump(t):10.3f}")

# Rò rỉ: token nào chỉ dễ viết khi đã biết đáp án c?
words = ["Boston", "hơn", "SFO", "3", "giờ", "nên", "8-3", "=", "5"]
without = [0.30, 0.40, 0.50, 0.55, 0.90, 0.60, 0.40, 0.95, 0.97]
with_c = [0.40, 0.42, 0.52, 0.60, 0.90, 0.62, 0.50, 0.95, 0.98]
cheat = ["đáp", "án", "là", "5", "nên", "bay", "5", "giờ"]
cheat_no, cheat_c = [0.02, 0.9, 0.9, 0.05, 0.2, 0.4, 0.90, 0.95], [0.30, 0.9, 0.9, 0.95, 0.4, 0.5, 0.97, 0.97]
def leak(p, q, k=2, gamma=1.0):
    d = [log(b) - log(a) for a, b in zip(p, q)]
    worst = max(sum(d[i:i + k]) / k for i in range(len(d) - k + 1))
    return exp(-gamma * min(10, max(0, worst))), worst
print("lời giảng suy từ múi giờ: G_leak %.2f (cửa sổ tệ nhất %.2f nat)" % leak(without, with_c))
print("lời giảng dựa vào đáp án: G_leak %.2f (cửa sổ tệ nhất %.2f nat)" % leak(cheat_no, cheat_c))

# Cộng hay nhân: hai thầy có cùng độ đúng trung bình và cùng độ dễ theo trung bình
good = [(1, 0.9), (0, 0.1)]                            # dễ theo đúng lúc giải đúng
bad = [(1, 0.1), (0, 0.9)]                             # dễ theo đúng lúc giải sai
avg = lambda f, rows: sum(f(r, g) for r, g in rows) / len(rows)
for w in (0.2, 1.0, 5.0):
    print(f"cộng, w = {w}: thầy tốt {avg(lambda r, g: r + w * g, good):.2f}, thầy dở {avg(lambda r, g: r + w * g, bad):.2f}")
print(f"nhân: thầy tốt {avg(lambda r, g: r * g, good):.2f}, thầy dở {avg(lambda r, g: r * g, bad):.2f}")

# Vì sao học trò kẹt: 16 rollout không trúng lần nào
print("tỉ lệ tự giải được 0,5%%: P(16 rollout đều trượt) = %.2f; thầy đúng 60%%: P(8 rollout đều trượt) = %.4f" % (0.995 ** 16, 0.4 ** 8))
print("chuyến bay SFO 21h tới Boston 5h: đồng hồ", (5 - 21) % 24, "giờ, trừ 3 giờ múi giờ còn", (5 - 21) % 24 - 3)

assert likelihood(steps) < likelihood(leap) and mean_surprisal(steps) > mean_surprisal(leap) and g_jump(steps) == 1.0
assert g_max(two) == g_max(one) and g_jump(one) > g_jump(two)
assert avg(lambda r, g: r + g, good) == avg(lambda r, g: r + g, bad) and leak(cheat_no, cheat_c)[0] < 0.4 < leak(without, with_c)[0]

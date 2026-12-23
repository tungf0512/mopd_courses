"""Ổ khóa số: H bước, mỗi bước 2 nút, bấm sai một lần là hỏng."""
from math import log, sqrt
from random import Random

H, A = 8, 2
code = [1, 0, 0, 1, 1, 0, 1, 0]
print("bấm bừa: trúng 1 trên", A**H)


def solve(optimistic, seed=0, limit=3000):
    """Trạng thái: còn đúng ở bước h, hoặc đã hỏng (giá trị 0). Học mô hình rồi lập kế hoạch."""
    rnd = Random(seed)
    n = [[0] * A for _ in range(H)]
    ok = [[0] * A for _ in range(H)]
    for ep in range(1, limit + 1):
        V, plan = 1.0, [0] * H
        for h in reversed(range(H)):
            q = [((ok[h][a] / n[h][a]) * V if n[h][a] else (1.0 if optimistic else 0.0)) for a in range(A)]
            plan[h] = max(range(A), key=lambda a: (q[a], rnd.random()))
            V = q[plan[h]]
        for h in range(H):
            a = plan[h]
            n[h][a] += 1
            good = a == code[h]
            ok[h][a] += good
            if not good:
                break
        else:
            return ep
    return limit


hope = [solve(True, s) for s in range(20)]
flat = [solve(False, s) for s in range(20)]
print("lạc quan với điều chưa thử: nhiều nhất", max(hope), "lần, trung bình", sum(hope) / 20)
print("coi điều chưa thử là 0: trung bình", sum(flat) / 20)

# Bổ đề mô phỏng: sai số mô hình nhỏ cộng dồn theo bình phương độ dài.
for h in (10, 100):
    print(f"sai chuyển trạng thái 0,001 mỗi bước, H={h}: giá trị lệch tối đa khoảng {0.001 * h * h / 2:.2f} trên thang {h}")

# Regret: thử đều rồi chốt, so với tăng theo căn T.
def etc(T, m, gap=0.1):
    return m * gap + (T - 2 * m) * gap * 2.718281828 ** (-m * gap * gap / 4)
T = 100_000
m = min(range(100, 20_000, 100), key=lambda k: etc(T, k))
print("T=100000: nên thử mỗi tay", m, "lần, regret khoảng %.0f; mốc căn(T log T) %.0f" % (etc(T, m), sqrt(T * log(T))))

assert A**H == 256 and max(hope) <= H + 1 and sum(flat) / 20 > 5 * sum(hope) / 20

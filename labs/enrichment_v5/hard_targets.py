"""Bốn cách lấy mẫu cho đích có trọng số 1, 4, 5. Mọi số được liệt kê chính xác."""
from fractions import Fraction as F
from itertools import product

w = [F(1), F(4), F(5)]
p = [x / sum(w) for x in w]
q = F(1, 3)

# Rejection với M = 5
M = 5
joint = [q * x / M for x in w]
keep = sum(joint)
print("tỉ lệ giữ", keep, "| phân phối mẫu giữ", [str(x / keep) for x in joint])
print("giữ đủ 50 token, mỗi token 0,9:", round(0.9**50, 4), "→", round(1 / 0.9**50), "lần thử")


def snis_mean(n):
    """Kỳ vọng chính xác của SNIS cho f = 1[x = C]."""
    total = F(0)
    for xs in product(range(3), repeat=n):
        total += q**n * sum(w[x] for x in xs if x == 2) / sum(w[x] for x in xs)
    return total


for n in (1, 2, 4, 6):
    print(f"SNIS N={n}: kỳ vọng {float(snis_mean(n)):.4f} (đúng là 0.5)")
ess = sum(w) ** 2 / sum(x * x for x in w)
print("ESS", round(float(ess), 2), "| mất C khi chọn lại 3 lượt", float((1 - p[2]) ** 3))

# Metropolis: đề xuất đều một trong hai trạng thái còn lại
T = [[F(0)] * 3 for _ in range(3)]
for i in range(3):
    for j in range(3):
        if i != j:
            T[i][j] = F(1, 2) * min(F(1), w[j] / w[i])
    T[i][i] = 1 - sum(T[i])
state = [F(1), F(0), F(0)]
for t in (1, 2):
    state = [sum(state[i] * T[i][j] for i in range(3)) for j in range(3)]
    print("sau bước", t, [float(x) for x in state])

assert keep == F(2, 3) and joint[0] / keep == p[0]
assert snis_mean(1) == q and abs(float(snis_mean(2)) - 0.4198) < 5e-5
assert all(p[i] * T[i][j] == p[j] * T[j][i] for i in range(3) for j in range(3))
assert [float(x) for x in state] == [0.1125, 0.3875, 0.5]
assert round(1 / 0.9**50) == 194 and round(float(ess), 2) == 2.38

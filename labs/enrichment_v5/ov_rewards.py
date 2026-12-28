"""Bộ chấm và teacher cùng chấm một câu bốn token: OPD thường, OPDVR, Residual Advantage và SD-OPD."""
from math import exp, log

# Mỗi chỗ chỉ có hai lựa chọn: token đã viết và "token kia". Số tự đặt.
p = [0.5, 0.8, 0.01, 0.6]       # student cho token đã viết
q = [0.8, 0.4, 0.0001, 0.9]     # teacher cho cùng token
show = lambda xs, d=2: "  ".join(f"{x:+.{d}f}" for x in xs)

# 1. OPD thường: log-tỉ số, không biết câu đúng hay sai
opd = [log(b / a) for a, b in zip(p, q)]
print("OPD thường       :", show(opd), "| tổng", f"{sum(opd):+.2f}")

# 2. OPDVR: phán quyết định dấu, teacher định độ lớn
def opdvr(R): return [R * max(0.0, R * l) + 0.0 for l in opd]
for R, name in ((1, "đúng"), (-1, "sai ")):
    print(f"OPDVR, câu {name}  :", show(opdvr(R)), "| tổng", f"{sum(opdvr(R)):+.2f}")
assert all(abs(a + b - c) < 1e-12 for a, b, c in zip(opdvr(1), opdvr(-1), opd))

# 3. RA: hiệu xác suất trừ giá trị trung bình tại tiền tố, rồi trừ trung bình trong câu
def local(x, y, reward):        # hai lựa chọn: phần thưởng của token đã viết trừ kỳ vọng theo student
    mine, other = reward(x, y), reward(1 - x, 1 - y)
    return mine - (x * mine + (1 - x) * other)
gap = [local(a, b, lambda x, y: y - x) for a, b in zip(p, q)]
assert all(abs(g - 2 * (1 - a) * (b - a)) < 1e-12 for g, a, b in zip(gap, p, q))
mean = sum(gap) / 4
delta = [g - mean for g in gap]
print("RA, A^d tại chỗ  :", show(gap), "| trung bình", f"{mean:.4f}")
print("RA, đã trừ t.bình:", show(delta), "| tổng", f"{abs(sum(delta)):.2f}")
def ra(R, lam): return [R + lam * d for d in delta]
for lam in (2, 10):
    for R, name in ((1, "đúng"), (-1, "sai ")):
        print(f"RA λ={lam:<2}, câu {name}:", show(ra(R, lam)), "| tổng", f"{sum(ra(R, lam)):+.2f}")
print(f"Pythagoras, λ=2: {sum(a * a for a in ra(1, 2)) / 4:.3f} = 1 + {sum((2 * d) ** 2 for d in delta) / 4:.3f}")
print(f"token 2 trong câu đúng đổi dấu khi λ vượt {-1 / delta[1]:.2f}")

# 4. Vẫn hai phép trừ ấy nhưng thay hiệu xác suất bằng log-tỉ số
raw = [local(a, b, lambda x, y: log(y / x)) for a, b in zip(p, q)]
print("log, trừ một lần :", show(raw)); print("log, trừ hai lần :", show([r - sum(raw) / 4 for r in raw]))

# 5. Vì sao không cộng dồn: kỳ vọng của log-tỉ số là số âm
s, t = (0.5, 0.5), (0.8, 0.2)
step = sum(a * log(b / a) for a, b in zip(s, t))
print(f"kỳ vọng một bước {step:+.3f}; dừng ngay 0, viết thêm 10 bước {10 * step:+.2f}")

# 6. Teacher và phần thưởng kéo ngược nhau: teacher thích A, chỉ B được 1 điểm (số của mục 7.10)
teacher = sum(s[i] * log(t[i] / s[i]) * (0.5 if i == 0 else -0.5) for i in (0, 1))
reward = s[1] * 1 * (-0.5)
gate = sum(s[i] * R * max(0.0, R * log(t[i] / s[i])) * (0.5 if i == 0 else -0.5) for i, R in ((0, -1), (1, 1)))
print(f"lực lên logit của A: OPD {teacher:+.3f}, phần thưởng {reward:+.2f}, OPDVR {abs(gate):.3f}")
for lam in (1, 2, 10):
    force = lam * s[0] * local(s[0], t[0], lambda x, y: y - x) + reward
    goal = max(((1 - a / 1000) - lam * (a / 1000 - t[0]) ** 2, a / 1000) for a in range(1001))[1]
    print(f"  phần thưởng cộng hiệu xác suất, λ={lam:<2}: lực {force:+.2f}, điểm dừng cho A {goal:.2f}")

# 7. SD-OPD: độ lớn lấy từ student so với bản gốc, teacher chỉ giữ hoặc bỏ
for name, r, d in (("kiểu cách", 1.2, -0.4), ("phép toán", 0.3, 0.8), ("câu rào đón", -0.9, -0.2)):
    print(f"SD-OPD {name:11}: teacher so student {r:+.1f}, student so bản gốc {d:+.1f} -> {d if r * d > 0 else 0:+.1f}")

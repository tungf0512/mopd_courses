"""OV6: trộn teacher ở từng token bằng ExpertAlign, và chọn checkpoint cũ theo phần student còn thiếu. Số đồ chơi tự đặt."""
from math import comb, log2, sqrt

# 1) Ba token student thích nhất tại một vị trí. Xác suất còn lại nằm ở các token khác.
BASE = (1 / 2, 1 / 4, 1 / 8)
STUDENT = (1 / 8, 1 / 2, 1 / 8)
TEACHERS = {"toán": (1 / 8, 1 / 2, 1 / 4), "code": (1 / 16, 1 / 4, 1 / 2), "chỉ dẫn": (1 / 4, 1 / 4, 1 / 8)}


def shift(p, q):
    return [log2(a / b) for a, b in zip(p, q)]


def dot(a, b):
    return sum(x * y for x, y in zip(a, b))


def align(teacher, student, base):
    e, d = shift(teacher, base), shift(teacher, student)
    size = sqrt(dot(e, e) * dot(d, d))
    return e, d, dot(e, d) / size if size else 0.0


def weights(student):
    c = {n: max(0.0, align(t, student, BASE)[2]) for n, t in TEACHERS.items()}
    total = sum(c.values())
    return {n: x / total if total else 0.0 for n, x in c.items()}


print("1) ExpertAlign tại một vị trí (log cơ số 2)")
w = weights(STUDENT)
for name, t in TEACHERS.items():
    e, d, c = align(t, STUDENT, BASE)
    print(f"  {name:8s} e={[round(x) for x in e]} d={[round(x) for x in d]} cos={c:+.3f} trọng số {w[name]:.3f}")
adv = {n: shift(t, STUDENT)[2] for n, t in TEACHERS.items()}
print(f"  student viết token thứ ba: advantage {({n: round(a) for n, a in adv.items()})}, trộn {sum(w[n] * adv[n] for n in w):.2f}, chia đều {sum(adv.values()) / 3:.2f}")
print("  lúc student còn y hệt mô hình gốc, trọng số là", {n: round(x, 3) for n, x in weights(BASE).items()})

# 2) Bốn checkpoint của một lần chạy, mười hai bài.
SOLVED = {"C1": {1, 2, 3, 9, 10, 11}, "C2": {1, 2, 3, 4, 5, 8, 9}, "C3": {1, 2, 3, 4, 5, 6, 7, 8}, "C4": {1, 2, 4, 5, 6, 7, 12}}
best = max(SOLVED, key=lambda n: len(SOLVED[n]))
union = set().union(*SOLVED.values())
print("2) Số bài giải được:", {n: len(s) for n, s in SOLVED.items()}, f"| hợp {len(union)}, hơn {best} {len(union) / len(SOLVED[best]) - 1:.0%}")
print("  bài có ít nhất hai checkpoint giải được:", sum(sum(x in s for s in SOLVED.values()) >= 2 for x in union))

# 3) Chọn thầy theo phần bù có trọng số (HCN). Giả sử sau vòng một student học được bài 9 và 10, chưa học được bài 11.
ETA, CAP = .5, 3
student, weight = set(SOLVED[best]), {x: 1.0 for x in union}


def choose():
    gain = {n: sum(weight[x] for x in s - student) for n, s in SOLVED.items()}
    return gain, max(gain, key=lambda n: gain[n])  # hoà thì lấy checkpoint đứng trước


gain, first = choose()
print("3) Vòng 1: phần bù", gain, "-> chọn", first)
student |= {9, 10}
for x in union:
    weight[x] = 0.0 if x in student else 1.0 if x in SOLVED[first] else min(weight[x] + ETA, CAP)
gain, second = choose()
print("  Vòng 2: trọng số", {x: weight[x] for x in sorted(union - student)}, "phần bù", gain, "-> chọn", second)


# 4) Hợp cũng chứa may rủi: bài mà mỗi checkpoint chỉ trúng 2%.
def at_least(k, n, p):
    return 1 - sum(comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k))


print("4) Bài chỉ trúng 2% mỗi lần, 100 checkpoint:", f"ít nhất một lần {at_least(1, 100, .02):.0%}, ít nhất ba lần {at_least(3, 100, .02):.0%}")

# 5) Hai cách nói "giữ được bao nhiêu". Ba số là GSM8K trong Hình 2 của arXiv 2611.05609: mô hình gốc, OPD, teacher.
base, opd, teacher = 83.40, 93.78, 95.30
print(f"5) Tỉ số điểm {opd / teacher:.1%}, phần tiến bộ lấy lại {(opd - base) / (teacher - base):.1%}")

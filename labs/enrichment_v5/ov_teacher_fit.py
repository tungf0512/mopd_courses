"""OV5: đo teacher có hợp với tiền tố của student không, và tách "tự giải" khỏi "nối bài". Số đồ chơi tự đặt."""
from math import log

TOKENS = "ABCDEF"
K = 3
# Mỗi vị trí: (phân phối student, phân phối teacher) trên sáu token, đo tại cùng một tiền tố của student.
STEPS = [
    ((.50, .30, .10, .05, .03, .02), (.80, .12, .05, .01, .01, .01)),
    ((.40, .30, .15, .10, .03, .02), (.30, .05, .25, .35, .03, .02)),
    ((.90, .05, .03, .01, .006, .004), (.90, .004, .006, .01, .03, .05)),
]


def top(p, k=K):
    return set(sorted(range(len(p)), key=lambda i: -p[i])[:k])


def entropy(p):
    return -sum(x * log(x) for x in p if x > 0)


def kl(p, q):
    return sum(a * log(a / b) for a, b in zip(p, q) if a > 0)


def fit(p, q, k=K):
    both = top(p, k) & top(q, k)
    return len(both) / k, sum(p[i] for i in both), sum(q[i] for i in both), abs(entropy(p) - entropy(q)), both


def report(steps, name):
    rows = [fit(p, q) for p, q in steps]
    print(name)
    for t, (row, (p, q)) in enumerate(zip(rows, steps), 1):
        print(f"  vị trí {t}: chung {len(row[4])}/{K} ({''.join(TOKENS[i] for i in sorted(row[4]))}), xác suất chung "
              f"student {row[1]:.2f} teacher {row[2]:.2f}, H student {entropy(p):.3f} teacher {entropy(q):.3f}, "
              f"khoảng cách {row[3]:.3f}, KL {kl(p, q):.3f}")
    mean = [sum(r[j] for r in rows) / len(rows) for j in range(4)]
    print(f"  trung bình: độ trùng {mean[0]:.3f}, xác suất chung {mean[1]:.3f} và {mean[2]:.3f}, khoảng cách entropy {mean[3]:.3f}")


report(STEPS, "1) Đo tại ba vị trí")
report([(p, p) for p, _ in STEPS], "2) Teacher là bản sao của student: khớp tuyệt đối, KL bằng 0, không dạy được gì")
flip = ((.9, .1), (.1, .9))
print(f"3) Hai phân phối ngược nhau: khoảng cách entropy {abs(entropy(flip[0]) - entropy(flip[1])):.3f}, KL {kl(*flip):.3f}")


def carry(e, clean, rescue):
    """Teacher viết tiếp: tiền tố sai với xác suất e, khi ấy chỉ cứu được với xác suất rescue."""
    return (1 - e) * clean + e * rescue


X, Y = (.90, .20), (.80, .60)
print("4) Tự giải và nối bài (tiền tố sạch thì coi như tự giải)")
for e in (0, .1, .2, .4, .6):
    print(f"  student sai {e:.0%}: thầy X {carry(e, *X):.2f}, thầy Y {carry(e, *Y):.2f}")
print(f"  hai thầy ngang nhau khi student sai {(X[0] - Y[0]) / ((X[0] - X[1]) - (Y[0] - Y[1])):.0%}")

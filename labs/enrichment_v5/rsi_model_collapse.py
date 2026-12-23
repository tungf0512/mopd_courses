"""Học lại từ dữ liệu của chính mình: thay thế hay tích lũy?"""
from math import pi
from random import Random

n = 20  # số mẫu mỗi thế hệ
print("ước lượng MLE: mỗi thế hệ phương sai còn (n-1)/n; sau 20 thế hệ còn %.3f" % ((n - 1) / n) ** 20)


def chain(accumulate, seed, gens=20):
    rnd = Random(seed)
    data = [rnd.gauss(0, 1) for _ in range(n)]
    pool = list(data)
    for _ in range(gens):
        src = pool if accumulate else data
        mu = sum(src) / len(src)
        sd = (sum((x - mu) ** 2 for x in src) / len(src)) ** 0.5
        data = [rnd.gauss(mu, sd) for _ in range(n)]
        pool += data
    src = pool if accumulate else data
    mu = sum(src) / len(src)
    return mu * mu, sum((x - mu) ** 2 for x in src) / len(src)


stat = {}
for acc in (False, True):
    runs = [chain(acc, s) for s in range(3000)]
    stat[acc] = [sum(r[i] for r in runs) / len(runs) for i in (0, 1)]
    print("tích lũy" if acc else "thay thế", "· bình phương lệch tâm %.3f · phương sai %.3f" % tuple(stat[acc]))

p, m = 0.01, 100
print("kiểu câu hiếm 1%%, 100 mẫu: mất ngay trong một thế hệ %.3f" % (1 - p) ** m)
total = lambda k: sum(1 / i**2 for i in range(1, k + 1))
print("mô hình tuyến tính, sai số theo thế hệ 1, 5, 20: thay thế", (1, 5, 20), "· tích lũy", [round(total(k), 3) for k in (1, 5, 20)], "· trần %.3f" % (pi**2 / 6))

assert round((19 / 20) ** 20, 3) == 0.358 and round(0.99**100, 3) == 0.366
assert stat[False][0] > 4 * stat[True][0] and stat[False][1] < 0.45 < 0.8 < stat[True][1]
assert round(total(20), 3) == 1.596 < pi**2 / 6

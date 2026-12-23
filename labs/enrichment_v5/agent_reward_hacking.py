"""Gian lận lan ra nhanh thế nào, và cần phát hiện bao nhiêu để nó hết lời?"""
from math import exp, log

honest, hack = 0.30, 0.95  # điểm trung bình của hai cách làm


def spread(gap, start=0.01, lr=1.0, steps=14):
    """Replicator: log-odds tăng đúng bằng lr nhân chênh lệch điểm."""
    out = [start]
    for _ in range(steps):
        z = log(out[-1] / (1 - out[-1])) + lr * gap
        out.append(1 / (1 + exp(-z)))
    return out


path = spread(hack - honest)
print("tỉ lệ gian lận:", [round(x, 3) for x in path])
print("bước để tới 50%%: %.1f" % (log(99) / (hack - honest)))

penalty = 1.0
need = (hack - honest) / (hack + penalty)
print("cần phát hiện ít nhất %.3f để gian lận hết lời (phạt %.0f)" % (need, penalty))
for d in (0.1, 0.3, 0.5):
    score = hack * (1 - d) - penalty * d
    print(f"phát hiện {d}: điểm gian lận {score:+.3f}, sau 14 bước {spread(score - honest)[-1]:.4f}")

rate, tpr, fpr = 0.02, 0.9, 0.05
precision = rate * tpr / (rate * tpr + (1 - rate) * fpr)
print("báo động đúng %.1f%%" % (100 * precision))

assert round(log(99) / 0.65, 2) == 7.07 and path[7] < 0.5 < path[8]
assert round(need, 3) == 0.333 and round(precision, 3) == 0.269

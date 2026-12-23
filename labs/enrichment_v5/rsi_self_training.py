"""Lặp 'sinh → lọc → học lại' chính là nhân xác suất với tỉ lệ lọt qua bộ lọc."""
from math import log


def rounds(prob, passed, n):
    path = [prob]
    for _ in range(n):
        w = [p * r for p, r in zip(path[-1], passed)]
        path.append([x / sum(w) for x in w])
    return path


names = ["đúng", "sai ngẫu nhiên", "sai nhưng lọt mãi"]
clean = rounds([0.30, 0.70, 0.0], [0.95, 0.10, 1.0], 4)
print("bộ lọc nhầm ngẫu nhiên: tỉ lệ đúng", [round(p[0], 3) for p in clean])

# 2% câu khai thác được một lỗ hổng cố định: bộ lọc luôn cho qua.
hole = rounds([0.30, 0.68, 0.02], [0.95, 0.10, 1.0], 80)
for k in (0, 1, 3, 10, 40, 53, 80):
    print(f"vòng {k:2}: " + " · ".join(f"{n} {p:.3f}" for n, p in zip(names, hole[k])))
cross = log(0.30 / 0.02) / log(1 / 0.95)
print("câu khai thác vượt câu đúng ở vòng %.1f" % cross)

# STaR: thêm lời giải có gợi ý đáp án cho những đề luôn sai.
base = [0.9, 0.3, 0.0]
print("đề có dữ liệu để học, không gợi ý:", sum(p > 0 for p in base), "trên 3; có gợi ý: 3 trên 3")

assert [round(p[0], 3) for p in clean][:3] == [0.3, 0.803, 0.975]
assert round(cross, 1) == 52.8 and hole[53][2] > hole[53][0] > hole[53][1]
assert hole[3][0] > 0.9  # nhìn ba vòng đầu thì mọi thứ rất đẹp

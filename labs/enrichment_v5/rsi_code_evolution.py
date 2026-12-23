"""Tiến hóa mã nguồn: tham lam, kho lưu trữ, và ảo giác 'người thắng'."""
from random import Random

# điểm của từng phiên bản và các phiên bản con mà nó sinh ra
score = {"gốc": 20, "A": 32, "A1": 33, "A2": 31, "B": 26, "B1": 38, "B2": 30, "B1a": 50}
child = {"gốc": ["A", "B"], "A": ["A1", "A2"], "B": ["B1", "B2"], "B1": ["B1a"]}


def greedy():
    node, path = "gốc", ["gốc"]
    while child.get(node):
        node = max(child[node], key=score.get)
        path.append(node)
    return path


def clade(node):
    """Trung bình điểm của cả nhánh con cháu: thước đo khả năng sinh ra bản tốt."""
    rows, todo = [], list(child.get(node, []))
    while todo:
        x = todo.pop()
        rows.append(score[x])
        todo += child.get(x, [])
    return sum(rows) / len(rows) if rows else score[node]


print("tham lam:", " → ".join(greedy()), "· điểm", score[greedy()[-1]])
print("tốt nhất trong kho:", max(score, key=score.get), max(score.values()))
print("điểm bản thân A, B:", score["A"], score["B"], "· điểm con cháu: %.1f, %.1f" % (clade("A"), clade("B")))

# 20 bản sửa KHÔNG tốt hơn gốc (đều 50%), mỗi bản thử trên 60 bài, lấy bản cao nhất.
rnd = Random(0)
trials = 2000
top = sum(max(sum(rnd.random() < 0.5 for _ in range(60)) / 60 for _ in range(20)) for _ in range(trials)) / trials
print("điểm bản thắng %.3f, điểm thật 0,500: tiến bộ ảo %.1f điểm" % (top, 100 * (top - 0.5)))

assert greedy() == ["gốc", "A", "A1"] and clade("B") > clade("A") and score["A"] > score["B"]
assert 0.60 < top < 0.635

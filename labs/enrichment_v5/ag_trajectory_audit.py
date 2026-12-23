"""Đọc nhật ký agent có hệ thống: chỉ số chọn quỹ đạo, quy tắc tìm vòng lặp, rồi mới tới mắt người."""
from collections import Counter
import random

def audit(steps):
    """steps: (giai đoạn, lệnh, kết quả). Đếm lệnh không đem lại kết quả mới."""
    seen, wasted, streak, longest = set(), 0, 0, 0
    for _, call, result in steps:
        fresh = result not in seen
        seen.add(result)
        streak = 0 if fresh else streak + 1
        wasted += not fresh; longest = max(longest, streak)
    stages = Counter(s for s, _, _ in steps)
    return dict(steps=len(steps), wasted=round(wasted / len(steps), 2), longest=longest, stages=dict(stages))

loop = [("tìm", 'grep "parse_config" src/', "12 file"), ("tìm", 'grep -n "parse_config" src/', "12 file"),
        ("tìm", 'grep "parse_config" .', "12 file"), ("tìm", "đọc parser.py", "mã nguồn parser"),
        ("sửa", "sửa parser.py", "đã ghi"), ("kiểm", "chạy test", "đạt")]
direct = [("tìm", 'grep "parse_config" src/', "12 file"), ("tìm", "đọc parser.py", "mã nguồn parser"),
          ("sửa", "sửa parser.py", "đã ghi"), ("kiểm", "chạy test", "đạt")]
for name, t in (("vòng vo", loop), ("đi thẳng", direct)):
    print(f"{name:9} phần thưởng 1 | {audit(t)}")

# 1000 quỹ đạo giả lập: 2% bị vòng lặp công cụ, 1% có lỗi hạ tầng
rng, runs = random.Random(7), []
for i in range(1000):
    kind = rng.choices(("bình thường", "lặp", "hạ tầng"), (97, 2, 1))[0]
    length = int(rng.lognormvariate(3.0, 0.45) * (3 if kind == "lặp" else 1))
    solved = rng.random() < {"bình thường": 0.55, "lặp": 0.35, "hạ tầng": 0.0}[kind]
    runs.append((kind, length, solved, kind == "hạ tầng"))
def chance(rate, n): return 1 - (1 - rate) ** n
print("đọc ngẫu nhiên 30 quỹ đạo: xác suất gặp ít nhất một vòng lặp %.2f, một lỗi hạ tầng %.2f" % (chance(0.02, 30), chance(0.01, 30)))
ranked = sorted(runs, key=lambda r: (-r[3], -r[1]))[:30]
print("đọc 30 quỹ đạo đứng đầu theo cờ lỗi rồi độ dài:", dict(Counter(r[0] for r in ranked)), "| cả tập có", dict(Counter(r[0] for r in runs)))

# Thưởng trung bình che mất chi phí
solved = [r for r in runs if r[2]]
short = sum(r[1] for r in solved if r[0] == "bình thường") / sum(r[0] == "bình thường" for r in solved)
long_ = sum(r[1] for r in solved if r[0] == "lặp") / max(1, sum(r[0] == "lặp" for r in solved))
print(f"trong các quỹ đạo thành công: bình thường {short:.0f} bước, lặp {long_:.0f} bước, cùng phần thưởng 1")

# Đo một can thiệp: 0 lần thấy lỗi trong n mẫu vẫn cho phép tỉ lệ lỗi tới ~3/n
for n in (30, 100, 300):
    print(f"không thấy lỗi trong {n} mẫu: tỉ lệ thật vẫn có thể tới {1 - 0.05 ** (1 / n):.1%} (mức tin cậy 95%)")

assert audit(loop)["wasted"] > 0.3 and audit(direct)["wasted"] == 0 and audit(loop)["longest"] == 2
assert sum(r[0] != "bình thường" for r in ranked) > 15 and long_ > 2 * short

"""Rollout đuôi dài: chờ cả nhóm, chạy cuốn chiếu, và lỗi khi bỏ mẫu chậm."""
from heapq import heapify, heapreplace

times = [2, 3, 3, 4, 4, 5, 7, 28]  # phút
busy = sum(times) / (len(times) * max(times))
print("đồng bộ: chờ %d phút, máy bận %.0f%%" % (max(times), 100 * busy))


def rolling(jobs, workers=8):
    """Máy nào rảnh nhận việc tiếp theo."""
    free = [0] * workers
    heapify(free)
    ends = []
    for job in jobs:
        start = free[0]
        heapreplace(free, start + job)
        ends.append((start, start + job))
    return ends


jobs = times * 6
ends = sorted(rolling(jobs), key=lambda x: x[1])
sync = 6 * max(times)
print("48 việc: đồng bộ %d phút, cuốn chiếu %d phút" % (sync, ends[-1][1]))

# Cập nhật trọng số sau mỗi 8 quỹ đạo xong; độ cũ = số phiên bản trôi qua lúc đang chạy.
updates = [ends[i][1] for i in range(7, 48, 8)]
lag = [sum(a <= u < b for u in updates) for a, b in ends]
print("độ cũ lớn nhất", max(lag), "phiên bản, trung bình %.2f" % (sum(lag) / len(lag)))

# Bỏ quỹ đạo quá 10 phút: việc dài cũng là việc khó.
kinds = [(0.75, 0.80, 4), (0.25, 0.30, 28)]  # (tỉ trọng, tỉ lệ đúng, phút)
true = sum(w * p for w, p, _ in kinds)
kept = [(w, p) for w, p, t in kinds if t <= 10]
seen = sum(w * p for w, p in kept) / sum(w for w, _ in kept)
print("tỉ lệ đúng thật %.3f, sau khi bỏ mẫu chậm %.3f" % (true, seen))

assert round(busy, 2) == 0.25 and ends[-1][1] < sync / 2
assert round(true, 3) == 0.675 and round(seen, 3) == 0.8

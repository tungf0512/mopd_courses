"""Tách sinh rollout khỏi huấn luyện: giữ một phiên bản hay trộn, và dồn máy khi còn đuôi dài."""
import heapq, random

REPLICAS, SLOTS, PUBLISH = 4, 8, 40.0            # bốn máy sinh, tám chỗ mỗi máy, trọng số mới mỗi 40 giây
def lengths(n, seed=0):
    r = random.Random(seed); return [min(120.0, r.lognormvariate(2.3, 0.9)) for _ in range(n)]

def barrier(horizon=2000.0):
    """Đồng bộ: mọi chỗ chờ câu dài nhất rồi mới nhận trọng số và chạy lô tiếp."""
    L, t, busy, i = lengths(40000), 0.0, 0.0, 0
    while t < horizon:
        wave = L[i:i + REPLICAS * SLOTS]; i += len(wave); t += max(wave); busy += sum(wave)
    return i / t, busy / (t * REPLICAS * SLOTS), 0.0

def consistent(repack, horizon=2000.0):
    """Mỗi quỹ đạo một phiên bản: máy phải cạn mới nạp trọng số mới. repack dồn phần đuôi lại."""
    L, k = lengths(40000), 0
    machines, done, busy, lag = [[] for _ in range(REPLICAS)], 0, 0.0, 0.0
    version, t, dt = [0] * REPLICAS, 0.0, 0.25
    while t < horizon:
        now = int(t // PUBLISH)
        for m in range(REPLICAS):
            if not machines[m]: version[m] = now
            if version[m] == now:                  # còn mới thì nhận việc mới, cũ thì chỉ chạy nốt
                while len(machines[m]) < SLOTS: machines[m].append(L[k]); k += 1
        if repack:                                 # gộp hai máy cũ cùng phiên bản nếu vừa một máy
            for a in range(REPLICAS):
                for b in range(a):
                    if machines[a] and machines[b] and version[a] == version[b] != now and len(machines[a]) + len(machines[b]) <= SLOTS:
                        machines[b] += machines[a]; machines[a] = []
        for m in range(REPLICAS):
            busy += len(machines[m]) * dt
            left = [x - dt for x in machines[m]]
            finished = sum(x <= 0 for x in left); done += finished; lag += finished * (now - version[m])
            machines[m] = [x for x in left if x > 0]
        t += dt
    return done / horizon, busy / (horizon * REPLICAS * SLOTS), lag / done

def mixed(horizon=2000.0, prefill=0.4):
    """Trộn phiên bản: có trọng số mới thì ngắt, nạp lại và viết tiếp. Mỗi lần ngắt tốn một lượt đọc lại."""
    L, heap, done, versions = lengths(40000), [], 0, 0
    for i in range(REPLICAS * SLOTS): heapq.heappush(heap, (0.0, i))
    k = 0
    while heap:
        start, slot = heapq.heappop(heap)
        if start >= horizon: continue
        t, work, seen = start, L[k], 1; k += 1
        while True:
            edge = (int(t // PUBLISH) + 1) * PUBLISH
            if t + work <= edge: t += work; break
            work -= edge - t; t = edge + prefill; seen += 1
        done += t <= horizon; versions += seen
        heapq.heappush(heap, (t, slot))
    return done / horizon, None, versions / k

rows = {"đồng bộ có rào": barrier(), "một phiên bản, không dồn": consistent(False), "một phiên bản, có dồn": consistent(True)}
print("cách chạy                    quỹ đạo/giây   chỗ đang bận   tuổi trung bình (phiên bản)")
for name, (rate, use, lag) in rows.items(): print(f"{name:28} {rate:10.2f} {use:14.0%} {lag:16.2f}")
rate, _, seen = mixed()
print(f"{'trộn phiên bản':28} {rate:10.2f}   mỗi quỹ đạo chạm trung bình {seen:.2f} phiên bản trọng số")

# Đẩy trọng số trực tiếp hay để ở trạm trung chuyển
copy, replicas = 8.0, 16
print(f"đẩy tuần tự tới {replicas} máy chặn trainer {copy * replicas:.0f} giây; ghi vào trạm rồi đi tiếp chỉ chặn {copy:.0f} giây")
print("báo cáo Laminar: 46,6% -> 52,2% trên SWE-bench Verified, vượt đỉnh baseline 51,4% với ít hơn 33% mẫu và 64% giờ GPU")

assert rows["đồng bộ có rào"][1] < 0.5 < rows["một phiên bản, có dồn"][1]
assert rows["một phiên bản, có dồn"][0] >= rows["một phiên bản, không dồn"][0] and rate > rows["đồng bộ có rào"][0] and seen > 1

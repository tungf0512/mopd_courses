"""Dueling, prioritized replay và n-step: mỗi mảnh sửa một chỗ khác nhau."""

# Dueling: cùng Q, vô số cách tách V và A nếu không ràng buộc.
V, A = 10.0, [1.0, -1.0, 0.0]
naive = [V + a for a in A]
shift = [(V - 5) + (a + 5) for a in A]
centred = lambda v, adv: [v + a - sum(adv) / len(adv) for a in adv]
print("Q:", naive, "· dời 5 đơn vị vẫn ra", shift)
print("có trừ trung bình:", centred(10, [4, 2, 3]))

# Một mẫu chỉ thấy hành động 0. Dueling kéo theo cả hai hành động còn lại qua V.
lr, target = 0.1, 14.0
v, adv = 10.0, [0.0, 0.0, 0.0]
delta = target - centred(v, adv)[0]
v += lr * delta
adv = [a + lr * delta * ((i == 0) - 1 / 3) for i, a in enumerate(adv)]
print("sau một cập nhật:", [round(x, 3) for x in centred(v, adv)])

# Prioritized replay: chọn theo |TD error|, rồi trả lại độ lệch bằng trọng số.
td, alpha, beta = [4.0, 1.0, 1.0, 0.0], 0.6, 1.0
raw = [(abs(d) + 0.01) ** alpha for d in td]
P = [r / sum(raw) for r in raw]
w = [(len(P) * p) ** -beta for p in P]
print("xác suất chọn:", [round(p, 3) for p in P], "· trọng số / lớn nhất:", [round(x / max(w), 3) for x in w])
print("trung bình có trọng số vẫn đúng:", round(sum(p * x * d for p, x, d in zip(P, w, td)), 6), "=", sum(td) / 4)

# n-step: tin tức về phần thưởng đi xa bao nhiêu sau mỗi lượt quét?
def sweeps(length, n):
    value, count = [0.0] * length + [1.0], 0
    while value[0] == 0:
        value = [value[min(length, i + n)] for i in range(length)] + [1.0]
        count += 1
    return count
print("hành lang 12 ô, số lượt quét để ô đầu biết tin:", {n: sweeps(12, n) for n in (1, 3, 6)})

assert naive == shift and [round(x, 3) for x in centred(v, adv)] == [10.667, 10.267, 10.267]
assert abs(sum(p * x * d for p, x, d in zip(P, w, td)) - 1.5) < 1e-9
assert [sweeps(12, n) for n in (1, 3, 6)] == [12, 4, 2]

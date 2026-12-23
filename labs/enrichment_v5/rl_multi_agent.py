"""Oẳn tù tì: đuổi theo đối thủ mới nhất thì chạy vòng, đuổi theo lịch sử thì hội tụ."""

NAMES = ["búa", "bao", "kéo"]
PAY = [[0, -1, 1], [1, 0, -1], [-1, 1, 0]]  # PAY[mình][đối thủ]


def respond(mix):
    return max(range(3), key=lambda a: sum(PAY[a][b] * mix[b] for b in range(3)))


pure, move = [], 0
for _ in range(7):
    pure.append(NAMES[move])
    move = respond([float(b == move) for b in range(3)])
print("luôn thắng bản mới nhất:", " → ".join(pure))


def fictitious(rounds):
    count = [1, 0, 0]
    for _ in range(rounds):
        count[respond([c / sum(count) for c in count])] += 1
    mix = [c / sum(count) for c in count]
    gap = max(sum(PAY[a][b] * mix[b] for b in range(3)) for a in range(3))
    return mix, gap


for n in (10, 100, 10_000):
    mix, gap = fictitious(n)
    print(f"sau {n:5} lượt: {[round(x, 3) for x in mix]} · bị khai thác tối đa {gap:.3f}")

# Tiến bộ ảo: bản nào cũng thắng 100% bản trước nó, nhưng không ai giỏi hơn khi gặp cả nhóm.
wins = [[(PAY[a][b] + 1) / 2 for b in range(3)] for a in range(3)]
print("thắng bản liền trước:", [wins[(k + 1) % 3][k] for k in range(3)], "· trung bình trước cả nhóm:", [sum(r) / 3 for r in wins])

# Bài toán tù nhân: tốt cho từng người, tệ cho cả hai.
D = {("im", "im"): (3, 3), ("im", "khai"): (0, 5), ("khai", "im"): (5, 0), ("khai", "khai"): (1, 1)}
best = {b: max(("im", "khai"), key=lambda a: D[a, b][0]) for b in ("im", "khai")}
print("đáp lại tốt nhất:", best, "· tổng khi cân bằng", sum(D["khai", "khai"]), "so với", sum(D["im", "im"]))

assert pure[:4] == ["búa", "bao", "kéo", "búa"]
assert fictitious(10_000)[1] < 0.02 < fictitious(10)[1]
assert set(best.values()) == {"khai"}

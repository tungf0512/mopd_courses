"""Học cả phân phối của return: phép chiếu C51 và hồi quy phân vị."""


def project(atoms, prob, reward, gamma):
    """Dời và co các điểm rồi chia khối lượng về hai điểm lưới gần nhất."""
    lo, hi, gap = atoms[0], atoms[-1], atoms[1] - atoms[0]
    out = [0.0] * len(atoms)
    for z, p in zip(atoms, prob):
        b = (min(hi, max(lo, reward + gamma * z)) - lo) / gap
        k = min(int(b), len(atoms) - 2)
        out[k] += p * (k + 1 - b)
        out[k + 1] += p * (b - k)
    return out


atoms, prob = [0, 1, 2, 3, 4], [0.5, 0, 0, 0, 0.5]
new = project(atoms, prob, 0.5, 0.5)
mean = lambda q: sum(z * p for z, p in zip(atoms, q))
print("trước:", prob, "trung bình", mean(prob))
print("sau r=0,5, gamma=0,5:", new, "trung bình", mean(new), "= 0,5 + 0,5 x", mean(prob))


def quantiles(sample, taus, lr=0.02, steps=60_000):
    """SGD với loss phân vị: lên tau, xuống 1 - tau."""
    q = [0.0] * len(taus)
    for t in range(steps):
        x = sample[(t * 7919) % len(sample)]
        q = [a + lr * (tau if x > a else tau - 1) for a, tau in zip(q, taus)]
    return q


safe, risky = [5.0] * 10, [0.0] * 5 + [10.0] * 5
for name, data in (("chắc chắn", safe), ("may rủi", risky)):
    q = quantiles(data, [0.1, 0.9])
    cvar = sum(sorted(data)[:2]) / 2
    print(f"{name}: trung bình {sum(data) / 10}, phân vị 10% và 90%: {q[0]:.1f} {q[1]:.1f}, trung bình 20% tệ nhất {cvar}")

# Trung bình không phân biệt được hai lựa chọn, phân phối thì có.
assert new == [0.25, 0.25, 0.25, 0.25, 0] and mean(new) == 1.5
assert sum(safe) == sum(risky)

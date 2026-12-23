"""Từ pass@1 tới likelihood: cùng một chuỗi, cắt ở số hạng khác nhau."""
from math import comb, log


def J(p, T):
    return -sum((1 - p) ** k / k for k in range(1, T + 1))


def slope(p, T):
    """Đạo hàm của J: tổng (1-p)^(k-1) = (1 - (1-p)^T) / p."""
    return (1 - (1 - p) ** T) / p


for p in (0.05, 0.5, 0.95):
    print(f"p={p}: log p = {log(p):.3f} · J_1 {J(p, 1):.3f} · J_8 {J(p, 8):.3f} · J_200 {J(p, 200):.3f}")
print("độ dốc tại p=0,05 / độ dốc tại p=0,95")
for T in (1, 4, 8, 64):
    print(f"  T={T:2}: {slope(0.05, T):.2f} / {slope(0.95, T):.2f} = {slope(0.05, T) / slope(0.95, T):.1f} lần")


def estimator(p, N):
    """Kỳ vọng của 1[K>0]·(1/K)·tổng điểm số các câu đúng, tính chính xác.

    Với câu đúng, d log p / dp = 1/p, nên trung bình trên các câu đúng luôn là 1/p.
    """
    return sum(comb(N, k) * p**k * (1 - p) ** (N - k) * (1 / p) for k in range(1, N + 1))


print("ước lượng N=8 tại p=0,05: %.4f, độ dốc J_8: %.4f" % (estimator(0.05, 8), slope(0.05, 8)))
passk = lambda p, k: 1 - (1 - p) ** k
for a, b in (((0.90, 0.02), "chính sách nhọn"), ((0.75, 0.15), "chính sách rộng")):
    print(b, "· pass@1 %.3f · pass@16 %.3f" % (sum(a) / 2, sum(passk(p, 16) for p in a) / 2))

assert abs(J(0.5, 200) - log(0.5)) < 1e-9 and abs(estimator(0.05, 8) - slope(0.05, 8)) < 1e-9
assert round(slope(0.05, 8), 2) == 6.73 and round(slope(0.05, 1), 6) == 1

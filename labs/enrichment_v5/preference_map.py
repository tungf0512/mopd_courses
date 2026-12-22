"""Lực đẩy và điểm cân bằng của DPO/IPO trên độ chênh h."""
from math import exp, log


def sigmoid(x):
    return 1 / (1 + exp(-x))


def dpo_slope(h, beta=1.0):
    return -beta * sigmoid(-beta * h)


def ipo_slope(h, tau=1.0):
    return 2 * (h - 1 / (2 * tau))


for h in (0, 0.5, 3):
    print(f"h={h}: dDPO/dh={dpo_slope(h):+.3f}  dIPO/dh={ipo_slope(h):+.3f}  (âm = đẩy h tăng)")


def equilibrium(slope, agree):
    """Tìm h có đạo hàm trung bình bằng 0 khi nhãn đảo chiều với xác suất 1-agree."""
    lo, hi = -20.0, 20.0
    for _ in range(100):
        mid = (lo + hi) / 2
        g = agree * slope(mid) - (1 - agree) * slope(-mid)
        lo, hi = (mid, hi) if g < 0 else (lo, mid)
    return (lo + hi) / 2


print("cân bằng 80% đồng thuận: DPO", round(equilibrium(dpo_slope, 0.8), 3), "IPO", round(equilibrium(ipo_slope, 0.8), 3))
odds = lambda p: p / (1 - p)
orpo = -log(sigmoid(log(odds(0.5)) - log(odds(0.2))))
print("hạng tử so sánh ORPO", round(orpo, 3))
print("log-prob câu thắng -10 → -12: khó sinh hơn", round(exp(2), 1), "lần")

assert round(-dpo_slope(3), 3) == 0.047 and ipo_slope(3) == 5
assert abs(equilibrium(dpo_slope, 0.8) - log(4)) < 1e-9
assert abs(equilibrium(ipo_slope, 0.8) - 0.3) < 1e-9
assert round(orpo, 3) == 0.223 and round(exp(2), 1) == 7.4

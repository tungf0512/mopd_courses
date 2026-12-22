"""Thời gian để xác suất thành công thoát khỏi vùng gần 0."""
from math import log


def exact_time(p):
    return 1 / p - 1 / (1 - p) - 2 * log(p / (1 - p))


def simulate(p, speed, dt=1e-3):
    """Tích phân dp/dt bằng bước trung điểm cho tới 1/2."""
    t = 0.0
    while p < 0.5:
        step = dt / max(speed(p) / p, 1e-6) if speed(p) / p < 1 else dt
        step = min(step, 0.5)
        mid = p + speed(p) * step / 2
        p += speed(mid) * step
        t += step
    return t


rl = lambda p: (p * (1 - p)) ** 2
supervised = lambda p: p * (1 - p) ** 2
print("p0      RL tối đa p    tối đa log p")
for p0 in (0.1, 0.01, 0.001):
    print(f"{p0:<7} {exact_time(p0):10.1f} {simulate(p0, supervised):14.1f}")
print("tốc độ tại 0.5 / tại 0.01 =", round(rl(0.5) / rl(0.01)))
for p in (0.01, 0.001):
    hit = 1 - (1 - p) ** 8
    print(f"p={p}: nhóm 8 có tín hiệu {hit:.3f}, chờ trung bình {1 / hit:.0f} nhóm")
print("0/256 thành công: cận trên 95%", round(1 - 0.05 ** (1 / 256), 4))

assert [round(exact_time(p), 1) for p in (0.1, 0.01, 0.001)] == [13.3, 108.2, 1012.8]
assert abs(simulate(0.01, rl) - exact_time(0.01)) < 0.5
assert abs(simulate(0.01, supervised) - 5.585) < 0.05
assert round(rl(0.5) / rl(0.01)) == 638
assert round(1 / (1 - 0.99**8)) == 13 and round(1 / (1 - 0.999**8)) == 125

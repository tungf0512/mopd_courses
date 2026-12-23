"""Cùng tám câu trả lời, mỗi thuật toán đẩy mạnh bao nhiêu?"""
from statistics import mean, pstdev


def weights(k, n=8):
    """Trọng số cho một câu đúng và một câu sai khi có k câu đúng trong n."""
    r = [1.0] * k + [0.0] * (n - k)
    m, s = mean(r), pstdev(r)
    pair = lambda f: (f(1.0), f(0.0))
    return {
        "REINFORCE": pair(lambda x: x),
        "RLOO": pair(lambda x: x - (sum(r) - x) / (n - 1)),
        "GRPO": pair(lambda x: (x - m) / s),
        "Dr. GRPO": pair(lambda x: x - m),
        "MaxRL": pair(lambda x: (x - m) / m),
    }


for k in (1, 4, 7):
    print(f"\n{k} câu đúng trên 8")
    for name, (good, bad) in weights(k).items():
        print(f"  {name:10} đúng {good:+.3f} · sai {bad:+.3f} · tổng |lực| {k * abs(good) + (8 - k) * abs(bad):.2f}")


def gate(method, ratio, adv, p_old):
    """Token này còn được học không, và với hệ số bao nhiêu?"""
    if method == "PPO":
        blocked = (adv > 0 and ratio > 1.2) or (adv < 0 and ratio < 0.8)
        return 0.0 if blocked else ratio
    if method == "DAPO":
        blocked = (adv > 0 and ratio > 1.28) or (adv < 0 and ratio < 0.8)
        return 0.0 if blocked else ratio
    if method == "CISPO":
        return min(ratio, 1.28)
    moved = p_old * ratio - p_old  # DPPO dạng nhị phân với TV, ngưỡng 0,15
    return 0.0 if (adv > 0 and moved > 0.15) or (adv < 0 and moved < -0.15) else ratio


print("\nadvantage dương, hệ số gradient còn lại")
for p, ratio in ((0.01, 3.0), (0.6, 1.25), (0.6, 1.3)):
    row = {m: round(gate(m, ratio, 1, p), 2) for m in ("PPO", "DAPO", "CISPO", "DPPO")}
    print(f"  p cũ {p}, ratio {ratio} (p mới {p * ratio:.2f}): {row}")

w = weights(1)
assert round(w["GRPO"][0], 3) == 2.646 and w["MaxRL"][0] == 7 and round(w["RLOO"][0], 3) == 1
assert round(weights(7)["GRPO"][1], 3) == -2.646 and round(weights(7)["MaxRL"][1], 3) == -1
assert gate("PPO", 3.0, 1, 0.01) == 0 and gate("DPPO", 3.0, 1, 0.01) == 3 and gate("CISPO", 3.0, 1, 0.01) == 1.28

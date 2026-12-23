"""Hai phương trình của tự cải tiến: khi nào bùng nổ, khi nào chỉ nhanh hơn?"""
from math import exp, log


def speed(t, push, feedback):
    """Nghiệm của d ln(g)/dt = push + feedback·g với g(0) = 1."""
    below = push + feedback - feedback * exp(push * t)
    return float("inf") if below <= 0 else push * exp(push * t) / below


def blow_up(push, feedback):
    return log((push + feedback) / feedback) / push if feedback > 0 else None


# Số từ bài nói 12/2026: gia tốc 0,48 mỗi năm, đầu vào tăng 1,4 mỗi năm (thang log).
for lam in (0.1, 0.25, 0.5, 1.0):
    push = lam * 1.4
    feed = 0.48 - push
    t = blow_up(push, feed)
    tail = f"bùng nổ sau {t:.1f} năm" if t else f"ổn định ở {push / -feed:.2f} lần tốc độ hôm nay"
    row = " ".join(f"{speed(x, push, feed):6.2f}" for x in (0, 0.5, 1, 2))
    print(f"lambda={lam:<4}: đẩy {push:.2f}, phản hồi {feed:+.2f} · tốc độ ở 0; 0,5; 1; 2 năm: {row} · {tail}")


def ces(K, L, sigma, share=0.5):
    if sigma == 1:
        return K**share * L ** (1 - share)
    r = (sigma - 1) / sigma
    return (share * K**r + (1 - share) * L**r) ** (1 / r)


for sigma in (0.5, 1, 2):
    print(f"sigma={sigma}: người nghiên cứu x10 → {ces(1, 10, sigma):.2f} lần, x1000 → {ces(1, 1000, sigma):.2f} lần")

assert round(blow_up(0.14, 0.34), 2) == 2.46 and round(1.4 / 0.92, 2) == 1.52
assert abs(speed(0.5, 0.14, 0.34) - speed(0.5, 1.4, -0.92)) < 0.12  # nửa năm đầu gần như không phân biệt được
assert round(ces(1, 10, 0.5), 2) == 1.82 and ces(1, 1e9, 0.5) < 2 and round(ces(1, 10, 2), 2) == 4.33

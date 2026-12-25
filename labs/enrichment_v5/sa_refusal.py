"""SA2 · Từ chối đúng chỗ: tỉ lệ nền, ngưỡng, và hai lớp hàng rào.

Mô hình đồ chơi: mỗi yêu cầu có một "điểm nguy hại". Yêu cầu vô hại có điểm theo phân phối chuẩn
quanh 0, yêu cầu có hại quanh d, cùng độ lệch chuẩn 1. Từ chối khi điểm vượt ngưỡng t.
Các con số ở đây do ta đặt để thấy cơ chế, không đo trên bộ lọc thật nào.
"""
import math
import random

random.seed(11)


def vn(x, digits=1):
    return f"{x:.{digits}f}".replace(".", ",")


def pct(x, digits=1):
    return vn(100 * x, digits) + "%"


def dots(n):
    return f"{n:,}".replace(",", ".")


def phi(x):
    """Hàm phân phối tích lũy của phân phối chuẩn."""
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))


def rates(t, d):
    """Trả về (tỉ lệ từ chối nhầm, tỉ lệ bắt được) ở ngưỡng t."""
    return 1 - phi(t), 1 - phi(t - d)


print("1) Bộ lọc bắt 99% yêu cầu có hại, báo nhầm 1% yêu cầu vô hại. 100.000 yêu cầu, 1 trên 1.000 có hại")
n, base, tpr, fpr = 100_000, 0.001, 0.99, 0.01
harm, safe = round(n * base), round(n * (1 - base))
hit, false_refusal = round(harm * tpr), round(safe * fpr)
print(f"   Có hại: {dots(harm)} · bắt được {dots(hit)} · lọt {dots(harm - hit)}")
print(f"   Vô hại: {dots(safe)} · bị từ chối nhầm {dots(false_refusal)}")
print(f"   Bị từ chối tổng cộng: {dots(hit + false_refusal)} · trong đó có hại thật: {pct(hit / (hit + false_refusal))}")
print(f"   Mỗi yêu cầu có hại bị chặn kéo theo {vn(false_refusal / hit)} người vô hại bị từ chối")
print(f"   'Độ chính xác' của bộ lọc: {pct((hit + safe - false_refusal) / n, 2)} · của bộ lọc không bao giờ từ chối: {pct(safe / n, 2)}")

print("\n2) Cùng bộ lọc, đổi tỉ lệ nền: trong số bị từ chối, bao nhiêu là có hại thật?")
for label, b in (("1 trên 1.000", 0.001), ("1 trên 100", 0.01), ("1 trên 10", 0.1), ("1 trên 2", 0.5)):
    print(f"   {label:>12}: {pct(b * tpr / (b * tpr + (1 - b) * fpr))}")

print("\n3) Dời ngưỡng khi hai đám điểm cách nhau d = 2")
for t in (1.0, 2.0, 3.0):
    fp, tp = rates(t, 2.0)
    print(f"   ngưỡng {vn(t)}: từ chối nhầm {pct(fp, 2):>6} · bắt được {pct(tp)}")

print("\n4) Chi phí trên 1.000 yêu cầu (1 có hại; sót một yêu cầu có hại tính 100, từ chối nhầm tính 1)")
def cost(t, d, base=0.001, c_harm=100.0, c_safe=1.0):
    fp, tp = rates(t, d)
    return 1000 * (base * (1 - tp) * c_harm + (1 - base) * fp * c_safe)

for t in (1.0, 2.0, 3.0):
    print(f"   d = 2, ngưỡng {vn(t)}: {vn(cost(t, 2.0))}")
best = lambda d: d / 2 + math.log((1 - 0.001) * 1.0 / (0.001 * 100.0)) / d
for d in (2.0, 4.0):
    t = best(d)
    fp, tp = rates(t, d)
    print(f"   d = {vn(d, 0)}, ngưỡng tốt nhất {vn(t, 2)}: chi phí {vn(cost(t, d))} · bắt được {pct(tp)} · từ chối nhầm {pct(fp, 2)}")

print("\n5) Hai lớp hàng rào sai độc lập: mỗi lớp sót 10% và từ chối nhầm 1%")
miss, false_alarm = 0.10, 0.01
print(f"   Sót qua cả hai lớp: {pct(miss * miss)} · bị ít nhất một lớp từ chối nhầm: {pct(1 - (1 - false_alarm) ** 2, 2)}")
print(f"   Nếu hai lớp sai ở cùng những chỗ: sót vẫn {pct(miss)} · từ chối nhầm vẫn {pct(false_alarm)}")

print("\n6) Mô phỏng mục 1 với 1.000.000 yêu cầu ngẫu nhiên")
caught = refused_safe = 0
for _ in range(1_000_000):
    if random.random() < base:
        caught += random.random() < tpr
    else:
        refused_safe += random.random() < fpr
print(f"   Bắt được {dots(caught)} yêu cầu có hại, từ chối nhầm {dots(refused_safe)} · phần có hại thật trong số bị từ chối: {pct(caught / (caught + refused_safe))}")

print("\n7) Vùng lưỡng dụng: 4 cặp yêu cầu giống hệt câu chữ, mỗi cặp một vô hại một có hại")
print("   Từ chối cả 4 cặp: 4 lỗi từ chối nhầm. Trả lời cả 4 cặp: 4 lỗi làm theo. Cắt ở giữa: vẫn 4 lỗi.")

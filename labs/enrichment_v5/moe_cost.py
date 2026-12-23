"""Chi phí thật của MoE: tham số, số tổ hợp, expert được đánh thức, băng thông."""
from math import comb

print("số tổ hợp expert mỗi token có thể dùng")
base, fine = comb(16, 2), comb(64, 8)
print(f"  16 expert chọn 2: {base:,} | chia nhỏ 4 lần, 64 chọn 8: {fine:,}")

d = 4096
def ffn(width): return 2 * d * width
dense = ffn(4 * d)
coarse_total, coarse_active = 16 * ffn(4 * d), 2 * ffn(4 * d)
fine_total, fine_active = 64 * ffn(d), 8 * ffn(d)
print(f"FFN đặc {dense / 1e6:.0f}M | thô tổng {coarse_total / 1e6:.0f}M, bật {coarse_active / 1e6:.0f}M | mịn tổng {fine_total / 1e6:.0f}M, bật {fine_active / 1e6:.0f}M")

total, active = 671, 37              # tỉ tham số, DeepSeek-V3 technical report
print(f"DeepSeek-V3: bật {active / total:.1%} tham số mỗi token")

N, k = 256, 8
def awake(batch): return N * (1 - (1 - k / N) ** batch)
print("số expert khác nhau được đánh thức trong một lớp (giả sử route độc lập)")
rows = {b: awake(b) for b in (1, 8, 32, 128, 512)}
for b, u in rows.items():
    print(f"  batch {b:3}: {u:6.1f}/256 expert, {u / b:5.2f} expert phải đọc cho mỗi token")

# Decode bị chặn bởi băng thông bộ nhớ: mỗi bước phải đọc mọi expert được đánh thức
expert_gb, shared_gb, bandwidth = 0.045, 0.6, 3350   # số tự đặt cho một lớp, GB và GB/s
print("thời gian đọc trọng số một lớp, tính trên một token (micro giây)")
micro = {b: (shared_gb + rows[b] * expert_gb) / bandwidth / b * 1e6 for b in rows}
print(" ", {b: round(v, 2) for b, v in micro.items()})

# All-to-all: mỗi token đi tới k expert rồi quay về
tokens, bytes_per = 4096, 2
one_way = tokens * k * d * bytes_per / 1e9
print(f"all-to-all một lớp, {tokens} token, k={k}: đi {one_way:.2f} GB rồi về {one_way:.2f} GB")

assert base == 120 and fine == 4426165368
assert coarse_total == fine_total and coarse_active == fine_active
assert abs(awake(1) - 8) < 1e-9 and awake(512) > 255.9 and micro[128] < micro[1] / 10

"""Thời gian phát trọng số và làm tròn bfloat16."""
from math import ceil, log2
import struct

size_gb = 70e9 * 2 / 1e9
one = size_gb / 50
print("một máy:", one, "giây | mạng 10 Gbit/s:", size_gb / 1.25, "giây")
print("tuần tự 16 máy", round(16 * one, 1))
rounds = ceil(log2(16 + 1))
print("theo cây", rounds, "vòng,", round(rounds * one, 1), "giây")
pipeline = (100 + 16 - 1) / 100 * one
print("dây chuyền 100 mảnh", round(pipeline, 2), "giây")

full, lora = 4096 * 4096 * 2, 16 * (4096 + 4096) * 2
print("ma trận đầy đủ", full / 2**20, "MiB | LoRA rank 16", lora / 2**10, "KiB | nhỏ hơn", full // lora, "lần")


def to_bf16(x):
    """Làm tròn gần nhất, hòa thì chọn số chẵn, qua biểu diễn FP32."""
    bits = struct.unpack(">I", struct.pack(">f", x))[0]
    low, high = bits & 0xFFFF, bits >> 16
    if low > 0x8000 or (low == 0x8000 and high & 1):
        high += 1
    return struct.unpack(">f", struct.pack(">I", high << 16))[0]


for step in (1, 10, 39, 40, 45):
    print("sau", step, "cập nhật 0.0001:", 1 + step * 1e-4, "→ bf16", to_bf16(1 + step * 1e-4))

first_jump = next(k for k in range(1, 200) if to_bf16(1 + k * 1e-4) != 1)
print("bước đầu tiên bf16 đổi:", first_jump)

assert one == 2.8 and size_gb / 1.25 == 112 and rounds == 5
assert round(pipeline, 2) == 3.22 and full // lora == 128 and lora == 256 * 1024
assert first_jump == 40 and to_bf16(1.0001) == 1

"""Một máy 64 GB bộ nhớ chung chạy được vòng RL cỡ nào?"""

GB = 1e9
params, layers, kv_heads, head_dim = 3.09e9, 36, 2, 128  # cấu hình công khai của Qwen2.5-3B


def kv_per_token(bytes_each=2):
    return 2 * layers * kv_heads * head_dim * bytes_each


def budget(bits, rollouts, context, hidden=2048, keep=1.0):
    weights = params * bits / 8
    kv = rollouts * context * kv_per_token()
    lora = 2 * 16 * hidden * layers * 4 * 16  # 4 ma trận mỗi lớp, rank 16; 16 byte: trọng số, gradient, m, v
    acts = context * hidden * layers * 2 * 8 * keep  # ước lượng thô: 8 tensor mỗi lớp cho một câu
    return {"trọng số": weights / GB, "KV cache": kv / GB, "LoRA và Adam": lora / GB, "activation": acts / GB}


print("KV mỗi token:", kv_per_token(), "byte")
for bits, n, ctx in ((16, 8, 4096), (4, 8, 4096), (16, 32, 8192)):
    b = budget(bits, n, ctx)
    print(f"{bits} bit, {n} rollout x {ctx}:", {k: round(v, 2) for k, v in b.items()}, "· tổng %.1f GB" % sum(b.values()))


def step_minutes(prompts, group, tokens, gen_speed, train_speed, verify):
    """Thời gian một bước, tính bằng phút; tốc độ là token/giây cho cả lô."""
    total = prompts * group * tokens
    return total / gen_speed / 60, total / train_speed / 60, prompts * group * verify / 60


# Tốc độ giả định để tập tính. Hãy thay bằng số đo trên máy của bạn.
gen, train, check = step_minutes(4, 8, 600, 150, 400, 0.2)
print("một bước: sinh %.1f phút, học %.1f phút, chấm %.1f phút" % (gen, train, check))
print("200 bước mất %.1f giờ" % (200 * (gen + train + check) / 60))
useful = lambda p, g: 1 - p**g - (1 - p) ** g
for p in (0.0, 0.02, 0.2, 0.5):
    print(f"tỉ lệ đúng {p}: nhóm 8 câu có tín hiệu {useful(p, 8):.3f}")

assert kv_per_token() == 36_864
assert round(8 * 4096 * 36_864 / GB, 2) == 1.21 and round(32 * 8192 * 36_864 / GB, 1) == 9.7
assert useful(0, 8) == 0

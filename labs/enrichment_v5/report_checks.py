"""Ba phép kiểm số học khi đọc technical report."""


def token_fill(per_gpu, gpus, steps, reported):
    limit = per_gpu * gpus * steps
    return limit, reported / limit


for reported in (30e6, 40e6):
    limit, ratio = token_fill(4096, 8, 1000, reported)
    note = "có thể" if ratio <= 1 else "vượt tối đa, cần hỏi cách đếm"
    print(f"báo cáo {reported/1e6:.0f} triệu / tối đa {limit/1e6:.1f} triệu = {ratio:.1%}: {note}")

rate = 1e10 / (5 * 86_400 * 256)
print("thông lượng", round(rate, 1), "token/giây/GPU")


def possible(score, problems, runs):
    """Có số bài đúng nào làm tròn thành score (một chữ số thập phân, %)?"""
    trials = problems * runs
    near = round(score / 100 * trials)
    return [k for k in range(max(0, near - 2), near + 3) if round(100 * k / trials, 1) == score]


for runs in (1, 64):
    print(f"71,4% với {runs} lần chạy trên 30 bài:", possible(71.4, 30, runs) or "không thể")

for teacher_share in (0.05, 0.60):
    # Phần không phải teacher rẻ hơn 40%; teacher chiếm share của tổng mới.
    student = 0.6
    total = student / (1 - teacher_share)
    print(f"teacher chiếm {teacher_share:.0%}: tổng chi phí bằng {total:.2f} lần RL")

assert token_fill(4096, 8, 1000, 30e6)[0] == 32_768_000
assert round(token_fill(4096, 8, 1000, 30e6)[1], 3) == 0.916
assert round(rate, 1) == 90.4 and possible(71.4, 30, 1) == [] and 1371 in possible(71.4, 30, 64)

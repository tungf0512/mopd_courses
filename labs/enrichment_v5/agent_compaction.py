"""Nén ngữ cảnh: chi phí đọc lại, trọng số từng đoạn, và hiệu chỉnh GAE."""

per_turn, turns, limit, summary, tail = 2000, 50, 32_000, 1500, 4000


def rollout(compact):
    ctx, read, cuts, peak, done = 0, 0, 0, 0, 0
    for _ in range(turns):
        if ctx + per_turn > limit:
            if not compact:
                break
            ctx, cuts = summary + tail, cuts + 1
        ctx += per_turn
        read += ctx
        peak, done = max(peak, ctx), done + 1
    return {"lượt": done, "lần nén": cuts, "token phải đọc": read, "đỉnh": peak}


print("không nén:", rollout(False))
print("có nén   :", rollout(True))
print("cửa sổ đủ dài:", per_turn * turns, "token, đọc tổng", per_turn * turns * (turns + 1) // 2)

lengths, gl = [6, 4, 2], 0.9  # số token được huấn luyện ở ba đoạn, gamma·lambda
for s, n in enumerate(lengths):
    later = sum(lengths[s + 1:])
    print(f"đoạn {s + 1}: công của token đầu, tính riêng {gl ** (n - 1):.3f}, sau hiệu chỉnh {gl ** (n - 1 + later):.3f}")
by_segment = [1 / (len(lengths) * n) for n in lengths]
by_token = [1 / sum(lengths)] * len(lengths)
print("trọng số mỗi token, chia theo đoạn:", [round(x, 3) for x in by_segment], "· chia theo token:", round(by_token[0], 3))

assert rollout(False)["lượt"] == 16 and rollout(True)["lượt"] == 50 and rollout(True)["lần nén"] == 3
assert round(gl**5, 3) == 0.59 and round(gl**11, 3) == 0.314
assert round(by_segment[2] / by_segment[0], 6) == 3

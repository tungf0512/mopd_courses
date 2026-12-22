"""Lỗi ghép khi lộ song song và lịch cosine."""
from math import cos, floor, log, pi


def parallel(ab):
    """AB có xác suất ab, CD có 1-ab; lấy mẫu độc lập hai vị trí."""
    cd = 1 - ab
    broken = 2 * ab * cd
    kl = ab * log(ab / (ab * ab)) + cd * log(cd / (cd * cd))
    return broken, kl


for ab in (0.5, 0.9, 0.99):
    broken, kl = parallel(ab)
    print(f"AB={ab}: câu hỏng {broken:.3f}, thông tin tương hỗ {kl:.3f} nat")


def cosine_plan(length, steps):
    left = [length] + [floor(length * cos(pi / 2 * k / steps) + 1e-9) for k in range(1, steps + 1)]
    return left[1:], [a - b for a, b in zip(left, left[1:])]


left, reveal = cosine_plan(16, 4)
print("còn che", left, "| lộ mỗi lượt", reveal)

joint = {"AB": 0.5, "CD": 0.5}


def remask(text, i):
    """Che vị trí i rồi đoán lại từ vị trí còn lại."""
    other = 1 - i
    options = {s: p for s, p in joint.items() if s[other] == text[other]}
    total = sum(options.values())
    return {s: p / total for s, p in options.items()}


print("từ AD, che vị trí hai:", remask("AD", 1), "| che vị trí một:", remask("AD", 0))
print("từ AB, đổi từng chữ:", remask("AB", 0), remask("AB", 1), "→ không sang được CD")
print("lượt-token AR", 256, "| diffusion", 64 * 256, "| gấp", 64 * 256 // 256)

assert parallel(0.5)[0] == 0.5 and abs(parallel(0.5)[1] - log(2)) < 1e-12
assert abs(parallel(0.9)[0] - 0.18) < 1e-12
assert left == [14, 11, 6, 0] and reveal == [2, 3, 5, 6]
assert remask("AD", 1) == {"AB": 1} and remask("AD", 0) == {"CD": 1}

"""Sign test, hoán vị và bootstrap cho 100 câu hỏi ghép cặp."""
from itertools import product
from math import comb, sqrt
import random

wins, losses, same = 9, 2, 89
n = wins + losses
one_sided = sum(comb(n, k) for k in range(wins, n + 1)) / 2**n
print("sign test một phía", round(one_sided, 4), "hai phía", round(2 * one_sided, 4))

real, power, alpha = 100, 0.8, 0.05
true_hits, false_hits = real * power, (1000 - real) * alpha
print("tỉ lệ phát hiện giả", false_hits / (true_hits + false_hits))

diffs = [3, 1, -1, 4]
observed = sum(diffs)
signs = list(product((-1, 1), repeat=4))
extreme = sum(sum(s * abs(d) for s, d in zip(row, diffs)) >= observed for row in signs)
print("hoán vị", extreme, "/", len(signs), "=", extreme / len(signs))

data = [1] * wins + [-1] * losses + [0] * same
mean = sum(data) / 100
se = sqrt(sum((x - mean) ** 2 for x in data) / 100 / 100)
print("SE", round(se, 4), "khoảng", round(mean - 1.96 * se, 4), round(mean + 1.96 * se, 4))

rng = random.Random(0)
draws = [sum(rng.choices(data, k=100)) / 100 for _ in range(4000)]
m = sum(draws) / len(draws)
boot_se = sqrt(sum((x - m) ** 2 for x in draws) / len(draws))
print("SE bootstrap từ 4000 lần rút", round(boot_se, 4))
print("một câu vắng mặt", round(0.99**100, 3))
print("mẫu hiệu dụng", round(800 / (1 + 7 * 0.5)), "| cận trên lỗi 0/20", round(1 - 0.05 ** (1 / 20), 3))

assert round(one_sided, 4) == 0.0327 and round(2 * one_sided, 4) == 0.0654
assert extreme == 3 and abs(false_hits / (true_hits + false_hits) - 0.36) < 1e-12
assert round(mean - 1.96 * se, 4) == 0.0065 and round(mean + 1.96 * se, 4) == 0.1335
assert abs(boot_se - se) < 0.002 and round(0.99**100, 3) == 0.366
assert round(800 / 4.5) == 178 and round(1 - 0.05 ** (1 / 20), 3) == 0.139

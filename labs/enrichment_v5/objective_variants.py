"""FIM giữ tổng thông tin; các đầu MTP độc lập làm mất phụ thuộc."""
from collections import defaultdict
from itertools import product
from math import log, log2

docs = {(a, b, a ^ b): 0.25 for a, b in product((0, 1), repeat=2)}


def step_entropies(order):
    """H(biến kế tiếp | các biến đã đọc) theo thứ tự cho trước."""
    result = []
    for k in range(len(order)):
        before, after = defaultdict(float), defaultdict(float)
        for x, mass in docs.items():
            before[tuple(x[i] for i in order[:k])] += mass
            after[tuple(x[i] for i in order[: k + 1])] += mass
        h = lambda d: -sum(m * log2(m) for m in d.values())
        result.append(h(after) - h(before))
    return result


print("trái sang phải", step_entropies((0, 1, 2)), "bit")
print("FIM: đầu, cuối, giữa", step_entropies((0, 2, 1)), "bit")

pairs = {("A", "B"): 0.5, ("C", "D"): 0.5}
first = {"A": 0.5, "C": 0.5}
second = {"B": 0.5, "D": 0.5}
broken = sum(first[a] * second[b] for a in first for b in second if (a, b) not in pairs)
kl = sum(p * log(p / (first[a] * second[b])) for (a, b), p in pairs.items())
print("hai đầu độc lập: câu hỏng", broken, "| KL", round(kl, 3), "nat")
print("token mỗi lượt với alpha=0.8:", 1 + 0.8, "| token đánh dấu", 3 / 1000)

assert step_entropies((0, 1, 2)) == [1, 1, 0] and step_entropies((0, 2, 1)) == [1, 1, 0]
assert broken == 0.5 and abs(kl - log(2)) < 1e-12

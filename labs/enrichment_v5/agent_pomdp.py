"""Agent sửa lỗi: hỏi công cụ mấy lần rồi mới quyết định?"""
from itertools import product

acc, cost = 0.8, 0.05  # công cụ chỉ đúng file 80%, mỗi lần gọi tốn 0,05


def posterior(signs):
    """P(lỗi ở A | các tín hiệu), prior 0,5; +1 nghĩa là công cụ chỉ A."""
    a = b = 0.5
    for s in signs:
        a *= acc if s > 0 else 1 - acc
        b *= 1 - acc if s > 0 else acc
    return a / (a + b)


def prob_given_a(signs):
    p = 1
    for s in signs:
        p *= acc if s > 0 else 1 - acc
    return p


def fixed(n, remember=True):
    """Gọi đúng n lần. Bài toán đối xứng nên chỉ xét trường hợp lỗi ở A."""
    hit = 0
    for signs in product((1, -1), repeat=n):
        seen = signs if remember else signs[-1:]
        p = posterior(seen)
        hit += prob_given_a(signs) * (1 if p > 0.5 else 0.5 if p == 0.5 else 0)
    return hit, hit - cost * n


for n in range(5):
    print(n, "lần gọi · đúng %.3f · lợi ích %.3f" % fixed(n), "· chỉ nhớ lần cuối %.3f" % fixed(n, False)[1])

agree = acc**2 + (1 - acc) ** 2
right = acc**2 + 2 * acc * (1 - acc) * acc
calls = 2 * agree + 3 * (1 - agree)
print("dừng khi hai tín hiệu trùng nhau: đúng %.3f, trung bình %.2f lần gọi, lợi ích %.3f" % (right, calls, right - cost * calls))
print("gamma 0,999 mỗi token qua 20 lượt x 500 token:", 0.999 ** 10_000)

assert round(posterior((1, 1)), 4) == 0.9412
assert round(fixed(1)[1], 3) == 0.75 and round(fixed(3)[1], 3) == 0.746
assert round(right - cost * calls, 3) == 0.78
assert all(abs(fixed(n, False)[0] - 0.8) < 1e-9 for n in (1, 2, 3))

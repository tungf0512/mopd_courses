"""Finite-logit streaming reduction and payload accounting, not a GPU kernel.

Input lists remain in memory for readability. No autograd, models or benchmarks.
"""
from math import exp, log


def merge(left, right):
    if left is None:
        return right
    ml, sl, el = left
    mr, sr, er = right
    m = max(ml, mr)
    al, ar = exp(ml - m), exp(mr - m)
    return m, al * sl + ar * sr, al * el + ar * er


def tiled_kl(student_logits, teacher_logits, width):
    if not student_logits or len(student_logits) != len(teacher_logits) or width < 1:
        raise ValueError("Need aligned nonempty finite logits and positive tile width")
    student, teacher = None, None
    for start in range(0, len(student_logits), width):
        zs = student_logits[start:start + width]
        us = teacher_logits[start:start + width]
        mp, mq = max(zs), max(us)
        sp = sum(exp(z - mp) for z in zs)
        ep = sum(exp(z - mp) * (z - u) for z, u in zip(zs, us))
        sq = sum(exp(u - mq) for u in us)
        student = merge(student, (mp, sp, ep))
        teacher = merge(teacher, (mq, sq, 0.0))
    mp, sp, ep = student
    mq, sq, _ = teacher
    return ep / sp - (mp + log(sp)) + (mq + log(sq))


p, q = [.5, .3, .15, .05], [.4, .3, .2, .1]
zs, us = [log(x) for x in p], [log(x) for x in q]
print("direct KL", sum(a * log(a / b) for a, b in zip(p, q)))
for width in [1, 2, 4]:
    print("tile width", width, tiled_kl(zs, us, width))
# About .0337621 nats, up to floating-point reduction effects.
n, d, vocab, bytes_per_element = 8192, 4096, 131072, 2
for label, size in [("logits", n * vocab * bytes_per_element),
                    ("hidden", n * d * bytes_per_element),
                    ("head", d * vocab * bytes_per_element)]:
    print(label, size, "bytes", size / 2**20, "MiB")
# Logits2048MiB, hidden64MiB, head1024MiB; not total peak training memory.

"""Finite categorical-KL worksheet; not a study of human learning efficacy."""
from math import inf, isclose, isfinite, log


def kl(p, q):
    """KL(p||q), nats; zero source mass contributes0, uncovered positive mass→inf."""
    if len(p) != len(q) or not p:
        raise ValueError("Two nonempty PMFs on the same indexed events required")
    for pmf in (p, q):
        if not all(isfinite(x) and 0 <= x <= 1 for x in pmf):
            raise ValueError("Finite nonnegative probabilities required")
        if not isclose(sum(pmf), 1, rel_tol=0, abs_tol=1e-12):
            raise ValueError("PMF must sum to1; no silent normalization")
    total = 0.0
    for pi, qi in zip(p, q):
        if pi == 0:
            continue
        if qi == 0:
            return inf
        total += pi * (log(pi) - log(qi))
    return total


teacher = [.7, .3]
for student in ([.5, .5], [.9, .1]):
    print("KL(student||teacher)", student, kl(student, teacher))
# About.087177 and.116322. Entropy/sharpness alone does not determine KL order.
print("same PMF", kl([1, 0], [1, 0]))  #0
print("uncovered source event", kl([.9, .1], [1, 0]))  #inf
print("reversed arguments", kl([1, 0], [.9, .1]))  #−log(.9)≈.105361
# Worked step: identify which PMF weights the expectation.
# Faded step: before reading above, derive the pi==0 and qi==0 branches.
# A later assessment needs fresh, unexposed numbers/events and stated help rules.

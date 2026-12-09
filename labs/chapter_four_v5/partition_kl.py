"""Finite partition identities; natural logs, exact supplied positive PMFs.

This is an algebraic example, not an executed training or evaluation result.
"""
from math import isclose, isfinite, log


def pmf(values):
    if any(not isfinite(x) or x <= 0 for x in values):
        raise ValueError("This example requires positive probabilities")
    if not isclose(sum(values), 1.0, rel_tol=0, abs_tol=1e-12):
        raise ValueError("Supply normalized probabilities")
    return tuple(values)


def kl(p, q):
    p, q = pmf(p), pmf(q)
    if len(p) != len(q):
        raise ValueError("Matched outcome spaces required")
    return sum(a * (log(a) - log(b)) for a, b in zip(p, q))


def decompose(p, q, groups):
    p, q = pmf(p), pmf(q)
    indices = [i for group in groups for i in group]
    if len(p) != len(q) or sorted(indices) != list(range(len(p))):
        raise ValueError("Groups must partition the common alphabet")
    pg = [sum(p[i] for i in group) for group in groups]
    qg = [sum(q[i] for i in group) for group in groups]
    residual = sum(
        a * kl([p[i] / a for i in group], [q[i] / b for i in group])
        for a, b, group in zip(pg, qg, groups)
    )
    return kl(p, q), kl(pg, qg), residual


groups = ((0, 1), (2, 3))
for p, q in [((.4, .4, .1, .1), (.1, .1, .4, .4)),
             ((.45, .05, .25, .25), (.05, .45, .25, .25))]:
    full, grouped, within = decompose(p, q, groups)
    print("full, group, within:", full, grouped, within)
    print("identity residual:", full - grouped - within)
# Predict first row: .6*log(4), .6*log(4), 0.
# Predict second row: .4*log(9), 0, .4*log(9).

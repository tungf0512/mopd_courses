"""Finite policy mixtures and reward lower-tail CVaR; not a policy optimizer."""
from math import isclose, isfinite

budget = .1
risky_probability = budget/.5
print("best feasible mixture in supplied class", risky_probability,
      "reward", 1+2*risky_probability, "cost", .5*risky_probability)
for penalty in [3.0, 4.0, 5.0]:
    print("penalty", penalty, "safe/risky utilities", 1.0, 3-.5*penalty)


def lower_tail(atoms, alpha):
    if not 0 < alpha <= 1 or not atoms:
        raise ValueError("Nonempty finite law and alpha in(0,1] required")
    if not all(isfinite(r) and isfinite(p) and p >= 0 for r, p in atoms):
        raise ValueError("Finite returns and nonnegative probabilities required")
    if not isclose(sum(p for _, p in atoms), 1, rel_tol=0, abs_tol=1e-12):
        raise ValueError("Probabilities must sum to1")
    remaining, total = alpha, 0.0
    for reward, mass in sorted(atoms):
        if remaining <= 0:
            break
        taken = min(remaining, mass)
        total += taken*reward
        remaining -= taken
    return total/alpha


def variational_at_breakpoints(atoms, alpha):
    # For the finite laws in this worksheet, an optimum exists at a return atom.
    return max(z-sum(p*max(z-r, 0) for r, p in atoms)/alpha for z, _ in atoms)


for atoms in [[(1, 1)], [(0, .5), (2, .5)], [(0, .1), (1, .9)]]:
    print("mean/tail/variational", sum(r*p for r, p in atoms),
          lower_tail(atoms, .25), variational_at_breakpoints(atoms, .25))
# Last law: lower quarter=.6, whereas naiveE[R|R<=quantile.25]=.9.

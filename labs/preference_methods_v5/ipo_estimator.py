"""IP2: sampled IPO targets and analytic score-coordinate derivatives."""
from math import isfinite


def target(tau):
    if not isfinite(tau) or tau <= 0:
        raise ValueError('tau must be finite and positive.')
    return 1 / (2 * tau)


def pair_loss_gradient(gap, tau):
    if not isfinite(gap):
        raise ValueError('gap must be finite.')
    residual = gap - target(tau)
    return residual**2, 2 * residual


def repeated_pair(p, tau):
    if not isfinite(p) or not 0 <= p <= 1:
        raise ValueError('p is the probability of preferring canonical A over B.')
    c = target(tau)
    gap = (2*p - 1) * c
    risk = p * (gap-c)**2 + (1-p) * (-gap-c)**2
    return gap, risk


def main():
    tau = 1.0
    c = target(tau)
    for h in (0.0, c, 1.0):
        symmetric = ((h-1/tau)**2 + h*h) / 2
        reduced = (h-c)**2
        print('gap/loss/derivative', h, pair_loss_gradient(h, tau))
        print('symmetric minus reduced (constant)', symmetric - reduced)
    print('p=0.8 optimum and irreducible risk', repeated_pair(0.8, tau))
    scores = [1/3, 0, -1/3]
    edges = [(0, 1), (1, 2), (0, 2)]
    gaps = [scores[i]-scores[j] for i, j in edges]
    print('triangle gaps', gaps)
    print('triangle mean squared residual', sum((h-c)**2 for h in gaps) / len(gaps))
    # Derive the normal equations yourself; this is an analytic fixture, not a fit.


if __name__ == '__main__':
    main()

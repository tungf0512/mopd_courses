"""KT2: exact KL versus external-sample proxies and reduction conventions."""
from math import isclose, isfinite, log


def distribution(values):
    values = tuple(values)
    if not values or any(not isfinite(v) or v <= 0 for v in values):
        raise ValueError('Require strictly positive finite probabilities.')
    if not isclose(sum(values), 1.0, abs_tol=1e-12):
        raise ValueError('Probabilities must sum to one.')
    return values


def mean(values):
    values = tuple(values)
    if not values or not all(isfinite(v) for v in values):
        raise ValueError('Require nonempty finite scores.')
    return sum(values)/len(values)


def exact_and_proxy(policy, reference, proposal):
    p, q, nu = map(distribution, (policy, reference, proposal))
    if len(p) != len(q) or len(p) != len(nu):
        raise ValueError('Distributions must share the same action universe.')
    d = [log(pi/qi) for pi, qi in zip(p, q)]
    exact = sum(pi*di for pi, di in zip(p, d))
    external = sum(ni*di for ni, di in zip(nu, d))
    return exact, external, max(0, external)


def main():
    print('exact KL, external expectation, clamped proxy',
          exact_and_proxy([0.8, 0.2], [0.5, 0.5], [0.5, 0.5]))
    scores = [-2.0, 1.0]
    print('clamp after mean / before mean', max(0, mean(scores)), mean(max(0, v) for v in scores))
    ranks = [[-2.0], [1.0, 1.0, 1.0]]
    print('global mean', max(0, mean(v for rank in ranks for v in rank)))
    print('mean local means', max(0, mean(mean(rank) for rank in ranks)))
    print('mean local clamps', mean(max(0, mean(rank)) for rank in ranks))
    zeros = [0.0, 0.0, 1.0]
    print('all-count / nonzero-count means', mean(zeros), sum(zeros)/sum(v != 0 for v in zeros))
    for rho_d in (0.1, 0.5):
        print('sampled class prevalence / weighted masses', rho_d, rho_d*9, (1-rho_d)*1)
    # These are finite arithmetic fixtures, not distributed or upstream trainer executions.


if __name__ == '__main__':
    main()

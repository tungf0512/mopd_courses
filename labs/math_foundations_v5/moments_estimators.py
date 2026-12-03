"""PB2: finite population moments, dependence and one-sample IS bias."""
from math import isclose, isfinite


def moments(values, probabilities):
    if not values or len(values) != len(probabilities):
        raise ValueError('Matched nonempty values/probabilities required.')
    if not all(isfinite(v) for v in (*values, *probabilities)) or min(probabilities) < 0:
        raise ValueError('Finite values and nonnegative probabilities required.')
    if not isclose(sum(probabilities), 1, abs_tol=1e-12):
        raise ValueError('Probabilities must sum to one.')
    mean = sum(x*p for x, p in zip(values, probabilities))
    return mean, sum((x-mean)**2*p for x, p in zip(values, probabilities))


def main():
    conditional_means, conditional_variances = [0.8, 0.2], [0.16, 0.16]
    mean, between = moments(conditional_means, [0.5, 0.5])
    within = sum(conditional_variances)/2
    print('mean / within / between / total variance:', mean, within, between, within+between)
    for correlation in [-1, 0, 1]:
        print('rho / variance of average, individual variances1:', correlation, (1+correlation)/2)
    target, proposal = [0.1, 0.9], [0.5, 0.5]
    values = [0, 1]
    weighted = [p/q*x for p, q, x in zip(target, proposal, values)]
    print('ordinary IS mean / variance:', moments(weighted, proposal))
    print('direct-target mean / variance:', moments(values, target))
    print('one-sample self-normalized IS expectation:', sum(q*x for q, x in zip(proposal, values)))
    # This is population enumeration, not empirical Monte Carlo or a confidence interval procedure.


if __name__ == '__main__':
    main()

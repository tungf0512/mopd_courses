"""HF7: identification bounds and exact zero-failure binomial endpoint on fixtures."""
from math import expm1, log


def missing_bounds(wins, losses, ties, missing):
    attempted = wins + losses + ties + missing
    if attempted <= 0:
        raise ValueError('At least one attempted comparison is required')
    known_points = wins + .5 * ties
    return known_points / attempted, (known_points + missing) / attempted


def zero_failure_upper(n, alpha=.05):
    if n < 1 or not 0 < alpha < 1:
        raise ValueError('Positive trial count and alpha in (0,1) required')
    return -expm1(log(alpha) / n)


if __name__ == '__main__':
    print('rated tie-half score:', (60 + .5 * 20) / 100)
    print('all-attempted bounds with 20 unknown outcomes:', missing_bounds(60, 20, 20, 20))
    p, error = .75, .2
    print('observed preference with symmetric independent judge error:', error + (1 - 2 * error) * p)
    print('one-sided 95% upper endpoint, 0 failures / 100 IID trials:', zero_failure_upper(100))
    print('Identification bounds are not confidence intervals; IID binomial assumptions are explicit.')

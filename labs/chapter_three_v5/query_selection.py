"""Finite teacher-tail and randomized query-selection identities."""
from itertools import product
from math import fsum, log


def kl(p, q):
    if len(p) != len(q):
        raise ValueError("Distributions need the same vocabulary")
    return fsum(x * log(x / y) for x, y in zip(p, q, strict=True))


def selected_total_moments(contributions, probabilities):
    weighted_mean = raw_mean = second_moment = 0.0
    for indicators in product((0, 1), repeat=len(contributions)):
        mass = 1.0
        weighted = raw = 0.0
        for z, c, a in zip(indicators, contributions, probabilities, strict=True):
            if not 0 < a <= 1:
                raise ValueError("Every row needs a positive inclusion probability")
            mass *= a if z else 1 - a
            weighted += z * c / a
            raw += z * c
        weighted_mean += mass * weighted
        raw_mean += mass * raw
        second_moment += mass * weighted**2
    return weighted_mean, raw_mean, second_moment - weighted_mean**2


if __name__ == "__main__":
    p = [.5, .25, .25]
    print("same top-1, different KL:", kl(p, [.8, .1, .1]), kl(p, [.8, .19, .01]))
    print("weighted mean, raw mean, variance:", selected_total_moments([1, 3], [1, .25]))

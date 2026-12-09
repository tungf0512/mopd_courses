"""Inspect clipped surrogate contributions and importance weight concentration."""
from math import fsum


def clipped_term(ratio, advantage, low=.8, high=1.2):
    limited = min(max(ratio, low), high)
    plateau = (advantage > 0 and ratio > high) or (advantage < 0 and ratio < low)
    return min(ratio * advantage, limited * advantage), plateau


def effective_sample_proxy(weights):
    """Weight-concentration statistic for finite nonnegative weights."""
    total = fsum(weights)
    if total <= 0 or any(w < 0 for w in weights):
        raise ValueError("Need positive total and nonnegative weights")
    return total**2 / fsum(w**2 for w in weights)


if __name__ == "__main__":
    behavior, old, current = .20, .25, .30
    print("current/old, old/behavior, current/behavior:", current / old,
          old / behavior, current / behavior)
    rows = [clipped_term(ratio, advantage) for ratio, advantage in (
        (1.4, 1), (1.4, -1), (.7, 1), (.7, -1))]
    print("terms and plateau flags:", rows)
    print("ESS uniform, concentrated:", effective_sample_proxy([1, 1, 1, 1]),
          effective_sample_proxy([1, 1, 1, 9]))

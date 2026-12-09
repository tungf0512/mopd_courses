"""Finite binomial fixture for outcome-GRPO coefficients."""
from math import comb, fsum, sqrt


def mixed_rate(p, group_size):
    if not 0 <= p <= 1 or group_size < 1:
        raise ValueError("Need a probability and positive group size")
    return 1.0 - p**group_size - (1 - p)**group_size


def expected_standardized_score(p, group_size):
    """One-logit Bernoulli toy, population std, zero signal at ties."""
    if not 0 <= p <= 1 or group_size < 1:
        raise ValueError("Need a probability and positive group size")
    terms = []
    for k in range(1, group_size):
        fraction = k / group_size
        mass = comb(group_size, k) * p**k * (1 - p)**(group_size - k)
        terms.append(mass * sqrt(fraction * (1 - fraction)))
    return fsum(terms)


if __name__ == "__main__":
    for group_size in (2, 4):
        rate = mixed_rate(0.5, group_size)
        score = expected_standardized_score(0.5, group_size)
        print(group_size, "mixed rate:", rate, "expected score:", score)
        print("mixed groups per 400 draws:", 400 / group_size * rate)
    print("shared-mode mixed rate:", (mixed_rate(.2, 4) + mixed_rate(.8, 4)) / 2)

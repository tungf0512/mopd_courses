"""Exact teaching fixtures for stratification, pairing and control variates."""
from fractions import Fraction
from statistics import mean, variance


def stratified_mean(population_weights, means):
    return sum(weight * group_mean for weight, group_mean
               in zip(population_weights, means, strict=True))


if __name__ == "__main__":
    easy, hard = Fraction(9, 10), Fraction(2, 5)
    print("balanced-sample mean:", mean([easy, hard]))
    print("population estimate:", stratified_mean([Fraction(4, 5), Fraction(1, 5)], [easy, hard]))
    paired = [b - a for a, b in zip([1, 1, 0, 0], [1, 0, 1, 1], strict=True)]
    print("paired mean and estimated SE squared:", mean(paired), variance(paired) / len(paired))
    # Four equiprobable (C, noise) outcomes; conditional on C, noise is fair ±1.
    rows = [(c, 2 + 3 * c + noise) for c in (0, 1) for noise in (-1, 1)]
    raw = [y for _, y in rows]
    adjusted = [y - 3 * (c - Fraction(1, 2)) for c, y in rows]
    for label, values in (("raw", raw), ("adjusted", adjusted)):
        center = mean(values)
        print(label, center, mean([(y - center) ** 2 for y in values]))

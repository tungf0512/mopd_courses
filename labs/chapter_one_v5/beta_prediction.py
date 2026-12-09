"""Beta–Bernoulli arithmetic with rational probabilities."""
from fractions import Fraction
from math import prod


def predictive_heads(alpha, beta, future_count):
    """Probability of all heads, with a single shared latent bias."""
    return prod(Fraction(alpha + i, alpha + beta + i)
                for i in range(future_count))


if __name__ == "__main__":
    # Prior Beta(1,1) and data H,H,H.
    alpha, beta = 1 + 3, 1 + 0
    one = predictive_heads(alpha, beta, 1)
    print("next head:", one, "two heads jointly:", predictive_heads(alpha, beta, 2))
    print("different mechanism: independent posterior bias per toss:", one ** 2)
    # Prior Beta(2,2) and same data. This posterior has an interior mode.
    alpha, beta = 2 + 3, 2 + 0
    print("MAP in theta:", Fraction(alpha - 1, alpha + beta - 2))
    print("posterior mean:", Fraction(alpha, alpha + beta))

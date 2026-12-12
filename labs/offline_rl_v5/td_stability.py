"""O5: supplied linear systems, not measured SEEM or a neural training run."""
from math import sqrt


def main():
    generator = -3
    for learning_rate in [0.1, 1.0]:
        multiplier = 1 + learning_rate * generator
        print("A=-3, eta", learning_rate, "multiplier", multiplier,
              "stable scalar update:", abs(multiplier) < 1)
    # M = [[.9,1],[0,.9]], with eigenvalues .9,.9.
    initial = [0, 1]
    next_error = [0.9 * initial[0] + initial[1], 0.9 * initial[1]]
    print("First error / norm:", next_error, sqrt(sum(x * x for x in next_error)))
    print("Exact nth error for n>=1 is (n*.9**(n-1), .9**n), tending to zero.")
    eta, steps = 0.5, 10
    print("Scalar s=1,q0=0: r=1 ->", steps * eta, "; r=0 ->", 0)
    dimension, variance, epsilon = 3, 2 / 3, 1 / 3
    print("Normalized-vector norm squared:", dimension * variance / (variance + epsilon))
    print("Bound concerns this normalized vector, not all learned scales or Q heads.")


if __name__ == "__main__":
    main()

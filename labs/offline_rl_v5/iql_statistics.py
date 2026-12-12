"""O4: exact two-point expectiles and actor-weight clipping."""
from math import exp


def two_point_expectile(low, high, high_probability, tau):
    if not low <= high or not 0 < high_probability < 1 or not 0 < tau < 1:
        raise ValueError("Ordered values and interior probability/tau required")
    upper = high_probability * tau
    lower = (1 - high_probability) * (1 - tau)
    return (upper * high + lower * low) / (upper + lower)


def main():
    print("Equal masses at 0/2, tau=.8:", two_point_expectile(0, 2, 0.5, 0.8))
    for tau in [0.9, 0.99]:
        print("Lottery reward expectile:", tau, two_point_expectile(0, 1, 0.1, tau))
    print("Lottery expectation remains .1; safe expected reward is .5.")
    for baseline in [1.6, 0]:
        weights = [exp(q - baseline) for q in [0, 2]]
        clipped = [min(1, weight) for weight in weights]
        print("V", baseline, "ideal ratio", weights[1] / weights[0],
              "capped ratio", clipped[1] / clipped[0])
    print("Expected ideal ratio exp(2); caps give exp(1.6) or 1.")


if __name__ == "__main__":
    main()

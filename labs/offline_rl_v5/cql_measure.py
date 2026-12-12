"""O3: finite penalty gradients and a constant-Q integral; no optimizer loop."""
from math import exp, log


def logsumexp(values):
    maximum = max(values)
    return maximum + log(sum(exp(x - maximum) for x in values))


def penalty(values, behavior):
    return logsumexp(values) - sum(p * q for p, q in zip(behavior, values))


def main():
    values, behavior = [2, 5, 1], [1, 0, 0]
    normalizer = sum(exp(q - max(values)) for q in values)
    probabilities = [exp(q - max(values)) / normalizer for q in values]
    print("Penalty gradient:", [p - b for p, b in zip(probabilities, behavior)])
    print("Original / shifted penalty:", penalty(values, behavior),
          penalty([q + 100 for q in values], behavior))
    for absent_score in [-2, -10]:
        print("Penalty (0,0,absent) with beta=(.5,.5,0):",
              penalty([0, 0, absent_score], [0.5, 0.5, 0]))
    print("Limit as absent score -> -infinity:", log(2))
    proposal_density = 0.5  # Uniform on an interval of length 2; Q(a)=0.
    corrected_integral = exp(0) / proposal_density
    print("Correct integral / uncorrected proposal mean:", corrected_integral, exp(0))
    print("Correct log-integral:", log(corrected_integral), "= log(2), not zero.")


if __name__ == "__main__":
    main()

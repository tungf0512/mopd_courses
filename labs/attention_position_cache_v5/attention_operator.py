"""AT1: finite row arithmetic; no model or attention backend is imported."""
from math import exp, log


def attention(scores, values, allowed=None):
    if len(scores) != len(values):
        raise ValueError('Scores and scalar values must have equal lengths')
    if allowed is None:
        allowed = [True] * len(scores)
    if len(allowed) != len(scores):
        raise ValueError('Visibility length differs from scores')
    active = [i for i, keep in enumerate(allowed) if keep]
    if not active:
        raise ValueError('Empty attention row: this toy chooses an explicit error')
    maximum = max(scores[i] for i in active)
    mass = [exp(scores[i] - maximum) if allowed[i] else 0.0
            for i in range(len(scores))]
    denominator = sum(mass)
    weights = [x / denominator for x in mass]
    return weights, sum(p * v for p, v in zip(weights, values))


def main():
    scores, values = [0.0, log(3)], [0.0, 2.0]
    print('weights/output (analytic: [1/4,3/4],1.5):', attention(scores, values))
    print('row shift +7:', attention([x + 7 for x in scores], values))
    print('colder, scores doubled:', attention([2 * x for x in scores], values))
    print('only first key visible:', attention(scores, values, [True, False]))
    print('output projection times -2 leaves original hull:', -2 * 1.5)
    print('All-masked policy is an explicit error, not a uniform fallback.')


if __name__ == '__main__':
    main()

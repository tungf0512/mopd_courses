"""Fixed-prefix pooling versus fixed-teacher sequence mixture on exact fixtures."""
from itertools import product
from math import exp, inf, isclose, isfinite, log


def normalized(values):
    if not values or any(not isfinite(v) or v < 0 for v in values):
        raise ValueError('Finite nonnegative probabilities required')
    if not isclose(sum(values), 1.0, rel_tol=0.0, abs_tol=1e-12):
        raise ValueError('Probabilities must sum to one')


def pooling(teachers, weights):
    normalized(weights)
    if not teachers or len(teachers) != len(weights) or len({len(q) for q in teachers}) != 1:
        raise ValueError('Aligned teachers and weights required')
    for q in teachers:
        normalized(q)
    active = [(q, w) for q, w in zip(teachers, weights) if w > 0]
    arithmetic = [sum(w * q[j] for q, w in active) for j in range(len(teachers[0]))]
    logmass = [sum(w * log(q[j]) for q, w in active) if all(q[j] > 0 for q, w in active) else -inf
               for j in range(len(arithmetic))]
    maximum = max(logmass)
    if maximum == -inf:
        return {'arithmetic': arithmetic, 'geometric': None, 'reason': 'Empty common support'}
    unnormalized = [exp(value - maximum) for value in logmass]
    total = sum(unnormalized)
    return {'arithmetic': arithmetic, 'geometric': [v / total for v in unnormalized]}


def posterior(weights, prefix_likelihoods):
    normalized(weights)
    if len(weights) != len(prefix_likelihoods) or any(not isfinite(v) or not 0 <= v <= 1 for v in prefix_likelihoods):
        raise ValueError('One finite likelihood in [0,1] per teacher required')
    joint = [w * p for w, p in zip(weights, prefix_likelihoods)]
    if sum(joint) == 0:
        raise ValueError('The mixture assigns zero probability to this prefix')
    return [v / sum(joint) for v in joint]


def main():
    print('two positive teachers', pooling([[0.9, 0.1], [0.2, 0.8]], [0.5, 0.5]))
    print('disjoint teachers', pooling([[1.0, 0.0], [0.0, 1.0]], [0.5, 0.5]))
    for pair in product('AB', repeat=2):
        word = ''.join(pair)
        whole = 0.5 if word in ('AA', 'BB') else 0.0
        print(word, 'fixed teacher for sequence:', whole, 'fixed .5/.5 token mixture:', 0.25)
    print('teacher posterior after A:', posterior([0.5, 0.5], [1.0, 0.0]))
    print('Targets and mixture granularity are specified fixtures, not a measured routing result.')


if __name__ == '__main__':
    main()

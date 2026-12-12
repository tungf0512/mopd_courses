"""HF2: finite symmetric-noise and score-gauge examples; no RM is fitted."""
from math import exp


def sigmoid(x):
    return 1 / (1 + exp(-x)) if x >= 0 else exp(x) / (1 + exp(x))


def flip_probability(p, error):
    return error + (1 - 2 * error) * p


if __name__ == '__main__':
    for error in (.1, .5):
        print('p=.8, symmetric flip error / observed probability:', error, flip_probability(.8, error))
    # Observed comparisons A/B and C/D do not connect the two components.
    scores = {'A': 1., 'B': 0., 'C': 1., 'D': 0.}
    shifted = {key: value + (10. if key in {'C', 'D'} else 0.) for key, value in scores.items()}
    for label, table in [('original', scores), ('component-shifted', shifted)]:
        print(label, 'P(A>B), P(C>D), unobserved P(A>C):',
              sigmoid(table['A'] - table['B']), sigmoid(table['C'] - table['D']),
              sigmoid(table['A'] - table['C']))
    print('An assumed flip rate is not inferred merely from an observed win proportion.')

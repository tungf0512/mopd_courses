"""AT3: scalar-value online-softmax states; None represents an empty block."""
from math import exp, log


def state(scores, values):
    if len(scores) != len(values):
        raise ValueError('Mismatched block lengths')
    if not scores:
        return None
    maximum = max(scores)
    mass = [exp(x - maximum) for x in scores]
    return maximum, sum(mass), sum(w * v for w, v in zip(mass, values))


def merge(left, right):
    if left is None:
        return right
    if right is None:
        return left
    ma, la, ua = left
    mb, lb, ub = right
    maximum = max(ma, mb)
    a, b = exp(ma - maximum), exp(mb - maximum)
    return maximum, a * la + b * lb, a * ua + b * ub


def normalize(item):
    if item is None:
        raise ValueError('No visible key in the entire row')
    maximum, mass, numerator = item
    return numerator / mass, maximum + log(mass)


def main():
    first = state([0.0], [0.0])
    second = state([log(3)], [2.0])
    print('blocks:', first, second)
    print('merged output/logsumexp (analytic 1.5,ln4):', normalize(merge(first, second)))
    print('dense state:', normalize(state([0, log(3)], [0, 2])))
    print('wrong mean of normalized outputs:', (normalize(first)[0] + normalize(second)[0]) / 2)
    print('empty block contributes no mass:', normalize(merge(None, second)))
    print('No kernel, dropout, backward or speed benchmark is executed here.')


if __name__ == '__main__':
    main()

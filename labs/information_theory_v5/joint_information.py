"""IT2: exact finite joint masses; entropy uses logs,not an MI estimator."""
from fractions import Fraction as F
from math import log2


def projected_entropy(rows, axes):
    mass = {}
    for values, probability in rows:
        key = tuple(values[i] for i in axes)
        mass[key] = mass.get(key, F(0)) + probability
    return -sum(float(p) * log2(p) for p in mass.values() if p)


def main():
    xor = [((x, y, x ^ y), F(1, 4)) for x in [0, 1] for y in [0, 1]]
    h = lambda axes: projected_entropy(xor, axes)
    print('I(X;Z),XOR:', h((0,)) + h((2,)) - h((0, 2)))
    conditional = h((0, 1)) + h((2, 1)) - h((1,)) - h((0, 2, 1))
    print('I(X;Z|Y),XOR (analytic1bit):', conditional)
    copy = [((0, 0), F(1, 2)), ((1, 1), F(1, 2))]
    print('copy H(X,Y):', projected_entropy(copy, (0, 1)))
    rare = [((0, 0), F(3, 4)), ((1, 0), F(1, 8)), ((1, 1), F(1, 8))]
    marginal = projected_entropy(rare, (1,))
    conditional_mean = projected_entropy(rare, (0, 1)) - projected_entropy(rare, (0,))
    print('rare-group H(Y),H(Y|X),H(Y|X=1):', marginal, conditional_mean, 1)
    print('Average conditioning inequality is not a pointwise inequality for every x.')


if __name__ == '__main__':
    main()

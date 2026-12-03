"""PE1: finite algebra of absolute/sinusoidal/bias schemes; not a trained model."""
from math import cos, sin, log, exp


def softmax(scores):
    maximum = max(scores)
    mass = [exp(x - maximum) for x in scores]
    return [x / sum(mass) for x in mass]


def sinusoid(position, frequency):
    return sin(position * frequency), cos(position * frequency)


def main():
    xi, pi, xj, pj = 2, 1, 3, 4
    terms = [xi * xj, xi * pj, pi * xj, pi * pj]
    print('absolute four terms:', terms, 'sum:', sum(terms))
    print('direct score:', (xi + pi) * (xj + pj))
    first, second = sinusoid(2, .3), sinusoid(5, .3)
    print('position-only dot:', sum(a * b for a, b in zip(first, second)))
    print('cos(offset*frequency):', cos((2 - 5) * .3))
    distances = [0, 1, 2]
    bias = [-log(2) * distance for distance in distances]
    print('ALiBi equal-content weights (analytic 4/7,2/7,1/7):', softmax(bias))
    print('far content score +4:', softmax([bias[0], bias[1], bias[2] + 4]))
    print('Algebraic positions beyond training do not certify long-context quality.')


if __name__ == '__main__':
    main()

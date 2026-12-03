"""KT1: KTO sigmoid utility versus BCE, with a detached reference point."""
from math import exp, isfinite, log1p


def sigmoid(x):
    if x >= 0:
        return 1 / (1 + exp(-x))
    e = exp(x)
    return e / (1 + e)


def kto(d, point, desirable, beta=1.0, weight=1.0):
    if type(desirable) is not bool:
        raise ValueError('desirable is a binary rubric label, not a pair rank.')
    if not all(isfinite(v) for v in (d, point, beta, weight)) or beta <= 0 or weight <= 0:
        raise ValueError('Require finite values and positive beta/weight.')
    s = beta * (d-point)
    sign = -1 if desirable else 1
    loss = weight * sigmoid(sign*s)
    derivative = sign * weight * beta * sigmoid(s) * sigmoid(-s)
    return loss, derivative  # derivative wrt d, holding point fixed


def desirable_bce(d):
    return max(-d, 0) + log1p(exp(-abs(d))), -sigmoid(-d)


def main():
    for d in (-10.0, 0.0, 10.0):
        print('d', d, 'KTO desirable', kto(d, 0, True), 'undesirable', kto(d, 0, False))
        print('BCE desirable', desirable_bce(d))
    print('point shift', kto(0.5, 0.0, True), kto(0.5, 0.5, True))
    print('class weight', kto(0.0, 0.0, True, weight=9.0))
    # The dynamic point is detached per update; this is not a total policy gradient.


if __name__ == '__main__':
    main()

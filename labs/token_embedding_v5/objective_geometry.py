"""EM2: negative-sampling population scalar and metric/basis fixtures."""
from math import exp, isfinite, log, log1p, sqrt


def dot(a, b):
    if not a or len(a) != len(b) or not all(isfinite(v) for v in (*a, *b)):
        raise ValueError('Matched finite nonempty vectors required.')
    return sum(x*y for x, y in zip(a, b))


def cosine(a, b):
    denominator = sqrt(dot(a, a)*dot(b, b))
    if denominator == 0:
        raise ValueError('Cosine requires nonzero vectors.')
    return dot(a, b)/denominator


def softplus(x):
    return max(x, 0)+log1p(exp(-abs(x)))


def negative_sampling_scalar(score, p, q, negatives):
    if not all(isfinite(v) for v in (score, p, q)) or not 0 < p <= 1 or not 0 < q <= 1:
        raise ValueError('Finite score and positive data/noise probabilities required.')
    if type(negatives) is not int or negatives <= 0:
        raise ValueError('Positive integer negative-sample count required.')
    e = exp(-abs(score)); sigmoid = 1/(1+e) if score >= 0 else e/(1+e)
    return p*softplus(-score)+negatives*q*softplus(score), (p+negatives*q)*sigmoid-p


def main():
    p, q, k = 0.5, 0.25, 4
    optimum = log(p/(k*q))
    print('scalar optimum / loss / derivative:', optimum, negative_sampling_scalar(optimum, p, q, k))
    query, a, b = [1, 0], [2, 2], [0.9, 0]
    print('A/B dot:', dot(query, a), dot(query, b), 'A/B cosine:', cosine(query, a), cosine(query, b))
    u1, u2, v = [1, 0], [1, 1], [2, 3]
    transformed = lambda u: [10*u[0], u[1]]
    v_inverse = [v[0]/10, v[1]]
    print('input cosine before/after:', cosine(u1, u2), cosine(transformed(u1), transformed(u2)))
    print('cross-table logits before/after:', dot(u2, v), dot(transformed(u2), v_inverse))
    # The basis invariance concerns an untied dot-product model, not arbitrary Transformer architectures.


if __name__ == '__main__':
    main()

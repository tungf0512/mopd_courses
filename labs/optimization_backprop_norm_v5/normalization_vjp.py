"""NM2: analytic centered/RMS VJPs with declared group/affine sharing."""
from math import isfinite, sqrt


def norm_vjp(x, upstream, gamma, epsilon, centered):
    if not x or len(x) != len(upstream) or len(x) != len(gamma):
        raise ValueError('Matched nonempty vectors required.')
    if not all(isfinite(v) for v in (*x, *upstream, *gamma, epsilon)) or epsilon < 0:
        raise ValueError('Finite coordinates and nonnegative epsilon required.')
    d = len(x)
    mean = sum(x)/d if centered else 0
    core = [v-mean for v in x]
    denominator = sqrt(sum(v*v for v in core)/d+epsilon)
    if denominator == 0:
        raise ValueError('Zero-denominator fixture is undefined.')
    z = [v/denominator for v in core]
    q = [a*b for a, b in zip(upstream, gamma)]
    q_mean = sum(q)/d if centered else 0
    qz_mean = sum(a*b for a, b in zip(q, z))/d
    dx = [(a-q_mean-b*qz_mean)/denominator for a, b in zip(q, z)]
    return {'z': z, 'dx': dx, 'dgamma': [a*b for a, b in zip(upstream, z)], 'dbeta': list(upstream)}


def main():
    for centered in [True, False]:
        for epsilon in [0, 3]:
            print('centered / eps / VJP:', centered, epsilon, norm_vjp([1, 3], [1, 0], [1, 1], epsilon, centered))
    print('constant input,finite epsilon:', norm_vjp([2, 2], [1, 0], [1, 1], 1, True))
    print('singleton centered core:', norm_vjp([2], [1], [1], 1, True))
    print('BN eval: fixed variance1,epsilon0,gamma1,input derivative:', [1, 0])
    # The same centered formula applies to a BN training channel group; APIs can impose extra size rules.


if __name__ == '__main__':
    main()

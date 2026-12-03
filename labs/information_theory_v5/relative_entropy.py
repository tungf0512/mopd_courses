"""IT4: normalized finite PMFs,zero-support conventions and TV; no clipping."""
from math import inf, isclose, log, sqrt


def kl(p, q):
    if len(p) != len(q) or any(x < 0 for x in p + q):
        raise ValueError('Matched nonnegative PMFs required')
    if not isclose(sum(p), 1) or not isclose(sum(q), 1):
        raise ValueError('Normalized PMFs required')
    if any(a > 0 and b == 0 for a, b in zip(p, q)):
        return inf
    return sum(a * (log(a) - log(b)) for a, b in zip(p, q) if a > 0)


def main():
    p, q = [.75, .25], [.5, .5]
    print('per-coordinate KL terms:', [a * log(a / b) for a, b in zip(p, q)])
    divergence = kl(p, q)
    tv = sum(abs(a - b) for a, b in zip(p, q)) / 2
    print('KL,TV,Pinsker upper bound on TV:', divergence, tv, sqrt(divergence / 2))
    print('point-to-uniform / reverse:', kl([1, 0], [.5, .5]), kl([.5, .5], [1, 0]))
    print('Jensen ratio mass over support p=point:', .5, '(not1)')
    print('A constant common output channel maps any pair to the same point mass:KL0.')


if __name__ == '__main__':
    main()

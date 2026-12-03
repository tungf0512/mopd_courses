"""SD2: supplied uniforms only. No Monte Carlo or random generator is run."""
from fractions import Fraction as F
from math import isfinite, log


def cdf_pick(weights, uniform):
    if not weights or any(w < 0 for w in weights) or sum(weights) <= 0:
        raise ValueError('Need nonnegative finite toy weights with positive sum')
    # The caller supplies Fractions, so endpoints/CDF are exact in this toy.
    if not F(0) <= uniform < F(1):
        raise ValueError('CDF uniform must lie in [0,1)')
    threshold = uniform * sum(weights)
    cumulative = F(0)
    for index, weight in enumerate(weights):
        cumulative += weight
        if threshold < cumulative:
            return index
    raise ArithmeticError('CDF did not cover supplied uniform')


def gumbel_pick(logits, uniforms, temperature=1.0):
    if len(logits) != len(uniforms) or not logits or temperature <= 0:
        raise ValueError('Mismatched inputs or nonpositive temperature')
    if any(not isfinite(z) for z in logits) or any(not 0 < u < 1 for u in uniforms):
        raise ValueError('Finite logits and open-interval uniforms required')
    noises = [-log(-log(u)) for u in uniforms]
    scores = [z / temperature + g for z, g in zip(logits, noises)]
    return max(range(len(scores)), key=lambda i: (scores[i], -i)), scores


def main():
    weights = [F(1, 5), F(3, 10), F(1, 2)]
    for uniform in [F(0), F(1, 10), F(1, 5), F(1, 4), F(9, 10)]:
        print('supplied uniform/index:', uniform, cdf_pick(weights, uniform))
    print('zero-mass first token at u0:', cdf_pick([F(0), F(1)], F(0)))
    for temperature in [0.5, 1.0, 2.0]:
        print('Gumbel fixed-noise scores/index,not a frequency estimate:',
              temperature, gumbel_pick([log(.2), log(.3), log(.5)], [.7, .2, .8], temperature))
    print('Independent two-draw mass for AA at p(A)=1/2:', F(1, 4))
    print('Without replacement forbids AA; it is a different law.')


if __name__ == '__main__':
    main()

"""SD7: finite exact probability accounting, not a sampler or engine benchmark."""
from fractions import Fraction as F


def corrected_mass(proposal, target):
    if len(proposal) != len(target) or not proposal:
        raise ValueError('Matched finite vectors required')
    if any(p < 0 for p in proposal + target) or sum(proposal) != 1 or sum(target) != 1:
        raise ValueError('Normalized nonnegative Fraction vectors required')
    accepted = [min(p, q) for p, q in zip(proposal, target)]
    acceptance = sum(accepted)
    residual_mass = [max(F(0), q - p) for p, q in zip(proposal, target)]
    residual = [r / (1 - acceptance) for r in residual_mass] if acceptance < 1 else None
    result = [a + r for a, r in zip(accepted, residual_mass)]
    return acceptance, accepted, residual, result


def expected_tokens(acceptance, draft_count):
    return sum(acceptance**i for i in range(draft_count + 1))


def main():
    proposal, target = [F(3, 5), F(3, 10), F(1, 10)], [F(1, 5), F(3, 10), F(1, 2)]
    print('alpha,accepted mass,residual,final mass:', corrected_mass(proposal, target))
    print('proposal zero support example:', corrected_mass([F(1), F(0)], [F(0), F(1)]))
    print('identical distributions need no residual:', corrected_mass(target, target))
    expected = expected_tokens(F(1, 2), 2)
    round_cost = 2 * F(1, 5) + F(3, 2) + F(1, 10)
    print('tokens/round:', expected, 'round cost:', round_cost, 'speed ratio toy:', expected / round_cost)
    print('EOS/cap/history dependence and real costs require their own protocol.')
    print('No Monte Carlo,cache mutation or speculative backend call is performed.')


if __name__ == '__main__':
    main()

"""Piecewise scalar PPO geometry; no optimizer, autograd or model calls."""
from math import isfinite, log


def clipped_term(ratio, advantage, epsilon=0.2):
    if not all(isfinite(v) for v in (ratio, advantage, epsilon)) or ratio <= 0 or not 0 < epsilon < 1:
        raise ValueError('Finite positive ratio and epsilon in (0,1) required')
    lower, upper = 1 - epsilon, 1 + epsilon
    # Refuse nonzero-A kinks; derivative conventions exactly there vary.
    if advantage != 0 and ratio == (upper if advantage > 0 else lower):
        raise ValueError('Use a point away from the piecewise kink')
    flat = (advantage > 0 and ratio > upper) or (advantage < 0 and ratio < lower)
    value = min(ratio * advantage, min(max(ratio, lower), upper) * advantage)
    derivative = 0.0 if flat else advantage
    return {'value': value, 'dvalue_dratio': derivative,
            'dvalue_dlogratio': ratio * derivative,
            'outside_interval': ratio < lower or ratio > upper, 'flat_by_clip': flat}


def two_action_objective(first_probability, baseline):
    if not isfinite(first_probability) or not 0 < first_probability < 1:
        raise ValueError('Interior probability required')
    # Old probabilities [.5,.5], fixed rewards [2,0].
    ratios = [2 * first_probability, 2 * (1 - first_probability)]
    terms = [clipped_term(r, a) for r, a in zip(ratios, [2 - baseline, -baseline])]
    value = 0.5 * sum(t['value'] for t in terms)
    derivative = terms[0]['dvalue_dratio'] - terms[1]['dvalue_dratio']
    kl_old_new = 0.5 * log(0.5 / first_probability) + 0.5 * log(0.5 / (1 - first_probability))
    return {'clipped_objective': value, 'dobjective_dfirst_probability': derivative,
            'kl_old_to_new': kl_old_new, 'terms': terms}


def main():
    for a in [1.0, -1.0]:
        for r in [0.7, 1.0, 1.3]:
            print('A / ratio / term:', a, r, clipped_term(r, a))
    for probability in [0.7, 0.9, 0.99, 0.9999]:
        print('plateau:', probability, two_action_objective(probability, 1.0))
    for baseline in [1.0, 2.5]:
        print('baseline:', baseline, two_action_objective(0.7, baseline))
    print('Schedules and shared neural parameters are not simulated by this scalar fixture.')


if __name__ == '__main__':
    main()

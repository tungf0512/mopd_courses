"""Repeated-pair likelihood and declared symmetric-noise algebra; no judge or training."""
from math import exp, isclose, isfinite, log, log1p


def softplus(value):
    if not isfinite(value):
        raise ValueError('Finite margin required')
    return max(value, 0) + log1p(exp(-abs(value)))


def soft_label_loss(margin, target):
    if not isfinite(target) or not 0 <= target <= 1:
        raise ValueError('Target probability in [0,1] required')
    return target * softplus(-margin) + (1 - target) * softplus(margin)


def validate_noise(epsilon):
    if not isfinite(epsilon) or not 0 <= epsilon < .5:
        raise ValueError('Symmetric flip rate must be in [0,.5)')


def observed_probability(clean_probability, epsilon):
    validate_noise(epsilon)
    if not isfinite(clean_probability) or not 0 <= clean_probability <= 1:
        raise ValueError('Clean probability in [0,1] required')
    return epsilon + (1 - 2 * epsilon) * clean_probability


def corrected_loss(margin, observed_label, epsilon):
    validate_noise(epsilon)
    if observed_label not in (0, 1):
        raise ValueError('Binary label in fixed A/B orientation required')
    normal = soft_label_loss(margin, observed_label)
    flipped = soft_label_loss(margin, 1 - observed_label)
    return ((1 - epsilon) * normal - epsilon * flipped) / (1 - 2 * epsilon)


def pair_optimum(preference_rate, reference, beta):
    if not isfinite(preference_rate) or not 0 < preference_rate < 1 or len(reference) != 2:
        raise ValueError('Interior preference rate and two reference probabilities required')
    if any(not isfinite(p) or p <= 0 for p in reference) or not isclose(sum(reference), 1.0, rel_tol=0, abs_tol=1e-12):
        raise ValueError('Positive normalized reference required')
    if not isfinite(beta) or beta <= 0:
        raise ValueError('beta>0 required')
    margin = log(preference_rate) - log1p(-preference_rate)
    policy_logodds = log(reference[0]) - log(reference[1]) + margin / beta
    if policy_logodds >= 0:
        first = 1 / (1 + exp(-policy_logodds))
    else:
        numerator = exp(policy_logodds)
        first = numerator / (1 + numerator)
    return {'margin': margin, 'policy': [first, 1 - first]}


def main():
    for beta in [.5, 1., 2.]:
        print('three wins / one loss:', beta, pair_optimum(.75, [.5, .5], beta))
    epsilon = .1
    print('clean probability .8 -> observed:', observed_probability(.8, epsilon))
    for margin in [-2., 0., 2., 10.]:
        corrected_positive = corrected_loss(margin, 1, epsilon)
        expected_corrected_given_clean_win = ((1 - epsilon) * corrected_positive
                                              + epsilon * corrected_loss(margin, 0, epsilon))
        print('margin:', margin, 'soft-target .9 loss:', soft_label_loss(margin, .9),
              'corrected observed-win loss:', corrected_positive,
              'expected corrected given clean win:', expected_corrected_given_clean_win,
              'clean win loss:', softplus(-margin))
    print('three .8 cycle edges require score gaps summing to:', 3 * log(4), 'but scalar differences around a cycle sum to 0')
    print('Noise rate and data-generating assumptions are given fixtures, not estimated facts about a dataset.')


if __name__ == '__main__':
    main()

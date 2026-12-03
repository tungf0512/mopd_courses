"""Stable pair loss and analytic first derivatives; no framework autodiff or updates."""
from math import exp, isfinite, log, log1p


def sigmoid(value):
    if not isfinite(value):
        raise ValueError('Finite sigmoid input required')
    if value >= 0:
        return 1 / (1 + exp(-value))
    numerator = exp(value)
    return numerator / (1 + numerator)


def softplus(value):
    if not isfinite(value):
        raise ValueError('Finite softplus input required')
    return max(value, 0) + log1p(exp(-abs(value)))


def pair_statistics(policy_logps, reference_logps, beta):
    values = [*policy_logps, *reference_logps]
    if len(policy_logps) != 2 or len(reference_logps) != 2 or any(not isfinite(v) or v > 0 for v in values):
        raise ValueError('Two finite nonpositive selected sequence log-probs per model required')
    # beta=0 is intentionally allowed to illustrate the constant-loss limit.
    if not isfinite(beta) or beta < 0:
        raise ValueError('Finite beta>=0 required; standard DPO uses beta>0')
    delta = (policy_logps[0] - reference_logps[0]) - (policy_logps[1] - reference_logps[1])
    margin = beta * delta
    probability = sigmoid(margin)
    coefficient = beta * sigmoid(-margin)
    return {'logratio_gap': delta, 'margin': margin, 'preference_probability': probability,
            'loss': softplus(-margin), 'gradient_wrt_margin': -sigmoid(-margin),
            'gradient_wrt_two_policy_logps': [-coefficient, coefficient],
            'curvature_wrt_gap': beta * beta * probability * (1 - probability)}


def categorical_logits_gradient(size, chosen, rejected, coefficient):
    if not 0 <= chosen < size or not 0 <= rejected < size or not isfinite(coefficient):
        raise ValueError('Valid complete-action coordinates and finite coefficient required')
    result = [0.0] * size
    result[chosen] -= coefficient
    result[rejected] += coefficient
    return result


def main():
    for beta in [0.0, 0.1, 1.0, 2.0]:
        print('fixed delta=3, beta:', beta, pair_statistics([-2.0, -4.0], [-3.0, -2.0], beta))
    print('actor=reference:', pair_statistics([-2.0, -3.0], [-2.0, -3.0], 0.1))
    coefficient = 0.1 / 2
    print('uniform three complete actions, one pair:', categorical_logits_gradient(3, 0, 1, coefficient))
    print('identical candidate event:', categorical_logits_gradient(3, 0, 0, coefficient))
    print('Log-prob partial derivatives are not monotonic-likelihood guarantees for shared neural weights.')


if __name__ == '__main__':
    main()

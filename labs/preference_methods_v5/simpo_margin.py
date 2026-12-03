"""SP1: base sigmoid SimPO only; no smoothing, hinge or auxiliary SFT."""
from math import exp, isfinite, log1p


def sigmoid(x):
    if x >= 0:
        return 1 / (1 + exp(-x))
    e = exp(x)
    return e / (1 + e)


def softplus(x):
    return max(x, 0) + log1p(exp(-abs(x)))


def simpo(mean_w, mean_l, beta, gamma):
    if not all(isfinite(v) for v in (mean_w, mean_l, beta, gamma)) or beta <= 0 or gamma < 0:
        raise ValueError('Use finite scores, beta > 0 and gamma >= 0.')
    if mean_w > 0 or mean_l > 0:
        raise ValueError('Mean log-probabilities cannot be positive.')
    gap = mean_w - mean_l
    margin = beta * gap - gamma
    coefficient = beta * sigmoid(-margin)
    return {'raw_reward_gap': beta*gap, 'shifted_margin': margin,
            'loss': softplus(-margin), 'd_loss_d_gap': -coefficient,
            'gamma_beta_ratio': gamma/beta}


def main():
    beta, gamma = 2.0, 0.6
    result = simpo(-1.0, -1.4, beta, gamma)
    print('worked example', result)
    coefficient = -result['d_loss_d_gap']
    print('chosen/rejected per-token derivatives (lengths 2/4)', -coefficient/2, coefficient/4)
    print('at target margin', simpo(-1.0+gamma/beta, -1.0, beta, gamma))
    print('beyond target', simpo(-0.1, -1.1, beta, gamma))
    print('same positive shift in both orientations at tie', 2*sigmoid(-gamma))
    # A sum below one shows these two shifted scores are not complementary probabilities.
    # Derivatives are in score coordinates, not guaranteed changes in neural probabilities.


if __name__ == '__main__':
    main()

"""Bradley-Terry pair arithmetic and calibration fixture, not a trained neural RM."""
from math import exp, isfinite, log, log1p


def sigmoid(value):
    if not isfinite(value):
        raise ValueError('Finite margin required')
    return 1 / (1 + exp(-value)) if value >= 0 else exp(value) / (1 + exp(value))


def pair_loss_and_gradient(margin, target):
    if not isfinite(margin) or not isfinite(target) or not 0 <= target <= 1:
        raise ValueError('Finite margin and target in [0,1] required')
    # Algebraically softplus(margin) - target*margin, avoiding large cancellation.
    loss = max(margin, 0) * (1 - target) + max(-margin, 0) * target + log1p(exp(-abs(margin)))
    derivative = sigmoid(margin) - target
    return loss, derivative


def calibration_fixture(probability, labels):
    if not 0 < probability < 1 or not labels or any(z not in (0, 1) for z in labels):
        raise ValueError('Interior probability and binary labels required')
    margin = log(probability) - log1p(-probability)
    return {'accuracy': sum((probability >= 0.5) == bool(z) for z in labels) / len(labels),
            'nll': sum(pair_loss_and_gradient(margin, z)[0] for z in labels) / len(labels),
            'brier': sum((probability - z) ** 2 for z in labels) / len(labels)}


def main():
    labels = [1] * 8 + [0] * 2
    print('empirical MLE logit:', log(4))
    for probability in (0.8, 0.99):
        print('predicted pair probability', probability, calibration_fixture(probability, labels))
    for scores in ((2, 1), (12, 11), (4, 2)):
        print('scores', scores, 'pair probability', sigmoid(scores[0] - scores[1]))
    print('d=0, A wins:', pair_loss_and_gradient(0.0, 1.0))
    print('Pair probability predicts this labeling protocol, not absolute truth or utility.')


if __name__ == '__main__':
    main()

"""HF1: supplied population/selection probabilities, not collected human data."""
from math import fsum


def normalize(weights):
    total = fsum(weights)
    if total <= 0:
        raise ValueError('Positive mass is required; weights cannot recover missing support')
    return [w / total for w in weights]


if __name__ == '__main__':
    group_preference = [.9, .2]
    for mixture in ([.5, .5], [.2, .8]):
        aggregate = fsum(w * p for w, p in zip(mixture, group_preference, strict=True))
        print('group mixture / aggregate P(A preferred):', mixture, aggregate)
    prompt_law, acquisition = [.5, .5], [.9, .1]
    selected = normalize([d * a for d, a in zip(prompt_law, acquisition, strict=True)])
    print('selected prompt weights:', selected)
    print('density ratios target/selected:', [d / s for d, s in zip(prompt_law, selected, strict=True)])
    print('Conditional label validity and target-population weighting are separate questions.')

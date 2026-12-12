"""W1: supplied finite laws; no learned model or environment is executed."""
from math import fsum


def normalize(weights):
    total = fsum(weights)
    if total <= 0:
        raise ValueError('Observation has zero probability under the supplied law')
    return [x / total for x in weights]


def mixture_moments(means, variances):
    mean = fsum(means) / len(means)
    within = fsum(variances) / len(variances)
    between = fsum((x - mean) ** 2 for x in means) / len(means)
    return mean, within, between, within + between


if __name__ == '__main__':
    # Hidden direction L/R: prior .5/.5; observed cue likelihood .9/.1.
    belief = normalize([.5 * .9, .5 * .1])
    print('posterior direction belief:', belief)
    print('mean / within / between / mixture variance:',
          mixture_moments([0., 2.], [1., 1.]))
    # Both candidate next values are supplied, not trained estimates.
    gamma = .9
    candidates = {'A': (1., 10.), 'B': (2., 0.)}
    for action, (reward, tail) in candidates.items():
        print(action, 'reward only:', reward, 'with tail:', reward + gamma * tail)
    print('A hidden variable omitted by an encoder can still matter for control.')

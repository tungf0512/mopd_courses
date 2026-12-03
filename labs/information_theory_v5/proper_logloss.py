"""IT3: fixed-target log-loss/gradient identities; no autograd or fitting."""
from math import log


def cross_entropy(target, prediction):
    return -sum(p * log(q) for p, q in zip(target, prediction) if p)


def logit_gradient(weights, prediction):
    mass = sum(weights)
    return [mass * q - t for q, t in zip(prediction, weights)]


def main():
    target, prediction = [.75, .25], [.5, .5]
    entropy = cross_entropy(target, target)
    ce = cross_entropy(target, prediction)
    print('H,CE,KL nats:', entropy, ce, ce - entropy)
    print('normalized-target logit gradient:', logit_gradient(target, prediction))
    print('unnormalized weights[2,0] gradient:', logit_gradient([2, 0], prediction))
    print('q-target would be wrong for mass2:', [q - t for q, t in zip(prediction, [2, 0])])
    print('At learned target=prediction,CE=H(target) can vary while KL(target||target)=0.')
    print('Categorical classes and factorized Bernoulli labels need different event spaces.')


if __name__ == '__main__':
    main()

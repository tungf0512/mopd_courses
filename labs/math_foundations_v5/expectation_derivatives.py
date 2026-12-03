"""CA3: exact finite sums and analytic boundary/moment identities; no autograd."""
from math import exp, isfinite


def sigmoid(x):
    if not isfinite(x):
        raise ValueError('A finite parameter is required.')
    e = exp(-abs(x))
    return 1/(1+e) if x >= 0 else e/(1+e)


def bernoulli_direct_and_score(theta):
    p = sigmoid(theta)
    distribution = [(0, 1-p), (1, p)]
    direct = sum(probability*x for x, probability in distribution)
    score = sum(probability*(theta*x)*(x-p) for x, probability in distribution)
    return direct, score, p+theta*p*(1-p)


def main():
    for theta in [0, 1]:
        print('theta / direct / score / exact derivative of theta sigmoid(theta):', theta, bernoulli_direct_and_score(theta))
    print('Uniform(0,theta), E[X]: interior / upper boundary / total derivative:', -0.5, 1, 0.5)
    print('Uniform reparameterization: E[d(theta epsilon)/dtheta]:', 0.5)
    mu, sigma = 2, 3
    print('Gaussian squared moment / derivatives mu,sigma,log_sigma:', mu*mu+sigma*sigma, 2*mu, 2*sigma, 2*sigma*sigma)
    print('Bernoulli threshold path: fixed-U derivative almost everywhere / derivative of expectation:', 0, 1)
    # These pairs demonstrate why interchange conditions and parameter coordinates matter.


if __name__ == '__main__':
    main()

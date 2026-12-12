"""W2: KL floors, lambda returns and two-hot arithmetic, not Dreamer training."""
from math import copysign, expm1, fsum, log, log1p


def bernoulli_kl(q, p):
    return q * log(q / p) + (1 - q) * log((1 - q) / (1 - p))


def lambda_returns(rewards, next_values, discounts, lam):
    result = []
    tail = next_values[-1]
    for r, value, discount in reversed(list(zip(rewards, next_values, discounts, strict=True))):
        tail = r + discount * ((1 - lam) * value + lam * tail)
        result.append(tail)
    return list(reversed(result))


def symlog(x):
    return copysign(log1p(abs(x)), x)


def symexp(x):
    return copysign(expm1(abs(x)), x)


if __name__ == '__main__':
    kls = [.2, 2.]
    print('KL(q=.8 || p=.2):', bernoulli_kl(.8, .2))
    print('mean of floored KL:', fsum(max(1., x) for x in kls) / 2)
    print('floor of mean KL:', max(1., fsum(kls) / 2))
    print('continuing:', lambda_returns([1., 2.], [.5, 1.], [.9, .9], .5))
    print('last true terminal:', lambda_returns([1., 2.], [.5, 1.], [.9, 0.], .5))
    print('two-hot target 1.25 on support [0,1,2]:', [0., .75, .25])
    print('symlog(3), inverse:', symlog(3.), symexp(symlog(3.)))
    print('These numbers do not select an actor gradient estimator or train RSSM.')

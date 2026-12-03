"""IT5: finite weighted-JS and Bernoulli local quadratic algebra."""
from math import log, sqrt


def entropy(p):
    return -sum(x * log(x) for x in p if x > 0)


def kl(p, q):
    return sum(a * log(a / b) for a, b in zip(p, q) if a > 0)


def js(p, q, weight=.5):
    if not 0 < weight < 1:
        raise ValueError('This toy uses an interior mixture weight')
    mixture = [weight * a + (1 - weight) * b for a, b in zip(p, q)]
    return entropy(mixture) - weight * entropy(p) - (1 - weight) * entropy(q)


def main():
    divergence = js([1, 0], [0, 1])
    print('disjoint symmetric JS / sqrtJS:', divergence, sqrt(divergence))
    print('bound ln2:', log(2))
    p, q = [.75, .25], [.5, .5]
    for weight in [.1, .01, .001]:
        value = js(p, q, weight)
        print('lambda,JS,JS/lambda,KL(p||q):', weight, value, value / weight, kl(p, q))
    for delta in [.1, .01, .001]:
        exact = kl([.5, .5], [.5 + delta, .5 - delta])
        print('delta,exactKL,quadratic2delta²:', delta, exact, 2 * delta**2)
    print('Local smooth geometry does not cover every divergence or support boundary.')


if __name__ == '__main__':
    main()

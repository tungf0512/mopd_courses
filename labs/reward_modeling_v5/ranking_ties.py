"""RM2: ranking event likelihood versus composite pairs; explicit tie outcomes."""
from itertools import permutations
from math import exp, isfinite, log, sqrt


def strengths(scores):
    if not scores or not all(isfinite(v) for v in scores):
        raise ValueError('Finite nonempty score vector required.')
    anchor = max(scores)
    return [exp(v-anchor) for v in scores]


def ranking_probability(scores, order):
    w = strengths(scores)
    if sorted(order) != list(range(len(w))):
        raise ValueError('order must be a full permutation of candidate indices.')
    result = 1.0
    for t, i in enumerate(order[:-1]):
        result *= w[i]/sum(w[j] for j in order[t:])
    return result


def pair_product(scores, order):
    w = strengths(scores)
    if sorted(order) != list(range(len(w))):
        raise ValueError('A full ranking is required.')
    result = 1.0
    for t, i in enumerate(order):
        for j in order[t+1:]:
            result *= w[i]/(w[i]+w[j])
    return result


def ranking_gradient(scores, order):
    w = strengths(scores)
    if sorted(order) != list(range(len(w))):
        raise ValueError('A full ranking is required.')
    gradient = [0.0]*len(w)
    for t, chosen in enumerate(order[:-1]):
        total = sum(w[j] for j in order[t:])
        for j in order[t:]:
            gradient[j] += w[j]/total
        gradient[chosen] -= 1
    return gradient


def davidson(a, b, nu):
    if not isfinite(nu) or nu < 0:
        raise ValueError('nu is finite and nonnegative, in the 2*nu convention.')
    u, v = strengths([a, b])
    tie = 2*nu*sqrt(u*v)
    total = u+v+tie
    return u/total, v/total, tie/total


def main():
    scores = [log(3), log(2), 0.0]
    print('PL / composite pair product:', ranking_probability(scores, (0, 1, 2)), pair_product(scores, (0, 1, 2)))
    print('PL sum over six rankings:', sum(ranking_probability(scores, p) for p in permutations(range(3))))
    print('PL NLL score gradient:', ranking_gradient(scores, (0, 1, 2)))
    print('Davidson A/B/tie at equal scores:', davidson(0, 0, 1))
    # Illustrative finite scores only; no MLE/training is performed.


if __name__ == '__main__':
    main()

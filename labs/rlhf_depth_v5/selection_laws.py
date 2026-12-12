"""HF5: acceptance laws and prompt coverage with supplied probabilities."""
from math import exp, fsum, log


if __name__ == '__main__':
    d, acceptance = [.5, .5], [.9, .1]
    kept = [x * a for x, a in zip(d, acceptance, strict=True)]
    print('prompt law after single-draw filtering:', [v / fsum(kept) for v in kept])
    print('expected IID calls for one accepted sample per prompt:', [1 / a for a in acceptance])
    print('failure probability with retry cap 3:', [(1 - a) ** 3 for a in acceptance])
    q, rewards, beta = [.5, .5], [0., log(3.)], 1.
    ceiling = max(rewards)
    a = [exp((r - ceiling) / beta) for r in rewards]
    weights = [p * accept for p, accept in zip(q, a, strict=True)]
    print('exact rejection accept probabilities:', a)
    print('overall acceptance / conditional P(B):', fsum(weights), weights[1] / fsum(weights))
    print('always-high-scoring wrong candidate exposure, epsilon=.01,N=100:', 1 - .99 ** 100)
    print('Hard threshold, best-of-N and exact exponential rejection are different procedures.')

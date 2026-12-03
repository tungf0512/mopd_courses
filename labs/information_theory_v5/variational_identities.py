"""IT6: exact finite sums for exponential tilt/ELBO; no variational training."""
from math import exp, log


def kl(p, q):
    return sum(a * log(a / b) for a, b in zip(p, q) if a)


def main():
    base, scores = [.5, .5], [log(3), 0]
    unnormalized = [q * exp(f) for q, f in zip(base, scores)]
    partition = sum(unnormalized)
    tilted = [x / partition for x in unnormalized]
    variational_value = sum(p * f for p, f in zip(tilted, scores)) - log(partition)
    print('Z,tilted,value,KL:', partition, tilted, variational_value, kl(tilted, base))
    prior, likelihood = [.5, .5], [.8, .2]
    joint = [p * likelihood_i for p, likelihood_i in zip(prior, likelihood)]
    evidence = sum(joint)
    posterior = [mass / evidence for mass in joint]
    for approximation in [prior, posterior]:
        elbo = sum(v * log(j / v) for v, j in zip(approximation, joint))
        gap = kl(approximation, posterior)
        print('v,ELBO,KL-to-posterior,log evidence:', approximation, elbo, gap, log(evidence))
    print('Population identities with finite sums are not guarantees for fitted neural bounds.')


if __name__ == '__main__':
    main()

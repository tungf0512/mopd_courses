"""One-context finite expectations; no sequential DR implementation or fitted models."""
mu, pi, reward = [.8, .2], [.5, .5], [0.0, 2.0]


def expected_dr(model, propensity):
    if any(m <= 0 for m in propensity):
        raise ValueError("Positive behavior propensities in this complete-support toy")
    direct = sum(p*m for p, m in zip(pi, model))
    correction = sum(mu[a]*pi[a]/propensity[a]*(reward[a]-model[a]) for a in range(2))
    return direct, direct+correction


print("true value", sum(p*r for p, r in zip(pi, reward)))  #1
print("wrong model,true propensities", expected_dr([.3, 1.2], mu))  #.75,1
print("both wrong", expected_dr([.3, 1.2], [.5, .5]))  #.75,.67
print("true model,wrong propensities", expected_dr(reward, [.5, .5]))  #1,1
# Functions are fixed before evaluation. Fitting/evaluation dependence, missing
# support, latent confounding and sequential histories need additional contracts.

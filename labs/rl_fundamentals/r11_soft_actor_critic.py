"""Discrete soft policy improvement illustrates SAC's maximum-entropy objective."""
import numpy as np


def soft_policy(q, alpha):
    logits = np.asarray(q) / alpha
    weights = np.exp(logits - logits.max())
    return weights / weights.sum()


q = np.array([1.0, 2.0, 0.0])
alpha = 0.5
pi = soft_policy(q, alpha)
soft_value = np.sum(pi * (q - alpha * np.log(pi)))
logsumexp = q.max() + alpha * np.log(np.exp((q - q.max()) / alpha).sum())
assert np.isclose(soft_value, logsumexp)
assert soft_value >= q.max()
assert soft_policy(q, 0.01).argmax() == q.argmax()
assert soft_policy(q, 0.01).max() > 0.999
# Continuous deterministic policy gradient on Q(a)=-(a-2)^2, a=theta.
theta = 0.0
for _ in range(30):
    theta += 0.1 * (-2 * (theta - 2))
assert abs(theta - 2) < 0.003
print('soft policy', pi, 'soft value', soft_value, 'deterministic optimum', theta)

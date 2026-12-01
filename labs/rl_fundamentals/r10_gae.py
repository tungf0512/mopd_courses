"""GAE endpoints and separate bootstrap/trace masks at rollout boundaries."""
import numpy as np


def gae(rewards, values, next_values, terminated, truncated, gamma=0.9, lam=0.95):
    bootstrap = 1.0 - np.asarray(terminated, dtype=float)
    continuation = 1.0 - (np.asarray(terminated) | np.asarray(truncated)).astype(float)
    delta = rewards + gamma * bootstrap * next_values - values
    advantage = np.zeros_like(rewards, dtype=float)
    carry = 0.0
    for t in reversed(range(len(rewards))):
        carry = delta[t] + gamma * lam * continuation[t] * carry
        advantage[t] = carry
    return advantage


r = np.array([0.0, 1.0, 2.0])
v = np.array([0.5, 0.8, 1.0])
nv = np.array([0.8, 1.0, 0.0])
term, trunc = np.array([False, False, True]), np.zeros(3, dtype=bool)
a0 = gae(r, v, nv, term, trunc, lam=0)
a1 = gae(r, v, nv, term, trunc, lam=1)
assert np.allclose(a0, r + 0.9 * (~term) * nv - v)
returns = np.array([0 + 0.9 * 1 + 0.9**2 * 2, 1 + 0.9 * 2, 2])
assert np.allclose(a1, returns - v)
# Two buffer rows from different episodes: bootstrap at truncation but do not leak row 1.
boundary = gae(np.array([1., 100.]), np.zeros(2), np.array([4., 0.]),
               np.array([False, True]), np.array([True, False]), lam=1)
assert np.isclose(boundary[0], 4.6)
print('GAE lambda=0', a0, 'lambda=1', a1, 'boundary', boundary)

"""Frozen-value forward lambda-return and backward accumulating traces agree."""
import numpy as np

rewards = np.array([0.0, 1.0, 2.0])
states = np.array([0, 1, 0])  # repeated state: accumulating trace matters
values = np.array([0.4, 0.8])
next_values = np.array([0.8, 0.4, 0.0])  # true terminal after last transition
gamma, lam = 0.9, 0.7
delta = rewards + gamma * next_values - values[states]

forward = np.zeros(2)
for t, state in enumerate(states):
    # For a fixed value snapshot, lambda-return minus V equals weighted TD errors.
    forward[state] += sum((gamma * lam) ** j * delta[t + j]
                          for j in range(len(rewards) - t))
trace, backward = np.zeros(2), np.zeros(2)
for state, error in zip(states, delta):
    trace *= gamma * lam
    trace[state] += 1
    backward += error * trace
assert np.allclose(forward, backward)
mc = sum(gamma ** t * rewards[t] for t in range(len(rewards)))
assert np.isclose(sum(gamma ** t * delta[t] for t in range(3)), mc - values[0])
# External time-limit truncation retains the continuation value.
assert np.isclose(1 + gamma * (not False) * 4, 4.6)
assert np.isclose(1 + gamma * (not True) * 4, 1.0)
print('forward/backward lambda errors', forward, backward, 'MC return', mc)

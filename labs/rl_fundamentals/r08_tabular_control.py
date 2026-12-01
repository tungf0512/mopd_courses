"""Same transition, three different Bellman targets; exact tabular sanity check."""
import numpy as np

q_next = np.array([2.0, -4.0])
behavior = np.array([0.9, 0.1])
reward, gamma = 0.0, 0.9
sampled_next_action = 1
sarsa = reward + gamma * q_next[sampled_next_action]
expected_sarsa = reward + gamma * behavior @ q_next
q_learning = reward + gamma * q_next.max()
assert np.allclose([sarsa, expected_sarsa, q_learning], [-3.6, 1.26, 1.8])
# The average of SARSA targets equals Expected SARSA under the same next-action policy.
all_sarsa_targets = reward + gamma * q_next
assert np.isclose(behavior @ all_sarsa_targets, expected_sarsa)
# A terminal transition has no next-action contribution in any method.
terminated = True
assert reward + gamma * (not terminated) * q_next.max() == reward
print('SARSA, Expected SARSA, Q-learning:', sarsa, expected_sarsa, q_learning)

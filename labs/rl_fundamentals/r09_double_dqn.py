"""Double DQN separates action selection/evaluation; target-network update demo."""
import numpy as np

online_next = np.array([[5.0, 4.0], [1.0, 2.0]])
target_next = np.array([[1.0, 3.0], [4.0, 2.0]])
rewards = np.array([0.0, 7.0])
terminated = np.array([False, True])
gamma = 0.9
a_star = online_next.argmax(axis=1)
dqn = rewards + gamma * (~terminated) * target_next.max(axis=1)
double = rewards + gamma * (~terminated) * target_next[np.arange(2), a_star]
assert np.allclose(dqn, [2.7, 7.0])
assert np.allclose(double, [0.9, 7.0])
# The target is held fixed during the online-network gradient step.
online_parameter, target_parameter, tau = 4.0, 2.0, 0.1
target_parameter = (1 - tau) * target_parameter + tau * online_parameter
assert np.isclose(target_parameter, 2.2)
print('DQN target', dqn, 'Double DQN target', double)

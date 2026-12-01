"""Exact policy evaluation, policy iteration and value iteration on a tiny MDP."""
import numpy as np

# States 0,1 plus absorbing terminal 2. Action 0 advances, action 1 exits/loops.
P = np.zeros((3, 2, 3))
P[0, 0, 1] = P[0, 1, 2] = P[1, 0, 2] = P[1, 1, 1] = 1
P[2, :, 2] = 1
R = np.array([[0.0, 0.4], [1.0, -0.1], [0.0, 0.0]])
gamma = 0.9


def q_from_v(v):
    return R + gamma * np.einsum('sak,k->sa', P, v)


def evaluate(policy):
    p_pi = P[np.arange(3), policy]
    r_pi = R[np.arange(3), policy]
    return np.linalg.solve(np.eye(3) - gamma * p_pi, r_pi)


policy = np.ones(3, dtype=int)  # deliberately suboptimal: exit early, or loop at state 1
for _ in range(20):
    values = evaluate(policy)
    improved = q_from_v(values).argmax(axis=1)
    if np.array_equal(improved, policy):
        break
    policy = improved
else:
    raise AssertionError('Policy iteration did not stabilize')

v = np.zeros(3)
for _ in range(1000):
    new_v = q_from_v(v).max(axis=1)
    if np.max(abs(new_v - v)) < 1e-12:
        v = new_v
        break
    v = new_v
assert np.allclose(v, evaluate(policy))
assert np.allclose(v, [0.9, 1.0, 0.0])
assert np.max(abs(q_from_v(v).max(axis=1) - v)) < 1e-10
print('V*', v, 'greedy policy', policy)

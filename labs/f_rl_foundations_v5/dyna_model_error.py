"""Finite deterministic backup arithmetic; not stochastic training or a maze run."""
from math import isfinite

gamma = .9
q0, q1 = 0.0, 0.0
q0 = gamma*q1  # First real transition0→1, reward0, alpha1.
q1 = 1.0  # Second real transition1→terminal, reward1.
print("after two real transitions", q0, q1)
q0 = gamma*q1  # Planning revisits the learned transition0→1.
print("after one planning backup", q0, q1)  # .9,1
wrong_terminal_reward = 2.0
print("exact values of wrong model", gamma*wrong_terminal_reward, wrong_terminal_reward)
# Two model next-states−1/+1 with equal mass, nonlinearV(s)=s²:
expected_value = .5*(-1)**2 + .5*1**2
value_at_expected_state = (.5*(-1)+.5*1)**2
print("E[V(next)] / V(E[next])", expected_value, value_at_expected_state)  #1,0


def uniform_value_bound(gamma, reward_bound, reward_error, transition_tv):
    if not all(isfinite(x) for x in (gamma, reward_bound, reward_error, transition_tv)) or not (0 <= gamma < 1 and reward_bound >= 0 and reward_error >= 0 and 0 <= transition_tv <= 1):
        raise ValueError("Discounted finite uniform-bound assumptions required")
    return reward_error/(1-gamma) + 2*gamma*reward_bound*transition_tv/(1-gamma)**2


print("assumed uniform bound", uniform_value_bound(.9, 1, .01, .01))
# Uniform error assumptions are supplied, not estimated or validated by this file.

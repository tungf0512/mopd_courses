"""Independent two-state expected semi-gradient TD fixture, not DQN/Baird training."""
phi = [1.0, 2.0]
behavior_stationary = [.9, .1]
gamma, advance_probability = .9, .1
coefficient = 0.0
for state, occupancy in enumerate(behavior_stationary):
    # Advance goes to state1, target probability1,behavior probability.1.
    ratio = 1/advance_probability
    conditional_update = advance_probability*ratio*phi[state]*(gamma*phi[1]-phi[state])
    # Reset-to0 has target probability0, so weighted contribution0.
    coefficient += occupancy*conditional_update
print("off-policy expected-update coefficient", coefficient)  #.68
alpha, initial = .1, 1.0
print("one full expected step", (1+alpha*coefficient)*initial)  #1.068
print("on-target-state coefficient", phi[1]*(gamma*phi[1]-phi[1]))  #−.4
# The deterministic mean-update recursion grows for alpha>0. This does not claim
# every stochastic trajectory or target-network algorithm has this same law.

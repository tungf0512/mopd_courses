"""Potential shaping telescopes; a survival bonus can reverse episodic preferences."""
import numpy as np

gamma = 0.9
phi = {'start': 0.4, 'middle': 0.8, 'goal': 0.0}
paths = [(['start', 'goal'], [1.0]), (['start', 'middle', 'goal'], [0.0, 1.0])]
original, shaped = [], []
for states, rewards in paths:
    g = sum(gamma**t * r for t, r in enumerate(rewards))
    gp = sum(gamma**t * (r + gamma * phi[states[t + 1]] - phi[states[t]])
             for t, r in enumerate(rewards))
    assert np.isclose(gp, g - phi[states[0]])
    original.append(g)
    shaped.append(gp)
assert np.argmax(original) == np.argmax(shaped)
# At gamma=1 with finite episodes, a constant per-step bonus rewards delay.
assert 1.0 > 0.9
assert 1.0 + 0.2 < 0.9 + 2 * 0.2
print('original returns', original, 'potential-shaped returns', shaped)

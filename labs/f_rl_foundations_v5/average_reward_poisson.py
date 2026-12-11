"""Exact two-state linear-system fixtures; no simulated rewards or TD training."""
transition = [[.8, .2], [.4, .6]]
rewards = [0.0, 3.0]
stationary = [2/3, 1/3]
gain = sum(d*r for d, r in zip(stationary, rewards))
bias = [0.0, 5.0]  # Anchor bias[0]=0.
residual = [rewards[i]-gain + sum(transition[i][j]*bias[j] for j in range(2))-bias[i]
            for i in range(2)]
print("stationary/gain/anchored-bias/residual", stationary, gain, bias, residual)


def discounted_values(gamma):
    if not 0 <= gamma < 1:
        raise ValueError("I−gammaP solve needs discount below1 here")
    a = 1-gamma*transition[0][0]
    b = -gamma*transition[0][1]
    c = -gamma*transition[1][0]
    d = 1-gamma*transition[1][1]
    determinant = a*d-b*c
    return [(d*rewards[0]-b*rewards[1])/determinant,
            (a*rewards[1]-c*rewards[0])/determinant]


for gamma in [.5, .9, .99, .999]:
    values = discounted_values(gamma)
    print("gamma", gamma, "(1−gamma)V", [(1-gamma)*v for v in values],
          "relative difference", values[1]-values[0])
# Limits in this fixed chain:1/1 for normalized values,5 for difference.
print("reward/decision versus reward/time", {"fast": (1, 1/1), "batch": (3, 3/5)})

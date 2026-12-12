"""W4: RTG units, causal visibility and a supplied stochastic bandit."""
from math import fsum


def rtg(rewards):
    tail, output = 0., []
    for r in reversed(rewards):
        tail += r
        output.append(tail)
    return list(reversed(output))


if __name__ == '__main__':
    print('achieved training RTGs:', rtg([1., 2., 3.]))
    raw_budget, scale, reward = 8., 10., 1.
    print('normalized desired budget after reward:', (raw_budget - reward) / scale)
    tokens = ['G0', 's0', 'a0', 'G1', 's1', 'a1']
    prediction_position = 4  # hidden state of s1 predicts a1
    print('visible when predicting a1:', tokens[:prediction_position + 1])
    print('label a1 is at position 5, outside that query visibility')
    # Behavior chooses safe and lottery equally; G=1 can only come from lottery.
    safe, success_p = .5, .1
    print('behavior expectation:', fsum([.5 * safe, .5 * success_p]))
    print('condition G=1 then redeploy action expectation:', success_p)
    print('expected reward of safe action:', safe)
    print('A finite task cap must be separated from a dataset return maximum.')

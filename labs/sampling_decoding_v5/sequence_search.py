"""SD4: finite two-step tree; EOS is then forced with probability one."""
from fractions import Fraction as F

TREE = {
    (): {'A': F(3, 5), 'B': F(2, 5)},
    ('A',): {'a': F(51, 100), 'b': F(49, 100)},
    ('B',): {'c': F(99, 100), 'd': F(1, 100)},
}


def beam(width):
    if width < 1:
        raise ValueError('Positive width required')
    active = [((), F(1))]
    for _ in range(2):
        candidates = [(prefix + (token,), mass * probability)
                      for prefix, mass in active
                      for token, probability in TREE[prefix].items()]
        active = sorted(candidates, key=lambda row: (-row[1], row[0]))[:width]
    return [(prefix + ('EOS',), mass) for prefix, mass in active]


def main():
    print('all paths:', beam(4))
    print('greedy/beam1:', beam(1))
    print('beam2:', beam(2))
    candidates = [('short', -2.0, 1), ('long', -3.0, 3)]
    print('raw objective winner:', max(candidates, key=lambda row: row[1]))
    print('mean-logprob winner:', max(candidates, key=lambda row: row[1] / row[2]))
    print('Raw prefix logprob bounds completions only if extensions add no positive bonus.')
    print('This fixed-depth tree does not implement every EOS/stopping/beam-score policy.')


if __name__ == '__main__':
    main()

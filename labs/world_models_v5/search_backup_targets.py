"""W3: single-agent search bookkeeping; not a learned MuZero implementation."""
from math import fsum


def backup_returns(rewards, leaf_value, discount):
    tail, returns = leaf_value, []
    for reward in reversed(rewards):
        tail = reward + discount * tail
        returns.append(tail)
    return list(reversed(returns))


def visits_policy(counts, temperature):
    if temperature <= 0:
        raise ValueError('This worksheet uses strictly positive temperature')
    weights = [n ** (1 / temperature) for n in counts]
    total = fsum(weights)
    if total == 0:
        raise ValueError('Specify a separate policy for all-zero counts')
    return [w / total for w in weights]


if __name__ == '__main__':
    returns = backup_returns([1., 2.], 3., .9)
    print('edge returns root / next:', returns)
    old_n, old_w = 2, 8.
    new_n, new_w = old_n + 1, old_w + returns[0]
    print('updated N / W / Q:', new_n, new_w, new_w / new_n)
    print('visits [1,3], temperature 1:', visits_policy([1, 3], 1.))
    print('visits [1,3], temperature .5:', visits_policy([1, 3], .5))
    for function in ({'x': 0., 'y': 0.}, {'x': 0., 'y': 10.}):
        print('same/different one-step values for transitions to x or y:',
              function['x'], function['y'])
    print('Player-perspective signs and learned-model error are outside this toy.')

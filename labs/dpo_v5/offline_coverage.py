"""Pair-graph and normalized-policy counterexamples; no preference model is trained."""
from math import isclose, isfinite, log, log1p, exp


def probabilities(values):
    if not values or any(not isfinite(v) or v <= 0 for v in values) or not isclose(sum(values), 1.0, rel_tol=0, abs_tol=1e-12):
        raise ValueError('Strictly positive normalized probabilities required')


def pair_stats(policy, reference, chosen, rejected, beta=1.0):
    probabilities(policy)
    probabilities(reference)
    if len(policy) != len(reference) or not 0 <= chosen < len(policy) or not 0 <= rejected < len(policy):
        raise ValueError('Aligned distributions and valid pair indices required')
    if not isfinite(beta) or beta <= 0:
        raise ValueError('beta>0 required')
    margin = beta * (log(policy[chosen] / reference[chosen]) - log(policy[rejected] / reference[rejected]))
    loss = max(-margin, 0) + log1p(exp(-abs(margin)))
    kl = sum(p * log(p / q) for p, q in zip(policy, reference))
    return {'margin': margin, 'pair_loss': loss, 'kl_to_reference': kl}


def components(nodes, pairs):
    if len(set(nodes)) != len(nodes):
        raise ValueError('Unique candidate identities required')
    adjacency = {node: set() for node in nodes}
    for a, b in pairs:
        if a not in adjacency or b not in adjacency:
            raise ValueError('Pair refers to an unknown candidate')
        adjacency[a].add(b)
        adjacency[b].add(a)
    unseen, result = set(nodes), []
    while unseen:
        start = min(unseen)
        todo, group = [start], set()
        while todo:
            current = todo.pop()
            if current in group:
                continue
            group.add(current)
            todo.extend(adjacency[current] - group)
        unseen -= group
        result.append(sorted(group))
    return result


def main():
    print('observed comparison graph:', components(['A', 'B', 'C'], [('A', 'B')]))
    for t in [0.30, 0.03]:
        policy = [2 * t, t, 1 - 3 * t]
        print('policy:', policy, pair_stats(policy, [1 / 3] * 3, 0, 1))
        print('additional hypothetical utility [1,0,-1]:', policy[0] - policy[2])
    print('separable two-action data, fixed beta=1:')
    for epsilon in [.1, .01, .0001]:
        print(epsilon, pair_stats([1 - epsilon, epsilon], [.5, .5], 0, 1))
    print('The utility and candidate universe are declared fixtures; no LLM failure rate is measured.')


if __name__ == '__main__':
    main()

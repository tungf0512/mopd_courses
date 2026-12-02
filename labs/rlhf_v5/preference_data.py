"""Synthetic preference records and aggregation arithmetic. No human data collected."""
from itertools import combinations


def ranking_pairs(ranking):
    if len(set(ranking)) != len(ranking):
        raise ValueError('A strict ranking cannot repeat a candidate')
    return list(combinations(ranking, 2))


def pairwise_votes(rankings, first, second):
    if first == second or not rankings:
        raise ValueError('Two distinct candidates and at least one ranking required')
    wins = 0
    for ranking in rankings:
        if len(set(ranking)) != len(ranking) or first not in ranking or second not in ranking:
            raise ValueError('Every ranking must contain both candidates exactly once')
        wins += ranking.index(first) < ranking.index(second)
    return {'first_wins': wins, 'second_wins': len(rankings) - wins}


def main():
    print('four candidates -> pairs:', ranking_pairs(['A', 'B', 'C', 'D']))
    counts = [len(ranking_pairs(['A', 'B', 'C', 'D'])), len(ranking_pairs(['E', 'F']))]
    print('pair-weighted prompt weights:', [n / sum(counts) for n in counts])
    print('prompt-weighted prompt weights:', [0.5, 0.5])
    rankings = [['A', 'B', 'C'], ['B', 'C', 'A'], ['C', 'A', 'B']]
    for first, second in [('A', 'B'), ('B', 'C'), ('C', 'A')]:
        print(first, 'versus', second, pairwise_votes(rankings, first, second))
    print('Collect tie and abstain as separate outcomes; do not invent binary labels for them.')
    print('This fixture demonstrates a majority cycle, not preferences of real annotators.')


if __name__ == '__main__':
    main()

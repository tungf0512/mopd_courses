"""Explicit denominators and order consistency on fixtures; no judge/model is run."""


def win_metrics(wins, losses, ties, abstain=0):
    if any(not isinstance(n, int) or isinstance(n, bool) or n < 0 for n in [wins, losses, ties, abstain]):
        raise ValueError('Nonnegative integer counts required')
    rated = wins + losses + ties
    decisive = wins + losses
    return {'rated_count': rated, 'abstain_count': abstain,
            'win_fraction_all_rated': wins / rated if rated else None,
            'decisive_win_rate': wins / decisive if decisive else None,
            'tie_half_score': (wins + 0.5 * ties) / rated if rated else None}


def micro_macro(groups):
    if not groups:
        raise ValueError('At least one group required')
    for wins, total in groups:
        if not isinstance(wins, int) or not isinstance(total, int) or not 0 <= wins <= total or total == 0:
            raise ValueError('Integer wins and positive totals required')
    return {'micro': sum(w for w, n in groups) / sum(n for w, n in groups),
            'macro': sum(w / n for w, n in groups) / len(groups)}


def canonical_choice(order, chosen_position):
    if len(order) != 2 or order[0] == order[1] or chosen_position not in (0, 1):
        raise ValueError('Two distinct candidate identities and position 0/1 required')
    return order[chosen_position]


def main():
    print('same 100 judgments, different metrics:', win_metrics(60, 20, 20))
    print('easy/hard groups:', micro_macro([(81, 90), (1, 10)]))
    ab = canonical_choice(['candidate-A', 'candidate-B'], 0)
    ba = canonical_choice(['candidate-B', 'candidate-A'], 0)
    print('always-first fixture after mapping identity:', ab, ba, 'consistent?', ab == ba)
    print('A judge can be order-consistent yet wrong about factual quality.')
    print('No confidence intervals or training-seed conclusions are inferred from these fixtures.')


if __name__ == '__main__':
    main()

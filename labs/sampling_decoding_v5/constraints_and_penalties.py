"""SD5: finite masking/ownership algebra; not a JSON/schema production parser."""
from fractions import Fraction as F


def repetition_score(score, seen, penalty):
    if penalty <= 0:
        raise ValueError('Positive multiplicative coefficient required')
    if not seen:
        return score
    return score * penalty if score < 0 else score / penalty


def banned_bigram_continuations(history):
    if not history:
        return set()
    previous = history[-1]
    return {b for a, b in zip(history, history[1:]) if a == previous}


def main():
    print('seen logits2,-2 at r2:', [repetition_score(x, True, 2) for x in [2, -2]])
    print('naively divide both instead:', [x / 2 for x in [2, -2]])
    print('history A,B,A,banned bigram continuation:', banned_bigram_continuations(['A', 'B', 'A']))
    branch_mass = [F(1, 2), F(1, 2)]
    valid_suffix_mass = [F(9, 10), F(1, 10)]
    joint = [p * future for p, future in zip(branch_mass, valid_suffix_mass)]
    print('local feasibility keeps branch probabilities:', branch_mass)
    print('global conditioning on valid completion:', [p / sum(joint) for p in joint])
    # Tiny grammar for exactly one letter A or B followed by EOS.
    automaton = {0: {'A': 1, 'B': 1}, 1: {'EOS': 2}, 2: {}}
    print('allowed after A:', list(automaton[automaton[0]['A']]))
    print('If minimum-length policy also bans EOS, allowed intersection is empty.')
    print('Parser/count/ngram state must follow branch/reorder/rollback with K/V.')


if __name__ == '__main__':
    main()

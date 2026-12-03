"""IT8: two-step finite trajectories then deterministic EOS,no model rollout."""
from fractions import Fraction as F
from math import log


def kl(p, q):
    return sum(float(a) * log(a / b) for a, b in zip(p, q) if a)


def entropy(p):
    return -sum(float(a) * log(a) for a in p if a)


def main():
    p_first, q_first = [F(3, 4), F(1, 4)], [F(1, 2), F(1, 2)]
    p_a, q_a = [F(1, 2), F(1, 2)], [F(3, 4), F(1, 4)]
    p_b = q_b = [F(1, 2), F(1, 2)]
    p_joint = [p_first[0] * x for x in p_a] + [p_first[1] * x for x in p_b]
    q_joint = [q_first[0] * x for x in q_a] + [q_first[1] * x for x in q_b]
    first, after_a, after_b = kl(p_first, q_first), kl(p_a, q_a), kl(p_b, q_b)
    correct = first + float(p_first[0]) * after_a + float(p_first[1]) * after_b
    print('joint P/Q:', p_joint, q_joint)
    print('direct KL / chain-rule KL:', kl(p_joint, q_joint), correct)
    print('P-prefix second-step contribution:', float(p_first[0]) * after_a)
    print('uniform-prefix second-step diagnostic:', .5 * after_a)
    print('joint entropy / conditional sum:', entropy(p_joint), entropy(p_first) + log(2))
    print('Different prefix occupancy and reductions define different metrics.')


if __name__ == '__main__':
    main()

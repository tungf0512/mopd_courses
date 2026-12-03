"""SD1: enumerate a capped A/EOS tree exactly; no RNG, model or tokenizer."""
from fractions import Fraction as F


def outcomes(cap):
    if cap < 1:
        raise ValueError('This toy requires a positive new-token cap')
    output = []

    def extend(prefix, mass):
        if len(prefix) == cap:
            output.append((prefix, 'length_cap', mass))
            return
        output.append((prefix + ('EOS',), 'eos', mass * F(2, 5)))
        extend(prefix + ('A',), mass * F(3, 5))

    extend((), F(1))
    return output


def main():
    records = outcomes(2)
    for ids, reason, probability in records:
        print(ids, reason, probability)
    print('sum:', sum(p for _, _, p in records))
    completed_mass = sum(p for _, reason, p in records if reason == 'eos')
    print('natural termination before cap:', completed_mass)
    print('empty-response share after selecting only eos outcomes:', F(2, 5) / completed_mass)
    print('prefix A mass:', F(3, 5), 'completed A,EOS mass:', F(3, 5) * F(2, 5))
    print('Capped A,A is not the completed event A,A,EOS.')


if __name__ == '__main__':
    main()

"""IT1: finite prefix-code/Kraft costs; no compressor or random sampling."""
from math import log2


def entropy(probabilities):
    return -sum(p * log2(p) for p in probabilities if p > 0)


def main():
    source = [.5, .25, .25]
    code = ['0', '10', '11']
    lengths = [len(word) for word in code]
    print('code:', code, 'Kraft sum:', sum(2**(-length) for length in lengths))
    expected = sum(p * length for p, length in zip(source, lengths))
    print('entropy/expected prefix length bits:', entropy(source), expected)
    uniform_ideal_cost = log2(3)
    print('uniform ideal cost / excess:', uniform_ideal_cost, uniform_ideal_cost - entropy(source))
    print('fixed length2 cost/excess:', 2, 2 - entropy(source))
    print('Integer codewords and ideal/asymptotic probability costs are distinct.')


if __name__ == '__main__':
    main()

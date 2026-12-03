"""TK2: tiny symbolic BPE fixtures, not production byte BPE or WordPiece."""
from collections import Counter


def pair_counts(corpus):
    counts = Counter()
    for symbols, frequency in corpus:
        if type(frequency) is not int or frequency < 1:
            raise ValueError('Positive integer corpus weights required.')
        for pair in zip(symbols, symbols[1:]):
            counts[pair] += frequency
    return counts


def merge_pass(symbols, pair):
    output, i = [], 0
    while i < len(symbols):
        if tuple(symbols[i:i+2]) == pair:
            output.append(''.join(pair)); i += 2
        else:
            output.append(symbols[i]); i += 1
    return output


def encode_ranks(text, ranks):
    parts = list(text)  # ASCII character atoms in this educational fixture
    while True:
        choices = [(ranks[a+b], i) for i, (a, b) in enumerate(zip(parts, parts[1:])) if a+b in ranks]
        if not choices:
            return parts
        _, i = min(choices)  # rank then leftmost index
        parts[i:i+2] = [parts[i]+parts[i+1]]


def longest_prefix(text, vocabulary):
    if '' in vocabulary:
        raise ValueError('Empty pieces would prevent progress.')
    output, start = [], 0
    while start < len(text):
        choices = [p for p in vocabulary if text.startswith(p, start)]
        if not choices:
            raise ValueError('No matching piece; production unknown/fallback policy is separate.')
        piece = max(choices, key=lambda p: (len(p), p))
        output.append(piece); start += len(piece)
    return output


def main():
    corpus = [(list('abab'), 2), (list('abac'), 1)]
    print('initial weighted pair counts:', pair_counts(corpus))
    after = [(merge_pass(s, ('a', 'b')), n) for s, n in corpus]
    print('after ab merge / counts:', after, pair_counts(after))
    ranks = {'cd': 0, 'ab': 1, 'abc': 2}
    vocabulary = set('abcd') | set(ranks)
    print('rank BPE / longest prefix:', encode_ranks('abcd', ranks), longest_prefix('abcd', vocabulary))
    print('overlap count / leftmost merge:', pair_counts([(list('aaa'), 1)]), merge_pass(list('aaa'), ('a', 'a')))


if __name__ == '__main__':
    main()

"""Target accounting for overlapping teacher-forcing windows."""
import math


def new_targets(start, stop, seen):
    """[start, stop) window: skip first token, then score unseen positions."""
    targets = [i for i in range(start + 1, stop) if i not in seen]
    seen.update(targets)
    return targets


def corpus_perplexity(nll_and_count):
    records = list(nll_and_count)
    nll = math.fsum(value for value, _ in records)
    count = sum(count for _, count in records)
    if count <= 0:
        raise ValueError("Perplexity needs at least one scored target")
    return math.exp(nll / count)


if __name__ == "__main__":
    for windows in ([(0, 4), (2, 6)], [(0, 4), (4, 6)]):
        seen = set()
        print([new_targets(start, stop, seen) for start, stop in windows])
        print("missing targets:", sorted(set(range(1, 6)) - seen))
    print("corpus PPL:", corpus_perplexity([(2.0, 2), (16.0, 8)]))

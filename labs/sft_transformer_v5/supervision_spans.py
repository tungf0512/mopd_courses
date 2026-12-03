"""SF2: compose masks already supplied by a renderer; not a real tokenizer/template."""


def build_labels(ids, masks, ignore=-100):
    if any(len(mask) != len(ids) or any(v not in (0, 1) for v in mask) for mask in masks):
        raise ValueError('Every supervision mask must match IDs and be binary.')
    return [token if all(mask[i] for mask in masks) else ignore for i, token in enumerate(ids)]


def prefix_length(a, b):
    count = 0
    for x, y in zip(a, b):
        if x != y:
            break
        count += 1
    return count


def main():
    # IDs 0/1/2 are context, 3/4 assistant span; 5 tool, 6/7 assistant span.
    ids = list(range(8))
    assistant = [0, 0, 0, 1, 1, 0, 1, 1]
    completion = [0, 0, 0, 1, 1, 1, 1, 1]
    for masks in ([], [completion], [assistant], [completion, assistant]):
        labels = build_labels(ids, masks)
        print('masks / labels / post-shift target count:', masks, labels, sum(v != -100 for v in labels[1:]))
    print('cutoff before any assistant:', build_labels(ids[:3], [assistant[:3]]))
    print('prompt/full IDs may diverge at boundary:', prefix_length([1, 2, 3], [1, 2, 9, 4]))
    counts = {'source-A': 1, 'source-B': 3}
    print('example-sampler source weights:', {k: v/sum(counts.values()) for k, v in counts.items()})
    # Empty supervision requires explicit skip/zero-loss/reject accounting in the actual trainer.


if __name__ == '__main__':
    main()

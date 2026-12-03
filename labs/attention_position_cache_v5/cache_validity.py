"""KV3: fixed-row eviction algebra and explicit full-storage rollback records."""
from math import exp


def attention(scores, values):
    maximum = max(scores)
    mass = [exp(x - maximum) for x in scores]
    total = sum(mass)
    return sum(w * v for w, v in zip(mass, values)) / total


def common_prefix_length(first, second):
    length = 0
    for a, b in zip(first, second):
        if a != b:
            break
        length += 1
    return length


def main():
    print('full mean (analytic2):', attention([0, 0, 0], [0, 0, 6]))
    print('evict first zero value (analytic3):', attention([0, 0], [0, 6]))
    print('fixed-row bound with alpha1/3,M6:', 2 * 6 / 3)
    print('common token prefix:', common_prefix_length([1, 2, 3], [1, 2, 4]))
    processed = [10, 11, 12]
    checkpoint = len(processed)
    draft = [20, 21, 22]
    processed.extend(draft)  # target verification temporarily processed all drafts
    accepted = 1
    del processed[checkpoint + accepted:]
    print('after accepting one draft and rolling back:', processed)
    correction_sample = 99
    print('correction sampled but not forwarded:', correction_sample, 'processed length:', len(processed))
    window, total_processed = 3, 7
    print('window logical positions / physical ring slots:',
          [(position, position % window) for position in range(total_processed - window, total_processed)])
    print('Rollback above assumes old states still exist; a ring overwrite needs restoration.')
    print('No quantizer, model, speculative sampler or backend API is executed.')


if __name__ == '__main__':
    main()

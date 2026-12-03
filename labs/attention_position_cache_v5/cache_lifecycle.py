"""KV1: one-layer scalar causal toy. IDs are used as raw K/V inputs.

A supplied sample is a bookkeeping event, not a sampler or tokenizer. Logits
are not modeled; the final attention value is NOT a next-token distribution.
"""
from math import exp


def forward_chunk(cache, new_ids):
    keys, values = list(cache[0]), list(cache[1])
    outputs, visible_positions = [], []
    for token in new_ids:
        keys.append(float(token))
        values.append(float(token))
        query = float(token)
        scores = [query * key for key in keys]
        maximum = max(scores)
        mass = [exp(x - maximum) for x in scores]
        outputs.append(sum(w * v for w, v in zip(mass, values)) / sum(mass))
        visible_positions.append(list(range(len(keys))))
    return (keys, values), outputs, visible_positions


def main():
    prompt = [1, 2, 3]
    prefill, full, visibility = forward_chunk(([], []), prompt)
    print('prefill processed tokens:', len(prefill[0]), 'visibility:', visibility)
    supplied_y0 = 4
    print('after selecting y0, cache is still:', len(prefill[0]))
    appended, outputs, visible = forward_chunk(prefill, [supplied_y0])
    print('after forwarding y0 at logical position3:', len(appended[0]), visible, outputs)
    first, _, _ = forward_chunk(([], []), prompt[:1])
    chunked, rest, chunk_visibility = forward_chunk(first, prompt[1:])
    print('full final attention:', full[-1], 'chunked final attention:', rest[-1])
    print('chunked cache/visibility:', chunked, chunk_visibility)
    print('The loop enforces causality per appended token; no Transformer/backend is run.')


if __name__ == '__main__':
    main()

"""B2/nanochat track: lossless UTF-8 contract and shifted assistant mask.
The byte codec below is deliberately NOT BPE or nanochat's tokenizer.
"""
import unicodedata
import numpy as np


def encode_bytes(text):
    return list(text.encode('utf-8'))


def decode_bytes(ids):
    return bytes(ids).decode('utf-8', errors='strict')


def shifted_batch(ids, supervision_mask):
    ids, mask = np.asarray(ids, dtype=int), np.asarray(supervision_mask, dtype=int)
    if ids.ndim != 1 or ids.shape != mask.shape or len(ids) < 2:
        raise ValueError('One equal-length ID/mask vector with >=2 tokens required')
    return ids[:-1], ids[1:], mask[1:]


def bits_per_byte(total_nll_nats, original_utf8_bytes):
    if original_utf8_bytes <= 0:
        raise ValueError('Byte denominator must be positive')
    return total_nll_nats / (np.log(2) * original_utf8_bytes)


def main():
    samples = ['Tiếng Việt có dấu', '  hai khoang trang\n', '👩🏽\u200d💻', '<|assistant_start|>']
    for text in samples:
        ids = encode_bytes(text)
        if decode_bytes(ids) != text:
            raise AssertionError('Round-trip failed')
        print(repr(text), 'characters / UTF-8 bytes:', len(text), len(ids))
    composed, decomposed = 'ế', unicodedata.normalize('NFD', 'ế')
    print('Visually related strings, different bytes:', encode_bytes(composed), encode_bytes(decomposed))
    ids = [256, 10, 257, 20, 258]  # artificial role/content IDs, not a real tokenizer vocabulary
    mask = [0, 0, 0, 1, 1]       # only assistant content and end token are supervised
    inputs, targets, target_mask = shifted_batch(ids, mask)
    print('inputs / targets / target mask:', inputs, targets, target_mask)
    np.testing.assert_array_equal(target_mask, [0, 0, 1, 1])
    print('10 nats over 20 original bytes -> bits/byte:', bits_per_byte(10., 20))
    print('Literal role-marker text is ordinary bytes here; real chat renderers require a separate special-token policy.')


if __name__ == '__main__':
    main()

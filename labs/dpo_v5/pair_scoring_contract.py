"""Synthetic shared-tokenizer pair alignment and reference-cache provenance; no model calls."""
from hashlib import sha256
from math import isfinite, log
import json


def completion_score(tokens, prompt_length, selected_logps, eos_id, pad_id):
    if eos_id == pad_id:
        raise ValueError('This synthetic fixture uses distinct EOS/PAD IDs; real pipelines need explicit lengths/masks')
    if not isinstance(prompt_length, int) or not 1 <= prompt_length < len(tokens) or len(selected_logps) != len(tokens) - 1:
        raise ValueError('Aligned nonempty prompt/completion and one entry per shifted prediction position required')
    stop = len(tokens)
    for i in range(prompt_length, len(tokens)):
        if tokens[i] == pad_id:
            stop = i
            break
        if tokens[i] == eos_id:
            stop = i + 1
            break
    if stop <= prompt_length or any(t != pad_id for t in tokens[stop:]):
        raise ValueError('Nonempty single completion followed only by padding required')
    mask = [int(prompt_length <= j + 1 < stop) for j in range(len(tokens) - 1)]
    kept = []
    for position, keep in enumerate(mask):
        if keep:
            value = selected_logps[position]
            if not isinstance(value, (int, float)) or not isfinite(value) or value > 0:
                raise ValueError('Kept selected log-probs must be finite and nonpositive')
            kept.append(value)
    return {'targets': tokens[1:], 'completion_mask': mask, 'valid_actions': sum(mask), 'sequence_logprob': sum(kept)}


def reference_cache_key(reference_spec, token_ids, mask):
    payload = json.dumps({'reference': reference_spec, 'tokens': token_ids, 'mask': mask},
                         sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return sha256(payload.encode('utf-8')).hexdigest()


def main():
    # BOS=0,Q=1,H=2,A=3,B=4,EOS=5,PAD=6; prompt BOS,Q; shared completion prefix H.
    chosen, rejected = [0, 1, 2, 3, 5, 6], [0, 1, 2, 4, 5, 6]
    actor_chosen = completion_score(chosen, 2, [None, log(.5), log(.6), log(.8), None], 5, 6)
    actor_rejected = completion_score(rejected, 2, [None, log(.5), log(.3), log(.7), None], 5, 6)
    reference_chosen = completion_score(chosen, 2, [None, log(.5), log(.4), log(.9), None], 5, 6)
    reference_rejected = completion_score(rejected, 2, [None, log(.5), log(.4), log(.9), None], 5, 6)
    print('actor chosen/rejected:', actor_chosen, actor_rejected)
    gap = ((actor_chosen['sequence_logprob'] - reference_chosen['sequence_logprob'])
           - (actor_rejected['sequence_logprob'] - reference_rejected['sequence_logprob']))
    print('beta=.1 margin:', .1 * gap)
    print('different lengths, summed gap:', (-3 - -4.5) - (-2 - -3))
    print('different lengths, mean-score gap:', (-3 - -4.5) / 3 - (-2 - -3))
    spec = {'weights': 'TOY_FIXED_REF', 'adapter_state': 'frozen-reference',
            'tokenizer': 'toy-v1', 'template': 'toy-v1', 'mode': 'deterministic', 'precision': 'python_float'}
    print('raw reference score key:', reference_cache_key(spec, chosen, actor_chosen['completion_mask']))
    print('Beta is applied after raw reference scoring; it is not part of this raw-score cache key.')
    print('No tokenizer, attention, adapter or trainer is executed.')


if __name__ == '__main__':
    main()

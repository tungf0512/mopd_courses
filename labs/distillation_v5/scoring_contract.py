"""Synthetic IDs, next-token indexing and teacher-cache provenance. No model calls."""
from hashlib import sha256
from math import isclose, isfinite, log
import json


def shifted_contract(tokens, prompt_length, eos_id, pad_id):
    if not isinstance(prompt_length, int) or not 1 <= prompt_length < len(tokens):
        raise ValueError('A nonempty prompt and completion are required')
    stop = len(tokens)
    for index in range(prompt_length, len(tokens)):
        if tokens[index] == pad_id:
            stop = index
            break
        if tokens[index] == eos_id:
            stop = index + 1
            break
    if any(token != pad_id for token in tokens[stop:]):
        raise ValueError('This single-completion contract allows only padding after its end')
    return {'inputs': tokens[:-1], 'targets': tokens[1:],
            'action_mask': [int(prompt_length <= j + 1 < stop) for j in range(len(tokens) - 1)]}


def selected_coefficients(contract, teacher_rows, behavior_rows):
    targets, mask = contract['targets'], contract['action_mask']
    if len(teacher_rows) != len(targets) or len(behavior_rows) != len(targets):
        raise ValueError('One logits-position row per shifted target required')
    result = []
    for position, (action, keep) in enumerate(zip(targets, mask)):
        if not keep:
            continue  # ignored fixture rows can be None; no 0*NaN masking trick
        q, p = teacher_rows[position], behavior_rows[position]
        if not q or len(q) != len(p) or not isinstance(action, int) or not 0 <= action < len(q):
            raise ValueError('Aligned common-vocabulary probability rows required')
        for row in [q, p]:
            if any(not isfinite(v) or v < 0 for v in row) or not isclose(sum(row), 1.0, abs_tol=1e-12):
                raise ValueError('Normalized finite probability rows required')
        if q[action] <= 0 or p[action] <= 0:
            raise ValueError('Finite sampled log-ratio requires positive selected probabilities')
        result.append({'prediction_position': position, 'action_id': action,
                       'log_teacher_over_behavior': log(q[action]) - log(p[action])})
    return result


def teacher_cache_key(teacher_spec, serialized_input):
    payload = json.dumps({'teacher_spec': teacher_spec, 'serialized_input': serialized_input},
                         sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return sha256(payload.encode('utf-8')).hexdigest()


def main():
    # Shared synthetic vocabulary: BOS=0, Q=1, A=2, EOS=3, PAD=4.
    contract = shifted_contract([0, 1, 2, 3, 4], 2, 3, 4)
    teacher = [None, [0.05, 0.05, 0.7, 0.15, 0.05], [0.01, 0.01, 0.05, 0.9, 0.03], None]
    behavior = [None, [0.05, 0.05, 0.4, 0.4, 0.1], [0.05, 0.05, 0.1, 0.7, 0.1], None]
    print(contract)
    print(selected_coefficients(contract, teacher, behavior))
    spec = {'teacher_weights': 'TOY_FROZEN_SNAPSHOT', 'tokenizer': 'toy-v1', 'template': 'toy-v1',
            'extra_context': None, 'mode': 'deterministic_fixture', 'precision': 'python_float', 'score_temperature': 1}
    print('teacher-target cache key', teacher_cache_key(spec, [0, 1, 2, 3]))
    print('Behavior log-probs additionally belong to the recorded student rollout version.')
    print('No tokenizer, causal attention, dropout, API or LLM forward is run by this fixture.')


if __name__ == '__main__':
    main()

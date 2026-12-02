"""Synthetic family-level split and recipe metadata; no external data/model access."""
from hashlib import sha256
import json


def family_split(records, seed='rlvr-toy-v1'):
    families = {str(row['problem_family_id']) for row in records}
    if len(families) < 3:
        raise ValueError('Need at least three families for this illustrative split')
    ordered = sorted(families, key=lambda family: sha256((seed + ':' + family).encode()).hexdigest())
    # This toy allocates at least one whole family to validation and test.
    held = max(1, len(ordered) // 6)
    assignment = {family: ('train' if i < len(ordered) - 2 * held
                           else 'validation' if i < len(ordered) - held else 'test')
                  for i, family in enumerate(ordered)}
    return [dict(row, split=assignment[str(row['problem_family_id'])]) for row in records]


def manifest():
    return {
        'kind': 'TOY_PLAN_NOT_TRAINING_RESULT',
        'execution': 'NOT_RUN',
        'required_pins': ['model', 'tokenizer', 'template', 'dataset', 'verifier', 'runtime'],
        'nodes': [
            {'id': 'base', 'operation': 'input_checkpoint'},
            {'id': 'cold_start', 'weight_parent': 'base', 'operation': 'SFT',
             'data_source': 'cold_start_train', 'split': 'train'},
            {'id': 'reason_rl', 'weight_parent': 'cold_start', 'operation': 'RLVR',
             'data_source': 'train_prompts_and_verifier', 'split': 'train'},
            {'id': 'filtered_sft', 'weight_parent': 'base', 'operation': 'SFT',
             'data_source': ['accepted_traces_from_reason_rl', 'general_train'], 'split': 'train'},
            {'id': 'mixed_rl', 'weight_parent': 'filtered_sft', 'operation': 'RL',
             'data_source': 'mixed_train_prompts_and_reward_sources', 'split': 'train'}],
        'accounting_fields': ['all_generated_tokens', 'kept_tokens', 'checker_calls', 'retry_calls'],
        'note': 'Illustrative graph only; replace all missing pins before a real experiment.'}


def main():
    rows = [{'problem_family_id': f'problem-{i:02}', 'variant_id': j}
            for i in range(12) for j in range(5)]
    split = family_split(rows)
    print({key: sum(row['split'] == key for row in split)
           for key in ('train', 'validation', 'test')})
    print(json.dumps(manifest(), indent=2))


if __name__ == '__main__':
    main()

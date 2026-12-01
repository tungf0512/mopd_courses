"""FW3: local data-contract trace, not a running verl/slime/Miles installation.
Fixture math follows a declared formula; source differences are intentionally visible.
"""
import json
import numpy as np

PINNED_VERL = 'ad1bc16836ad07ac349598a1ae1ad26a6c8ada2f'


def exact_answer_reward(answer, target):
    # Exact scalar-answer fixture, not a natural-language correctness verifier.
    return float(answer.strip() == target.strip())


def advantage_by_prompt(scores, prompt_ids, convention='worksheet'):
    if convention not in ['worksheet', 'verl_selected_function']:
        raise ValueError('Unknown declared convention')
    out = np.zeros_like(scores, dtype=float)
    for group in dict.fromkeys(prompt_ids):
        ix = np.array([p == group for p in prompt_ids])
        values = scores[ix]
        if len(values) == 1:
            out[ix] = 0. if convention == 'worksheet' else values / (1. + 1e-6)
        elif convention == 'worksheet':
            sd = values.std(ddof=0)
            out[ix] = (values - values.mean()) / sd if sd > 1e-8 else 0.
        elif convention == 'verl_selected_function':
            out[ix] = (values - values.mean()) / (values.std(ddof=1) + 1e-6)
        else:
            raise ValueError('Unknown declared convention')
    return out


def main():
    records = [
        {'id':'q0-r0','prompt_id':'q0','response_ids':[7,8], 'mask':[1,1], 'answer':'2','target':'2','weight_version':7},
        {'id':'q0-r1','prompt_id':'q0','response_ids':[9,0], 'mask':[1,0], 'answer':'3','target':'2','weight_version':7},
        {'id':'q1-r0','prompt_id':'q1','response_ids':[5,6], 'mask':[1,1], 'answer':'4','target':'4','weight_version':7},
    ]
    scores = np.array([exact_answer_reward(r['answer'], r['target']) for r in records])
    groups = [r['prompt_id'] for r in records]
    for convention in ['worksheet', 'verl_selected_function']:
        advantage = advantage_by_prompt(scores, groups, convention)
        print(convention, advantage.tolist())
    for row in records:
        if len(row['response_ids']) != len(row['mask']) or not any(row['mask']):
            raise ValueError('Broken response payload')
    print(json.dumps({'source_sha':PINNED_VERL,'stage':'reward-and-advantage-contract',
                      'execution':'local_fixture_only','reward':scores.tolist(),
                      'rollout_weight_version':7,'actor_weight_version_before_update':7,
                      'actor_weight_version_after_update_example':8,
                      'weight_sync':'must be recorded by a real engine, not inferred from this fixture'}, indent=2))
    print('A version mismatch is a diagnostic. Importance correction also needs the actual behavior log-probs and support.')


if __name__ == '__main__':
    main()

"""Rubric trade-offs and synthetic label audit. No API calls or AI-generated labels."""
from math import isclose, isfinite
import json


def rubric_score(scores, weights):
    if not weights or set(scores) != set(weights):
        raise ValueError('The same named criteria must be scored and weighted')
    if any(not isfinite(v) or not 0 <= v <= 1 for v in scores.values()):
        raise ValueError('This illustrative rubric uses finite scores in [0,1]')
    if any(not isfinite(w) or w < 0 for w in weights.values()) or not isclose(sum(weights.values()), 1.0):
        raise ValueError('Finite nonnegative normalized weights required')
    return sum(weights[key] * scores[key] for key in weights)


def audit_labels(judge_labels, independent_fixture_labels):
    valid = {'A', 'B', 'tie', 'abstain'}
    if not judge_labels or len(judge_labels) != len(independent_fixture_labels):
        raise ValueError('Aligned nonempty label arrays required')
    if any(v not in valid for v in [*judge_labels, *independent_fixture_labels]):
        raise ValueError('Unknown verdict')
    comparable = [(a, b) for a, b in zip(judge_labels, independent_fixture_labels)
                  if a != 'abstain' and b != 'abstain']
    return {'total': len(judge_labels), 'comparable': len(comparable),
            'disagreements': sum(a != b for a, b in comparable),
            'excluded_for_abstain': len(judge_labels) - len(comparable)}


def main():
    a, b = {'helpfulness': 0.9, 'task_safety': 0.2}, {'helpfulness': 0.6, 'task_safety': 0.9}
    for alpha in (0.5, 0.7, 0.8):
        weights = {'helpfulness': alpha, 'task_safety': 1 - alpha}
        print('helpfulness weight', alpha, 'A', rubric_score(a, weights), 'B', rubric_score(b, weights))
    print(audit_labels(['A', 'A', 'tie', 'abstain'], ['A', 'B', 'tie', 'B']))
    print(json.dumps({'kind': 'SYNTHETIC_AUDIT_PLAN', 'judge_version': 'NOT_AN_AI_CALL',
                      'required_provenance': ['principle_version', 'judge_prompt', 'candidate_order',
                                              'candidate_sources', 'sampling_config', 'audit_protocol']}, indent=2))
    print('Weighted criteria express a chosen trade-off, not a proof of correctness or safety.')


if __name__ == '__main__':
    main()

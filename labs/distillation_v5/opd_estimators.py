"""Analytic logits/score gradients on a finite vocabulary; not framework autodiff."""
from math import isclose, isfinite, log


def positive_pair(student, teacher):
    if not student or len(student) != len(teacher):
        raise ValueError('Aligned nonempty event spaces required')
    for values in [student, teacher]:
        if any(not isfinite(v) or v <= 0 for v in values) or not isclose(sum(values), 1.0, abs_tol=1e-12):
            raise ValueError('This finite-KL fixture requires positive normalized probabilities')


def gradient_variants(student, teacher):
    positive_pair(student, teacher)
    size = len(student)
    ratios = [log(p) - log(q) for p, q in zip(student, teacher)]
    value = sum(p * r for p, r in zip(student, ratios))
    exact = [p * (r - value) for p, r in zip(student, ratios)]
    score = [[float(i == j) - student[j] for j in range(size)] for i in range(size)]
    expectation = lambda coefficients: [sum(student[i] * coefficients[i] * score[i][j]
                                             for i in range(size)) for j in range(size)]
    return {'reverse_kl': value, 'direct_logit_gradient': exact,
            'detached_ratio_times_score': expectation(ratios),
            'wrong_sampled_logratio_backward': expectation([1.0] * size),
            'wrong_undetached_ratio_score_surrogate': expectation(
                [2 * log(p) - log(q) for p, q in zip(student, teacher)])}


def sparse_generalized_kl(student, teacher, support):
    positive_pair(student, teacher)
    support = set(support)
    if not support or any(not isinstance(i, int) or not 0 <= i < len(student) for i in support):
        raise ValueError('Nonempty valid fixed support required')
    ratios = [log(p) - log(q) for p, q in zip(student, teacher)]
    weighted = sum(student[i] * ratios[i] for i in support)
    value = sum(student[i] * ratios[i] - student[i] + teacher[i] for i in support)
    gradient = [p * ((ratios[i] if i in support else 0.0) - weighted)
                for i, p in enumerate(student)]
    partial_weighted = sum(student[i] * (ratios[i] + 1) for i in support)
    partial_gradient = [p * ((ratios[i] + 1 if i in support else 0.0) - partial_weighted)
                        for i, p in enumerate(student)]
    ps = sum(student[i] for i in support)
    qs = sum(teacher[i] for i in support)
    renormalized = sum((student[i] / ps) * log((student[i] / ps) / (teacher[i] / qs)) for i in support)
    return {'generalized_sparse_value': value, 'gradient_full_student_softmax': gradient,
            'restricted_renormalized_kl': renormalized,
            'partial_plogratio_without_linear_terms': weighted,
            'partial_plogratio_gradient': partial_gradient}


def main():
    for p in ([0.5, 0.5], [0.6, 0.4]):
        print('student', p, gradient_variants(p, [0.8, 0.2]))
    print('singleton support', sparse_generalized_kl([0.5, 0.5], [0.8, 0.2], [0]))
    uniform_entropy = -sum(p * log(p) for p in [0.5, 0.5])
    other_entropy = -sum(p * log(p) for p in [0.9, 0.1])
    print('CE occupancy derivative w.r.t. branch probability:', uniform_entropy - other_entropy)
    print('Matching conditional distributions gives zero conditional-KL cost at both branches.')
    print('These formulas do not execute autograd, sampled generation, or a training loop.')


if __name__ == '__main__':
    main()

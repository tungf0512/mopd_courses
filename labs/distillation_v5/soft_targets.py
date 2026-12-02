"""Fixed-prefix KD arithmetic. Standard library only; no model is trained."""
from math import exp, isfinite, log


def log_softmax(logits):
    if not logits or any(not isfinite(z) for z in logits):
        raise ValueError('Nonempty finite logits required')
    maximum = max(logits)
    normalizer = log(sum(exp(z - maximum) for z in logits))
    return [z - maximum - normalizer for z in logits]


def soft_kd(student_logits, teacher_logits, temperature=1.0):
    if len(student_logits) != len(teacher_logits):
        raise ValueError('Aligned event spaces required')
    if not isfinite(temperature) or temperature <= 0:
        raise ValueError('Finite temperature>0 required')
    lp = log_softmax([z / temperature for z in student_logits])
    lq = log_softmax([z / temperature for z in teacher_logits])
    p, q = [exp(z) for z in lp], [exp(z) for z in lq]
    ce = -sum(a * b for a, b in zip(q, lp))
    entropy = -sum(a * b for a, b in zip(q, lq))
    forward = sum(a * (b - c) for a, b, c in zip(q, lq, lp))
    reverse = sum(a * (b - c) for a, b, c in zip(p, lp, lq))
    return {'student': p, 'teacher': q, 'cross_entropy': ce, 'teacher_entropy': entropy,
            'forward_kl': forward, 'reverse_kl': reverse,
            'scaled_forward_kd': temperature ** 2 * forward,
            'student_logit_gradient': [temperature * (a - b) for a, b in zip(p, q)]}


def main():
    for temperature in (1.0, 2.0, 10.0):
        print('T', temperature, soft_kd([0.0, 0.0], [log(4), 0.0], temperature))
    print('unshifted logits', [exp(x) for x in log_softmax([2.0, 1.0])])
    print('common offset', [exp(x) for x in log_softmax([12.0, 11.0])])
    print('The calculation fixes the prefix/teacher. It does not differentiate a rollout sampler.')


if __name__ == '__main__':
    main()

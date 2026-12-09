"""Exact arithmetic on synthetic paired counts and selection noise.

The AIME numbers are displayed values from MiMo Table7, not new evaluations.
The n=100 paired cases below do not describe the paper's actual test data.
"""
from math import comb, sqrt


def paired_summary(both_correct, student_only, teacher_only, both_wrong):
    counts = [both_correct, student_only, teacher_only, both_wrong]
    if any(not isinstance(x, int) or x < 0 for x in counts):
        raise ValueError("Nonnegative integer paired counts required")
    n = sum(counts)
    if n < 2:
        raise ValueError("SE example requires at least two independent pairs")
    difference = (student_only-teacher_only)/n
    sum_squares = student_only+teacher_only
    se = sqrt((sum_squares-n*difference**2)/(n*(n-1)))
    return difference, se


for counts in [(60, 4, 0, 36), (44, 20, 16, 20)]:
    diff, se = paired_summary(*counts)
    print("difference, paired SE in percentage points:", 100*diff, 100*se)

# Conditional exact symmetric two-sided binomial tail for four discordant pairs.
m, smaller_count = 4, 0
p_value = min(1., 2*sum(comb(m, k) for k in range(smaller_count+1))/2**m)
print("exact paired-null tail probability:", p_value)

teacher, student = 93.9, 94.1
print("displayed gain in pp:", student-teacher)
print("relative success gain in percent:", 100*(student-teacher)/teacher)
print("relative error reduction in percent:", 100*(student-teacher)/(100-teacher))

noise_pairs = [(40., 40.), (40., 60.), (60., 40.), (60., 60.)]
print("expected selected noisy estimate:", sum(max(pair) for pair in noise_pairs)/4)
# All candidates in this selection fixture have true score50.

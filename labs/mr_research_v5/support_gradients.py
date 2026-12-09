"""Full/restricted event derivatives on normalized fixed-prefix PMFs.

Not the restricted-JSD objective of the MR13 paper and not a model benchmark.
"""
from math import log

p, q = [.6, .3, .1], [.999, .0005, .0005]
support = [0]  # Fixed teacher top1 for this fixture.
critical = 1
forward_full = p[critical] - q[critical]
forward_target_truncated_student_full = p[critical]
forward_both_restricted = 0.0  # Singleton normalized distributions, outside logit absent.
local_logratio = [log(x/y) for x, y in zip(p, q)]
full_kl = sum(x * r for x, r in zip(p, local_logratio))
reverse_full = p[critical] * (local_logratio[critical] - full_kl)
# Generalized sparse reverse KL: sum_{i in S} p_i log(p_i/q_i)-p_i+q_i,
# with ORIGINAL p/q and FULL student softmax normalization.
reverse_sparse = sum(local_logratio[i] * p[i] * ((1 if i == critical else 0) - p[critical])
                     for i in support)
print("teacher retained mass", sum(q[i] for i in support))
print("outside-coordinate forward", forward_full,
      forward_target_truncated_student_full, forward_both_restricted)
print("outside-coordinate reverse: full / generalized sparse", reverse_full, reverse_sparse)
# Outside teacher support does not ALWAYS mean zero logit derivative. It depends
# on normalization/computational graph. Sign/magnitude fidelity still needs audit.

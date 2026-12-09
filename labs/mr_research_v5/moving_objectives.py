"""Finite analytic graph fixtures; no autodiff, teacher fitting, models or tests."""
from math import exp

theta = 0.0
w = 1 / (1 + exp(-theta))
loss1, loss2 = 1.0, 3.0
value = w * loss1 + (1 - w) * loss2
full_router_derivative = w * (1 - w) * (loss1 - loss2)
detached_weight_derivative = 0.0  # Both losses constant in this isolated fixture.
print("same forward value", value, "full derivative", full_router_derivative,
      "detached derivative", detached_weight_derivative)  # 2,-.5,0

# Fixed factorized pair weights; derivative wrt logit-error coordinates.
a, b, error = [.5, .3, .2], [.2, .4, .4], [2.0, 0.0, 1.0]
mean_a = sum(x * e for x, e in zip(a, error))
mean_b = sum(x * e for x, e in zip(b, error))
pair_value = .5 * sum(a[i] * b[j] * (error[i] - error[j]) ** 2
                        for i in range(3) for j in range(3))
factor_value = .5 * (sum(x * e * e for x, e in zip(a, error))
                      + sum(x * e * e for x, e in zip(b, error)) - 2 * mean_a * mean_b)
fixed_weight_gradient = [(ai + bi) * e - ai * mean_b - bi * mean_a
                         for ai, bi, e in zip(a, b, error)]
print("pair/factor values", pair_value, factor_value, "gradient", fixed_weight_gradient)
# These are same finite objective values with fixed weights. If a/b depend on
# current student without detach, the full derivative has additional terms.

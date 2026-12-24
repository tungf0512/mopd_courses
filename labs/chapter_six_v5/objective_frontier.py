"""Exact two-task quadratics and a finite unsupported Pareto point.

No neural training or benchmark is executed by this example.
"""


def losses(theta):
    return (theta-1)**2, (theta+1)**2


for weight_a in [0., .25, .5, .75, 1.]:
    theta = 2*weight_a-1
    print("weight A, optimum theta, losses:", weight_a, theta, losses(theta))

theta_scaled = (100-1)/(100+1)
print("equal coefficients after scaling A by 100:", theta_scaled, losses(theta_scaled))

pairs = [(0., 2.), (1.2, 1.2), (2., 0.)]
for weight_a in [.1, .25, .5, .75, .9]:
    scalar = [weight_a*a+(1-weight_a)*b for a, b in pairs]
    print("finite scalar costs:", weight_a, scalar)
# The middle point is nondominated, yet min endpoint cost <=1 for every weight.

length_a, length_b = 1000, 100
print("global-token shares in one fixed batch:", length_a/(length_a+length_b),
      length_b/(length_a+length_b))
print("equal-domain shares:", .5, .5)

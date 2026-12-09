"""Known-law rare-event arithmetic; deterministic, no Monte Carlo execution.

log q(R)=-1000 is retained in log space. log q(C) is approximated by 0:
its absolute error is less than 2*exp(-1000), below 1e-430.
This is a stated approximation, not a hard-zero probability model.
"""
from math import expm1, log, log1p

p_rare = .001
logq_rare = -1000.0
logq_common_approx = 0.0
rare_k1 = log(p_rare) - logq_rare
common_k1 = log1p(-p_rare) - logq_common_approx
kl_approx = p_rare * rare_k1 + (1-p_rare) * common_k1
prob_no_rare = (1-p_rare) ** 100
print("true KL (stated negligible approximation):", kl_approx)
print("P(no rare event in 100 independent draws):", prob_no_rare)
print("k1 mean conditional on no rare event:", common_k1)

# One observed rare draw among 100 changes the average substantially.
print("k1 mean with exactly one rare draw:", (rare_k1 + 99*common_k1)/100)

# A separate support counterexample, p=(1,0), q=(.5,.5).
logr = log(.5)
k1 = -logr
k3 = expm1(logr) - logr
print("support counterexample: KL, E[k3], gap:", k1, k3, k1-k3)
# Gap .5 is q mass outside support p; increasing samples does not remove it.

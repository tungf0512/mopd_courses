"""Exact finite selection fixture. No simulation, model generation or real failures."""
from fractions import Fraction

original = {2: Fraction(1, 2), 6: Fraction(1, 2)}
survival = Fraction(4, 5)
unnormalized = {length: mass * survival ** length for length, mass in original.items()}
normalizer = sum(unnormalized.values())
accepted = {length: mass / normalizer for length, mass in unnormalized.items()}
for length in original:
    print(length, "original", float(original[length]), "accepted", float(accepted[length]))
print("mean original", float(sum(length * mass for length, mass in original.items())))
print("mean accepted", float(sum(length * mass for length, mass in accepted.items())))
# P(short | survives) = 1 / (1 + (4/5)^4), about .7094.
# Mean original4, accepted about3.1623. These are analytic toy quantities.
constant_acceptance = {length: mass * Fraction(1, 3) for length, mass in original.items()}
z = sum(constant_acceptance.values())
print("constant acceptance preserves law", {k: v / z for k, v in constant_acceptance.items()})
# Eventual resume without request dropping has a different acceptance contract.

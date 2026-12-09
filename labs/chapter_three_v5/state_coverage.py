"""Finite collection and replay accounting."""
from fractions import Fraction


def error_family_share(error_counts, row_counts):
    if not sum(row_counts):
        raise ValueError("No rows")
    return Fraction(sum(error_counts), sum(row_counts))


if __name__ == "__main__":
    print("fresh:", error_family_share([10], [100]))
    print("equal replay:", error_family_share([40, 10], [100, 100]))
    horizon, epsilon = 10, Fraction(1, 100)
    print("toy union-bound cost:", sum(min(1, t * epsilon) for t in range(1, horizon + 1)))
    whole_response = {"00": Fraction(1, 2), "11": Fraction(1, 2)}
    per_action = {x + y: Fraction(1, 4) for x in "01" for y in "01"}
    print("whole-response source:", whole_response)
    print("per-action source toy:", per_action)

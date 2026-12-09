"""Document mixture and target positions for a two-source toy corpus."""
from fractions import Fraction


def token_shares(document_weights, average_valid_counts):
    exposure = [weight * count for weight, count
                in zip(document_weights, average_valid_counts, strict=True)]
    total = sum(exposure)
    if total <= 0:
        raise ValueError("No target tokens")
    return [value / total for value in exposure]


def target_positions(document_ids):
    """A toy per-document loss masks transitions crossing document IDs."""
    return [i for i in range(1, len(document_ids))
            if document_ids[i] == document_ids[i - 1]]


if __name__ == "__main__":
    print("document mix 1:1 -> token mix:", token_shares([Fraction(1, 2)] * 2, [100, 400]))
    print("document mix 4:1 -> token mix:", token_shares([Fraction(4, 5), Fraction(1, 5)], [100, 400]))
    print("scored positions:", target_positions(["A"] * 3 + ["B"] * 3))
    # An implementation must also mask attention across the boundary when it
    # intends document isolation. Target positions alone do not provide it.

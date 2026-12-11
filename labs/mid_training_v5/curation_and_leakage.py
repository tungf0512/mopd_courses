"""MT5: supplied verifier counts and exact parent-family overlap.

This is not a trained verifier or a semantic deduplication algorithm.
"""
from hashlib import sha256


def digest(text):
    return sha256(text.encode("utf-8")).hexdigest()


def main():
    # Counts describe a hypothetical population; no evaluation data was scored.
    correct, incorrect = 60, 40
    sensitivity, false_positive_rate = 0.9, 0.2
    accepted_correct = correct * sensitivity
    accepted_incorrect = incorrect * false_positive_rate
    precision = accepted_correct / (accepted_correct + accepted_incorrect)
    print("Accepted correct / incorrect:", accepted_correct, accepted_incorrect)
    print("Expected precision:", precision, "= 54/62, about 87.1%")

    train = [("A", "Parent A, wording one"), ("B", "Parent B, wording one")]
    evaluation = [("A", "Parent A, wording two"), ("C", "Parent C, wording one")]
    hash_overlap = ({digest(text) for _, text in train}
                    & {digest(text) for _, text in evaluation})
    family_overlap = ({parent for parent, _ in train}
                      & {parent for parent, _ in evaluation})
    print("Exact hash overlap:", sorted(hash_overlap))
    print("Parent-family overlap:", sorted(family_overlap))
    print("Expected: no exact overlap, but family A crosses the split.")
    print("Parent IDs must themselves have trustworthy provenance.")


if __name__ == "__main__":
    main()

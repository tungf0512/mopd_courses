"""MT1: supplied token NLLs; compare objectives, not model quality.

No model, tokenizer, data download or training is run. Values are hypothetical.
"""
from math import isfinite


def masked_mean(losses, mask):
    if len(losses) != len(mask) or not losses:
        raise ValueError("Losses and mask must have equal, positive length")
    if any(not isfinite(x) or x < 0 for x in losses):
        raise ValueError("NLLs must be finite and nonnegative")
    if any(x not in (0, 1) for x in mask) or sum(mask) == 0:
        raise ValueError("Binary mask must retain at least one target")
    denominator = sum(mask)
    weights = [x / denominator for x in mask]
    return sum(w * loss for w, loss in zip(weights, losses)), weights


def main():
    # Five raw positions give four next-token targets. In this fixture,
    # raw position 1 belongs to the prompt; positions 2..4 to the assistant.
    raw_assistant_mask = [0, 0, 1, 1, 1]
    shifted_target_mask = raw_assistant_mask[1:]
    nlls = [0.2, 0.6, 1.0, 0.3]
    for name, mask in [("full", [1] * 4), ("assistant", shifted_target_mask)]:
        loss, weights = masked_mean(nlls, mask)
        print(name, "loss =", round(loss, 6), "weights =", weights)
    print("Expected means: 0.525 and 0.633333. Target sets differ.")


if __name__ == "__main__":
    main()

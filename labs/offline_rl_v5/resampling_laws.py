"""O6: exact finite resampling expectations; no data generation or model fitting."""


def tilt(probabilities, weights):
    masses = [p * w for p, w in zip(probabilities, weights)]
    if sum(masses) <= 0 or any(x < 0 for x in masses):
        raise ValueError("Need a nonnegative tilt with positive total mass")
    return [x / sum(masses) for x in masses]


def main():
    original = [0.5, 0.5]
    outcomes = [1, -1]
    prioritized = tilt(original, [9, 1])
    changed_mean = sum(p * r for p, r in zip(prioritized, outcomes))
    corrected_mean = sum(q * (p / q) * r for p, q, r in
                         zip(original, prioritized, outcomes))
    print("Outcome probabilities / mean:", prioritized, changed_mean)
    print("Importance-corrected original mean:", corrected_mean)
    for weights in [[1, 3], [3, 1]]:
        policy = tilt(original, weights)
        print("Policy", policy, "true advantage", sum(p * a for p, a in zip(policy, [-1, 1])))
    print("Uniform-transition trajectory masses for lengths 1/9:", [0.1, 0.9])
    print("Uniform-trajectory masses:", [0.5, 0.5])
    print("Expected changed reward .8; corrected 0; advantages +.5 and -.5.")


if __name__ == "__main__":
    main()

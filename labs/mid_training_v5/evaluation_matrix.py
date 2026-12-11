"""MT6: hypothetical four-cell contrasts, not measured model results.

No confidence interval is inferred from these four point scores.
"""


def main():
    # (mid-training present, SFT present) -> (task score, general score)
    scores = {(False, False): (40, 70), (True, False): (50, 68),
              (False, True): (60, 69), (True, True): (68, 67)}
    base, mid = scores[False, False], scores[True, False]
    sft, both = scores[False, True], scores[True, True]
    print("Mid gain before / after common SFT:", mid[0] - base[0], both[0] - sft[0])
    print("SFT gain before / after mid:", sft[0] - base[0], both[0] - mid[0])
    print("Interaction:", both[0] - mid[0] - sft[0] + base[0])
    print("Final general-score contrast:", both[1] - sft[1])
    mid_tokens, sft_tokens = 50, 10
    print("Mid+SFT / SFT-only token budgets:", mid_tokens + sft_tokens, sft_tokens)
    print("A 60-token-unit comparator needs its own measured score.")
    print("Expected: gains 10/8, 20/18; interaction -2; general contrast -2.")
    print("Retention requires a prespecified margin and suitable uncertainty.")


if __name__ == "__main__":
    main()

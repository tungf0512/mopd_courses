"""O2: conditional exponential tilt and detached actor normalization."""
from math import exp


def main():
    behavior = [0.8, 0.2]
    scores = [0, 2]
    unnormalized = [p * exp(score) for p, score in zip(behavior, scores)]
    total = sum(unnormalized)
    print("Ideal per-state AWR policy:", [x / total for x in unnormalized])
    alpha, action = 2.5, 1.0
    for offset in [0.0, 9.0]:
        q = action + offset
        coefficient = alpha / abs(q)
        # dQ/da=1. Coefficient is FIXED for this actor derivative.
        print("Q=a+", offset, "detached coefficient / RL gradient =", coefficient, coefficient)
    print("Expected gradients 2.5 and .25 despite identical action rankings.")
    print("Differentiating alpha*a/a at a>0 instead gives derivative zero.")
    safe_mean = 0.5
    lottery_mean = 0.1 * 1 + 0.9 * 0
    print("Safe / lottery expected reward:", safe_mean, lottery_mean)
    print("Filtering only reward-1 records retains lottery, not the better mean action.")


if __name__ == "__main__":
    main()

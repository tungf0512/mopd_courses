"""O9: supplied return labels, desired budgets and a stochastic counterexample."""


def returns_to_go(rewards):
    result = []
    total = 0
    for reward in reversed(rewards):
        total += reward
        result.append(total)
    return list(reversed(result))


def main():
    print("Achieved RTGs for (1,2,3):", returns_to_go([1, 2, 3]))
    desired = 8
    budgets = [desired]
    for observed_reward in [1, 2]:
        desired -= observed_reward
        budgets.append(desired)
    print("Desired budgets starting at 8:", budgets)
    print("Discounted recurrence for gamma=.5:", (2.75 - 1) / 0.5)
    p_safe, p_lottery = 0.5, 0.5
    joint_safe_success = p_safe * 0  # Safe reward is exactly .5, never 1.
    joint_lottery_success = p_lottery * 0.1
    conditional_lottery = joint_lottery_success / (joint_safe_success + joint_lottery_success)
    print("P(lottery | achieved G=1):", conditional_lottery)
    print("Deployment expected rewards: lottery .1, safe .5.")
    prefix_for_a1 = ["G0", "s0", "a0", "G1", "s1"]
    print("Causal prefix predicting a1:", prefix_for_a1, "(does not contain a1)")


if __name__ == "__main__":
    main()

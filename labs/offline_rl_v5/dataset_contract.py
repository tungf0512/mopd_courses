"""O1: supplied worlds and bootstrap semantics, not an environment evaluation."""


def td_target(reward, gamma, next_value, *, bootstrap):
    return reward + gamma * next_value * int(bootstrap)


def main():
    observed = [("A", 0)] * 4
    worlds = {"optimistic": {"A": 0, "B": 1}, "pessimistic": {"A": 0, "B": -1}}
    print("Logged data:", observed)
    for name, rewards in worlds.items():
        print(name, "same logged A outcomes; unobserved B reward =", rewards["B"])
    print("No estimator can distinguish these supplied worlds from A-only rows.")
    print("True terminal target:", td_target(1, 0.9, 10, bootstrap=False))
    print("Continuing timeout target:", td_target(1, 0.9, 10, bootstrap=True))
    print("Expected targets 1 and 10. A time limit is not always a true terminal.")


if __name__ == "__main__":
    main()

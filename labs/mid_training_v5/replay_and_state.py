"""MT3: exact quadratics and a supplied momentum state, not an LM run."""


def old_loss(theta):
    return theta ** 2 / 2


def new_loss(theta):
    return (theta - 2) ** 2 / 2


def main():
    # L = (1-alpha)*L_old + alpha*L_new has exact minimizer theta=2*alpha.
    for new_share in (0.25, 0.5, 0.75):
        optimum = 2 * new_share
        print("new share", new_share, "theta", optimum,
              "old loss", old_loss(optimum), "new loss", new_loss(optimum))

    budget = 1000
    replay_share = 0.2
    print("Fixed total budget: old/new tokens =",
          budget * replay_share, budget * (1 - replay_share))
    print("Keeping 1000 new tokens instead needs total =",
          budget / (1 - replay_share))

    # For this EMA definition, the retained history outweighs the new gradient.
    beta, old_momentum, current_gradient = 0.9, 1.0, -1.0
    next_momentum = beta * old_momentum + (1 - beta) * current_gradient
    print("Retained / reset EMA:", next_momentum, (1 - beta) * current_gradient)
    print("Expected retained EMA = 0.8. This is not a rule to always reset.")
    print("At theta=0 old gradient=0, yet any nonzero move raises old loss.")


if __name__ == "__main__":
    main()

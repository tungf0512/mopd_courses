"""Four-leaf exact fixture; no stochastic model or optimizer is run."""
from math import fsum, log


def bernoulli_kl(p, q):
    if not 0 < p < 1 or not 0 < q < 1:
        raise ValueError("This fixture requires interior probabilities")
    return p * log(p / q) + (1 - p) * log((1 - p) / (1 - q))


def exact_directions(alpha=.5, beta=.5, gamma=.5):
    """Negative KL ascent directions in the three independent student logits."""
    da, db = bernoulli_kl(beta, .5), bernoulli_kl(gamma, .8)
    root_direct = alpha * (1 - alpha) * log(alpha / (1 - alpha))
    local_descent = [
        root_direct,
        alpha * beta * (1 - beta) * log(beta / (1 - beta)),
        (1 - alpha) * gamma * (1 - gamma) * log(gamma * .2 / ((1 - gamma) * .8)),
    ]
    full_descent = local_descent.copy()
    full_descent[0] += alpha * (1 - alpha) * (da - db)
    objective = bernoulli_kl(alpha, .5) + alpha * da + (1 - alpha) * db
    return objective, [-g for g in local_descent], [-g for g in full_descent]


def enumerate_scores(alpha=.5, beta=.5, gamma=.5):
    """Expected detached-return score in the same independent-logit coordinates."""
    full = [[0.0, 0.0, 0.0] for _ in range(4)]
    immediate = [[0.0, 0.0, 0.0] for _ in range(4)]
    row = 0
    for first_a in (True, False):
        first_prob = alpha if first_a else 1 - alpha
        first_teacher = .5
        second_p = beta if first_a else gamma
        second_q = .5 if first_a else .8
        for second_x in (True, False):
            p_action = second_p if second_x else 1 - second_p
            q_action = second_q if second_x else 1 - second_q
            mass = first_prob * p_action
            reward_1 = log(first_teacher / first_prob)
            reward_2 = log(q_action / p_action)
            root_score = int(first_a) - alpha
            late_score = int(second_x) - second_p
            late_coordinate = 1 if first_a else 2
            full[row][0] = mass * (reward_1 + reward_2) * root_score
            immediate[row][0] = mass * reward_1 * root_score
            full[row][late_coordinate] = mass * reward_2 * late_score
            immediate[row][late_coordinate] = mass * reward_2 * late_score
            row += 1
    return [fsum(r[j] for r in full) for j in range(3)], [
        fsum(r[j] for r in immediate) for j in range(3)]


if __name__ == "__main__":
    print("KL, local ascent, full ascent:", exact_directions())
    print("Expected full-return and immediate score:", enumerate_scores())

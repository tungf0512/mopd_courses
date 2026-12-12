"""HF6: synthetic verdict probabilities and correlation assumptions; no AI calls."""


if __name__ == '__main__':
    p_a, p_b, p_other = .30, .20, .50
    print('probability of valid A/B output:', p_a + p_b)
    print('P(A | output in A/B):', p_a / (p_a + p_b))
    ab_first, ba_first = .8, .7
    print('canonical A probabilities AB / BA:', ab_first, 1 - ba_first)
    print('canonical mean / incorrect raw-position mean:',
          (ab_first + 1 - ba_first) / 2, (ab_first + ba_first) / 2)
    accuracy = .9
    print('majority of 3 independent equal-accuracy judges:',
          accuracy ** 3 + 3 * accuracy ** 2 * (1 - accuracy))
    print('majority when errors are perfectly shared:', accuracy)
    print('These are assumed probabilities, not measured calibration or judge performance.')

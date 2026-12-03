"""PB1: exact finite enumeration; no random sampling or real detector calls."""
from itertools import product


def conditional_probability(outcomes, event, given):
    denominator = sum(weight for outcome, weight in outcomes if given(outcome))
    if denominator <= 0:
        raise ValueError('Conditioning event requires positive mass.')
    return sum(weight for outcome, weight in outcomes if given(outcome) and event(outcome))/denominator


def main():
    outcomes = [(pair, 0.25) for pair in product([0, 1], repeat=2)]
    both = lambda pair: pair == (1, 1)
    print('both | at least one:', conditional_probability(outcomes, both, lambda pair: sum(pair) >= 1))
    print('both | first one:', conditional_probability(outcomes, both, lambda pair: pair[0] == 1))
    prevalence, sensitivity, false_positive_rate = 0.01, 0.9, 0.1
    true_positive = prevalence*sensitivity
    false_positive = (1-prevalence)*false_positive_rate
    print('toy rare-label posterior:', true_positive/(true_positive+false_positive))
    xs = [-1, 0, 1]
    mean_x = sum(xs)/3
    mean_y = sum(x*x for x in xs)/3
    covariance = sum(x*x*x for x in xs)/3-mean_x*mean_y
    print('X uniform {-1,0,1}, Y=X^2: covariance / P(Y=0) / P(Y=0|X=0):', covariance, 1/3, 1)
    print('independent bits after keeping X=Y:', [pair for pair, _ in outcomes if pair[0] == pair[1]])


if __name__ == '__main__':
    main()

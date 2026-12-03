"""SD8: finite logprob/support and combinatorial coverage bookkeeping only."""
from fractions import Fraction as F
from math import comb, log


def subset_pass(n, correct, k):
    if not 0 <= correct <= n or not 1 <= k <= n:
        raise ValueError('Need valid counts and 1<=k<=n')
    failures = n - correct
    missed = comb(failures, k) if failures >= k else 0
    return 1 - F(missed, comb(n, k))


def main():
    base = [F(3, 5), F(3, 10), F(1, 10)]
    kept_mass = sum(base[:2])
    behavior = [base[0] / kept_mass, base[1] / kept_mass, F(0)]
    print('base/behavior:', base, behavior)
    print('base logprob A:', log(base[0]), 'behavior logprob A:', log(behavior[0]))
    print('logprob difference and -logZ:', log(behavior[0]) - log(base[0]), -log(kept_mass))
    event = [F(0), F(0), F(1)]  # only excluded token C is a success
    print('target event expectation:', sum(p * f for p, f in zip(base, event)))
    print('every behavior sample gives event0;reweighting cannot recover missing C samples.')
    print('subset pass2,n5,c1:', subset_pass(5, 1, 2))
    print('record fields:', ['model/tokenizer/template', 'prompt/sample IDs', 'decoder order',
                             'stop reason', 'score semantics', 'RNG policy', 'budget'])
    print('No training,statistical simulation or generation API is run.')


if __name__ == '__main__':
    main()

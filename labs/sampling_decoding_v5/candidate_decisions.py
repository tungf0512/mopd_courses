"""SD6: analytic candidate/reference mass and utilities, no generated samples."""
from fractions import Fraction as F


def main():
    probabilities = [F(2, 5), F(7, 20), F(1, 4)]
    answers = ['A', 'B', 'B']
    answer_mass = {answer: sum(p for p, a in zip(probabilities, answers) if a == answer)
                   for answer in set(answers)}
    print('MAP path index:', max(range(3), key=lambda i: probabilities[i]))
    print('answer masses:', sorted(answer_mass.items()))
    success, attempts = F(1, 5), 5
    print('independent oracle pass5:', 1 - (1 - success)**attempts)
    utility = [[F(1), F(0), F(0)],
               [F(0), F(1), F(9, 10)],
               [F(0), F(9, 10), F(1)]]
    expected = [sum(p * u for p, u in zip(probabilities, row)) for row in utility]
    print('expected utilities A,B,C:', expected)
    print('expected-utility winner index:', max(range(3), key=lambda i: expected[i]))
    print('An imperfect selector is not an oracle;more votes can stabilize a wrong modal answer.')
    print('No reward/verifier/model or benchmark is invoked.')


if __name__ == '__main__':
    main()

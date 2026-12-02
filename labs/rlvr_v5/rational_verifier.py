"""A bounded rational-answer contract. Never evaluates or executes model text.

Accepted syntax: signed integer, finite decimal, or integer/positive integer.
PASS means equality under this contract, not proof of a reasoning trace.
"""
from dataclasses import dataclass
from fractions import Fraction
import re

GRAMMAR = re.compile(r'[+-]?(?:[0-9]+/[0-9]+|[0-9]+(?:\.[0-9]+)?)', re.ASCII)


@dataclass(frozen=True)
class Verdict:
    status: str
    reward: float | None
    reason: str


def parse_answer(text):
    if not isinstance(text, str) or len(text) > 80:
        raise ValueError('Not a string within the 80-character contract')
    text = text.strip()
    if not GRAMMAR.fullmatch(text):
        raise ValueError('Outside the accepted rational grammar')
    if sum(ch.isdigit() for ch in text) > 24:
        raise ValueError('Digit budget exceeded')
    try:
        return Fraction(text)
    except (ValueError, ZeroDivisionError) as error:
        raise ValueError('Invalid rational value') from error


def grade(response, gold):
    try:
        target = parse_answer(gold)
    except ValueError:
        return Verdict('ERROR', None, 'Gold answer violates the dataset contract')
    try:
        actual = parse_answer(response)
    except ValueError:
        # This task explicitly requires the rational grammar; invalid outputs get 0.
        return Verdict('INVALID', 0.0, 'Response outside the answer contract')
    if actual == target:
        return Verdict('PASS', 1.0, 'Exact rational equality')
    return Verdict('FAIL', 0.0, 'Valid rational value, unequal to gold')


def main():
    for response in ('1/2', '0.5', '2/4', '3/5', '1/0', 'print(42)', '9' * 81):
        print(repr(response), grade(response, '1/2'))
    print('bad gold', grade('0.5', 'broken'))
    print('This is a numeric checker, not a generated-code executor or sandbox.')


if __name__ == '__main__':
    main()

"""Splits a script into its top-level statements, enough for the scripts of this course.

It knows strings, templates, comments, regular expressions and brackets. It does not parse JavaScript:
split_v5.py checks in a browser that the pieces still run.
"""

import re

WORDS_BEFORE_REGEX = {'return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'yield', 'await'}
PLAIN = re.compile(r'[^\'"`/(){}\[\];]+')
STRINGS = {"'": re.compile(r"'(?:[^'\\\n]|\\.|\\\n)*'", re.S), '"': re.compile(r'"(?:[^"\\\n]|\\.|\\\n)*"', re.S)}
REGEX = re.compile(r'/(?![*/])(?:[^\\/\[\n]|\\.|\[(?:[^\]\\\n]|\\.)*\])+/[a-z]*')
BLOCK = re.compile(r'(?:async\s+)?function\b|if\b|for\b|while\b|class\b|try\b|\{')


def _template(source, i):
    """Index after the template literal that opens at i."""
    i += 1
    while source[i] != '`':
        if source[i] == '\\':
            i += 2
        elif source.startswith('${', i):
            i = _skip(source, i + 2)
        else:
            i += 1
    return i + 1


def _token(source, i, last):
    """(index after the token at i, last meaningful text)."""
    c = source[i]
    if c in STRINGS:
        return STRINGS[c].match(source, i).end(), '"'
    if c == '`':
        return _template(source, i), '"'
    if source.startswith('//', i):
        end = source.find('\n', i)
        return (len(source) if end < 0 else end), last
    if source.startswith('/*', i):
        return source.index('*/', i) + 2, last
    if c == '/':
        word = re.search(r'(\w+)\s*$', last)
        if (not last or last[-1] in '(,=:[!&|?{};+-*%<>~^' or word and word[1] in WORDS_BEFORE_REGEX):
            match = REGEX.match(source, i)
            if match:
                return match.end(), '"'
    if c in '\'"`/(){}[];':
        return i + 1, c
    end = PLAIN.match(source, i).end()
    text = source[i:end].rstrip()
    return end, text[-12:] if text else last


def _skip(source, i):
    """Index after the "}" that closes a ${ in a template."""
    depth, last = 0, '{'
    while True:
        c = source[i]
        if c == '}' and depth == 0:
            return i + 1
        depth += (c in '({[') - (c in ')}]')
        i, last = _token(source, i, last)


def statements(source):
    """Pieces that join back to the source; each holds one top-level statement and the comments before it."""
    output, start, i, depth, last, head = [], 0, 0, 0, '', None
    while i < len(source):
        c = source[i]
        if head is None and not c.isspace() and not source.startswith(('//', '/*'), i):
            head = i
        depth += (c in '({[') - (c in ')}]')
        i, last = _token(source, i, last) if not c.isspace() else (i + 1, last)
        if depth or head is None:
            continue
        ends = c == ';'
        if c == '}' and BLOCK.match(source, head):
            ends = not re.match(r'\s*(?:else|catch|finally)\b', source[i:i + 40])
        if ends:
            rest = re.match(r'[ \t]*(?://[^\n]*)?\n?', source[i:])
            i += rest.end()
            output.append(source[start:i])
            start, last, head = i, '', None
    if source[start:].strip():
        output.append(source[start:])
    return output

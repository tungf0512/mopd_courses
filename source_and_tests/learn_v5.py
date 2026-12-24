"""Two practice kinds that ask the reader to tell methods apart and to rebuild a derivation.

- curriculum_data/choose_v5/<id>.txt: sets of situations mixed from several chapters (interleaving),
  some of them in pairs that differ in one detail (contrasting cases).
- curriculum_data/fade_v5/<name>.txt: a worked derivation whose steps are hidden one more at a time
  (faded worked examples).

The formats are in docs/LEARN_V5.md.
"""

import re

import voice_v5 as voice
from course_paths import REPO_ROOT
from study_v5 import _parts, _placed

CHOOSE = REPO_ROOT / 'curriculum_data/choose_v5'
FADES = REPO_ROOT / 'curriculum_data/fade_v5'
STEP = re.compile(r'^(\d+)\. (.+)$')
ALT = re.compile(r'^\s+- (.+)$')


def _split(line, where):
    parts = [part.strip() for part in line.split(' :: ')]
    if len(parts) != 2 or not all(parts):
        raise ValueError(f'{where}: need "text :: reason": {line.strip()[:70]}')
    return parts


def choose_set(file, lessons):
    """{id, name, about, needs: [lesson], items: [question with 'at' and maybe 'pair']}."""
    where = file.name
    text = re.sub(r'(?m)^#.*\n', '', file.read_text(encoding='utf-8'))
    head, _, body = text.partition('\n')
    if not head.startswith('@ '):
        raise ValueError(f'{where}: the first line is "@ name | lessons to learn first | about"')
    name, needs, about = _parts(head[2:], 3, where)
    items = []
    for chunk in re.split(r'(?m)^(?=Q:)', body):
        if not chunk.strip():
            continue
        pair = re.findall(r'(?m)^P:(.*)$', chunk)
        chunk = re.sub(r'(?m)^P:.*\n?', '', chunk)
        question = _placed(voice._questions(chunk)[0], lessons, where)
        if pair:
            if not items or items[-1].get('pair') is not None:
                raise ValueError(f'{where}: "P:" belongs to the second question of a pair, after an ordinary one')
            question['pair'] = voice.inline(' '.join(pair[0].split()))
        items.append(question)
    unknown = [code for code in needs.split() if code not in lessons.ids]
    if unknown:
        raise ValueError(f'{where}: no lesson {unknown}')
    return {'id': file.stem, 'name': voice.inline(name), 'about': voice.inline(about),
            'needs': [lessons.ids[code] for code in needs.split()], 'items': items}


def choose(lessons):
    return [choose_set(file, lessons) for file in sorted(CHOOSE.glob('*.txt'))]


def fade(file, lessons):
    """{id, at: [lesson, section], title, task, steps: [{x, why, alts: [[x, why]]}], order: [step index]}."""
    head, *lines = file.read_text(encoding='utf-8').splitlines()
    fields = [part.strip() for part in head.removeprefix('#:').split('|')]
    if not head.startswith('#:') or len(fields) != 2:
        raise ValueError(f'{file.name}:1: need "#: section | title"')
    at = lessons.find(fields[0], file.name)
    if not at[1]:
        raise ValueError(f'{file.name}:1: {fields[0]} is a lesson, name one of its sections')
    task, steps, order = [], [], None
    for number, line in enumerate(lines, 2):
        where = f'{file.name}:{number}'
        if not line.strip() or line.startswith('#'):
            continue
        if line.startswith('order:'):
            order = [int(n) - 1 for n in line[6:].split()]
        elif STEP.match(line):
            n, text = STEP.match(line).groups()
            if int(n) != len(steps) + 1:
                raise ValueError(f'{where}: steps are numbered 1, 2, 3…')
            x, why = _split(text, where)
            steps.append({'x': voice.inline(x), 'why': voice.inline(why), 'alts': []})
        elif ALT.match(line):
            if not steps:
                raise ValueError(f'{where}: a wrong step needs a step above it')
            steps[-1]['alts'].append([voice.inline(part) for part in _split(ALT.match(line)[1], where)])
        elif steps:
            raise ValueError(f'{where}: after the first step only steps, "- wrong :: why" and "order:" may follow')
        else:
            task.append(line.strip())
    if not 3 <= len(steps) <= 8:
        raise ValueError(f'{file.name}: {len(steps)} steps, need 3 to 8')
    if not order or len(set(order)) != len(order) or not 2 <= len(order) <= 4 or not all(0 <= i < len(steps) for i in order):
        raise ValueError(f'{file.name}: need "order:" naming 2 to 4 different steps')
    for i, step in enumerate(steps):
        if (i in order) != (len(step['alts']) == 2) or (i not in order and step['alts']):
            raise ValueError(f'{file.name}: step {i + 1} needs exactly two wrong versions if it is in "order:", none otherwise')
    return {'id': file.stem, 'at': at, 'title': voice.inline(fields[1]),
            'task': '<br><br>'.join(voice.inline(p) for p in voice.paragraphs('\n'.join(task))), 'steps': steps, 'order': order}


def fades(lessons):
    return [fade(file, lessons) for file in sorted(FADES.glob('*.txt'))]

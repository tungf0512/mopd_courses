"""Data behind the daily review, the goal chooser, the checkpoints, the terms and the symbol tables.

Sources are the text files in curriculum_data/ux_v5. Lesson codes and sections are checked here,
so a renamed section stops the build instead of leaving a dead button on the page.
"""

import json
import re

import voice_v5 as voice
from course_paths import REPO_ROOT
from drills_v5 import drill_questions
from journey_v5 import order
from paths_v5 import path_of, read_paths

DATA = REPO_ROOT / 'curriculum_data/ux_v5'
SYMBOLS = DATA / 'symbols'
DEEP = DATA / 'deep'


class Lessons:
    """Codes, sections and plain text of every lesson, read from voice_v5."""

    def __init__(self):
        self.ids, self.sections, self.text = {}, {}, {}
        for run, _ in order():
            for lesson in run:
                source = (voice.DATA_DIR / f'{lesson}.md').read_text(encoding='utf-8')
                self.ids[source.split('\n', 1)[0].split('|')[1].strip()] = lesson
                self.sections.update((s, lesson) for s in re.findall(r'(?m)^## (\S+) \|', source))
                self.text[lesson] = source
        self.places = {code: i for i, code in enumerate(self.ids)}

    def find(self, place, where):
        """'F1.3' -> [lesson id, 'F1.3']; 'F1' -> [lesson id, '']."""
        if place in self.sections:
            return [self.sections[place], place]
        if place in self.ids:
            return [self.ids[place], '']
        raise ValueError(f'{where}: no lesson or section {place}')


def _parts(line, count, where):
    # A \| inside a formula is not a separator.
    parts = [part.strip() for part in re.split(r'(?<!\\)\|', line)]
    if len(parts) != count:
        raise ValueError(f'{where}: need {count} fields: {line[:70]}')
    return parts


def _groups(name, fields):
    """[(header fields, body)] of a file whose groups open with "@ "."""
    text = re.sub(r'(?m)^#.*\n', '', (DATA / name).read_text(encoding='utf-8'))
    for chunk in re.split(r'(?m)^@ ', text)[1:]:
        head, body = chunk.split('\n', 1)
        yield _parts(head, fields, name), body


def _placed(question, lessons, where):
    if 'sec' not in question:
        raise ValueError(f'{where}: missing "S:" line: {question["q"][:60]}')
    lesson, section = lessons.find(question.pop('sec'), where)
    return {**question, 'at': [lesson, section]}


def placement(lessons):
    return [{'id': key, 'name': name, 'skips': [lessons.ids[code] for code in codes.split()],
             'qs': [_placed(q, lessons, 'placement.txt') for q in voice._questions(body)]}
            for (key, name, codes), body in _groups('placement.txt', 3)]


def checkpoints(lessons, drills):
    output = []
    for (key, name, after, covers, about), body in _groups('checkpoints.txt', 5):
        items = []
        for chunk in re.split(r'(?m)^(?=Q:|drill:)', body):
            if chunk.startswith('drill:'):
                drill = chunk[6:].strip()
                if drill not in drills:
                    raise ValueError(f'checkpoints.txt: no drill {drill}')
                items.append({'drill': drill})
            elif chunk.strip():
                items += [_placed(q, lessons, 'checkpoints.txt') for q in voice._questions(chunk)]
        output.append({'id': key, 'name': name, 'about': about, 'after': lessons.ids[after],
                       'covers': [lessons.ids[code] for code in covers.split()], 'items': items})
    return output


def symbols(lesson):
    file, rows = SYMBOLS / f'{lesson}.txt', []
    for number, line in enumerate(file.read_text(encoding='utf-8').splitlines() if file.exists() else (), 1):
        if line.strip():
            parts = [part.strip() for part in line.split(' :: ')]
            if len(parts) != 3 or not re.fullmatch(r'\$[^$]+\$', parts[0]):
                raise ValueError(f'{file.name}:{number}: need "$symbol$ :: meaning :: section"')
            rows.append([voice.inline(parts[0]), voice.inline(parts[1]), parts[2]])
    return rows


def deep(lesson):
    """{section: who it is for}: the sections a reader may skip and still follow the next lesson."""
    file, rows = DEEP / f'{lesson}.txt', {}
    for number, line in enumerate(file.read_text(encoding='utf-8').splitlines() if file.exists() else (), 1):
        if line.strip() and not line.startswith('#'):
            section, _, reader = (part.strip() for part in line.partition(' :: '))
            if not reader or section in rows:
                raise ValueError(f'{file.name}:{number}: need "section :: who it is for", once per section')
            rows[section] = voice.inline(reader)
    return rows


def terms(lessons, glossary):
    """[[name, other spellings, [lesson, section], meaning, example, rough count of lessons using it]].

    A line with "=" borrows the meaning of the old glossary, so its example is empty.
    """
    old = {row[1].lower(): row for row in glossary}
    texts = [text.lower() for text in lessons.text.values()]
    output, seen = [], set()
    for line in (DATA / 'terms.txt').read_text(encoding='utf-8').splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        if line.startswith('='):
            name, also, place = _parts(line[1:], 3, 'terms.txt')
            if name.lower() not in old:
                raise ValueError(f'terms.txt: "{name}" is not in the old glossary')
            meaning, example = old[name.lower()][3], ''
        else:
            name, also, place, meaning, example = _parts(line, 5, 'terms.txt')
            if name.lower() in old:
                raise ValueError(f'terms.txt: "{name}" is already in the old glossary, start the line with "="')
        words = [name, *(word.strip() for word in also.split(';') if word.strip())]
        twice = [word for word in words if word.lower() in seen]
        if twice:
            raise ValueError(f'terms.txt: written twice: {twice}')
        seen.update(word.lower() for word in words)
        output.append([name, words[1:], lessons.find(place, 'terms.txt'), voice.inline(meaning), voice.inline(example),
                       sum(any(word.lower() in text for word in words) for text in texts)])
    return output


def study():
    from learn_v5 import choose  # it reads questions the way this module does
    lessons = Lessons()
    goals, needs = read_paths()
    drills = {}
    for drill in drill_questions():
        lesson, section = lessons.find(drill['sec'], 'drills_v5.py')
        drills[drill['id']] = {'at': [lesson, section], 'qs': [{k: q[k] for k in ('q', 'opts', 'a', 'exp', 'why')} for q in drill['items']]}
    glossary = json.loads((REPO_ROOT / 'curriculum_data/voice_shell_v5.json').read_text(encoding='utf-8'))['glossary']
    tables = {lesson: symbols(lesson) for lesson in lessons.ids.values()}
    for lesson, rows in tables.items():
        for row in rows:
            if lessons.sections.get(row[2]) != lesson:
                raise ValueError(f'symbols/{lesson}.txt: no section {row[2]}')
    folded = {lesson: deep(lesson) for lesson in lessons.ids.values()}
    for lesson, rows in folded.items():
        for section in rows:
            if lessons.sections.get(section) != lesson:
                raise ValueError(f'deep/{lesson}.txt: no section {section}')
    return {
        'goals': [{'id': g['id'], 'name': g['name'], 'about': g['about'], 'targets': [lessons.ids[c] for c in g['targets']],
                   'path': [lessons.ids[c] for c in path_of(g, needs, lessons.places)]} for g in goals],
        'placement': placement(lessons),
        'stops': checkpoints(lessons, drills),
        'drills': drills,
        'terms': terms(lessons, glossary),
        'deep': {lesson: rows for lesson, rows in folded.items() if rows},
        'symbols': {lesson: rows for lesson, rows in tables.items() if rows},
        'choose': choose(lessons),
    }

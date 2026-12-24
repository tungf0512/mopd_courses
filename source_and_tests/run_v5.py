"""Exercises the page can run and check: curriculum_data/run_v5/<lesson-id>.py. The format is in docs/RUN_V5.md."""

import re

import voice_v5 as voice
from course_paths import REPO_ROOT

DATA = REPO_ROOT / 'curriculum_data/run_v5'
PARTS = ('starter', 'solution', 'checks', 'note')


def exercise(lesson):
    """None, or {'sec','min','title','task','starter','solution','checks','note','wrong': [[expected words, code]]}."""
    file = DATA / f'{lesson}.py'
    if not file.exists():
        return None
    head, *chunks = re.split(r'(?m)^#% ', file.read_text(encoding='utf-8'))
    first, _, task = head.partition('\n')
    fields = [part.strip() for part in first.removeprefix('#:').split('|')]
    if not first.startswith('#:') or len(fields) != 3 or not re.fullmatch(r'\d+ phút', fields[1]):
        raise ValueError(f'{file.name}:1: need "#: section | 10 phút | title"')
    if any(line and not line.startswith('#') for line in task.splitlines()):
        raise ValueError(f'{file.name}: every line of the task starts with "#"')
    task = re.sub(r'(?m)^# ?', '', task)
    output = {'sec': fields[0], 'min': int(fields[1].split()[0]), 'title': voice.inline(fields[2]),
              'task': ''.join('<ul>' + ''.join(f'<li>{voice.inline(i)}</li>' for i in voice._items(part)) + '</ul>' if part.startswith('- ')
                              else f"<p>{voice.inline(' '.join(part.split()))}</p>" for part in re.split(r'\n\s*\n', task.strip())),
              'wrong': []}
    for chunk in chunks:
        name, _, body = chunk.partition('\n')
        name, _, expected = (part.strip() for part in name.partition('|'))
        if name == 'wrong':
            output['wrong'].append([expected, body.strip('\n') + '\n'])
        elif name not in PARTS or name in output:
            raise ValueError(f'{file.name}: unknown or repeated part "{name}"')
        elif name == 'note':
            output['note'] = voice.inline(' '.join(re.sub(r'(?m)^# ?', '', body).split()))
        else:
            output[name] = body.strip('\n') + '\n'
    missing = [name for name in PARTS if name not in output]
    if missing:
        raise ValueError(f'{file.name}: missing {missing}')
    return output


def exercises():
    """{lesson: exercise}, as the page needs it: without the wrong answers that only the tests use."""
    return {file.stem: {k: v for k, v in exercise(file.stem).items() if k != 'wrong'} for file in sorted(DATA.glob('*.py'))}


def try_exercise(item):
    """Errors found by really running the exercise. Call it in a process of its own."""
    from run_harness_v5 import run_answer
    errors = []
    failed = lambda result: next((c for c in result['checks'] if c['ok'] is False), None)
    result = run_answer(item['solution'], item['checks'])
    if result['error'] or failed(result):
        errors.append(f"lời giải không qua: {result['error'] or failed(result)}")
    if not 2 <= len(result['checks']) <= 4:
        errors.append(f"có {len(result['checks'])} kiểm tra, cần 2 đến 4")
    result = run_answer(item['starter'], item['checks'])
    if not result['error'] and not failed(result):
        errors.append('khung có sẵn đã qua hết kiểm tra')
    if result['error']:
        errors.append(f"khung có sẵn phải chạy được, đang báo: {result['error']}")
    if len(item['wrong']) < 2:
        errors.append('cần ít nhất hai bài làm sai (#% wrong)')
    for expected, code in item['wrong']:
        result = run_answer(code, item['checks'])
        said = result['error'] or failed(result)
        if not said or not expected or expected not in said['say']:
            errors.append(f'bài làm sai "{expected}" lại nhận: {said and said["say"]}')
    return errors

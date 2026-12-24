"""Check what is written for each lesson on the learning paths: questions, symbols, deep sections, exercise.

    python source_and_tests/ux_tool.py [--quick] [lesson-id …]

Without ids it checks every lesson on a path. --quick does not run the exercises.
Rules are in docs/QUIZ_V5.md and docs/RUN_V5.md.
"""

import math
import re
import subprocess
import sys

import voice_v5 as voice
from journey_v5 import order
from paths_v5 import path_of, read_paths
from run_v5 import exercise, try_exercise
from study_v5 import deep, symbols

SOURCE_DIR = voice.REPO_ROOT / 'source_and_tests'
CORE_WORDS = 2400  # fifteen minutes at the 160 syllables a minute the page counts with
LETTER = re.compile(r'(?i:đáp án|phương án|lựa chọn|chọn) [A-D]\b')


def shown(text):
    """Length of an option as the reader sees it, roughly: no tags, no TeX commands."""
    text = re.sub(r'<[^>]+>', '', text)
    return len(re.sub(r'\\[a-zA-Z]+|[\\${}^_*`]', '', text))


def lesson_files():
    """{code: id} and menu positions for every lesson."""
    ids = [lesson for run, _ in order() for lesson in run]
    heads = {lesson: (voice.DATA_DIR / f'{lesson}.md').read_text(encoding='utf-8').split('\n', 1)[0].split('|')[1].strip() for lesson in ids}
    return {heads[lesson]: lesson for lesson in ids}


MORE = voice.REPO_ROOT / 'curriculum_data/ux_v5/more.txt'


def more_lessons():
    """The next ring: lessons beside the paths that got the same care in phase four."""
    return [w for line in MORE.read_text(encoding='utf-8').splitlines() if not line.startswith('#') for w in line.split()]


def path_lessons():
    codes = lesson_files()
    places = {code: i for i, code in enumerate(codes)}
    goals, needs = read_paths()
    wanted = {code for goal in goals for code in path_of(goal, needs, places)}
    return [codes[code] for code in sorted(wanted, key=places.get)]


def questions(lesson):
    blocks = voice.parse((voice.DATA_DIR / f'{lesson}.md').read_text(encoding='utf-8'))['blocks']
    return [q for b in blocks for q in b.get('qs', [])], [b['idx'] for b in blocks if b.get('t') == 'h3']


def section_words(lesson):
    """{section: syllables of prose}; '' is the part before the first section."""
    text = (voice.DATA_DIR / f'{lesson}.md').read_text(encoding='utf-8')
    source, words, here = voice.parse(text), {'': 0}, ''
    kinds = {int(i): kind for i, kind in re.findall(r'(?m)^\[\[(\d+) (\w+)', text)}
    skip = {'quiz', 'code', 'reflist', 'frameworkmap', 'anim', 'play', 'conceptlab', 'viz', 'fig', 'gpulab'}

    def count(value):
        if isinstance(value, str):
            return len(re.sub(r'<[^>]+>', ' ', value).split())
        if isinstance(value, dict):
            return sum(count(v) for k, v in value.items() if k not in ('t', '$'))
        return sum(map(count, value)) if isinstance(value, list) else 0

    for block in source['blocks']:
        kind = block.get('t') or kinds[block['$']]
        if kind == 'h3':
            here = block['idx']
            words[here] = 0
        if kind not in skip:
            words[here] += count(block)
    return words


def check_deep(lesson, items):
    words, rows = section_words(lesson), deep(lesson)
    core = sum(n for section, n in words.items() if section not in rows)
    errors = [f'deep: không có mục {section}' for section in rows if section not in words]
    if core > CORE_WORDS:
        errors.append(f'phần lõi dài {core} tiếng, tối đa {CORE_WORDS} (15 phút). Các mục: ' + ', '.join(f'{s}={n}' for s, n in words.items() if s and s not in rows))
    asked = [q['sec'] for q in items if q.get('sec') in rows]
    if len(asked) > 1:
        errors.append(f'{len(asked)} câu hỏi về mục đào sâu {asked}, tối đa 1')
    return errors


def check_why(items):
    errors = []
    for number, q in enumerate(items, 1):
        why = q.get('why') or [''] * len(q['opts'])
        for i, text in enumerate(why):
            letter = 'ABCDEFGH'[i]
            if i == q['a'] and text:
                errors.append(f'câu {number}: ">{letter})" là đáp án đúng, không cần phản hồi')
            elif i != q['a'] and not 25 <= shown(text) <= 230:
                errors.append(f'câu {number}: phản hồi ">{letter})" dài {shown(text)} ký tự, cần 25 đến 230')
        if len({t for t in why if t}) != sum(map(bool, why)):
            errors.append(f'câu {number}: hai phản hồi giống hệt nhau')
    return errors


def check_run(lesson, sections):
    item = exercise(lesson)
    if item is None:
        return ['chưa có curriculum_data/run_v5/' + lesson + '.py']
    return [] if item['sec'] in sections else [f"bài code: không có mục {item['sec']}"]


def run_all(lessons):
    """Run each exercise in a process of its own; an endless loop is reported instead of waited for."""
    work = {}
    for lesson in lessons:
        code = f"from run_v5 import *; print(*try_exercise(exercise('{lesson}')), sep='\\n')"
        work[lesson] = subprocess.Popen([sys.executable, '-c', code], cwd=SOURCE_DIR, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    output = {}
    for lesson, process in work.items():
        try:
            output[lesson] = [line for line in process.communicate(timeout=60)[0].splitlines() if line]
        except subprocess.TimeoutExpired:
            process.kill()
            output[lesson] = ['chạy quá 60 giây']
    return output


def place(question):
    """'longest', 'shortest' or '' for the right option, compared with the other three."""
    sizes = [shown(option) for option in question['opts']]
    right, others = sizes[question['a']], sizes[:question['a']] + sizes[question['a'] + 1:]
    return 'longest' if right > max(others) else 'shortest' if right < min(others) else ''


def check(lesson):
    errors = []
    items, sections = questions(lesson)
    count = {kind: sum(place(q) == kind for q in items) for kind in ('longest', 'shortest')}
    if count['longest'] > max(1, len(items) // 3):
        errors.append(f"đáp án đúng dài nhất ở {count['longest']}/{len(items)} câu, tối đa {max(1, len(items) // 3)}")
    if count['shortest'] > max(1, math.ceil(len(items) * .4)):
        errors.append(f"đáp án đúng ngắn nhất ở {count['shortest']}/{len(items)} câu")
    for number, q in enumerate(items, 1):
        sizes = [shown(option) for option in q['opts']]
        if max(sizes) > 24 and max(sizes) > 1.7 * min(sizes):
            errors.append(f'câu {number}: độ dài lựa chọn {sizes}, nên trong khoảng 1,7 lần')
        if len(set(q['opts'])) != len(q['opts']):
            errors.append(f'câu {number}: hai lựa chọn trùng nhau')
        if q.get('sec') not in sections:
            errors.append(f"câu {number}: dòng S: phải là một mục của bài, đang là {q.get('sec')}")
        if LETTER.search(q['exp']):
            errors.append(f'câu {number}: lời giải gọi lựa chọn bằng chữ cái, hãy viết ‹B› hoặc nhắc lại ý')
    try:
        rows = symbols(lesson)
        if not 4 <= len(rows) <= 14:
            errors.append(f'bảng ký hiệu có {len(rows)} dòng, cần 4 đến 14')
        errors += [f'ký hiệu {row[0]}: không có mục {row[2]}' for row in rows if row[2] not in sections]
    except ValueError as error:
        errors.append(str(error))
    return errors + check_why(items) + check_deep(lesson, items) + check_run(lesson, sections)


def main():
    quick, flags = '--quick' in sys.argv, {'--quick', '--more'}
    lessons, bad = [a for a in sys.argv[1:] if a not in flags] or (more_lessons() if '--more' in sys.argv else path_lessons()), 0
    ran = {}
    ready = [] if quick else [lesson for lesson in lessons if (voice.REPO_ROOT / f'curriculum_data/run_v5/{lesson}.py').exists()]
    for i in range(0, len(ready), 6):
        ran.update(run_all(ready[i:i + 6]))
    for lesson in lessons:
        try:
            errors = check(lesson) + ran.get(lesson, [])
        except ValueError as error:
            errors = [str(error)]
        bad += bool(errors)
        print(('LỖI ' if errors else 'ok  ') + lesson, *('\n     ' + e for e in errors))
    items = [q for lesson in lessons for q in questions(lesson)[0]]
    longest = sum(place(q) == 'longest' for q in items)
    print(f'{len(lessons)} bài, {len(items)} câu, đáp án đúng dài nhất {longest / len(items):.0%}, ngắn nhất {sum(place(q) == "shortest" for q in items) / len(items):.0%}')
    return bool(bad)


if __name__ == '__main__':
    raise SystemExit(main())

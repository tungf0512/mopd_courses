"""Last authoring stage: hands-on playgrounds, richer scene controls and the thread between lessons.

It runs after voice_v5, so nothing here moves the anchored blocks of a voice file.
"""

from html import unescape
import json
import re

from course_paths import REPO_ROOT
from voice_v5 import ANCHOR, inline

SOURCE_DIR = REPO_ROOT / 'source_and_tests'
DATA_DIR = REPO_ROOT / 'curriculum_data/journey_v5'
MARKER = '/* Journey · playgrounds, guess-first scenes, links between lessons */'
FIELDS = {'from', 'to', 'role', 'start', 'recall', 'end'}


def order(parts=False):
    """`codes | chapter name` per line: the menu order as [[ids], name or ''] runs.

    `@ name | sentence` opens a part of the menu; `parts=True` returns [name, sentence, [ids]] instead.
    """
    codes = {}
    for path in (REPO_ROOT / 'curriculum_data/voice_v5').glob('*.md'):
        lesson, code = [part.strip() for part in path.read_text(encoding='utf-8').split('\n', 1)[0].removeprefix('@lesson ').split('|')[:2]]
        codes[code] = lesson
    runs, seen, sections = [], [], []
    for number, line in enumerate((DATA_DIR / 'order.txt').read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        if line.count('|') != 1:
            raise ValueError(f'order.txt:{number}: need "codes | chapter name"')
        wanted, group = [part.strip() for part in line.split('|')]
        if wanted.startswith('@'):
            sections.append([wanted[1:].strip(), group, []])
            continue
        if not sections:
            raise ValueError(f'order.txt:{number}: open a part with "@ name | sentence" first')
        run = []
        for word in wanted.split():
            span = re.fullmatch(r'([A-Z]+)(\d+)-\1(\d+)', word)
            run += [f'{span[1]}{k}' for k in range(int(span[2]), int(span[3]) + 1)] if span else [word]
        unknown = [code for code in run if code not in codes]
        if not run or unknown:
            raise ValueError(f'order.txt:{number}: unknown lesson ' + ', '.join(unknown))
        seen += run
        sections[-1][2] += [codes[code] for code in run]
        runs.append([[codes[code] for code in run], group])
    wrong = sorted({code for code in seen if seen.count(code) > 1} | (set(codes) - set(seen)))
    if wrong:
        raise ValueError('order.txt: every lesson needs exactly one place: ' + ', '.join(wrong))
    return sections if parts else runs


def _files(folder):
    return sorted((SOURCE_DIR / folder).glob('*.js'))


def names(folder, const):
    found = [m for path in _files(folder) for m in re.findall(r'(?m)^' + const + r'\.(\w+)\s*=', path.read_text(encoding='utf-8'))]
    if len(found) != len(set(found)):
        raise ValueError(f'Repeated {const} name: ' + ', '.join(sorted({n for n in found if found.count(n) > 1})))
    return set(found)


def playgrounds():
    """`lesson | playground | heading number | lens`, one line per use."""
    output, known = {}, names('playgrounds_v5', 'PLAY')
    for path in sorted((DATA_DIR / 'playgrounds').glob('*.txt')):
        for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            if not line.strip() or line.startswith('#'):
                continue
            parts = [part.strip() for part in line.split(' | ')]
            if len(parts) != 4 or not all(parts):
                raise ValueError(f'{path.name}:{number}: need "lesson | playground | heading | lens"')
            lesson, play, heading, lens = parts
            if play not in known:
                raise ValueError(f'{path.name}:{number}: unknown playground {play}')
            uses = output.setdefault(lesson, [])
            if any(use['play'] == play for use in uses):
                raise ValueError(f'{path.name}:{number}: {play} is already in {lesson}')
            uses.append({'t': 'play', 'id': f'play-{lesson}-{len(uses) + 1}', 'play': play, 'at': heading, 'lens': inline(lens)})
    return output


def scenes():
    """`lesson | scene | heading number | lens`: a scene of its own at the end of that section, beside the shared ones."""
    from enrichment_v5 import animation_assignments, scene_names
    output, known, first = {}, scene_names(), animation_assignments()
    for path in sorted((DATA_DIR / 'scenes').glob('*.txt')):
        for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            if not line.strip() or line.startswith('#'):
                continue
            parts = [part.strip() for part in line.split(' | ')]
            if len(parts) != 4 or not all(parts):
                raise ValueError(f'{path.name}:{number}: need "lesson | scene | heading | lens"')
            lesson, scene, heading, lens = parts
            if scene not in known:
                raise ValueError(f'{path.name}:{number}: unknown scene {scene}')
            uses = output.setdefault(lesson, [])
            if any(use['scene'] == scene for use in [*uses, *first.get(lesson, [])]):
                raise ValueError(f'{path.name}:{number}: {scene} is already in {lesson}')
            uses.append({'t': 'anim', 'id': f'anim-{lesson}-s{len(uses) + 1}', 'scene': scene, 'at': heading, 'lens': inline(lens)})
    return output


def bridges():
    lessons, chapters = {}, {}
    for path in sorted((DATA_DIR / 'bridges').glob('*.json')):
        data = json.loads(path.read_text(encoding='utf-8'))
        for key, item in data.get('lessons', {}).items():
            if key in lessons:
                raise ValueError(f'{path.name}: {key} is written twice')
            if set(item) != FIELDS or not isinstance(item['from'], list) or set(item['recall']) != {'q', 'a'}:
                raise ValueError(f'{path.name}: {key} needs exactly {sorted(FIELDS)}')
            lessons[key] = {**item, 'role': inline(item['role']), 'start': inline(item['start']), 'end': inline(item['end']),
                            'recall': {k: inline(v) for k, v in item['recall'].items()}}
        for key, story in data.get('chapters', {}).items():
            if key in chapters:
                raise ValueError(f'{path.name}: chapter {key} is written twice')
            chapters[key] = inline(story)
    return lessons, chapters


def _replace_once(html, old, new):
    if html.count(old) != 1:
        raise ValueError(f'Journey anchor found {html.count(old)} times: ' + old[:70])
    return html.replace(old, new, 1)


def journey_html(html):
    if MARKER in html:
        return html
    lessons, chapters = bridges()
    data = json.dumps({'scenes': scenes(), 'plays': playgrounds(), 'bridges': lessons, 'chapters': chapters},
                      ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    code = ['const MENU_ORDER_V5 = ' + json.dumps(order(), ensure_ascii=False, separators=(',', ':')) + ';',
            'const MENU_PARTS_V5 = ' + json.dumps(order(parts=True), ensure_ascii=False, separators=(',', ':')) + ';', (SOURCE_DIR / 'menu_v5.js').read_text(encoding='utf-8')]
    code += [(SOURCE_DIR / 'stage_v5.js').read_text(encoding='utf-8'), (SOURCE_DIR / 'space_v5.js').read_text(encoding='utf-8')]
    code += ['{ const K = ANIM_V5.kit;\n' + path.read_text(encoding='utf-8') + '\n}' for path in _files('anim_play_v5')]
    code += ['{ const K = ANIM_V5.kit;\n' + path.read_text(encoding='utf-8') + '\n}' for path in _files('playgrounds_v5') + _files('anim_space_v5')]
    code += ['const JOURNEY_V5 = ' + data + ';', (SOURCE_DIR / 'journey_v5.js').read_text(encoding='utf-8')]
    html = _replace_once(html, ANCHOR, MARKER + '\n' + '\n'.join(code) + '\n' + ANCHOR)
    html = _replace_once(html, '</style>', (SOURCE_DIR / 'stage_v5.css').read_text(encoding='utf-8') + '</style>') \
        if html.count('</style>') == 1 else html.replace('</head>', '<style>\n' + (SOURCE_DIR / 'stage_v5.css').read_text(encoding='utf-8') + '</style>\n</head>', 1)
    html = _replace_once(html, "    case 'anim': return animV5HTML(b);", "    case 'anim': return animV5HTML(b);\n    case 'play': return playV5HTML(b);")
    html = _replace_once(html, '  bindAnimV5(c);', '  bindAnimV5(c);\n  bindPlayV5(c);\n  bindJourneyV5(c, l);')
    # The tool map waits until the lesson is over, so the lead-in runs straight into the text.
    html = _replace_once(html, "  h+=l.blocks.filter(b=>b.t==='frameworkmap').map(blockHTML).join('');", '  h+=journeyStartHTML(l);')
    html = _replace_once(html, '  h+=animV5Jump(l);\n  h+=courseLabJumpHTML(l);\n', '')
    return _replace_once(html, '  // pager\n  h+=pagerHTML();', "  h+=l.blocks.filter(b=>b.t==='frameworkmap').map(blockHTML).join('');\n  h+=journeyEndHTML(l);\n  // pager\n  h+=pagerHTML();")

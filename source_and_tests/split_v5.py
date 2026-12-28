"""Turns the one-file course into the published page: a small page, one file per chapter, and a service worker.

The one-file page builds its lessons in the browser, step by step. Here Chromium runs those steps once and the
result is written out, so readers do not repeat them: the page keeps titles, sections and question keys, and
fetches a chapter when one of its lessons opens (split_page_v5.js).
"""

import base64
import gzip
import hashlib
import itertools
import json
import re

from course_paths import REPO_ROOT, V5_HTML
from js_statements import statements

FILES = V5_HTML.parent / 'v5'
KATEX = FILES / 'katex'
KATEX_VERSION = '0.16.9'
CDN = f'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/{KATEX_VERSION}/'
KATEX_TAGS = (f'<link rel="stylesheet" href="{CDN}katex.min.css">\n<script defer src="{CDN}katex.min.js"></script>\n'
              f'<script defer src="{CDN}contrib/auto-render.min.js" onload="window.__katexReady=true; if(window.__rerenderMath) window.__rerenderMath();"></script>\n')
COMMENTS = re.compile(r'(?:\s|//[^\n]*(?:\n|$)|/\*.*?\*/)+', re.S)
SCENES = re.compile(r'(?m)^((?:PLAY|SPACE)\.\w+) = ')
THREE = REPO_ROOT / 'source_and_tests/vendor/three-0.188.0.v5.min.js'
READ = """() => { const index = buildSearch(), text = v => JSON.stringify(v);
  return {
    lessons: LESSONS.map(l => ({id: l.id, group: l.group, blocks: text(l.blocks || null), plays: (l.blocks || []).flatMap(b => b.t === 'play' ? ['PLAY.' + b.play] : b.t === 'anim' && SPACE[b.scene] ? ['SPACE.' + b.scene] : []),
      head: {...l, blocks: l.blocks && [...l.blocks.filter(b => b.t === 'h3').map(b => ({t: 'h3', idx: b.idx, x: b.x})),
        ...(l.blocks.some(b => b.t === 'quiz') ? [{t: 'quiz', qs: quizItems(l.id).map(q => ({k: quizKey(q), sec: q.sec || ''}))}] : [])],
        times: l.blocks && lessonTimes(l)}, whole: !!(l.hero || l.glossary)})),
    glossary: text(GLOSSARY), journey: text({...JOURNEY_V5, plays: undefined, scenes: undefined}),
    search: Object.fromEntries(index.lessons.map(x => [x.l.id, x.secs.map(s => s.body)]))}; }"""


def dump(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def once(text, old, new):
    if text.count(old) != 1:
        raise ValueError(f'Split anchor found {text.count(old)} times: {old[:70]}')
    return text.replace(old, new, 1)


def single_file(html):
    """The same page with the formula library inside, so one saved file is enough."""
    if KATEX_TAGS not in html:
        return html
    font = lambda m: 'url(data:font/woff2;base64,' + base64.b64encode((KATEX / m[1]).read_bytes()).decode() + ')'
    css = re.sub(r'url\((fonts/[^?)]+)\?[^)]*\)', font, (KATEX / 'katex.min.css').read_text(encoding='utf-8'))
    scripts = ''.join('<script>' + (KATEX / name).read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>\n' for name in ('katex.min.js', 'auto-render.min.js'))
    # three.js sleeps as plain text until a scene in space comes near the screen (space_v5.js).
    three = '<script type="text/plain" id="three-v5">' + THREE.read_text(encoding='utf-8').replace('</script', '<\\/script') + '</script>\n'
    return once(html, KATEX_TAGS, f'<style>{css}</style>\n{scripts}{three}<script>window.__katexReady = true;</script>\n')


def read_course(html):
    """The finished lessons, as the browser sees them."""
    from playwright.sync_api import sync_playwright
    with sync_playwright() as runtime:
        browser = runtime.chromium.launch()
        page = browser.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/*', lambda route: route.fulfill(body=html, content_type='text/html; charset=utf-8') if route.request.url == 'http://course.test/' else route.abort())
        page.goto('http://course.test/', wait_until='domcontentloaded', timeout=120000)
        course = page.evaluate(READ)
        browser.close()
    if errors:
        raise ValueError('The one-file page has errors: ' + '; '.join(errors))
    return course


def core_script(script, course):
    """(the page's own code without the lesson texts, [[scene names, code]] of the playgrounds)."""
    kept, scenes = [], []
    for piece in statements(script):
        start = COMMENTS.match(piece)
        code = piece[start.end():] if start else piece
        if re.match(r'(?:async )?function ', code):
            kept.append(['', piece])
        elif code.startswith('const LESSONS = '):
            kept.append(['LESSONS', '/*LESSONS*/\n'])
        elif code.startswith('const GLOSSARY = '):
            kept.append(['GLOSSARY', f"const GLOSSARY = {course['glossary']};\n"])
        elif code.startswith('const JOURNEY_V5 = '):
            kept.append(['JOURNEY_V5', f"const JOURNEY_V5 = {course['journey']};\n"])
        elif SCENES.search(code) and code.startswith('{'):
            scenes.append([SCENES.findall(code), code])
        elif re.match(r'const \w+ ?=|let ', code):
            name = re.match(r'const (\w+) ?=', code)
            kept.append([name[1] if name else '', piece])
        elif not re.search(r'\b(?:LESSONS|GLOSSARY)\b', code):  # what is left out here has already shaped the lessons
            kept.append(['', piece])
    while True:  # texts that only those steps used
        names = [name for name, _ in kept if name]
        used = {name: 0 for name in names}
        for _, piece in kept:
            for word in set(re.findall(r'\b[A-Z][A-Z0-9_]*\b', piece)) & used.keys():
                used[word] += 1
        left = [[name, piece] for name, piece in kept if not name.isupper() or len(piece) < 2000 or used[name] > 1]
        if len(left) == len(kept):
            return ''.join(piece for _, piece in kept), scenes
        kept = left


def split_page(html):
    """{path under latest/: bytes} of the published course, without the formula library."""
    course = read_course(html)
    first = html.index('const LESSONS = ')
    start = html.rindex('<script>', 0, first)
    end = html.index('</script>', first)
    core, scenes = core_script(html[start + 8:end], course)
    files = {}

    def add(name, text):
        data = text.encode()
        files['v5/' + name] = data
        return f'{name}?v={hashlib.sha256(data).hexdigest()[:8]}'

    scene_file = {scene: name for number, (names, code) in enumerate(scenes, 1) for name in [add(f'hinh-{number:02d}.js', code)] for scene in names}
    heads = {}
    for _, run in itertools.groupby((l for l in course['lessons'] if not l['whole']), key=lambda l: l['group']):
        run = list(run)
        file = add(f"bai-{run[0]['id']}.js", 'addLessons({' + ',\n'.join(f"{dump(l['id'])}:" + l['blocks'].replace('</', '<\\/') for l in run) + '});\n')
        for lesson in run:
            heads[lesson['id']] = {**lesson['head'], 'needs': [file, *sorted({scene_file[p] for p in lesson['plays']})]}
    search = add('tim-kiem.js', f"addSearchText({dump(course['search'])});\n")
    three = add('three.js', THREE.read_text(encoding='utf-8'))
    katex = [f'{f.relative_to(FILES)}?v={KATEX_VERSION}' for f in sorted(KATEX.rglob('*')) if f.is_file() and f.name != 'LICENSE']
    lessons = [heads.get(l['id']) or {k: v for k, v in l['head'].items() if v is not None} for l in course['lessons']]
    core = once(core, '/*LESSONS*/', 'const LESSONS = [\n' + ',\n'.join(map(dump, lessons)) + '\n];')
    names = sorted({f for l in lessons for f in l.get('needs', ())}) + [search, three, *katex]
    mb = round((sum(len(gzip.compress(data, 6, mtime=0)) for data in files.values()) + sum(f.stat().st_size for f in KATEX.rglob('*') if f.is_file())) / 1e6 + .5)
    # The page asks for itself and for this file by other routes, so the list leaves them out.
    core = once(core, 'const CHUNKS_V5 = null;', f'const CHUNKS_V5 = {dump({"search": search, "all": names, "mb": mb})};')
    core = once(core, 'const THREE_FILE_V5 = null;', f'const THREE_FILE_V5 = {dump(three)};')
    main = add('khoa-hoc.js', core)
    page = html[:start] + f'<script src="v5/{main}"></script>' + html[end + 9:]
    local = f'v5/katex/%s?v={KATEX_VERSION}'
    page = once(page, KATEX_TAGS, KATEX_TAGS.replace(CDN + 'katex.min.css', local % 'katex.min.css').replace(CDN + 'katex.min.js', local % 'katex.min.js').replace(CDN + 'contrib/auto-render.min.js', local % 'auto-render.min.js'))
    files[V5_HTML.name] = page.encode()
    files['sw.js'] = (REPO_ROOT / 'source_and_tests/sw_v5.js').read_bytes()
    return files


def write_course(html):
    """Writes the published course and removes lesson files that no longer exist."""
    files = split_page(html)
    for old in FILES.glob('*.js'):
        if f'v5/{old.name}' not in files:
            old.unlink()
    for name, data in files.items():
        (V5_HTML.parent / name).write_bytes(data)
    return files

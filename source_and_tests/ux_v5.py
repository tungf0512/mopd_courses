"""Reader experience stage: lesson addresses, folded menu, search, keyboard, quiz levels, daily review, paths, checkpoints.

It runs last. `ux_page_v5.js` replaces page functions of the same name; `ux_v5.js` adds new ones.
"""

import json

from course_paths import REPO_ROOT
from learn_v5 import fades
from run_v5 import exercises
from project_v5 import project_pages
from study_v5 import Lessons, study
from voice_v5 import ANCHOR, swap_functions

SOURCE_DIR = REPO_ROOT / 'source_and_tests'
SYNONYMS = REPO_ROOT / 'curriculum_data/ux_v5/search_synonyms.txt'
MARKER = '/* Reader experience · addresses, search, quiz levels */'
# Before the first paint, so the page does not flash in the other theme.
THEME = """<script>
try { const t = localStorage.getItem('mopd_theme_v5'); document.documentElement.dataset.theme = t === 'day' || t === 'night' ? t : matchMedia('(prefers-color-scheme: light)').matches ? 'day' : 'night'; } catch (e) {}
</script>
"""

# New terms join the glossary page and the search box; borrowed ones are there already.
ADD_TERMS = "for (const [name, also, , meaning, example] of STUDY_V5.terms) if (example) GLOSSARY.push([name, also.join(', ') || '—', meaning + ' <span class=\"g-ex\">Ví dụ: ' + example + '</span>']);"


# An exercise closes the section that teaches it.
ADD_RUNS = """for (const l of LESSONS) {
  const run = RUN_V5[l.id]; if (!run) continue;
  const at = l.blocks.findIndex(b => b.t === 'h3' && b.idx === run.sec), next = l.blocks.findIndex((b, i) => i > at && ['h3', 'summary', 'quiz', 'reflist'].includes(b.t));
  l.blocks.splice(next < 0 ? l.blocks.length : next, 0, {t: 'run', ...run});
}"""


# A worked example closes the section that teaches it, after the exercise if there is one.
ADD_FADES = """for (const f of FADE_V5) {
  const l = LESSONS.find(x => x.id === f.at[0]), at = l.blocks.findIndex(b => b.t === 'h3' && b.idx === f.at[1]), next = l.blocks.findIndex((b, i) => i > at && ['h3', 'summary', 'quiz', 'reflist'].includes(b.t));
  l.blocks.splice(next < 0 ? l.blocks.length : next, 0, {t: 'fade', ...f});
}"""


def synonyms():
    groups = []
    for number, line in enumerate(SYNONYMS.read_text(encoding='utf-8').splitlines(), 1):
        if not line.strip() or line.startswith('#'):
            continue
        group = [part.strip() for part in line.split('=')]
        if len(group) < 2 or not all(group):
            raise ValueError(f'{SYNONYMS.name}:{number}: need "a = b"')
        groups.append(group)
    return groups


def _replace_once(html, old, new):
    if html.count(old) != 1:
        raise ValueError(f'Reader experience anchor found {html.count(old)} times: ' + old[:70])
    return html.replace(old, new, 1)


def ux_html(html):
    if MARKER in html:
        return html
    read = lambda name: (SOURCE_DIR / name).read_text(encoding='utf-8')
    html = swap_functions(html, read('ux_page_v5.js'))
    dump = lambda value: json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    html = _replace_once(html, ANCHOR, f'{MARKER}\nconst SEARCH_WORDS_V5 = {dump(synonyms())};\nconst STUDY_V5 = {dump(study())};\n{ADD_TERMS}\n'
                         f'const PROJECT_V5 = {dump(project_pages(Lessons()))};\nconst RUN_V5 = {dump(exercises())};\nconst RUN_HARNESS_V5 = {dump(read("run_harness_v5.py"))};\n{ADD_RUNS}\n'
                         f'const FADE_V5 = {dump(fades(Lessons()))};\n{ADD_FADES}\n'
                         + '\n'.join(read(name) for name in ('split_page_v5.js', 'ux_v5.js', 'study_v5.js', 'run_page_v5.js', 'project_v5.js', 'learn_page_v5.js')) + '\n' + ANCHOR)
    html = _replace_once(html, '</head>', THEME + '<style>\n' + read('ux_v5.css') + read('study_v5.css') + read('run_page_v5.css') + read('learn_v5.css') + '</style>\n</head>')
    html = _replace_once(html, 'window.__rerenderMath = function(){ renderMath(); };', 'window.__rerenderMath = function(){ renderMath(); settleScroll(); };')
    html = _replace_once(html, '  await Store.load();\n', '  await Store.load();\n  const opened = routeBoot();\n')
    html = _replace_once(html, "sub.textContent='Chưng cất tri thức · '+LEARNING_IDS.length+' bài học';", "sub.textContent='Chưng cất tri thức';")
    return _replace_once(html, '  renderLesson();\n  refreshProgressUI();\n})();', '  initReader();\n  renderLesson();\n  refreshProgressUI();\n  opened();\n})();')

"""The teacher-voice text and its KaTeX notation, as the student sees them."""

import json
import re

import pytest

import voice_tool
import voice_v5


def test_every_voice_file_passes_the_authoring_checks():
    lessons = voice_tool.base()
    files = {path.stem: path for path in voice_v5.DATA_DIR.glob('*.md')}
    assert set(files) == set(lessons), 'every content lesson needs one voice file'
    failures = {}
    for key, path in files.items():
        _, errors, _ = voice_tool.check(lessons[key], path.read_text(encoding='utf-8'), set(lessons))
        if errors:
            failures[key] = errors
    assert failures == {}


def test_runtime_uses_the_voice_text(page):
    data = voice_v5.curriculum_data()
    lessons = {item['id']: item for item in page.evaluate(
        "LESSONS.filter(l=>!l.hero&&!l.glossary).map(l=>({id:l.id,title:l.title,short:l.short,blocks:l.blocks.map(b=>b.t)}))")}
    assert set(lessons) == set(data)
    for key, voice in data.items():
        assert lessons[key]['title'] == voice['title']
        assert lessons[key]['blocks'].count('quiz') <= 1


def test_shared_wording_covers_every_group_and_term(page):
    shell = json.loads(voice_v5.SHELL.read_text(encoding='utf-8'))
    terms = page.evaluate('GLOSSARY')
    assert [row[1:] for row in shell['glossary']] == terms
    assert not any('"' in field for row in terms for field in row)  # goes into a data attribute


@pytest.mark.parametrize('viewport', [(1280, 900)], indirect=True)
def test_formulas_have_balanced_delimiters_on_every_page(page, viewport):
    """Every `$` on a rendered lesson page belongs to a pair, also after panels open."""
    failures = page.evaluate(r"""() => {
      const bad = [];
      for (const lesson of LESSONS) {
        goTo(LESSONS.indexOf(lesson));
        const root = document.getElementById('content').cloneNode(true);
        root.querySelectorAll('.katex,code,pre,textarea,script,style').forEach(n => n.remove());
        for (const node of root.querySelectorAll('p,li,td,summary,label,button,h2,h3,option,.opt,.qtext,.explain,.formula-cap,.anim-cap,.ls-question,.viz-note')) {
          const own = node.textContent.replace(/\\\$/g, '');
          if ((own.split('$').length - 1) % 2) bad.push(lesson.id + ': ' + own.trim().slice(0, 90));
        }
        for (const node of root.querySelectorAll('option')) if (node.textContent.includes('$')) bad.push(lesson.id + ': option ' + node.textContent);
        for (const node of root.querySelectorAll('[aria-label],[title],[placeholder]'))
          for (const name of ['aria-label', 'title', 'placeholder'])
            if ((node.getAttribute(name) || '').includes('$')) bad.push(lesson.id + ': ' + name);
        document.querySelectorAll('.nav-item').forEach(n => { if (n.textContent.includes('$')) bad.push('nav: ' + n.textContent); });
      }
      return [...new Set(bad)];
    }""")
    assert failures == []


def test_live_formulas_compile(page, pytestconfig):
    if not pytestconfig.getoption("--live-assets"):
        pytest.skip('Use --live-assets to compile formulas with the real KaTeX')
    page.wait_for_function('window.__katexReady===true', timeout=30000)
    result = page.evaluate(r"""async () => {
      const bad = [];
      for (const lesson of LESSONS) {
        goTo(LESSONS.indexOf(lesson));
        document.querySelectorAll('#content details').forEach(d => { d.open = true; });
        await new Promise(done => setTimeout(done, 60));
        const root = document.getElementById('content');
        root.querySelectorAll('.katex-error').forEach(n => bad.push(lesson.id + ': ' + n.textContent.slice(0, 80)));
        const copy = root.cloneNode(true);
        copy.querySelectorAll('.katex,.katex-error,code,pre,textarea').forEach(n => n.remove());
        if (copy.textContent.includes('$')) bad.push(lesson.id + ': raw $ near ' + copy.textContent.split('$')[1].slice(0, 60));
      }
      return [...new Set(bad)];
    }""")
    assert result == []


def test_source_files_have_no_unicode_formulas():
    """Greek letters and operators belong inside `$…$`, code spans or drawings."""
    pattern = re.compile(r'[α-ωΓΔΘΛΠΣΦΨΩ∑∏∫√∂∇≈≤≥≠∈∞₀-₉⁰-⁹]')
    failures = []
    for path in sorted(voice_v5.DATA_DIR.glob('*.md')):
        text = path.read_text(encoding='utf-8').partition('@body')[2]
        text = re.sub(r'(?m)^% .*$|^@sig.*$', '', text)
        text = re.sub(r'(?m)^- .*? :: ', '- ', text)  # left labels are identifiers of the original row
        text = re.sub(r'\$\$.*?\$\$|\$[^$\n]+\$|`[^`]*`', '', text, flags=re.S)
        found = pattern.search(text)
        if found:
            failures.append(f'{path.stem}: {text[max(0, found.start() - 30):found.end() + 30]!r}')
    assert failures == []


def test_shared_blocks_use_the_new_wording(page):
    """No source list, framework map, roadmap or table still shows a replaced text."""
    left = page.evaluate("""() => {
      const old = new Set(Object.keys(VOICE_MISC_V5).filter(k => VOICE_MISC_V5[k] !== k));
      const fresh = new Set(Object.values(VOICE_MISC_V5));
      const bad = [];
      const see = t => { const k = (t || '').trim(); if (old.has(k) && !fresh.has(k)) bad.push(k); };
      for (const l of LESSONS) for (const b of l.blocks || []) {
        if (b.t === 'reflist') { see(b.title); b.items.forEach(i => see(i.d)); }
        if (b.t === 'frameworkmap' || b.t === 'rlcrtable') for (const m of (b.html || b.x).matchAll(/>([^<]+)</g)) see(m[1]);
        if (b.t === 'roadmap') b.items.forEach(i => ['h', 'months', 'topics', 'status'].forEach(f => see(i[f])));
      }
      return bad;
    }""")
    assert left == []


def test_every_figure_exists(page):
    missing = page.evaluate("""() => LESSONS.flatMap(l => (l.blocks || [])
        .filter(b => b.t === 'fig' && !diagram(b.id)).map(b => l.id + ': ' + b.id))""")
    assert missing == []

"""The published page fetches lessons in pieces. It must show the same course as the one-file page, also offline."""

from urllib.parse import quote

import pytest

from browser_helpers import configure_context
from course_paths import V5_HTML, V5_SINGLE
from split_v5 import FILES, KATEX, split_page

# Every lesson, rendered with the same "random" numbers; ids in the page depend on them.
RENDER_ALL = """async () => {
  let n = 0; Math.random = () => { n = (n + 0.618033988749895) % 1; return n; };
  const out = {}, tick = () => new Promise(done => { const c = new MessageChannel(); c.port1.onmessage = done; c.port2.postMessage(0); });
  for (const [i, l] of LESSONS.entries()) {
    for (let k = 0; k < 2000 && !lessonReady(l); k++) { await loadLessons([l.id]); }
    n = 0; localStorage.clear(); quizScores = {}; progress = new Set();
    goTo(i); if (i === current && !document.querySelector('#content').innerHTML) renderLesson(); await tick();
    const s = document.getElementById('content').innerHTML.replace(/<svg[\\s\\S]*?<\\/svg>/g, '<svg>') + document.getElementById('toc')?.innerHTML;
    out[l.id] = [textHash(s), s.length];
  }
  return out; }"""


@pytest.fixture(scope='session')
def site(course_url):
    return course_url.rsplit('/', 1)[0]


@pytest.fixture
def open_page(browser, site):
    contexts = []

    def go(file=V5_HTML, where='', offline_ready=False, **options):
        context = browser.new_context(viewport={'width': 1280, 'height': 800}, service_workers='allow' if offline_ready else 'block', **options)
        contexts.append(context)
        if not offline_ready:
            configure_context(context, site + '/', False)
        context.add_init_script("if (localStorage.getItem('mopd_sure_v5') === null) localStorage.setItem('mopd_sure_v5', '0')")
        page = context.new_page()
        page.problems = []
        page.on('pageerror', lambda error: page.problems.append(str(error)))
        page.goto(f'{site}/{quote(file.name)}{where}', wait_until='load')
        return page

    yield go
    for context in contexts:
        context.close()


def test_files_come_from_the_current_sources():
    from build_learning_science_v5 import build_html
    from course_paths import V4_HTML
    files = split_page(build_html(V4_HTML.read_text(encoding='utf-8')))
    stale = [name for name, data in files.items() if (V5_HTML.parent / name).read_bytes() != data]
    assert not stale, 'Run build_learning_science_v5.py: ' + ', '.join(stale)
    assert {f'v5/{f.name}' for f in FILES.glob('*.js')} == {name for name in files if name.startswith('v5/')}
    assert (KATEX / 'LICENSE').exists()


def test_every_lesson_is_the_same_as_in_one_file(open_page):
    split, whole = open_page(), open_page(V5_SINGLE)
    a, b = split.evaluate(RENDER_ALL), whole.evaluate(RENDER_ALL)
    assert len(a) == len(b) > 330
    # The home page of the published course also offers to keep the course for later.
    assert [id for id in b if a.get(id) != b[id]] == ['welcome']
    assert not split.problems and not whole.problems


def test_first_visit_is_small(open_page):
    page = open_page(where='#/grpo')
    page.wait_for_selector('#content .quiz')
    sizes = page.evaluate("performance.getEntriesByType('resource').filter(r => r.name.includes('/v5/') && !r.name.includes('katex')).map(r => [r.name.split('/').pop().split('?')[0], r.decodedBodySize])")
    sizes = dict(sizes).items()  # the offline copy asks again; the browser's cache answers, but not in this test
    names = [name for name, _ in sizes]
    assert 'tim-kiem.js' not in names and len(names) < 12
    assert sum(size for _, size in sizes) < 3_500_000


def test_link_to_a_section_waits_for_the_lesson(open_page):
    page = open_page(where='#/kl/4.4')
    page.wait_for_selector('#content .quiz')
    page.wait_for_function("(() => { const h = [...document.querySelectorAll('#content h3.sec')].find(h => h.querySelector('.idx')?.textContent === '4.4'); const y = h.getBoundingClientRect().top; return y > -5 && y < 120; })()")


def test_search_reads_the_text_of_lessons_never_opened(open_page):
    page = open_page()
    page.keyboard.press('/')
    page.fill('#fd-in', 'exposure bias')
    page.wait_for_function("document.querySelectorAll('#fd-list [data-id]').length > 2")
    page.keyboard.press('Enter')
    page.wait_for_selector('#content .quiz')


def test_review_waits_for_its_questions(open_page):
    page = open_page()
    page.evaluate("""() => { const id = 'kl', keys = quizItems(id).slice(0, 2).map(quizKey);
      progress.add(id); quizScores[id] = {q: {}, r: Object.fromEntries(keys.map(k => [k, [0, 1, 0]])), s: 1}; Store.save(); openView('on'); }""")
    page.wait_for_selector('#session .opt')
    assert 'undefined' not in page.inner_text('#session')
    assert not page.problems


def test_a_lesson_that_cannot_load_says_so_and_can_be_retried(open_page):
    page = open_page()
    page.context.route('**/bai-*', lambda route: route.abort())
    page.evaluate("goTo(LESSONS.findIndex(l => l.id === 'opd'))")
    page.wait_for_selector('[data-retry]')
    assert page.inner_text('#content h2')
    page.context.unroute('**/bai-*')
    page.click('[data-retry]')
    page.wait_for_selector('#content .quiz')


def test_opened_lessons_work_without_a_connection(open_page):
    page = open_page(where='#/grpo', offline_ready=True)
    page.wait_for_selector('#content .quiz')
    page.wait_for_function("navigator.serviceWorker.controller && caches.open('mopd-v5').then(c => c.keys()).then(k => k.some(r => r.url.includes('khoa-hoc')) && k.some(r => r.url.includes('bai-')) && k.some(r => r.url.endsWith('.html')))")
    page.context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    page.wait_for_selector('#content .quiz')
    page.evaluate("goTo(LESSONS.findIndex(l => l.id === 'df-ddpm'))")
    page.wait_for_selector('[data-retry]')
    assert 'mất mạng' in page.inner_text('#waiting')


def test_whole_course_can_be_kept_for_later(open_page):
    page = open_page(offline_ready=True)
    page.wait_for_function('navigator.serviceWorker.controller')
    page.click('[data-offline]')
    page.wait_for_selector('#offline button', state='hidden', timeout=40000)
    page.context.set_offline(True)
    page.reload(wait_until='domcontentloaded')
    for lesson in ('df-ddpm', 'ag-pomdp', 'wm-intro'):
        page.evaluate("id => goTo(LESSONS.findIndex(l => l.id === id))", lesson)
        page.wait_for_selector('#content .quiz')
    assert page.evaluate("document.querySelectorAll('.katex').length") > 5

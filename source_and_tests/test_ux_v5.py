"""Lesson addresses, folded menu, search, keyboard, saved answers and the three levels of a lesson."""

import pytest
from playwright.sync_api import expect

from browser_helpers import go_to_lesson, open_details
from ux_v5 import synonyms

PHONE = pytest.mark.parametrize('viewport', [(1366, 860), (390, 844)], indirect=True)
AGE = """days => { const book = quizScores.grpo; for (const row of Object.values(book.q)) row[4] -= days * 86400000; book.days = (book.days || []).map(d => d - days * 86400000); Store.save(); }"""


def current(page):
    return page.evaluate('LESSONS[current].id')


def go(page, lesson):
    page.evaluate('i => goTo(LESSONS.findIndex(l => l.id === i))', lesson)


def answer(page, wrong=0):
    """Answer every open question; the first `wrong` ones with a wrong option."""
    boxes = page.locator('.quiz .q:not(.answered)')
    for i in range(boxes.count()):
        boxes.first.locator(f'.opt[data-correct="{0 if i < wrong else 1}"]').first.click()


def test_every_lesson_has_an_address(page):
    base = page.url.split('#')[0]
    page.goto(base + '#/kl/4.2')
    assert current(page) == 'kl'
    expect(page).to_have_title('4 · ' + page.evaluate('plainText(LESSONS[current].short)') + ' · Đài Quan Sát MOPD')
    page.wait_for_function("Math.abs([...document.querySelectorAll('h3.sec')].find(h => h.querySelector('.idx').textContent === '4.2').getBoundingClientRect().top) < 140")
    go(page, 'grpo')
    assert page.url.endswith('#/grpo')
    page.evaluate("window.scrollTo({top: 1500, behavior: 'instant'})")
    page.wait_for_function('history.state && history.state.y > 1400')
    go(page, 'opd')
    page.go_back()
    page.wait_for_function("LESSONS[current].id === 'grpo' && scrollY > 1400")
    page.go_back()
    page.wait_for_function("LESSONS[current].id === 'kl'")
    page.go_forward()
    page.wait_for_function("LESSONS[current].id === 'grpo'")
    page.reload(wait_until='load')
    page.wait_for_function("LESSONS[current].id === 'grpo' && scrollY > 1400")


def test_unknown_address_keeps_the_page_working(page):
    page.goto(page.url.split('#')[0] + '#/no-such-lesson')
    page.reload(wait_until='load')
    page.wait_for_function("document.getElementById('content').childElementCount > 0")
    assert page.evaluate('routeRead().i === current')


def test_lesson_links_carry_real_addresses(page):
    go(page, 'kl')
    links = page.evaluate("[...document.querySelectorAll('#content a[data-go-lesson]')].map(a => a.getAttribute('href'))")
    assert links and all(link.startswith('#/') for link in links)


@PHONE
def test_menu_opens_only_where_the_reader_is(page, viewport):
    go(page, 'pg-weighting')
    state = page.evaluate("""() => { const item = document.querySelector('.nav-item[aria-current]'), box = document.querySelector('.side-scroll').getBoundingClientRect(), r = item.getBoundingClientRect();
      return {id: item.dataset.id, parts: document.querySelectorAll('.nav-part').length, open: document.querySelectorAll('.nav-part[open]').length, chapters: document.querySelectorAll('.nav-chapter[open]').length, seen: r.top >= box.top && r.bottom <= box.bottom}; }""")
    assert state == {'id': 'pg-weighting', 'parts': 10, 'open': 1, 'chapters': 1, 'seen': True}


def test_home_offers_the_way_back(page):
    expect(page.locator('#startBtn')).to_be_visible()
    go(page, 'grpo')
    page.evaluate("window.scrollTo({top: 1500, behavior: 'instant'})")
    go(page, 'welcome')
    expect(page.locator('.resume-k')).to_contain_text('Đang học dở')
    page.locator('[data-resume]').click()
    assert current(page) == 'grpo'
    page.wait_for_function('scrollY > 1400')
    answer(page, wrong=1)
    go(page, 'welcome')
    expect(page.locator('.resume-k')).to_contain_text('Bài tiếp theo')
    page.locator('[data-fix]').click()
    assert current(page) == 'grpo'
    expect(page.locator('.q:not(.answered)')).to_have_count(1)


def test_search_finds_lessons_with_and_without_accents(page):
    top = lambda q: page.evaluate('q => searchCourse(q).lessons.slice(0, 3).map(x => x.l.num)', q)
    assert top('gae')[0] == 'R10'
    assert 'R4' in top('clip ppo') or 'PG2' in top('clip ppo')
    assert top('chung cat') == top('chưng cất') != []
    assert top('R4')[0] == 'R4'
    assert 'KL3' in top('lấy mẫu theo trọng số') and 'KL3' in top('importance sampling')
    assert 'SD7' in top('speculative decoding')
    assert '6' in top('mopd') and '2' in top('grpo') and top('reverse kl')[0] == '4' and 'IT4' in top('kl divergence')
    assert top('zzzzqq') == []
    # Every synonym must lead somewhere, otherwise the line in the file is a typo.
    dead = page.evaluate('groups => groups.filter(g => !searchCourse(g[0]).lessons.length)', synonyms())
    assert dead == []


@PHONE
def test_search_box_by_keyboard(page, viewport):
    page.keyboard.press('/')
    page.locator('#fd-in').fill('gae')
    expect(page.locator('#fd-list [role=option]').first).to_contain_text('R10')
    page.keyboard.press('ArrowDown')
    expect(page.locator('#fd-list [role=option]').nth(1)).to_have_attribute('aria-selected', 'true')
    page.keyboard.press('ArrowUp')
    page.keyboard.press('Enter')
    assert page.evaluate('LESSONS[current].num') == 'R10'
    assert '/R10.' in page.url
    expect(page.locator('#finder')).to_be_hidden()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


def test_a_whole_quiz_without_a_mouse(page):
    go(page, 'grpo')
    total = page.locator('.quiz .q').count()
    for i in range(total):
        box = page.locator('.quiz .q').nth(i)
        box.locator('.opt').first.focus()
        page.keyboard.press(str(1 + box.locator('.opt').evaluate_all("list => list.findIndex(o => o.dataset.correct === '1')")))
    expect(page.locator('#doneT')).to_have_text('Bạn đã nắm bài này')
    after = page.evaluate('LESSONS[current + 1].id')
    page.locator('h2.lesson-title').focus()
    page.keyboard.press('ArrowRight')
    assert current(page) == after
    assert page.evaluate("document.activeElement.matches('h2.lesson-title')")
    go(page, 'gr-credit-design')
    page.locator('.play button, .play [tabindex="0"]').first.focus()
    page.keyboard.press('ArrowRight')
    assert current(page) == 'gr-credit-design', 'arrow keys inside a playground stay there'


def test_options_are_mixed_evenly_and_explanations_follow(page):
    counts = page.evaluate("""() => { const n = [0, 0, 0, 0]; for (const id of LEARNING_IDS) for (const q of quizItems(id)) n[quizOrder(q, 0).indexOf(q.a)]++; return n; }""")
    assert all(.2 < n / sum(counts) < .3 for n in counts), counts
    # An explanation that names an option by letter names the letter on the screen.
    go(page, 'tk-bpe')
    shown = page.evaluate("""() => { const items = quizItems('tk-bpe'), i = items.findIndex(q => q.exp.includes('‹A›')), box = document.querySelectorAll('.q')[i];
      return [box.querySelector('.opt[data-oi="0"] .mark').textContent.trim(), box.querySelector('.explain').textContent]; }""")
    assert f'Đáp án {shown[0]} là khi quên' in shown[1]
    left = page.evaluate("LEARNING_IDS.flatMap(id => quizItems(id).filter(q => /(Đáp án|đáp án|Phương án|Lựa chọn|lựa chọn) [A-D]\\b/.test(q.exp)).map(q => id + ': ' + q.exp))")
    assert left == []


def test_wrong_answers_do_not_count_as_understood(page):
    go(page, 'grpo')
    total = page.locator('.quiz .q').count()
    answer(page, wrong=total)
    expect(page.locator('#doneT')).to_have_text('Đã học, nhưng chưa nắm chắc')
    assert page.evaluate("[progress.has('grpo'), lessonLevel('grpo'), lessonLight('grpo')]") == [True, 1, .5]
    page.reload(wait_until='load')
    expect(page.locator('.q.answered')).to_have_count(total)
    expect(page.locator('.opt.wrong')).to_have_count(total)
    page.locator('[data-redo=wrong]').click()
    expect(page.locator('.q.answered')).to_have_count(0)
    answer(page)
    expect(page.locator('#doneT')).to_have_text('Bạn đã nắm bài này')
    assert page.evaluate("Object.values(quizScores.grpo.q).every(r => r[0] === 0 && r[1] === 1)"), 'the first try is kept'
    assert page.evaluate("lessonLevel('grpo')") == 2


def test_remembering_needs_three_later_days(page):
    go(page, 'grpo')
    answer(page)
    page.locator('[data-redo=all]').click()
    answer(page)
    assert page.evaluate("[lessonLevel('grpo'), recallDays('grpo')]") == [2, 0], 'a second look on the same day is not remembering'
    page.evaluate(AGE, 4)
    page.reload(wait_until='load')
    expect(page.locator('#doneS')).to_contain_text('cách đây 4 ngày')
    page.locator('[data-redo=all]').click()
    answer(page)
    expect(page.locator('#doneS')).to_contain_text('Đã có 1 trên 3 buổi')
    for day in (2, 3):
        assert page.evaluate("recallDays('grpo')") == day - 1
        page.evaluate(AGE, 1)
        page.reload(wait_until='load')
        page.locator('[data-redo=all]').click()
        answer(page)
    expect(page.locator('#doneT')).to_have_text('Bạn vẫn còn nhớ bài này')
    expect(page.locator('.nav-item[data-id=grpo]')).to_have_attribute('data-level', '3')


def test_progress_from_before_answers_were_saved_keeps_its_light(page):
    page.evaluate("localStorage.setItem('mopd_research_progress_v1', JSON.stringify({completed: ['grpo', 'opd'], current: 'grpo', quiz: {grpo: {answered: 5, correct: 1}}}))")
    page.evaluate("history.replaceState(null, '', location.pathname)")
    page.reload(wait_until='load')
    page.wait_for_function("document.getElementById('content').childElementCount > 0")
    assert current(page) == 'grpo'
    assert page.evaluate("['grpo', 'opd'].map(id => [lessonLevel(id), lessonLight(id)])") == [[1, 1], [1, 1]]
    expect(page.locator('#doneT')).to_have_text('Bạn đã học bài này')


@PHONE
def test_lesson_opens_with_three_things(page, viewport):
    failures = page.evaluate("""() => { const bad = [];
      for (const l of LESSONS.filter(l => !l.hero && !l.glossary)) { goTo(LESSONS.indexOf(l)); const c = document.getElementById('content'), first = c.querySelector('.lpanel').nextElementSibling;
        const folds = [...c.querySelectorAll('details')].filter(d => !d.parentElement.closest('details') && (d.compareDocumentPosition(first) & 4) && d !== first).length;
        if (folds !== 2) bad.push(l.id + ': ' + folds + ' folds before the text');
        if (c.querySelectorAll('.ltoc button').length !== c.querySelectorAll('h3.sec .idx').length) bad.push(l.id + ': contents');
        // The answers to compare with must say something the question did not.
        for (const s of ['.sc-preflight', '.sc-review']) { const q = c.querySelector(s + ' .sc-q b:not(:empty)'), core = lsPrompt(l).core; if ([...c.querySelectorAll(s + ' .sc-rubric li')].some(x => x.textContent.trim() === core.trim())) bad.push(l.id + ': ' + s + ' repeats its question'); }
        if (first.getBoundingClientRect().top + scrollY > innerHeight * (innerWidth < 600 ? 1.45 : 1)) bad.push(l.id + ': text starts at ' + Math.round(first.getBoundingClientRect().top + scrollY));
        if (document.documentElement.scrollWidth > innerWidth) bad.push(l.id + ': overflow'); }
      return bad; }""")
    assert failures == []


def test_theme_follows_the_device_until_the_reader_chooses(page):
    theme = lambda: page.evaluate('document.documentElement.dataset.theme')
    for scheme, name in (('light', 'day'), ('dark', 'night')):
        page.emulate_media(color_scheme=scheme)
        page.reload(wait_until='load')
        assert theme() == name
    page.locator('#themeBtn').focus()
    page.keyboard.press('Enter')
    assert theme() == 'day'
    page.reload(wait_until='load')
    assert theme() == 'day'


def test_moon_is_dark_before_the_first_lesson(page):
    assert page.evaluate("document.getElementById('moonHalf').getAttribute('d')") == ''


def test_asking_opens_a_prefilled_issue(page):
    url = page.evaluate("decodeURIComponent(askURL(LESSONS.find(l => l.id === 'grpo'), '2.1'))")
    assert url.startswith('https://github.com/tungf0512/mopd_courses/issues/new?title=[2 · mục 2.1]')
    assert '#/grpo/2.1' in url and '127.0.0.1' not in url


def test_printing_opens_the_folds_and_puts_them_back(page):
    go(page, 'grpo')
    closed = "document.querySelectorAll('#content details:not([open])').length"
    before, theme = page.evaluate(closed), page.evaluate('document.documentElement.dataset.theme')
    page.evaluate("window.dispatchEvent(new Event('beforeprint'))")
    assert page.evaluate(closed) == 0
    page.evaluate("window.dispatchEvent(new Event('afterprint'))")
    assert page.evaluate(closed) == before and page.evaluate('document.documentElement.dataset.theme') == theme


@PHONE
def test_practice_still_works_at_the_end(page, viewport):
    go_to_lesson(page, 'grpo')
    open_details(page, '.sc-scaffold')
    expect(page.locator('#sc-mode-select')).to_be_visible()
    order = page.evaluate("['.quiz', '#doneBanner', '.jend', '.practice', '.pager'].map(s => document.querySelector(s).getBoundingClientRect().top)")
    assert order == sorted(order)

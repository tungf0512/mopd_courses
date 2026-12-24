"""Phase four: how sure the reader is, writing before the summary, worked examples that fade, mixed situations."""

import re

import pytest
from playwright.sync_api import expect

from learn_tool import check_choose, check_fade
from learn_v5 import CHOOSE, FADES, choose, fades
from test_study_v5 import BACK, follow, pick
from test_ux_v5 import answer, go
from study_v5 import Lessons

LESSONS = Lessons()


# ---------- the written sets ----------

def test_every_set_and_example_keeps_the_rules():
    problems = {f.stem: p for f in [*sorted(CHOOSE.glob('*.txt')), *sorted(FADES.glob('*.txt'))]
                for p in [check_choose(f, LESSONS) if f.parent == CHOOSE else check_fade(f, LESSONS)] if p}
    assert problems == {}
    assert len(fades(LESSONS)) >= 12 and len(choose(LESSONS)) >= 6


# ---------- how sure ----------

def sure(page, i, level):
    box = page.locator('#content .quiz .q').nth(i)
    box.locator(f'.opt[data-correct="{int(level[1])}"]').first.click()
    expect(box.locator('.sure')).to_be_visible()
    expect(box.locator('.explain')).to_be_hidden()
    box.locator(f'[data-sure="{level[0]}"]').click()
    return box


@pytest.mark.sure
def test_asking_how_sure_before_the_answer(page):
    go(page, 'g1-prob')
    expect(page.locator('[data-sure-pref]')).to_be_checked()
    total = page.locator('#content .quiz .q').count()
    box = sure(page, 0, (2, False))
    expect(box.locator('.sure-note.hot')).to_contain_text('chắc chắn mà vẫn chưa đúng')
    sure(page, 1, (0, True))
    for i in range(2, total):
        sure(page, i, (2, True))
    expect(page.locator('#doneS')).to_contain_text('Khi chắc chắn, bạn đúng')
    expect(page.locator('#doneS b')).to_have_text('bạn đã chắc')
    rows = page.evaluate("Object.values(quizBook('g1-prob').q).map(r => [r[1], r[5]])")
    assert sorted(rows)[:2] == [[0, 2], [1, 0]]
    page.reload(wait_until='load')
    expect(page.locator('#content .sure-note.hot')).to_have_count(1)
    # Taken back to one click.
    page.locator('[data-redo=wrong]').click()
    page.locator('[data-sure-pref]').uncheck()
    page.locator('#content .quiz .q .opt').first.click()
    expect(page.locator('#content .quiz .q').first).to_have_class(re.compile('answered'))
    assert page.evaluate("localStorage.getItem('mopd_sure_v5')") == '0'


@pytest.mark.sure
def test_review_keeps_a_lucky_guess_and_asks_again_until_right(page):
    go(page, 'g1-prob')
    page.locator('[data-sure-pref]').uncheck()
    answer(page)
    page.evaluate(BACK, 1)
    page.evaluate("setSure(true); openView('on')")
    first, second = page.evaluate('sessionV5.items.slice(0, 2).map(it => it.key)')
    while page.locator('#session .q').count():
        it = page.evaluate('[sessionV5.items[sessionV5.at].key, !!sessionV5.items[sessionV5.at].again]')
        right, level = (True, 0) if it[0] == first else (False, 2) if it[0] == second else (True, 2)
        page.locator('#session .opt[data-correct="%d"]' % right).first.click()
        page.locator(f'#session [data-sure="{level}"]').click()
        follow(page)
    steps = page.evaluate("Object.fromEntries(Object.entries(quizBook('g1-prob').r).map(([k, c]) => [k, c[0]]))")
    assert steps[first] == 0, 'a lucky guess does not move the card forward'
    assert {s for k, s in steps.items() if k not in (first, second)} == {1}
    assert page.evaluate("sessionV5.items.filter(it => it.again).length") == 3, 'the wrong one came back three times'
    expect(page.locator('.box.key')).to_contain_text('Khi chắc chắn')


def test_review_days_count_towards_remembering(page):
    go(page, 'g1-prob')
    answer(page)
    for day in range(1, 4):
        page.evaluate(BACK, 30 if day > 1 else 1)
        page.evaluate("openView('on')")
        while page.locator('#session .q').count():
            pick(page)
            follow(page)
        assert page.evaluate("recallDays('g1-prob')") == day
        page.evaluate("for (const b of Object.values(quizScores)) { if (b.days) b.days = b.days.map(d => d - 3 * 86400000); if (b.t) b.t[0] -= 3 * 86400000; } Store.save()")
    assert page.evaluate("lessonLevel('g1-prob')") == 3


# ---------- writing before the summary ----------

def test_the_summary_waits_for_the_readers_own_words(page):
    go(page, 'b-calculus')
    summary, wrap = page.locator('#content .summary'), page.locator('#content .sum-wrap')
    expect(wrap).to_have_attribute('hidden', 'until-found')
    page.locator('[data-recall-show]').click()
    expect(page.locator('.recall-hint')).to_be_visible()
    expect(wrap).to_have_attribute('hidden', 'until-found')
    page.locator('.recall textarea').fill('gradient\nquy tắc chuỗi')
    page.locator('[data-recall-show]').click()
    expect(wrap).not_to_have_attribute('hidden', 'until-found')
    expect(summary).to_be_visible()
    marks = summary.locator('.recall-mark input')
    marks.nth(1).check()
    expect(page.locator('.recall-got')).to_contain_text('1 trên')
    page.reload(wait_until='load')
    expect(page.locator('#content .summary')).to_be_visible()
    expect(page.locator('.recall textarea')).to_have_value('gradient\nquy tắc chuỗi')
    expect(page.locator('#content .summary .recall-mark input').nth(1)).to_be_checked()
    go(page, 'g1-prob')
    page.locator('[data-recall-skip]').click()
    expect(page.locator('#content .summary')).to_be_visible()
    expect(page.locator('.recall-cmp')).to_be_hidden()
    page.evaluate('window.confirm = () => true; resetProgress()')
    assert page.evaluate("localStorage.getItem('mopd_recall_v5')") is None


def test_every_summary_has_a_place_to_write_first(page):
    bad = page.evaluate("""() => LESSONS.filter(l => (l.blocks || []).some(b => b.t === 'summary')).map(l => l.id).filter(id => {
      goTo(LESSONS.findIndex(l => l.id === id)); const r = document.querySelector('#content .recall');
      return !r || r.nextElementSibling?.className !== 'sum-wrap' || !r.nextElementSibling.hidden; })""")
    assert bad == []


# ---------- worked examples that fade ----------

def test_a_worked_example_hides_one_more_step_each_round(page):
    go(page, 'b-calculus')
    box = page.locator('#content .fade')
    expect(box).to_have_count(1)
    b = page.evaluate("LESSONS.find(l => l.id === 'b-calculus').blocks.find(x => x.t === 'fade')")
    expect(box.locator('.fade-gap')).to_have_count(0)
    box.locator('[data-round="1"]').click()
    for r in range(1, len(b['order']) + 1):
        gaps = box.locator('.fade-gap')
        expect(gaps).to_have_count(r)
        expect(box.locator('.fade-next')).to_be_hidden()
        for i in range(r):
            gap = gaps.nth(i)
            gap.locator('[data-think]').click()
            wrong = gap.locator('.fade-opt[data-ok="0"]').first
            wrong.click()
            expect(wrong.locator('.fade-why')).to_be_visible()
            gap.locator('.fade-opt[data-ok="1"]').click()
            expect(gap.locator('.fade-r')).to_be_visible()
        expect(box.locator('.fade-next')).to_be_visible()
        if r < len(b['order']):
            box.locator(f'[data-round="{r + 1}"]').click()
    expect(box.locator('.fade-end')).to_be_visible()
    assert page.evaluate(f"fadeDone('{b['id']}')") == len(b['order'])
    expect(box.locator('.katex').first).to_be_visible()


def test_every_example_sits_in_its_section(page):
    want = {f['id']: f['at'] for f in fades(LESSONS)}
    found = page.evaluate("""() => Object.fromEntries(LESSONS.flatMap(l => { let sec = ''; return (l.blocks || []).flatMap(b => {
      if (b.t === 'h3') sec = b.idx; return b.t === 'fade' ? [[b.id, [l.id, sec]]] : []; }); }))""")
    assert found == want


# ---------- mixed situations ----------

def test_a_set_mixes_chapters_keeps_pairs_together_and_sends_mistakes_to_review(page):
    page.evaluate("openView('chon')")
    sets = page.evaluate('STUDY_V5.choose.map(s => s.id)')
    expect(page.locator('.ses-list li')).to_have_count(len(sets))
    page.locator(f'[data-arg="{sets[0]}"]').click()
    page.locator('[data-choose]').click()
    items = page.evaluate('sessionV5.items.map(it => [it.key, !!it.pair])')
    order = [k for k, _ in items]
    others = [page.evaluate(f"chooseItems(chooseOf('{sets[0]}'), {n}).map(it => it.key)") for n in (1, 2)]
    assert all(sorted(o) == sorted(order) for o in others) and any(o != order for o in others)
    pairs = page.evaluate(f"""() => {{ const s = chooseOf('{sets[0]}'), out = []; s.items.forEach((q, i) => {{ if (q.pair) out.push([quizKey(s.items[i - 1]), quizKey(q)]); }}); return out; }}""")
    for a, b in pairs:
        assert order.index(f'x:{sets[0]}:{b}') == order.index(f'x:{sets[0]}:{a}') + 1
    for i, (key, paired) in enumerate(items):
        pick(page, right=i > 0)
        if paired:
            expect(page.locator('.pair-note')).to_be_visible()
        follow(page)
    expect(page.locator('.lesson-lede')).to_contain_text(f'Bạn đúng {len(items) - 1} trên {len(items)}')
    cards = page.evaluate("Object.values(quizScores).flatMap(b => Object.keys(b.r || {})).filter(k => k.startsWith('x:'))")
    assert cards == [order[0]]
    page.evaluate(BACK, 1)
    assert page.evaluate("reviewDue().map(c => c.key)") == [order[0]]


def test_every_situation_can_come_back_in_review(page):
    bad = page.evaluate("""() => STUDY_V5.choose.flatMap(s => s.items.filter(q => !chooseCard(q.at[0], `x:${s.id}:${quizKey(q)}`, 1)?.q.q).map(q => s.id))""")
    assert bad == []


def test_a_set_joins_the_daily_review_once_its_lessons_are_learned(page):
    need = page.evaluate('STUDY_V5.choose[0].needs')
    page.evaluate("ids => { for (const id of ids) progress.add(id); Store.save(); }", need)
    page.evaluate('reviewItems()')
    planned = page.evaluate("Object.values(quizScores).flatMap(b => Object.keys(b.r || {})).filter(k => k.startsWith('x:'))")
    assert len(planned) == 2
    page.evaluate('reviewItems()')
    assert page.evaluate("Object.values(quizScores).flatMap(b => Object.keys(b.r || {})).filter(k => k.startsWith('x:')).length") == 2


def test_the_sets_open_from_their_address(page):
    base = page.url.split('#')[0]
    first = page.evaluate('STUDY_V5.choose[0]')
    for address, title in (('#/chon', 'Chọn cách nào?'), ('#/chon/' + first['id'], first['name'])):
        page.goto(base + address)
        page.reload(wait_until='load')
        expect(page.locator('h2.lesson-title')).to_have_text(title)

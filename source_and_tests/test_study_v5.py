"""Phase two of the reader experience: fair questions, daily review, goals, placement, checkpoints, terms, symbols."""

import re
from collections import defaultdict

import pytest
from playwright.sync_api import expect

from drills_v5 import DRILLS
from journey_v5 import order
from study_v5 import study
from test_ux_v5 import PHONE, answer, current, go
from ux_tool import check, path_lessons, place, questions

DATA = study()
GROUPS = {lesson: name for name, _, ids in order(parts=True) for lesson in ids}
BACK = """days => { for (const id in quizScores) for (const k in quizScores[id].r || {}) quizScores[id].r[k][1] -= days * 86400000;
  localStorage.removeItem('mopd_review_day'); sessionV5 = null; Store.save(); refreshProgressUI(); }"""


def pick(page, right=True):
    page.locator(f'#session .opt[data-correct="{int(right)}"]').first.click()


def follow(page):
    page.locator('[data-ses=next]').click()


def choose(page, goal):
    page.evaluate("pathStage = 'goal'; sessionV5 = null; openView('duong')")
    page.locator(f'[data-goal={goal}]').click()


# ---------- questions ----------

def test_guessing_the_longest_option_does_not_pay():
    chapters, everything = defaultdict(list), []
    for lesson in path_lessons():
        assert check(lesson) == [], lesson
        items = questions(lesson)[0]
        chapters[GROUPS[lesson]] += items
        everything += items
    for group, items in chapters.items():
        assert sum(place(q) == 'longest' for q in items) <= .35 * len(items), group
    assert sum(place(q) == 'longest' for q in everything) < .35 * len(everything)


def test_other_questions_play_by_the_same_rules():
    groups = {s['id']: [q for q in s['items'] if 'q' in q] for s in DATA['stops']} | {'placement': [q for g in DATA['placement'] for q in g['qs']]}
    for name, items in groups.items():
        assert sum(place(q) == 'longest' for q in items) <= .35 * len(items), name
        assert sum(place(q) == 'shortest' for q in items) <= .45 * len(items), name
        for q in items:
            assert len(q['opts']) == len(set(q['opts'])) == 4 and q['exp'], q['q']


def test_drills_change_their_numbers():
    for key, drill in DATA['drills'].items():
        assert len({q['q'] for q in drill['qs']}) == len(DRILLS[key][2]) >= 3, key
        assert len({q['opts'][q['a']] for q in drill['qs']}) >= 2, key


def test_right_answers_are_spread_over_the_four_places(page):
    share = page.evaluate("""ids => { const n = [0, 0, 0, 0]; for (const id of ids) for (const q of quizItems(id)) n[quizOrder(q, 0).indexOf(q.a)]++; const all = n.reduce((a, b) => a + b); return n.map(x => x / all); }""", path_lessons())
    assert all(.2 <= x <= .3 for x in share), share


# ---------- goals and placement ----------

def test_paths_are_short_and_complete():
    sizes = {g['id']: len(g['path']) for g in DATA['goals']}
    assert len(sizes) == 6 and max(sizes.values()) <= 40, sizes
    for goal in DATA['goals']:
        assert set(goal['targets']) <= set(goal['path']) and len(set(goal['path'])) == len(goal['path'])


@PHONE
def test_first_visit_asks_for_a_goal(page, viewport):
    page.locator('#startBtn').click()
    expect(page.locator('h2.lesson-title')).to_have_text('Bạn muốn làm được gì?')
    expect(page.locator('.goal')).to_have_count(7)
    page.locator('[data-goal=mopd]').click()
    page.locator('[data-path=none]').click()
    path = next(g['path'] for g in DATA['goals'] if g['id'] == 'mopd')
    assert current(page) == path[0]
    # Forward along the path, then back to the welcome page.
    seen = [path[0]]
    while page.locator('.pgbtn.next').is_enabled():
        page.evaluate("document.querySelector('.pgbtn.next').click()")
        seen.append(current(page))
    assert seen == path
    expect(page.locator('.jend')).to_contain_text('Bạn đã tới đích')
    page.evaluate("document.querySelector('.pgbtn.prev').click()")
    assert current(page) == path[-2]


def test_menu_shows_the_path_and_keeps_the_rest_one_tap_away(page):
    choose(page, 'gpt')
    page.locator('[data-path=none]').click()
    path = next(g['path'] for g in DATA['goals'] if g['id'] == 'gpt')
    shown = lambda: page.evaluate("[...document.querySelectorAll('.nav-item')].filter(x => getComputedStyle(x).display !== 'none' && LEARNING_SET.has(x.dataset.id)).map(x => x.dataset.id)")
    page.evaluate("document.querySelectorAll('#nav details').forEach(d => d.open = true)")
    assert shown() == path
    assert page.evaluate("[...document.querySelectorAll('.nav-part')].every(p => p.classList.contains('off') || p.querySelector('.nav-item:not(.off)'))")
    # A lesson off the path still opens, shows where it is, and leads back to the path.
    go(page, 'grpo')
    expect(page.locator('.nav-item[aria-current]')).to_be_visible()
    page.locator('[data-menu=all]').click()
    assert len(shown()) == page.evaluate('LEARNING_IDS.length')
    page.reload(wait_until='load')
    page.wait_for_function("pathGoal()?.id === 'gpt' && pathRead().whole")
    page.locator('[data-menu=path]').click()
    page.evaluate("document.querySelectorAll('#nav details').forEach(d => d.open = true)")
    assert set(shown()) == {*path, 'grpo'}


def place_as(page, known):
    """Take the placement; answer right only in the groups the learner knows."""
    choose(page, 'mopd')
    page.locator('[data-path=test]').click()
    total = page.evaluate('sessionV5.items.length')
    assert 8 <= total <= 12
    for _ in range(total):
        if page.evaluate('sessionV5.items[sessionV5.at].group') in known:
            pick(page)
        else:
            page.locator('[data-ses=skip]').click()
    return page.locator('.box.key [data-read].go').get_attribute('data-read'), page.evaluate('pathRead().skip')


def test_two_backgrounds_get_two_starting_points(page):
    start, skipped = place_as(page, {'toan', 'xac-suat'})
    assert start == 'g1-info' and set(skipped) == {'b-linalg', 'b-calculus', 'g1-prob'}
    expect(page.locator('.lesson-lede')).to_contain_text('Bạn chắc phần toán nền và xác suất, nên có thể bỏ qua 3 bài.')
    expect(page.locator('.nav-item.skipped')).to_have_count(3)
    page.locator('[data-skip="g1-prob"]').uncheck()
    assert set(page.evaluate('pathRead().skip')) == {'b-linalg', 'b-calculus'}
    start, skipped = place_as(page, {'toan', 'xac-suat', 'thong-tin', 'hoc-sau', 'transformer'})
    assert start == 'rl-basics' and 'g1-attn' in skipped
    start, skipped = place_as(page, set())
    assert start == 'foundations' and skipped == []
    # A skipped lesson can be taken back from the overview.
    place_as(page, {'toan'})
    page.locator('[data-path=overview]').click()
    page.locator('[data-unskip=b-linalg]').click()
    assert page.evaluate('pathRead().skip') == ['b-calculus']
    page.evaluate("goTo(LESSONS.findIndex(l => l.id === 'b-linalg'))")
    page.evaluate("document.querySelector('.pgbtn.next').click()")
    assert current(page) == 'g1-prob'


def test_one_right_answer_is_not_enough_to_skip(page):
    choose(page, 'mopd')
    page.locator('[data-path=test]').click()
    for i in range(page.evaluate('sessionV5.items.length')):
        pick(page, right=i % 2 == 0)
    assert page.evaluate('pathRead().skip') == []


# ---------- daily review ----------

def test_finishing_a_lesson_plans_the_review_by_itself(page):
    go(page, 'g1-prob')
    answer(page, wrong=1)
    cards = page.evaluate("quizBook('g1-prob').r")
    wrong = page.evaluate("quizKey(quizItems('g1-prob')[0])")
    assert len(cards) == 3 and wrong in cards and sum(k.startswith('d:') for k in cards) == 1
    assert page.evaluate("Object.values(quizBook('g1-prob').r).every(c => c[1] === dayStart(1))")
    expect(page.locator('#doneS')).to_contain_text('Ngày mai có 3 câu')
    expect(page.locator('#sc-due-badge')).to_have_text('0')
    page.evaluate(BACK, 1)
    expect(page.locator('#sc-due-badge')).to_have_text('3')


@PHONE
def test_review_repeats_what_went_wrong_and_spaces_the_rest(page, viewport):
    go(page, 'g1-prob')
    answer(page)
    page.evaluate(BACK, 1)
    go(page, 'welcome')
    page.locator('.resume [data-view=on]').click()
    assert page.url.endswith('#/on')
    first = page.evaluate('sessionV5.items[0].key')
    pick(page, right=False)
    expect(page.locator('.ses-from')).to_contain_text('Câu này lấy từ mục F1.')
    follow(page)
    for _ in range(2):
        pick(page)
        follow(page)
    expect(page.locator('.ses-note')).to_be_visible()
    assert page.evaluate('sessionV5.items[sessionV5.at].key') == first
    pick(page)
    follow(page)
    expect(page.locator('.box.key')).to_contain_text('Bạn đúng 2 trên 3 câu ngay lần đầu')
    expect(page.locator('.ses-list [data-read]')).to_have_count(1)
    steps = page.evaluate("Object.entries(quizBook('g1-prob').r).map(([k, c]) => [k, c[0], Math.round((c[1] - dayStart()) / 86400000)])")
    assert sorted((s, d) for k, s, d in steps if k == first) == [(0, 1)]
    assert {(s, d) for k, s, d in steps if k != first} == {(1, 3)}
    # Right again and again: 3, 7, 14, 30 days, and 30 stays 30.
    page.evaluate("""() => { const [id] = ['g1-prob']; const c = Object.values(quizBook(id).r)[1]; window.gaps = []; c[0] = 0; const key = Object.keys(quizBook(id).r)[1];
      for (let i = 0; i < 5; i++) { reviewGrade({lesson: id, key, right: true, turn: 0}); gaps.push(Math.round((c[1] - dayStart()) / 86400000)); } }""")
    assert page.evaluate('gaps') == [3, 7, 14, 30, 30]


def test_a_week_away_never_becomes_a_mountain(page):
    lessons = path_lessons()[:12]
    page.evaluate("ids => { for (const id of ids) { progress.add(id); } Store.save(); refreshProgressUI(); }", lessons)
    page.evaluate(BACK, 9)
    assert page.evaluate('reviewDue().length') == 36
    page.evaluate("openView('on')")
    items = page.evaluate('sessionV5.items.map(it => lessonOf(it.lesson).group)')
    assert len(items) == 10 and len(set(items)) >= 2
    assert sum(a == b for a, b in zip(items, items[1:])) <= 3, items
    for _ in range(10):
        pick(page)
        follow(page)
    expect(page.locator('.box.key')).to_contain_text('Còn 26 câu nữa đã đến hạn')
    page.evaluate('sessionV5 = null; repaintView()')
    expect(page.locator('.box.key')).to_contain_text('Hôm nay bạn đã ôn đủ rồi')
    expect(page.locator('#sc-due-badge')).to_have_text('0')


def test_review_survives_a_visit_to_the_lesson(page):
    go(page, 'g1-info')
    answer(page)
    page.evaluate(BACK, 1)
    page.evaluate("openView('on')")
    pick(page, right=False)
    page.locator('.ses-from [data-read]').click()
    assert current(page) == 'g1-info' and '#/g1-info/F2.' in page.url
    page.locator('#jback').click()
    assert page.url.endswith('#/on')
    expect(page.locator('#session .q.answered')).to_be_visible()
    follow(page)
    expect(page.locator('.ses-head')).to_contain_text('Câu 2 trên 4')
    page.keyboard.press('1')
    expect(page.locator('#session .q.answered')).to_be_visible()


def test_review_page_without_anything_to_review(page):
    page.evaluate("openView('on')")
    expect(page.locator('.box.key')).to_contain_text('Bạn không cần cài đặt gì')


def test_every_card_can_be_shown(page):
    broken = page.evaluate("""() => { const bad = [];
      for (const id in STUDY_V5.drills) for (let n = 0; n < 9; n++) if (!reviewCard('x', 'd:' + id, n)?.q.q) bad.push(id);
      for (const s of STUDY_V5.stops) for (const q of s.items) if (q.q && !reviewCard(q.at[0], `c:${s.id}:${quizKey(q)}`, 1)) bad.push(s.id);
      return bad; }""")
    assert broken == []


# ---------- checkpoints ----------

def test_checkpoints_cover_five_chapters():
    assert [s['id'] for s in DATA['stops']] == ['xac-suat', 'attention', 'policy-gradient', 'grpo', 'kl']
    for stop in DATA['stops']:
        assert 6 <= len(stop['items']) <= 8
        assert sum('drill' in x for x in stop['items']) == 2, 'two calculations'
        assert sum('<code>' in x.get('q', '') for x in stop['items']) >= 1, 'one piece of code to repair'
        outside = [x for x in stop['items'] if 'q' in x and (x['at'][0] not in stop['covers'] or re.search(r'Ở R\d', x['q']))]
        assert outside, 'one question that reaches back to an earlier chapter'


@PHONE
def test_checkpoint_names_one_section_per_wrong_answer(page, viewport):
    go(page, 'gr-group-design')
    page.locator('.jstop').click()
    assert page.url.endswith('#/tram/grpo')
    page.locator('[data-stop=grpo]').click()
    numbers = page.evaluate("sessionV5.items.filter(it => it.key[0] === 'd').map(it => it.q.q)")
    for i in range(7):
        pick(page, right=i not in (1, 5))
        follow(page)
    rows = page.locator('.ses-list li')
    expect(rows).to_have_count(2)
    expect(rows.nth(0)).to_contain_text('Câu 2: đọc lại GR1.1')
    expect(rows.nth(1)).to_contain_text('Câu 6: đọc lại 2.2')
    assert page.evaluate("[quizBook('gr-group-design').r, quizBook('grpo').r].map(r => Object.values(r).map(c => c[1] === dayStart(1)))") == [[True], [True]]
    # Nothing is locked, and another try brings other numbers.
    page.locator('[data-stop=grpo]').click()
    assert not set(numbers) & set(page.evaluate("sessionV5.items.filter(it => it.key[0] === 'd').map(it => it.q.q)"))
    page.reload(wait_until='load')
    expect(page.locator('.box.key')).to_contain_text('Lần gần nhất bạn đúng 5 trên 7 câu')


def test_passing_a_checkpoint_can_replace_its_lessons(page):
    choose(page, 'mopd')
    page.evaluate("openView('tram', 'xac-suat')")
    page.locator('[data-stop=xac-suat]').click()
    for _ in range(7):
        pick(page)
        follow(page)
    page.locator('[data-skipnow]').click()
    assert set(page.evaluate('pathRead().skip')) == {'g1-prob', 'g1-info'}


# ---------- wrong answer, terms, symbols ----------

def test_wrong_answer_points_to_its_section(page):
    go(page, 'grpo')
    answer(page, wrong=1)
    section = page.evaluate("quizItems('grpo')[0].sec")
    link = page.locator(f'#doneS [data-sec="{section}"]')
    expect(link).to_have_text(section)
    link.click()
    assert page.url.endswith(f'#/grpo/{section}')


@PHONE
def test_terms_open_on_tap(page, viewport):
    go(page, 'rl-ppo')
    words = page.evaluate("[...document.querySelectorAll('.term')].map(t => t.dataset.term)")
    assert 4 <= len(words) == len(set(words)) <= 12
    own = page.evaluate("[...document.querySelectorAll('.term')].filter(t => STUDY_V5.terms[t.dataset.term][2][0] === 'rl-ppo' || t.closest('a,button,pre,.katex,.quiz,h3')).length")
    assert own == 0
    term = page.locator('.term').nth(2)
    term.click()
    box = page.locator('#termpop')
    expect(box).to_be_visible()
    expect(box.locator('[data-read]')).to_contain_text('Học kỹ ở')
    inside = box.evaluate('b => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0; }')
    assert inside
    page.keyboard.press('Escape')
    expect(box).to_be_hidden()
    term.focus()
    page.keyboard.press('Enter')
    box.locator('[data-read]').click()
    assert current(page) == page.evaluate("i => STUDY_V5.terms[i][2][0]", int(words[2]))
    expect(page.locator('#jback')).to_be_visible()


def test_every_path_lesson_has_symbols_and_terms_stay_readable(page):
    tables = page.evaluate('Object.fromEntries(Object.entries(STUDY_V5.symbols).map(([k, v]) => [k, v.length]))')
    assert set(path_lessons()) <= set(tables)
    # Marking the words must not change the text of the lesson.
    changed = page.evaluate("""ids => { const real = markTerms, bad = []; for (const id of ids) { let before = ''; window.__t = ''; goTo(LESSONS.findIndex(l => l.id === id));
        const c = document.getElementById('content'), marked = c.textContent; c.querySelectorAll('.term').forEach(t => t.replaceWith(...t.childNodes)); if (c.textContent !== marked) bad.push(id); } return bad; }""", path_lessons()[:8])
    assert changed == []


@PHONE
def test_symbols_open_without_leaving_the_place(page, viewport):
    go(page, 'g1-prob')
    page.evaluate("window.scrollTo({top: 700, behavior: 'instant'})")
    # Not a real tap: without KaTeX the raw formulas widen the phone page and move fixed buttons.
    page.locator('#symBtn').dispatch_event('click')
    expect(page.locator('#symbox dl > div')).to_have_count(len(DATA['symbols']['g1-prob']))
    assert page.evaluate('Math.abs(scrollY - 700) < 5')
    page.keyboard.press('Escape')
    expect(page.locator('#symbox')).to_be_hidden()
    go(page, 'welcome')
    expect(page.locator('#symBtn')).to_be_hidden()


def test_glossary_holds_the_base_terms(page):
    page.evaluate('goTo(LESSONS.findIndex(l => l.glossary))')
    new = [t for t in DATA['terms'] if t[4]]
    assert len(new) >= 80
    expect(page.locator('.gloss-item')).to_have_count(75 + len(new))
    for word in ('LoRA', 'MoE', 'speculative decoding', 'flow matching', 'importance sampling', 'rejection sampling'):
        page.locator('#gsearch').fill(word)
        expect(page.locator('.gloss-item:visible').first).to_be_visible()
    page.locator('#gsearch').fill('phuong sai')
    expect(page.locator('.gloss-item:visible').first).to_contain_text('Phương sai')
    assert page.evaluate("searchCourse('lora').terms.length") >= 1


def test_reset_clears_the_path_and_the_plan(page):
    choose(page, 'mopd')
    page.locator('[data-path=none]').click()
    go(page, 'g1-prob')
    answer(page)
    page.evaluate('window.confirm = () => true; resetProgress()')
    assert page.evaluate("[pathGoal(), reviewCards().length, localStorage.getItem('mopd_path_v5')]") == [None, 0, None]


def test_views_open_from_their_address(page):
    base = page.url.split('#')[0]
    for address, title in (('#/duong', 'Bạn muốn làm được gì?'), ('#/on', 'Ôn hôm nay'), ('#/tram', 'Năm trạm kiểm tra'), ('#/tram/kl', 'Hai chiều của KL')):
        page.goto(base + address)
        page.reload(wait_until='load')
        expect(page.locator('h2.lesson-title')).to_have_text(title)
        assert page.url.endswith(address)
    go(page, 'kl')
    page.go_back()
    expect(page.locator('h2.lesson-title')).to_have_text('Hai chiều của KL')
    page.keyboard.press('ArrowRight')
    expect(page.locator('h2.lesson-title')).to_have_text('Hai chiều của KL')
    page.go_forward()
    page.wait_for_function("!viewV5 && LESSONS[current].id === 'kl'")

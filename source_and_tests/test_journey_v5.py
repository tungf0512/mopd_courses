"""Playgrounds, guess-first scenes and the thread between lessons."""

import json
import re

import pytest

from course_paths import REPO_ROOT
from enrichment_v5 import scene_names
from journey_tool import CHECK, text
from journey_v5 import bridges, names, order, playgrounds, scenes

BASE = [p.stem for p in (REPO_ROOT / 'curriculum_data/voice_v5').glob('*.md')]


def go(page, lesson):
    page.evaluate('i => goTo(LESSONS.findIndex(l => l.id === i))', lesson)


def grab(page, selector, dx, dy=0):
    handle = page.locator(selector)
    handle.scroll_into_view_if_needed()
    page.wait_for_function("""s => { const r = document.querySelector(s).getBoundingClientRect(), same = window.__y === r.top; window.__y = r.top; return same; }""", arg=selector, polling=120)
    box = handle.bounding_box()
    x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
    page.mouse.move(x, y)
    page.mouse.down()
    page.mouse.move(x + dx, y + dy, steps=8)
    page.mouse.up()


def test_every_lesson_has_a_playground_and_a_bridge():
    lessons, chapters = bridges()
    uses = playgrounds()
    assert set(lessons) == set(BASE)
    assert set(uses) == set(BASE)
    assert {use['play'] for items in uses.values() for use in items} == names('playgrounds_v5', 'PLAY')
    assert names('anim_play_v5', 'ANIM_PLAY') == scene_names()
    assert chapters
    assert text([]) == []


def test_bridges_follow_the_course(page):
    result = page.evaluate("""() => {
      const order = new Map(LESSONS.map((l, i) => [l.id, i])), failures = [], groups = new Set();
      const main = LESSONS.filter(l => !l.hero && !l.glossary);
      for (const l of main) {
        const b = JOURNEY_V5.bridges[l.id];
        if (!groups.has(l.group)) { groups.add(l.group); if (main.filter(x => x.group === l.group).length > 1 && !JOURNEY_V5.chapters[l.id]) failures.push('no story for ' + l.group); }
        const next = main[main.indexOf(l) + 1];
        if (b.to !== (next ? next.id : null)) failures.push(`${l.id}: the thread and the pager disagree on the next lesson`);
        const later = b.from.some(id => order.get(id) > order.get(l.id));
        if (later !== journeyStartHTML(l).includes('jahead')) failures.push(l.id + ': a lesson from later in the menu needs a note');
      }
      for (const id of Object.keys(JOURNEY_V5.chapters)) if (!order.has(id)) failures.push('story for ' + id);
      const starts = main.map(l => JOURNEY_V5.bridges[l.id].start.split(' ').slice(0, 5).join(' ')), often = {};
      starts.forEach(s => often[s] = (often[s] || 0) + 1);
      for (const [s, n] of Object.entries(often)) if (n > 6) failures.push(`${n} lessons open with “${s}”`);
      return failures;
    }""")
    assert result == []


def test_foundations_come_first(page):
    """The menu follows order.txt, and no lesson continues from one that is still ahead."""
    menu = [key for ids, _ in order() for key in ids]
    shown = page.evaluate("LESSONS.map(l => l.hero || l.glossary ? null : l.id)")
    assert shown == [None, *menu, None]
    at = {key: i for i, key in enumerate(menu)}
    lessons, _ = bridges()
    assert [(old, new) for new, item in lessons.items() for old in item['from'] if at[old] > at[new]] == []
    path = ['foundations', 'b-linalg', 'b-calculus', 'g1-prob', 'g1-optim', 'n-dl', 'b-token', 'g1-attn', 'g1-block', 'g1-sampling',
            'lm-corpus', 'b-sft', 'rl-basics', 'hf-data', 'dpo-objective', 'grpo', 'opd', 'mopd', 'vr-foundations', 'ag-pomdp', 'g7-diffusion', 'summary']
    assert path == sorted(path, key=at.get)


def test_scenes_of_their_own_close_the_section_they_belong_to(page):
    """Each line of journey_v5/scenes puts one scene at the end of its section, with its own lead-in, and every such scene has a guess."""
    uses = scenes()
    assert sum(map(len, uses.values())) >= 60 and text([]) == []
    wrong = page.evaluate("""uses => { const bad = [];
      for (const [id, list] of Object.entries(uses)) { const l = LESSONS.find(x => x.id === id), b = l ? l.blocks : [];
        for (const u of list) { const i = b.findIndex(x => x.t === 'anim' && x.id === u.id), next = b[i + 1], head = b.slice(0, i).reverse().find(x => x.t === 'h3');
          if (i < 0 || !b[i].lens || b.filter(x => x.t === 'anim' && x.scene === u.scene).length !== 1) { bad.push(`${id}: ${u.scene} is not there once, with a lens`); continue; }
          if (!head || head.idx !== u.at) bad.push(`${id}: ${u.scene} sits under ${head && head.idx}, not ${u.at}`);
          if (next && !['h3', 'summary', 'quiz', 'reflist', 'play', 'anim', 'run'].includes(next.t)) bad.push(`${id}: ${u.scene} is not at the end of its section`);
          if (!ANIM_PLAY[u.scene] || !ANIM_PLAY[u.scene].pick) bad.push(`${id}: ${u.scene} has nothing to guess`); } }
      return bad; }""", uses)
    assert wrong == []


def test_playgrounds_can_be_won_and_never_break(page):
    assert page.evaluate(CHECK, []) == []


@pytest.mark.parametrize('viewport', [(1366, 900), (390, 844)], indirect=True)
def test_lessons_render_playgrounds_bridges_and_links(page, viewport):
    failures = page.evaluate("""() => {
      const failures = [];
      for (const l of LESSONS.filter(l => !l.hero && !l.glossary)) {
        goTo(LESSONS.indexOf(l)); const c = document.getElementById('content');
        const plays = [...c.querySelectorAll('.play')];
        if (!plays.length || plays.length !== l.blocks.filter(b => b.t === 'play').length) failures.push(l.id + ': playground count');
        for (const p of plays) { if (!p.querySelector('.play-stage').children.length) failures.push(l.id + ': empty stage'); if (p.scrollWidth > p.clientWidth + 1) failures.push(l.id + ': playground overflow'); }
        if (c.querySelectorAll('.journey').length !== 2) failures.push(l.id + ': bridges');
        if (!c.querySelector('.jn.now')) failures.push(l.id + ': path');
        for (const j of c.querySelectorAll('.journey')) if (j.scrollWidth > j.clientWidth + 1) failures.push(l.id + ': bridge overflow');
        for (const a of c.querySelectorAll('[data-go-lesson]')) { const t = LESSONS.find(x => x.id === a.dataset.goLesson); if (!t) failures.push(l.id + ': dead link'); else if (a.dataset.sec && !t.blocks.some(b => b.t === 'h3' && b.idx === a.dataset.sec)) failures.push(`${l.id}: no section ${a.dataset.sec}`); }
        if (c.querySelector('a.lc a, a a.lc')) failures.push(l.id + ': nested link');
      }
      return failures;
    }""")
    assert failures == []


def test_dragging_reaches_a_goal_and_keyboard_works(page):
    go(page, 'kl')
    grab(page, '.play[data-play=klhill] [data-h=m]', 95)
    grab(page, '.play[data-play=klhill] [data-h=s]', -26)
    host = page.locator('.play[data-play=klhill]')
    page.wait_for_function("document.querySelector('.play[data-play=klhill] .play-goal').classList.contains('won')")
    host.locator('[data-b="~next"]').click()
    before = host.locator('.play-say').inner_text()
    host.locator('[data-h=m]').focus()
    for _ in range(4):
        page.keyboard.press('ArrowLeft')
    assert page.evaluate('document.activeElement.dataset.h') == 'm'
    assert host.locator('.play-say').inner_text() != before
    host.locator('[data-b="~reset"]').click()
    assert '0{,}6' in host.locator('.play-say').text_content()


def test_guess_first_then_the_scene_answers(page):
    go(page, 'kl')
    host = page.locator('.anim[data-scene=klfit]')
    host.scroll_into_view_if_needed()
    assert host.locator('.ap-verdict').inner_text() == ''
    host.locator('[data-pick="0"]').click()
    assert host.locator('input[data-k]:checked').get_attribute('value') == 'r'
    page.wait_for_function("document.querySelector('.anim[data-scene=klfit] .ap-verdict').textContent.includes('Hình cho kết quả khác')", timeout=25000)
    assert host.locator('button.yes').count() == 1
    host.locator('[data-a=duo]').click()
    assert host.locator('.ap-pane').count() == 2
    assert host.locator('input[data-k]:checked').evaluate_all('list => list.map(x => x.value)') == ['r', 'f']


def test_scene_time_moves_with_the_finger(page):
    """A flat scene: dragging across it moves time. In 3D the same drag turns the picture (test_space_v5)."""
    go(page, 'fn-score-centering')
    grab(page, '.anim[data-scene=drift] .anim-stage', 160)
    bar = page.locator('.anim[data-scene=drift] .ap-range')
    assert 0 < float(bar.input_value()) < float(bar.get_attribute('max'))


def test_a_slider_can_win_the_hunt(page):
    go(page, 'g1-optim')
    host = page.locator('.anim[data-scene=descent]').first
    slider = host.locator('[data-slide=e]')
    slider.evaluate("(n) => { n.value = '1'; n.dispatchEvent(new Event('input', {bubbles: true})); }")
    host.locator('.ap-range').evaluate("(n) => { n.value = n.max; n.dispatchEvent(new Event('input', {bubbles: true})); }")
    assert 'won' in host.locator('.ap-hunt').get_attribute('class')


def test_lesson_codes_open_the_lesson_and_come_back(page):
    go(page, 'kl')
    link = page.locator('.journey a.lc').first
    target = link.get_attribute('data-go-lesson')
    link.click()
    assert page.evaluate('LESSONS[current].id') == target
    page.locator('#jback').click()
    assert page.evaluate('LESSONS[current].id') == 'kl'
    assert page.locator('#jback').is_hidden()


def test_reduced_motion_jumps_between_steps(page):
    page.emulate_media(reduced_motion='reduce')
    go(page, 'kl')
    host = page.locator('.anim[data-scene=klfit]')
    host.locator('[data-pick="1"]').click()
    page.wait_for_function("document.querySelector('.anim[data-scene=klfit] .ap-verdict').textContent.includes('Đúng như bạn đoán')", timeout=25000)


def test_sources_hold_no_hidden_randomness():
    for folder in ('playgrounds_v5', 'anim_play_v5'):
        for path in (REPO_ROOT / 'source_and_tests' / folder).glob('*.js'):
            source = path.read_text(encoding='utf-8')
            assert not re.search(r'Math\.random|Date\.now|performance\.now|setTimeout|document\.|window\.', source), path.name


def test_bridge_files_are_valid_json():
    for path in (REPO_ROOT / 'curriculum_data/journey_v5/bridges').glob('*.json'):
        json.loads(path.read_text(encoding='utf-8'))

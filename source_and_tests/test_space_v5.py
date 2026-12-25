"""Scenes in space: they match their flat scenes, answer to the hand, and never leave a reader without a picture."""

import re
from urllib.parse import quote

import pytest

from browser_helpers import configure_context
from course_paths import REPO_ROOT, V5_HTML, V5_SINGLE
from enrichment_v5 import scene_names
from journey_v5 import names
from space_tool import CHECK

SPACES = names('anim_space_v5', 'SPACE')
GL = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader']
NO_GL = ['--disable-gpu', '--disable-3d-apis']
SHOW = """n => { const c = document.getElementById('content'); c.innerHTML = animV5HTML({scene: n, id: 'x-' + n, lens: ''}); bindAnimV5(c); scrollTo(0, 0); }"""
READY = "(() => { const h = document.querySelector('.sp-host'); return h && !h.hidden && !h.classList.contains('sp-wait') && h.querySelector('canvas').width > 300; })()"
# How many different colours the picture holds: an empty canvas has one.
COLOURS = """() => { const c = document.querySelector('.sp-c'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 4 * 97) s.add(d[i] >> 3 << 10 | d[i + 1] >> 3 << 5 | d[i + 2] >> 3); return s.size; }"""


@pytest.fixture
def open_page(playwright_runtime, course_url):
    browsers = []

    def go(args=GL, file=V5_SINGLE, where='', **options):
        site = course_url.rsplit('/', 1)[0]
        browser = playwright_runtime.chromium.launch(args=args)
        browsers.append(browser)
        context = browser.new_context(**{'viewport': {'width': 1100, 'height': 900}, **options})
        configure_context(context, site + '/', False)
        page = context.new_page()
        page.problems = []
        page.on('pageerror', lambda error: page.problems.append(str(error)))
        page.goto(f'{site}/{quote(file.name)}{where}', wait_until='load')
        return page

    yield go
    for browser in browsers:
        browser.close()


def set_time(page, value):
    page.locator('.ap-range').evaluate("(r, v) => { r.value = v; r.dispatchEvent(new Event('input', {bubbles: true})); }", value)


def test_names_and_sources():
    assert SPACES <= scene_names() and len(SPACES) >= 230
    for path in (REPO_ROOT / 'source_and_tests/anim_space_v5').glob('*.js'):
        source = path.read_text(encoding='utf-8')
        assert not re.search(r'Math\.random|Date\.now|performance\.now|setTimeout|document\.|window\.', source), path.name


def test_every_option_step_and_grip(page):
    assert page.evaluate('Object.keys(SPACE).length') == len(SPACES)
    assert page.evaluate(CHECK, []) == []


def test_every_lesson_with_such_a_scene_shows_it(page):
    """On the published page the scene's file must be on the lesson's list, or the flat picture would quietly stay."""
    missing = page.evaluate("""all => { const bad = []; let seen = 0;
      for (const l of LESSONS) for (const b of l.blocks || []) if (b.t === 'anim' && all.includes(b.scene)) { seen++; if (!SPACE[b.scene] || !lessonReady(l)) bad.push(l.id + ': ' + b.scene); }
      return seen > 100 ? bad : ['only ' + seen]; }""", sorted(SPACES))
    assert missing == []


def test_every_lesson_has_a_scene_in_space(page):
    """No lesson is left with flat pictures only."""
    without = page.evaluate("LESSONS.filter(l => !l.hero && !l.glossary && !(l.blocks || []).some(b => b.t === 'anim' && SPACE[b.scene])).map(l => l.id)")
    assert without == []


@pytest.mark.parametrize('part', range(8))
def test_every_scene_paints_a_picture(open_page, part):
    page = open_page(where='#/g1-optim')
    page.evaluate(SHOW, 'ravine')  # the first scene also starts the drawing engine
    page.wait_for_function(READY)
    blank = page.evaluate("""async names => { const bad = [], show = %s, colours = %s;
      for (const n of names) {
        show(n); const till = performance.now() + 9000; let c = null;
        while (performance.now() < till) { await new Promise(r => setTimeout(r, 30)); const h = document.querySelector('.sp-host'); if (h && !h.hidden && !h.classList.contains('sp-wait') && h.querySelector('canvas').width > 300) { c = h; break; } }
        if (!c) { bad.push(n + ': never opened'); continue; }
        const range = document.querySelector('.ap-range'), seen = [];
        for (const t of [0, range.max]) { range.value = t; range.dispatchEvent(new Event('input', {bubbles: true})); await new Promise(r => setTimeout(r, 60)); seen.push(colours()); }
        if (Math.min(...seen) < 12) bad.push(n + ': ' + seen);
      } return bad; }""" % (SHOW, COLOURS), sorted(SPACES)[part::8])
    assert blank == [] and not page.problems


@pytest.mark.parametrize('phone', [False, True])
def test_turning_keeps_time_and_grips_change_the_numbers(open_page, phone):
    page = open_page(**({'viewport': {'width': 390, 'height': 800}, 'has_touch': True} if phone else {}))
    page.evaluate(SHOW, 'projection')
    page.wait_for_function(READY)
    assert page.evaluate('SPACE_V5.on') and page.evaluate(COLOURS) > 20
    set_time(page, 2)
    grip = page.locator('.sp-grip[data-g=tip]')
    canvas, before = page.locator('.sp-c').bounding_box(), grip.get_attribute('style')
    page.mouse.move(canvas['x'] + 50, canvas['y'] + 60)
    page.mouse.down()
    page.mouse.move(canvas['x'] + 130, canvas['y'] + 80, steps=5)
    page.mouse.up()
    assert grip.get_attribute('style') != before and page.locator('.ap-range').input_value() == '2'
    said, box = page.locator('.anim-cap').inner_text(), grip.bounding_box()
    page.mouse.move(box['x'] + 22, box['y'] + 22)
    page.mouse.down()
    page.mouse.move(box['x'] - 15, box['y'] + 50, steps=5)
    page.mouse.up()
    page.wait_for_function("s => document.querySelector('.anim-cap').innerText !== s", arg=said)
    page.locator('.sp-grip[data-g=turn]').focus()
    for _ in range(4):
        page.keyboard.press('ArrowUp')
    assert float(page.locator('[data-slide=a]').input_value()) > 20
    assert page.evaluate("document.activeElement.dataset.g") == 'turn'
    assert page.evaluate("(() => { const a = document.querySelector('.anim'); return a.scrollWidth <= a.clientWidth + 1; })()")
    assert not page.problems


def test_flat_view_is_one_press_away_and_remembered(open_page):
    page = open_page()
    page.evaluate(SHOW, 'ravine')
    page.wait_for_function(READY)
    page.click('[data-a=deep]')
    assert page.locator('.anim-stage').is_visible() and page.locator('.sp-host').is_hidden()
    page.evaluate(SHOW, 'svd')
    assert page.locator('.anim-stage').is_visible()
    page.click('[data-a=deep]')
    page.wait_for_function(READY)
    assert page.locator('.anim-stage').is_hidden()
    page.click('[data-a=play]')
    page.wait_for_function("Number(document.querySelector('.ap-range').value) > .5")
    assert not page.problems


def test_without_webgl_the_same_scene_is_drawn_by_hand(open_page):
    page = open_page(args=NO_GL)
    for name in ('valuegrid', 'ravine'):
        page.evaluate(SHOW, name)
        page.wait_for_function(READY)
        assert page.evaluate('SPACE_V5.plain') and page.evaluate(COLOURS) > 12
        assert page.locator('.sp-grip').count()
    assert not page.problems


def test_three_js_arrives_only_when_a_scene_is_near(open_page):
    page = open_page(file=V5_HTML, where='#/g1-optim')
    page.wait_for_selector('#content .quiz')
    asked = "performance.getEntriesByType('resource').filter(r => r.name.includes('/three.js')).length"
    page.evaluate('scrollTo(0, 0)')
    assert page.evaluate(asked) == 0 and page.evaluate("CHUNKS_V5.all.some(f => f.startsWith('three.js'))")
    page.evaluate("document.querySelector('#content .sp-host:not([hidden])').scrollIntoView({block: 'center'})")
    page.wait_for_function(asked + ' === 1')
    page.wait_for_function('SPACE_V5.on')
    assert not page.problems

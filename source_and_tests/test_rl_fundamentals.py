"""Navigation, embedded runnable examples and math rendering of the new RL lessons."""

import pytest
from playwright.sync_api import expect

from browser_helpers import go_to_lesson
from rl_fundamentals_content import lessons
from voice_v5 import curriculum_data


@pytest.mark.parametrize('viewport', [(1366, 900), (390, 844)], indirect=True)
def test_new_fundamentals_content_and_math(page, viewport, pytestconfig, artifacts_dir):
    expected = lessons()
    titles = {key: voice['title'] for key, voice in curriculum_data().items()}
    if pytestconfig.getoption('--live-assets'):
        page.wait_for_function('window.__katexReady === true', timeout=30000)
    for lesson in expected:
        go_to_lesson(page, lesson['id'])
        expect(page.locator('h2.lesson-title')).to_have_text(titles[lesson['id']])
        # Later depth passes add questions, so compare with the registered lesson.
        questions = page.evaluate("""id => LESSONS.find(l=>l.id===id).blocks
            .filter(b=>b.t==='quiz').reduce((n,b)=>n+b.qs.length,0)""", lesson['id'])
        assert questions >= 3
        expect(page.locator('.quiz .q')).to_have_count(questions)
        # The code shown to learners must be the same code exercised by test_labs.py.
        code = page.evaluate("""id => LESSONS.find(l=>l.id===id).blocks
            .find(b=>b.t==='code').solution""", lesson['id'])
        assert code == next(b['solution'] for b in lesson['blocks'] if b['t'] == 'code')
        assert page.locator('.mathdeep').count() >= 1
        if pytestconfig.getoption('--live-assets'):
            expect(page.locator('#content .katex').first).to_be_visible()
            expect(page.locator('#content .katex-error')).to_have_count(0)
        if lesson['id'] == 'rl-actor-critic':
            name = 'desktop' if viewport['width'] > 640 else 'mobile'
            page.screenshot(path=str(artifacts_dir / f'v5-rl-foundations-{name}.png'))
    assert page.evaluate('LEARNING_IDS.length') == 339

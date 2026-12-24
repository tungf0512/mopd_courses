"""HS/LS coverage, legacy storage migration and progress numerator/denominator."""

import pytest
from playwright.sync_api import expect

from browser_helpers import go_to_lesson

pytestmark = pytest.mark.parametrize("viewport", [(1366, 900), (390, 844)], indirect=True)


def test_progress_includes_both_learning_guides(page):
    ids = page.evaluate("LEARNING_IDS")
    assert {'learning-science', 'learning-science-lab'} <= set(ids)
    assert len(ids) == len(set(ids))
    assert not {'welcome', 'roadmap', 'resources', 'glossary'} & set(ids)
    assert page.evaluate("moonFrac()") == 0


def test_completing_guide_quizzes_updates_and_persists_count(page):
    total = page.evaluate("LEARNING_IDS.length")
    for count, lesson_id in enumerate(['learning-science', 'learning-science-lab'], 1):
        go_to_lesson(page, lesson_id)
        questions = page.locator('.quiz .q')
        assert questions.count() > 0
        for i in range(questions.count()):
            questions.nth(i).locator('.opt[data-correct="1"]').click()
        expect(page.locator('#progLabel')).to_contain_text(f'cả khóa đã học {count} bài')
    page.reload(wait_until='load')
    expect(page.locator('#progLabel')).to_contain_text('cả khóa đã học 2 bài')
    assert page.evaluate('moonFrac()') == pytest.approx(2 / total)


def test_legacy_storage_filters_nonlessons_without_losing_notes_or_position(page):
    page.wait_for_function('!Store.pending')
    page.evaluate("""() => {
      localStorage.setItem('mopd_research_progress_v1', JSON.stringify({
        completed: ['welcome', 'roadmap', 'resources', 'glossary', 'deleted-id',
          'grpo', 'learning-science', 'learning-science-lab', 'grpo'], current: 'resources'}));
      localStorage.setItem('mopd_learning_studio_notes_v4', JSON.stringify({
        grpo: {text: ['Ghi chú cũ phải được giữ', '', ''], checked: [false,false,false], history: []}}));
      // A lesson address would win over the saved position; an old bookmark has none.
      history.replaceState(null, '', location.pathname);
    }""")
    page.reload(wait_until='load')
    page.wait_for_function("document.getElementById('content').childElementCount > 0")
    snapshot = page.evaluate('Store.snapshot()')
    assert set(snapshot['completed']) == {'grpo', 'learning-science', 'learning-science-lab'}
    assert snapshot['current'] == 'resources'
    assert page.evaluate("LS_NOTES.grpo.text[0]") == 'Ghi chú cũ phải được giữ'
    total = page.evaluate('LEARNING_IDS.length')
    expect(page.locator('#progLabel')).to_contain_text('cả khóa đã học 3 bài')


def test_all_eligible_lessons_reach_exactly_one_hundred_percent(page):
    page.evaluate("""() => localStorage.setItem('mopd_research_progress_v1', JSON.stringify({
      completed: [...LESSONS.map(l=>l.id), 'deleted-id'], current: 'learning-science-lab'}))""")
    page.reload(wait_until='load')
    total = page.evaluate('LEARNING_IDS.length')
    expect(page.locator('#progLabel')).to_contain_text(f'cả khóa đã học {total} bài')
    assert page.evaluate('moonFrac()') == 1
    assert page.evaluate("document.getElementById('progFill').style.width") == '100%'
    assert set(page.evaluate('Store.snapshot().completed')) == set(page.evaluate('LEARNING_IDS'))

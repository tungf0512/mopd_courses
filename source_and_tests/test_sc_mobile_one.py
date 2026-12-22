"""Mobile interaction and screenshot of MR15/RLCR."""

import pytest
from playwright.sync_api import expect

from browser_helpers import go_to_lesson, open_details


@pytest.mark.parametrize("viewport", [(390, 844)], indirect=True)
def test_rlcr_mobile(page, artifacts_dir):
    go_to_lesson(page, "mr15")
    assert "nav-open" not in (page.locator("body").get_attribute("class") or "").split()
    expect(page.locator("h2.lesson-title")).to_contain_text("Collective Rewards")
    assert page.locator(".mathdeep").count() == 7
    questions = page.evaluate("""() => LESSONS.find(l=>l.id==='mr15').blocks
        .filter(b=>b.t==='quiz').reduce((n,b)=>n+b.qs.length,0)""")
    assert questions >= 7
    assert page.locator(".quiz .q").count() == questions
    slider = page.locator('.viz[data-viz="rlcr-advantage"] input[type="range"]').first
    old_value = slider.input_value()
    slider.focus()
    slider.press("ArrowRight" if old_value != slider.get_attribute("max") else "ArrowLeft")
    assert slider.input_value() != old_value
    open_details(page, ".sc-preflight")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.locator("h2.lesson-title").scroll_into_view_if_needed()
    page.screenshot(path=str(artifacts_dir / "v5-mobile-mr15.png"))

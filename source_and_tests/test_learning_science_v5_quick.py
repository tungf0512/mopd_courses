"""Quick navigation checks, including the real RLCR lesson ID (mr15)."""

import pytest
from playwright.sync_api import expect

from browser_helpers import go_to_lesson


@pytest.mark.parametrize("lesson_id,title", [
    ("learning-science-lab", "Learning Science for AI Researchers"),
    ("grpo", "GRPO:"),
    ("mopd", "MOPD:"),
    ("mr15", "Reinforcement Learning from Collective Rewards"),
    ("mr14", "Concrete Score Distillation"),
])
def test_representative_lessons(page, lesson_id, title, artifacts_dir):
    go_to_lesson(page, lesson_id)
    expect(page.locator("h2.lesson-title")).to_contain_text(title)
    for selector in [
        ".sc-preflight", ".sc-scaffold", ".sc-pause[data-sc-pause]",
        ".learning-studio", ".sc-review",
    ]:
        expect(page.locator(selector)).to_have_count(1)
    if lesson_id == "learning-science-lab":
        page.screenshot(path=str(artifacts_dir / "v5-desktop-learning-science.png"))


def test_math_rendering_with_cdn(page, pytestconfig):
    if not pytestconfig.getoption("--live-assets"):
        pytest.skip("Use --live-assets to check real KaTeX/CDN resources")
    go_to_lesson(page, "grpo")
    page.wait_for_function("window.__katexReady === true", timeout=30000)
    expect(page.locator("#content .katex").first).to_be_visible()

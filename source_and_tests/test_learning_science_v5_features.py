"""Learning interactions, exports and real persistence across browser restarts."""

import json

import pytest
from playwright.sync_api import expect

from browser_helpers import (
    configure_context, go_to_lesson, open_course, open_details, open_sidebar,
)

pytestmark = pytest.mark.parametrize("viewport", [(1366, 900), (390, 844)], indirect=True)

ANSWER = "GRPO dùng group relative advantages; nhóm có reward đồng hạng sẽ thiếu tín hiệu phân biệt."


def test_guidance_modes(page):
    go_to_lesson(page, "grpo")
    open_details(page, ".sc-scaffold")
    select = page.locator("#sc-mode-select")
    for mode in ["guided", "mixed", "independent"]:
        select.select_option(mode)
        for target in ["guided", "mixed", "independent"]:
            section = page.locator(f".sc-scaffold-{target}")
            if target == mode:
                expect(section).to_be_visible()
            else:
                expect(section).to_be_hidden()
    page.reload(wait_until="load")
    open_details(page, ".sc-scaffold")
    expect(page.locator("#sc-mode-select")).to_have_value("independent")


def test_baseline_notes_and_export(page, tmp_path):
    go_to_lesson(page, "grpo")
    open_details(page, ".sc-preflight")
    page.locator(".sc-pre-input").fill(ANSWER)
    page.locator(".sc-conf").fill("70")
    page.locator(".sc-pre-save").click()
    expect(page.locator(".sc-pre-status")).to_contain_text("Đã lưu dự đoán")
    open_details(page, ".sc-pause[data-sc-pause]")
    page.locator(".sc-pause-input").fill("Dự đoán: reward đồng hạng làm mất tín hiệu phân biệt trong nhóm.")
    page.locator(".sc-pause-input").blur()
    studio = open_details(page, ".learning-studio")
    studio.locator(".ls-mark").first.click()
    expect(studio.locator(".ls-mark").first).to_have_attribute("aria-pressed", "false")
    for i in range(3):
        studio.locator(".ls-textarea").nth(i).fill(f"Phần {i + 1}: {ANSWER}")
    studio.locator(".ls-mark").first.click()
    expect(studio.locator(".ls-mark").first).to_have_attribute("aria-pressed", "true")
    page.reload(wait_until="load")
    open_details(page, ".sc-preflight")
    expect(page.locator(".sc-pre-input")).to_have_value(ANSWER)
    expect(page.locator(".sc-conf")).to_have_value("70")
    studio = open_details(page, ".learning-studio")
    expect(studio.locator(".ls-textarea").first).to_have_value(f"Phần 1: {ANSWER}")
    expect(studio.locator(".ls-mark").first).to_have_attribute("aria-pressed", "true")
    open_sidebar(page)
    with page.expect_download() as download_info:
        page.locator("#sc-hub-export").click()
    download_path = tmp_path / "notes.json"
    download_info.value.save_as(download_path)
    data = json.loads(download_path.read_text())
    assert data["learningScienceV5"]["grpo"]["prior"] == ANSWER
    assert data["learningScienceV5"]["grpo"]["pause"].startswith("Dự đoán:")
    assert data["learningStudioV4"]["grpo"]["checked"] == [True, False, False]


def test_review_validation_spacing_and_due_badge(page):
    go_to_lesson(page, "grpo")
    open_details(page, ".sc-review")
    page.locator(".sc-review-input").fill("Ngắn")
    page.locator(".sc-review-submit").click()
    expect(page.locator(".sc-review-status")).to_contain_text("viết thử vài câu")
    page.locator(".sc-review-input").fill(ANSWER)
    page.locator("#sc-review-grade").select_option("2")
    for expected_gap in [1, 3, 7, 14, 30]:
        page.locator(".sc-review-submit").click()
        record = page.evaluate("JSON.parse(localStorage.getItem('mopd_learning_science_v5')).grpo")
        assert record["logs"][-1]["gap"] == expected_gap
        assert page.evaluate("SC_STATE.grpo.due > Date.now()")
    page.locator("#sc-review-grade").select_option("0")
    page.locator(".sc-review-submit").click()
    record = page.evaluate("JSON.parse(localStorage.getItem('mopd_learning_science_v5')).grpo")
    assert record["reps"] == 0
    assert record["logs"][-1]["gap"] == 1
    # Advance the browser's notion of this due date, without altering the host clock.
    page.evaluate("SC_STATE.grpo.due = Date.now() - 1000; scSave(); scUpdateHub()")
    expect(page.locator("#sc-due-badge")).to_have_text("1")
    expect(page.locator("#sc-hub-count")).to_contain_text("1 bài đến hạn")
    page.reload(wait_until="load")
    expect(page.locator("#sc-due-badge")).to_have_text("1")


def test_quiz_progress_survives_reload(page):
    go_to_lesson(page, "grpo")
    questions = page.locator(".quiz .q")
    assert questions.count() > 0
    for i in range(questions.count()):
        questions.nth(i).locator('.opt[data-correct="1"]').click()
    expect(page.locator("#doneT")).to_have_text("Bạn đã nắm bài này")
    page.reload(wait_until="load")
    expect(page.locator("#doneT")).to_have_text("Bạn đã nắm bài này")


def test_storage_survives_browser_restart(playwright_runtime, course_url, viewport, tmp_path, pytestconfig):
    profile = tmp_path / "browser-profile"
    errors = []
    for first_visit in [True, False]:
        context = playwright_runtime.chromium.launch_persistent_context(
            str(profile), headless=True, viewport=viewport,
            is_mobile=viewport["width"] < 640,
        )
        try:
            configure_context(context, course_url, pytestconfig.getoption("--live-assets"))
            page = context.pages[0]
            page.on("pageerror", lambda error: errors.append(str(error)))
            open_course(page, course_url)
            if first_visit:
                go_to_lesson(page, "grpo")
                open_details(page, ".sc-preflight")
                page.locator(".sc-pre-input").fill(ANSWER)
                page.locator(".sc-pre-save").click()
                studio = open_details(page, ".learning-studio")
                studio.locator(".ls-textarea").first.fill(ANSWER)
                expect(studio.locator(".ls-saved-note")).to_contain_text("Đã lưu bản nháp")
                open_details(page, ".sc-review")
                page.locator(".sc-review-input").fill(ANSWER)
                page.locator(".sc-review-submit").click()
            else:
                expect(page.locator(".learning-studio")).to_have_attribute("data-lesson", "grpo")
                open_details(page, ".sc-preflight")
                expect(page.locator(".sc-pre-input")).to_have_value(ANSWER)
                studio = open_details(page, ".learning-studio")
                expect(studio.locator(".ls-textarea").first).to_have_value(ANSWER)
                expect(page.locator("#sc-hub-count")).to_contain_text("1 bài đã đặt lịch")
        finally:
            context.close()
    assert errors == []

"""Shared browser actions using real navigation and browser storage."""

from urllib.parse import urlsplit

from playwright.sync_api import expect


def configure_context(context, course_url, live_assets=False):
    if not live_assets:
        origin = urlsplit(course_url).netloc

        def local_only(route):
            if urlsplit(route.request.url).netloc == origin:
                route.continue_()
            else:
                route.abort()

        context.route("**/*", local_only)


def open_course(page, course_url):
    # UI readiness is independent of font/image downloads. Tests that require
    # KaTeX additionally wait for its explicit readiness flag and rendered math.
    response = page.goto(course_url, wait_until="domcontentloaded")
    assert response is not None and response.ok
    page.wait_for_function(
        "typeof LESSONS !== 'undefined' && "
        "document.querySelectorAll('.nav-item').length === LESSONS.length && "
        "document.getElementById('content').childElementCount > 0"
    )
    # The published page fetches lessons one chapter at a time. These suites test what happens after that;
    # test_split_v5.py tests the fetching itself.
    page.evaluate("loadLessons(LESSONS.map(l => l.id)).then(() => CHUNKS_V5 && loadFile(CHUNKS_V5.search)).then(() => 0)")


def open_sidebar(page):
    hamburger = page.locator(".hamb")
    classes = (page.locator("body").get_attribute("class") or "").split()
    if hamburger.is_visible() and "nav-open" not in classes:
        hamburger.click()


def go_to_lesson(page, lesson_id):
    open_sidebar(page)
    item = page.locator(f'.nav-item[data-id="{lesson_id}"]')
    expect(item).to_have_count(1)
    # The menu is folded: open the part, then the chapter, the way a reader does.
    for fold in item.locator('xpath=ancestor::details').all():
        if fold.get_attribute('open') is None:
            fold.locator(':scope > summary').click()
    item.click()
    expect(page.locator(".learning-studio")).to_have_attribute("data-lesson", lesson_id)
    if page.locator('.hamb').is_visible():
        # Wait for the actual close transition, so screenshots do not capture a moving sidebar.
        page.wait_for_function("document.querySelector('.sidebar').getBoundingClientRect().right <= 0.5")


def open_details(page, selector):
    details = page.locator(selector)
    details.wait_for(state='attached')  # after a reload the page may still be starting
    outer = details.locator('xpath=ancestor::details')
    for fold in outer.all():
        if fold.get_attribute('open') is None:
            fold.locator(':scope > summary').click()
    if details.get_attribute("open") is None:
        details.locator(":scope > summary").click()
    return details

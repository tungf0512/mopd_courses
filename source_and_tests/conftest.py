"""Portable Chromium fixtures with a local HTTP origin and isolated profiles."""

from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
from threading import Thread
from urllib.parse import quote

import pytest
from playwright.sync_api import sync_playwright

from browser_helpers import configure_context, open_course
from course_paths import REPO_ROOT, V5_SINGLE


def pytest_addoption(parser):
    parser.addoption("--course-html", default=str(V5_SINGLE), help="v5 HTML to test")
    parser.addoption(
        "--artifacts-dir", default=str(REPO_ROOT / "test-results/v5"),
        help="Screenshots and traces",
    )
    parser.addoption(
        "--live-assets", action="store_true",
        help="Allow real CDN assets; otherwise only local requests are allowed",
    )
    parser.addoption(
        "--no-traces", action="store_true",
        help="Faster: a failed test leaves a screenshot but no Playwright trace",
    )


def pytest_configure(config):
    config.addinivalue_line("markers", "sure: keep the 'how sure are you?' step that tests otherwise switch off")


# Most tests answer with one click; the step that asks how sure the reader is gets its own tests.
QUICK_ANSWERS = "if (localStorage.getItem('mopd_sure_v5') === null) localStorage.setItem('mopd_sure_v5', '0')"


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    report = (yield).get_result()
    setattr(item, "rep_" + report.when, report)


@pytest.fixture(scope="session")
def course_html(pytestconfig):
    path = Path(pytestconfig.getoption("--course-html")).resolve()
    if not path.is_file():
        raise pytest.UsageError(f"Course HTML does not exist: {path}")
    return path


@pytest.fixture(scope="session")
def artifacts_dir(pytestconfig):
    path = Path(pytestconfig.getoption("--artifacts-dir")).resolve()
    path.mkdir(parents=True, exist_ok=True)
    return path


@pytest.fixture(scope="session")
def course_url(course_html):
    class QuietHandler(SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass

    handler = partial(QuietHandler, directory=str(course_html.parent))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}/{quote(course_html.name)}"
        finally:
            server.shutdown()
            thread.join(timeout=5)


@pytest.fixture(scope="session")
def playwright_runtime():
    with sync_playwright() as runtime:
        yield runtime


@pytest.fixture(scope="session")
def browser(playwright_runtime):
    browser = playwright_runtime.chromium.launch(headless=True)
    yield browser
    browser.close()


@pytest.fixture
def viewport(request):
    width, height = getattr(request, "param", (1366, 900))
    return {"width": width, "height": height}


@pytest.fixture
def page_errors():
    return []


@pytest.fixture
def page(browser, viewport, course_url, pytestconfig, request, artifacts_dir, page_errors):
    context = browser.new_context(
        viewport=viewport, is_mobile=viewport["width"] < 640, accept_downloads=True,
    )
    configure_context(context, course_url, pytestconfig.getoption("--live-assets"))
    if not request.node.get_closest_marker("sure"):
        context.add_init_script(QUICK_ANSWERS)
    tracing = not pytestconfig.getoption("--no-traces")
    if tracing:
        context.tracing.start(screenshots=True, snapshots=True, sources=True)
    page = context.new_page()
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    try:
        open_course(page, course_url)
        yield page
    finally:
        failed = getattr(getattr(request.node, "rep_call", None), "failed", True) or bool(page_errors)
        name = re.sub(r"[^a-zA-Z0-9_.-]", "_", request.node.nodeid)
        try:
            if failed and not page.is_closed():
                page.screenshot(path=str(artifacts_dir / f"{name}.png"), full_page=True)
            if failed and tracing:
                context.tracing.stop(path=str(artifacts_dir / f"{name}.zip"))
            elif tracing:
                context.tracing.stop()
        finally:
            context.close()
    assert not page_errors, "JavaScript errors: " + "\n".join(page_errors)

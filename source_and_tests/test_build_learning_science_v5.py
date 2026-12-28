"""Build reproducibility, safe output paths and JavaScript syntax."""

from html.parser import HTMLParser
import json
import shutil
import subprocess
import sys

import pytest

from course_paths import REPO_ROOT, V4_HTML, V5_SINGLE

SCRIPTS = REPO_ROOT / "source_and_tests"


@pytest.fixture(scope="session")
def rebuilt_html(tmp_path_factory):
    directory = tmp_path_factory.mktemp("v5-rebuild")
    output = directory / "nested/v5.html"
    subprocess.run(
        [sys.executable, str(SCRIPTS / "build_learning_science_v5.py"), "--output", str(output)],
        cwd=directory, check=True, capture_output=True, text=True, timeout=240,
    )
    return output


def test_build_matches_published_v5(rebuilt_html):
    assert rebuilt_html.read_bytes() == V5_SINGLE.read_bytes()


def test_patch_is_idempotent(rebuilt_html, tmp_path):
    target = tmp_path / "v5.html"
    target.write_bytes(rebuilt_html.read_bytes())
    for _ in range(2):
        subprocess.run(
            [sys.executable, str(SCRIPTS / "patch_learning_science_v5.py"), "--input", str(target)],
            cwd=tmp_path, check=True, capture_output=True, text=True, timeout=240,
        )
    assert target.read_bytes() == V5_SINGLE.read_bytes()


def test_build_rejects_overwriting_source(tmp_path):
    source = tmp_path / "v4.html"
    source.write_bytes(V4_HTML.read_bytes())
    result = subprocess.run(
        [sys.executable, str(SCRIPTS / "build_learning_science_v5.py"),
         "--source", str(source), "--output", str(source)],
        cwd=tmp_path, capture_output=True, text=True, timeout=240,
    )
    assert result.returncode != 0
    assert "must differ" in result.stderr
    assert source.read_bytes() == V4_HTML.read_bytes()


@pytest.mark.parametrize("target", ["published", "rebuilt"])
def test_inline_javascript_syntax(target, rebuilt_html, course_html):
    class Scripts(HTMLParser):
        def __init__(self):
            super().__init__()
            self.inline = False
            self.scripts = []

        def handle_starttag(self, tag, attrs):
            if tag == "script":
                self.inline = "src" not in dict(attrs)

        def handle_data(self, data):
            if self.inline:
                self.scripts.append(data)

        def handle_endtag(self, tag):
            if tag == "script":
                self.inline = False

    node = shutil.which("node")
    assert node, "Node.js is required to validate inline JavaScript"
    parser = Scripts()
    parser.feed((course_html if target == "published" else rebuilt_html).read_text(encoding="utf-8"))
    assert parser.scripts
    checker = "const vm=require('node:vm'); const fs=require('node:fs'); "
    checker += "for(const source of JSON.parse(fs.readFileSync(0,'utf8'))) new vm.Script(source);"
    result = subprocess.run(
        [node, "-e", checker], input=json.dumps(parser.scripts),
        capture_output=True, text=True, timeout=30,
    )
    assert result.returncode == 0, result.stderr

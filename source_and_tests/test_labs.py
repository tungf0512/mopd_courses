"""Run the standalone educational labs with the selected Python environment."""

import subprocess
import sys

import pytest

from course_paths import REPO_ROOT

LABS = sorted((REPO_ROOT / "labs").rglob("*.py"))


@pytest.mark.parametrize("lab", LABS, ids=lambda path: str(path.relative_to(REPO_ROOT)))
def test_standalone_lab(lab, tmp_path):
    result = subprocess.run(
        [sys.executable, str(lab)], cwd=tmp_path,
        capture_output=True, text=True, timeout=60,
    )
    assert result.returncode == 0, result.stdout + result.stderr
    assert result.stdout.strip(), f"Lab produced no output: {lab}"

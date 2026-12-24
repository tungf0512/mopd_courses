"""Repository paths shared by the build and test entry points."""

from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
V4_HTML = REPO_ROOT / "versions/v4/mopd-course-research-edition-v4-learning-studio.html"
V5_HTML = REPO_ROOT / "latest/mopd-course-research-edition-v5-learning-science.html"  # published: lessons in latest/v5/
V5_SINGLE = REPO_ROOT / "latest/mopd-course-v5-mot-tep.html"  # the whole course in one file

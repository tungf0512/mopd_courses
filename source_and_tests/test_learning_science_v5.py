"""Render every content page and compare the curriculum to its audit CSV."""

import csv

import pytest

from course_paths import REPO_ROOT


@pytest.mark.parametrize("viewport", [(1366, 900), (390, 844)], indirect=True)
def test_all_lessons_render(page, viewport):
    csv_path = REPO_ROOT / "curriculum_data/MOPD_Learning_Science_v5_Coverage.csv"
    with csv_path.open(encoding="utf-8-sig", newline="") as stream:
        expected_ids = [row["Lesson ID"] for row in csv.DictReader(stream)]
    result = page.evaluate("""() => {
      const lessons = LESSONS.filter(l => !l.hero && !l.glossary);
      const failures = [];
      for (const lesson of lessons) {
        try {
          goTo(LESSONS.indexOf(lesson));
          const content = document.getElementById('content');
          for (const selector of ['.sc-preflight', '.sc-scaffold',
            '.sc-pause[data-sc-pause]', '.sc-review', '.learning-studio']) {
            if (content.querySelectorAll(selector).length !== 1)
              failures.push(lesson.id + ': missing/duplicate ' + selector);
          }
          if (content.querySelector('.learning-studio')?.dataset.lesson !== lesson.id)
            failures.push(lesson.id + ': wrong lesson rendered');
          if (content.textContent.includes('Không dựng được minh hoạ.'))
            failures.push(lesson.id + ': visualization failed');
          if (document.documentElement.scrollWidth > innerWidth)
            failures.push(lesson.id + ': horizontal overflow');
        } catch (error) { failures.push(lesson.id + ': ' + error.message); }
      }
      return {ids: lessons.map(l => l.id),
        navigationCount: document.querySelectorAll('.nav-item').length, failures};
    }""")
    assert result["failures"] == []
    # Compare stable IDs without coupling the audit CSV to editorial menu order.
    assert set(result["ids"]) == set(expected_ids)
    assert len(result["ids"]) == len(set(result["ids"])) == len(expected_ids) == 152
    assert result["navigationCount"] == 154

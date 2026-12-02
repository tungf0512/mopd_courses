"""Course-wide depth checks and execution of the examples learners can copy.

These checks detect regressions; they do not certify the truth of research claims.
GPU training scripts receive syntax checks, not an implied hardware benchmark.
"""

import ast
import concurrent.futures
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile

import pytest

from content_quality import MIN_TEACHING_WORDS, is_teaching_lesson, teaching_words
from course_paths import REPO_ROOT


def test_every_teaching_lesson_has_substantive_explanation_and_sources(page):
    lessons = page.evaluate('LESSONS')
    problems = []
    for lesson in lessons:
        if not is_teaching_lesson(lesson):
            continue
        count = teaching_words(lesson)
        if count < MIN_TEACHING_WORDS:
            problems.append(f"{lesson['id']}: {count} instructional words")
        references = [item for block in lesson['blocks'] if block['t'] == 'reflist'
                      for item in block.get('items', []) if item.get('u', '').startswith('https://')]
        if not references:
            problems.append(f"{lesson['id']}: missing a direct source URL")
        for block in lesson['blocks']:
            if block['t'] == 'quiz':
                for question in block['qs']:
                    if not 0 <= question['a'] < len(question['opts']) or not question.get('exp'):
                        problems.append(f"{lesson['id']}: invalid quiz answer/explanation")
    assert not problems, '\n'.join(problems)


def test_review_ledger_covers_every_content_page(page):
    actual = set(page.evaluate('LESSONS.filter(l=>!l.hero&&!l.glossary).map(l=>l.id)'))
    ledger = json.loads((REPO_ROOT / 'curriculum_data/content_review/review_ledger.json').read_text())
    assert {row['id'] for row in ledger} == actual
    assert len(ledger) == len(actual) == 152


def test_all_lesson_formulas_render_with_real_katex(page, pytestconfig, artifacts_dir):
    if not pytestconfig.getoption('--live-assets'):
        pytest.skip('Real KaTeX requires --live-assets')
    page.wait_for_function('window.__katexReady === true', timeout=30000)
    result = page.evaluate('''() => {
      const failures=[];let rendered=0;
      for (const lesson of LESSONS.filter(l=>!l.hero&&!l.glossary)) {
        goTo(LESSONS.indexOf(lesson));
        rendered+=document.querySelectorAll('#content .katex').length;
        for (const el of document.querySelectorAll('#content .katex-error'))
          failures.push({id:lesson.id,formula:el.textContent,error:el.title});
      }
      return {rendered,failures};
    }''')
    (artifacts_dir / 'formula-render-results.json').write_text(
        json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
    assert result['rendered'] > 500
    assert not result['failures'], json.dumps(result['failures'], ensure_ascii=False, indent=2)


def test_embedded_python_and_gpu_script_syntax(page):
    failures = []
    for lesson in page.evaluate('LESSONS'):
        for index, block in enumerate(lesson.get('blocks', [])):
            source = block.get('solution') if block['t'] == 'code' else block.get('code') if block['t'] == 'gpulab' else None
            if not source:
                continue
            try:
                ast.parse(source)
            except SyntaxError as error:
                failures.append(f"{lesson['id']}[{index}]: {error}")
    assert not failures, '\n'.join(failures)


def test_all_standalone_python_examples_execute(page, artifacts_dir):
    cases = [(lesson['id'], index, block['solution'])
             for lesson in page.evaluate('LESSONS')
             for index, block in enumerate(lesson.get('blocks', [])) if block['t'] == 'code']
    assert len(cases) >= 141

    def execute(case):
        lesson_id, index, code = case
        record = {'lesson_id': lesson_id, 'block_index': index,
                  'sha256': hashlib.sha256(code.encode()).hexdigest()}
        # Prevent numerical libraries from oversubscribing the machine during parallel checks.
        env = dict(os.environ, OMP_NUM_THREADS='1', OPENBLAS_NUM_THREADS='1', MKL_NUM_THREADS='1')
        with tempfile.TemporaryDirectory(prefix='mopd-example-') as directory:
            script = Path(directory) / 'example.py'
            script.write_text(code, encoding='utf-8')
            try:
                result = subprocess.run([sys.executable, str(script)], cwd=directory,
                                        capture_output=True, text=True, env=env, timeout=45)
                record.update(passed=result.returncode == 0, returncode=result.returncode,
                              stdout=result.stdout[-2500:], stderr=result.stderr[-2500:])
            except subprocess.TimeoutExpired:
                record.update(passed=False, stderr='Exceeded 45 seconds')
        return record

    with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
        results = list(pool.map(execute, cases))
    (artifacts_dir / 'content-code-results.json').write_text(
        json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
    failures = [f"{r['lesson_id']}[{r['block_index']}]: {r.get('stderr')}" for r in results if not r['passed']]
    assert not failures, '\n'.join(failures)

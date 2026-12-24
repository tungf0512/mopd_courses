"""Code on the page, deep sections, contents list, feedback for wrong answers and the project."""

import json
import re
import subprocess
import sys
import zipfile

import pytest

import project_tool
from course_paths import V5_HTML
from project_v5 import PACKAGE, PAGES, PROJECT, package
from run_harness_v5 import run_answer
from ux_tool import more_lessons
from run_v5 import DATA, exercise

BUSY = "() => !document.querySelector('.run .ed-run').disabled"


def go(page, where):
    page.evaluate("w => { location.hash = w; }", where)
    page.wait_for_function("w => decodeURIComponent(location.hash).startsWith(w.split('/').slice(0, 2).join('/')) && document.querySelector('#content h2')", arg=where)


@pytest.fixture
def python(page):
    """The page's own editor and harness, with the Python of this machine instead of Pyodide."""
    page.expose_function('hostPython', lambda code, checks: run_answer(code, checks))
    page.evaluate("window.runPython = async (code, checks) => ({result: await hostPython(code, checks)})")
    return page


# ---------- the harness ----------

def test_errors_are_explained_with_their_line():
    assert run_answer('x = 1\nprint(y)')['error'] == {'line': 2, 'say': 'Chưa có tên nào là y. Bạn gõ nhầm, hay quên tạo nó ở trên?'}
    assert run_answer('def f(:\n  pass')['error']['line'] == 1
    assert 'chưa điền' in run_answer('... + 1')['error']['say']
    assert 'chia cho 0' in run_answer('1 / 0')['error']['say']


def test_checks_stop_at_the_first_failure():
    checks = 'def check_a():\n    "Một"\n    assert v == 1\ndef check_b():\n    "Hai"\n    assert v == 2, "Phải là 2"\ndef check_c():\n    "Ba"\n    assert False\n'
    assert [(c['name'], c['ok'], c['say']) for c in run_answer('v = 1', checks)['checks']] == [('Một', True, ''), ('Hai', False, 'Phải là 2'), ('Ba', None, '')]


def test_long_output_is_cut():
    assert len(run_answer('for i in range(99999): print(i)')['out']) < 13000


# ---------- the exercise on the page ----------

def test_wrong_answer_then_right_answer(python):
    page, item = python, exercise('g1-sampling')
    go(page, '#/g1-sampling')
    box = page.locator('.run')
    assert box.locator('.run-sol summary').inner_text() == 'Cho tôi xem lời giải luôn'
    expected, code = item['wrong'][0]
    box.locator('.ed-t').fill(code)
    box.locator('.ed-run').click()
    page.wait_for_selector('.run .ed-checks [data-ok=false]')
    assert expected in box.locator('.ed-checks').inner_text().replace('\xa0', ' ')
    assert box.locator('.run-sol summary').inner_text() == 'Xem lời giải'
    assert not box.locator('.run-ok').is_visible()
    box.locator('.ed-t').fill(item['solution'])
    page.keyboard.press('Control+Enter')
    page.wait_for_selector('.run .run-ok:not([hidden])')
    assert box.locator('.run-note').is_visible()
    page.reload(wait_until='domcontentloaded')
    page.wait_for_selector('.run .run-ok:not([hidden])')
    assert box.locator('.ed-t').input_value() == item['solution']


def test_editor_keys(python):
    page = python
    go(page, '#/grpo')
    area = page.locator('.run .ed-t')
    area.fill('def f(x):')
    page.keyboard.press('Enter')
    page.keyboard.type('return x')
    page.keyboard.press('Enter')
    page.keyboard.press('Tab')
    assert area.input_value() == 'def f(x):\n    return x\n        '
    page.keyboard.press('Escape')
    page.keyboard.press('Tab')
    assert page.evaluate("document.activeElement.className") == 'ed-run'
    page.once('dialog', lambda d: d.accept())
    page.click('.run .ed-reset')
    assert area.input_value() == exercise('grpo')['starter']


def test_without_a_connection_the_editor_says_so(page, pytestconfig):
    if pytestconfig.getoption('--live-assets'):
        pytest.skip('needs the network to be blocked')
    go(page, '#/grpo')
    page.click('.run .ed-run')
    page.wait_for_selector('.run .ed-bad')
    assert 'Chưa tải được Python' in page.inner_text('.run .ed-bad')
    assert page.evaluate(BUSY)


def test_old_examples_run_too(python):
    page = python
    go(page, '#/grpo')
    count = page.locator('.ed-open').count()
    assert count
    page.evaluate("document.querySelectorAll('.deep-in').forEach(d => setDeep(d.dataset.in, true))")
    page.locator('.ce-toggle').first.click()
    page.locator('.ed-open').first.click()
    page.wait_for_selector('.run-free .ed-out')


def test_real_python_can_be_stopped(page, pytestconfig):
    if not pytestconfig.getoption('--live-assets'):
        pytest.skip('needs the network')
    go(page, '#/grpo')
    page.fill('.run .ed-t', 'while True: pass')
    page.click('.run .ed-run')
    page.wait_for_function("document.querySelector('.run .ed-say').textContent === 'Đang chạy…'", timeout=60000)
    page.click('.run .ed-stop')
    page.wait_for_function(BUSY)
    page.fill('.run .ed-t', exercise('grpo')['solution'])
    page.click('.run .ed-run')
    page.wait_for_selector('.run .run-ok:not([hidden])', timeout=60000)


# ---------- deep sections and contents ----------

def test_deep_sections_fold_and_links_open_them(page):
    go(page, '#/kl')
    folded = page.evaluate("Object.keys(STUDY_V5.deep.kl)")
    assert folded and page.locator('.deep-in[hidden]').count() == len(folded)
    assert 'Phần lõi' in page.inner_text('.lpanel summary') and 'đào sâu' in page.inner_text('.lpanel summary') and 'code' in page.inner_text('.lpanel summary')
    page.evaluate("s => { location.hash = '#/kl/' + s; }", folded[0])
    page.wait_for_function("s => !document.querySelector(`.deep-in[data-in='${s}']`).hidden", arg=folded[0])
    page.click(f'[data-deep="{folded[0]}"]')
    assert page.locator('.deep-in[hidden]').count() == len(folded)


def test_the_choice_to_keep_deep_sections_open_is_remembered(page):
    go(page, '#/kl')
    page.click('.lpanel summary')
    page.check('[data-deep-all]')
    go(page, '#/opd')
    page.wait_for_function("LESSONS[current].id === 'opd'")
    assert page.locator('.deep-in').count() and not page.locator('.deep-in[hidden]').count()


def test_summary_is_never_folded(page):
    lost = page.evaluate("""() => LESSONS.filter(l => STUDY_V5.deep[l.id]).filter(l => { goTo(LESSONS.indexOf(l)); if (LESSONS[current] !== l || viewV5) renderLesson();
      const box = document.createElement('div'); box.innerHTML = sectionsHTML(l); const all = l.blocks.filter(b => b.t === 'summary').length, plain = blockHTML(l.blocks.find(b => b.t === 'summary') || {}).slice(0, 40);
      box.querySelectorAll('.deep-in').forEach(d => d.remove()); return all && !box.innerHTML.includes(plain); }).map(l => l.id)""")
    assert lost == []


@pytest.mark.parametrize('viewport', [(1440, 900)], indirect=True)
def test_contents_follow_the_reader(page):
    go(page, '#/g1-info')
    page.wait_for_selector('#toc [data-toc]')
    assert page.locator('#toc').is_visible() and not page.locator('#tocBtn').is_visible()
    page.locator('#toc [data-toc]').nth(3).click()
    page.wait_for_function("[...document.querySelectorAll('#toc [data-toc]')].findIndex(b => b.hasAttribute('aria-current')) === 3")


@pytest.mark.parametrize('viewport', [(390, 844)], indirect=True)
def test_contents_open_from_a_button_on_a_phone(page):
    go(page, '#/g1-info')
    assert not page.locator('#toc').is_visible()
    page.click('#tocBtn')
    assert page.locator('#toc').is_visible()
    page.keyboard.press('Escape')
    assert not page.locator('#toc').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')


# ---------- feedback for a wrong answer ----------

def test_wrong_option_names_its_own_slip(page):
    go(page, '#/grpo')
    q = page.locator('#content .q').first
    wrong = q.locator('.opt[data-correct="0"]').first
    pick = int(wrong.get_attribute('data-oi'))
    wrong.click()
    assert q.locator('.why:not([hidden])').count() == 1
    assert int(q.locator('.why:not([hidden])').get_attribute('data-why')) == pick
    q2 = page.locator('#content .q').nth(1)
    q2.locator('.opt[data-correct="1"]').click()
    assert q2.locator('.why:not([hidden])').count() == 0


def test_every_question_on_a_path_has_feedback(page):
    missing = page.evaluate("""more => { const has = (q, at) => q.why && q.opts.every((_, i) => i === q.a ? !q.why[i] : q.why[i]) ? [] : [at], ids = new Set([...STUDY_V5.goals.flatMap(g => g.path), ...more]);
      return [...[...ids].flatMap(id => quizItems(id).flatMap(q => has(q, id))), ...STUDY_V5.stops.flatMap(s => s.items.filter(x => x.q).flatMap(q => has(q, s.id))),
        ...STUDY_V5.placement.flatMap(g => g.qs.flatMap(q => has(q, g.id))), ...Object.entries(STUDY_V5.drills).flatMap(([id, d]) => d.qs.flatMap(q => has(q, id))),
        ...STUDY_V5.choose.flatMap(s => s.items.flatMap(q => has(q, s.id)))]; }""", more_lessons())
    assert missing == []


# ---------- the project ----------

def run_project(*args):
    return subprocess.run([sys.executable, *args], cwd=PROJECT, capture_output=True, text=True, timeout=120)


def test_student_files_are_the_solution_with_blanks():
    for file in sorted((PROJECT / 'solution').glob('step*.py')):
        assert (PROJECT / 'student' / file.name).read_text(encoding='utf-8') == project_tool.starter(file.read_text(encoding='utf-8')), 'Run project_tool.py'
    assert (V5_HTML.parent / PACKAGE).read_bytes() == package(), 'Run project_tool.py'


def test_checks_pass_the_solution_and_stop_the_blanks():
    good, blank = run_project('check.py', '--solution'), run_project('check.py')
    assert good.returncode == 0 and good.stdout.count('đã qua') == 6, good.stdout + good.stderr
    assert blank.returncode == 1 and blank.stdout.count('chưa trả về gì') == 6, blank.stdout + blank.stderr


@pytest.mark.parametrize('number, old, new, said', [
    (1, '- logits.max(dim=-1, keepdim=True).values', '', 'tràn số'),
    (1, '/ mask.sum()', '/ mask.numel()', 'chia cho tổng số vị trí'),
    (2, ".masked_fill(future, float('-inf'))", '', 'nhìn trộm tương lai'),
    (2, ' / math.sqrt(k.shape[-1])', '', 'căn bậc hai'),
    (3, 'PROMPT - 1] = 0', 'PROMPT] = 0', 'Chữ số đầu tiên'),
    (4, 'torch.where(std > 0, centered / std.clamp(min=1e-6), 0.0)', 'centered / std', 'nan'),
    (4, 'return -(gain * mask)', 'return (gain * mask)', 'ngược dấu'),
    (5, "'+' in q", "'-' in q", 'đổi chỗ'),
    (5, 'teacher_logits.detach()', 'teacher_logits', 'detach'),
    (6, '1.96 * ', '', '1,96'),
])
def test_common_mistakes_are_named(tmp_path, number, old, new, said):
    for name in ('common.py', 'steps.py', 'check.py'):
        (tmp_path / name).write_bytes((PROJECT / name).read_bytes())
    for folder in ('student', 'solution'):
        (tmp_path / folder).mkdir()
        for file in (PROJECT / 'solution').glob('*.py'):
            (tmp_path / folder / file.name).write_bytes(file.read_bytes())
    file = next((tmp_path / 'student').glob(f'step{number}*'))
    source = file.read_text(encoding='utf-8')
    assert old in source
    file.write_text(source.replace(old, new), encoding='utf-8')
    result = subprocess.run([sys.executable, 'check.py', str(number)], cwd=tmp_path, capture_output=True, text=True, timeout=60)
    assert result.returncode == 1 and said in result.stdout, result.stdout + result.stderr


def test_the_package_gives_the_numbers_of_the_guide(tmp_path):
    with zipfile.ZipFile(V5_HTML.parent / PACKAGE) as archive:
        archive.extractall(tmp_path)
    result = subprocess.run([sys.executable, 'run.py', '6', '--solution'], cwd=tmp_path / 'project', capture_output=True, text=True, timeout=120)
    assert result.returncode == 0, result.stderr
    number = lambda text: float(re.match(r'[\d,]+', text.strip())[0].replace(',', '.'))
    rows = {line.split('|')[1].strip(): [number(c) for c in line.split('|')[2:6]] for line in result.stdout.splitlines() if re.match(r'\| (sau|teacher|student)', line)}
    guide = [[number(c) for c in line.split('|')[2:6]] for line in (PAGES / '0.md').read_text(encoding='utf-8').splitlines() if re.match(r'\| (Sau|Teacher)', line)]
    for told, measured in zip(guide, (rows['sau chặng 2'], rows['sau SFT'], rows['teacher cộng'], rows['teacher trừ'], rows['student']), strict=True):
        assert all(abs(a - b) < 1 for a, b in zip(told, measured)), (told, measured)


def test_project_pages(page):
    go(page, '#/du-an')
    assert page.locator('.pj-steps button').count() == 6
    page.locator('.pj-steps button').nth(2).click()
    page.wait_for_function("location.hash === '#/du-an/3'")
    page.check('[data-pj]')
    page.go_back()
    page.wait_for_function("location.hash === '#/du-an'")
    assert page.locator('.pj-steps i').count() == 1
    page.evaluate("goTo(LESSONS.findIndex(l => l.id === 'grpo'))")
    assert 'Dự án, chặng 4' in page.inner_text('.jend')


def test_exercises_sit_in_their_section(page):
    wrong = page.evaluate("""sections => Object.keys(sections).filter(id => { const b = LESSONS.find(l => l.id === id).blocks, i = b.findIndex(x => x.t === 'run'); return i < 0 || b.slice(0, i).filter(x => x.t === 'h3').pop().idx !== sections[id]; })""", {file.stem: exercise(file.stem)['sec'] for file in DATA.glob('*.py')})
    assert wrong == [] and len(list(DATA.glob('*.py'))) == 64 + len(more_lessons())

"""New lessons, animated scenes and parameter sweeps added by enrichment_v5."""

import subprocess
import sys

import pytest

from course_paths import REPO_ROOT
from journey_v5 import scenes
from enrichment_v5 import curriculum_data, scene_names


def test_authoring_contract():
    data = curriculum_data()
    assert len(data['lessons']) == 106
    assert len(data['expansions']) == 48  # 47 deepened lessons and the roadmap note
    used = {block['scene'] for blocks in data['animations'].values() for block in blocks} | {use['scene'] for uses in scenes().values() for use in uses}
    assert used == scene_names()
    for item in data['lessons']:
        quiz = item['lesson']['blocks'][-1]['qs']
        assert len(quiz) == 6
        assert all(len(set(q['opts'])) == 4 and 0 <= q['a'] < 4 and q['exp'] for q in quiz)


def test_worked_numbers_in_expansions():
    result = subprocess.run([sys.executable, str(REPO_ROOT / 'labs/enrichment_v5/expansion_checks.py')],
                            capture_output=True, text=True, timeout=60)
    assert result.returncode == 0, result.stderr


def test_every_scene_frame_is_finite_and_inside_the_canvas(page):
    """Draw all scenes, for every option, at each step and between steps."""
    result = page.evaluate("""() => {
      const failures = new Set(); let frames = 0;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', `0 0 ${ANIM_V5.W} ${ANIM_V5.H}`); svg.style.cssText = 'width:400px;height:260px;position:absolute';
      document.body.append(svg);
      for (const [name, spec] of Object.entries(ANIM_V5.scenes)) {
        const choices = spec.ctl.reduce((all, c) => all.flatMap(v => c[2].map(o => ({...v, [c[0]]: o[0]}))), [{}]);
        for (const v of choices) {
          const film = spec.make({...v}), where = name + JSON.stringify(v);
          if (film.caps.length < 2 || film.caps.some(c => /NaN|undefined|Infinity/.test(c))) failures.add(where + ': caption');
          const answer = typeof spec.a === 'function' ? spec.a(v) : spec.a;
          if (!spec.q || !answer || /NaN|undefined/.test(answer)) failures.add(where + ': question');
          for (let k = 0; k < film.caps.length; k++) for (const u of [0, .5, 1]) {
            const html = animV5Frame(film, k, u); frames++;
            if (/NaN|undefined|Infinity/.test(html)) failures.add(where + ': value');
            if (u !== 1) continue;
            svg.innerHTML = html;
            for (const t of svg.querySelectorAll('text')) { const b = t.getBBox();
              if (b.x < -1 || b.y < -1 || b.x + b.width > ANIM_V5.W + 1 || b.y + b.height > ANIM_V5.H + 1)
                failures.add(where + ': clipped “' + t.textContent + '”'); }
          }
        }
      }
      svg.remove(); return {frames, failures: [...failures]};
    }""")
    assert result['frames'] > 4000
    assert result['failures'] == []


@pytest.mark.parametrize('viewport', [(1366, 900), (390, 844)], indirect=True)
def test_every_lesson_has_a_working_animation(page, viewport):
    failures = page.evaluate("""() => {
      const failures = [];
      for (const lesson of LESSONS.filter(l => !l.hero && !l.glossary)) {
        goTo(LESSONS.indexOf(lesson));
        const hosts = [...document.querySelectorAll('#content .anim')], expected = lesson.blocks.filter(b => b.t === 'anim').length, plays = lesson.blocks.filter(b => b.t === 'play').length;
        if (!expected || hosts.length !== expected) failures.push(lesson.id + ': scene count');
        if (document.querySelectorAll('.anim-jump button').length !== expected + plays) failures.push(lesson.id + ': jump links');
        for (const host of hosts) {
          const range = host.querySelector('.ap-range'), cap = host.querySelector('.anim-cap'), first = cap.textContent;
          range.value = range.max; range.dispatchEvent(new Event('input', {bubbles: true}));
          if (cap.textContent === first) failures.push(lesson.id + ': scrub');
          // A scene in space also keeps its flat picture, one press away. test_space_v5.py looks at the picture in space.
          const deep = host.querySelector('[data-a=deep]'), space = host.querySelector('.sp-host:not([hidden]) canvas'); if (deep) { if (!space) failures.push(lesson.id + ': no canvas in space'); deep.click(); }
          if (!host.querySelector('.anim-stage svg, svg.anim-stage')?.children.length) failures.push(lesson.id + ': empty canvas'); if (deep) deep.click();
          for (const s of host.querySelectorAll('[data-k]')) { s.checked = true; s.dispatchEvent(new Event('change', {bubbles: true})); }
          if (host.scrollWidth > host.clientWidth + 1) failures.push(lesson.id + ': overflow');
        }
        const ids = [...document.querySelectorAll('#content [id]')].map(e => e.id);
        const twice = ids.filter((id, i) => /^(anim|clab)-/.test(id) && ids.indexOf(id) !== i);
        if (twice.length) failures.push(lesson.id + ': duplicate ' + twice[0]);
      }
      return failures;
    }""")
    assert failures == []


def test_playback_reaches_the_end_and_can_be_paused(page):
    page.evaluate("goTo(LESSONS.findIndex(l => l.id === 'kl'))")
    host = page.locator('.anim').first
    host.locator('[data-a=speed]').click()
    host.locator('.anim-play').click()
    page.wait_for_function("Number(document.querySelector('.anim .ap-range').value) === 1")
    host.locator('.anim-play').click()
    page.wait_for_timeout(900)
    assert host.locator('.ap-range').input_value() == '1'
    host.locator('.anim-play').click()
    page.wait_for_function("document.querySelector('.anim-play').textContent.includes('Xem lại')", timeout=20000)
    assert host.locator('.ap-range').input_value() == host.locator('.ap-range').get_attribute('max')


def test_parameter_sweep_covers_every_numeric_laboratory(page):
    page.emulate_media(reduced_motion='reduce')
    result = page.evaluate("""() => {
      const seen = new Set(), failures = [], silent = [];
      for (const lesson of LESSONS.filter(l => !l.hero && !l.glossary)) {
        if (!lesson.blocks.some(b => b.t === 'conceptlab' && !seen.has(b.model))) continue;
        goTo(LESSONS.indexOf(lesson));
        for (const host of document.querySelectorAll('.clab')) {
          const model = host.dataset.model, numeric = COURSE_LABS_V5.models[model].controls.some(c => c.type === 'range');
          if (seen.has(model)) continue; seen.add(model);
          const box = host.querySelector('.clab-sweep');
          if (numeric !== Boolean(box)) { failures.push(model + ': missing'); continue; }
          if (!box) continue;
          for (const option of box.querySelector('select').options) {
            box.querySelector('select').value = option.value; box.querySelector('select').dispatchEvent(new Event('change'));
            box.querySelector('[data-s=run]').click();
            const note = box.querySelector('.clab-sweep-note').textContent;
            if (/NaN|undefined|Infinity/.test(box.innerHTML) || !note) failures.push(model + '/' + option.value + ': ' + note);
            if (note.startsWith('Mục tiêu')) silent.push(model + '/' + option.value);
          }
        }
      }
      return {count: seen.size, all: Object.keys(COURSE_LABS_V5.models).length, failures, silent};
    }""")
    assert result['failures'] == []
    assert result['count'] == result['all']
    assert result['silent'] == []

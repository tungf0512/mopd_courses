"""Check and photograph playgrounds, scene plays and lesson bridges without the full course build.

    python source_and_tests/journey_tool.py check [name ...]        # logic only, a few seconds
    python source_and_tests/journey_tool.py shot <name> [name ...]  # PNGs in build/shots, after each solved goal
    python source_and_tests/journey_tool.py text [file ...]         # bridges (.json), playground and scene uses (.txt)

Names are playgrounds (PLAY.x) or scenes with a play entry (ANIM_PLAY.x). `--phone` uses a 390 px viewport.
"""

import argparse
import json
from pathlib import Path
import re
import sys

from course_paths import REPO_ROOT, V5_SINGLE
from journey_v5 import DATA_DIR, _files, names as known_names, order

OUT = REPO_ROOT / 'build/shots'

CHECK = r"""only => {
  const failures = [], K = ANIM_V5.kit, W = STAGE_V5.W, H = STAGE_V5.H, NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.cssText = `width:${W}px;height:${H}px;position:absolute;left:0;top:0;font-family:var(--f-body)`; document.body.append(svg);
  const bad = /NaN|undefined|Infinity|\[object/, wants = n => !only.length || only.includes(n);
  const brokenMath = s => { let err = ''; if (window.katex) String(s).replace(/\$([^$]+)\$/g, (_, m) => { try { katex.renderToString(m, {throwOnError: true}); } catch (e) { err = m; } }); return (String(s).split('$').length % 2 === 0) ? 'unbalanced $' : err; };
  for (const [name, p] of Object.entries(PLAY)) {
    if (!wants(name)) continue;
    const fail = t => failures.push(`PLAY.${name}: ${t}`);
    try {
      const look = (e, where) => {
        const html = p.world ? '' : e.draw(), said = p.say(e.st);
        if (bad.test(html)) fail(where + ': bad value in drawing'); if (!said || bad.test(said)) fail(where + ': bad sentence: ' + said);
        const m = brokenMath(said); if (m) fail(where + ': KaTeX ' + m);
        if (p.world) { let taps = 0; const r = SPACE_V5.probe(typeof p.view === 'function' ? p.view(e.st) : p.view, w => { p.world(e.st, w); w.out.forEach(o => { if (o.tap) { taps++; if (!p.press) fail('tap without press'); } if (o.tip) { const q = brokenMath(o.tip); if (q) fail(where + ': KaTeX ' + q); } }); }); r.bad.forEach(b => fail(where + ': ' + b)); r.grips.forEach(id => { if (!p.drag || !p.drag[id]) fail('grip without drag: ' + id); }); if (!r.grips.length && !(p.btn || []).length && !taps && !p.dial) fail('nothing to touch'); return; }
        svg.innerHTML = html;
        for (const t of svg.querySelectorAll('text')) { const b = t.getBBox(), g = t.closest('.ph'), o = g ? e.at[g.dataset.h] : [0, 0]; if (b.x + o[0] < -1 || b.y + o[1] < -1 || b.x + b.width + o[0] > W + 1 || b.y + b.height + o[1] > H + 1) fail(where + ': clipped “' + t.textContent + '”'); }
        for (const [id, q] of Object.entries(e.at)) { if (q[0] < 4 || q[0] > W - 4 || q[1] < 4 || q[1] > H - 4) fail(`${where}: handle ${id} outside the stage`); if (!p.drag || !p.drag[id]) fail('handle without drag: ' + id); }
        const spots = [...svg.querySelectorAll('.pz')]; if (spots.length && !p.press) fail('zone without press'); if (!Object.keys(e.at).length && !(p.btn || []).length && !spots.length) fail('nothing to touch');
        const box = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && !t.closest('.ph')).map(t => [t.textContent, t.getBBox()]);
        for (let i = 0; i < box.length; i++) for (let j = 0; j < i; j++) { const a = box[i][1], b = box[j][1], w = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x), h = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y); if (w > 3 && h > 5) fail(`${where}: text overlap “${box[j][0]}” / “${box[i][0]}”`); }
      };
      for (const k of ['t', 'hook', 'make', p.world ? 'world' : 'draw', 'say', 'goals', 'demo']) if (!p[k]) fail('missing ' + k);
      if (p.goals.length < 2) fail('needs at least two goals'); if (p.demo.length !== p.goals.length) fail('one demo per goal');
      const e = STAGE_V5.engine(p); look(e, 'start');
      if (p.goals[0].ok(e.st)) fail('goal 1 is already met at the start');
      p.goals.forEach((g, i) => { for (const s of [g.ask, g.say]) { const m = brokenMath(s); if (m) fail('goal text KaTeX ' + m); }
        p.demo[i](e); look(e, 'goal ' + (i + 1)); if (!g.ok(e.st)) fail(`demo does not reach goal ${i + 1}`); });
      const r = K.rng(7), f = STAGE_V5.engine(p);
      for (let i = 0; i < 160; i++) { const out = f.draw(); svg.innerHTML = p.world ? '' : out; if (p.dial && i % 3 === 0) { const ks = Object.keys(p.dial), k = ks[Math.floor(r() * ks.length)]; f.dial(k, p.dial[k].min + r() * (p.dial[k].max - p.dial[k].min)); } const ids = Object.keys(f.at), n = (p.btn || []).length, spots = p.world ? out.filter(o => o.tap).map(o => String(o.tap)) : [...svg.querySelectorAll('.pz')].map(z => z.dataset.z), c = Math.floor(r() * (ids.length + n + spots.length));
        if (c < ids.length) p.world ? f.drag(ids[c], [0, 1, 2].map(() => r() * 8 - 4)) : f.drag(ids[c], r() * W, r() * H); else if (c < ids.length + n) { const b = p.btn[c - ids.length]; if (!b[3] || b[3](f.st)) f.btn(b[0]); } else if (spots.length) f.press(spots[c - ids.length - n]);
        if (p.tick) f.tick(.3); if (i % 4 === 0) look(f, 'random step ' + i); const l = (p.btn || []).map(b => typeof b[1] === 'function' ? b[1](f.st) : b[1]); if (l.some(x => !x || bad.test(x))) fail('button label'); }
    } catch (err) { fail(err.stack.split('\n').slice(0, 2).join(' ')); }
  }
  for (const [name, p] of Object.entries(ANIM_PLAY)) {
    if (!wants(name)) continue;
    const fail = t => failures.push(`ANIM_PLAY.${name}: ${t}`), spec = ANIM_V5.scenes[name];
    if (!spec) { fail('no such scene'); continue; }
    try {
      const base = animV5Values(spec), all = spec.ctl.reduce((l, c) => l.flatMap(v => c[2].map(o => ({...v, [c[0]]: o[0]}))), [{}]);
      if (p.pick) { if (p.pick.length < 2 || p.pick.length > 4 || new Set(p.pick).size !== p.pick.length) fail('2–4 different picks'); for (const v of all) { const r = typeof p.right === 'function' ? p.right(v) : p.right; if (!Number.isInteger(r) || !p.pick[r]) fail('right answer for ' + JSON.stringify(v)); } for (const k in p.show || {}) { const c = spec.ctl.find(c => c[0] === k); if (!c || !c[2].some(o => o[0] === p.show[k])) fail('show uses an unknown value ' + k); } p.pick.forEach(s => { const m = brokenMath(s); if (m) fail('KaTeX ' + m); }); }
      for (const [k, s] of Object.entries(p.slide || {})) {
        const c = spec.ctl.find(c => c[0] === k); if (!c) { fail('slider without control ' + k); continue; }
        for (const o of c[2]) { const x = +o[0]; if (!Number.isFinite(x) || x < s[0] || x > s[1] || Math.abs((x - s[0]) / s[2] - Math.round((x - s[0]) / s[2])) > 1e-6) fail(`preset ${o[0]} is not on the slider ${k}`); }
        const n = Math.round((s[1] - s[0]) / s[2]);
        for (let i = 0; i <= n; i += Math.max(1, Math.floor(n / 24))) { const v = {...base, [k]: String(Number((s[0] + i * s[2]).toFixed(6)))}, film = spec.make({...v});
          const said = [...film.caps, typeof spec.a === 'function' ? spec.a(v) : spec.a]; if (said.some(c => bad.test(c))) fail(`caption at ${k}=${v[k]}`); said.forEach(c => { const m = brokenMath(c); if (m) fail(`KaTeX at ${k}=${v[k]}: ${m}`); });
          for (let q = 0; q < film.caps.length; q++) { const h = animV5Frame(film, q, 1); if (bad.test(h)) fail(`drawing at ${k}=${v[k]}`); svg.setAttribute('viewBox', '0 0 400 260'); svg.style.height = '260px'; svg.innerHTML = h; for (const t of svg.querySelectorAll('text')) { const b = t.getBBox(); if (b.x < -1 || b.y < -1 || b.x + b.width > 401 || b.y + b.height > 261) fail(`clipped “${t.textContent}” at ${k}=${v[k]}`); } } }
        svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
      }
      for (const g of p.grab || []) {
        const c = spec.ctl.find(c => c[0] === g.k), s = (p.slide || {})[g.k]; if (!c || !g.label) { fail('grab needs a known control and a label'); continue; }
        const n = s ? Math.round((s[1] - s[0]) / s[2]) : c[2].length - 1, val = i => s ? String(Number((s[0] + i * s[2]).toFixed(6))) : c[2][i][0]; let seen = 0, near = 0;
        for (let i = 0; i <= n; i++) { const v = {...base, [g.k]: val(i)}, film = spec.make({...v}), q = g.at(v, film, film.caps.length - 1); if (!q) continue; seen++; if (!q.every(Number.isFinite) || q[0] < 6 || q[0] > 394 || q[1] < 6 || q[1] > 254) fail(`grab ${g.k}=${v[g.k]} outside the picture`);
          const back = g.to(q[0], q[1], v, film, film.caps.length - 1); near += s ? Math.abs(back - +v[g.k]) <= s[2] * 1.01 : back === v[g.k] || Math.abs(back - +v[g.k]) < 1e-6; }
        if (!seen) fail('grab is never shown'); else if (near < seen * .7) fail(`grab ${g.k}: to(at(v)) gives v back only ${near}/${seen} times`);
      }
      for (const g of p.hunt || []) { const v = {...base, ...g.win.v}, film = spec.make({...v}); if (g.ok(base, 0, spec.make({...base}))) fail('already met: ' + g.ask); if (!g.ok(v, g.win.t, film)) fail('win does not work: ' + g.ask);
        for (const k in g.win.v) { const c = spec.ctl.find(c => c[0] === k), s = (p.slide || {})[k]; if (!c || !(c[2].some(o => o[0] === g.win.v[k]) || s && +g.win.v[k] >= s[0] && +g.win.v[k] <= s[1])) fail('win uses an impossible value ' + k); } if (g.win.t > film.caps.length - 1) fail('win time'); [g.ask, g.say].forEach(s => { const m = brokenMath(s); if (m) fail('KaTeX ' + m); }); }
    } catch (err) { fail(err.stack.split('\n').slice(0, 2).join(' ')); }
  }
  svg.remove(); return [...new Set(failures)];
}"""

PLAIN = [r'\bchúng ta\b.*\bchúng ta\b', r'không chỉ .* mà còn', r'—', r'\b(delve|hành trình|khám phá thế giới|chìa khóa)\b']


def known_plays():
    return known_names('playgrounds_v5', 'PLAY')


def page_html():
    """The built page already holds the scenes and styles; only the new files are injected live."""
    trial = REPO_ROOT / 'build/trial.html'
    return trial if trial.exists() else V5_SINGLE


_SLOT = []


def take_turn(slots=5):
    """Several people run these tools at once. Only a few browsers at a time, or the machine stalls and pages time out."""
    import fcntl
    import tempfile
    import time
    folder = Path(tempfile.gettempdir()) / 'mopd-tool-slots'
    folder.mkdir(exist_ok=True)
    while not _SLOT:
        for number in range(slots):
            handle = open(folder / f'{number}.lock', 'w')
            try:
                fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)
                _SLOT.append(handle)  # kept until this process ends
                break
            except OSError:
                handle.close()
        else:
            time.sleep(.5)


def open_page(play, phone=False):
    take_turn()
    browser = play.chromium.launch(args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
    page = browser.new_page(viewport={'width': 390 if phone else 1100, 'height': 900}, device_scale_factor=2)
    page.set_default_timeout(120000)
    page.goto(page_html().as_uri())
    page.wait_for_function('!!(window.katex && window.renderMathInElement)', timeout=120000)
    # Rebuild the registries from the working files, inside one scope like the course does.
    code = ['for (const k in PLAY) delete PLAY[k]; for (const k in ANIM_PLAY) delete ANIM_PLAY[k]; for (const k in SPACE) delete SPACE[k];']
    from enrichment_v5 import SCENE_DIR  # scenes written after the page was built
    code += ['{ const K = ANIM_V5.kit, SCENE = ANIM_V5.scenes;\n' + path.read_text(encoding='utf-8') + '\n}\n//# sourceURL=' + path.name for path in sorted(SCENE_DIR.glob('*.js'))]
    for folder in ('anim_play_v5', 'playgrounds_v5', 'anim_space_v5'):
        code += ['{ const K = ANIM_V5.kit;\n' + path.read_text(encoding='utf-8') + '\n}\n//# sourceURL=' + path.name for path in _files(folder)]
    page.on('pageerror', lambda error: print('Script error:', error, (error.stack or '').split('\n')[1:2]))
    for part in code:  # one tag per file, so a broken file does not hide the others
        page.add_script_tag(content=part)
    return browser, page


def run(args):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as play:
        browser, page = open_page(play, args.phone)
        failures = page.evaluate(CHECK, args.names)
        known = set(page.evaluate('[...Object.keys(PLAY), ...Object.keys(ANIM_PLAY)]'))
        failures += [f'{name}: not defined' for name in args.names if name not in known]
        if args.command == 'shot':
            OUT.mkdir(parents=True, exist_ok=True)
            for name in args.names:
                kind = page.evaluate('n => n in PLAY ? "play" : "anim"', name)
                page.evaluate("""([name, kind]) => { const c = document.getElementById('content');
                  c.innerHTML = kind === 'play' ? playV5HTML({play: name, id: 'x'}) : animV5HTML({scene: name, id: 'x', lens: ''});
                  kind === 'play' ? bindPlayV5(c) : bindAnimV5(c); scrollTo(0, 0); }""", [name, kind])
                box = page.locator('#content .' + kind)
                page.wait_for_timeout(350)
                tag = name + ('-phone' if args.phone else '')
                box.screenshot(path=str(OUT / f'{tag}-0.png'))
                if kind == 'play':
                    steps = page.evaluate('n => PLAY[n].goals.length', name)
                    for i in range(steps):
                        page.evaluate("""([name, i]) => { const p = PLAY[name], e = STAGE_V5.engine(p); for (let k = 0; k <= i; k++) p.demo[k](e);
                          if (p.world) { const c = document.getElementById('content'), make = p.make; p.make = () => e.st; c.innerHTML = playV5HTML({play: name, id: 'x' + i}); bindPlayV5(c); p.make = make; const h = c.querySelector('.play'); h.querySelector('.play-goal p').innerHTML = '<b>✓ </b>' + STAGE_V5.math(p.goals[i].say); h.querySelectorAll('.play-stars i').forEach((x, k) => x.classList.toggle('on', k <= i)); return; }
                          const h = document.querySelector('.play'); h.querySelector('.play-stage').innerHTML = e.draw(); h.querySelector('.play-say').innerHTML = STAGE_V5.math(p.say(e.st));
                          h.querySelector('.play-goal p').innerHTML = '<b>✓ </b>' + STAGE_V5.math(p.goals[i].say); 
                          for (const b of p.btn || []) { const x = h.querySelector(`[data-b="${b[0]}"]`); x.textContent = typeof b[1] === 'function' ? b[1](e.st) : b[1]; x.disabled = !!(b[3] && !b[3](e.st)); }
                          h.querySelectorAll('.play-stars i').forEach((x, k) => x.classList.toggle('on', k <= i)); }""", [name, i])
                        page.wait_for_timeout(250)
                        box.screenshot(path=str(OUT / f'{tag}-{i + 1}.png'))
                else:
                    page.evaluate("""() => { const r = document.querySelector('.ap-range'), b = document.querySelector('[data-pick]'); if (b) b.click(); r.value = r.max; r.dispatchEvent(new Event('input', {bubbles: true})); }""")
                    page.wait_for_timeout(100)
                    box.screenshot(path=str(OUT / f'{tag}-1.png'))
            print('Saved to', OUT.relative_to(REPO_ROOT))
        browser.close()
    return failures


def text(names):
    base = {l['id']: l for l in json.loads((REPO_ROOT / 'build/voice_base.json').read_text(encoding='utf-8')) if 'blocks' in l}
    base = {key: base[key] for ids, _ in order() for key in ids}
    codes = {str(l['num']) for l in base.values()}
    failures = []
    for path in sorted((DATA_DIR / 'bridges').glob('*.json')):
        if names and path.name not in [Path(n).name for n in names]:
            continue
        data = json.loads(path.read_text(encoding='utf-8'))
        for key, item in data['lessons'].items():
            say = lambda t: failures.append(f'{path.name} · {key}: {t}')
            if key not in base:
                say('unknown lesson'); continue
            if not 1 <= len(item['from']) <= 2 and base[key] is not next(iter(base.values())):
                say('needs one or two "from" lessons')
            for other in [*item['from'], *([item['to']] if item['to'] else [])]:
                if other not in base or other == key:
                    say('bad link ' + str(other))
            menu = list(base)
            if menu[menu.index(key) + 1:][:1] != [x for x in [item['to']] if x]:
                say('"to" should be the next lesson in the menu')
            words = {'role': (4, 14), 'start': (30, 90), 'end': (18, 70)}
            for field, (low, high) in words.items():
                count = len(item[field].split())
                if not low <= count <= high:
                    say(f'{field} has {count} words, want {low}–{high}')
            if item['role'].endswith('.'):
                say('role is a label, drop the full stop')
            for field in [item['role'], item['start'], item['end'], *item['recall'].values()]:
                if field.count('$') % 2:
                    say('unbalanced $')
                for pattern in PLAIN:
                    if re.search(pattern, field, re.I):
                        say(f'wording {pattern}: {field[:70]}')
                for code in re.findall(r'\b[A-Z]{1,3}\d{1,2}\b', field):
                    if code not in codes and not re.match(r'^(H\d|R1|T5|GPT|V\d|K\d|Q\d|A\d)', code):
                        say('unknown lesson code ' + code)
    lessons = {path.stem: re.findall(r'(?m)^## (\S+) \|', path.read_text(encoding='utf-8')) for path in (REPO_ROOT / 'curriculum_data/voice_v5').glob('*.md')}
    known = known_plays()
    for path in sorted((DATA_DIR / 'playgrounds').glob('*.txt')):
        if names and path.name not in [Path(n).name for n in names]:
            continue
        for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            if not line.strip() or line.startswith('#'):
                continue
            parts = [part.strip() for part in line.split(' | ')]
            say = lambda t: failures.append(f'{path.name}:{number}: {t}')
            if len(parts) != 4:
                say('need "lesson | playground | heading | lens"'); continue
            lesson, name, heading, lens = parts
            if name not in known:
                say('unknown playground ' + name)
            if heading not in lessons.get(lesson, []):
                say(f'no heading {heading} in {lesson}')
            if not 12 <= len(lens.split()) <= 55:
                say(f'lens has {len(lens.split())} words, want 12–55')
            for pattern in PLAIN:
                if re.search(pattern, lens, re.I):
                    say(f'wording {pattern}')
    from enrichment_v5 import animation_assignments, scene_names
    scenes, first, seen = scene_names(), animation_assignments(), set()
    for path in sorted((DATA_DIR / 'scenes').glob('*.txt')):
        for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
            if not line.strip() or line.startswith('#'):
                continue
            parts = [part.strip() for part in line.split(' | ')]
            lesson, name = parts[0], parts[1] if len(parts) > 1 else ''
            again = (lesson, name) in seen or any(b['scene'] == name for b in first.get(lesson, []))
            seen.add((lesson, name))
            if names and path.name not in [Path(n).name for n in names]:
                continue
            say = lambda t: failures.append(f'{path.name}:{number}: {t}')
            if len(parts) != 4:
                say('need "lesson | scene | heading | lens"'); continue
            heading, lens = parts[2:]
            if name not in scenes:
                say('unknown scene ' + name)
            if again:
                say(f'{name} is already in {lesson}')
            if heading not in lessons.get(lesson, []):
                say(f'no heading {heading} in {lesson}')
            if not 12 <= len(lens.split()) <= 55:
                say(f'lens has {len(lens.split())} words, want 12–55')
            if lens.count('$') % 2:
                say('unbalanced $')
            for pattern in PLAIN:
                if re.search(pattern, lens, re.I):
                    say(f'wording {pattern}')
    return failures


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('command', choices=['check', 'shot', 'text'])
    parser.add_argument('names', nargs='*')
    parser.add_argument('--phone', action='store_true')
    args = parser.parse_args()
    if args.command == 'text':
        failures = text(args.names)
    else:
        failures = run(args)
    print('\n'.join(failures) if failures else 'OK')
    sys.exit(bool(failures))


if __name__ == '__main__':
    main()

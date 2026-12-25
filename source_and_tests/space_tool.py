"""Check and photograph the scenes in space (anim_space_v5/*.js) without the full course build.

    python source_and_tests/space_tool.py check [scene ...]          # every option, step and grip, a few seconds
    python source_and_tests/space_tool.py sheet out.png scene ...    # first, middle and last step of each scene, one row each
    python source_and_tests/space_tool.py flat [scene ...]           # the flat picture of a scene: every option and step
    python source_and_tests/space_tool.py sheet out.png scene ... --flat   # photographs of the flat picture

`--night` uses the dark theme, `--turn 40` looks from 40 degrees further round, `--set k=v` picks an option.
The page comes from build/trial.html when it exists, otherwise from the published single file.
"""

import argparse
import base64
from pathlib import Path
import sys

from journey_tool import open_page

CHECK = r"""only => {
  const failures = [], K = ANIM_V5.kit, bad = /NaN|undefined|Infinity|\[object/, wants = n => !only.length || only.includes(n);
  const math = s => { let err = ''; if (window.katex) String(s).replace(/\$([^$]+)\$/g, (_, m) => { try { katex.renderToString(m, {throwOnError: true}); } catch (e) { err = m; } }); return String(s).split('$').length % 2 === 0 ? 'unbalanced $' : err; };
  for (const [name, sp] of Object.entries(SPACE)) {
    if (!wants(name)) continue;
    const fail = t => failures.push(`SPACE.${name}: ${t}`), spec = ANIM_V5.scenes[name], play = ANIM_PLAY[name] || {};
    if (!spec) { fail('no such scene'); continue; }
    try {
      const line = (s, where) => { if (!s || bad.test(s)) fail(`${where}: bad sentence: ${s}`); const m = math(s); if (m) fail(`${where}: KaTeX ${m}`); };
      let all = spec.ctl.reduce((l, c) => l.flatMap(v => c[2].map(o => ({...v, [c[0]]: o[0]}))), [{}]); if (all.length > 16) all = all.filter((_, i) => i % Math.ceil(all.length / 16) === 0);
      for (const [k, s] of Object.entries(play.slide || {})) all.push({...all[0], [k]: String(s[0])}, {...all[0], [k]: String(s[1])});
      const taps = new Set(); let touch = !!sp.press, fit = 1; const seen = new Map(), tips = new Set();
      const look = (v, u, where, quick) => {
        const film = spec.make({...v}), f = sp.make ? sp.make({...v}, u) : sp, caps = f.caps && typeof f.caps !== 'function' ? f.caps : film.caps;
        if (caps.length !== film.caps.length) fail(`${where}: ${caps.length} captions, the flat scene has ${film.caps.length}`); caps.forEach(c => line(c, where)); let last;
        for (let k = 0; k < caps.length; k++) for (const q of quick ? [1] : [.5, 1]) {
          const n = {k, u: q, x: Math.max(0, k - 1 + q)}, s = j => j < k ? 1 : j === k ? q : 0, view = typeof sp.view === 'function' ? sp.view({...n, v, u}) : sp.view;
          const r = SPACE_V5.probe(view, w => { f.draw(w, s, {...n, v, u, film}); w.out.forEach(o => { if (o.tip) tips.add(o.tip); if (o.tap) { taps.add(String(o.tap)); if (!sp.press) fail('tap without press'); } }); });
          r.bad.filter(b => q === 1 || !/đè nhau/.test(b)).forEach(b => { const key = b.replace(/ \(.*/, ''), at = `${where} step ${k}${q < 1 ? '.5' : ''}`; const x = seen.get(key) || {n: 0, at, b}; x.n++; seen.set(key, x); }); fit = Math.max(fit, r.fit); if (q === 1 && !quick) for (const d of [-6, 6]) SPACE_V5.probe({...view, yaw: (view.yaw ?? -28) + d}, w => f.draw(w, s, {...n, v, u, film})).bad.forEach(b => { const key = 'sway ' + b.replace(/ \(.*/, ''), x = seen.get(key) || {n: 0, at: `${where} step ${k}, camera ${d} degrees`, b}; x.n++; seen.set(key, x); }); if (!r.n) fail(`${where} step ${k}: empty`);
          if (sp.say) line(sp.say({...n, v, u, film}), where + ' say'); if (r.grips.length) touch = true; r.grips.forEach(g => { if (!sp.grab || !sp.grab[g]) fail('grip without grab: ' + g); }); last = {f, film, n, s};
        }
        return last;
      };
      for (const v of all) look(v, sp.own ? sp.own() : {}, JSON.stringify(v));
      for (const g of Object.keys(sp.grab || {})) for (const p of [[9, 9, 9], [-9, -9, -9], [9, -9, .3], [-9, 9, .3], [.3, .2, .4], [0, 0, 0]]) {
        const v = {...animV5Values(spec)}, u = sp.own ? sp.own() : {}, snap = (key, x) => { const c = spec.ctl.find(q => q[0] === key), s = (play.slide || {})[key]; if (!c) { fail('grip sets an unknown control ' + key); return x; } if (s) return String(Number((s[0] + Math.round((K.clamp(x, s[0], s[1]) - s[0]) / s[2]) * s[2]).toFixed(6))); return c[2].some(o => o[0] === x) ? x : c[2].reduce((a, o) => Math.abs(+o[0] - x) < Math.abs(+a - x) ? o[0] : a, c[2][0][0]); };
        sp.grab[g](p, {u, v, set: (k, x) => { v[k] = snap(k, x); }}); look(v, u, `grip ${g} at ${p}`, true);
      }
      for (const id of [...taps].slice(0, 12)) { const v = {...animV5Values(spec)}, u = sp.own ? sp.own() : {}; sp.press(id, {u, v, set: (k, x) => { if (!spec.ctl.some(c => c[0] === k)) fail('press sets an unknown control ' + k); v[k] = String(x); }}); look(v, u, 'press ' + id, true); }
      for (const x of seen.values()) fail(`${x.b} — first at ${x.at}, ${x.n} times`); if (fit > 1.06) fail(`to show everything, multiply view.span by ${fit.toFixed(2)} or move view.at`);
      tips.forEach(t => line(t, 'tip')); if (!touch && !tips.size) fail('nothing to touch: add a grip or tips');
    } catch (err) { fail(err.stack.split('\n').slice(0, 3).join(' ')); }
  }
  return [...new Set(failures)];
}"""

SHEET = r"""async ([names, turn, set]) => {
  const c = document.getElementById('content'), wide = 520, high = wide * .75, rows = [];
  await SPACE_V5.ready();
  for (const n of names) {
    ANIM_V5.scenes[n].ctl.forEach(q => { if (set[q[0]] !== undefined) q[2].sort((a, b) => (b[0] === set[q[0]]) - (a[0] === set[q[0]])); });
    c.innerHTML = animV5HTML({scene: n, id: 'sheet-' + n, lens: ''}); bindAnimV5(c); scrollTo(0, 0); await new Promise(r => setTimeout(r, 160));
    const range = c.querySelector('.ap-range'), top = +range.max, cv = c.querySelector('.sp-c'), row = [];
    for (let i = 0; i < Math.round(turn / 12); i++) cv.dispatchEvent(new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true}));
    for (const k of [0, Math.max(1, Math.round(top / 2)), top]) { range.value = k; range.dispatchEvent(new Event('input', {bubbles: true})); await new Promise(r => setTimeout(r, 40)); const im = new Image(); im.src = cv.toDataURL(); await im.decode(); row.push([im, `${n} · bước ${k}`]); }
    rows.push(row);
  }
  const out = document.createElement('canvas'), x = out.getContext('2d'), st = getComputedStyle(document.documentElement); out.width = wide * 3; out.height = rows.length * (high + 22);
  x.fillStyle = st.getPropertyValue('--surface-2'); x.fillRect(0, 0, out.width, out.height); x.font = '14px sans-serif'; x.strokeStyle = x.fillStyle = st.getPropertyValue('--text');
  rows.forEach((row, j) => row.forEach(([im, t], i) => { x.drawImage(im, i * wide, j * (high + 22) + 22, wide, high); x.fillText(t, i * wide + 8, j * (high + 22) + 16); x.strokeRect(i * wide, j * (high + 22) + 22, wide, high); }));
  return out.toDataURL('image/png').split(',')[1];
}"""


FLAT = r"""only => {
  const failures = new Set(), bad = /NaN|undefined|Infinity|\[object/, svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'anim-stage'); svg.setAttribute('viewBox', `0 0 ${ANIM_V5.W} ${ANIM_V5.H}`); svg.style.cssText = 'width:400px;height:260px;position:absolute;left:0;top:0'; document.body.append(svg);
  const math = s => { let err = ''; String(s).replace(/\$([^$]+)\$/g, (_, m) => { try { katex.renderToString(m, {throwOnError: true}); } catch (e) { err = m; } }); return String(s).split('$').length % 2 === 0 ? 'unbalanced $' : err; };
  for (const name of only) {
    const spec = ANIM_V5.scenes[name], fail = t => failures.add(`${name}: ${t}`);
    if (!spec) { fail('no such scene'); continue; }
    try {
      for (const k of ['t', 'q', 'a', 'ctl', 'make']) if (spec[k] === undefined) fail('missing ' + k);
      if (math(spec.q)) fail('KaTeX in q: ' + math(spec.q));
      if (!ANIM_PLAY[name] || !ANIM_PLAY[name].pick) fail('no ANIM_PLAY entry with pick: the reader has nothing to guess');
      const all = spec.ctl.reduce((l, c) => l.flatMap(v => c[2].map(o => ({...v, [c[0]]: o[0]}))), [{}]);
      for (const v of all) {
        const film = spec.make({...v}), where = JSON.stringify(v), a = typeof spec.a === 'function' ? spec.a(v) : spec.a;
        if (film.caps.length < 3 || film.caps.length > 10) fail(`${where}: ${film.caps.length} steps, want 3–10`);
        for (const c of [...film.caps, a]) { if (!c || bad.test(c)) fail(`${where}: bad sentence: ${c}`); const m = math(c); if (m) fail(`${where}: KaTeX ${m}`); }
        for (let k = 0; k < film.caps.length; k++) for (const u of [0, .5, 1]) {
          const html = animV5Frame(film, k, u); if (bad.test(html)) fail(`${where} step ${k}: bad value in the drawing`); if (u !== 1) continue;
          svg.innerHTML = html; const box = [...svg.querySelectorAll('text')].filter(t => t.textContent.trim() && +getComputedStyle(t).opacity * +(t.getAttribute('opacity') ?? 1) > .3).map(t => [t.textContent, t.getBBox()]);
          for (const [t, b] of box) { if (/\$/.test(t)) fail(`${where}: "$" in picture text “${t}”`); if (b.x < -1 || b.y < -1 || b.x + b.width > ANIM_V5.W + 1 || b.y + b.height > ANIM_V5.H + 1) fail(`${where} step ${k}: clipped “${t}”`); }
          for (let i = 0; i < box.length; i++) for (let j = 0; j < i; j++) { const p = box[i][1], q = box[j][1], w = Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x), h = Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y); if (w > 3 && h > 5) fail(`${where} step ${k}: text overlap “${box[j][0]}” / “${box[i][0]}”`); }
        }
      }
    } catch (err) { fail(err.stack.split('\n').slice(0, 3).join(' ')); }
  }
  svg.remove(); return [...failures];
}"""

FLAT_SHEET = r"""([names, set]) => {
  const host = document.createElement('div'); host.id = 'flat-sheet'; host.style.cssText = 'position:absolute;left:0;top:0;z-index:99999;width:1236px;display:grid;grid-template-columns:repeat(3,412px);background:var(--surface-2);color:var(--text);font:13px sans-serif';
  for (const n of names) {
    const spec = ANIM_V5.scenes[n], v = {...animV5Values(spec), ...set}, film = spec.make({...v}), top = film.caps.length - 1;
    for (const k of [0, Math.max(1, Math.round(top / 2)), top]) host.insertAdjacentHTML('beforeend', `<div style="padding:4px 6px 8px"><div>${n} · bước ${k}</div><div class="anim" style="margin:0;padding:0;border:0;background:none"><svg class="anim-stage" viewBox="0 0 ${ANIM_V5.W} ${ANIM_V5.H}" style="width:400px;height:260px;display:block;margin:0">${animV5Frame(film, k, 1)}</svg></div></div>`);
  }
  document.body.append(host); scrollTo(0, 0);
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('command', choices=['check', 'sheet', 'flat'])
    parser.add_argument('names', nargs='*')
    parser.add_argument('--night', action='store_true')
    parser.add_argument('--turn', type=int, default=0)
    parser.add_argument('--set', action='append', default=[])
    parser.add_argument('--flat', action='store_true')
    args = parser.parse_intermixed_args()
    from playwright.sync_api import sync_playwright
    with sync_playwright() as play:
        browser, page = open_page(play)
        page.evaluate('t => { document.documentElement.dataset.theme = t; }', 'night' if args.night else 'day')
        names = args.names[1:] if args.command == 'sheet' else args.names
        known = page.evaluate('Object.keys(ANIM_V5.scenes)' if args.flat or args.command == 'flat' else 'Object.keys(SPACE)')
        failures = [f'{name}: not defined' + ('' if args.flat or args.command == 'flat' else ' in anim_space_v5') for name in names if name not in known]
        if args.command == 'flat':
            failures = page.evaluate(FLAT, names or known)
        elif args.flat:
            page.evaluate(FLAT_SHEET, [[n for n in names if n in known], dict(s.split('=', 1) for s in args.set)])
            page.locator('#flat-sheet').screenshot(path=args.names[0])
        elif args.command == 'check':
            failures += page.evaluate(CHECK, names)
        else:
            data = page.evaluate(SHEET, [[n for n in names if n in known], args.turn, dict(s.split('=', 1) for s in args.set)])
            Path(args.names[0]).write_bytes(base64.b64decode(data))
        browser.close()
    print('\n'.join(failures) if failures else 'OK')
    sys.exit(bool(failures))


if __name__ == '__main__':
    main()

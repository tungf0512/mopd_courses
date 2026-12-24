/* Stages the learner can touch: guess first, scrub, compare, drag, reach a goal. */
const ANIM_PLAY = {}, PLAY = {};
const STAGE_V5 = (() => {
  const K = ANIM_V5.kit, W = 400, H = 280, e = ANIM_V5.esc;
  const calm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Text with $…$ becomes HTML at once, so captions can change on every frame without flicker.
  const memo = new Map();
  const tex = m => {
    if (memo.has(m)) return memo.get(m);
    let h; try { h = katex.renderToString(m, {throwOnError: false}); } catch (_) { return e('$' + m + '$'); }
    if (memo.size > 3000) memo.clear();
    memo.set(m, h); return h;
  };
  const math = s => String(s).split(/(\$[^$]+\$)/).map(p => p.length > 2 && p[0] === '$' && p.at(-1) === '$'
    ? (window.katex ? tex(p.slice(1, -1)) : e(p)) : e(p)).join('');
  const point = (svg, ev) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal;
    return [(ev.clientX - r.left) / r.width * v.width, (ev.clientY - r.top) / r.height * v.height]; };
  const live = node => { let t = 0, last = ''; return s => { clearTimeout(t); t = setTimeout(() => { if (s !== last) { last = s; node.textContent = ANIM_V5.plain(s); } }, 600); }; };

  /* ---------- Hoạt cảnh có thời gian ---------- */
  function pane(spec, play, id, mark) {
    const v = animV5Values(spec), slide = play.slide || {};
    const html = `<div class="ap-pane"${mark ? ` data-pane="${mark}"` : ''}>${spec.ctl.length ? `<div class="ap-ctl">${spec.ctl.map(c => {
      const s = slide[c[0]], name = `${id}-${mark || 'a'}-${c[0]}`;
      return `<fieldset data-ctl="${e(c[0])}"><legend>${math(c[1])}${s ? ` <output>${e(K.N(+c[2][0][0], 3))}</output>` : ''}</legend>${s ? `<input type="range" class="ap-slide" data-slide="${e(c[0])}" min="${s[0]}" max="${s[1]}" step="${s[2]}" value="${e(c[2][0][0])}" aria-label="${e(ANIM_V5.plain(c[1]))}">` : ''}
        <div class="ap-chips">${c[2].map((o, i) => `<label><input type="radio" name="${e(name)}" data-k="${e(c[0])}" value="${e(o[0])}"${i ? '' : ' checked'}><span>${math(o[1])}</span></label>`).join('')}</div></fieldset>`; }).join('')}</div>` : ''}
      <svg class="anim-stage" viewBox="0 0 ${ANIM_V5.W} ${ANIM_V5.H}" role="img" aria-label="${e(ANIM_V5.plain(spec.t))}"></svg><p class="anim-cap"></p></div>`;
    return {v, html, film: null};
  }
  function anim(host) {
    const spec = ANIM_V5.scenes[host.dataset.scene], play = ANIM_PLAY[host.dataset.scene] || {}, id = host.dataset.anim, m = host.querySelector('.anim-mount');
    const panes = [pane(spec, play, id, '')];
    m.innerHTML = `<div class="ap-guess"></div><div class="ap-panes">${panes[0].html}</div>
      <div class="ap-bar"><button type="button" class="anim-play" data-a="play">▶ Chạy</button>
      <div class="ap-track"><div class="ap-dots" aria-hidden="true"></div><input type="range" class="ap-range" min="0" step="0.01" value="0" aria-label="Tua tới bước"></div><span class="anim-count"></span></div>
      <div class="ap-more"><span class="ap-tip">Kéo ngang trên hình để tua, chạm để chạy hoặc dừng.</span>${spec.ctl.length ? '<button type="button" data-a="duo" aria-pressed="false">So hai phương án</button>' : ''}<button type="button" data-a="speed" data-speed="1">Tốc độ: vừa</button></div>
      <div class="ap-hunt" hidden></div><p class="ap-live" aria-live="polite"></p>`;
    const $ = s => m.querySelector(s), range = $('.ap-range'), btn = $('[data-a=play]'), count = $('.anim-count'), guess = $('.ap-guess'), hunt = $('.ap-hunt'), tell = live($('.ap-live')), box = $('.ap-panes');
    let t = 0, raf = 0, wait = 0, playing = false, speed = 1, chosen = -1, revealed = false, goal = 0, won = false, acted = false;
    const last = () => Math.max(...panes.map(p => p.film.caps.length)) - 1;
    const words = () => panes[0].film.caps[Math.min(panes[0].film.caps.length - 1, Math.max(0, Math.ceil(t - .04)))];
    function paint() {
      panes.forEach((p, i) => {
        const el = box.children[i], x = Math.min(t, p.film.caps.length - 1), k = Math.max(0, Math.ceil(x - 1e-6)), u = k ? x - (k - 1) : 1, c = p.film.caps[Math.max(0, Math.ceil(x - .04))];
        el.querySelector('.anim-stage').innerHTML = animV5Frame(p.film, k, Math.min(1, Math.max(0, u)));
        if (p.cap !== c) { p.cap = c; el.querySelector('.anim-cap').innerHTML = math(c); }
      });
      const n = last(), at = Math.max(0, Math.ceil(t - .04));
      range.value = t; range.style.setProperty('--at', (n ? t / n * 100 : 0) + '%'); range.setAttribute('aria-valuetext', `Bước ${at + 1}: ${ANIM_V5.plain(words())}`);
      count.textContent = `${at + 1}/${n + 1}`; if (!playing) tell(words());
      $('.ap-dots').querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i <= t + 1e-6));
      check();
    }
    const label = () => { btn.textContent = playing ? '❚❚ Dừng' : t >= last() ? '↻ Xem lại' : '▶ Chạy'; };
    const stop = () => { cancelAnimationFrame(raf); clearTimeout(wait); playing = false; label(); };
    function run() {
      cancelAnimationFrame(raf); clearTimeout(wait); playing = true;
      if (t >= last()) t = 0; label();
      const leg = () => {
        if (!host.isConnected || !playing) return;
        const from = t, to = Math.min(last(), Math.floor(t + 1e-6) + 1), d = 950 * (to - from) / speed, t0 = performance.now();
        const settle = () => { t = to; if (t >= last()) { stop(); paint(); reveal(); return; } paint(); wait = setTimeout(leg, Math.min(3600, 700 + 22 * ANIM_V5.plain(words()).length) / speed); };
        if (calm()) { settle(); return; }
        const tick = now => { if (!host.isConnected || !playing) return; const x = Math.min(1, Math.max(0, (now - t0) / d)); t = from + (to - from) * x * x * (3 - 2 * x); if (x < 1) { paint(); raf = requestAnimationFrame(tick); } else settle(); };
        raf = requestAnimationFrame(tick);
      };
      wait = setTimeout(leg, t ? 0 : 500); paint();
    }
    function build() {
      const ready = panes.every(p => p.film), before = ready ? last() : 0, ratio = before ? t / before : 0;
      panes.forEach(p => { p.film = spec.make({...p.v}); p.cap = null; });
      range.max = last(); if (before && before !== last()) t = Math.round(ratio * last()); t = Math.min(t, last());
      $('.ap-dots').innerHTML = K.seq(last() + 1, i => `<i style="left:${last() ? i / last() * 100 : 0}%"></i>`).join('');
      box.classList.toggle('duo', panes.length > 1);
    }
    /* Prediction first: the picture is the answer key. */
    const answer = () => typeof spec.a === 'function' ? spec.a(panes[0].v) : spec.a;
    const right = () => typeof play.right === 'function' ? play.right(panes[0].v) : play.right;
    function ask() {
      if (!play.pick) { guess.innerHTML = `<details class="anim-guess"><summary>Đoán trước: ${math(spec.q)}</summary><p class="anim-answer">${math(answer())}</p></details>`; return; }
      const r = right();
      guess.innerHTML = `<p class="ap-q"><b>Đoán trước đã.</b> ${math(spec.q)}</p><div class="ap-picks" role="group" aria-label="Các dự đoán">${play.pick.map((o, i) => `<button type="button" data-pick="${i}"${chosen >= 0 ? ' disabled' : ''} class="${chosen === i ? 'mine ' : ''}${revealed && i === r ? 'yes' : revealed && chosen === i ? 'no' : ''}">${math(o)}</button>`).join('')}</div><p class="ap-verdict anim-answer" role="status">${revealed ? `<b>${chosen === r ? 'Đúng như bạn đoán.' : 'Hình cho kết quả khác.'}</b> ${math(answer())}` : chosen >= 0 ? 'Đã ghi. Xem hình chạy tới cuối để kiểm tra.' : ''}</p>`;
    }
    function reveal() { if (chosen >= 0 && !revealed) { revealed = true; ask(); } }
    guess.addEventListener('click', ev => { const b = ev.target.closest('[data-pick]'); if (!b) return; chosen = +b.dataset.pick; if (play.show) { Object.assign(panes[0].v, play.show); for (const k in play.show) sync(box.children[0], k, play.show[k]); build(); } ask(); stop(); t = 0; run(); });
    /* Small missions on the same picture. */
    function check() {
      const g = (play.hunt || [])[goal]; if (!g || won || playing || !acted || panes.length > 1) return;
      if (g.ok(panes[0].v, t, panes[0].film)) { won = true; showHunt(); }
    }
    function showHunt() {
      const all = play.hunt || [], g = all[goal]; hunt.hidden = !all.length; if (!all.length) return;
      hunt.classList.toggle('won', won);
      hunt.innerHTML = g ? `<p><b>${won ? '✓ Được rồi.' : `Thử thách ${goal + 1}/${all.length}.`}</b> ${math(won ? g.say : g.ask)}</p>${won && goal < all.length - 1 ? '<button type="button" data-a="hunt">Thử thách tiếp</button>' : ''}` : '';
    }
    hunt.addEventListener('click', ev => { if (ev.target.closest('[data-a=hunt]')) { goal++; won = acted = false; showHunt(); } });
    function changed(p, key, value, el) {
      p.v[key] = value; acted = true; stop(); build();
      const set = el.closest('fieldset'), out = set.querySelector('output'), s = set.querySelector('.ap-slide');
      if (s) { s.value = value; out.textContent = K.N(+value, 3); }
      set.querySelectorAll('[data-k]').forEach(r => { r.checked = Number(r.value) === Number(value) || r.value === value; });
      if (p === panes[0] && typeof play.right === 'function') { chosen = -1; revealed = false; }
      if (p === panes[0]) ask();
      if (t === 0 && spec.ctl.length) t = Math.min(1, last());
      paint(); label();
    }
    box.addEventListener('input', ev => {
      const p = panes[[...box.children].findIndex(c => c.contains(ev.target))]; if (!p) return;
      if (ev.target.matches('[data-slide]')) changed(p, ev.target.dataset.slide, ev.target.value, ev.target);
    });
    box.addEventListener('change', ev => { const p = panes[[...box.children].findIndex(c => c.contains(ev.target))]; if (p && ev.target.matches('[data-k]')) changed(p, ev.target.dataset.k, ev.target.value, ev.target); });
    /* Drag across the picture to move time, tap to play. */
    box.addEventListener('pointerdown', ev => {
      const svg = ev.target.closest('.anim-stage'); if (!svg || ev.button > 0) return;
      const x0 = ev.clientX, t0 = t, wide = svg.getBoundingClientRect().width; let moved = false;
      const move = q => { const dx = q.clientX - x0; if (!moved && Math.abs(dx) < 6) return; if (!moved) { moved = acted = true; stop(); svg.setPointerCapture(ev.pointerId); svg.classList.add('held'); } t = K.clamp(t0 + dx / wide * last() * 1.15, 0, last()); paint(); };
      const off = q => { svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', off); svg.removeEventListener('pointercancel', off); svg.classList.remove('held');
        if (q.type === 'pointerup') { if (moved) { if (t > last() - .08) { t = last(); reveal(); } paint(); label(); } else if (playing) { acted = true; stop(); paint(); } else run(); } };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', off); svg.addEventListener('pointercancel', off);
    });
    btn.addEventListener('click', () => { if (playing) { acted = true; stop(); paint(); } else run(); });
    range.addEventListener('input', () => { acted = true; stop(); t = Number(range.value); paint(); label(); if (t >= last()) reveal(); });
    range.addEventListener('keydown', ev => { const d = {ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1}[ev.key]; if (!d) return; ev.preventDefault(); acted = true; stop(); t = K.clamp(d > 0 ? Math.floor(t + 1e-6) + 1 : Math.ceil(t - 1e-6) - 1, 0, last()); paint(); label(); if (t >= last()) reveal(); });
    $('.ap-more').addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'speed') { speed = speed === 1 ? 2 : speed === 2 ? .5 : 1; b.dataset.speed = speed; b.textContent = 'Tốc độ: ' + ({1: 'vừa', 2: 'nhanh', .5: 'chậm'})[speed]; return; }
      stop();
      if (panes.length > 1) { panes.pop(); box.lastElementChild.remove(); b.textContent = 'So hai phương án'; }
      else { const p = pane(spec, play, id, 'b'); panes.push(p); box.insertAdjacentHTML('beforeend', p.html); const c = spec.ctl.find(q => q[2].length > 1); if (c) { const now = panes[0].v[c[0]], other = c[2].find(o => o[0] !== now) || c[2][1]; panes[1].v = {...panes[0].v}; spec.ctl.forEach(q => sync(box.children[1], q[0], q === c ? other[0] : panes[0].v[q[0]])); p.v[c[0]] = other[0]; } b.textContent = 'Xem một phương án'; }
      b.setAttribute('aria-pressed', panes.length > 1); build(); paint(); label();
    });
    function sync(el, key, value) { const set = el.querySelector(`[data-ctl="${key}"]`); set.querySelectorAll('[data-k]').forEach(r => { r.checked = r.value === value; }); const s = set.querySelector('.ap-slide'); if (s) { s.value = value; set.querySelector('output').textContent = K.N(+value, 3); } }
    build(); ask(); showHunt(); paint(); label();
  }

  /* ---------- Sân chơi: kéo thả, có nhiệm vụ ---------- */
  const lerp = (a, b, u) => typeof a === 'number' && typeof b === 'number' ? K.mix(a, b, u) : Array.isArray(a) && Array.isArray(b) && a.length === b.length ? a.map((x, i) => lerp(x, b[i], u)) : b;
  function engine(spec) {
    const st = spec.make(), at = {};
    const api = {st, at,
      draw(view) { for (const k in at) delete at[k]; return spec.draw(view || st, handle, zone); },
      drag(id, x, y) { if (!spec.drag || !spec.drag[id]) throw new Error('Missing drag: ' + id); spec.drag[id](st, K.clamp(x, 0, W), K.clamp(y, 0, H)); },
      btn(id) { const b = (spec.btn || []).find(q => q[0] === id); if (!b) throw new Error('Missing button: ' + id); b[2](st); },
      press(id) { if (!spec.press) throw new Error('Missing press'); spec.press(st, id); },
      tick(sec) { for (let i = 0; i < Math.round(sec * 60) && st.run; i++) spec.tick(st, 1 / 60); }};
    const handle = (id, x, y, o = {}) => { at[id] = [x, y];
      return `<g class="ph" data-h="${e(id)}" tabindex="0" role="slider" aria-label="${e(o.label || 'Điểm kéo')}" aria-valuenow="${Math.round(o.now ?? x)}" aria-valuetext="${e(o.val ?? Math.round(x))}" transform="translate(${K.q(x)} ${K.q(y)})"><circle r="${o.hit || 24}" fill="transparent"/><circle class="ph-ring" r="${(o.r || 10) + 5}" fill="none" stroke="${K.cl(o.c || 'o')}"/><circle class="ph-dot" r="${o.r || 10}" fill="${K.cl(o.c || 'o')}"/>${o.t ? `<text y="5" text-anchor="middle" font-size="12" font-weight="700" fill="var(--sky-deep)">${e(o.t)}</text>` : ''}</g>`; };
    const zone = (id, x, y, w, ht, label, o = {}) => `<rect class="pz" data-z="${e(id)}" x="${K.q(x)}" y="${K.q(y)}" width="${K.q(w)}" height="${K.q(ht)}" rx="${o.r ?? 8}" tabindex="0" role="button" aria-label="${e(label)}"${o.on === undefined ? '' : ` aria-pressed="${!!o.on}"`}/>`;
    return api;
  }
  function play(host) {
    const spec = PLAY[host.dataset.play], m = host.querySelector('.play-mount'); let eng, goal = 0, won = false, raf = 0, clock = 0, tween = 0, held = null, seen = true, touched = false;
    m.innerHTML = `<div class="play-goal" role="status"></div><svg class="play-stage fresh" viewBox="0 0 ${W} ${H}" role="group" aria-label="${e(ANIM_V5.plain(spec.t))}"></svg>
      <p class="play-say"></p><div class="play-bar">${(spec.btn || []).map(b => `<button type="button" data-b="${e(b[0])}">${e(typeof b[1] === 'function' ? '' : b[1])}</button>`).join('')}<button type="button" data-b="~reset" class="play-reset">↺ Làm lại</button></div><p class="ap-live" aria-live="polite"></p>`;
    const svg = m.querySelector('svg'), say = m.querySelector('.play-say'), goals = m.querySelector('.play-goal'), tell = live(m.querySelector('.ap-live')); let words = '';
    function paint(view) {
      const focus = document.activeElement, keep = focus && svg.contains(focus) ? focus.dataset.h ? `[data-h="${focus.dataset.h}"]` : `[data-z="${focus.dataset.z}"]` : null;
      svg.innerHTML = eng.draw(view);
      if (keep) { const g = svg.querySelector(keep); if (g) g.focus({preventScroll: true}); }
      if (held) { const g = svg.querySelector(`[data-h="${held}"]`); if (g) g.classList.add('held'); }
      const s = spec.say(eng.st); if (s !== words) { words = s; say.innerHTML = math(s); tell(s); }
      for (const b of spec.btn || []) { const el = m.querySelector(`[data-b="${b[0]}"]`), txt = typeof b[1] === 'function' ? b[1](eng.st) : b[1]; if (el.textContent !== txt) el.textContent = txt; el.disabled = !!(b[3] && !b[3](eng.st)); }
    }
    function check() { const g = spec.goals[goal]; if (g && !won && touched && g.ok(eng.st)) { won = true; svg.classList.remove('win'); void svg.getBoundingClientRect(); svg.classList.add('win'); showGoal(); } }
    function showGoal() {
      const all = spec.goals, g = all[goal], end = won && goal === all.length - 1; goals.classList.toggle('won', won);
      goals.innerHTML = `<span class="play-stars" aria-hidden="true">${all.map((_, i) => `<i class="${i < goal || i === goal && won ? 'on' : ''}"></i>`).join('')}</span><p><b>${won ? '✓ ' : `Nhiệm vụ ${goal + 1}/${all.length}. `}</b>${math(won ? g.say : g.ask)}${end ? ' Bạn đã xong hết. Cứ nghịch tiếp nhé.' : ''}</p>${won && !end ? '<button type="button" data-b="~next">Nhiệm vụ tiếp</button>' : ''}`;
    }
    const loop = now => { raf = 0; if (!host.isConnected || !eng.st.run || !seen) { clock = 0; return; } const dt = clock ? Math.min(.05, (now - clock) / 1000) : 1 / 60; clock = now; spec.tick(eng.st, dt); paint(); check(); raf = requestAnimationFrame(loop); };
    const wake = () => { if (spec.tick && eng.st.run && !raf) { clock = 0; raf = requestAnimationFrame(loop); } };
    function act(fn) {
      const keys = spec.tween || [], old = Object.fromEntries(keys.map(k => [k, structuredClone(eng.st[k])]));
      cancelAnimationFrame(tween); touched = true; svg.classList.remove('fresh'); fn(); wake();
      if (!keys.length || calm() || eng.st.run) { paint(); check(); return; }
      const t0 = performance.now(), step = now => { if (!host.isConnected) return; const x = Math.min(1, Math.max(0, (now - t0) / 420)), u = 1 - (1 - x) ** 3; paint(x < 1 ? {...eng.st, ...Object.fromEntries(keys.map(k => [k, lerp(old[k], eng.st[k], u)]))} : null); if (x < 1) tween = requestAnimationFrame(step); else check(); };
      tween = requestAnimationFrame(step);
    }
    const reset = () => { cancelAnimationFrame(tween); cancelAnimationFrame(raf); raf = 0; eng = engine(spec); paint(); };
    m.addEventListener('click', ev => { const b = ev.target.closest('[data-b]'); if (!b) return; const id = b.dataset.b;
      if (id === '~reset') { touched = false; reset(); } else if (id === '~next') { goal++; won = false; showGoal(); check(); } else act(() => eng.btn(id)); });
    svg.addEventListener('pointerdown', ev => {
      if (ev.button > 0) return; const g = ev.target.closest('.ph');
      if (!g) return;
      ev.preventDefault(); held = g.dataset.h; g.focus({preventScroll: true}); svg.setPointerCapture(ev.pointerId); svg.classList.remove('fresh'); cancelAnimationFrame(tween); touched = true;
      const p0 = point(svg, ev), a0 = eng.at[held], off = [a0[0] - p0[0], a0[1] - p0[1]]; let next = null, queued = 0;
      const flush = () => { queued = 0; if (next && held) { eng.drag(held, next[0] + off[0], next[1] + off[1]); next = null; paint(); wake(); } };
      const move = q => { next = point(svg, q); if (!queued) queued = requestAnimationFrame(flush); };
      const up = q => { if (q.type === 'pointerup') { next = point(svg, q); if (Math.hypot(next[0] - p0[0], next[1] - p0[1]) < 1.5) next = null; flush(); } held = null; svg.removeEventListener('pointermove', move); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); paint(); check(); };
      svg.addEventListener('pointermove', move); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    });
    svg.addEventListener('click', ev => { const z = ev.target.closest('.pz'); if (z) act(() => eng.press(z.dataset.z)); });
    svg.addEventListener('keydown', ev => { const z = ev.target.closest('.pz'); if (z && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); act(() => eng.press(z.dataset.z)); return; } const g = ev.target.closest('.ph'), d = {ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[ev.key]; if (!g || !d) return; ev.preventDefault(); const p = eng.at[g.dataset.h], n = ev.shiftKey ? 25 : (spec.step || 6); touched = true; svg.classList.remove('fresh'); eng.drag(g.dataset.h, p[0] + d[0] * n, p[1] + d[1] * n); paint(); wake(); check(); });
    if (window.IntersectionObserver) new IntersectionObserver(q => { seen = q.at(-1).isIntersecting; if (seen) wake(); }).observe(svg);
    reset(); showGoal();
  }
  return {W, H, math, anim, play, engine};
})();

function playV5HTML(b) {
  const s = PLAY[b.play], e = ANIM_V5.esc; if (!s) throw new Error('Missing playground: ' + b.play);
  return `<section class="play" data-play="${e(b.play)}" id="${e(b.id)}" aria-labelledby="${e(b.id)}-t"><p class="play-kicker">Tự tay thử trên mô hình thu nhỏ</p><h3 id="${e(b.id)}-t">${s.t}</h3><p class="play-hook">${b.lens || s.hook}</p><div class="play-mount"></div></section>`;
}
function bindPlayV5(root) {
  root.querySelectorAll('.play[data-play]').forEach(h => { if (!h.dataset.bound) { h.dataset.bound = '1'; STAGE_V5.play(h); } });
}

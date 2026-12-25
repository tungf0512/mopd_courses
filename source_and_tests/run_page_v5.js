/* Code that runs on the page, deep sections that fold, reading time and the contents list.
   Python comes from Pyodide, in a worker, and only after the reader asks to run something. */

/* ---------- Python in a worker ---------- */
const PYODIDE_V5 = 'https://cdn.jsdelivr.net/pyodide/v0.28.3/full/';
const PY_WORKER = `let ready; const base = '${PYODIDE_V5}';
onmessage = async ({data}) => {
  try {
    ready = ready || (async () => { importScripts(base + 'pyodide.js'); const py = await loadPyodide({indexURL: base}); py.runPython(data.harness); return py; })();
    const py = await ready; postMessage({id: data.id, state: 'python'});
    await py.loadPackagesFromImports(data.code + '\\n' + data.checks);
    postMessage({id: data.id, state: 'run'});
    py.globals.set('_code', data.code); py.globals.set('_checks', data.checks);
    postMessage({id: data.id, result: JSON.parse(py.runPython('import json; json.dumps(run_answer(_code, _checks), ensure_ascii=False)'))});
  } catch (e) { ready = ready && await ready.then(() => ready, () => null); postMessage({id: data.id, failed: String(e && e.message || e).slice(0, 300), loaded: !!ready}); }
};`;
const RUN_LIMIT = 60;
let pyWorker = null, pyJob = null, pyCount = 0;
/* say(text) tells the reader what is happening. Resolves with {result}, {failed} or {stopped}. */
function runPython(code, checks, say) {
  stopPython();
  return new Promise(done => {
    if (!pyWorker) { pyWorker = new Worker(URL.createObjectURL(new Blob([PY_WORKER], {type: 'text/javascript'}))); say('Đang tải Python về trình duyệt. Lần đầu mất vài giây tới nửa phút, tùy mạng.'); } else say('Đang chạy…');
    const id = ++pyCount, timers = [], worker = pyWorker;
    const finish = answer => { timers.forEach(clearTimeout); pyJob = null; done(answer); };
    pyJob = {stop: why => { worker.terminate(); pyWorker = null; finish({stopped: why}); }};
    worker.onerror = () => { pyWorker = null; finish({failed: ''}); };
    worker.onmessage = ({data}) => {
      if (data.id !== id) return;
      if (data.state === 'python') say('Đang chuẩn bị thư viện…');
      else if (data.state === 'run') { say('Đang chạy…'); timers.push(setTimeout(() => say('Vẫn đang chạy. Có vòng lặp nào không dừng không?'), 8000), setTimeout(() => pyJob?.stop(`Đã dừng sau ${RUN_LIMIT} giây. Có lẽ có một vòng lặp không bao giờ kết thúc.`), RUN_LIMIT * 1000)); }
      else if (data.result) finish({result: data.result});
      else { if (!data.loaded) { worker.terminate(); pyWorker = null; } finish({failed: data.loaded ? data.failed : ''}); }
    };
    worker.postMessage({id, code, checks, harness: RUN_HARNESS_V5});
  });
}
function stopPython() { pyJob?.stop('Đã dừng.'); }

/* ---------- editor, shared by the exercises and by "Sửa và chạy" ----------
   localStorage mopd_code_v5 = {lesson: {c: code, n: tries, ok: 1}} */
const CODE_KEY = 'mopd_code_v5';
function codeRead() { try { const o = JSON.parse(localStorage.getItem(CODE_KEY)); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function codeSave(id, change) { const all = codeRead(); all[id] = {...all[id], ...change}; try { localStorage.setItem(CODE_KEY, JSON.stringify(all)); } catch (e) {} return all[id]; }
function editorHTML(code, label) {
  return `<div class="ed"><pre class="ed-n" aria-hidden="true"></pre><textarea class="ed-t" aria-label="${label}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off">${lsEsc(code)}</textarea></div>
    <div class="ed-bar"><button type="button" class="ed-run">Chạy thử</button><button type="button" class="ed-stop" hidden>Dừng</button><button type="button" class="link ed-reset">Về khung ban đầu</button><span class="ed-say" role="status"></span></div>
    <div class="ed-res" aria-live="polite"></div>`;
}
/* options: {first: code to go back to, checks, changed(code), done(result)} */
function bindEditor(box, {first, checks = '', changed = () => {}, done = () => {}}) {
  const area = box.querySelector('.ed-t'), lines = box.querySelector('.ed-n'), say = box.querySelector('.ed-say'), run = box.querySelector('.ed-run'), stop = box.querySelector('.ed-stop'), res = box.querySelector('.ed-res');
  let leave = false;
  const size = bad => { const n = area.value.split('\n').length; area.rows = n; lines.innerHTML = Array.from({length: n}, (_, i) => i + 1 === bad ? `<b>${i + 1}</b>` : i + 1).join('\n'); };
  const put = (text, back = 0) => { document.execCommand('insertText', false, text) || area.setRangeText(text, area.selectionStart, area.selectionEnd, 'end'); if (back) area.selectionStart = area.selectionEnd -= back; area.dispatchEvent(new Event('input')); };
  area.addEventListener('input', () => { size(); changed(area.value); });
  area.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); run.click(); return; }
    if (e.isComposing) return;
    // Escape, then Tab, leaves the editor; otherwise Tab indents.
    if (e.key === 'Escape') { leave = true; return; }
    if (e.key === 'Tab' && !leave && !e.shiftKey) { e.preventDefault(); put('    '); }
    else if (e.key === 'Enter') { e.preventDefault(); const line = area.value.slice(0, area.selectionStart).split('\n').pop(); put('\n' + line.match(/^ */)[0] + (/:\s*(#.*)?$/.test(line) ? '    ' : '')); }
    leave = false;
  });
  box.querySelector('.ed-reset').addEventListener('click', () => { if (area.value !== first && !confirm('Xóa phần bạn đã viết và quay về khung ban đầu?')) return; area.value = first; res.innerHTML = ''; say.textContent = ''; size(); changed(first); });
  stop.addEventListener('click', stopPython);
  run.addEventListener('click', async () => {
    if (run.disabled) return;
    run.disabled = true; stop.hidden = false; res.innerHTML = ''; size();
    const answer = await runPython(area.value, checks, text => { say.textContent = text; });
    if (!box.isConnected) return;
    run.disabled = false; stop.hidden = true; say.textContent = answer.stopped || '';
    if (answer.failed !== undefined) { res.innerHTML = `<p class="ed-bad">${answer.failed ? lsEsc(answer.failed) : 'Chưa tải được Python. Trang cần mạng cho lần chạy đầu tiên. Kiểm tra kết nối rồi thử lại, hoặc chép mã ra máy của bạn.'}</p>`; return; }
    if (!answer.result) return;
    const {out, error, checks: rows} = answer.result; size(error?.line);
    res.innerHTML = (error ? `<p class="ed-bad">${error.line ? `<b>Dòng ${error.line}.</b> ` : ''}${codeWords(error.say)}</p>` : '')
      + (rows.length ? `<ul class="ed-checks">${rows.map(r => `<li data-ok="${r.ok}"><span class="ed-mark" aria-hidden="true"></span><div><b>${lsEsc(r.name)}</b><span class="sr">${r.ok ? 'đã qua' : r.ok === false ? 'chưa qua' : 'chưa xét'}</span>${r.say ? `<p>${codeWords(r.say)}</p>` : ''}</div></li>`).join('')}</ul>` : '')
      + (out ? `<p class="ed-k">Đoạn mã in ra</p><pre class="ed-out">${lsEsc(out)}</pre>` : rows.length || error ? '' : '<p class="ed-k">Chạy xong, không in ra gì. Thêm <code>print(…)</code> để xem một giá trị.</p>');
    done(answer.result);
  });
  size();
}
const codeWords = text => lsEsc(text).replace(/`([^`]+)`/g, '<code>$1</code>');

/* ---------- the exercise of a lesson ---------- */
function runHTML(b) {
  const saved = codeRead()[LESSONS[current].id] || {};
  return `<section class="run" aria-label="Bài tự viết code">
    <div class="run-h"><span class="run-k">Tự viết code · ${b.min} phút</span><h4>${b.title}</h4><span class="run-ok" ${saved.ok ? '' : 'hidden'}>Đã làm đúng</span></div>
    <div class="run-task">${b.task}</div>
    ${editorHTML(saved.c ?? b.starter, 'Mã Python của bạn')}
    <div class="run-note" ${saved.ok ? '' : 'hidden'}><p>${b.note}</p></div>
    <details class="run-sol"><summary>${saved.n ? 'Xem lời giải' : 'Cho tôi xem lời giải luôn'}</summary><pre><code>${hl(b.solution)}</code></pre></details>
    <p class="run-keys kbd-only"><kbd>Ctrl</kbd> <kbd>Enter</kbd> để chạy. Bấm <kbd>Esc</kbd> rồi <kbd>Tab</kbd> để ra khỏi khung mã.</p></section>`;
}
/* The other examples of the course run too, when they need nothing beyond the standard library and numpy. */
const PLAIN_PY = new Set('__future__ abc bisect collections contextlib copy csv dataclasses datetime decimal enum fractions functools hashlib heapq io itertools json math numpy operator random re sqlite3 statistics string struct textwrap time typing unicodedata'.split(' '));
function runsHere(code) { return /python/i.test(code.lang || 'Python') && [...code.solution.matchAll(/^\s*(?:import|from)\s+([\w.]+(?:\s*,\s*[\w.]+)*)/gm)].every(m => m[1].split(',').every(x => PLAIN_PY.has(x.trim().split('.')[0]))); }
function bindRun(root, l) {
  const b = l.blocks.find(x => x.t === 'run'), box = root.querySelector('.run');
  if (b && box) bindEditor(box, {first: b.starter, checks: b.checks, changed: c => codeSave(l.id, {c}), done: r => {
    const ok = !r.error && r.checks.every(c => c.ok), saved = codeSave(l.id, {n: (codeRead()[l.id]?.n || 0) + 1, ...(ok ? {ok: 1} : {})});
    box.querySelector('.run-sol summary').textContent = 'Xem lời giải';
    if (saved.ok) { box.querySelector('.run-ok').hidden = false; box.querySelector('.run-note').hidden = false; }
  }});
  const blocks = l.blocks.filter(x => x.t === 'code');
  root.querySelectorAll('.code-ex').forEach((ex, i) => {
    const code = blocks[i], pre = ex.querySelector('.ce-solution pre'); if (!code || !pre || !runsHere(code)) return;
    const button = document.createElement('button'); button.type = 'button'; button.className = 'ed-open'; button.textContent = 'Sửa và chạy đoạn này';
    pre.after(button);
    button.addEventListener('click', () => { const own = document.createElement('div'); own.className = 'run-free'; own.innerHTML = editorHTML(code.solution, 'Mã Python, sửa được'); pre.replaceWith(own); button.remove(); bindEditor(own, {first: code.solution}); own.querySelector('.ed-run').click(); });
  });
}

/* ---------- core and deep sections, reading time ---------- */
const DEEP_KEY = 'mopd_deep_v5', timesOf = new Map();
const deepOf = l => STUDY_V5.deep[l.id] || {};
const deepAlways = () => { try { return localStorage.getItem(DEEP_KEY) === '1'; } catch (e) { return false; } };
/* {core, deep, code, sections: {idx: minutes}}. 160 syllables a minute: slower than a story, because formulas ask for a second look. */
function lessonTimes(l) {
  if (l.times) return l.times;
  if (!timesOf.has(l.id)) {
    const skip = new Set(['quiz', 'code', 'run', 'fade', 'reflist', 'frameworkmap', 'anim', 'play', 'conceptlab', 'viz', 'fig']), words = {'': 0}, folded = deepOf(l); let here = '';
    const count = v => typeof v === 'string' ? v.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).length : Array.isArray(v) ? v.reduce((n, x) => n + count(x), 0) : v && typeof v === 'object' ? Object.keys(v).reduce((n, k) => n + (k === 't' ? 0 : count(v[k])), 0) : 0;
    for (const b of l.blocks || []) { if (b.t === 'h3') { here = b.idx; words[here] = 0; } if (!skip.has(b.t)) words[here] += count(b); }
    const sum = on => Object.keys(words).reduce((n, k) => n + (k in folded === on ? words[k] : 0), 0) / 160;
    timesOf.set(l.id, {core: Math.max(3, Math.round(sum(false))), deep: Math.round(sum(true)), code: (l.blocks || []).find(b => b.t === 'run')?.min || 0, sections: Object.fromEntries(Object.entries(words).map(([k, n]) => [k, Math.max(1, Math.round(n / 160))]))});
  }
  return timesOf.get(l.id);
}
function lessonMinutes(l) { return lessonTimes(l).core; }
/* The body of a lesson: a deep section keeps its heading and folds the rest, up to the next heading. */
function sectionsHTML(l) {
  const folded = deepOf(l), times = lessonTimes(l).sections, open = deepAlways(); let h = '', inside = false, summary = '';
  const close = () => { if (inside) h += '</div>' + summary; inside = false; summary = ''; };
  for (const b of l.blocks) {
    if (b.t === 'frameworkmap') continue;
    // The summary of the lesson often sits in its last section; it stays in sight when that one is folded.
    if (b.t === 'summary' && inside) { summary += blockHTML(b); continue; }
    if (b.t === 'h3' || b.t === 'quiz') close();
    h += b.t === 'run' ? runHTML(b) : b.t === 'fade' ? fadeHTML(b) : b.t in PACE_V5 ? paceHTML(b) : blockHTML(b);
    if (b.t === 'h3' && b.idx in folded) {
      h += `<div class="deep-b"><p><b>Đào sâu, ${times[b.idx]} phút.</b> ${folded[b.idx]}</p><button type="button" data-deep="${b.idx}" aria-expanded="${open}">${open ? 'Gập lại' : 'Đọc phần này'}</button></div><div class="deep-in" data-in="${b.idx}" ${open ? '' : 'hidden="until-found"'}>`;
      inside = true;
    }
  }
  close(); return h;
}
function setDeep(sec, open) {
  const box = document.querySelector(`#content .deep-in[data-in="${sec}"]`), b = document.querySelector(`#content [data-deep="${sec}"]`); if (!box) return;
  if (open) box.removeAttribute('hidden'); else box.setAttribute('hidden', 'until-found');
  b.setAttribute('aria-expanded', open); b.textContent = open ? 'Gập lại' : 'Đọc phần này';
}
/* Show a place that a link leads to, even inside a folded section. */
function unfold(node) { const box = node?.closest?.('.deep-in[hidden]'); if (box) setDeep(box.dataset.in, true); }

/* ---------- contents: beside the text on a wide screen, behind a button on the others ----------
   localStorage mopd_read_v5 = {lesson: [sections whose end has been on screen]} */
const READ_KEY = 'mopd_read_v5';
let tocState = null;
function readSections(id) { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY))[id]); } catch (e) { return new Set(); } }
function markRead(id, sec) {
  const seen = readSections(id); if (seen.has(sec)) return; seen.add(sec);
  try { const all = JSON.parse(localStorage.getItem(READ_KEY)) || {}; all[id] = [...seen]; localStorage.setItem(READ_KEY, JSON.stringify(all)); } catch (e) {}
}
function tocHTML(l) {
  const folded = deepOf(l), seen = readSections(l.id), run = l.blocks.find(b => b.t === 'run');
  return `<ol>${l.blocks.filter(b => b.t === 'h3').map(b => `<li><button type="button" data-toc="${b.idx}" ${seen.has(b.idx) ? 'data-read-ok' : ''}><span class="toc-m" aria-hidden="true"></span><span>${b.x}${b.idx in folded ? ' <i>đào sâu</i>' : ''}${run?.sec === b.idx ? ' <i>code</i>' : ''}</span><span class="sr toc-s">${seen.has(b.idx) ? 'đã đọc' : ''}</span></button></li>`).join('')}</ol>`;
}
function showContents(l) {
  let rail = document.getElementById('toc');
  if (!rail) {
    document.body.insertAdjacentHTML('beforeend', '<nav id="toc" aria-label="Mục lục của bài"></nav><button type="button" id="tocBtn" aria-expanded="false" aria-controls="toc">Mục lục</button>');
    rail = document.getElementById('toc');
    const button = document.getElementById('tocBtn'), open = on => { rail.classList.toggle('open', on); button.setAttribute('aria-expanded', on); if (on) { toggleSymbolsOff(); followContents(); } };
    button.addEventListener('click', () => open(!rail.classList.contains('open')));
    rail.addEventListener('click', e => { const b = e.target.closest('[data-toc]'); if (!b) { if (e.target.closest('[data-close-toc]')) { open(false); button.focus(); } return; } open(false); const l = LESSONS[current]; routeWrite(l, b.dataset.toc, 'replace'); holdScroll({sec: b.dataset.toc}); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && rail.classList.contains('open')) { open(false); button.focus(); } });
    document.addEventListener('pointerdown', e => { if (rail.classList.contains('open') && !e.target.closest('#toc,#tocBtn')) open(false); });
    window.addEventListener('scroll', () => { if (!showContents.busy) showContents.busy = requestAnimationFrame(() => { showContents.busy = 0; followContents(); }); }, {passive: true});
  }
  const on = !!l && l.blocks?.some(b => b.t === 'h3'); rail.hidden = !on; document.getElementById('tocBtn').hidden = !on; rail.classList.remove('open'); tocState = null;
  if (!on) return;
  rail.innerHTML = `<div class="toc-h"><b>Mục lục</b><button type="button" data-close-toc>Đóng</button></div>${tocHTML(l)}`;
  tocState = {id: l.id, at: Date.now(), heads: [...document.querySelectorAll('#content h3.sec')].filter(h => h.querySelector('.idx')).map(h => ({h, sec: h.querySelector('.idx').textContent}))};
  followContents();
  if (typeof renderMathIn === 'function') renderMathIn(rail);
}
function followContents() {
  const s = tocState; if (!s || !s.heads.length || !s.heads[0].h.isConnected) return;
  const tops = s.heads.map(x => x.h.getBoundingClientRect().top), at = tops.findLastIndex(t => t < innerHeight * .35), rail = document.getElementById('toc');
  // A section is read when the next heading has come up, and the reader did not just jump past it.
  if (s.last !== at) { s.last = at; s.since = Date.now(); rail.querySelectorAll('[data-toc]').forEach((b, i) => { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); const b = rail.querySelector('[aria-current]'); if (b && getComputedStyle(rail).display !== 'none') { const r = b.getBoundingClientRect(), o = rail.getBoundingClientRect(); if (r.top < o.top + 40 || r.bottom > o.bottom - 20) rail.scrollTop += r.top - o.top - o.height / 3; } }
  const sec = s.heads[at]?.sec, end = tops[at + 1] ?? document.querySelector('#doneBanner,.practice')?.getBoundingClientRect().top;
  if (!sec || end === undefined || end > innerHeight || document.querySelector(`.deep-in[data-in="${sec}"][hidden]`)) return;
  clearTimeout(s.timer); const wait = Math.min(6000, 600 * (lessonTimes(LESSONS[current]).sections[sec] || 1) + 1200) - (Date.now() - s.since);
  s.timer = setTimeout(() => { if (tocState !== s || s.last !== at) return; markRead(s.id, sec); const b = rail.querySelector(`[data-toc="${sec}"]`); b?.setAttribute('data-read-ok', ''); if (b) b.querySelector('.toc-s').textContent = 'đã đọc'; }, Math.max(0, wait));
}
function bindSections(root) {
  root.querySelectorAll('[data-deep]').forEach(b => b.addEventListener('click', () => { const open = b.getAttribute('aria-expanded') !== 'true'; setDeep(b.dataset.deep, open); if (!open) b.scrollIntoView({block: 'nearest'}); }));
  root.querySelectorAll('.deep-in').forEach(box => box.addEventListener('beforematch', () => setDeep(box.dataset.in, true)));
  root.querySelectorAll('[data-deep-all]').forEach(c => c.addEventListener('change', () => { try { if (c.checked) localStorage.setItem(DEEP_KEY, '1'); else localStorage.removeItem(DEEP_KEY); } catch (e) {} root.querySelectorAll('.deep-in').forEach(box => setDeep(box.dataset.in, c.checked)); }));
}

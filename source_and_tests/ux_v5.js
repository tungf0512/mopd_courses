/* ---------- addresses: #/lesson or #/lesson/section ---------- */
const COURSE_PAGE = 'https://tungf0512.github.io/mopd_courses/latest/mopd-course-research-edition-v5-learning-science.html';
const COURSE_ISSUES = 'https://github.com/tungf0512/mopd_courses/issues/new';
const LAST_KEY = 'mopd_last_v5';
const plainText = s => ANIM_V5.plain(lsClean(s));
function routeOf(l, sec) { return '#/' + encodeURIComponent(l.id) + (sec ? '/' + encodeURIComponent(sec) : ''); }
function routeRead() {
  const m = /^#\/([^/]+)(?:\/([^/]+))?$/.exec(location.hash); if (!m) return null;
  try { const id = decodeURIComponent(m[1]); if (Object.hasOwn(VIEWS_V5, id)) return {i: -1, view: {name: id, arg: m[2] ? decodeURIComponent(m[2]) : ''}}; const i = LESSONS.findIndex(l => l.id === id); return i < 0 ? null : {i, sec: m[2] ? decodeURIComponent(m[2]) : ''}; } catch (e) { return null; }
}
function routeWrite(l, sec, how) {
  // Browsers limit how often a page may write to its history; the lesson itself never depends on it.
  try { history[how === 'push' ? 'pushState' : 'replaceState']({y: 0}, '', routeOf(l, sec)); } catch (e) {}
}
function routeSync(l) { const r = routeRead(); if (!r || LESSONS[r.i] !== l) routeWrite(l, '', 'replace'); }
function routeSection(sec) { holdScroll({sec}); }

/* The page keeps growing for a moment after opening (fonts, formulas). Hold the wanted place until the reader moves. */
let heldScroll = null, scrollTimer = 0;
function settleScroll() {
  if (!heldScroll) return;
  const {sec, y} = heldScroll;
  const head = sec && [...document.querySelectorAll('#content h3.sec')].find(h => h.querySelector('.idx')?.textContent === sec);
  if (head) { setDeep(sec, true); head.scrollIntoView({block: 'start', behavior: 'instant'}); } else if (!sec) window.scrollTo({top: y || 0, behavior: 'instant'});
}
function holdScroll(place) { heldScroll = place; settleScroll(); requestAnimationFrame(settleScroll); }
function lastPlace() { try { const p = JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); return p && LESSONS.some(l => l.id === p.id) ? p : null; } catch (e) { return null; } }
function keepScroll() {
  clearTimeout(scrollTimer); scrollTimer = 0;
  const l = LESSONS[current], y = Math.round(window.scrollY);
  try { history.replaceState({y}, ''); if (!viewV5 && !l.hero && !l.glossary) localStorage.setItem(LAST_KEY, JSON.stringify({id: l.id, y})); } catch (e) {}
}
function routeBoot() {
  const r = routeRead(), last = lastPlace(), state = history.state;
  if (r && r.view) viewV5 = r.view; else if (r) current = r.i;
  const y = viewV5 ? 0 : r ? (state && state.y) || 0 : last && last.id === LESSONS[current].id ? last.y : 0;
  try { history.scrollRestoration = 'manual'; } catch (e) {}
  return () => { if (y || (r && r.sec)) holdScroll(y ? {y} : {sec: r.sec}); };
}

/* ---------- menu ---------- */
const LEVEL_NAMES = ['', 'đã học', 'đã nắm', 'còn nhớ'];
/* Lessons of the chapter as the menu shows it: neighbours with the same chapter name. */
function navChapter(id) {
  const i = LESSONS.findIndex(l => l.id === id), g = LESSONS[i].group; let a = i, b = i;
  if (LESSONS[i].hero || LESSONS[i].glossary) return [];
  while (LESSONS[a - 1]?.group === g) a--; while (LESSONS[b + 1]?.group === g) b++;
  return LESSONS.slice(a, b + 1).map(l => l.id).filter(x => LEARNING_SET.has(x));
}
function revealInMenu(id) {
  const box = document.querySelector('.side-scroll'), item = [...document.querySelectorAll('#nav .nav-item')].find(x => x.dataset.id === id); if (!item) return;
  document.querySelectorAll('#nav details').forEach(d => { d.open = d.contains(item); });
  const a = item.getBoundingClientRect(), b = box.getBoundingClientRect();
  if (a.top < b.top + 40 || a.bottom > b.bottom - 40) box.scrollTop += a.top - b.top - b.height / 3;
}

/* ---------- quiz: saved answers, mixed options, three levels ----------
   quizScores[lesson] = {q: {key: [right at first try, right now, option picked or -1, turn, time, how sure 0-2]}, round?, days?, kept?}
   days: the separate days on which the reader got the lesson right again without looking; three of them make "còn nhớ".
   kept: the older rule (one round after three days), still honoured for answers saved before. */
const DAY = 86400000, quizKeys = new WeakMap();
function textHash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function quizKey(q) { if (q.k) return q.k; if (!quizKeys.has(q)) quizKeys.set(q, textHash(q.q + '|' + q.opts[q.a]).toString(36)); return quizKeys.get(q); }
function quizOrder(q, turn) {
  let s = textHash(q.q + '#' + turn); const list = q.opts.map((_, i) => i);
  const next = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
function quizBook(id) { const b = quizScores[id]; return b && b.q && typeof b.q === 'object' ? b : {q: {}}; }
function quizItems(id) { const l = LESSONS.find(x => x.id === id); return (l?.blocks || []).filter(b => b.t === 'quiz').flatMap(b => b.qs); }
function quizState(id) {
  const book = quizBook(id), rows = quizItems(id).map(q => book.q[quizKey(q)] || null), shown = rows.map(r => !!r && r[2] >= 0);
  return {book, rows, total: rows.length, right: rows.filter(r => r && r[1]).length, open: shown.filter(x => !x).length, wrong: rows.flatMap((r, i) => shown[i] && !r[1] ? [i] : []), last: Math.max(0, ...rows.map(r => r ? r[4] : 0))};
}
function lessonLevel(id) {
  if (!LEARNING_SET.has(id) || !progress.has(id)) return 0;
  const s = quizState(id);
  return !s.total || s.right < s.total * .8 ? 1 : s.book.kept || recallDays(id) >= RECALL_DAYS ? 3 : 2;
}
const RECALL_DAYS = 3;
function recallDays(id) { return (quizBook(id).days || []).length; }
/* A day on which the reader got the questions of a lesson right again without looking counts once. */
function recallDay(book, ok) {
  const days = book.days || [], today = dayStart(), had = days.includes(today);
  if (ok && !had) book.days = [...days, today]; else if (!ok && had) book.days = days.filter(d => d !== today);
}
/* Lessons finished before answers were saved keep their full light. */
function lessonLight(id) { return !progress.has(id) ? 0 : lessonLevel(id) > 1 || !Object.keys(quizBook(id).q).length ? 1 : .5; }
function quizAnswer(l, key, pick, right, sure) {
  const book = quizScores[l.id] = quizBook(l.id), old = book.q[key];
  book.q[key] = [old ? old[0] : +right, +right, pick, old ? old[3] : 0, Date.now(), ...(sure === undefined ? [] : [sure])];
  // A lucky guess is not knowledge yet, so it comes back like a wrong answer.
  if ((!right || sure === 0) && book.s && !(key in book.r)) book.r[key] = [0, dayStart(1), 0];
  const s = quizState(l.id);
  if (!s.open && book.round) { recallDay(book, s.right >= s.total * .8); delete book.round; }
  if (!s.open) { markDone(l.id); if (!book.s) planReview(l.id, dayStart(1)); }
  Store.save(); refreshProgressUI();
}
function questionHTML(q, order, attrs, label) {
  // Options are shown in a mixed order; ‹B› in an explanation follows option B to its new letter.
  const letter = k => String.fromCharCode(65 + order.indexOf(k.charCodeAt(0) - 65)), words = s => s.replace(/‹([A-D])›/g, (_, k) => letter(k)), id = 'qt-' + quizKey(q);
  return `<div class="q" ${attrs} role="group" aria-labelledby="${id}"><div class="qtext" id="${id}" tabindex="-1">${label ? `<span class="qn">${label}</span>` : ''}${q.q}</div>`
    + order.map((oi, place) => `<button type="button" class="opt" data-oi="${oi}" data-correct="${oi === q.a ? 1 : 0}"><span class="mark"><span>${String.fromCharCode(65 + place)}</span></span><span class="opt-text">${q.opts[oi]}</span></button>`).join('')
    + `<div class="sure" role="group" aria-label="Bạn chắc tới đâu?" hidden><span>Bạn chắc tới đâu?</span>${SURE_WORDS.map((w, i) => `<button type="button" data-sure="${2 - i}">${w}</button>`).join('')}</div>`
    + `<div class="explain" role="status"><p class="sure-note" hidden></p>${(q.why || []).map((w, i) => w ? `<p class="why" data-why="${i}" hidden>${words(w)}</p>` : '').join('')}<div>${icon('info')} ${words(q.exp)}</div></div></div>`;
}
function quizReopen(l, onlyWrong) {
  const s = quizState(l.id), book = quizScores[l.id] = s.book, items = quizItems(l.id), list = onlyWrong ? s.wrong : items.map((_, i) => i);
  if (!list.length) return;
  // A whole new round on a later day is a session of remembering, not a second look.
  if (!onlyWrong) { if (lessonLevel(l.id) > 1 && s.last < dayStart()) book.round = Date.now(); else delete book.round; }
  for (const i of list) { const r = book.q[quizKey(items[i])]; if (r) { r[2] = -1; r[3]++; } }
  Store.save();
  const old = document.querySelector('#content .quiz'); if (!old) return;
  old.outerHTML = quizHTML(items); bindQuizzes(l); updateDoneBanner(); showQuestion(list[0]);
}
/* ---------- how sure: asked between the choice and the answer ---------- */
const SURE_KEY = 'mopd_sure_v5', SURE_WORDS = ['Chắc chắn', 'Nghiêng về nó', 'Đoán thôi'];
function sureOn() { try { return localStorage.getItem(SURE_KEY) !== '0'; } catch (e) { return true; } }
function setSure(on) { try { localStorage.setItem(SURE_KEY, on ? '1' : '0'); } catch (e) {} }
/* A choice is only a choice until the reader says how sure they are; then commit(pick, sure) shows the answer. */
function bindPick(box, commit) {
  const row = box.querySelector('.sure');
  box.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => {
    if (o.classList.contains('locked')) return;
    if (!sureOn()) { commit(Number(o.dataset.oi)); return; }
    box.querySelectorAll('.opt').forEach(x => { x.classList.toggle('picked', x === o); x.setAttribute('aria-pressed', x === o); });
    row.hidden = false; row.querySelector('button').focus({preventScroll: true});
  }));
  row.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
    const o = box.querySelector('.opt.picked'); if (!o || o.classList.contains('locked')) return;
    row.hidden = true; commit(Number(o.dataset.oi), Number(b.dataset.sure));
  }));
}
function sureText(sure, right) {
  if (sure === 2 && !right) return 'Bạn đã chắc chắn mà vẫn chưa đúng. Đây là loại câu đáng đọc kỹ nhất: sửa được một điều mình tin chắc thì nhớ rất lâu.';
  if (sure === 0 && right) return 'Bạn đoán trúng. Câu này sẽ quay lại trong phần Ôn hôm nay để bạn trả lời lại khi đã chắc.';
  return '';
}
/* "Khi chắc chắn, bạn đúng 5 trên 6 câu", from rows of [right, sure]. */
function calibrationText(rows) {
  const part = s => rows.filter(r => r[1] === s), say = (s, words) => part(s).length ? `${words} bạn đúng ${part(s).filter(r => r[0]).length} trên ${part(s).length} câu` : '';
  const text = [say(2, 'Khi chắc chắn,'), say(0, 'khi đoán,')].filter(Boolean).join('; ');
  return text ? text[0].toUpperCase() + text.slice(1) + '.' : '';
}
function showAnswer(box, pick, sure) {
  box.classList.add('answered');
  box.querySelector('.sure').hidden = true;
  const note = box.querySelector('.sure-note'), ok = box.querySelector(`.opt[data-oi="${pick}"]`)?.dataset.correct === '1', said = sureText(sure, ok);
  if (note) { note.textContent = said; note.hidden = !said; note.classList.toggle('hot', sure === 2 && !ok); }
  box.querySelectorAll('.opt').forEach(o => {
    const right = o.dataset.correct === '1', mine = Number(o.dataset.oi) === pick;
    o.classList.add('locked'); o.setAttribute('aria-disabled', 'true');
    if (right) o.classList.add('correct'); else if (mine) o.classList.add('wrong');
    if (right || mine) o.insertAdjacentHTML('beforeend', `<span class="sr">${mine ? right ? 'Bạn chọn, đúng' : 'Bạn chọn, chưa đúng' : 'Đáp án đúng'}</span>`);
  });
  // The slip behind this very option comes first, then the reason the right one is right.
  const why = box.querySelector(`.why[data-why="${pick}"]`); if (why) why.hidden = false;
  box.querySelector('.explain').classList.add('show');
}
function showQuestion(i) {
  heldScroll = null;
  const box = document.querySelectorAll('#content .q')[i]; if (!box) return;
  box.scrollIntoView({block: 'center'}); box.querySelector('.opt').focus({preventScroll: true});
}
function quizResultHTML(l) {
  const s = quizState(l.id), level = lessonLevel(l.id), days = Math.floor((Date.now() - s.last) / DAY), seen = s.total - s.open;
  const say = (moon, title, text, actions = '') => `<div class="bmoon" data-level="${moon}" aria-hidden="true"></div><div class="btxt"><div class="bt" id="doneT">${title}</div><div class="bs" id="doneS">${text}</div>${actions ? `<div class="bact">${actions}</div>` : ''}</div>`;
  if (s.open) {
    if (level && !seen) return say(level, 'Bạn đã học bài này', 'Trả lời lại các câu phía trên để biết mình còn nắm tới đâu.');
    return say(level, seen ? `Còn ${s.open} câu chưa trả lời` : 'Thử các câu hỏi phía trên nhé', seen ? 'Trả lời nốt để biết bạn nắm bài tới đâu.' : 'Trả lời hết là bài được đánh dấu đã học. Đúng từ 80% thì tính là đã nắm.');
  }
  const sure = s.rows.filter(r => r && r[2] >= 0 && r[5] !== undefined).map(r => [r[1], r[5]]);
  const again = '<button type="button" data-redo="all">Làm lại từ đầu</button>', score = `Đúng ${s.right} trên ${s.total} câu. ${calibrationText(sure)}`.trim();
  if (s.wrong.length) {
    const items = quizItems(l.id), list = s.wrong.map(i => `<button type="button" class="link" data-to-q="${i}">câu ${i + 1}</button>${s.rows[i][5] === 2 ? ' <b>bạn đã chắc</b>' : ''}${items[i].sec ? ` (đọc lại <button type="button" class="link" data-go-lesson="${l.id}" data-sec="${items[i].sec}">${items[i].sec}</button>)` : ''}`).join(', ');
    return say(level, level > 1 ? 'Bạn đã nắm bài này' : 'Đã học, nhưng chưa nắm chắc', `${score} Còn vướng ở ${list}. Đọc lại lời giải rồi thử lần nữa. ${reviewPromise(l.id)}`, `<button type="button" class="go" data-redo="wrong">Làm lại ${s.wrong.length} câu sai</button>`);
  }
  if (level === 3) return say(3, 'Bạn vẫn còn nhớ bài này', `${score} Sau vài ngày mà vẫn trả lời được, bài này là của bạn rồi.`, again);
  const n = recallDays(l.id), count = n ? ` Đã có ${n} trên ${RECALL_DAYS} buổi.` : '';
  if (s.last < dayStart()) return say(level, 'Bạn đã nắm bài này', `${score} Lần trả lời gần nhất cách đây ${Math.max(1, days)} ngày. Thử lại mà không nhìn bài, xem mình còn nhớ không? Đúng từ 80% thì được tính một buổi nhớ lại.${count}`, '<button type="button" class="go" data-redo="all">Thử lại cả bài</button>');
  return say(level, 'Bạn đã nắm bài này', `${score} ${reviewPromise(l.id)} Mỗi ngày sau hôm nay mà bạn vẫn trả lời đúng, ở đây hoặc trong phần Ôn hôm nay, được tính một buổi nhớ lại. Đủ ${RECALL_DAYS} buổi ở ${RECALL_DAYS} ngày khác nhau thì trăng của bài sẽ tròn.${count}`, again);
}

/* ---------- opening and closing of a lesson ---------- */
function lessonPanelHTML(l) {
  const list = journeyChapter(l), i = list.indexOf(l), first = i === 0 && list.length > 1, story = JOURNEY_V5.chapters[list[0].id];
  const heads = l.blocks.filter(b => b.t === 'h3'), items = quizItems(l.id).length;
  const time = lessonTimes(l), folded = deepOf(l), hasDeep = Object.keys(folded).length > 0;
  const facts = [hasDeep ? `Phần lõi ${time.core} phút` : `Đọc khoảng ${time.core} phút`, hasDeep && `đào sâu ${time.deep} phút`, time.code && `code ${time.code} phút`, items && `${items} câu hỏi`, list.length > 1 && (first ? 'mở đầu một chương mới' : `bài ${i + 1} trên ${list.length} của chương`)].filter(Boolean).join(' · ');
  return `<details class="lpanel"><summary><b>Trong bài này</b><span>${facts}</span></summary><div class="lpanel-in">
    <ol class="ltoc">${heads.map(b => `<li><button type="button" data-go-lesson="${l.id}" data-sec="${b.idx}"><b>${b.idx}</b><span>${b.x}${b.idx in folded ? ' <i>đào sâu</i>' : ''}</span></button></li>`).join('')}</ol>
    ${hasDeep ? `<p class="deep-all"><label><input type="checkbox" data-deep-all${deepAlways() ? ' checked' : ''}> Luôn mở sẵn các phần đào sâu</label></p>` : ''}
    ${STUDY_V5.symbols[l.id] ? '<p class="sym-line"><button type="button" class="link" data-symbols>Ký hiệu trong bài này</button></p>' : ''}${animV5Jump(l)}${l.blocks.some(b => b.t === 'conceptlab') ? courseLabJumpHTML(l) : ''}
    ${list.length > 1 ? `<div class="lchapter"><h4>${l.group}</h4>${story ? `<p>${story}</p>` : ''}${journeyMap(l, list)}</div>` : ''}
    ${scPreflightHTML(l)}</div></details>`;
}
function practiceHTML(l) {
  return `<section class="practice" aria-labelledby="practice-t"><h3 id="practice-t">Muốn luyện thêm?</h3><p>Bốn việc dưới đây không bắt buộc. Hãy chọn một việc hợp với thời gian bạn có.</p>
    ${scScaffoldHTML(l).replace('<div class="sc-inner">', '<div class="sc-inner">' + scProfileHTML()).replace('Chọn mức gợi ý ở trên', 'Có ba mức gợi ý')}${scPauseHTML(l)}${learningStudioHTML(l)}${scReviewHTML(l)}
    <p class="ask-line">Có chỗ nào khó hiểu? <button type="button" data-ask="">Báo cho người viết</button> để bài được sửa rõ hơn.</p></section>`;
}
function askURL(l, sec) {
  const title = `[${l.num}${sec ? ' · mục ' + sec : ''}] Chỗ này khó hiểu`;
  const body = `Bài: ${l.num} · ${plainText(l.title)}\n${sec ? `Mục: ${sec}\n` : ''}Link: ${COURSE_PAGE}${routeOf(l, sec)}\n\nMình vướng ở chỗ:\n\n`;
  return `${COURSE_ISSUES}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
function toast(text) {
  let t = document.getElementById('toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.textContent = text; t.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
}
async function copyLink(l, sec) {
  const url = location.href.split('#')[0] + routeOf(l, sec);
  try { await navigator.clipboard.writeText(url); toast('Đã chép link tới mục ' + sec); } catch (e) { prompt('Chép link này:', url); }
}
function bindHeadingTools(root, l) {
  root.querySelectorAll('h3.sec').forEach(h => {
    const sec = h.querySelector('.idx')?.textContent; if (!sec) return;
    h.insertAdjacentHTML('beforeend', `<span class="htools"><button type="button" data-copy="${sec}" aria-label="Chép link tới mục ${sec}" title="Chép link tới mục này">#</button><button type="button" data-ask="${sec}" aria-label="Báo mục ${sec} khó hiểu" title="Chỗ này khó hiểu">?</button></span>`);
  });
  root.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => { routeWrite(l, b.dataset.copy, 'replace'); copyLink(l, b.dataset.copy); }));
  root.querySelectorAll('[data-ask]').forEach(b => b.addEventListener('click', () => window.open(askURL(l, b.dataset.ask), '_blank', 'noopener')));
}

/* ---------- coming back ---------- */
function resumePoint() {
  const last = lastPlace(); if (!last && !completedLearningCount()) return null;
  const open = l => LEARNING_SET.has(l.id) && !progress.has(l.id), at = last ? LESSONS.findIndex(l => l.id === last.id) : -1, fresh = at < 0 || !open(LESSONS[at]);
  const ids = pathIds(), pool = ids ? ids.map(id => LESSONS.find(l => l.id === id)) : LESSONS.filter(l => !l.hero && !l.glossary);
  const lesson = fresh ? pool.find(l => LESSONS.indexOf(l) > at && open(l)) || pool.find(open) || LESSONS[at] || pool[0] : LESSONS[at];
  const wrong = LEARNING_IDS.map(id => ({id, num: LESSONS.find(l => l.id === id).num, count: progress.has(id) ? quizState(id).wrong.length : 0})).find(x => x.count) || {count: 0};
  return {lesson, fresh, y: fresh || !last ? 0 : last.y, wrong};
}

/* ---------- search ---------- */
const foldText = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
let searchIndex = null;
function buildSearch() {
  const skip = new Set(['quiz', 'code', 'run', 'fade', 'reflist', 'frameworkmap', 'anim', 'play', 'conceptlab', 'viz', 'fig']);
  const text = v => typeof v === 'string' ? v.replace(/<[^>]+>/g, ' ') : Array.isArray(v) ? v.map(text).join(' ') : v && typeof v === 'object' ? Object.entries(v).map(([k, x]) => k === 't' || k === 'idx' ? '' : text(x)).join(' ') : '';
  const pad = s => ' ' + foldText(s) + ' ';
  const lessons = LESSONS.filter(l => !l.hero && !l.glossary).map(l => {
    const secs = [{sec: '', head: '', body: ''}];
    for (const b of l.blocks) if (b.t === 'h3') secs.push({sec: b.idx, name: b.x, head: pad(b.x), body: ''}); else if (!skip.has(b.t)) secs[secs.length - 1].body += ' ' + text(b);
    if (searchTextV5) secs.forEach((s, i) => { s.body = searchTextV5[l.id][i]; }); else for (const s of secs) s.body = pad(s.body);
    return {l, num: foldText(l.num), title: pad(l.title + ' ' + l.short), lede: pad(l.lede || ''), group: pad(l.group), secs};
  });
  return {lessons, terms: GLOSSARY.map(([t, en, d]) => ({t, en, d, key: pad(t + ' ' + (en === '—' ? '' : en))}))};
}
function searchVariants(q) {
  const out = [q], padded = ` ${q} `;
  for (const group of SEARCH_WORDS_V5) { const words = group.map(foldText), hit = words.filter(w => padded.includes(` ${w} `)).sort((a, b) => b.length - a.length)[0]; if (hit) for (const w of words) if (w !== hit) out.push(padded.replace(` ${hit} `, ` ${w} `).trim()); }
  return [...new Set(out)].slice(0, 8);
}
function searchCourse(query) {
  searchIndex = searchIndex || buildSearch();
  const q = foldText(query); if (!q) return {lessons: [], terms: []};
  const count = (s, w) => s.split(w).length - 1, best = new Map();
  const variants = searchVariants(q);
  variants.forEach((v, n) => {
    const words = v.split(' '), end = v.length < 3 ? ' ' : '', phrase = ' ' + v + end, tokens = words.map(w => ' ' + w + (w.length < 3 ? ' ' : ''));
    for (const x of searchIndex.lessons) {
      const all = x.title + x.lede + x.group, inBody = t => x.secs.some(s => s.head.includes(t) || s.body.includes(t));
      let score = x.num === v ? 1000 : 0;
      if (!score && !tokens.every(t => all.includes(t) || inBody(t))) continue;
      for (const t of tokens) score += (x.title.includes(t) ? 10 : 0) + (x.lede.includes(t) ? 3 : 0) + (x.group.includes(t) ? 3 : 0);
      if (x.title.includes(phrase)) score += 26 + 60 / x.title.length; if (x.title.startsWith(phrase)) score += 12; if (x.lede.includes(phrase)) score += 5;
      let top = null, topScore = 0, uses = 0;
      for (const s of x.secs) {
        const c = count(s.body, phrase); uses += c;
        const p = (s.head.includes(phrase) ? 12 : 0) + tokens.reduce((a, t) => a + (s.head.includes(t) ? 4 : 0) + Math.log2(1 + count(s.body, t)), 0) + 2 * Math.log2(1 + c);
        if (s.sec && p > topScore) { top = s; topScore = p; }
      }
      score += Math.min(18, topScore) + Math.min(14, 2.4 * Math.log2(1 + uses));
      // All the words are there but never side by side: usually a different subject.
      if (words.length > 1 && score < 1000 && !uses && !(x.title + x.lede).includes(phrase) && !x.secs.some(s => s.head.includes(phrase))) score *= .55;
      if (n) score *= .92;
      const old = best.get(x); if (!old || old.score < score) best.set(x, {l: x.l, score, sec: score < 1000 && topScore > 3 ? top : null});
    }
  });
  const lessons = [...best.values()].sort((a, b) => b.score - a.score).slice(0, 8);
  const terms = searchIndex.terms.filter(t => variants.some(v => t.key.includes(' ' + v))).slice(0, 2);
  return {lessons, terms};
}
function openSearch() {
  let box = document.getElementById('finder');
  if (!box) {
    box = document.createElement('dialog'); box.id = 'finder'; box.setAttribute('aria-label', 'Tìm trong khóa học');
    box.innerHTML = `<div class="fd-bar"><input type="text" id="fd-in" role="combobox" aria-expanded="false" aria-controls="fd-list" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="Tìm bài, mã bài hoặc khái niệm" placeholder="Tên bài, mã bài hoặc khái niệm"><button type="button" data-close>Đóng</button></div><div id="fd-list" role="listbox" aria-label="Kết quả"></div><p class="fd-note" role="status"></p>`;
    document.body.append(box);
    const input = box.querySelector('input'), list = box.querySelector('#fd-list'), note = box.querySelector('.fd-note'); let at = 0, timer = 0;
    const rows = () => [...list.querySelectorAll('[role=option]')];
    const mark = i => { const all = rows(); if (!all.length) { input.removeAttribute('aria-activedescendant'); return; } at = (i + all.length) % all.length; all.forEach((r, k) => r.setAttribute('aria-selected', String(k === at))); input.setAttribute('aria-activedescendant', all[at].id); all[at].scrollIntoView({block: 'nearest'}); };
    const show = () => {
      clearTimeout(timer); timer = 0;
      const r = searchCourse(input.value);
      list.innerHTML = r.lessons.map(({l, sec}, i) => `<div role="option" id="fd-${i}" data-id="${l.id}" data-sec="${sec ? sec.sec : ''}"><b>${l.num}</b><span><strong>${plainText(l.title)}</strong>${sec ? `<small>${sec.sec} · ${plainText(sec.name)}</small>` : ''}<i>${l.group}</i></span></div>`).join('')
        + r.terms.map((t, i) => `<div role="option" id="fd-t${i}" data-term="${lsEsc(t.t)}"><b>Từ</b><span><strong>${lsEsc(plainText(t.t))}</strong><small>${lsEsc(plainText(t.d))}</small><i>Bảng thuật ngữ</i></span></div>`).join('');
      input.setAttribute('aria-expanded', String(!!rows().length));
      note.textContent = !input.value.trim() ? 'Gõ không dấu cũng được. Thử: gae, clip ppo, chung cat, R4.' : rows().length ? '' : 'Chưa thấy bài nào. Thử từ ngắn hơn, hoặc tên tiếng Anh của khái niệm.';
      mark(0);
    };
    const pick = row => { if (!row) return; box.close(); closeNav(); if (row.dataset.term) { goTo(LESSONS.findIndex(l => l.glossary)); const g = document.getElementById('gsearch'); g.value = row.dataset.term; g.dispatchEvent(new Event('input')); } else journeyGo(row.dataset.id, row.dataset.sec, false); };
    input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(show, 90); });
    input.addEventListener('keydown', e => { if (e.isComposing) return; if (e.key === 'ArrowDown') { e.preventDefault(); mark(at + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); mark(at - 1); } else if (e.key === 'Enter') { e.preventDefault(); if (timer) show(); pick(rows()[at]); } });
    list.addEventListener('click', e => pick(e.target.closest('[role=option]')));
    box.addEventListener('click', e => { if (e.target === box || e.target.closest('[data-close]')) box.close(); });
    box.addEventListener('refresh', show);
  }
  if (CHUNKS_V5 && !searchTextV5) loadFile(CHUNKS_V5.search).then(() => { if (box.open) box.dispatchEvent(new Event('refresh')); }, () => {});
  if (!box.open) box.showModal();
  const input = box.querySelector('input'); input.focus(); input.select(); box.dispatchEvent(new Event('refresh'));
}

/* ---------- keyboard, theme, printing ---------- */
function showThemeSign() {
  const night = document.documentElement.dataset.theme === 'night';
  for (const id of ['themeBtn', 'themeBtnM']) { const b = document.getElementById(id); if (b) { b.textContent = night ? '☾' : '☀'; b.setAttribute('aria-label', night ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'); } }
}
function quizInView() {
  const near = document.activeElement?.closest?.('#content .q'); if (near) return near;
  return [...document.querySelectorAll('#content .q:not(.answered)')].find(q => { const r = q.getBoundingClientRect(); return r.top > -40 && r.top < innerHeight * .75; });
}
function readerKeys(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.isComposing || document.querySelector('dialog[open],.auth-modal.show,#docpanel.show')) return;
  const t = e.target, on = s => !!t.closest && !!t.closest(s);
  if (on('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea,select,[contenteditable]')) return;
  if (e.key === '/') { e.preventDefault(); openSearch(); return; }
  if (on('.anim,.play,.viz,.kldemo,[class*=clab],[role=slider],input,pre')) return;
  if (/^[1-4]$/.test(e.key)) { const q = quizInView(), o = q && q.querySelectorAll('.opt')[e.key - 1]; if (o) { e.preventDefault(); o.click(); } return; }
  if (!viewV5 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { const l = stepLesson(e.key === 'ArrowRight' ? 1 : -1); if (l) { e.preventDefault(); goTo(LESSONS.indexOf(l)); } }
}
function initReader() {
  showThemeSign();
  for (const [sel, label] of [['.hamb', 'Mở menu'], ['#authBtnM', 'Tài khoản'], ['#themeBtn', ''], ['#themeBtnM', ''], ['.reset-link', '']]) {
    const b = document.querySelector(sel); if (!b) continue;
    b.setAttribute('role', 'button'); b.tabIndex = 0; if (label) b.setAttribute('aria-label', label);
    b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.click(); } });
  }
  document.getElementById('authBtnM').insertAdjacentHTML('beforebegin', '<button type="button" class="tbtn" data-open-search aria-label="Tìm trong khóa học"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg></button>');
  // The public page has no accounts; a sign-in button there leads nowhere.
  if (!Auth.online) for (const id of ['authBtnM', 'authStatus']) document.getElementById(id).hidden = true;
  document.body.insertAdjacentHTML('afterbegin', '<button type="button" class="skip">Tới nội dung bài</button>');
  document.querySelector('.skip').addEventListener('click', () => { const c = document.querySelector('#content h1,#content h2'); c.tabIndex = -1; c.focus(); });
  document.addEventListener('click', e => { if (e.target.closest('[data-open-search]')) openSearch(); });
  document.addEventListener('keydown', readerKeys);
  for (const t of ['wheel', 'touchmove', 'pointerdown', 'keydown']) window.addEventListener(t, () => { heldScroll = null; }, {passive: true});
  window.addEventListener('scroll', () => { if (!scrollTimer) scrollTimer = setTimeout(keepScroll, 500); }, {passive: true});
  window.addEventListener('pagehide', keepScroll);
  window.addEventListener('popstate', e => {
    clearTimeout(scrollTimer); scrollTimer = 0;
    const r = routeRead(); if (!r) return;
    if (r.view) { viewV5 = r.view; renderLesson(); return; }
    if (viewV5 || r.i !== current) { viewV5 = null; current = r.i; renderLesson(); Store.save(); }
    const y = e.state && e.state.y; holdScroll(r.sec && !y ? {sec: r.sec} : {y});
  });
  initStudy();
  initOffline();
  if (document.fonts) document.fonts.ready.then(settleScroll);
  let closed = [], folds = [], theme = '';
  window.addEventListener('beforeprint', () => { closed = [...document.querySelectorAll('#content details:not([open])')]; closed.forEach(d => { d.open = true; }); folds = [...document.querySelectorAll('#content .deep-in[hidden], #content .sum-wrap[hidden]')]; folds.forEach(d => d.removeAttribute('hidden')); theme = document.documentElement.dataset.theme; document.documentElement.dataset.theme = 'day'; });
  window.addEventListener('afterprint', () => { closed.forEach(d => { d.open = false; }); folds.forEach(d => d.setAttribute('hidden', 'until-found')); document.documentElement.dataset.theme = theme; });
}

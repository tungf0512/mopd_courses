/* The thread between lessons: where we come from, what today adds, where it goes. */
{
  const lookup = new Map(LESSONS.map(l => [l.id, l]));
  // A scene of the lesson's own closes the section that taught its idea; the playground of that section comes after it.
  for (const [id, uses] of Object.entries(JOURNEY_V5.scenes)) {
    const lesson = lookup.get(id); if (!lesson) throw new Error('Scene without a lesson: ' + id);
    for (const use of uses) {
      const head = lesson.blocks.findIndex(b => b.t === 'h3' && b.idx === use.at);
      if (head < 0) throw new Error(`Scene ${use.scene}: no section ${use.at} in ${id}`);
      let end = head + 1; while (end < lesson.blocks.length && !['h3', 'summary', 'quiz', 'reflist', 'play'].includes(lesson.blocks[end].t)) end++;
      lesson.blocks.splice(end, 0, use);
    }
  }
  for (const [id, uses] of Object.entries(JOURNEY_V5.plays)) {
    const lesson = lookup.get(id); if (!lesson) throw new Error('Playground without a lesson: ' + id);
    for (const use of uses) {
      const head = lesson.blocks.findIndex(b => b.t === 'h3' && b.idx === use.at);
      if (head < 0) throw new Error(`Playground ${use.play}: no section ${use.at} in ${id}`);
      let end = head + 1; while (end < lesson.blocks.length && !['h3', 'summary', 'quiz', 'reflist', 'play'].includes(lesson.blocks[end].t)) end++;
      lesson.blocks.splice(end, 0, use);
    }
  }
  for (const [id, b] of Object.entries(JOURNEY_V5.bridges)) for (const other of [id, ...b.from, ...(b.to ? [b.to] : [])]) if (!lookup.has(other)) throw new Error(`Bridge ${id}: unknown lesson ${other}`);
}
const JOURNEY_CODES = new Map(LESSONS.filter(l => l.num).map(l => [String(l.num), l]));
let journeyBack = null;
function journeyNode(l, kind) {
  return `<${kind === 'now' ? 'span' : 'button type="button"'} class="jn ${kind}" ${kind === 'now' ? 'aria-current="page"' : `data-go-lesson="${l.id}"`}><b>${l.num}</b><span>${l.short}</span></${kind === 'now' ? 'span' : 'button'}>`;
}
function journeyChapter(l) { return LESSONS.filter(x => x.group === l.group && !x.hero && !x.glossary); }
function journeyMap(l, list) {
  return `<ol class="jmap">${list.map(x => { const b = JOURNEY_V5.bridges[x.id]; return `<li class="${x.id === l.id ? 'here' : ''}${progress.has(x.id) ? ' done' : ''}"><button type="button" data-go-lesson="${x.id}"${x.id === l.id ? ' aria-current="page"' : ''}><b>${x.num}</b><span>${x.short}${b && b.role ? `<small>${b.role}</small>` : ''}</span></button></li>`; }).join('')}</ol>`;
}
function journeyStartHTML(l) {
  const b = JOURNEY_V5.bridges[l.id]; if (!b) return '';
  const find = id => LESSONS.find(x => x.id === id);
  // Lessons still ahead in the menu first, then the others in order, so the closest one touches this lesson.
  const here = LESSONS.indexOf(l), at = x => { const i = LESSONS.indexOf(x); return i > here ? i - LESSONS.length : i; }, from = b.from.map(find).sort((x, y) => at(x) - at(y));
  const follow = nextLesson(l), path = [...from.map(x => journeyNode(x, 'past')), journeyNode(l, 'now'), ...(follow ? [journeyNode(follow, 'next')] : [])].join('<i class="jarrow" aria-hidden="true"></i>');
  // Some chapters sit early in the menu but lean on a later one. Say so, instead of pretending it was read.
  const ahead = from.filter(x => LESSONS.indexOf(x) > here && !progress.has(x.id)).map(x => `<a href="#" class="lc" data-go-lesson="${x.id}">${x.num}</a>`);
  const note = ahead.length ? `<p class="jahead">${ahead.join(' và ')} nằm ở phần sau của menu. Nếu chưa học, bạn nên ghé qua trước; nút ở góc trang sẽ đưa bạn quay lại đây.</p>` : '';
  return `<section class="journey" aria-label="Mạch bài"><div class="jpath">${path}</div>${note}<p class="jstart">${b.start}</p>
    <details class="jrecall"><summary><b>${ahead.length ? 'Cần nhớ trước khi vào bài' : 'Nhớ lại bài trước'}.</b> ${b.recall.q}</summary><p>${b.recall.a}</p></details></section>`;
}
/* Lesson codes in the text (R7, KD3.2) become links with a short preview. */
function journeyLinks(root, l) {
  const re = /(^|[^\w$\\.\-–/])((?:[Bb]ài |[Mm]ục |[Cc]hương )?)([A-Z]{1,3}\d{0,2}|\d{1,2})(\.\d{1,2})?(?![\w\-]|,\d)/g;
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {acceptNode: n => {
    const p = n.parentElement; if (!/[A-Z]|[Bb]ài \d/.test(n.data) || p.closest('a,button,code,pre,svg,textarea,select,option,label,summary,h2,h3,.katex,.mathdeep .md-tex,.formula,.anim-mount,.play-mount,.clab-mount,.viz,.fw-map,.quiz,.eyebrow,.reflist,.roadmap,.journey .jpath,.jmap,table')) return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT; }});
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const loose = !!n.parentElement.closest('.mn-col,.jstart'), text = n.data; let out = null, last = 0, m; re.lastIndex = 0;
    const inMath = i => (text.slice(0, i).split('$').length - 1) % 2 === 1;
    while ((m = re.exec(text))) {
      const [all, lead, word, code, sec] = m, target = JOURNEY_CODES.get(code), start = m.index + lead.length;
      if (!target || inMath(start) || (target.id === l.id && !sec)) continue;
      const number = /^\d/.test(code), single = /^[A-Z]\d/.test(code);
      if (number && !/^[Bb]ài|^[Cc]hương/.test(word)) continue;
      if (!number && single && !word && !sec && !loose) continue;
      if (/^[A-Z]+$/.test(code) && !loose) continue;
      if (/DeepSeek[ -]$/.test(text.slice(0, start))) continue;
      out = out || document.createDocumentFragment(); out.append(text.slice(last, start));
      const a = document.createElement('a'); a.href = '#'; a.className = 'lc'; a.dataset.goLesson = target.id; if (sec) a.dataset.sec = code + sec; a.textContent = word + code + (sec || ''); out.append(a); last = start + word.length + code.length + (sec || '').length;
      re.lastIndex = last;
    }
    if (out) { out.append(text.slice(last)); n.replaceWith(out); }
  }
}
function journeyGo(id, sec, from) {
  const back = {i: current, view: viewV5, y: window.scrollY || 0, num: LESSONS[current].num, short: LESSONS[current].short};
  if (viewV5 || LESSONS[current].id !== id) goTo(LESSONS.findIndex(x => x.id === id)); else from = false;
  if (sec) { routeWrite(LESSONS[current], sec, 'replace'); routeSection(sec); }
  if (from) { journeyBack = back; let pill = document.getElementById('jback'); if (!pill) { pill = document.createElement('button'); pill.id = 'jback'; pill.type = 'button'; document.body.append(pill); pill.addEventListener('click', () => { const b = journeyBack; journeyBack = null; pill.hidden = true; if (b.view) openView(b.view.name, b.view.arg); else goTo(b.i); setTimeout(() => window.scrollTo(0, b.y), 60); }); }
    pill.hidden = false; pill.textContent = back.view ? `↩ Quay lại ${viewTitle(back.view)}` : `↩ Quay lại ${back.num} · ${ANIM_V5.plain(back.short)}`; }
}
function bindJourneyV5(root, l) {
  const pill = document.getElementById('jback'); if (pill) pill.hidden = true;
  root.querySelectorAll('p,li,.mn-why,.box-body,.jstart').forEach(n => { if (!n.dataset.lc && !n.parentElement.closest('[data-lc]')) { n.dataset.lc = '1'; journeyLinks(n, l); } });
  let tip = document.getElementById('jtip'); if (!tip) { tip = document.createElement('div'); tip.id = 'jtip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.append(tip); }
  tip.hidden = true;
  // Real addresses, so a lesson link can be copied or opened in a new tab.
  root.querySelectorAll('a[data-go-lesson]').forEach(a => { a.href = routeOf(LESSONS.find(x => x.id === a.dataset.goLesson), a.dataset.sec); });
  const show = a => { const x = LESSONS.find(q => q.id === a.dataset.goLesson), r = a.getBoundingClientRect(); const d = document.createElement('div'); d.innerHTML = x.lede || ''; tip.innerHTML = `<b>${x.num} · ${x.title}</b><span>${STAGE_V5.math(d.textContent)}</span>`; tip.hidden = false;
    const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left)) + 'px'; tip.style.top = (r.top > h + 14 ? r.top - h - 8 : r.bottom + 8) + 'px'; };
  root.querySelectorAll('a.lc').forEach(a => { a.addEventListener('pointerenter', ev => { if (ev.pointerType !== 'touch') show(a); }); a.addEventListener('focus', () => show(a)); ['pointerleave', 'blur'].forEach(t => a.addEventListener(t, () => { tip.hidden = true; })); });
  if (!root.dataset.journey) { root.dataset.journey = '1'; root.addEventListener('click', ev => { const a = ev.target.closest('[data-go-lesson]'); if (!a || (a.matches('a') && (ev.metaKey || ev.ctrlKey || ev.shiftKey))) return; ev.preventDefault(); tip.hidden = true; journeyGo(a.dataset.goLesson, a.dataset.sec, a.matches('.lc,.past')); }); }
}

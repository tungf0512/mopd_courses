/* ---------- before the summary: write the main ideas down first ----------
   localStorage mopd_recall_v5 = {lesson: {text, open: shown the summary, got: [summary lines the reader had]}} */
const RECALL_KEY = 'mopd_recall_v5';
function recallRead(id) { try { return (JSON.parse(localStorage.getItem(RECALL_KEY)) || {})[id] || {}; } catch (e) { return {}; } }
function recallSave(id, change) {
  try { const all = JSON.parse(localStorage.getItem(RECALL_KEY)) || {}; all[id] = {...all[id], ...change}; localStorage.setItem(RECALL_KEY, JSON.stringify(all)); } catch (e) {}
}
function recallGotText(n, of) { return `Bạn đã tự nhớ ra ${n} trên ${of} ý.${n < of ? ' Những ý chưa đánh dấu là chỗ nên đọc lại trước khi sang bài sau.' : ' Bài này đã nằm trong đầu bạn rồi.'}`; }
function bindRecall(root, l) {
  const box = root.querySelector('.recall'); if (!box) return;
  const sum = box.nextElementSibling, area = box.querySelector('textarea'), state = recallRead(l.id);
  const items = [...sum.querySelectorAll('li')], say = box.querySelector('.recall-got');
  const count = () => { say.textContent = recallGotText(items.filter(li => li.querySelector('input').checked).length, items.length); };
  items.forEach((li, i) => {
    li.insertAdjacentHTML('beforeend', `<label class="recall-mark"><input type="checkbox"${(state.got || []).includes(i) ? ' checked' : ''}> Mình đã viết ý này</label>`);
    li.querySelector('input').addEventListener('change', () => { recallSave(l.id, {got: items.flatMap((x, k) => x.querySelector('input').checked ? [k] : [])}); count(); });
  });
  const open = (wrote) => {
    sum.hidden = false; box.classList.add('shown'); recallSave(l.id, {open: 1});
    box.querySelector('.bact').hidden = true;
    if (wrote) { box.querySelector('.recall-cmp').hidden = false; count(); }
  };
  area.value = state.text || '';
  area.addEventListener('input', () => recallSave(l.id, {text: area.value}));
  box.querySelector('[data-recall-show]').addEventListener('click', () => {
    if (!area.value.trim()) { area.focus(); box.querySelector('.recall-hint').hidden = false; return; }
    open(true); sum.scrollIntoView({block: 'nearest'});
  });
  box.querySelector('[data-recall-skip]').addEventListener('click', () => open(false));
  // Searching the page for a word of the summary opens it too.
  sum.addEventListener('beforematch', () => open(!!area.value.trim()));
  if (state.open) open(!!(state.text || '').trim());
}

/* ---------- worked examples that hide one more step each round ----------
   localStorage mopd_fade_v5 = {id: rounds done} */
const FADE_KEY = 'mopd_fade_v5';
function fadeDone(id) { try { return (JSON.parse(localStorage.getItem(FADE_KEY)) || {})[id] || 0; } catch (e) { return 0; } }
function fadeSave(id, n) { try { const all = JSON.parse(localStorage.getItem(FADE_KEY)) || {}; all[id] = Math.max(all[id] || 0, n); localStorage.setItem(FADE_KEY, JSON.stringify(all)); } catch (e) {} }
function fadeHTML(b) {
  return `<section class="fade" data-fade="${b.id}"><div class="fade-head"><span class="fade-k">Ví dụ mẫu rút dần</span><h4>${b.title}</h4></div><p class="fade-task">${b.task}</p><div class="fade-body"></div></section>`;
}
/* Round 0 shows every step; round r hides the first r steps of b.order. */
function fadeRound(box, b, round) {
  const hidden = new Set(b.order.slice(0, round)), body = box.querySelector('.fade-body'), last = round === b.order.length;
  const head = round === 0 ? `<p class="fade-say">Đọc từng bước và lý do của nó. Rồi thử lại với ${b.order.length > 1 ? 'một bước bị che, mỗi lần che thêm một bước' : 'một bước bị che'}.</p>`
    : `<p class="fade-say">Lần ${round} trên ${b.order.length}: ${hidden.size} bước bị che. Tự viết bước ấy ra giấy trước, rồi mới mở các lựa chọn.</p>`;
  body.innerHTML = head + `<ol class="fade-steps">${b.steps.map((s, i) => hidden.has(i)
    ? `<li class="fade-gap" data-step="${i}"><div class="fade-ask"><button type="button" data-think>Tôi đã nghĩ xong, cho tôi chọn</button></div><div class="fade-opts" hidden>${quizOrder({q: b.id + i, opts: [0, 1, 2]}, round).map(k => {
        const [x, why] = k === 0 ? [s.x, ''] : s.alts[k - 1];
        return `<button type="button" class="fade-opt" data-ok="${k === 0 ? 1 : 0}"><span class="fade-x">${x}</span>${why ? `<span class="fade-why" hidden>${why}</span>` : ''}</button>`; }).join('')}</div><p class="fade-r" hidden>${s.why}</p></li>`
    : `<li><span class="fade-x">${s.x}</span><span class="fade-r">${s.why}</span></li>`).join('')}</ol>
    <div class="bact fade-next" ${round === 0 ? '' : 'hidden'}>${round === 0 ? `<button type="button" class="go" data-round="1">Che một bước rồi thử</button>` : last ? `<p class="fade-end">Bạn đã tự đi qua cả ${b.order.length} bước khó nhất. Lần sau gặp phép biến đổi này, thử viết lại từ đầu trên giấy xem sao.</p><button type="button" data-round="0">Xem lại bản đầy đủ</button>` : `<button type="button" class="go" data-round="${round + 1}">Che thêm một bước</button>`}</div>`;
  body.querySelectorAll('[data-round]').forEach(x => x.addEventListener('click', () => { fadeRound(box, b, Number(x.dataset.round)); box.querySelector('.fade-say').scrollIntoView({block: 'nearest'}); }));
  body.querySelectorAll('.fade-gap').forEach(gap => {
    gap.querySelector('[data-think]').addEventListener('click', () => { gap.querySelector('.fade-ask').hidden = true; const o = gap.querySelector('.fade-opts'); o.hidden = false; o.querySelector('button').focus({preventScroll: true}); });
    gap.querySelectorAll('.fade-opt').forEach(o => o.addEventListener('click', () => {
      if (gap.classList.contains('done')) return;
      if (o.dataset.ok === '1') {
        gap.classList.add('done'); o.classList.add('correct');
        gap.querySelectorAll('.fade-opt:not(.correct)').forEach(x => { x.hidden = true; });
        gap.querySelector('.fade-r').hidden = false;
        if (!body.querySelector('.fade-gap:not(.done)')) { body.querySelector('.fade-next').hidden = false; fadeSave(b.id, round); }
      } else { o.classList.add('wrong'); o.disabled = true; o.querySelector('.fade-why').hidden = false; }
    }));
  });
  renderMathIn(body);
}
function bindFades(root, l) {
  for (const box of root.querySelectorAll('.fade')) { const b = l.blocks.find(x => x.t === 'fade' && x.id === box.dataset.fade); if (b) fadeRound(box, b, 0); }
}

/* ---------- "Chọn cách nào?": situations mixed from several chapters ---------- */
function chooseOf(id) { return STUDY_V5.choose.find(s => s.id === id); }
function chooseResult(set) { return quizScores['chon:' + set.id]?.stop || null; }
function chooseReady(set) { return set.needs.every(id => progress.has(id)); }
/* Pairs stay together; otherwise the order changes every attempt. */
function chooseItems(set, times) {
  const units = []; set.items.forEach((q, i) => { if (q.pair && units.length) units[units.length - 1].push(i); else units.push([i]); });
  const order = quizOrder({q: set.id, opts: units}, times);
  return order.flatMap(u => units[u]).map(i => ({q: set.items[i], key: `x:${set.id}:${quizKey(set.items[i])}`, at: set.items[i].at, turn: times, pair: set.items[i].pair}));
}
function startChoose(set) {
  const times = chooseResult(set)?.[3] || 0;
  startSession('chon', chooseItems(set, times), {set: set.id, finish() {
    const right = this.items.filter(it => it.right).length;
    quizScores['chon:' + set.id] = {q: {}, stop: [right, this.items.length, Date.now(), times + 1]};
    // What went wrong, or was only guessed, comes back in the daily review.
    for (const it of this.items) if (!it.right || it.sure === 0) { const book = quizScores[it.at[0]] = quizBook(it.at[0]); (book.r = book.r || {})[it.key] = [0, dayStart(1), book.r[it.key]?.[2] || 0]; }
    Store.save();
  }});
}
function chooseHTML(id) {
  const set = id && chooseOf(id), h = text => `<div class="eyebrow"><span class="dot"></span>Chọn cách nào?</div><h2 class="lesson-title" tabindex="-1">${text}</h2>`;
  if (!set) return h('Chọn cách nào?') + `<p class="lesson-lede">Trong một bài học, bạn luôn biết câu hỏi nói về bài đó. Ở đây thì không. Mỗi câu là một tình huống, lấy từ nhiều chương khác nhau, và việc đầu tiên là nhận ra nó cần công cụ nào. Đó cũng là điều bạn phải làm khi gặp bài toán thật.</p>
    <p>Vài câu đi thành cặp: hai tình huống giống hệt nhau, chỉ khác một chi tiết. Hãy tìm chi tiết đó trước khi chọn.</p>
    <ul class="ses-list">${STUDY_V5.choose.map(s => `<li><button type="button" class="link" data-view="chon" data-arg="${s.id}">${s.name}</button> <small>${chooseResult(s) ? `lần gần nhất đúng ${chooseResult(s)[0]} trên ${chooseResult(s)[1]}` : `${s.items.length} câu`}${chooseReady(s) ? '' : ` · nên học trước ${inWords(s.needs.filter(x => !progress.has(x)).map(x => lessonOf(x).num))}`}</small></li>`).join('')}</ul>`;
  const s = sessionV5?.kind === 'chon' && sessionV5.set === id ? sessionV5 : null;
  if (s && !s.over) return h(set.name) + '<div id="session"></div>';
  const need = set.needs.filter(x => !progress.has(x)), before = need.length ? ` Bộ này dùng kiến thức của ${inWords(need.map(x => `<button type="button" class="link" data-read="${x}">${lessonOf(x).num}</button>`))}, bạn chưa học các bài ấy. Vẫn làm được, bạn sẽ biết mình thiếu gì.` : '';
  if (!s) return h(set.name) + `<p class="lesson-lede">${set.about}</p><div class="box key"><p>${set.items.length} câu, không mở lại bài. Mỗi câu có lời giải ngay sau khi chọn.${before}${chooseResult(set) ? ` Lần gần nhất bạn đúng ${chooseResult(set)[0]} trên ${chooseResult(set)[1]} câu.` : ''}</p><div class="bact"><button type="button" class="go" data-choose="${id}">Bắt đầu</button></div></div>`;
  const right = s.items.filter(it => it.right).length, wrong = wrongPlaces(s.items);
  return h(set.name) + `<p class="lesson-lede">Bạn đúng ${right} trên ${s.items.length} câu. ${calibrationText(s.items.filter(it => it.sure !== undefined).map(it => [it.right, it.sure]))}</p>
    ${wrong.length ? `<p>Những câu chưa đúng hoặc chỉ đoán trúng sẽ quay lại trong phần Ôn hôm nay. Nếu còn vài phút, hãy đọc lại:</p>${placesHTML(wrong)}` : '<p>Bạn phân biệt được hết. Bộ khác đang chờ ở danh sách.</p>'}
    <div class="bact"><button type="button" class="go" data-view="chon">Các bộ khác</button><button type="button" data-choose="${id}">Làm lại theo thứ tự khác</button></div>`;
}
/* A card of a set lives in the book of the lesson it leads back to. */
function chooseCard(id, key, seen) {
  const [, set, k] = key.split(':'), q = chooseOf(set)?.items.find(x => quizKey(x) === k);
  return q && {q, key, lesson: id, at: q.at, turn: seen};
}
/* Once every lesson a set needs is learned, two of its situations join the daily review, so the mixing goes on there too. */
function choosePlan() {
  let planned = false;
  for (const set of STUDY_V5.choose) {
    if (!chooseReady(set) || quizScores['chon:' + set.id]?.planned) continue;
    const pick = chooseItems(set, 0).filter(it => !it.pair).slice(0, 2);
    for (const it of pick) { const book = quizScores[it.at[0]] = quizBook(it.at[0]); (book.r = book.r || {})[it.key] = book.r[it.key] || [0, dayStart(1), 0]; }
    quizScores['chon:' + set.id] = {...(quizScores['chon:' + set.id] || {q: {}}), planned: 1}; planned = true;
  }
  return planned;
}

/* ---------- two boxes for two readers: one slows down at the hardest step, one reaches across to another field ---------- */
const PACE_V5 = {slow: 'Chậm lại một nhịp', far: 'Nối rộng ra'};
function paceHTML(b) {
  return `<aside class="box pace pace-${b.t}"><div class="box-head"><span class="pace-k">${PACE_V5[b.t]}</span>${b.title ? `<span class="pace-t">${b.title}</span>` : ''}</div><div class="pace-b"><p>${b.x.split('<br><br>').join('</p><p>')}</p></div></aside>`;
}

/* Study pages: daily review (#/on), goal and placement (#/duong), checkpoints (#/tram/id), terms and symbols.
   Data comes from study_v5.py as STUDY_V5. */

/* ---------- pages that are not lessons ---------- */
let viewV5 = null, sessionV5 = null;
const VIEWS_V5 = {
  on: {title: () => 'Ôn hôm nay', html: reviewHTML},
  duong: {title: () => 'Đường học của bạn', html: pathHTML},
  tram: {title: arg => stopOf(arg)?.name || 'Trạm kiểm tra', html: stopHTML},
  chon: {title: arg => chooseOf(arg)?.name || 'Chọn cách nào?', html: chooseHTML},
  'du-an': {title: arg => Number(arg) ? projectName(Number(arg)) : 'Dự án', html: arg => projectHTML(arg)},
};
const lessonOf = id => LESSONS.find(l => l.id === id);
const viewTitle = v => VIEWS_V5[v.name].title(v.arg);
const secName = (id, sec) => lessonOf(id).blocks.find(b => b.t === 'h3' && b.idx === sec)?.x || '';
const readButton = ([id, sec], cls = 'link') => `<button type="button" class="${cls}" data-read="${id}" data-sec="${sec}">${sec || lessonOf(id).num}</button>`;
const inWords = list => list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + ' và ' + list[list.length - 1];
function openView(name, arg = '') {
  keepScroll();
  try { history.pushState({y: 0}, '', `#/${name}${arg ? '/' + arg : ''}`); } catch (e) {}
  viewV5 = {name, arg}; closeNav(); renderLesson();
  document.querySelector('#content h2')?.focus({preventScroll: true});
}
function renderView() {
  const root = document.getElementById('content'), title = viewTitle(viewV5);
  document.getElementById('topTitle').textContent = title;
  root.innerHTML = VIEWS_V5[viewV5.name].html(viewV5.arg);
  document.title = title + ' · Đài Quan Sát MOPD';
  window.scrollTo({top: 0, behavior: 'instant'});
  paintSession(); showSymbolButton(null); showContents(null); refreshProgressUI(); renderMath();
}
/* Repaint the page in place, for example after a choice. The reader keeps the keyboard focus on the title. */
function repaintView() { renderView(); document.querySelector('#content h2')?.focus({preventScroll: true}); }

/* ---------- one question at a time, shared by the three pages ----------
   item = {q, key, at: [lesson, section], turn, again?, pick?, right?, sure?}; pick is undefined until answered, -1 for "chưa biết" */
function startSession(kind, items, more = {}) { sessionV5 = {kind, items, at: 0, over: false, ...more}; }
function paintSession(focus) {
  const box = document.getElementById('session'), s = sessionV5; if (!box || !s) return;
  const it = s.items[s.at], answered = it.pick !== undefined, last = s.at === s.items.length - 1;
  box.innerHTML = `<div class="quiz session"><div class="ses-head"><span>Câu ${s.at + 1} trên ${s.items.length}</span><i class="ses-bar" aria-hidden="true"><b style="width:${100 * s.at / s.items.length}%"></b></i></div>
    ${it.again ? '<p class="ses-note">Câu này bạn vừa trả lời sai. Đọc kỹ rồi thử lại nhé.</p>' : it.pair ? '<p class="ses-note">Tình huống này giống hệt câu trước, chỉ khác một chi tiết. Tìm chi tiết ấy trước khi chọn.</p>' : ''}${questionHTML(it.q, quizOrder(it.q, it.turn), '', '')}
    ${it.pair ? `<div class="pair-note" ${answered ? '' : 'hidden'}><b>Hai câu vừa rồi khác nhau ở đâu?</b> ${it.pair}</div>` : ''}
    ${s.quiet ? `<div class="ses-foot">${s.at ? '<button type="button" class="link" data-ses="back">Quay lại câu trước</button>' : '<span></span>'}<button type="button" class="ses-skip" data-ses="skip">Tôi chưa biết</button></div>`
      : `<div class="ses-foot" ${answered ? '' : 'hidden'}><span class="ses-from">${it.at ? `Câu này lấy từ mục ${readButton(it.at)}` : ''}</span><button type="button" class="cta" data-ses="next">${last ? 'Xem kết quả' : 'Câu tiếp'}</button></div>`}</div>`;
  const q = box.querySelector('.q');
  if (answered && !s.quiet) showAnswer(q, it.pick, it.sure);
  if (answered && s.quiet) q.querySelector(`[data-oi="${it.pick}"]`)?.classList.add('picked');
  // The placement test only asks what the reader knows; how sure they are is asked everywhere else.
  if (s.quiet) q.querySelectorAll('.opt').forEach(o => o.addEventListener('click', () => { if (!o.classList.contains('locked')) sessionPick(Number(o.dataset.oi)); }));
  else bindPick(q, sessionPick);
  if (focus) { q.querySelector('.qtext').focus({preventScroll: true}); if (box.getBoundingClientRect().top < 0) box.scrollIntoView({block: 'start'}); }
}
function sessionPick(pick, sure) {
  const s = sessionV5, it = s.items[s.at];
  it.pick = pick; it.right = pick === it.q.a; if (sure !== undefined) it.sure = sure;
  if (s.quiet) { sessionStep(1); return; }
  s.grade?.(it);
  const box = document.getElementById('session'), foot = box.querySelector('.ses-foot'), next = foot.querySelector('[data-ses]');
  showAnswer(box.querySelector('.q'), pick, sure);
  const pair = box.querySelector('.pair-note'); if (pair) pair.hidden = false;
  // A wrong answer can add one more question at the end, so the words of the button are decided here.
  next.textContent = s.at === s.items.length - 1 ? 'Xem kết quả' : 'Câu tiếp';
  box.querySelector('.ses-head span').textContent = `Câu ${s.at + 1} trên ${s.items.length}`;
  foot.hidden = false; next.focus({preventScroll: true});
  const r = foot.getBoundingClientRect(); if (r.bottom > innerHeight) window.scrollBy({top: r.bottom - innerHeight + 24, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
}
function sessionStep(by) {
  const s = sessionV5; s.at += by;
  if (s.at < s.items.length) { paintSession(true); return; }
  s.at = s.items.length - 1; s.over = true; s.finish?.(); repaintView();
}
/* Sections to read again, each one once, in the order they came up. */
function wrongPlaces(items) { return [...new Map(items.filter(it => !it.again && !it.right).map(it => [it.at.join(), it.at])).values()]; }
function placesHTML(places) { return `<ul class="ses-list">${places.map(at => `<li>${readButton(at)} <span>${at[1] ? secName(...at) : lessonOf(at[0]).title}</span></li>`).join('')}</ul>`; }

/* ---------- daily review ----------
   quizScores[lesson].r = {card: [step, due, times seen]}; a card is a question of the lesson,
   "d:id" (a calculation with new numbers) or "c:stop:key" (a checkpoint question). */
const STEPS_V5 = [1, 3, 7, 14, 30], DAILY_V5 = 10, DAY_KEY = 'mopd_review_day';
function dayStart(plus = 0) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + plus); return d.getTime(); }
function reviewedToday() { try { const [day, n] = JSON.parse(localStorage.getItem(DAY_KEY)); return day === dayStart() ? n : 0; } catch (e) { return 0; } }
function planReview(id, due) {
  const book = quizScores[id] = quizBook(id), cards = book.r || (book.r = {});
  const need = r => !r ? 1 : !r[1] ? 3 : !r[0] || r[5] === 0 ? 2 : 0;
  const rows = quizItems(id).map(q => ({key: quizKey(q), need: need(book.q[quizKey(q)])})).sort((a, b) => b.need - a.need || textHash(a.key) - textHash(b.key));
  const drills = Object.keys(STUDY_V5.drills).filter(d => STUDY_V5.drills[d].at[0] === id), wrong = rows.filter(r => r.need > 1).map(r => r.key).slice(0, 3);
  const pick = drills.length ? ['d:' + drills[textHash(id + due) % drills.length]] : [];
  for (const key of [...new Set([...wrong, ...pick, ...rows.map(r => r.key)])].slice(0, 3)) if (!cards[key]) cards[key] = [0, due, 0];
  book.s = 1;
}
function reviewCard(id, key, seen) {
  if (key.startsWith('d:')) { const d = STUDY_V5.drills[key.slice(2)]; return d && {q: d.qs[seen % d.qs.length], key, lesson: id, at: d.at, turn: seen}; }
  if (key.startsWith('x:')) return chooseCard(id, key, seen);
  if (key.startsWith('c:')) { const [, stop, k] = key.split(':'), q = stopOf(stop)?.items.find(x => x.q && quizKey(x) === k); return q && {q, key, lesson: id, at: q.at, turn: seen}; }
  const q = quizItems(id).find(x => quizKey(x) === key);
  return q && {q, key, lesson: id, at: [id, q.sec || ''], turn: seen + 7};
}
/* Every scheduled card. Lessons finished before this page existed join in on the first visit. */
function reviewCards() {
  const list = []; let planned = choosePlan();
  for (const id of progress) if (LEARNING_SET.has(id) && !quizBook(id).s) { planReview(id, quizState(id).last >= dayStart() ? dayStart(1) : dayStart()); planned = true; }
  for (const id of LEARNING_IDS) {
    const cards = quizBook(id).r;
    for (const key in cards) if (reviewCard(id, key, 0)) list.push({id, key, step: cards[key][0], due: cards[key][1], seen: cards[key][2]}); else delete cards[key];
  }
  if (planned) Store.save();
  return list;
}
function reviewDue() { const now = Date.now(); return reviewCards().filter(c => c.due <= now); }
function reviewCount() { return Math.min(reviewDue().length, Math.max(0, DAILY_V5 - reviewedToday())); }
function reviewItems() {
  // Late compared with its own pause first: one day late after a one-day pause hurts more than after a month.
  const late = c => (dayStart() - c.due + DAY) / STEPS_V5[c.step];
  const pool = reviewDue().sort((a, b) => a.step === 0 && b.step === 0 ? a.due - b.due : late(b) - late(a)).slice(0, reviewCount()), out = [];
  // Neighbours come from different chapters when possible, so the topic does not give the method away.
  while (pool.length) { const last = out.length && lessonOf(out[out.length - 1].id).group, i = pool.findIndex(c => lessonOf(c.id).group !== last); out.push(pool.splice(Math.max(0, i), 1)[0]); }
  return out.map(c => reviewCard(c.id, c.key, c.seen));
}
const AGAIN_V5 = 3;
function reviewGrade(it) {
  // A wrong answer comes back later in the same round, until it is right or has come back three times.
  if (!it.right && (it.round || 0) < AGAIN_V5) sessionV5.items.push({...reviewCard(it.lesson, it.key, it.turn + 1), again: true, round: (it.round || 0) + 1});
  if (it.again) return;
  const book = quizBook(it.lesson), card = book.r[it.key]; if (!card) return;
  // A lucky guess keeps the card where it was; a wrong answer starts it again from one day.
  card[0] = !it.right ? 0 : it.sure === 0 ? card[0] : Math.min(card[0] + 1, STEPS_V5.length - 1); card[1] = dayStart(STEPS_V5[card[0]]); card[2]++;
  if (!/^[dcx]:/.test(it.key)) {
    const t = book.t && book.t[0] === dayStart() ? book.t : [dayStart(), 0, 0];
    book.t = [t[0], t[1] + (it.right && it.sure !== 0), t[2] + 1]; recallDay(book, book.t[1] >= book.t[2] * .8);
  }
  try { localStorage.setItem(DAY_KEY, JSON.stringify([dayStart(), reviewedToday() + 1])); } catch (e) {}
  Store.save(); refreshProgressUI();
}
function reviewPromise(id) {
  const n = Object.values(quizBook(id).r || {}).filter(c => c[1] === dayStart(1)).length;
  return n ? `Ngày mai có ${n} câu của bài này trong phần Ôn hôm nay.` : '';
}
function reviewNextText() {
  const cards = reviewCards(), due = cards.filter(c => c.due <= dayStart(1)).length;
  if (!cards.length) return '';
  if (due) return `Ngày mai có ${Math.min(due, DAILY_V5)} câu đang chờ bạn.`;
  return `Lượt ôn tiếp theo là ngày ${new Date(Math.min(...cards.map(c => c.due))).toLocaleDateString('vi-VN')}.`;
}
function reviewHTML() {
  const s = sessionV5?.kind === 'on' && sessionV5.day === dayStart() ? sessionV5 : null, title = '<h2 class="lesson-title" tabindex="-1">Ôn hôm nay</h2>';
  const own = LESSONS.filter(l => SC_STATE[l.id]?.due > 0 && SC_STATE[l.id].due <= Date.now());
  const mine = own.length ? `<h3 class="sec">Bài bạn tự hẹn ôn</h3><ul class="ses-list">${own.map(l => `<li><button type="button" class="link" data-read="${l.id}">${l.num}</button> <span>${l.title}</span></li>`).join('')}</ul>` : '';
  if (s?.over) {
    const first = s.items.filter(it => !it.again), right = first.filter(it => it.right).length, wrong = wrongPlaces(s.items), rest = reviewDue().length;
    const sure = calibrationText(first.filter(it => it.sure !== undefined).map(it => [it.right, it.sure]));
    return title + `<div class="box key"><p><b>Xong lượt hôm nay. Bạn đúng ${right} trên ${first.length} câu ngay lần đầu.</b>${sure ? ' ' + sure : ''}</p><p>${wrong.length ? 'Câu nào sai sẽ quay lại vào ngày mai. Nếu còn vài phút, hãy đọc lại:' : 'Câu nào nhớ được sẽ quay lại sau một khoảng dài hơn.'}</p>${wrong.length ? placesHTML(wrong) : ''}<p>${rest ? `Còn ${rest} câu nữa đã đến hạn. Cứ để dành cho hôm sau, mỗi ngày ${DAILY_V5} câu là đủ.` : reviewNextText()}</p><div class="bact">${resumeButton()}</div></div>${mine}`;
  }
  if (!s) {
    const own = [...new Set(reviewItems().filter(it => !/^[dc]:/.test(it.key)).map(it => it.lesson))].filter(id => !lessonReady(lessonOf(id)));
    if (own.length) {
      const still = () => viewV5?.name === 'on';
      whenReady(own, () => { if (still()) repaintView(); }, () => { const p = document.getElementById('waiting'); if (still() && p) p.textContent = 'Chưa tải được câu hỏi. Kiểm tra kết nối rồi mở lại trang này nhé.'; });
      return title + `<p class="dim" id="waiting" role="status">Đang lấy câu hỏi…</p>${mine}`;
    }
  }
  if (!s) { const items = reviewItems(); if (items.length) startSession('on', items, {day: dayStart(), grade: reviewGrade}); else sessionV5 = null; }
  if (sessionV5) return title + `<p class="lesson-lede">${sessionV5.items.filter(it => !it.again).length} câu, khoảng ${Math.max(1, Math.round(sessionV5.items.length * .35))} phút. Câu hỏi lấy từ những bài bạn đã học, và không nói trước thuộc bài nào: nhận ra cần dùng gì cũng là một phần của việc nhớ.</p><div id="session"></div>${mine}`;
  const done = reviewedToday();
  return title + `<div class="box key"><p><b>${done >= DAILY_V5 ? 'Hôm nay bạn đã ôn đủ rồi.' : done ? 'Bạn đã ôn xong phần hôm nay.' : completedLearningCount() ? 'Hôm nay chưa có câu nào đến hạn.' : 'Chưa có gì để ôn.'}</b></p><p>${completedLearningCount() ? reviewNextText() : 'Mỗi khi bạn trả lời hết câu hỏi của một bài, vài câu sẽ tự quay lại ở đây vào hôm sau, rồi thưa dần sau 3, 7, 14 và 30 ngày. Bạn không cần cài đặt gì.'}</p><div class="bact">${resumeButton()}</div></div>${mine}`;
}
function resumeButton() {
  const back = resumePoint(), l = back ? back.lesson : pathGoal() ? lessonOf(pathIds()[0]) : null;
  return l ? `<button type="button" class="go" data-read="${l.id}" data-stay="1">Học tiếp bài ${l.num}</button>` : '<button type="button" class="go" data-view="duong">Chọn đường học</button>';
}

/* ---------- the learner's path ----------
   localStorage mopd_path_v5 = {goal, skip: [lesson], whole: show the whole menu} */
const PATH_KEY = 'mopd_path_v5';
let pathState = null, pathStage = '';
function pathRead() {
  if (!pathState) {
    try { pathState = JSON.parse(localStorage.getItem(PATH_KEY)); } catch (e) {}
    pathState = {goal: '', skip: [], whole: false, ...(pathState && typeof pathState === 'object' ? pathState : {})};
    if (!Array.isArray(pathState.skip)) pathState.skip = [];
  }
  return pathState;
}
function pathSave(change) {
  Object.assign(pathRead(), change);
  try { localStorage.setItem(PATH_KEY, JSON.stringify(pathState)); } catch (e) {}
}
const wholeCourse = {id: 'all', name: 'Học hết từ đầu', about: 'Đi qua mọi bài theo thứ tự của menu.', targets: [], get path() { return LEARNING_IDS; }};
function goalOf(id) { return id === 'all' ? wholeCourse : STUDY_V5.goals.find(g => g.id === id) || null; }
function pathGoal() { return goalOf(pathRead().goal); }
/* Lessons to study, in menu order, without the ones the learner may skip. null when no goal is chosen. */
function pathIds() { const g = pathGoal(), skip = new Set(pathRead().skip); return g && g.path.filter(id => !skip.has(id)); }
function stepLesson(dir, from = current) {
  const ids = LESSONS[from].glossary ? null : pathIds(); if (!ids) return LESSONS[from + dir] || null;
  const on = new Set(ids); let i = from + dir;
  while (LESSONS[i] && !LESSONS[i].hero && !on.has(LESSONS[i].id)) i += dir;
  return LESSONS[i] || null;
}
/* The lesson that follows this one: the one the text leads to, or the next one on the learner's own path. */
function nextLesson(l) {
  const to = JOURNEY_V5.bridges[l.id]?.to, told = to ? lessonOf(to) : null, goal = pathGoal();
  if (!goal || (goal.id === 'all' && told && !pathRead().skip.includes(to))) return told;
  return stepLesson(1, LESSONS.indexOf(l));
}
function journeyEndHTML(l) {
  const b = JOURNEY_V5.bridges[l.id], stop = STUDY_V5.stops.find(s => s.after === l.id); if (!b && !stop && projectAfter(l.id) < 0) return '';
  const told = b?.to ? lessonOf(b.to) : null, next = nextLesson(l), goal = pathGoal();
  const card = n => `<button type="button" class="jgo" data-go-lesson="${n.id}"><span class="jgo-k">Bài ${n.num}</span><strong>${n.title}</strong><span class="jgo-l">${n.lede || ''}</span></button>`;
  const check = stop ? `<button type="button" class="jstop" data-view="tram" data-arg="${stop.id}"><b>Trạm kiểm tra: ${stop.name}</b><span>${stop.items.length} câu trộn cả chương, để biết mình còn hổng chỗ nào trước khi đi tiếp.</span></button>` : '';
  const step = projectAfter(l.id), project = step > 0 ? `<button type="button" class="jstop jproj" data-view="du-an" data-arg="${step}"><b>Dự án, chặng ${step}: ${PROJECT_V5[step].title}</b><span>Tự viết phần này bằng PyTorch rồi cho mô hình học thật trên máy của bạn. Khoảng ${PROJECT_V5[step].min} phút.</span></button>` : '';
  const role = n => JOURNEY_V5.bridges[n.id]?.role;
  const body = next === told || !goal ? `<p class="jlab">Từ bài này đi tiếp</p><p class="jstart">${b ? b.end : ''}</p>${check}${told ? card(told) : ''}`
    : next ? `<p class="jlab">Tiếp theo trên đường của bạn</p>${role(next) ? `<p class="jstart">${role(next)}.</p>` : ''}${check}${card(next)}${told && !goal.path.includes(told.id) ? `<p class="joff">Muốn rẽ ngang: menu cả khóa đi tiếp bằng <a href="#" class="lc" data-go-lesson="${told.id}">${told.num}</a>.</p>` : ''}`
      : `<p class="jlab">Cuối đường “${goal.name}”</p><p class="jstart">Bạn đã tới đích. Có thể chọn một đích khác, những bài đã học vẫn được tính.</p>${check}<button type="button" class="cta quiet" data-view="duong">Xem lại đường học</button>`;
  return `<section class="journey jend" aria-label="Đi tiếp">${body}${project}</section>`;
}
function pathHours(ids) { const h = ids.reduce((n, id) => n + lessonMinutes(lessonOf(id)) + lessonTimes(lessonOf(id)).code + quizItems(id).length * .7, 0) / 60; return h < 1 ? 'dưới 1 giờ' : `khoảng ${Math.round(h)} giờ`; }

/* ---------- goal, placement, overview: one page, four stages ---------- */
function placementGroups(goal) {
  return STUDY_V5.placement.map(g => ({...g, skips: g.skips.filter(id => goal.path.includes(id) && !goal.targets.includes(id))})).filter(g => g.skips.length);
}
function pathHTML() {
  const goal = pathGoal(), s = sessionV5?.kind === 'place' ? sessionV5 : null, h = text => `<h2 class="lesson-title" tabindex="-1">${text}</h2>`;
  if (goal && s && !s.over) return h('Bạn đã biết những gì rồi?') + `<p class="lesson-lede">Không tính điểm. Câu nào chưa biết thì cứ nói chưa biết, đoán mò chỉ làm bạn bị bỏ qua nhầm bài.</p><div id="session"></div><p class="view-foot"><button type="button" class="link" data-path="none">Bỏ qua, cho tôi học từ đầu</button></p>`;
  if (goal && pathStage === 'result' && s) return placementHTML(goal, s, h);
  if (goal && pathStage === 'ask') {
    const n = placementGroups(goal).reduce((sum, g) => sum + g.qs.length, 0);
    return h('Xem thử bạn bỏ qua được bài nào') + `<p class="lesson-lede">Đích của bạn: <b>${goal.name}</b>. Đường này có ${goal.path.length} bài.</p>
      <div class="box key"><p>Trả lời ${n} câu ngắn, mất chừng ${Math.round(n / 2)} phút. Phần nào bạn đã chắc thì khóa học đề nghị bỏ qua, phần nào còn yếu thì bắt đầu từ đó.</p>
      <div class="bact"><button type="button" class="go" data-path="test">Làm ${n} câu</button><button type="button" data-path="none">Bỏ qua, cho tôi học từ đầu</button></div></div>`;
  }
  if (goal && pathStage !== 'goal') return overviewHTML(goal, h);
  return h('Bạn muốn làm được gì?') + `<p class="lesson-lede">Chọn một đích, khóa học sẽ chỉ giữ lại những bài bạn cần để tới đó. Đổi lúc nào cũng được, và các bài khác vẫn mở được bình thường.</p>
    <div class="goals">${[...STUDY_V5.goals, wholeCourse].map(g => `<button type="button" class="goal" data-goal="${g.id}"${goal === g ? ' aria-current="true"' : ''}><b>${g.name}</b><span>${g.about}</span><small>${g.path.length} bài, ${pathHours(g.path)}</small></button>`).join('')}</div>`;
}
function placementHTML(goal, s, h) {
  const groups = placementGroups(goal).map(g => { const rows = s.items.filter(it => it.group === g.id); return {...g, rows, right: rows.filter(it => it.right).length}; });
  const sure = groups.filter(g => g.right === g.rows.length), weak = groups.filter(g => g.right < g.rows.length), skip = pathRead().skip, first = pathStart(), nums = ids => ids.map(id => lessonOf(id).num).join(', ');
  // With some parts known, the start is the first weak part. The introduction stays on offer.
  const start = lessonOf(sure.length && weak.flatMap(g => g.skips).filter(id => !skip.includes(id) && !progress.has(id)).sort((a, b) => goal.path.indexOf(a) - goal.path.indexOf(b))[0] || first.id);
  const verdict = !sure.length ? 'Chưa phần nào thật chắc, nên bạn cứ học từ đầu đường này. Bài nào thấy quen thì đọc lướt.'
    : `Bạn chắc phần ${inWords(sure.map(g => g.name))}, nên có thể bỏ qua ${sure.reduce((n, g) => n + g.skips.length, 0)} bài. ${weak.length ? `Phần ${inWords(weak.map(g => g.name))} thì nên học lại từ gốc.` : ''}`;
  return h('Điểm bắt đầu của bạn') + `<p class="lesson-lede">${verdict}</p>
    <div class="box key"><p>Hãy bắt đầu từ <b>${start.num} · ${start.title}</b></p>${first !== start ? `<p>Đường này mở đầu bằng bài ${readButton([first.id, ''])}, ${plainText(first.short)}. Chủ đề ấy còn lạ thì đọc bài đó trước.</p>` : ''}<div class="bact"><button type="button" class="go" data-read="${start.id}" data-stay="1">Vào bài ${start.num}</button><button type="button" data-path="overview">Xem cả đường</button></div></div>
    <h3 class="sec">Từng phần</h3><ul class="placed">${groups.map(g => `<li><span><b>${g.name}</b><small>đúng ${g.right} trên ${g.rows.length} câu</small></span><label><input type="checkbox" data-skip="${g.skips.join(' ')}"${g.skips.every(id => skip.includes(id)) ? ' checked' : ''}> Bỏ qua ${nums(g.skips)}</label></li>`).join('')}</ul>
    <details class="placed-more"><summary>Xem lời giải ${s.items.length} câu</summary><ol>${s.items.map(it => `<li><p>${it.q.q}</p><p>${it.right ? 'Bạn đúng' : it.pick < 0 ? 'Bạn chưa biết' : `Bạn chọn: ${it.q.opts[it.pick]}`}. Đáp án: <b>${it.q.opts[it.q.a]}</b></p>${it.q.why?.[it.pick] ? `<p>${it.q.why[it.pick].replace(/‹([A-D])›/g, (_, k) => `“${it.q.opts[k.charCodeAt(0) - 65]}”`)}</p>` : ''}<p class="dim">${it.q.exp} Đọc thêm ở ${readButton(it.at)}.</p></li>`).join('')}</ol></details>`;
}
function pathStart() { const ids = pathIds(); return lessonOf(ids.find(id => LEARNING_SET.has(id) && !progress.has(id)) || ids[0]); }
function overviewHTML(goal, h) {
  const skip = new Set(pathRead().skip), left = goal.path.filter(id => !skip.has(id) && !progress.has(id)), done = goal.path.filter(id => progress.has(id)).length, skipped = goal.path.filter(id => skip.has(id)).length, start = pathStart();
  const row = id => { const l = lessonOf(id), off = skip.has(id), stop = STUDY_V5.stops.find(s => s.after === id);
    return `<li class="${off ? 'off' : ''}"><button type="button" class="po-l" data-read="${id}" data-stay="1"><b>${l.num}</b><span>${l.title}</span><i class="nav-moon" data-level="${lessonLevel(id)}"></i>${lessonLevel(id) ? `<i class="sr">${LEVEL_NAMES[lessonLevel(id)]}</i>` : ''}</button>${off ? `<button type="button" class="link" data-unskip="${id}">Học lại</button>` : ''}</li>${stop ? `<li class="po-stop"><button type="button" class="link" data-view="tram" data-arg="${stop.id}">Trạm kiểm tra: ${stop.name}</button>${stopScore(stop)}</li>` : ''}${projectAfter(id) > 0 ? `<li class="po-stop"><button type="button" class="link" data-view="du-an" data-arg="${projectAfter(id)}">Dự án, chặng ${projectAfter(id)}: ${PROJECT_V5[projectAfter(id)].title}</button>${projectDone().has(projectAfter(id)) ? ' <small>xong</small>' : ''}</li>` : ''}`; };
  return h(goal.name) + `<p class="lesson-lede">${goal.about}</p><p class="po-sum">Đã học ${done} trên ${goal.path.length} bài${skipped ? `, bỏ qua ${skipped}` : ''}. ${left.length ? `Còn lại ${left.length} bài, ${pathHours(left)}.` : 'Bạn đã đi hết đường này.'}</p>
    <div class="bact">${left.length ? `<button type="button" class="go" data-read="${start.id}" data-stay="1">Học tiếp bài ${start.num}</button>` : ''}<button type="button" data-path="ask">${skipped ? 'Làm lại bài chẩn đoán' : 'Làm bài chẩn đoán'}</button><button type="button" data-path="goal">Đổi đích</button></div>
    ${goal.id === 'all' ? '<p>Bạn đang đi qua mọi bài, theo đúng thứ tự của menu bên trái.</p>' : `<ol class="po">${goal.path.map(row).join('')}</ol>`}`;
}
function startPlacement() {
  const goal = pathGoal();
  startSession('place', placementGroups(goal).flatMap(g => g.qs.map(q => ({q, key: quizKey(q), at: q.at, turn: 0, group: g.id}))), {quiet: true, finish() {
    const sure = placementGroups(goal).filter(g => this.items.filter(it => it.group === g.id).every(it => it.right));
    pathSave({skip: sure.flatMap(g => g.skips)}); pathStage = 'result'; buildNav();
  }});
}

/* ---------- checkpoints ---------- */
function stopOf(id) { return STUDY_V5.stops.find(s => s.id === id); }
function stopResult(stop) { return quizScores['stop:' + stop.id]?.stop || null; }
function stopScore(stop) { const r = stopResult(stop); return r ? ` <small>lần gần nhất đúng ${r[0]} trên ${r[1]}</small>` : ` <small>${stop.items.length} câu</small>`; }
function startStop(stop) {
  const times = stopResult(stop)?.[3] || 0;
  startSession('tram', stop.items.map(x => { const d = x.drill && STUDY_V5.drills[x.drill], q = d ? d.qs[times % d.qs.length] : x; return {q, key: d ? 'd:' + x.drill : `c:${stop.id}:${quizKey(x)}`, at: d ? d.at : x.at, turn: times}; }), {stop: stop.id, finish() {
    const right = this.items.filter(it => it.right).length;
    quizScores['stop:' + stop.id] = {q: {}, stop: [right, this.items.length, Date.now(), times + 1]};
    // What went wrong here comes back tomorrow, like any other question.
    for (const it of this.items) if (!it.right) { const book = quizScores[it.at[0]] = quizBook(it.at[0]); (book.r = book.r || {})[it.key] = [0, dayStart(1), book.r[it.key]?.[2] || 0]; }
    Store.save();
  }});
}
function stopHTML(id) {
  const stop = stopOf(id), h = text => `<div class="eyebrow"><span class="dot"></span>Trạm kiểm tra</div><h2 class="lesson-title" tabindex="-1">${text}</h2>`;
  if (!stop) return h('Năm trạm kiểm tra') + `<p class="lesson-lede">Mỗi trạm trộn câu hỏi của vài bài đi liền nhau. Trạm không khóa bài nào cả, bạn ghé lúc nào cũng được.</p><ul class="ses-list">${STUDY_V5.stops.map(s => `<li><button type="button" class="link" data-view="tram" data-arg="${s.id}">${s.name}</button>${stopScore(s)}</li>`).join('')}</ul>
    <p>Trạm hỏi trong phạm vi một chương. Muốn tập nhận ra nên dùng công cụ nào khi các chương trộn vào nhau, hãy thử <button type="button" class="link" data-view="chon">Chọn cách nào?</button></p>`;
  const s = sessionV5?.kind === 'tram' && sessionV5.stop === id ? sessionV5 : null;
  if (s && !s.over) return h(stop.name) + '<div id="session"></div>';
  if (!s) return h(stop.name) + `<p class="lesson-lede">${stop.about}</p><div class="box key"><p>Hãy làm mà không mở lại bài. Mỗi câu có lời giải ngay sau khi chọn, và cuối trạm bạn sẽ biết nên đọc lại đúng mục nào.${stopResult(stop) ? ` Lần gần nhất bạn đúng ${stopResult(stop)[0]} trên ${stopResult(stop)[1]} câu.` : ''}</p><div class="bact"><button type="button" class="go" data-stop="${id}">Bắt đầu</button></div></div>`;
  const right = s.items.filter(it => it.right).length, n = s.items.length, wrong = s.items.map((it, i) => ({...it, i})).filter(it => !it.right), passed = right >= n * .8;
  const skip = pathRead().skip, open = passed && pathGoal() ? stop.covers.filter(x => pathGoal().path.includes(x) && !progress.has(x) && !skip.includes(x)) : [];
  return h(stop.name) + `<p class="lesson-lede">Bạn đúng ${right} trên ${n} câu. ${!wrong.length ? 'Phần này bạn chắc rồi, đi tiếp thôi.' : passed ? 'Nền này đủ chắc để đi tiếp, chỉ còn vài chỗ cần đọc lại.' : 'Đọc lại vài mục dưới đây rồi quay lại, bạn sẽ thấy khác hẳn.'}</p>
    ${wrong.length ? `<ul class="ses-list">${wrong.map(it => `<li>Câu ${it.i + 1}: đọc lại ${readButton(it.at)} <span>${secName(...it.at)}</span></li>`).join('')}</ul><p>Các câu sai sẽ xuất hiện lại trong phần Ôn hôm nay từ ngày mai.</p>` : ''}
    ${open.length ? `<div class="box key"><p>Bạn chưa học ${inWords(open.map(x => lessonOf(x).num))} nhưng đã trả lời được phần lớn câu hỏi của phần này. Muốn bỏ qua không?</p><div class="bact"><button type="button" data-skipnow="${open.join(' ')}">Bỏ qua ${open.length} bài</button></div></div>` : ''}
    <div class="bact">${resumeButton()}<button type="button" data-stop="${id}">Làm lại với số khác</button></div>`;
}

/* ---------- terms: a tap shows the meaning ---------- */
let termPattern, termAt = null;
function termFind() {
  if (termPattern === undefined) {
    termAt = new Map(STUDY_V5.terms.flatMap(([name, also], i) => [name, ...also].map(w => [w.toLowerCase(), i])));
    const words = [...termAt.keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // Old browsers cannot look behind a match. They keep the glossary page.
    try { termPattern = new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${words.join('|')})(?![\\p{L}\\p{N}_-])`, 'giu'); } catch (e) { termPattern = null; }
  }
  return termPattern;
}
function markTerms(root, l) {
  const pattern = termFind(); if (!pattern) return;
  const off = 'a,button,code,pre,summary,h1,h2,h3,h4,svg,.katex,.formula,.meaning,.quiz,.anim,.play,.viz,.kldemo,.journey,.lpanel,.practice,.pager,.done-banner,.reflist,[class*=clab],[class*=fw],.eyebrow,.term,input,label,table';
  const first = new Map(), walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode; if (node.data.length < 3 || !node.parentElement.closest('p,li,.box-body') || node.parentElement.closest(off)) continue;
    // Formulas are still "$…$" here; a term inside one must stay untouched.
    const text = node.data.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$/g, m => ' '.repeat(m.length));
    for (const m of text.matchAll(pattern)) { const i = termAt.get(m[0].toLowerCase()); if (!first.has(i)) first.set(i, {i, node, at: m.index, size: m[0].length}); }
  }
  // Not the terms this lesson teaches, and at most twelve: the rarer ones need help more.
  const list = [...first.values()].filter(x => STUDY_V5.terms[x.i][2][0] !== l.id).sort((a, b) => STUDY_V5.terms[a.i][5] - STUDY_V5.terms[b.i][5]).slice(0, 12).sort((a, b) => b.at - a.at);
  for (const x of list) {
    const word = x.node.splitText(x.at); word.splitText(x.size);
    const span = document.createElement('span'); span.className = 'term'; span.dataset.term = x.i; span.tabIndex = 0; span.setAttribute('role', 'button'); span.setAttribute('aria-expanded', 'false');
    word.replaceWith(span); span.append(word);
  }
}
function closeTerm() {
  const box = document.getElementById('termpop'); if (!box || box.hidden) return false;
  box.hidden = true; document.querySelector('.term[aria-expanded=true]')?.setAttribute('aria-expanded', 'false'); return true;
}
function openTerm(el) {
  const same = el.getAttribute('aria-expanded') === 'true'; closeTerm(); if (same) return;
  let box = document.getElementById('termpop');
  if (!box) { box = document.createElement('div'); box.id = 'termpop'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Nghĩa của thuật ngữ'); document.body.append(box); }
  const [name, also, at, meaning, example] = STUDY_V5.terms[el.dataset.term], l = lessonOf(at[0]);
  box.innerHTML = `<p class="tp-n"><b>${name}</b>${also.length ? ` <span>${also.join(', ')}</span>` : ''}</p><p>${meaning}</p>${example ? `<p class="tp-e"><b>Ví dụ.</b> ${example}</p>` : ''}<p><button type="button" class="link" data-read="${at[0]}" data-sec="${at[1]}">Học kỹ ở ${at[1] || l.num} · ${plainText(l.short)}</button></p>`;
  box.hidden = false; renderMathIn(box); el.setAttribute('aria-expanded', 'true');
  const r = el.getClientRects()[0], w = box.offsetWidth, tall = box.offsetHeight, up = r.bottom + tall + 12 > innerHeight && r.top > tall + 70;
  box.style.left = Math.max(12, Math.min(document.documentElement.clientWidth - w - 12, r.left)) + 'px';
  box.style.top = scrollY + (up ? r.top - tall - 8 : r.bottom + 8) + 'px';
}

/* ---------- symbols of this lesson ---------- */
function showSymbolButton(l) {
  let b = document.getElementById('symBtn'); const box = document.getElementById('symbox'); if (box) box.hidden = true;
  if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'symBtn'; b.dataset.symbols = ''; b.textContent = 'Ký hiệu'; b.setAttribute('aria-expanded', 'false'); document.body.append(b); }
  b.hidden = !(l && STUDY_V5.symbols[l.id]); b.setAttribute('aria-expanded', 'false');
}
function toggleSymbols(show) {
  const b = document.getElementById('symBtn'); let box = document.getElementById('symbox');
  if (!box) { box = document.createElement('aside'); box.id = 'symbox'; box.hidden = true; box.setAttribute('aria-label', 'Ký hiệu trong bài này'); document.body.append(box); }
  const open = show === undefined ? box.hidden : show;
  if (open) {
    const l = LESSONS[current];
    box.innerHTML = `<div class="sy-h"><b>Ký hiệu trong bài ${l.num}</b><button type="button" data-symbols>Đóng</button></div><dl>${STUDY_V5.symbols[l.id].map(([sym, text, sec]) => `<div><dt>${sym}</dt><dd>${text} <button type="button" class="link" data-read="${l.id}" data-sec="${sec}" data-stay="1">${sec}</button></dd></div>`).join('')}</dl>`;
  }
  box.hidden = !open; if (open) renderMathIn(box); b.setAttribute('aria-expanded', String(open));
}

/* ---------- one listener for every button of these pages ---------- */
function initStudy() {
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-view],[data-read],[data-ses],[data-goal],[data-path],[data-stop],[data-choose],[data-unskip],[data-skipnow],[data-symbols],[data-menu],.term'), d = t?.dataset;
    if (!e.target.closest('#termpop') && !t?.matches('.term')) closeTerm();
    if (!t) return;
    if (t.matches('.term')) openTerm(t);
    else if ('symbols' in d) toggleSymbols();
    else if (d.read) { closeTerm(); if (innerWidth <= 920) toggleSymbolsOff(); journeyGo(d.read, d.sec, !d.stay); }
    else if (d.view) { if (d.view === 'duong') pathStage = ''; openView(d.view, d.arg); }
    else if (d.ses === 'next') sessionStep(1);
    else if (d.ses === 'back') sessionStep(-1);
    else if (d.ses === 'skip') sessionPick(-1);
    else if (d.goal) { pathSave({goal: d.goal, skip: [], whole: false}); sessionV5 = null; pathStage = 'ask'; buildNav(); repaintView(); }
    else if (d.path === 'test') { startPlacement(); repaintView(); }
    else if (d.path === 'none') { sessionV5 = null; pathStage = ''; pathSave({skip: []}); buildNav(); goTo(LESSONS.indexOf(pathStart())); }
    else if (d.path) { sessionV5 = null; pathStage = d.path; repaintView(); }
    else if (d.stop) { startStop(stopOf(d.stop)); repaintView(); }
    else if (d.choose) { startChoose(chooseOf(d.choose)); repaintView(); }
    else if (d.unskip) { pathSave({skip: pathRead().skip.filter(id => id !== d.unskip)}); buildNav(); const y = scrollY; repaintView(); window.scrollTo({top: y, behavior: 'instant'}); }
    else if (d.skipnow) { pathSave({skip: [...new Set([...pathRead().skip, ...d.skipnow.split(' ')])]}); buildNav(); toast('Đã bỏ qua. Bạn lấy lại được ở trang Đường học.'); repaintView(); }
    else if (d.menu) { pathSave({whole: d.menu === 'all'}); buildNav(); refreshProgressUI(); if (!viewV5) revealInMenu(LESSONS[current].id); }
  });
  document.addEventListener('change', e => {
    const ids = e.target.dataset?.skip?.split(' '); if (!ids) return;
    pathSave({skip: e.target.checked ? [...new Set([...pathRead().skip, ...ids])] : pathRead().skip.filter(id => !ids.includes(id))});
    buildNav(); const at = e.target.dataset.skip, y = scrollY; renderView(); window.scrollTo({top: y, behavior: 'instant'}); document.querySelector(`[data-skip="${at}"]`)?.focus({preventScroll: true});
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { const el = document.querySelector('.term[aria-expanded=true]'); if (closeTerm()) el?.focus({preventScroll: true}); else toggleSymbolsOff(); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.term')) { e.preventDefault(); openTerm(e.target); }
  });
}
function toggleSymbolsOff() { const box = document.getElementById('symbox'); if (box && !box.hidden) toggleSymbols(false); }

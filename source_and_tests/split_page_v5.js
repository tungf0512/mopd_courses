/* Lesson files. The published page starts with titles, sections and question keys only; split_v5.py puts the
   list of files in CHUNKS_V5 and gives every lesson the names it `needs`. On the one-file page it stays null. */
const CHUNKS_V5 = null;
const filesV5 = new Map(), hereV5 = new Set();
let searchTextV5 = null;
function loadFile(name) {
  if (!filesV5.has(name)) filesV5.set(name, new Promise((done, fail) => {
    const s = document.createElement('script'); s.src = 'v5/' + name;
    s.onload = () => { hereV5.add(name); done(); };
    s.onerror = () => { filesV5.delete(name); s.remove(); fail(new Error('Cannot load ' + name)); };
    document.head.append(s);
  }));
  return filesV5.get(name);
}
function addLessons(parts) { for (const id in parts) lessonOf(id).blocks = parts[id]; }
function addSearchText(parts) { searchTextV5 = parts; searchIndex = null; }
const lessonReady = l => !l.needs || l.needs.every(f => hereV5.has(f));
const loadLessons = ids => Promise.all([...new Set(ids.map(lessonOf).filter(l => l && !lessonReady(l)).flatMap(l => l.needs))].map(loadFile));
/* Runs fn now when the lessons are here, or as soon as they are. */
function whenReady(ids, fn, fail = () => {}) { if (ids.every(id => lessonReady(lessonOf(id)))) fn(); else loadLessons(ids).then(fn, fail); }
/* The title and the opening line are known already, so they stay in place while the rest arrives. */
function lessonWaitingHTML(l) {
  return `<div class="eyebrow"><span class="dot"></span>Bài ${l.num} · ${l.group}</div><h2 class="lesson-title" tabindex="-1">${l.title}</h2>${l.lede ? `<p class="lesson-lede">${l.lede}</p>` : ''}<p class="dim" id="waiting" role="status">Đang mở bài…</p>`;
}
function openWhenReady(l) {
  const still = () => !viewV5 && LESSONS[current] === l;
  loadLessons([l.id]).then(() => {
    if (!still()) return;
    const focused = document.activeElement?.matches?.('#content h2');
    renderLesson(); settleScroll(); if (focused) document.querySelector('#content h2')?.focus({preventScroll: true});
  }, () => {
    const p = document.getElementById('waiting'); if (!still() || !p) return;
    p.innerHTML = `Chưa tải được bài này. ${navigator.onLine === false ? 'Có vẻ bạn đang mất mạng, và bài này chưa từng được mở trên máy.' : 'Kiểm tra kết nối rồi thử lại nhé.'} <button type="button" class="link" data-retry>Thử lại</button>`;
    p.querySelector('[data-retry]').addEventListener('click', renderLesson);
  });
}
function prefetchNext(l) {
  if (!CHUNKS_V5 || l.hero || navigator.connection?.saveData) return;
  const go = () => { const n = nextLesson(l); if (n) loadLessons([n.id]).catch(() => {}); };
  if (window.requestIdleCallback) requestIdleCallback(go, {timeout: 4000}); else setTimeout(go, 1500);
}

/* ---------- learning without a connection ---------- */
const STORE_V5 = 'mopd-v5';
const canStore = () => !!CHUNKS_V5 && 'serviceWorker' in navigator && 'caches' in window && location.protocol.startsWith('http');
const pageURL = () => location.href.split(/[?#]/)[0];
const fileURL = name => new URL('v5/' + name, pageURL()).href;
/* Every file of the course except the page. A file cannot hold its own version, so this one is read from the page. */
const courseFiles = () => [document.querySelector('script[src^="v5/khoa-hoc"]').src, ...CHUNKS_V5.all.map(fileURL)];
async function initOffline() {
  if (!canStore()) return;
  try {
    await navigator.serviceWorker.register('sw.js');
    // Files of older versions of the course are of no use any more.
    const wanted = new Set(courseFiles()), box = await caches.open(STORE_V5), have = new Set((await box.keys()).map(r => r.url));
    for (const url of have) if (url.includes('/v5/') && url.includes('?v=') && !wanted.has(url)) await box.delete(url);
    // On the first visit the worker starts after these files have arrived. Keep them too.
    const first = [pageURL(), ...[...wanted].filter(u => /khoa-hoc\.js|katex\.min|auto-render/.test(u)), ...[...hereV5].map(fileURL)];
    // They are in the browser's own cache by now, so this does not download them again.
    for (const url of first) if (!have.has(url)) await box.add(new Request(url, {cache: 'force-cache'}));
  } catch (e) {}
}
function offlineHTML() {
  return canStore() ? `<h3 class="sec">Học khi không có mạng</h3><p>Bài nào bạn đã mở thì xem lại được cả khi mất mạng. Sắp đi xa? Tải trước cả khóa về trình duyệt này, khoảng ${CHUNKS_V5.mb} MB.</p><div class="bact" id="offline"><button type="button" data-offline>Tải cả khóa</button><span role="status"></span></div>` : '';
}
async function bindOffline(root) {
  const box = root.querySelector('#offline'); if (!box) return;
  const button = box.querySelector('button'), say = box.querySelector('span'), all = courseFiles();
  const left = async () => { const c = await caches.open(STORE_V5), have = new Set((await c.keys()).map(r => r.url)); return all.filter(u => !have.has(u)); };
  const ready = () => { button.hidden = true; say.textContent = 'Cả khóa đã nằm trên máy này. Riêng phần chạy Python cần mạng cho lần chạy đầu tiên.'; };
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      const todo = await left(), c = await caches.open(STORE_V5), n = todo.length; let done = 0;
      const work = async () => { while (todo.length) { await c.add(todo.pop()); say.textContent = `Đã tải ${Math.round(100 * ++done / n)}%`; } };
      await Promise.all([work(), work(), work(), work()]); await c.add(pageURL()); ready();
    } catch (e) { say.textContent = 'Chưa tải xong, có thể do mạng hoặc máy hết chỗ. Phần đã tải vẫn được giữ, bạn bấm lại để tải tiếp.'; }
    button.disabled = false;
  });
  try { if (!(await left()).length) ready(); } catch (e) {}
}

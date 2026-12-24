/* The course-long project: #/du-an and #/du-an/1 … 6. Data comes from project_v5.py as PROJECT_V5.
   localStorage mopd_project_v5 = [stages the learner ticked] */
const PROJECT_KEY = 'mopd_project_v5';
function projectDone() { try { const a = JSON.parse(localStorage.getItem(PROJECT_KEY)); return new Set(Array.isArray(a) ? a : []); } catch (e) { return new Set(); } }
function projectTick(n, on) { const s = projectDone(); if (on) s.add(n); else s.delete(n); try { localStorage.setItem(PROJECT_KEY, JSON.stringify([...s].sort())); } catch (e) {} }
const projectAfter = id => PROJECT_V5.findIndex((p, i) => i && p.after === id);
const projectName = n => `Chặng ${n}: ${PROJECT_V5[n].title}`;
/* A copy of the page saved on disk has no package beside it, so it asks the website. */
const projectPackage = () => (location.protocol === 'file:' ? COURSE_PAGE.replace(/[^/]+$/, '') : '') + 'mopd-du-an.zip';
function projectHTML(arg) {
  const n = Number(arg) || 0, p = PROJECT_V5[n] || PROJECT_V5[0], at = PROJECT_V5.indexOf(p), done = projectDone();
  const steps = `<ol class="pj-steps">${PROJECT_V5.slice(1).map((x, i) => `<li><button type="button" data-view="du-an" data-arg="${i + 1}"${at === i + 1 ? ' aria-current="page"' : ''}><b>${i + 1}</b><span>${x.title}</span>${done.has(i + 1) ? '<i>xong</i>' : ''}</button></li>`).join('')}</ol>`;
  const get = `<p class="pj-get"><a class="cta" href="${projectPackage()}" download>Tải gói dự án</a><span>Tệp zip 1 MB, gồm khung bài làm, lời giải và mô hình có sẵn.</span></p>`;
  if (!at) return `<div class="pj"><div class="eyebrow"><span class="dot"></span>Dự án xuyên khóa</div><h2 class="lesson-title" tabindex="-1">${p.title}</h2>${get}${p.html}<h3 class="sec">Sáu chặng</h3>${steps}</div>`;
  const after = lessonOf(p.after), next = PROJECT_V5[at + 1];
  return `<div class="pj"><div class="eyebrow"><span class="dot"></span>Dự án · Chặng ${at} trên ${PROJECT_V5.length - 1}</div><h2 class="lesson-title" tabindex="-1">${p.title}</h2>
    <p class="lesson-lede">Khoảng ${p.min} phút. Nên học xong bài ${readButton([p.after, ''])}, ${plainText(after.short)}, rồi hãy làm chặng này. <button type="button" class="link" data-view="du-an">Xem cả dự án</button></p>
    ${p.html}
    <p class="pj-ok"><label><input type="checkbox" data-pj="${at}"${done.has(at) ? ' checked' : ''}> Tôi đã làm xong chặng này</label></p>
    <div class="bact">${next ? `<button type="button" class="go" data-view="du-an" data-arg="${at + 1}">Sang chặng ${at + 1}: ${next.title}</button>` : '<button type="button" class="go" data-view="du-an">Về trang dự án</button>'}${resumeButton().replace('class="go"', '')}</div></div>`;
}
document.addEventListener('change', e => { const n = Number(e.target.dataset?.pj); if (n) { projectTick(n, e.target.checked); if (e.target.checked) toast(n < PROJECT_V5.length - 1 ? 'Đã ghi nhận. Chặng sau đang chờ bạn.' : 'Bạn đã đi hết dự án. Làm tốt lắm!'); } });

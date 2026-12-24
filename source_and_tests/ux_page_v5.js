/* Page functions with a new body. ux_v5.py swaps each one for the function of the same name,
   so keep the functions next to each other, without blank lines or comments between them. */
function quizHTML(qs){
  const turns=quizBook(LESSONS[current].id).q;
  let h=`<div class="quiz"><div class="quiz-head"><div class="qi">${icon('quiz')}</div><h3>Kiểm tra hiểu bài</h3></div>
    <div class="quiz-sub">${qs.length} câu hỏi. Chọn một đáp án<span class="sure-how">${sureOn()?', nói mình chắc tới đâu, rồi':','}</span> lời giải thích sẽ hiện ngay bên dưới.<span class="kbd-only"> Có thể bấm phím <kbd>1</kbd> tới <kbd>4</kbd>.</span>
      <label class="sure-pref"><input type="checkbox" data-sure-pref${sureOn()?' checked':''}> Hỏi tôi chắc tới đâu trước khi hiện đáp án</label></div>`;
  qs.forEach((q,qi)=>{
    const key=quizKey(q);
    h+=questionHTML(q,quizOrder(q,turns[key]?.[3]||0),`data-qi="${qi}" data-key="${key}"`,`Câu ${qi+1}`);
  });
  h+=`</div>`;
  return h;
}
function buildNav(){
  const nav=document.getElementById('nav'), at=new Map(LESSONS.map((l,i)=>[l.id,i]));
  const goal=pathGoal(), skip=new Set(pathRead().skip), on=goal&&goal.id!=='all'?new Set(goal.path):null;
  // On a path the other lessons stay in the menu, hidden, one tap away.
  nav.classList.toggle('only-path',!!on&&!pathRead().whole);
  const mark=l=>(on&&!l.hero&&!l.glossary&&!on.has(l.id)?' off':'')+(goal&&skip.has(l.id)?' skipped':'');
  const stop=l=>{const s=STUDY_V5.stops.find(x=>x.after===l.id);return s?`<button type="button" class="nav-stop${mark(l)}" data-view="tram" data-arg="${s.id}">Trạm kiểm tra</button>`:'';};
  const work=l=>{const n=projectAfter(l.id);return n>0?`<button type="button" class="nav-stop${mark(l)}" data-view="du-an" data-arg="${n}">Dự án, chặng ${n}</button>`:'';};
  const item=l=>`<button type="button" class="nav-item${mark(l)}" data-id="${l.id}" data-i="${at.get(l.id)}">
      <span class="nav-num">${l.num}</span><span class="nav-title">${l.short}</span><span class="nav-moon" aria-hidden="true"></span><span class="sr nav-state"></span>
    </button>${stop(l)}${work(l)}`;
  const runs=ids=>ids.map(id=>LESSONS[at.get(id)]).reduce((list,l)=>{const last=list[list.length-1];if(last&&last[0].group===l.group)last.push(l);else list.push([l]);return list;},[]);
  nav.innerHTML=`<button type="button" class="nav-search" data-open-search><span>Tìm bài, khái niệm…</span><kbd>/</kbd></button>`
    +(on?`<div class="nav-path"><div role="group" aria-label="Bài hiện trong menu"><button type="button" data-menu="path" aria-pressed="${!pathRead().whole}">Đường của tôi</button><button type="button" data-menu="all" aria-pressed="${pathRead().whole}">Cả khóa</button></div><button type="button" class="link" data-view="duong">${goal.name}</button></div>`
      :`<button type="button" class="nav-goal" data-view="duong">${goal?goal.name:'Chọn đường học'}</button>`)
    +LESSONS.filter(l=>l.hero).map(item).join('')
    +MENU_PARTS_V5.map(([name,,ids])=>`<details class="nav-part"><summary><span>${name}</span><small></small></summary>${runs(ids).map(run=>run.length>1
      ?`<details class="nav-chapter"><summary><span>${run[0].group}</span><small></small></summary>${run.map(item).join('')}</details>`:item(run[0])).join('')}</details>`).join('')
    +LESSONS.filter(l=>l.glossary).map(item).join('');
  nav.querySelectorAll('.nav-item').forEach(el=>{
    el.addEventListener('click',()=>{ goTo(parseInt(el.dataset.i)); closeNav(); });
  });
}
function moonFrac(){ return LEARNING_IDS.length ? LEARNING_IDS.reduce((n,id)=>n+lessonLight(id),0) / LEARNING_IDS.length : 0; }
function updateMoon(frac){
  // The lit part is one shape: the right edge of the disc, then back along the shadow line.
  const f=Math.max(0,Math.min(1,frac)), rx=R*Math.abs(1-2*f);
  document.getElementById('moonHalf').setAttribute('d', f?`M0 ${-R} A ${R} ${R} 0 0 1 0 ${R} A ${rx} ${R} 0 0 ${f<.5?0:1} 0 ${-R} Z`:'');
  document.getElementById('moonGore').setAttribute('d','');
  document.getElementById('moonGlow').style.opacity=(0.15+f*0.85).toFixed(2);
}
function refreshProgressUI(){
  const f=moonFrac(), n=completedLearningCount(), here=viewV5?{id:''}:LESSONS[current], goal=pathGoal();
  const onPath=goal&&goal.id!=='all'&&!pathRead().whole?new Set(goal.path):null, chapter=viewV5?[]:navChapter(here.id).filter(id=>!onPath||onPath.has(id));
  updateMoon(f);
  const done=chapter.filter(id=>progress.has(id)).length;
  document.getElementById('progFill').style.width=((chapter.length?done/chapter.length:f)*100)+'%';
  document.getElementById('progLabel').textContent=(chapter.length>1?`Chương này ${done}/${chapter.length} · `:'')+(onPath?`đường của bạn ${goal.path.filter(id=>progress.has(id)).length}/${goal.path.length}`:n?`cả khóa đã học ${n} bài`:'chưa học bài nào');
  document.querySelectorAll('.nav-item').forEach((el)=>{
    const id=el.dataset.id, level=lessonLevel(id), active=here.id===id;
    el.dataset.level=level;
    el.querySelector('.nav-state').textContent=LEVEL_NAMES[level]||(el.classList.contains('skipped')?'bỏ qua':'');
    el.classList.toggle('done', level>0);
    el.classList.toggle('active', active);
    if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
  });
  document.querySelectorAll('#nav details').forEach(d=>{
    const items=[...d.querySelectorAll('.nav-item')], ids=items.map(x=>x.dataset.id).filter(id=>LEARNING_SET.has(id)&&(!onPath||onPath.has(id)));
    d.classList.toggle('off',!!onPath&&!items.some(x=>!x.classList.contains('off')||x.classList.contains('active')));
    d.querySelector(':scope > summary small').textContent=ids.length?`${ids.filter(id=>progress.has(id)).length}/${ids.length}`:'';
  });
  scUpdateHub();
}
function renderLesson(){
  closeTerm();
  stopPython();
  if(viewV5){ renderView(); return; }
  const l=LESSONS[current];
  const c=document.getElementById('content');
  document.getElementById('topTitle').textContent = l.short;

  if(l.hero){ c.innerHTML=heroHTML(); bindHero(); afterRender(l); return; }
  if(l.glossary){ c.innerHTML=glossaryHTML(); bindGlossary(); afterRender(l); return; }
  if(!lessonReady(l)){ c.innerHTML=lessonWaitingHTML(l); afterRender(l); openWhenReady(l); return; }

  let h=`<div class="eyebrow"><span class="dot"></span>Bài ${l.num} · ${l.group}</div>
    <h2 class="lesson-title" tabindex="-1">${l.title}</h2>`;
  if(l.lede) h+=`<p class="lesson-lede">${l.lede}</p>`;
  // Opening: the thread from the last lesson, one recall question, the contents. Then the lesson itself.
  h+=journeyStartHTML(l);
  h+=lessonPanelHTML(l);
  h+=sectionsHTML(l);
  // Closing: how the quiz went, where to go next, and only then the optional practice.
  if(LEARNING_SET.has(l.id)) h+=`<div class="done-banner" id="doneBanner" aria-live="polite"></div>`;
  h+=journeyEndHTML(l);
  h+=practiceHTML(l);
  h+=l.blocks.filter(b=>b.t==='frameworkmap').map(blockHTML).join('');
  h+=pagerHTML();
  c.innerHTML=h;

  bindQuizzes(l);
  bindLearningStudio(l);
  scBind(l);
  bindPager();
  // init KL demo if present
  const kl=c.querySelector('.kldemo'); if(kl) initKLDemo(kl);
  bindCode(c);
  bindViz(c);
  bindCourseLabs(c);
  bindAnimV5(c);
  bindPlayV5(c);
  bindJourneyV5(c, l);
  bindLabSweepV5(c);
  bindHeadingTools(c, l);
  bindRun(c, l);
  bindFades(c, l);
  bindRecall(c, l);
  bindSections(c);
  markTerms(c, l);

  afterRender(l);
  prefetchNext(l);
}
function afterRender(l){
  window.scrollTo({top:0,behavior:'instant'});
  document.title=(l.hero?'':(l.num?l.num+' · ':'')+plainText(l.short)+' · ')+'Đài Quan Sát MOPD';
  routeSync(l);
  showSymbolButton(l);
  showContents(l);
  refreshProgressUI();
  revealInMenu(l.id);
  updateDoneBanner();
  renderMath();
}
function summaryHTML(b){
  return `<section class="recall"><h4>Trước khi xem tóm tắt</h4><p>Viết ra những ý chính của bài mà không kéo lên đọc lại. Nhớ không ra cũng không sao: chính lúc cố nhớ là lúc bạn học, và bạn sẽ biết ngay chỗ nào cần đọc lại.</p>
    <textarea rows="4" aria-label="Những ý chính bạn nhớ được" placeholder="Mỗi dòng một ý…"></textarea><p class="recall-hint dim" hidden>Viết ít nhất một ý, dù chỉ vài chữ.</p>
    <div class="bact"><button type="button" class="go" data-recall-show>So với tóm tắt</button><button type="button" class="link" data-recall-skip>Xem luôn tóm tắt</button></div>
    <p class="recall-cmp" hidden>Đánh dấu những ý bạn đã tự viết ra. <span class="recall-got" role="status"></span></p></section>`
    +`<div class="sum-wrap" hidden="until-found"><div class="summary"><div class="sm-head">Tóm tắt bài học</div><ol>${(b.items||[]).map(x=>`<li>${x}</li>`).join('')}</ol></div></div>`;
}
function bindQuizzes(l){
  document.querySelectorAll('#content .q').forEach(box=>{
    const past=quizBook(l.id).q[box.dataset.key];
    if(past&&past[2]>=0)showAnswer(box,past[2],past[5]);
    bindPick(box,(pick,sure)=>{
      quizAnswer(l,box.dataset.key,pick,box.querySelector(`.opt[data-oi="${pick}"]`).dataset.correct==='1',sure);
      showAnswer(box,pick,sure);
      updateDoneBanner();
    });
  });
  document.querySelector('#content [data-sure-pref]')?.addEventListener('change',e=>{
    setSure(e.target.checked);
    document.querySelector('#content .sure-how').textContent=e.target.checked?', nói mình chắc tới đâu, rồi':',';
    if(!e.target.checked)document.querySelectorAll('#content .q:not(.answered) .sure').forEach(r=>{r.hidden=true;r.closest('.q').querySelectorAll('.opt').forEach(o=>{o.classList.remove('picked');o.removeAttribute('aria-pressed');});});
  });
}
function updateDoneBanner(){
  const box=document.getElementById('doneBanner'), l=LESSONS[current]; if(!box)return;
  box.innerHTML=quizResultHTML(l);
  box.querySelectorAll('[data-to-q]').forEach(b=>b.addEventListener('click',()=>showQuestion(Number(b.dataset.toQ))));
  box.querySelectorAll('[data-redo]').forEach(b=>b.addEventListener('click',()=>quizReopen(l,b.dataset.redo==='wrong')));
}
function heroHTML(){
  const back=resumePoint(), n=completedLearningCount(), goal=pathGoal(), due=reviewCount();
  const way=goal&&goal.id!=='all'?`<p class="resume-g"><button type="button" class="link" data-view="duong">${goal.name}</button><br>Đã học ${goal.path.filter(id=>progress.has(id)).length} trên ${goal.path.length} bài của đường này.</p>`:goal?'':'<p class="resume-g">Muốn một đường ngắn hơn? <button type="button" class="link" data-view="duong">Chọn đích của bạn</button>.</p>';
  const top=back?`
  <div class="hero hero-back">
    <h1>Chào bạn quay lại</h1>
    <div class="resume"><p class="resume-k">${back.fresh?'Bài tiếp theo':'Đang học dở'} · ${back.lesson.group}</p>
      <p class="resume-t"><b>${back.lesson.num}</b> ${back.lesson.title}</p>
      <p class="resume-s">Phần lõi đọc khoảng ${lessonMinutes(back.lesson)} phút.${n?` Bạn đã học ${n} bài.`:''}</p>
      <div class="resume-a"><button class="cta" type="button" data-resume>Học tiếp</button>${due?`<button class="cta quiet" type="button" data-view="on">Ôn hôm nay: ${due} câu</button>`:back.wrong.count?`<button class="cta quiet" type="button" data-fix="${back.wrong.id}">Làm lại câu sai ở bài ${back.wrong.num} (${back.wrong.count} câu)</button>`:''}</div>
      ${way}
    </div>
  </div>`:`
  <div class="hero">
    <div class="htag">Khóa tự học bằng tiếng Việt</div>
    <h1>Chưng cất tri thức<br>từ <span class="glow">nhiều người thầy</span></h1>
    <p class="hlede">Làm sao để một mô hình học được cái hay của nhiều mô hình khác? Kỹ thuật ấy tên là <b>Multi-Teacher On-Policy Distillation (MOPD)</b>. Ta bắt đầu từ những viên gạch đầu tiên như xác suất, token, KL divergence, rồi đi dần tới cách các mô hình lớn năm 2026 đang làm.</p>
    <div class="stat-row">
      <div class="stat"><div class="sv">${LEARNING_SET.size}</div><div class="sl">bài học, từ nền tảng tới nghiên cứu</div></div>
      <div class="stat"><div class="sv">5</div><div class="sl">mô hình thật được mổ xẻ</div></div>
      <div class="stat"><div class="sv">${Object.keys(COURSE_LABS_V5.models).length}</div><div class="sl">mô hình tính toán để bạn tự thử</div></div>
    </div>
    <button class="cta" id="startBtn" type="button">${goal?'Bắt đầu học':'Chọn đích để bắt đầu'} ${icon('key')}</button>
  </div>`;
  return top+`
  <div class="rule"></div>
  <h3 class="sec" style="margin-top:20px">Khóa học đi qua mười phần</h3>
  <p class="dim">Mỗi bài có lời dẫn, ví dụ bằng số, hình chuyển động và vài câu hỏi. Mở một phần để xem các bài bên trong.</p>
  <div class="roadmap" id="roadmap"></div>

  <div class="box key"><div class="box-head">${icon('key')} Cách học hiệu quả nhất</div>
    <p>Bạn không cần đọc hết. Hãy <button type="button" class="link" data-view="duong">chọn một đích</button>, khóa học sẽ giữ lại đúng những bài cần cho đích ấy. Từ nào có gạch chấm bên dưới thì chạm vào để xem nghĩa. Mỗi ngày dành vài phút cho phần <button type="button" class="link" data-view="on">Ôn hôm nay</button>, nhớ sẽ lâu hơn nhiều so với đọc lại cả bài. Thích tự tay làm thì mở <button type="button" class="link" data-view="du-an">dự án xuyên khóa</button>, ở đó bạn dạy một mô hình tí hon làm toán ngay trên máy mình. Khi đọc, bạn nên có giấy bút bên cạnh: tự tính một ví dụ nhỏ nhớ lâu hơn đọc ba lần. Tiến độ được lưu tự động, nghỉ lúc nào cũng được.</p>
    <p>Khi đã học vài chương, ghé <button type="button" class="link" data-view="chon">Chọn cách nào?</button>: các tình huống lấy từ nhiều chương trộn vào nhau, và bạn tập nhận ra mỗi tình huống cần công cụ nào.</p>
    <p>Trăng cạnh tên bài cho biết bạn đang ở đâu: lưỡi liềm là <b>đã học</b>, nửa vầng là <b>đã nắm</b> (đúng từ 80% số câu), trăng tròn là <b>còn nhớ</b> (vẫn đúng khi làm lại ở ba ngày khác nhau).</p>
  </div>${offlineHTML()}`;
}
function bindHero(){
  const rm=document.getElementById('roadmap');
  rm.innerHTML=MENU_PARTS_V5.map(([name,about,ids])=>{const own=ids.filter(id=>LEARNING_SET.has(id)),done=own.filter(id=>progress.has(id)).length;
    return `<details class="rm-part"><summary><span><b>${name}</b><i>${about}</i></span><small>${done?`${done}/${ids.length}`:ids.length} bài</small></summary>${ids.map(id=>{const l=LESSONS.find(x=>x.id===id);
      return `<button type="button" class="rm-item" data-lesson="${id}"><span class="rmn">${l.num}</span><span class="rmt">${l.title}</span></button>`;}).join('')}</details>`;}).join('');
  const root=document.getElementById('content');
  bindOffline(root);
  rm.querySelectorAll('.rm-item').forEach(b=>b.addEventListener('click',()=>goTo(LESSONS.findIndex(l=>l.id===b.dataset.lesson))));
  root.querySelector('#startBtn')?.addEventListener('click',()=>{ if(pathGoal())goTo(LESSONS.indexOf(pathStart()));else openView('duong'); });
  root.querySelector('[data-resume]')?.addEventListener('click',()=>{const back=resumePoint();goTo(LESSONS.indexOf(back.lesson));if(!back.fresh)holdScroll({y:back.y});});
  root.querySelector('[data-fix]')?.addEventListener('click',ev=>{const l=LESSONS.find(x=>x.id===ev.currentTarget.dataset.fix);goTo(LESSONS.indexOf(l));whenReady([l.id],()=>quizReopen(l,true));});
}
function goTo(i){
  if(i<0||i>=LESSONS.length)return;
  const moved=viewV5||i!==current;
  if(moved){ keepScroll(); routeWrite(LESSONS[i],'','push'); viewV5=null; }
  current=i;
  renderLesson();
  Store.save();
  // Keyboard and screen-reader users land on the new title, not back at the top of the menu.
  if(moved) document.querySelector('#content h2.lesson-title')?.focus({preventScroll:true});
}
function resetProgress(){
  if(!confirm('Đặt lại toàn bộ tiến độ học tập'+(Auth.user?' của tài khoản '+Auth.user.username:'')+'?')) return;
  progress=new Set(); quizScores={};
  try{ localStorage.removeItem('mopd_research_progress_v1'); for(const k of ['mopd_last_v5','mopd_path_v5','mopd_review_day',CODE_KEY,READ_KEY,PROJECT_KEY,RECALL_KEY,FADE_KEY])localStorage.removeItem(k); if(window.storage){ window.storage.set('mopd_progress','[]'); } }catch(e){}
  pathState=null; sessionV5=null; pathStage='';
  Store.save();
  buildNav(); renderLesson();
}
function toggleTheme(){
  const h=document.documentElement, y=window.scrollY;
  const now=h.getAttribute('data-theme')==='night'?'day':'night';
  h.setAttribute('data-theme',now);
  showThemeSign();
  try{ localStorage.setItem('mopd_theme_v5',now); if(window.storage) window.storage.set('mopd_theme', now); }catch(e){}
  // redraw KL demo if visible
  if(document.querySelector('.kldemo')){ renderLesson(); window.scrollTo({top:y,behavior:'instant'}); }
}
function scCriteria(l){
 const learn=(scMean(l).learn||[]).map(lsClean).filter(Boolean), sum=((l.blocks||[]).find(x=>x.t==='summary')?.items||[]).map(lsClean).filter(Boolean);
 // The conclusions of the lesson answer the question; the goals only repeat it.
 return sum.length>1?sum.slice(0,4):learn.length?learn.slice(0,3):['Định nghĩa đúng '+l.title,'Nêu một giả định/điều kiện','Đưa một ví dụ và trường hợp không áp dụng'];
}
function scPauseHTML(l){
 const m=scMean(l), summary=(l.blocks||[]).find(b=>b.t==='summary');
 const s=lsClean(summary?.items?.[0]||m.learn?.[1]||l.title), focus=lsClean(m.learn?.[1]||m.learn?.[0]||l.title);
 return `<details class="sc-pause" data-sc-pause><summary><span>Đổi một điều kiện rồi đoán kết quả</span><span class="sc-due">90 giây</span></summary><div class="sc-inner"><p class="sc-q">Đừng nhìn lại bài. Bạn thử nhớ xem mình làm việc này thế nào: <b>${scEscape(focus)}</b></p><p class="sc-q">Rồi đổi một điều kiện trong ví dụ bạn vừa đọc. Kết quả còn đúng không?</p><textarea class="sc-input sc-pause-input" placeholder="Ghi dự đoán, rồi mở lại bài để so…"></textarea><details class="sc-rubric"><summary>Xem một gợi ý</summary><p class="sc-small">${scEscape(s)}</p></details></div></details>`;
}
function pagerHTML(){
  const cell=(l,cls,dir)=>`<button class="pgbtn ${cls}" type="button" ${l?`data-go="${LESSONS.indexOf(l)}"`:'disabled'}><div class="dir">${dir}</div><div class="pt">${l?l.short:'—'}</div></button>`;
  return `<div class="pager">${cell(stepLesson(-1),'prev','← Trước')}${cell(stepLesson(1),'next','Tiếp →')}</div>`;
}
function scUpdateHub(){
 const hub=document.getElementById('sc-hub'), list=document.getElementById('sc-hub-list');if(!hub||!list)return;
 const arr=LESSONS.filter(l=>SC_STATE[l.id]?.due>0).map(l=>({l,due:SC_STATE[l.id].due})).sort((a,b)=>a.due-b.due);
 const due=arr.filter(x=>x.due<=Date.now()), n=reviewCount()+due.length;
 const badge=document.getElementById('sc-due-badge');if(badge)badge.textContent=n;
 const sh=document.getElementById('sc-hub-shortcut');if(sh){sh.dataset.view='on';sh.dataset.due=n;sh.setAttribute('aria-label',n?`Ôn hôm nay, ${n} việc đến hạn`:'Ôn hôm nay, chưa có gì đến hạn');}
 hub.querySelector('#sc-hub-count').textContent=arr.length?`${due.length} bài đến hạn / ${arr.length} bài đã đặt lịch`:'Phần Ôn hôm nay tự lên lịch cho bạn. Bài nào muốn tự hẹn thì lưu một lần ôn ở cuối bài đó.';
 list.innerHTML=arr.slice(0,6).map(({l,due})=>`<li><button type="button" data-read="${scEscape(l.id)}" data-stay="1">${scEscape(l.short)}</button><span class="sc-footnote"> · ${new Date(due).toLocaleDateString('vi-VN')}</span></li>`).join('');
 const exp=hub.querySelector('#sc-hub-export');if(exp&&!exp.dataset.bound){exp.dataset.bound='1';exp.addEventListener('click',()=>{const o={created:new Date().toISOString(),learningScienceV5:SC_STATE,learningStudioV4:LS_NOTES,notice:'self-report, no automated evaluation'};const blob=new Blob([JSON.stringify(o,null,2)],{type:'application/json'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='mopd-learning-science-v5-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);});}
}
function glossaryHTML(){
  const learn=new Map(STUDY_V5.terms.map(t=>[t[0].toLowerCase(),t[2]])), rows=[...GLOSSARY].sort((a,b)=>a[0].localeCompare(b[0],'vi'));
  return `<div class="eyebrow"><span class="dot"></span>Tra cứu</div>
    <h2 class="lesson-title" tabindex="-1">Bảng thuật ngữ</h2>
    <p class="lesson-lede">${rows.length} từ hay gặp trong khóa. Gõ vài chữ để lọc, không dấu cũng được.</p>
    <input class="gsearch" id="gsearch" aria-label="Lọc thuật ngữ" placeholder="Ví dụ: LoRA, phuong sai">
    <div id="glist">${rows.map(([t,en,d])=>{const at=learn.get(t.toLowerCase());return `<div class="gloss-item" data-s="${foldText(t+' '+en+' '+d)}">
      <div class="gt">${t}${en&&en!=='—'?`<span class="en">${en}</span>`:''}</div>
      <div class="gd">${d}${at?` <span class="g-at">Học ở ${readButton(at)}</span>`:''}</div></div>`;}).join('')}</div>`+pagerHTML();
}
function bindGlossary(){
  const inp=document.getElementById('gsearch'), items=[...document.querySelectorAll('.gloss-item')];
  inp.addEventListener('input',()=>{ const q=foldText(inp.value); items.forEach(it=>{ it.style.display=it.dataset.s.includes(q)?'':'none'; }); });
  bindPager();
}

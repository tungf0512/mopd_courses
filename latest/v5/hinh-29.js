{ const K = ANIM_V5.kit;
/* Máy cá nhân và offline RL: hình chữ nhật KV, bẫy ngoài dữ liệu, trung bình đâm cột, bập bênh expectile, vé số. */
PLAY.kvrect = {
  t: 'Kéo lô rollout cho vừa máy và vừa một đêm',
  hook: 'Hình chữ nhật là lô rollout: ngang là độ dài mỗi câu, dọc là số câu chạy cùng lúc. Diện tích quyết định cả bộ nhớ lẫn thời gian. Kéo góc của nó và để ý hai đường ranh giới.',
  make: () => ({L: 4096, n: 32, q4: false}),
  gb(L, n, q4) { return [q4 ? 1.5 : 6.2, L * n * 36864 / 1e9, 5 * L / 4096, .15]; },
  hours: (L, n) => (L * n / 150 + L * n / 400 + 6) * 200 / 3600,
  drag: {box: (st, x, y) => { st.L = Math.round(K.clamp((x - 44) / 330 * 8192, 100, 8192) / 100) * 100; st.n = Math.round(K.clamp((190 - y) / 160 * 128, 1, 128)); }},
  btn: [['q', st => st.q4 ? 'Trọng số: 4 bit' : 'Trọng số: 16 bit', st => { st.q4 = !st.q4; }], ['len', 'Câu dài 600 token', st => { st.L = 600; }]],
  draw(st, h) {
    const X = L => 44 + L / 8192 * 330, Y = n => 190 - n / 128 * 160, g = this.gb(st.L, st.n, st.q4), tot = K.sum(g), hr = this.hours(st.L, st.n), cap = L => (48 - (st.q4 ? 1.5 : 6.2) - .15 - 5 * L / 4096) * 1e9 / 36864 / L, night = L => (10 * 18 - 6) / (1 / 150 + 1 / 400) / L, line = f => K.seq(60, i => 100 + i / 59 * 8092).map(L => [X(L), Y(Math.min(128, f(L)))]), bad = tot > 48, c = ['p', 'b', 'o', 'd'];
    let x = 44; return K.R(X(0), Y(st.n), X(st.L) - X(0), 190 - Y(st.n), bad ? 'r' : hr >= 10.5 ? 'o' : 'g', {r: 2, o: .35}) + K.L(44, 190, 380, 190, 'd', {w: 1.5}) + K.L(44, 24, 44, 190, 'd', {w: 1.5}) + K.P(line(cap), 'r', {w: 2.5}) + K.P(line(night), 'g', {w: 2.5, da: '6 4'}) + K.T(380, 18, 'đường đỏ: đầy 48 GB', {a: 'end', z: 12, c: 'r'}) + K.T(210, 18, 'đường xanh: 10 giờ', {a: 'end', z: 12, c: 'g'})
      + [0, 64, 128].map(n => K.T(38, Y(n) + 4, n, {a: 'end', z: 12, c: 'd'})).join('') + [2048, 4096, 8192].map(L => K.T(Math.min(366, X(L)), 206, L, {z: 12, c: 'd'})).join('') + K.T(60, 206, 'token', {a: 'start', z: 12, c: 'd'})
      + K.R(44, 218, 330, 14, 's3', {r: 4}) + g.map((v, i) => { const w = Math.min(330 * v / 48, 374 - x), r = K.R(x, 218, w, 14, c[i], {r: 2}); x += w; return r; }).join('') + K.T(44, 250, `trọng số ${K.N(g[0], 1)} · KV ${K.N(g[1], 1)} · activation ${K.N(g[2], 1)} · tổng ${K.N(tot, 1)} GB`, {a: 'start', z: 12, w: 700, c: bad ? 'r' : 't'})
      + K.T(200, 273, `${st.n} câu × ${st.L} token · 200 bước mất ${K.N(hr, hr < 10 ? 1 : 0)} giờ`, {w: 700, z: 14, c: hr >= 10.5 ? 'o' : 'g'}) + h('box', X(st.L), Y(st.n), {c: 't', r: 9, label: 'Góc lô rollout', val: `${st.n} câu, ${st.L} token`});
  },
  say(st) { const t = K.sum(this.gb(st.L, st.n, st.q4)), hr = this.hours(st.L, st.n); return t > 48 ? 'Tràn 48 GB rồi. KV cache là khoản phình nhanh nhất, vì nó tăng theo tích của hai cạnh.' : hr >= 10.5 ? `Bộ nhớ còn dư $${K.NM(48 - t, 0)}$ GB, nhưng thí nghiệm này không xong trong một đêm.` : `Vừa máy và vừa một đêm. Mỗi bước sinh ${K.N(st.L * st.n, 0)} token.`; },
  goals: [
    {ask: 'Kéo lô tới khi máy tràn bộ nhớ.', ok: st => K.sum(PLAY.kvrect.gb(st.L, st.n, st.q4)) > 48, say: 'Phải rất nhiều câu dài mới tràn được 48 GB. Nhìn số giờ đi: thời gian đã hết từ lâu trước đó.'},
    {ask: 'Giữ ít nhất 32 câu mỗi bước và xong trong khoảng 10 giờ.', ok: st => st.n >= 32 && PLAY.kvrect.hours(st.L, st.n) < 10.5, say: 'Câu chỉ còn khoảng 600 token. Bộ nhớ gần như bỏ trống, thứ bạn thiếu là thời gian.'},
    {ask: 'Giờ cần câu dài ít nhất 6.000 token. Vẫn phải xong trong khoảng 10 giờ.', ok: st => st.L >= 6000 && PLAY.kvrect.hours(st.L, st.n) < 10.5, say: 'Chỉ còn khoảng ba câu mỗi bước, tức là nhóm so sánh rất nhỏ. Rút ngắn câu trả lời là cách rẻ nhất để có nhiều mẫu.'}
  ],
  demo: [e => e.drag('box', 370, 32), e => { e.btn('len'); e.drag('box', 44 + 600 / 8192 * 330, 190 - 32 * 1.25); }, e => e.drag('box', 44 + 6000 / 8192 * 330, 190 - 3 * 1.25)]
};
PLAY.qtrap = {
  t: 'Gài bẫy policy bằng ba điểm dữ liệu',
  hook: 'Critic cam vẽ một đường cong qua ba điểm dữ liệu xanh rồi tự đoán phần còn lại. Policy chọn chỗ đường cam cao nhất. Kéo ba điểm và xem lời hứa của critic so với điểm thật.',
  q: a => .9 * Math.exp(-(((a - .2) / .28) ** 2)) + .3 * Math.exp(-(((a + .55) / .22) ** 2)),
  make: () => ({x: [-.1, .2, .5], al: 0, see: false}),
  crit(st, a) { const [p, q, r] = st.x, f = this.q; return f(p) * (a - q) * (a - r) / (p - q) / (p - r) + f(q) * (a - p) * (a - r) / (q - p) / (q - r) + f(r) * (a - p) * (a - q) / (r - p) / (r - q); },
  low(st, a) { return this.crit(st, a) - st.al * Math.max(0, Math.min(...st.x.map(x => Math.abs(a - x))) - .04); },
  pick(st) { let b = -1; for (let i = 0; i <= 200; i++) { const a = -1 + i / 100; if (this.low(st, a) > this.low(st, b)) b = a; } return {a: b, hope: this.crit(st, b), real: this.q(b)}; },
  drag: Object.assign({al: (st, x) => { st.al = Math.round(K.clamp((x - 130) / 200 * 12, 0, 12) * 4) / 4; }}, Object.fromEntries([0, 1, 2].map(i => ['x' + i, (st, x) => { const lo = i ? st.x[i - 1] + .12 : -1, hi = i < 2 ? st.x[i + 1] - .12 : 1; st.x[i] = Math.round(K.clamp((x - 200) / 170, lo, hi) * 100) / 100; }]))),
  btn: [['see', st => st.see ? 'Giấu giá trị thật' : 'Hé xem giá trị thật', st => { st.see = !st.see; }]],
  draw(st, h) {
    const X = a => 200 + a * 170, Y = v => 184 - K.clamp(v, -.25, 1.55) * 96, p = this.pick(st), cut = (f, c, o) => { const runs = [[]]; for (let i = 0; i <= 200; i++) { const a = -1 + i / 100, v = f(a); if (v >= -.25 && v <= 1.55) runs.at(-1).push([X(a), Y(v)]); else if (runs.at(-1).length) runs.push([]); } return runs.filter(r => r.length > 1).map(r => K.P(r, c, o)).join(''); };
    return K.L(30, 184, 370, 184, 'd', {w: 1.5}) + K.T(376, 224, 'hành động', {a: 'end', z: 12, c: 'd'}) + (st.see ? K.P(K.curve(this.q, -1, 1, X, Y, 90), 'g', {w: 3}) : '') + (st.al ? cut(a => this.crit(st, a), 'o', {w: 2, da: '4 4', o: .6}) : '') + cut(a => this.low(st, a), 'o', {w: 3.5})
      + K.L(X(p.a), 34, X(p.a), 184, 'p', {da: '5 4', w: 2}) + K.C(X(p.a), Y(p.real), 6, 'g') + K.T(16, 22, `critic hứa ${K.N(p.hope)}`, {a: 'start', w: 700, c: 'o'}) + K.T(384, 22, `làm thật được ${K.N(p.real)}`, {a: 'end', w: 700, c: 'g'}) + K.T(K.clamp(X(p.a), 60, 340), 200, 'policy chọn', {z: 12, c: 'p', w: 700})
      + K.L(130, 246, 330, 246, 'l', {w: 4}) + K.T(106, 251, 'độ thận trọng', {a: 'end', z: 13, c: 'd'}) + K.T(350, 251, K.N(st.al), {a: 'start', w: 700}) + h('al', 130 + st.al / 12 * 200, 246, {c: 'p', label: 'Độ thận trọng', val: K.N(st.al)})
      + st.x.map((x, i) => h('x' + i, X(x), Y(this.q(x)), {c: 'b', r: 9, hit: 18, label: 'Dữ liệu ' + (i + 1), val: 'hành động ' + K.N(x)})).join('');
  },
  say(st) { const p = this.pick(st), best = Math.max(...st.x.map(this.q)), d = Math.min(...st.x.map(x => Math.abs(x - p.a))); return p.hope - p.real > .5 ? `Policy vừa bị lừa: ở chỗ nó chọn, cách dữ liệu gần nhất $${K.NM(d)}$, critic chỉ kéo dài đường cong chứ chưa ai thử.` : st.al > 0 ? `Mỗi đơn vị khoảng cách tới dữ liệu bị trừ $${K.NM(st.al)}$ điểm. Điểm thật là $${K.NM(p.real)}$, còn điểm dữ liệu tốt nhất là $${K.NM(best)}$.` : 'Lần này critic nói gần đúng, vì đỉnh của nó nằm giữa vùng có dữ liệu. Thử dồn ba điểm về một phía.'; },
  goals: [
    {ask: 'Kéo ba điểm dữ liệu để lời hứa của critic vượt điểm thật ít nhất 1 điểm.', ok: st => { const p = PLAY.qtrap.pick(st); return p.hope - p.real >= 1; }, say: 'Không điểm dữ liệu nào sai cả. Critic chỉ sai ở chỗ chưa ai thử, và policy tìm tới đúng chỗ ấy.'},
    {ask: 'Giữ dữ liệu như vậy, tăng độ thận trọng để điểm thật không kém điểm dữ liệu tốt nhất.', ok: st => { const q = PLAY.qtrap, p = q.pick({...st, al: 0}); return p.hope - p.real >= 1 && q.pick(st).real >= Math.max(...st.x.map(q.q)) - .03; }, say: 'Càng xa dữ liệu càng bị trừ, nên policy quay về chỗ có người từng thử. Nó không giỏi hơn dữ liệu bao nhiêu, nhưng hết bị lừa.'},
    {ask: 'Đưa độ thận trọng về 0, rồi dời dữ liệu để điểm thật đạt ít nhất $0{,}85$.', ok: st => st.al === 0 && PLAY.qtrap.pick(st).real >= .85, say: 'Khi dữ liệu phủ quanh chỗ tốt, không cần bi quan nữa. Độ phủ mới là thứ thuật toán không tự tạo ra được.'}
  ],
  demo: [e => { e.drag('x0', 200 - .55 * 170, 0); e.drag('x1', 200 - .1 * 170, 0); e.drag('x2', 200 + .06 * 170, 0); }, e => e.drag('al', 330, 0), e => { e.drag('al', 130, 0); e.drag('x2', 285, 0); e.drag('x1', 234, 0); e.drag('x0', 183, 0); }]
};
PLAY.twosides = {
  t: 'Hai cách né đều đúng, robot vẫn đâm cột',
  hook: 'Bạn là người làm mẫu. Kéo chấm để uốn đường né cột rồi ghi lại. Robot học từ các bài mẫu của bạn và chạy theo đường tím. Thử cho nó vài bài mẫu xem.',
  make: () => ({x: 290, demo: [], mode: false, k: 0}),
  tween: ['x'],
  mid(st) { const n = st.demo.length; if (!n) return null; if (!st.mode) return K.sum(st.demo) / n; const f = K.rng(st.k * 577 + 13); f(); return st.demo[Math.floor(f() * n)]; },
  hit: x => Math.abs(x - 200) < 34,
  drag: {x: (st, x) => { st.x = Math.round(K.clamp(x, 50, 350)); }},
  btn: [['add', 'Ghi bài mẫu', st => { if (!PLAY.twosides.hit(st.x)) st.demo.push(st.x); }, st => st.demo.length < 12 && !PLAY.twosides.hit(st.x)], ['mode', st => st.mode ? 'Robot: bốc một kiểu' : 'Robot: lấy trung bình', st => { st.mode = !st.mode; }], ['go', 'Chạy lần nữa', st => { st.k++; }, st => st.mode && st.demo.length > 1], ['zero', 'Xóa bài mẫu', st => { st.demo = []; }]],
  draw(st, h) {
    const way = x => K.seq(25, i => { const u = i / 24; return [200 + (x - 200) * Math.sin(Math.PI * u), 232 - u * 196]; }), m = this.mid(st), bad = m !== null && this.hit(m), w = m === null ? [] : way(m), stop = bad ? w.filter(p => p[1] > 160) : w;
    return K.R(36, 12, 328, 228, 's3', {r: 12, o: .5}) + K.T(200, 28, 'đích', {z: 13, c: 'g', w: 700}) + K.C(200, 134, 22, 'r', {o: .8}) + K.T(200, 139, 'cột', {z: 13, w: 700}) + st.demo.map(x => K.P(way(x), 'b', {w: 2, o: .55})).join('') + K.P(way(st.x), this.hit(st.x) ? 'r' : 'b', {w: 2, da: '5 5'})
      + (m === null ? '' : K.P(stop, 'p', {w: 5}) + (bad ? K.T(stop.at(-1)[0], stop.at(-1)[1] + 5, '✕', {z: 22, w: 700, c: 'r'}) : K.C(200, 38, 5, 'p'))) + K.C(200, 232, 9, 'p')
      + K.T(200, 264, m === null ? 'robot chưa có bài mẫu nào' : `${st.demo.filter(x => x < 200).length} bài né trái, ${st.demo.filter(x => x > 200).length} bài né phải · robot ${bad ? 'đâm cột' : 'tới đích'}`, {w: 700, c: m === null ? 'd' : bad ? 'r' : 'g'}) + h('x', st.x, 134, {c: 'o', label: 'Đường làm mẫu', val: st.x < 200 ? 'né trái' : 'né phải'});
  },
  say(st) { const m = this.mid(st); return m === null ? (this.hit(st.x) ? 'Đường này đâm vào cột nên không ghi được. Kéo sang một bên.' : 'Mọi bài mẫu bạn ghi đều phải né được cột.') : st.mode ? 'Robot bốc nguyên một kiểu trong các bài mẫu rồi đi trọn kiểu ấy.' : this.hit(m) ? 'Không bài mẫu nào đâm cột. Nhưng đường trung bình của chúng thì đi thẳng vào giữa.' : 'Robot đi theo trung bình của các đường bạn đã vẽ, đó là nghiệm của sai số bình phương.'; },
  goals: [
    {ask: 'Ghi ít nhất 2 bài mẫu đều né được cột, mà robot lại đâm cột.', ok: st => { const p = PLAY.twosides, m = p.mid(st); return !st.mode && st.demo.length >= 2 && p.hit(m); }, say: 'Trung bình của hai hành động tốt có thể là một hành động tệ. Loss bình phương không biết điều đó.'},
    {ask: 'Vẫn để robot lấy trung bình. Làm mẫu lại để có ít nhất 3 bài và robot tới đích.', ok: st => { const p = PLAY.twosides; return !st.mode && st.demo.length >= 3 && !p.hit(p.mid(st)); }, say: 'Nếu người làm mẫu nhất quán thì trung bình vẫn ổn. Ngoài đời thì bạn hiếm khi ép được mọi người đi cùng một phía.'},
    {ask: 'Có bài mẫu ở cả hai phía mà robot vẫn tới đích.', ok: st => { const p = PLAY.twosides; return st.demo.some(x => x < 200) && st.demo.some(x => x > 200) && st.mode && !p.hit(p.mid(st)); }, say: 'Policy giữ được cả hai kiểu rồi bốc một thì không phải đứng giữa. Token rời rạc hay diffusion policy cho robot khả năng ấy.'}
  ],
  demo: [e => { e.btn('add'); e.drag('x', 110, 0); e.btn('add'); }, e => { e.btn('zero'); [110, 95, 120].forEach(x => { e.drag('x', x, 0); e.btn('add'); }); }, e => { e.drag('x', 300, 0); e.btn('add'); e.btn('mode'); }]
};
PLAY.expectbeam = {
  t: 'Giữ bập bênh thăng bằng để tìm expectile',
  hook: 'Năm quả nặng là năm giá trị $Q$ có trong dữ liệu. Kéo trụ cam tới chỗ thanh nằm ngang: đó là $V$. Tăng $\\tau$ thì các quả bên phải trụ nặng thêm, các quả bên trái nhẹ đi.',
  make: () => ({q: [1, 2, 3, 4, 6], m: 5, tau: .5}),
  turn(st, m) { return K.sum(st.q.map(q => q > m ? st.tau * (q - m) : (1 - st.tau) * (q - m))); },
  root(st) { let a = 0, b = 10; for (let i = 0; i < 40; i++) { const c = (a + b) / 2; if (this.turn(st, c) > 0) a = c; else b = c; } return a; },
  flat(st) { return Math.abs(st.m - this.root(st)) < .13; },
  drag: Object.assign({m: (st, x) => { st.m = Math.round(K.clamp((x - 30) / 34, 0, 10) * 20) / 20; }, tau: (st, x) => { st.tau = Math.round(K.clamp(.5 + (x - 120) / 200 * .45, .5, .95) * 20) / 20; }}, Object.fromEntries([0, 1, 2, 3, 4].map(i => ['q' + i, (st, x) => { st.q[i] = Math.round(K.clamp((x - 30) / 34, 0, 10) * 2) / 2; }]))),
  draw(st, h) {
    const X = v => 30 + v * 34, t = K.clamp(this.turn(st, st.m) * .035, -.13, .13), y = v => 142 + (v - st.m) * 34 * Math.tan(t), ok = this.flat(st), n = {}, px = K.clamp(X(st.m), 20, 380);
    return K.L(X(0), y(0), X(10), y(10), ok ? 'g' : 't', {w: 6}) + K.P([[px, 146], [px - 17, 180], [px + 17, 180]], 'o', {z: 1, f: 'o', w: 1}) + K.L(20, 182, 380, 182, 'd', {w: 1.5}) + K.seq(6, i => K.T(X(i * 2), 200, i * 2, {z: 12, c: 'd'})).join('')
      + K.T(200, 24, ok ? `thăng bằng tại V = ${K.N(st.m)}` : `V = ${K.N(st.m)} · bập bênh nghiêng ${this.turn(st, st.m) > 0 ? 'phải' : 'trái'}`, {w: 700, z: 16, c: ok ? 'g' : 't'})
      + K.L(120, 246, 320, 246, 'l', {w: 4}) + K.T(92, 251, 'τ', {a: 'end', w: 700}) + K.T(340, 251, K.N(st.tau), {a: 'start', w: 700}) + K.T(200, 274, `mỗi quả bên phải nặng ${K.N(st.tau)}, bên trái nặng ${K.N(1 - st.tau)}`, {z: 12, c: 'd'}) + h('tau', 120 + (st.tau - .5) / .45 * 200, 246, {c: 'p', label: 'Tau', val: K.N(st.tau)})
      + st.q.map((q, i) => { n[q] = (n[q] || 0) + 1; const w = q > st.m ? st.tau : 1 - st.tau; return h('q' + i, X(q), y(q) - 16 - (n[q] - 1) * 24, {c: 'b', r: 5 + 10 * Math.sqrt(w), hit: 16, label: 'Giá trị Q ' + (i + 1), val: K.N(q), now: q}); }).join('') + h('m', px, 176, {c: 'o', r: 9, hit: 20, label: 'Trụ V', val: K.N(st.m)});
  },
  say(st) { const r = this.root(st), top = Math.max(...st.q); return this.flat(st) ? (st.tau === .5 ? 'Với $\\tau=0{,}5$ hai bên nặng như nhau, nên điểm cân chính là trung bình.' : `Điểm cân là $${K.NM(r)}$, còn giá trị lớn nhất trong dữ liệu là $${K.NM(top)}$. Expectile đi về phía max mà không vượt qua nó.`) : 'Lực xoay của mỗi quả bằng trọng lượng nhân khoảng cách tới trụ. Kéo trụ về phía thanh đang chúi xuống.'; },
  goals: [
    {ask: 'Với $\\tau=0{,}5$, kéo trụ tới chỗ thăng bằng.', ok: st => st.tau === .5 && PLAY.expectbeam.flat(st), say: 'Bạn vừa tìm trung bình của năm giá trị mà không cộng gì cả.'},
    {ask: 'Kéo $\\tau$ lên $0{,}9$ rồi tìm lại chỗ thăng bằng.', ok: st => st.tau === .9 && PLAY.expectbeam.flat(st), say: 'Trụ dời về phía các giá trị cao. IQL dùng điểm này thay cho phép max, và chỉ hỏi những hành động có trong dữ liệu.'},
    {ask: 'Giữ $\\tau=0{,}9$, chỉ kéo một quả nặng để điểm cân vượt quá 6. Nhớ dời trụ theo.', ok: st => st.tau === .9 && PLAY.expectbeam.flat(st) && st.m > 6 && st.q.filter(q => q > 5).length === 1, say: 'Một giá trị sai ở đuôi kéo được cả $V$ đi. Expectile không miễn nhiễm với ngoại lệ, $\\tau$ càng cao càng dễ bị kéo.'}
  ],
  demo: [e => e.drag('m', 30 + 3.2 * 34, 0), e => { e.drag('tau', 120 + .4 / .45 * 200, 0); e.drag('m', 30 + PLAY.expectbeam.root(e.st) * 34, 0); }, e => { e.drag('q4', 370, 0); e.drag('m', 30 + PLAY.expectbeam.root(e.st) * 34, 0); }]
};
PLAY.lotto = {
  t: 'Đặt hàng 1 điểm, nhận về bao nhiêu?',
  hook: 'Kho dữ liệu có 20 ván chọn an toàn và 20 ván mua vé số. Kéo vạch mục tiêu: policy chỉ bắt chước các ván đạt từ vạch trở lên. Rồi xem khi chạy thật nó được mấy điểm.',
  make: () => ({g: .25, w: 2}),
  mix(st) { const s = st.g <= .5 ? 20 : 0, t = st.g <= 0 ? 20 : st.w, p = s + t ? t / (s + t) : 0; return {s, t, p, real: p * st.w / 20 + (1 - p) * .5}; },
  drag: {g: (st, x, y) => { st.g = Math.round(K.clamp((178 - y) / 140, 0, 1) * 20) / 20; }, w: (st, x) => { st.w = Math.round(K.clamp((x - 140) / 190 * 20, 1, 20)); }},
  draw(st, h) {
    const Y = v => 178 - v * 140, d = this.mix(st), on = v => v >= st.g, dot = (x, y, c, keep) => K.C(x, y, 5.5, keep ? c : 's3', {s: c, sw: 1.5, o: keep ? 1 : .55});
    return [0, .5, 1].map(v => K.T(28, Y(v) + 5, K.N(v, 1), {a: 'end', z: 13, c: 'd'}) + K.L(36, Y(v), 256, Y(v), 'l', {w: 1})).join('') + K.T(86, 16, 'an toàn', {z: 13, w: 700, c: 'b'}) + K.T(196, 16, 'vé số', {z: 13, w: 700, c: 'o'})
      + K.seq(20, i => dot(50 + i % 7 * 13, Y(.5) - 6 + Math.floor(i / 7) * 13 - 7, 'b', on(.5))).join('') + K.seq(20, i => { const win = i < st.w, j = win ? i : i - st.w; return dot(158 + j % 7 * 13, Y(win ? 1 : 0) + (win ? 1 : -1) * (Math.floor(j / 7) * 13), 'o', on(win ? 1 : 0)); }).join('')
      + K.L(36, Y(st.g), 262, Y(st.g), 'p', {w: 2.5, da: '6 4'}) + K.T(336, 34, 'policy học được', {z: 12, c: 'd'}) + K.R(290, 46, 92, 16, 'b', {r: 4}) + K.R(290 + 92 * (1 - d.p), 46, 92 * d.p, 16, 'o', {r: 4}) + K.T(336, 82, `mua vé số ${K.pc(d.p)}`, {z: 13}) + K.T(336, 118, 'đặt hàng ' + K.N(st.g), {c: 'p', w: 700}) + K.T(336, 150, K.N(d.real), {z: 26, w: 700, c: d.real >= .45 ? 'g' : 'r'}) + K.T(336, 170, 'điểm khi chạy thật', {z: 12, c: 'd'})
      + K.L(140, 232, 330, 232, 'l', {w: 4}) + K.T(120, 237, 'số vé trúng', {a: 'end', z: 13, c: 'd'}) + K.T(350, 237, `${st.w}/20`, {a: 'start', w: 700}) + K.T(200, 266, `vé số trung bình ${K.N(st.w / 20)} · an toàn trung bình 0,5`, {z: 13, w: 700})
      + h('g', 268, Y(st.g), {c: 'p', label: 'Mục tiêu đặt hàng', val: K.N(st.g) + ' điểm', now: st.g * 100}) + h('w', 140 + st.w / 20 * 190, 232, {c: 'o', label: 'Số vé trúng trong 20', val: st.w + ' vé'});
  },
  say(st) { const d = this.mix(st); return d.s === 0 ? `Mọi ván đạt mức này đều là vé số trúng, nên policy chỉ học mua vé. ${st.w < 10 ? 'Nó học theo người may mắn.' : 'Lần này vé số thật sự tốt nên làm theo không sao.'}` : st.g <= 0 ? 'Nhận mọi ván thì policy bắt chước đúng tỉ lệ trong kho, một nửa mua vé.' : `Trong ${d.s + d.t} ván đạt mức này, ${d.s} ván là an toàn. Các vé trượt đã bị loại khỏi tầm nhìn.`; },
  goals: [
    {ask: 'Đặt hàng 1 điểm và xem nhận về bao nhiêu.', ok: st => st.g > .95, say: 'Nhận về 0,1. Mục tiêu cao đã lọc ra toàn người trúng số, và cái may của họ không đi theo hành động.'},
    {ask: 'Giữ kho chỉ có 2 vé trúng. Đặt mục tiêu để điểm chạy thật cao nhất có thể.', ok: st => st.w === 2 && PLAY.lotto.mix(st).real >= .46, say: 'Mục tiêu vừa phải giữ lại các ván an toàn. Vẫn chưa tới $0{,}5$, vì hai vé trúng còn lẫn trong đó.'},
    {ask: 'Đổi số vé trúng để đặt hàng 1 điểm trở thành lựa chọn tốt hơn an toàn.', ok: st => st.g > .95 && PLAY.lotto.mix(st).real > .5, say: 'Cần hơn một nửa số vé trúng. So trung bình của từng hành động trước, rồi mới chọn: cách ấy thấy ngay điều này mà không cần dò mục tiêu.'}
  ],
  demo: [e => e.drag('g', 0, 38), e => e.drag('g', 0, 108), e => { e.drag('g', 0, 38); e.drag('w', 260, 0); }]
};

}

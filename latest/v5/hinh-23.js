{ const K = ANIM_V5.kit;
/* Mixture of experts. */
PLAY.gatekeeper = {
  t: 'Bạn đứng ở quầy phân luồng',
  hook: 'Tám token tới lần lượt, mỗi expert có số chỗ giới hạn. Phần trăm trên cửa cho biết expert ấy hợp với token đang chờ tới đâu. Bấm một cửa để gửi. Cửa đầy thì token rơi.',
  p: [[.6, .1, .28, .02], [.55, .3, .1, .05], [.1, .75, .1, .05], [.5, .05, .05, .4], [.9, .04, .03, .03], [.2, .1, .65, .05], [.85, .05, .06, .04], [.15, .7, .05, .1]],
  make: () => ({to: [], cap: 3}),
  // Đi theo thứ tự tới; cửa còn chỗ thì nhận, hết chỗ thì rơi.
  info(st) { const q = [[], [], [], []], drop = []; let fit = 0; st.to.forEach((e, i) => { if (q[e].length < st.cap) { q[e].push(i); fit += this.p[i][e]; } else drop.push(i); }); return {q, drop, fit, free: 4 * st.cap - K.sum(q.map(a => a.length)), top: st.to.every((e, i) => this.p[i][e] === Math.max(...this.p[i]))}; },
  press(st, id) { if (st.to.length < 8) st.to = [...st.to, +id]; },
  btn: [['undo', 'Gọi token cuối lại', st => { st.to = st.to.slice(0, -1); }, st => st.to.length > 0], ['cap', st => st.cap === 3 ? 'Mỗi cửa 5 chỗ, từ đầu' : 'Mỗi cửa 3 chỗ, từ đầu', st => { st.cap = 8 - st.cap; st.to = []; }], ['new', 'Gọi lại cả tám', st => { st.to = []; }, st => st.to.length > 0]],
  draw(st, h, zone) {
    const d = this.info(st), now = st.to.length, best = now < 8 ? Math.max(...this.p[now]) : 0;
    return K.T(14, 31, now < 8 ? 'đang tới' : 'đã xong', {a: 'start', z: 13, c: 'd'}) + this.p.map((_, i) => K.C(106 + i * 38, 26, 14, d.drop.includes(i) ? 'r' : i < now ? 's3' : i === now ? 'p' : 's2', {s: i === now ? 't' : 'l'}) + K.T(106 + i * 38, 31, i + 1, {z: 13, w: 700, c: i === now || d.drop.includes(i) ? 's2' : i < now ? 'd' : 't'})).join('')
      + K.seq(4, e => { const x = 10 + e * 96, v = now < 8 ? this.p[now][e] : 0, full = d.q[e].length >= st.cap; return K.R(x, 52, 90, 182, 's2', {s: full ? 'r' : v === best && v ? 'g' : 'l', sw: v === best && v ? 2 : 1, r: 10}) + K.T(x + 45, 72, 'expert ' + (e + 1), {z: 13, w: 700}) + (now < 8 ? K.R(x + 10, 80, 70, 8, 's3', {r: 4}) + K.R(x + 10, 80, 70 * v, 8, 'p', {r: 4}) + K.T(x + 45, 106, 'hợp ' + K.pc(v), {z: 12, c: 'd'}) : '')
        + K.seq(st.cap, k => { const y = 206 - k * 22, i = d.q[e][k]; return K.R(x + 14, y, 62, 19, i === undefined ? 's2' : 'b', {s: i === undefined ? 'l' : 'b', da: i === undefined ? '3 3' : '', r: 5}) + (i === undefined ? '' : K.T(x + 45, y + 14, 'token ' + (i + 1), {z: 12, c: 's2', w: 700})); }).join('') + zone(e, x, 52, 90, 182, `Gửi tới expert ${e + 1}`); }).join('')
      + K.T(14, 262, `rơi ${d.drop.length} · trống ${d.free}`, {a: 'start', w: 700, c: d.drop.length ? 'r' : 't'}) + K.T(386, 262, `tổng độ hợp ${K.N(d.fit)}`, {a: 'end', w: 700});
  },
  say(st) { const d = this.info(st), i = st.to.length; if (i === 8) return `Xong. ${d.drop.length ? `Token ${d.drop.map(x => x + 1).join(', ')} đi thẳng qua đường nối tắt, lớp này không xử lý.` : 'Token nào cũng có người xử lý.'}`; const e = this.p[i].indexOf(Math.max(...this.p[i])); return d.q[e].length >= st.cap ? `Token ${i + 1} thích expert ${e + 1} nhất, nhưng cửa ấy đã đầy.` : `Token ${i + 1} thích expert ${e + 1} nhất. Phía sau còn ${7 - i} token nữa.`; },
  goals: [
    {ask: 'Làm router ngây thơ: gửi mỗi token tới đúng expert nó thích nhất, cho tới hết.', ok: st => st.to.length === 8 && st.cap === 3 && PLAY.gatekeeper.info(st).top, say: 'Hai token bị rơi, trong khi expert 4 không có ai. Token 7 rất cần expert 1 mà lại tới muộn.'},
    {ask: 'Làm lại, vẫn 3 chỗ mỗi cửa: không token nào rơi và tổng độ hợp từ $4{,}9$ trở lên.', ok: st => st.to.length === 8 && st.cap === 3 && !PLAY.gatekeeper.info(st).drop.length && PLAY.gatekeeper.info(st).fit >= 4.9 - 1e-9, say: 'Vài token chịu nhận lựa chọn thứ hai để nhường chỗ. Cân tải tốt là nhường ở chỗ ít thiệt nhất.'},
    {ask: 'Cho mỗi cửa 5 chỗ, rồi lại gửi ai cũng tới expert nó thích nhất.', ok: st => st.to.length === 8 && st.cap === 5 && PLAY.gatekeeper.info(st).top, say: 'Không ai rơi, nhưng 12 trên 20 chỗ bỏ trống mà vẫn tốn thời gian chạy. Nới sức chứa chỉ đổi loại lãng phí này lấy loại khác.'}
  ],
  demo: [e => [0, 0, 1, 0, 0, 2, 0, 1].forEach(e.press), e => { e.btn('new'); [0, 1, 1, 3, 0, 2, 0, 1].forEach(e.press); }, e => { e.btn('cap'); [0, 0, 1, 0, 0, 2, 0, 1].forEach(e.press); }]
};
PLAY.vshape = {
  t: 'Hai đường thẳng và một chữ V',
  hook: 'Mỗi chuyên gia chỉ biết vẽ một đường thẳng. Kéo bốn đầu mút để hai người khớp các chấm. Nút bên dưới đổi luật: cả nhóm lấy trung bình, hay mỗi chấm chỉ tính cho người đoán gần hơn.',
  X: K.seq(21, i => i / 10 - 1),
  make: () => ({l: [[.9, 1.1], [.6, -.3]], solo: false}),
  tween: ['l'], step: 6,
  err(st) { return K.sum(this.X.map(x => { const [a, b] = st.l.map(([u, v]) => K.mix(u, v, (x + 1) / 2) - Math.abs(x)); return st.solo ? Math.min(a * a, b * b) : ((a + b) / 2) ** 2; })) / 21; },
  drag: [[0, 0], [0, 1], [1, 0], [1, 1]].reduce((o, [e, k]) => (o['e' + e + k] = (st, x, y) => { const v = K.clamp((146 - y) / 92, -1.2, 1.3); st.l = st.l.map((q, i) => i === e ? q.map((w, j) => j === k ? v : w) : q); }, o), {}),
  btn: [['mode', st => st.solo ? 'Đổi luật: cả nhóm lấy trung bình' : 'Đổi luật: mỗi chấm một người', st => { st.solo = !st.solo; }]],
  draw(st, h) {
    const X = x => 200 + x * 150, Y = v => 146 - v * 92, col = ['b', 'o'];
    return K.L(20, Y(0), 380, Y(0), 'l') + st.l.map(([a, b], i) => K.L(X(-1), Y(a), X(1), Y(b), col[i], {w: 3, da: st.solo ? '' : '5 5'})).join('') + (st.solo ? '' : K.L(X(-1), Y((st.l[0][0] + st.l[1][0]) / 2), X(1), Y((st.l[0][1] + st.l[1][1]) / 2), 'g', {w: 4}))
      + this.X.map(x => { const [a, b] = st.l.map(([u, v]) => Math.abs(K.mix(u, v, (x + 1) / 2) - Math.abs(x))); return K.C(X(x), Y(Math.abs(x)), 5, st.solo ? (a <= b ? 'b' : 'o') : 'd'); }).join('')
      + K.T(200, 274, `${st.solo ? 'mỗi chấm một người' : 'cả nhóm: đường xanh lá'} · sai số ${K.N(this.err(st), 3)}`, {w: 700}) + st.l.map((q, e) => q.map((v, k) => h('e' + e + k, X(k ? 1 : -1) + (k ? 1 : -1) * (e ? 24 : 6), Y(v), {c: col[e], r: 8, label: `Chuyên gia ${e + 1}, đầu ${k ? 'phải' : 'trái'}`, val: K.N(v)})).join('')).join('');
  },
  say(st) { return st.solo ? `Màu của chấm cho biết ai đang nhận nó. Người kia không bị phạt vì chấm ấy, sai bao nhiêu cũng được.` : 'Trung bình của hai đường thẳng vẫn là một đường thẳng, kéo kiểu nào cũng không gãy được ở giữa.'; },
  goals: [
    {ask: 'Giữ luật cả nhóm, đưa sai số xuống dưới $0{,}1$.', ok: st => !st.solo && PLAY.vshape.err(st) < .1, say: 'Đây gần như là sàn rồi, khoảng $0{,}092$. Hai người sửa chung một sai số nên không ai được chuyên về bên nào.'},
    {ask: 'Đổi luật sang mỗi chấm một người, đưa sai số xuống dưới $0{,}005$.', ok: st => st.solo && PLAY.vshape.err(st) < .005, say: 'Mỗi người lo một cánh. Ở nửa không phải của mình, họ đoán sai rất xa mà không sao cả.'},
    {ask: 'Giữ nguyên hai đường ấy, đổi luật về cả nhóm.', ok: st => { const s = {l: st.l, solo: true}; return !st.solo && PLAY.vshape.err(s) < .005; }, say: 'Hai chuyên gia giỏi mà lấy trung bình thì hỏng cả hai. Phải có gate gửi đúng việc cho đúng người.'}
  ],
  demo: [e => { e.drag('e00', 0, 146 - .52 * 92); e.drag('e01', 0, 146 - .52 * 92); e.drag('e10', 0, 146 - .52 * 92); e.drag('e11', 0, 146 - .52 * 92); }, e => { e.btn('mode'); e.drag('e00', 0, 54); e.drag('e01', 0, 238); e.drag('e10', 0, 238); e.drag('e11', 0, 54); }, e => e.btn('mode')]
};
PLAY.rookie = {
  t: 'Mười lượt, ba expert, bạn tin ai?',
  hook: 'Mỗi lượt bạn gửi một lô token cho một expert và nhận điểm bằng tay nghề hiện tại của nó. Expert được giao việc thì giỏi lên, nhưng mỗi người có một trần bạn chưa biết. Bấm để chọn.',
  s0: [.5, .45, .4], top: [.6, .92, .7],
  make: () => ({s: [.5, .45, .4], log: [], pts: 0, auto: 0}),
  tween: ['s', 'pts'],
  // Mỗi lượt đi được một phần tư quãng đường còn lại tới trần.
  give(st, e) { if (st.log.length >= 10) return; st.pts += st.s[e]; st.log = [...st.log, e]; st.s = st.s.map((v, i) => i === e ? v + .25 * (this.top[i] - v) : v); },
  press(st, id) { this.give(st, +id); },
  btn: [['auto', 'Để router chọn', st => { if (st.log.length < 10) { st.auto++; PLAY.rookie.give(st, st.s.indexOf(Math.max(...st.s))); } }, st => st.log.length < 10], ['new', 'Ván mới', st => { Object.assign(st, PLAY.rookie.make()); }, st => st.log.length > 0]],
  router() { const st = this.make(); K.seq(10).forEach(() => this.give(st, st.s.indexOf(Math.max(...st.s)))); return st.pts; },
  draw(st, h, zone) {
    const col = ['b', 'o', 'g'], end = st.log.length === 10, m = Math.max(...st.s);
    return K.T(16, 28, `lượt ${st.log.length} / 10`, {a: 'start', z: 13, c: 'd'}) + K.T(384, 28, `điểm ${K.N(st.pts)}`, {a: 'end', w: 700, z: 17})
      + K.seq(3, e => { const x = 16 + e * 126, H = 104; return K.R(x, 42, 116, 164, 's2', {s: st.s[e] === m ? 'p' : 'l', sw: st.s[e] === m ? 2.5 : 1, r: 10}) + K.T(x + 58, 62, 'expert ' + 'ABC'[e], {w: 700, z: 14}) + K.R(x + 38, 180 - H, 40, H, 's3', {r: 5}) + K.R(x + 38, 180 - H * st.s[e], 40, H * st.s[e], col[e], {r: 5}) + (end ? K.L(x + 30, 180 - H * this.top[e], x + 86, 180 - H * this.top[e], 'r', {w: 3}) : '') + K.T(x + 58, 199, 'tay nghề ' + K.N(st.s[e]), {z: 12, c: 'd'}) + zone(e, x, 42, 116, 164, 'Giao việc cho expert ' + 'ABC'[e]); }).join('')
      + K.seq(10, i => K.R(48 + i * 31, 218, 27, 22, st.log[i] === undefined ? 's2' : col[st.log[i]], {s: 'l', r: 5}) + (st.log[i] === undefined ? '' : K.T(61.5 + i * 31, 234, 'ABC'[st.log[i]], {z: 13, w: 700, c: 's2'}))).join('') + K.T(200, 264, end ? 'vạch đỏ là trần thật của từng expert' : 'viền tím: expert đang có điểm cao nhất, router sẽ chọn', {z: 13, c: 'd'});
  },
  say(st) { const n = K.seq(3, e => st.log.filter(x => x === e).length); return st.log.length < 10 ? `Đã giao việc: A ${n[0]} lượt, B ${n[1]} lượt, C ${n[2]} lượt. Ai chưa được giao thì điểm đứng yên.` : `Hết lượt với $${K.NM(st.pts)}$ điểm. Luôn theo router thì được $${K.NM(this.router())}$.`; },
  goals: [
    {ask: 'Để router tự chọn cả 10 lượt.', ok: st => st.log.length === 10 && st.auto === 10, say: 'A hơn một chút lúc đầu nên nhận hết việc, rồi chạm trần. Hai người kia chưa từng được thử.'},
    {ask: 'Ván mới: tự chọn và hơn điểm của router ít nhất 1 điểm.', ok: st => st.log.length === 10 && st.pts >= PLAY.rookie.router() + 1, say: 'Chịu thiệt vài lượt đầu để thử người mới, rồi lời về sau. Nhiễu thêm vào router cũng để làm việc này.'}
  ],
  demo: [e => K.seq(10).forEach(() => e.btn('auto')), e => { e.btn('new'); K.seq(10).forEach(() => e.press(1)); }]
};
PLAY.batchtime = {
  t: 'Khi nào thì cho lô xuất phát?',
  hook: 'Mỗi giây có 6 token tới, mỗi token cần 2 trong 16 expert. Expert nào có token ghé là phải đọc trọn từ bộ nhớ, dù chỉ một token. Bấm mở cửa, rồi tự quyết lúc nào chạy lô.',
  make: () => ({run: false, t: 0, q: [], n: 0, wait: 0, reads: 0, lit: [], last: 0, seen: 0}),
  need: i => { const r = K.rng(i * 7907 + 3); r(); r(); const a = Math.floor(r() * 16); let b = Math.floor(r() * 15); if (b >= a) b++; return [a, b]; },
  tick(st, dt) { st.t += dt; while (st.seen < Math.floor(st.t * 6) && st.q.length < 48) { st.seen++; st.q = [...st.q, [st.seen, st.seen / 6]]; } if (st.t >= 20) st.run = false; },
  btn: [['run', st => st.run ? 'Tạm dừng' : st.t >= 20 ? 'Hết giờ' : 'Mở cửa', st => { if (st.t < 20) st.run = !st.run; }, st => st.t < 20], ['go', 'Chạy lô này', st => { const P = PLAY.batchtime, s = new Set(st.q.flatMap(([i]) => P.need(i))); st.lit = [...s]; st.last = st.q.length; st.reads += s.size; st.wait += K.sum(st.q.map(([, at]) => st.t - at)); st.n += st.q.length; st.q = []; }, st => st.q.length > 0], ['new', 'Ca mới', st => { Object.assign(st, PLAY.batchtime.make()); }, st => st.t > 0]],
  avg: st => st.n ? [st.wait / st.n, st.reads / st.n] : null,
  draw(st) {
    const a = this.avg(st), row = (y, n, v, max, tx) => K.T(210, y, n, {a: 'start', z: 13, c: 'd'}) + K.T(386, y, tx, {a: 'end', w: 700}) + K.R(210, y + 8, 176, 10, 's3', {r: 5}) + K.R(210, y + 8, 176 * Math.min(1, v / max), 10, 'o', {r: 5});
    return K.T(16, 28, `giây ${K.N(st.t, 1)} / 20`, {a: 'start', z: 13, c: 'd'}) + K.T(384, 28, `đã phục vụ ${st.n} token`, {a: 'end', z: 13, c: 'd'})
      + K.R(14, 40, 372, 58, 's2', {s: 'l', r: 8}) + st.q.map((_, i) => K.C(28 + i % 24 * 15.4, 56 + Math.floor(i / 24) * 26, 5.5, 'p')).join('') + (st.q.length ? '' : K.T(200, 74, 'chưa có token nào chờ', {z: 13, c: 'd'}))
      + K.T(16, 126, st.last ? `lô vừa rồi: ${st.last} token, đọc ${st.lit.length} expert` : '16 expert trong bộ nhớ', {a: 'start', z: 13, c: 'd'}) + K.seq(16, i => K.R(16 + i % 8 * 23, 138 + Math.floor(i / 8) * 32, 20, 28, st.lit.includes(i) ? 'o' : 's3', {r: 5})).join('')
      + row(150, 'chờ trung bình', a ? a[0] : 0, 3, a ? K.N(a[0]) + ' giây' : '?') + row(196, 'lần đọc mỗi token', a ? a[1] : 0, 2, a ? K.N(a[1]) : '?') + K.T(200, 252, `đang chờ ${st.q.length} token`, {w: 700, z: 17});
  },
  say(st) { return !st.last ? 'Một token đi riêng thì phải đọc 2 expert chỉ cho mình nó.' : `Lô $${st.last}$ token đọc $${st.lit.length}$ expert. Theo công thức, trung bình một lô như vậy đọc $${K.NM(16 * (1 - .875 ** st.last), 1)}$.`; },
  goals: [
    {ask: 'Phục vụ ít nhất 24 token với thời gian chờ trung bình dưới nửa giây.', ok: st => { const a = PLAY.batchtime.avg(st); return st.n >= 24 && a[0] < .5; }, say: 'Khách vui, còn bộ nhớ phải đọc nhiều lần cho mỗi token. Phép nhân ma trận không tăng, tiền đọc trọng số mới tăng.'},
    {ask: 'Ca mới: phục vụ ít nhất 24 token với chưa tới $0{,}9$ lần đọc cho mỗi token.', ok: st => { const a = PLAY.batchtime.avg(st); return st.n >= 24 && a[1] < .9; }, say: 'Lô lớn thì các token dùng chung expert đã đọc. Ở lô đủ lớn cả 16 đều thức, thêm token gần như miễn phí, còn khách thì phải chờ.'}
  ],
  demo: [e => { e.btn('run'); K.seq(7).forEach(() => { e.tick(.7); e.btn('go'); }); }, e => { e.btn('new'); e.btn('run'); K.seq(2).forEach(() => { e.tick(4); e.btn('go'); }); }]
};
PLAY.border = {
  t: 'Token đứng sát biên giới',
  hook: 'Ba mặt dốc là điểm số của ba expert, mặt nào cao nhất tại chỗ token đứng thì expert ấy được gọi. Trainer tính lại với sai số làm tròn, nên thấy token ở một chỗ hơi khác: đám chấm nhỏ. Kéo token để xem bao nhiêu chấm rơi sang mặt khác.',
  make: () => ({x: -40, y: -50, fine: false, rep: false}),
  own: (x, y) => Math.floor((((Math.atan2(x, -y) * 180 / Math.PI + 420) % 360 + 360) % 360) / 120) % 3,
  cloud: (() => { const r = K.rng(19); return K.seq(400, () => [K.gauss(r), K.gauss(r)]); })(),
  info(st) { const s = st.fine ? 14 / 8 : 14, me = this.own(st.x, st.y), pts = this.cloud.map(([a, b]) => [st.x + s * a, st.y + s * b]), bad = pts.map(([x, y]) => +(this.own(x, y) !== me)), raw = K.sum(bad) / 400, p = st.rep ? 0 : raw; return {me, pts, bad, raw, p, all: 1 - (1 - p) ** 24}; },
  drag: {tok: (st, p) => { let a = p[0] * 40, b = -p[1] * 40; const l = Math.hypot(a, b); if (l > 92) { a *= 92 / l; b *= 92 / l; } st.x = a; st.y = b; }},
  view: {at: [.4, -.3, .35], span: 5.9, yaw: -18, pitch: 45, floor: -.03},
  score: (x, y) => K.seq(3, e => (x * Math.sin(e * 2 * Math.PI / 3) - y * Math.cos(e * 2 * Math.PI / 3)) / 40),
  btn: [['fine', st => st.fine ? 'Dùng lại bf16' : 'Dùng fp16, lưới mịn hơn 8 lần', st => { st.fine = !st.fine; }], ['rep', st => st.rep ? 'Tắt replay' : 'Bật replay', st => { st.rep = !st.rep; }]],
  world(st, w) {
    const d = this.info(st), col = ['b', 'o', 'g'], up = .55, top = (x, y) => up * Math.max(...this.score(x, y)), at = (x, y, h = 0) => [x / 40, -y / 40, top(x, y) + h], ray = (t, l) => [l * Math.sin(t), -l * Math.cos(t)], turn = Math.PI * 2 / 3;
    K.seq(3, e => {
      w.skin((u, v) => at(...ray((e - .5 + u) * turn, 112 * v)), {n: [18, 10], c: 's3', c2: col[e], lo: -.4, hi: 1.4, wire: 2, o: .85});
      w.rod([0, 0, .015], at(...ray((e + .5) * turn, 112), .015), .022, 't', {tip: 'Đường biên: hai expert bằng điểm nhau'});
      w.text(at(...ray(e * turn, 100)), 'expert ' + (e + 1), {c: col[e], w: 700, dy: -12});
    });
    d.pts.slice(0, 90).forEach(([x, y], i) => { const l = Math.hypot(x, y), k = l > 111 ? 111 / l : 1; w.ball(at(x * k, y * k, .03), .035, d.bad[i] ? 'r' : 't'); });
    // Cọc điểm: ba hạt là điểm của ba expert ngay tại chỗ token.
    const s = this.score(st.x, st.y), x = 3.2, y = -1.7, z = v => .85 + v * .34;
    w.rod([x, y, z(-2.35)], [x, y, z(2.35)], .02, 'd'); s.forEach((v, e) => { w.rod([x, y, z(v)], [x + (e - 1) * .2, y, z(v)], .012, 'd'); w.ball([x + (e - 1) * .2, y, z(v)], .1, col[e], {tip: `Expert ${e + 1} được $${K.NM(v)}$ điểm${e === d.me ? ', cao nhất nên được gọi' : ''}`}); }); w.text([x, y, z(-2.35)], 'điểm số', {c: 'd', z: 12, dy: 14});
    w.grip('tok', at(st.x, st.y, .14), {c: 'p', r: .13, label: 'Token', val: 'đang ở expert ' + (d.me + 1)});
    w.hud(14, 288, `đổi ở một lớp: ${K.pc(d.p)}`, {a: 'start', w: 700, z: 14, c: d.p > .2 ? 'r' : 't'}); w.hud(386, 288, `ít nhất một lần qua 24 lớp: ${K.pc(d.all)}`, {a: 'end', w: 700, z: 14, c: d.all > .2 ? 'r' : 't'});
  },
  say(st) { const d = this.info(st); return st.rep ? `Trainer dùng danh sách expert máy sinh đã ghi, nên không đổi nữa. Điểm số vẫn lệch, nếu tự chọn lại thì $${K.NM(100 * d.raw, 1)}\\%$ sẽ đổi.` : d.p === 0 ? 'Cả đám nằm gọn trong một vùng. Điểm số có rung nhẹ thì expert vẫn vậy.' : 'Chấm đỏ là những lần trainer gọi nhầm expert. Hai hạt cao nhất trên cọc điểm càng sát nhau thì càng nhiều chấm đỏ. Con số qua 24 lớp giả định các lớp đổi độc lập với nhau.'; },
  goals: [
    {ask: 'Kéo token tới chỗ mà một lớp có trên $40\\%$ khả năng đổi expert.', ok: st => !st.rep && PLAY.border.info(st).p > .4, say: 'Top-k là bậc thang: sai số nhỏ xíu, mà token đi qua hẳn một hàm khác.'},
    {ask: 'Tìm một chỗ trông an toàn: một lớp chỉ đổi từ $1\\%$ tới $3\\%$.', ok: st => { const p = PLAY.border.info(st).p; return !st.rep && p >= .01 && p <= .03; }, say: 'Nhìn con số qua 24 lớp kìa. Khoảng $2\\%$ mỗi lớp cộng dồn thành gần $40\\%$, đúng cỡ người ta đo được trên mô hình thật.'},
    {ask: 'Đặt token ngay trên biên, rồi làm cho nó không đổi expert lần nào.', ok: st => { const d = PLAY.border.info(st); return d.raw > .35 && d.p === 0; }, say: 'Lưới mịn hơn cũng không cứu được token nằm đúng biên. Replay thì cứu được, vì nó bỏ hẳn bước chọn lại.'}
  ],
  demo: [e => e.drag('tok', [-1.5 * Math.sin(Math.PI / 3), 1.5 * Math.cos(Math.PI / 3), 0]), e => { for (let a = 0; a < 50; a++) { e.drag('tok', [(a - 50) / 40, 54.9 / 40, 0]); const p = PLAY.border.info(e.st).p; if (p >= .012 && p <= .025) break; } }, e => { e.drag('tok', [-1.5 * Math.sin(Math.PI / 3), 1.5 * Math.cos(Math.PI / 3), 0]); e.btn('rep'); }]
};

}

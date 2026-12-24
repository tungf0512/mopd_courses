{ const K = ANIM_V5.kit;
/* So hai phân phối, sửa cây, cắt đoạn thẳng, thế giới ngang nhau, baseline. */
PLAY.fitbars = {
  t: 'Khớp cột cam vào cột xanh',
  hook: 'Cột xanh là phân phối thật $p$, cột cam là dự đoán $q$. Kéo đỉnh cột nào thì các cột cùng màu tự co giãn để tổng vẫn bằng 1. Thanh dưới là cross-entropy, xẻ làm hai khúc.',
  make: () => ({p: [.45, .3, .2, .05], q: [.1, .2, .3, .4]}),
  step: 5,
  set(a, i, y) { const v = Math.round((192 - y) / 1.7) / 100, x = v < .005 ? 0 : Math.min(1, v), s = 1 - a[i]; a.forEach((o, j) => { if (j !== i) a[j] = s > 1e-9 ? o * (1 - x) / s : (1 - x) / 3; }); a[i] = x; },
  parts(st) { const H = K.sum(st.p.map(v => v > 1e-12 ? -v * Math.log(v) : 0)), bad = st.p.findIndex((v, i) => v > 1e-9 && st.q[i] <= 1e-9), kl = bad >= 0 ? 99 : Math.max(0, K.sum(st.p.map((v, i) => v > 1e-12 ? v * Math.log(v / st.q[i]) : 0))); return {H, kl, bad}; },
  drag: Object.fromEntries(['p', 'q'].flatMap(k => K.seq(4).map(i => [k + i, (st, x, y) => { PLAY.fitbars.set(st[k], i, y); }]))),
  draw(st, h) {
    const d = this.parts(st), X = i => 62 + i * 92, Y = v => 192 - 170 * v, c = v => 24 + K.clamp(v, 0, 3.5) * 100;
    return K.L(16, 192, 384, 192, 'd', {w: 1.5}) + K.seq(4, i => K.R(X(i) - 30, Y(st.p[i]), 27, 170 * st.p[i], 'b', {r: 3, o: .75}) + K.R(X(i) + 3, Y(st.q[i]), 27, 170 * st.q[i], 'o', {r: 3, o: .75}) + K.T(X(i), 210, 'ABCD'[i], {w: 700, z: 13, c: d.bad === i ? 'r' : 't'})).join('')
      + K.R(24, 222, 352, 18, 's3', {r: 0}) + K.R(24, 222, c(d.H) - 24, 18, 'b', {r: 0}) + K.R(c(d.H), 222, c(d.H + d.kl) - c(d.H), 18, d.kl > 90 ? 'r' : 'o', {r: 0})
      + K.T(24, 262, 'entropy của p: ' + K.N(d.H, 3), {a: 'start', z: 13, c: 'b'}) + K.T(200, 262, '+ KL: ' + (d.kl > 90 ? 'vô hạn' : K.N(d.kl, 3)), {a: 'middle', z: 13, c: d.kl > 90 ? 'r' : 'o'}) + K.T(376, 262, '= loss ' + (d.kl > 90 ? 'vô hạn' : K.N(d.H + d.kl, 3)), {a: 'end', w: 700})
      + K.seq(4, i => h('p' + i, X(i) - 17, Y(st.p[i]), {c: 'b', r: 8, hit: 15, label: 'p của ' + 'ABCD'[i], val: K.pc(st.p[i])}) + h('q' + i, X(i) + 17, Y(st.q[i]), {c: 'o', r: 8, hit: 15, label: 'q của ' + 'ABCD'[i], val: K.pc(st.q[i])})).join('');
  },
  say(st) { const d = this.parts(st); return d.bad >= 0 ? `$q$ nói ${'ABCD'[d.bad]} không bao giờ xảy ra, còn $p$ cho nó ${K.pc(st.p[d.bad])}. Một lần gặp là loss vô hạn.` : d.kl < .02 ? `$q$ gần trùng $p$, nên loss chỉ còn là entropy của $p$, tức $${K.NM(d.H, 3)}$ nat. Kéo $q$ thế nào cũng không xuống thấp hơn được.` : `Khúc cam, $${K.NM(d.kl, 3)}$ nat, là phần do $q$ sai. Kéo $q$ chỉ làm khúc này đổi.`; },
  goals: [
    {ask: 'Chỉ kéo cột cam để KL xuống dưới $0{,}02$ nat.', ok: st => PLAY.fitbars.parts(st).kl < .02, say: 'Loss dừng lại ở khúc xanh chứ không về 0. Khúc ấy là entropy của dữ liệu.'},
    {ask: 'Làm KL vô hạn chỉ bằng một cột.', ok: st => PLAY.fitbars.parts(st).bad >= 0, say: '$q$ được phép sai nhiều, nhưng không được gán đúng 0 cho chuyện có thể xảy ra. Chiều ngược lại, $p=0$ mà $q>0$, thì không sao.'},
    {ask: 'Đưa cả loss xuống dưới $0{,}4$ nat.', ok: st => { const d = PLAY.fitbars.parts(st); return d.H + d.kl < .4; }, say: 'Bạn phải đổi cả $p$ cho dữ liệu dễ đoán hơn. Vì vậy loss của hai tập dữ liệu khác nhau không so thẳng được.'}
  ],
  demo: [e => K.seq(8).forEach(() => [0, 1, 2, 3].forEach(i => e.drag('q' + i, 0, 192 - 170 * e.st.p[i]))), e => e.drag('q3', 0, 192), e => { e.drag('q3', 0, 180); e.drag('p0', 0, 192 - 170 * .95); K.seq(8).forEach(() => [1, 2, 3, 0].forEach(i => e.drag('q' + i, 0, 192 - 170 * Math.max(.012, e.st.p[i])))); }]
};
PLAY.treefix = {
  t: 'Sửa hai chỗ rẽ, chọn chỗ nào?',
  hook: 'Mỗi vòng tròn là một chỗ rẽ trong câu, số bên trong là KL tại đó. Đường càng dày thì càng nhiều câu đi qua. Bấm một vòng tròn để dạy student khớp teacher ở đó. Bạn chỉ có hai lần sửa.',
  P: [0, .9, .5, .75, .7, .6, .5, .95],
  Q: [0, .8, .25, .3, .4, .55, .9, .05],
  at: [0, [200, 34], [106, 98], [294, 98], [58, 168], [154, 168], [246, 168], [342, 168]],
  make: () => ({fix: [], lead: 'P'}),
  parts(st) {
    const q = this.Q.map((v, i) => st.fix.includes(i) ? this.P[i] : v), a = st.lead === 'P' ? this.P : q, b = st.lead === 'P' ? q : this.P, go = [0, 1], loc = [0];
    for (let i = 1; i < 8; i++) { loc[i] = Math.max(0, a[i] * Math.log(a[i] / b[i]) + (1 - a[i]) * Math.log((1 - a[i]) / (1 - b[i]))); go[2 * i] = go[i] * a[i]; go[2 * i + 1] = go[i] * (1 - a[i]); }
    return {go, loc, part: loc.map((v, i) => v * go[i]), all: K.sum(loc.map((v, i) => v * (i ? go[i] : 0)))};
  },
  press(st, id) { const i = +id; if (st.fix.includes(i)) st.fix = st.fix.filter(j => j !== i); else if (st.fix.length < 2) st.fix = [...st.fix, i]; },
  btn: [['lead', st => st.lead === 'P' ? 'Để student dẫn đường' : 'Để teacher dẫn đường', st => { st.lead = st.lead === 'P' ? 'Q' : 'P'; st.fix = []; }], ['undo', 'Bỏ các chỗ đã sửa', st => { st.fix = []; }, st => st.fix.length > 0]],
  draw(st, h, zone) {
    const d = this.parts(st), c = st.lead === 'P' ? 'b' : 'o'; let x = 24;
    return K.seq(7, k => { const i = k + 1, [a, b] = this.at[i]; return [2 * i, 2 * i + 1].map((j, s) => { const [u, v] = j < 8 ? this.at[j] : [a + (s ? 22 : -22), 226]; return K.L(a, b, u, v, c, {w: Math.max(.8, 13 * d.go[j]), o: .45}); }).join(''); }).join('')
      + K.seq(7, k => { const i = k + 1, [a, b] = this.at[i], f = st.fix.includes(i); return K.C(a, b, 19, 's2', {s: f ? 'g' : 'r'}) + (f ? '' : K.C(a, b, 18, 'r', {o: K.clamp(d.loc[i] / 1.6, 0, .85)})) + K.T(a, b + (f ? 7 : 5), f ? '✓' : K.N(d.loc[i]), {z: f ? 20 : 13, w: 700, c: f ? 'g' : 't'}) + zone(i, a - 24, b - 22, 48, 44, `Chỗ rẽ ${i}, KL ${K.N(d.loc[i])}, ${K.pc(d.go[i])} câu đi qua`, {on: f}); }).join('')
      + K.seq(7, k => { const w = 330 * d.part[k + 1] / Math.max(.6, d.all), r = K.R(x, 234, w, 14, 'r', {r: 0, s: 's2'}); x += w; return r; }).join('') + K.T(24, 268, `KL cả câu ${K.N(d.all, 3)}`, {a: 'start', w: 700}) + K.T(380, 268, `còn ${2 - st.fix.length} lần sửa`, {a: 'end', z: 13, c: 'd'}) + K.T(20, 26, st.lead === 'P' ? 'teacher dẫn' : 'student dẫn', {a: 'start', z: 13, c});
  },
  say(st) { const d = this.parts(st), m = d.part.indexOf(Math.max(...d.part)); return `Mỗi khúc của thanh đỏ là KL tại một chỗ rẽ nhân với phần câu đi tới đó. Khúc lớn nhất: $${K.NM(d.loc[m])}\\times ${K.NM(d.go[m], 3)}=${K.NM(d.part[m], 3)}$.`; },
  goals: [
    {ask: 'Sửa thử chỗ có số KL lớn nhất và xem KL cả câu giảm bao nhiêu.', ok: st => st.fix.includes(7), say: 'KL ở đó tới $2{,}65$ mà cả câu chỉ bớt khoảng $0{,}07$. Teacher chỉ đi tới đó trong $2{,}5\\%$ số câu.'},
    {ask: 'Teacher dẫn đường: dùng hai lần sửa để KL cả câu xuống dưới $0{,}2$.', ok: st => st.lead === 'P' && PLAY.treefix.parts(st).all < .2, say: 'Chỗ đáng sửa là chỗ vừa sai vừa đông câu đi qua. KL của câu cộng theo tần suất ghé thăm.'},
    {ask: 'Để student dẫn đường, rồi cắt KL cả câu còn dưới một nửa chỉ bằng một lần sửa.', ok: st => { if (st.lead !== 'Q' || st.fix.length !== 1) return false; const g = PLAY.treefix; return g.parts(st).all < g.parts({fix: [], lead: 'Q'}).all / 2; }, say: 'Cùng hai mô hình, nhưng giờ đáng sửa nhất lại là góc mà student hay lạc vào. Ai dẫn đường quyết định bạn học được gì.'}
  ],
  demo: [e => e.press(7), e => { e.btn('undo'); e.press(2); e.press(4); }, e => { e.btn('lead'); e.press(7); }]
};
PLAY.slicer = {
  t: 'Cắt đoạn thẳng cho vừa văn bản',
  hook: 'Mỗi hàng là đoạn còn lại, phóng to ra. Kéo vạch để chọn xác suất cho A, bấm chữ bên trái để đổi văn bản. Phần được giữ càng rộng thì càng tốn ít bit.',
  make: () => ({p: .3, s: [1, 1, 0, 1, 1, 0]}),
  bits: st => K.sum(st.s.map(a => -Math.log2(a ? st.p : 1 - st.p))),
  best(st) { const f = K.sum(st.s) / 6; return f > 0 && f < 1 ? -6 * (f * Math.log2(f) + (1 - f) * Math.log2(1 - f)) : 0; },
  drag: { p: (st, x) => { st.p = K.clamp(Math.round((x - 60) / 2.4) / 100, .02, .98); } },
  press(st, id) { st.s[+id] = 1 - st.s[+id]; },
  draw(st, h, zone) {
    const m = 60 + 240 * st.p, b = this.bits(st);
    return K.T(56, 13, 'A chiếm ' + K.pc(st.p), {a: 'start', z: 13, c: 'b'}) + K.T(304, 13, 'B chiếm ' + K.pc(1 - st.p), {a: 'end', z: 13, c: 'o'}) + K.L(m, 34, m, 212, 't', {w: 1, da: '3 3', o: .5})
      + st.s.map((a, i) => { const y = 46 + i * 28, lo = a ? 60 : m, hi = a ? m : 300; return K.R(60, y, m - 60, 20, 'b', {r: 0, o: a ? .9 : .18}) + K.R(m, y, 300 - m, 20, 'o', {r: 0, o: a ? .18 : .9}) + (i < 5 ? K.P([[lo, y + 20], [hi, y + 20], [300, y + 28], [60, y + 28]], 'n', {z: 1, f: 's3'}) : '') + K.R(16, y - 3, 32, 25, 's3', {r: 6, s: a ? 'b' : 'o'}) + K.T(32, y + 15, a ? 'A' : 'B', {w: 700}) + zone(i, 14, y - 4, 36, 28, `Chữ thứ ${i + 1} là ${a ? 'A' : 'B'}, bấm để đổi`) + K.T(384, y + 15, K.N(-Math.log2(a ? st.p : 1 - st.p)) + ' bit', {a: 'end', z: 13}); }).join('')
      + K.T(20, 238, `cả đoạn: ${K.N(b)} bit`, {a: 'start', z: 17, w: 700, c: b < this.best(st) + .02 ? 'g' : 't'}) + K.T(20, 262, `xác suất gán cho đúng đoạn này: ${K.N(2 ** -b, 4)}`, {a: 'start', z: 13, c: 'd'}) + h('p', m, 34, {c: 'p', r: 9, label: 'Xác suất của A', val: K.pc(st.p)});
  },
  say(st) { const a = K.sum(st.s), b = this.bits(st); return `Đoạn có ${a} chữ A và ${6 - a} chữ B. ${b < this.best(st) + .02 ? 'Vạch đang ở đúng tỉ lệ của A, và không chỗ nào tốn ít hơn.' : a === 6 || !a ? 'Toàn một chữ, nên vạch càng sát mép thì càng rẻ.' : `Có một vị trí vạch tốn ít hơn: $${K.NM(this.best(st))}$ bit.`}`; },
  goals: [
    {ask: 'Kéo vạch tới chỗ đoạn này tốn ít bit nhất. Đừng đổi chữ.', ok: st => K.sum(st.s) === 4 && PLAY.slicer.bits(st) < PLAY.slicer.best(st) + .02, say: 'Vạch dừng ở $4/6$, đúng tần suất của A. Ít bit nhất và likelihood cao nhất là cùng một điểm.'},
    {ask: 'Đổi chữ và kéo vạch để cả đoạn tốn dưới 1 bit.', ok: st => PLAY.slicer.bits(st) < 1, say: 'Sáu chữ mà chưa tới một bit. Đoán gần chắc chắn và đoán đúng thì gần như không phải gửi gì.'},
    {ask: 'Giữ vạch ở trên $95\\%$ rồi thêm một chữ B vào đoạn.', ok: st => st.p >= .95 && K.sum(st.s) < 6, say: 'Một chữ lạ tốn hơn cả năm chữ quen cộng lại. Vạch chạm hẳn $100\\%$ thì chữ ấy tốn vô hạn.'}
  ],
  demo: [e => e.drag('p', 60 + 160, 0), e => { e.press(2); e.press(5); e.drag('p', 292.8, 0); }, e => e.press(3)]
};
PLAY.flipworld = {
  t: 'Dựng thế giới nơi hai mô hình ngang nhau',
  hook: 'Hàng trên là những câu mà hai mô hình trả lời khác nhau: B thắng 9, A thắng 2. Nếu thật ra ngang tài, mỗi câu chỉ là một lần tung đồng xu. Tung thật nhiều thế giới như vậy và xem 9 thắng 2 có lạ không.',
  make: () => ({n: 11, w: K.seq(22, i => i % 11 < 9 ? 1 : 0), hist: K.seq(23, () => 0), tot: 0, run: false, acc: 0, r: K.rng(77003)}),
  k: st => K.sum(st.w.slice(0, st.n)),
  far: (st, c) => Math.abs(c - st.n / 2) >= Math.abs(PLAY.flipworld.k(st) - st.n / 2) - 1e-9,
  exact(st) { let c = 1, s = 0; for (let i = 0; i <= st.n; i++) { if (this.far(st, i)) s += c; c = c * (st.n - i) / (i + 1); } return s / 2 ** st.n; },
  toss(st, m) { for (let j = 0; j < m && st.tot < 4000; j++) { let c = 0; for (let i = 0; i < st.n; i++) if (st.r() < .5) c++; st.hist[c]++; st.tot++; } if (st.tot >= 4000) st.run = false; },
  tick(st, dt) { st.acc += dt * 320; const m = Math.floor(st.acc); st.acc -= m; this.toss(st, m); },
  press(st, id) { st.w[+id] = 1 - st.w[+id]; },
  btn: [['one', 'Tung một thế giới', st => PLAY.flipworld.toss(st, 1), st => !st.run && st.tot < 4000], ['run', st => st.run ? 'Dừng' : 'Tung liên tục', st => { st.run = !st.run; }, st => st.tot < 4000], ['dbl', st => st.n === 11 ? 'Gấp đôi số câu' : 'Về lại 11 câu', st => { if (st.n === 11) { st.w = [...st.w.slice(0, 11), ...st.w.slice(0, 11)]; st.n = 22; } else st.n = 11; st.hist = K.seq(23, () => 0); st.tot = 0; }]],
  draw(st, h, zone) {
    const k = this.k(st), m = Math.max(...st.hist, 1), g = 348 / (st.n + 1), X = c => 26 + c * g, seen = K.sum(st.hist.map((v, c) => c <= st.n && this.far(st, c) ? v : 0));
    return K.seq(st.n, i => { const x = 22 + (i % 11) * 33, y = 14 + Math.floor(i / 11) * 31; return K.R(x, y, 28, 27, st.w[i] ? 'o' : 'b', {r: 6, o: .85}) + K.T(x + 14, y + 19, st.w[i] ? 'B' : 'A', {w: 700, z: 13}) + zone(i, x - 2, y - 1, 32, 29, `Câu ${i + 1}: ${st.w[i] ? 'B' : 'A'} thắng, bấm để đổi`); }).join('')
      + K.L(20, 222, 380, 222, 'd', {w: 1.5}) + st.hist.slice(0, st.n + 1).map((v, c) => K.R(X(c) + 1.5, 222 - 112 * v / m, g - 3, 112 * v / m, this.far(st, c) ? 'r' : 'l', {r: 2}) + (st.n === 11 || c % 2 === 0 ? K.T(X(c) + g / 2, 238, c, {z: 12, c: c === k ? 't' : 'd', w: c === k ? 700 : 400}) : '')).join('') + K.P([[X(k) + g / 2 - 6, 96], [X(k) + g / 2 + 6, 96], [X(k) + g / 2, 105]], 'o', {z: 1, f: 'o'}) + K.T(K.clamp(X(k) + g / 2, 60, 340), 90, 'dữ liệu thật: ' + k, {z: 12, c: 'o'})
      + K.T(20, 264, `${K.N(st.tot)} thế giới · lạ cỡ này: ${st.tot ? K.pc(seen / st.tot) : '?'}`, {a: 'start', w: 700}) + (st.tot >= 300 ? K.T(380, 264, 'tính đúng ' + K.pc(this.exact(st)), {a: 'end', z: 13, c: 'g'}) : '');
  },
  say(st) { return st.tot < 300 ? 'Cột đỏ là những thế giới lệch ít nhất bằng dữ liệu thật, tính cả hai phía.' : `Nếu hai mô hình ngang nhau, chuyện lệch cỡ này xảy ra khoảng $${K.NM(100 * this.exact(st), 1)}\\%$ số lần. Con số ấy là p-value.`; },
  goals: [
    {ask: 'Tung ít nhất 300 thế giới.', ok: st => st.tot >= 300, say: 'Bạn vừa làm một permutation test. Không có công thức nào, chỉ có đồng xu và phép đếm.'},
    {ask: 'Còn 11 câu. Đổi ít câu nhất để p-value xuống dưới $5\\%$.', ok: st => st.n === 11 && PLAY.flipworld.exact(st) < .05, say: 'Một câu đổi phe là qua ngưỡng, từ $6{,}5\\%$ xuống $1{,}2\\%$. Ngưỡng $5\\%$ mong manh tới vậy.'},
    {ask: 'Giữ đúng tỉ lệ 9 thắng 2 mà vẫn đưa p-value xuống dưới $1\\%$.', ok: st => { const g = PLAY.flipworld; return Math.abs(g.k(st) / st.n - 9 / 11) < 1e-9 && g.exact(st) < .01; }, say: 'Cùng tỉ lệ, gấp đôi số câu khác nhau. Bằng chứng đến từ số câu, không chỉ từ tỉ lệ thắng.'}
  ],
  demo: [e => { e.btn('run'); e.tick(2); e.btn('run'); }, e => e.press(9), e => { e.press(9); e.btn('dbl'); e.btn('run'); e.tick(3); e.btn('run'); }]
};
PLAY.zerovar = {
  t: 'Dời mốc để hai lần bốc nói cùng một điều',
  hook: 'Policy chọn hành động 1 hoặc 0. Mỗi lần bốc cho một ước lượng gradient, là hai chấm ở dưới, chấm càng to càng hay gặp. Kéo vạch mốc $b$ (tím) và xem hai chấm chạy, còn trung bình đứng yên.',
  make: () => ({p: .8, f: [.4, 1], b: 0}),
  step: 6,
  parts(st, b = st.b) { const e1 = (st.f[1] - b) * (1 - st.p), e0 = (st.f[0] - b) * -st.p; return {e1, e0, g: st.p * e1 + (1 - st.p) * e0, v: st.p * (1 - st.p) * (e1 - e0) ** 2, mean: st.p * st.f[1] + (1 - st.p) * st.f[0]}; },
  drag: {
    b: (st, x, y) => { st.b = K.clamp(Math.round((150 - y) / .6) / 100, 0, 2); },
    f1: (st, x, y) => { st.f[1] = K.clamp(Math.round((150 - y) / .6) / 100, 0, 2); }, f0: (st, x, y) => { st.f[0] = K.clamp(Math.round((150 - y) / .6) / 100, 0, 2); },
    p: (st, x) => { st.p = K.clamp(Math.round((x - 240) / 1.3) / 100, .05, .95); }
  },
  draw(st, h) {
    const Y = v => 150 - 60 * v, G = v => 200 + 88 * K.clamp(v, -2, 2), d = this.parts(st), z = this.parts(st, 0);
    return K.L(24, 150, 212, 150, 'd', {w: 1.5}) + K.R(50, Y(st.f[1]), 36, 60 * st.f[1], 'b', {r: 3, o: .6}) + K.R(116, Y(st.f[0]), 36, 60 * st.f[0], 'o', {r: 3, o: .6}) + K.L(24, Y(st.b), 200, Y(st.b), 'p', {w: 3}) + K.L(24, Y(d.mean), 178, Y(d.mean), 'g', {w: 1.5, da: '5 4'}) + K.T(68, 175, 'chọn 1', {z: 12, c: 'b'}) + K.T(134, 175, 'chọn 0', {z: 12, c: 'o'})
      + K.T(230, 34, 'mốc b = ' + K.N(st.b), {a: 'start', z: 13, c: 'p'}) + K.T(230, 54, 'reward trung bình ' + K.N(d.mean), {a: 'start', z: 13, c: 'g'}) + K.T(230, 86, 'phương sai ' + K.N(d.v, 4), {a: 'start', w: 700}) + K.T(230, 104, 'khi b = 0: ' + K.N(z.v, 4), {a: 'start', z: 13, c: 'd'}) + K.L(240, 146, 370, 146, 'l', {w: 4}) + K.T(240, 128, 'xác suất chọn 1: ' + K.pc(st.p), {a: 'start', z: 13, c: 'd'})
      + K.L(20, 216, 380, 216, 'd', {w: 1.5}) + K.L(200, 210, 200, 222, 'd') + K.T(200, 246, '0', {z: 12, c: 'd'}) + K.L(G(d.g), 196, G(d.g), 226, 'g', {w: 4}) + K.C(G(d.e0), 216, 5 + 11 * Math.sqrt(1 - st.p), 'o', {o: .85}) + K.C(G(d.e1), 216, 5 + 11 * Math.sqrt(st.p), 'b', {o: .85}) + K.T(200, 268, 'ước lượng gradient từ một lần bốc · vạch xanh lá: trung bình', {z: 13, c: 'd'})
      + h('f1', 68, Y(st.f[1]), {c: 'b', r: 8, hit: 18, label: 'Reward của hành động 1', val: K.N(st.f[1])}) + h('f0', 134, Y(st.f[0]), {c: 'o', r: 8, hit: 18, label: 'Reward của hành động 0', val: K.N(st.f[0])}) + h('b', 200, Y(st.b), {c: 'p', label: 'Mốc b', val: K.N(st.b)}) + h('p', 240 + 130 * st.p, 146, {c: 't', r: 9, label: 'Xác suất chọn hành động 1', val: K.pc(st.p)});
  },
  say(st) { const d = this.parts(st); return `Bốc trúng 1 thì được $${K.NM(d.e1, 3)}$, bốc trúng 0 thì được $${K.NM(d.e0, 3)}$. Trung bình luôn là $${K.NM(d.g, 3)}$, mốc nào cũng vậy.`; },
  goals: [
    {ask: 'Kéo mốc để phương sai còn dưới một phần tư so với lúc $b=0$.', ok: st => { const g = PLAY.zerovar, z = g.parts(st, 0).v; return z > .001 && g.parts(st).v < z / 4; }, say: 'Hai chấm xích lại gần nhau mà vạch trung bình không nhúc nhích. Mốc bớt nhiễu, không làm lệch.'},
    {ask: 'Tìm mốc làm phương sai bằng 0, với hai reward vẫn khác nhau.', ok: st => Math.abs(st.f[0] - st.f[1]) > .2 && PLAY.zerovar.parts(st).v < 2e-5, say: 'Mốc ấy là $(1-p)f(1)+p\\,f(0)$, trọng số bị đảo so với reward trung bình. Lần bốc nào cũng cho cùng một gradient.'},
    {ask: 'Đặt mốc đúng bằng reward trung bình mà phương sai lại lớn hơn lúc $b=0$. Bạn được kéo cả hai cột.', ok: st => { const g = PLAY.zerovar, d = g.parts(st); return Math.abs(st.b - d.mean) < .025 && d.v > g.parts(st, 0).v + .002; }, say: 'Trung bình là mốc tiện, chưa phải mốc tốt nhất. Policy càng lệch về một phía thì càng dễ gặp cảnh này.'}
  ],
  demo: [e => e.drag('b', 0, 150 - 60 * .45), e => e.drag('b', 0, 150 - 60 * .52), e => { e.drag('f0', 0, 150); e.drag('b', 0, 150 - 60 * .8); }]
};

}

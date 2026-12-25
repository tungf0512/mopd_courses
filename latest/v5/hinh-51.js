{ const K = ANIM_V5.kit;
/* Tổng kết và kiểm chứng: tìm điểm tối ưu, vạch chấp nhận, nhìn trộm, có nên thử trước, lái theo băng. */
const rail = (h, id, y, name, u, val, o = {}) => K.L(140, y, 320, y, 'l', {w: 4}) + K.T(122, y + 5, name, {a: 'end', z: 13, c: 'd'}) + K.T(340, y + 5, val, {a: 'start', w: 700}) + h(id, 140 + 180 * u, y, {c: o.c || 'p', r: 9, label: o.label || name, val});
const railAt = x => K.clamp((x - 140) / 180, 0, 1);

PLAY.simplexhunt = {
  t: 'Săn điểm tốt nhất trong tam giác',
  hook: 'Mỗi điểm trên sàn tam giác là một student: càng gần góc nào, càng hay chọn hành động ấy. Hành động C được thưởng nhiều nhất, nhưng teacher đứng gần A. Quả cầu cam cao bao nhiêu là điểm $J$ bấy nhiêu. Kéo nó đi tìm chỗ cao nhất.',
  q: [.5, .3, .2], R: [0, .4, 1],
  make: () => ({p: [.5, .3, .2], b: 1, map: false, seen: [[.5, .3, .2]]}),
  tween: ['p'],
  J(p, b) { const kl = K.sum(p.map((v, i) => v * Math.log(v / this.q[i]))), r = K.sum(p.map((v, i) => v * this.R[i])); return {kl, r, j: r - b * kl}; },
  best(b) { const w = this.q.map((v, i) => v * Math.exp(this.R[i] / b)), z = K.sum(w); return {p: w.map(v => v / z), j: b * Math.log(z)}; },
  xy: p => [1.75 * (p[1] - p[0]), -1.05 + 2.9 * p[2]],
  z: j => 1.15 + 1.35 * Math.max(-.8, j),
  view: {at: [0, .3, .52], span: 4.75, yaw: -22, pitch: 30, floor: -.02},
  dial: {b: {label: 'Dây giữ $\\beta$', min: .2, max: 3, step: .05}},
  drag: {
    p: (st, q) => { const c = (q[1] + 1.05) / 2.9, d = q[0] / 1.75, a = [(1 - c - d) / 2, (1 - c + d) / 2, c].map(v => Math.max(.01, v)), z = K.sum(a); st.p = a.map(v => v / z); if (st.seen.every(o => Math.hypot(...o.map((v, i) => v - st.p[i])) > .07)) st.seen = [...st.seen.slice(-59), [...st.p]]; }
  },
  btn: [['map', st => st.map ? 'Cất mặt đồi' : 'Hiện cả mặt đồi', st => { st.map = !st.map; }]],
  world(st, w) {
    const me = this.J(st.p, st.b), top = this.best(st.b), gap = top.j - me.j, at = (p, up = 0) => [...this.xy(p), this.z(this.J(p, st.b).j) + up], low = (p, z = 0) => [...this.xy(p), z], q = this.q, near = gap < .01, C = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], say = p => `A ${K.pc(p[0])}, B ${K.pc(p[1])}, C ${K.pc(p[2])}`;
    w.skin((u, v) => low([(1 - v) * (1 - u), v * (1 - u), u]), {n: 1, wire: 0, c: 's3', o: .9}); C.forEach((c, i) => { w.rod(low(c), low(C[(i + 1) % 3]), .02, 'd'); w.text(low(c), 'ABC'[i], {w: 700, z: 16, dx: [-16, 16, -16][i], dy: [2, 4, -4][i]}); w.ball(low(c), .06, 'd', {tip: `Góc ${'ABC'[i]}: luôn chọn hành động ${'ABC'[i]}, thưởng $${K.NM(this.R[i])}$`}); });
    if (st.map) w.skin((u, v) => { const c = .01 + .97 * u, t = 1 - c - .02; return at([.01 + t * (1 - v), .01 + t * v, c]); }, {n: [34, 34], c: 'b', c2: 'g', lo: .3, hi: this.z(top.j), o: .82});
    st.seen.forEach(p => { if (Math.hypot(...p.map((v, i) => v - st.p[i])) > .03) w.ball(at(p, .04), .045, 'p', {tip: `Chỗ đã ghé: điểm J là $${K.NM(this.J(p, st.b).j, 3)}$`}); });
    const T = at(q, .08), P = at(st.p, .11); w.rod(low(q), T, .016, 'b'); w.ball(T, .1, 'b', {tip: 'Teacher: thưởng $0{,}32$, chưa phải trả giá đi xa'}); w.text(low(q), 'teacher', {c: 'b', w: 700, dx: -8, dy: 16}); w.dash(low(q, .02), low(st.p, .02), 'd', {r: .014});
    w.rod(low(st.p), P, .022, near ? 'g' : 'o'); w.ring(low(st.p, .02), .12, [0, 0, 1], near ? 'g' : 'o', {r: .014}); w.grip('p', P, {r: .13, c: near ? 'g' : 'o', label: 'Student', val: say(st.p)});
    w.hud(14, 290, `thưởng ${K.N(me.r, 3)} − giá đi xa ${me.kl < 5e-4 ? '0' : K.N(st.b * me.kl, 3)} = J ${K.N(me.j, 3)}`, {a: 'start', w: 700}); w.hud(386, 290, near ? 'gần như tối ưu' : `còn thiếu ${K.N(gap, 3)}`, {a: 'end', w: 700, c: near ? 'g' : 'o'});
  },
  say(st) { const top = this.best(st.b), d = K.sum(st.p.map((v, i) => v * Math.log(v / top.p[i]))); return `Phần còn thiếu bằng đúng $\\beta\\,\\mathrm{KL}(p\\,\\|\\,p^*)=${K.NM(st.b, 2)}\\times${K.NM(d, 3)}$. Nhờ vậy bạn biết mình còn cách đỉnh bao xa mà không phải thử hết tam giác.`; },
  goals: [
    {ask: 'Kéo student tới chỗ mà cả phần thưởng lẫn điểm $J$ đều cao hơn mức $0{,}32$ của teacher.', ok: st => { const a = PLAY.simplexhunt.J(st.p, st.b); return a.r > .33 && a.j > .33; }, say: 'Student vừa vượt teacher theo đúng cái thưởng đã viết ra. Teacher là điểm neo, chưa phải cái trần.'},
    {ask: 'Giữ $\\beta$ từ $0{,}9$ trở lên. Tìm chỗ gần như tối ưu: còn thiếu dưới $0{,}005$.', ok: st => st.b >= .9 && PLAY.simplexhunt.best(st.b).j - PLAY.simplexhunt.J(st.p, st.b).j < .005, say: 'Đỉnh đồi nằm giữa teacher và góc được thưởng. Hiện cả mặt đồi để thấy quanh đỉnh thoai thoải tới đâu.'},
    {ask: 'Đặt student sát góc C (trên 80%) và chỉnh dây $\\beta$ sao cho chỗ ấy gần như tối ưu.', ok: st => st.p[2] > .8 && PLAY.simplexhunt.best(st.b).j - PLAY.simplexhunt.J(st.p, st.b).j < .01, say: 'Dây phải rất lỏng. Lúc ấy phần thưởng quyết định gần hết, nên thưởng đo sai chỗ nào thì student chạy tới đúng chỗ đó.'}
  ],
  demo: [e => { e.drag('p', [...PLAY.simplexhunt.xy([.4, .3, .3]), 0]); }, e => { const s = PLAY.simplexhunt; e.drag('p', [...s.xy(s.best(1).p), 0]); e.btn('map'); }, e => { const s = PLAY.simplexhunt; e.dial('b', .2); e.drag('p', [...s.xy(s.best(e.st.b).p), 0]); }]
};

PLAY.margins = {
  t: 'Mua đủ bằng chứng trước khi nói “không quên”',
  hook: 'Ba thanh là khoảng bất định của mức thay đổi ở ba miền. Kéo vạch hồng tới mức tụt bạn chịu được, rồi bấm một miền để mua thêm 100 câu. Miền đạt khi đầu trái của thanh nằm bên phải vạch.',
  dom: [['toán', 2, 10], ['code', -.4, 4], ['chỉ dẫn', .2, 25]],
  make: () => ({d: 1.5, n: [0, 0, 0], left: 20}),
  look(st, i) { const [, mu, sd] = this.dom[i], n = st.n[i]; if (!n) return null; const r = K.rng(24 + i * 1913); K.seq(6).forEach(() => r()); const m = mu + K.sum(K.seq(n, () => K.gauss(r))) / n * sd / 10, w = 2.128 * sd / 10 / Math.sqrt(n); return {m, lo: m - w, hi: m + w}; },
  drag: {d: (st, x) => { if (st.left === 20) st.d = Math.round(K.clamp((248 - x) / 22, .25, 4) * 4) / 4; }},
  press(st, id) { if (st.left) { st.n[+id]++; st.left--; } },
  draw(st, h, zone) {
    const X = v => K.clamp(248 + v * 22, 112, 384), g = X(-st.d);
    return K.R(112, 36, g - 112, 156, 'r', {o: .1, r: 0}) + K.L(248, 30, 248, 196, 'd', {w: 1.5}) + K.T(248, 24, '0', {z: 13, c: 'd'}) + K.seq(3, i => { const y = 62 + i * 52, a = this.look(st, i), ok = a && a.lo > -st.d;
      return K.R(10, y - 22, 94, 44, 's3', {r: 8, s: 'l'}) + K.T(57, y - 3, this.dom[i][0], {w: 700}) + K.T(57, y + 14, K.N(st.n[i] * 100, 0) + ' câu', {z: 12, c: 'd'}) + (a ? K.L(X(a.lo), y, X(a.hi), y, ok ? 'g' : 'o', {w: 6}) + K.L(X(a.lo), y - 9, X(a.lo), y + 9, ok ? 'g' : 'o', {w: 3}) + K.C(X(a.m), y, 5, 't') + K.T(380, y + 25, ok ? 'đạt' : 'chưa đủ', {a: 'end', z: 12, c: ok ? 'g' : 'd', w: 700}) : K.T(300, y + 5, 'chưa đo', {z: 13, c: 'd'})) + zone(i, 10, y - 22, 94, 44, `Mua 100 câu cho miền ${this.dom[i][0]}`); }).join('')
      + K.L(g, 36, g, 212, 'r', {w: 3}) + K.T(g < 180 ? g + 18 : g - 18, 217, (st.left < 20 ? 'đã khóa ' : 'chịu tụt ') + K.N(st.d), {a: g < 180 ? 'start' : 'end', z: 13, c: 'r', w: 700}) + h('d', g, 212, {c: 'r', r: 9, label: 'Mức tụt chấp nhận được', val: K.N(st.d) + ' điểm'})
      + K.seq(20, i => K.C(28 + i * 14, 250, 5, i < st.left ? 'o' : 's3')).join('') + K.T(312, 255, `còn ${K.N(st.left * 100, 0)}`, {a: 'start', z: 13, c: 'd'});
  },
  say(st) { if (st.left === 20) return 'Vạch hồng chỉ kéo được lúc này. Mua dữ liệu rồi thì nó khóa lại, vì biên phải chốt trước khi nhìn số.'; const a = K.seq(3, i => this.look(st, i)), bad = a.findIndex(v => !v || v.lo <= -st.d); return bad < 0 ? 'Cả ba đầu trái đều qua vạch. Giờ bạn được nói: không miền nào tụt quá mức đã hứa.' : !a[bad] ? 'Còn miền chưa có câu nào. Chưa đo thì chưa được nói gì về nó.' : a[bad].m > -st.d ? `Miền ${this.dom[bad][0]} có điểm giữa nằm bên phải vạch, nhưng thanh còn quá dài. Đó là “chưa biết”, chưa phải “đã quên”.` : `Miền ${this.dom[bad][0]} đang có điểm giữa nằm bên trái vạch.`; },
  goals: [
    {ask: 'Đặt vạch rồi mua câu cho tới khi miền toán đạt.', ok: st => { const a = PLAY.margins.look(st, 0); return !!a && a.lo > -st.d; }, say: 'Đầu trái của thanh qua vạch là đạt. Chấm giữa nằm ở đâu chưa đủ để kết luận.'},
    {ask: 'Với mức tụt không quá 2 điểm, làm cả ba miền cùng đạt trong 20 lượt mua.', ok: st => st.d <= 2 && K.seq(3).every(i => { const a = PLAY.margins.look(st, i); return a && a.lo > -st.d; }), say: 'Miền chỉ dẫn nuốt phần lớn ngân sách vì nó dao động mạnh nhất. Muốn thanh ngắn đi một nửa thì phải mua gấp bốn.'},
    {ask: 'Làm miền code rơi vào cảnh lạ: cả thanh nằm bên trái số 0 mà vẫn đạt.', ok: st => { const a = PLAY.margins.look(st, 1); return !!a && a.hi < 0 && a.lo > -st.d; }, say: 'Nó có giảm thật, trong phạm vi bạn đã chấp nhận. “Có khác biệt” và “không kém hơn mức hứa” cùng đúng một lúc.'}
  ],
  demo: [e => { e.drag('d', 204, 0); e.press(0); }, e => { e.press(1); K.seq(12).forEach(() => { const a = PLAY.margins.look(e.st, 2); if (!a || a.lo <= -e.st.d) e.press(2); }); }, e => { while (e.st.left && !(PLAY.margins.look(e.st, 1).hi < 0)) e.press(1); }]
};

PLAY.peek = {
  t: 'Dừng đúng lúc để “tìm ra” điều không có',
  hook: 'Phương pháp mới thật ra ngang phương pháp cũ. Dải xanh là khoảng tin cậy 95%, cập nhật sau mỗi mẫu. Hãy bấm dừng đúng khoảnh khắc dải ấy nằm trọn một phía của vạch 0, rồi giả vờ như đó là phát hiện.',
  path: (() => { const memo = {}; return seed => { if (memo[seed]) return memo[seed]; const r = K.rng(5963 + seed * 1009); K.seq(20).forEach(() => r()); let s = 0; return memo[seed] = K.seq(400, i => { s += K.gauss(r); return s / (i + 1); }); }; })(),
  out(seed, n) { return Math.abs(this.path(seed)[n - 1]) > 1.96 / Math.sqrt(n); },
  steps: [1, 2, 4, 8, 16, 40],
  fooled(st) { const k = this.steps[st.k]; return K.seq(40, s => K.seq(k, i => Math.round(400 * (i + 1) / k)).some(n => this.out(s, n))); },
  make: () => ({seed: 0, n: 20, run: false, k: 5, acc: 0, stop: false}),
  drag: {k: (st, x) => { st.k = Math.round(railAt(x) * 5); }},
  tick(st, dt) { st.acc += dt * 55; const k = Math.floor(st.acc); st.acc -= k; st.n = Math.min(400, st.n + k); if (st.n === 400) { st.run = false; st.stop = true; } },
  btn: [['run', st => st.run ? 'Dừng và công bố' : 'Thu thêm mẫu', st => { st.stop = st.run; st.run = !st.run && st.n < 400; }, st => st.run || st.n < 400], ['new', 'Thu lại từ đầu', st => { st.seed = (st.seed + 1) % 40; st.n = 20; st.acc = 0; st.stop = false; st.run = true; }]],
  draw(st, h) {
    const a = this.path(st.seed), X = n => 30 + n / 400 * 356, Y = v => K.clamp(92 - v * 118, 32, 152), ns = K.seq(Math.floor((st.n - 20) / 4) + 1, i => 20 + i * 4), hit = this.out(st.seed, st.n), f = this.fooled(st), k = this.steps[st.k], w = n => 1.96 / Math.sqrt(n);
    if (ns.at(-1) !== st.n) ns.push(st.n);
    return (ns.length > 1 ? K.P([...ns.map(n => [X(n), Y(a[n - 1] + w(n))]), ...ns.slice().reverse().map(n => [X(n), Y(a[n - 1] - w(n))])], 'b', {z: 1, w: 1, f: 'rgba(132,166,230,.25)'}) + K.P(ns.map(n => [X(n), Y(a[n - 1])]), 'b') : '') + K.L(X(st.n), Y(a[st.n - 1] + w(st.n)), X(st.n), Y(a[st.n - 1] - w(st.n)), hit ? 'r' : 'b', {w: 5}) + K.L(30, 92, 386, 92, 'd', {w: 1.5}) + K.T(20, 97, '0', {z: 13, c: 'd'})
      + K.T(208, 22, st.stop && hit ? `“Có khác biệt!” sau ${st.n} mẫu` : `${st.n} mẫu · ${hit ? 'dải đã rời khỏi 0' : 'dải còn chứa 0'}`, {w: 700, c: hit ? 'r' : 't'})
      + f.map((v, i) => K.C(46 + i % 20 * 17, 176 + Math.floor(i / 20) * 18, 6, v ? 'r' : 's3', {s: i === st.seed ? 't' : v ? 'r' : 'l'})).join('') + K.T(208, 222, `40 lần làm lại, ${f.filter(Boolean).length} lần báo động giả`, {z: 13, w: 700})
      + rail(h, 'k', 252, 'số lần nhìn', st.k / 5, k + ' lần', {label: 'Số lần nhìn kết quả giữa chừng'});
  },
  say(st) { const c = this.fooled(st).filter(Boolean).length, k = this.steps[st.k]; return k === 1 ? `Chỉ nhìn một lần, ở mẫu thứ 400: $${c}$ trên 40 lần báo nhầm, đúng cỡ $5\\%$ đã hứa.` : `Mỗi chấm là một lần làm lại thí nghiệm. Nhìn $${k}$ lần và dừng ngay khi đẹp thì $${c}$ trên 40 lần báo nhầm.`; },
  goals: [
    {ask: 'Bấm dừng khi dải nằm trọn một phía của vạch 0. Chưa gặp thì thu lại từ đầu.', ok: st => st.stop && PLAY.peek.out(st.seed, st.n), say: 'Bạn vừa có một kết quả “có ý nghĩa” từ hư không. Từng khoảng đều tính đúng, chỉ có lúc dừng là chọn theo may mắn.'},
    {ask: 'Kéo số lần nhìn để số báo động giả còn nhiều nhất 3 trên 40.', ok: st => PLAY.peek.fooled(st).filter(Boolean).length <= 3, say: 'Chốt trước cỡ mẫu và chỉ nhìn một lần thì con số 95% mới giữ lời hứa.'}
  ],
  demo: [e => { e.btn('new'); let g = 0; while (!PLAY.peek.out(e.st.seed, e.st.n) && g++ < 4000) { e.tick(1 / 60); if (!e.st.run) e.btn('new'); } e.btn('run'); }, e => { e.drag('k', 140, 0); }]
};

PLAY.askfirst = {
  t: 'Triển khai ngay, hay trả tiền để thử trước?',
  hook: 'Trục ngang là niềm tin rằng mô hình mới tốt. Đường xanh dương là lợi khi triển khai ngay, đường cam là lợi khi thử trước. Kéo cả đường cam lên xuống để đổi giá của thí nghiệm. Đoạn xanh lá là nơi đáng thử.',
  make: () => ({p: .6, c: 4, a: .8}),
  raw(p, a) { const f = (1 - a) / 2; return Math.max(0, 10 * p * a - 12 * (1 - p) * f) + Math.max(0, 10 * p * (1 - a) - 12 * (1 - p) * (1 - f)); },
  now: p => Math.max(0, 22 * p - 12),
  gain(st, p) { return this.raw(p, st.a) - st.c - this.now(p); },
  wide(st) { return K.seq(99, i => (i + 1) / 100).filter(p => this.gain(st, p) > 0); },
  drag: {
    p: (st, x) => { st.p = Math.round(K.clamp((x - 48) / 330, .02, .98) * 100) / 100; },
    c: (st, x, y) => { st.c = Math.round(K.clamp(PLAY.askfirst.raw(st.p, st.a) - (150 - y) / 11, 0, 7) * 10) / 10; },
    a: (st, x) => { st.a = Math.round((.4 + .6 * railAt(x)) * 20) / 20; }
  },
  draw(st, h) {
    const X = p => 48 + p * 330, Y = v => K.clamp(150 - v * 11, 34, 192), w = this.wide(st), e = this.raw(st.p, st.a) - st.c, n = this.now(st.p), best = e > n ? 'thử trước đã' : n > 0 ? 'triển khai ngay' : 'giữ mô hình cũ', line = f => K.seq(100, i => .005 + i * .01).map(p => [X(p), Y(f(p))]), left = st.p > .5;
    return K.L(48, 150, 378, 150, 'd', {w: 1.5}) + K.T(40, 155, '0', {a: 'end', z: 13, c: 'd'}) + K.T(40, 44, '10', {a: 'end', z: 13, c: 'd'}) + K.L(48, 34, 48, 192, 'd', {w: 1.5})
      + K.P(line(p => 22 * p - 12).filter(a => a[1] < 192), 'b', {w: 3}) + K.P(line(p => this.raw(p, st.a) - st.c), 'o', {w: 3}) + (w.length ? K.L(X(w[0]), 150, X(w.at(-1)) + 1, 150, 'g', {w: 9, o: .8}) : '') + K.L(X(st.p), 40, X(st.p), 208, 'p', {da: '4 4', w: 1.5})
      + K.T(200, 22, best, {w: 700, z: 16, c: e > n ? 'o' : n > 0 ? 'b' : 't'}) + h('c', X(st.p), Y(e), {c: 'o', r: 9, label: 'Giá của thí nghiệm, kéo lên là rẻ đi', val: K.N(st.c, 1) + ' đơn vị'}) + h('p', X(st.p), 208, {c: 'p', r: 9, label: 'Niềm tin mô hình mới tốt', val: K.pc(st.p)})
      + K.T(left ? X(st.p) - 20 : X(st.p) + 20, 213, `niềm tin ${K.pc(st.p)}`, {a: left ? 'end' : 'start', z: 13, c: 'p', w: 700}) + rail(h, 'a', 250, 'độ nhạy', (st.a - .4) / .6, K.pc(st.a), {c: 'g', label: 'Xác suất báo đạt khi mô hình tốt thật'});
  },
  say(st) { const v = this.raw(st.p, st.a) - this.now(st.p); return `Tại niềm tin này, thí nghiệm đáng giá $${K.NM(v)}$ đơn vị và bạn phải trả $${K.NM(st.c, 1)}$. ${v < .005 ? 'Nó đáng giá 0 vì kết quả ra sao bạn cũng làm như cũ.' : v > st.c ? 'Đáng tiền.' : 'Không đáng tiền.'}`; },
  goals: [
    {ask: 'Giữ niềm tin 60% và độ nhạy 80%. Kéo đường cam lên (giá rẻ đi) cho tới khi nên thử trước.', ok: st => Math.abs(st.p - .6) < .005 && st.a === .8 && PLAY.askfirst.gain(st, st.p) > 0, say: 'Giá phải thấp hơn $3{,}12$. Đó là phần lợi thí nghiệm mang lại nhờ có thể khiến bạn đổi ý.'},
    {ask: 'Để giá từ $0{,}5$ tới $1$ đơn vị. Tìm một niềm tin trên 50% mà thí nghiệm vẫn không đáng chạy.', ok: st => st.c <= 1 && st.c >= .5 && st.p > .5 && PLAY.askfirst.gain(st, st.p) <= 0, say: 'Khi đã khá chắc, thí nghiệm khó làm bạn đổi hành động, nên rẻ cũng không mua.'},
    {ask: 'Cho thí nghiệm nhạy 100%, tức không bao giờ sai. Tìm mức giá mà đoạn xanh lá biến mất hẳn.', ok: st => st.a > .99 && !PLAY.askfirst.wide(st).length, say: 'Khoảng 5,5 đơn vị là hết đáng, dù thí nghiệm hoàn hảo. Thông tin đắt giá nhất ở đúng ngưỡng 54,5%, nơi bạn phân vân nhất.'}
  ],
  demo: [e => { e.drag('c', 0, 150 - (4.32 - 2) * 11); }, e => { e.drag('p', 48 + 330 * .9, 0); e.drag('c', 0, 150 - (PLAY.askfirst.raw(.9, .8) - 1) * 11); }, e => { e.drag('a', 320, 0); e.drag('p', 48 + 330 * .55, 0); e.drag('c', 0, 150 + .3 * 11); }]
};

PLAY.offlane = {
  t: 'Dạy lái xe: đặt lời dặn ở đâu?',
  hook: 'Xe chạy từ trái sang phải, gió thỉnh thoảng thổi lệch. Ô có lời dặn thì xe biết quay về giữa đường, ô trống thì nó dễ lệch thêm. Bấm vào ô để đặt lời dặn, rồi thả mười xe.',
  make: () => ({on: Array(35).fill(0), go: 0, tr: [], ok: 0, tape: false}),
  used: st => K.sum(st.on),
  press(st, id) { const i = +id; if (st.on[i]) st.on[i] = 0; else if (PLAY.offlane.used(st) < 17) st.on[i] = 1; st.tape = false; },
  btn: [
    ['tape', 'Chép băng của thầy', st => { st.on = K.seq(35, i => Math.floor(i / 7) === 2 ? 1 : 0); st.tape = true; st.tr = []; }],
    ['go', 'Thả mười xe', st => { const r = K.rng(5107 + st.go * 991); K.seq(7).forEach(() => r()); st.go++;
      st.tr = K.seq(10, () => { let y = 2; const a = [2]; for (let t = 0; t < 7 && y >= 0 && y < 5; t++) { const u = r(), side = r() < .5 ? -1 : 1; if (st.on[y * 7 + t]) y += Math.sign(2 - y) + (u < .3 ? side : 0); else if (u < .6) y += Math.sign(y - 2) || side; a.push(y); } return a; });
      st.ok = st.tr.filter(a => a.at(-1) >= 0 && a.at(-1) < 5).length; }],
    ['clear', 'Xóa lời dặn', st => { st.on = Array(35).fill(0); st.tape = false; st.tr = []; }]
  ],
  draw(st, h, zone) {
    const X = t => 40 + t * 46, Y = y => 34 + y * 31, line = y => K.clamp(Y(y) + 15.5, 25, 197);
    return K.T(40, 22, 'mương', {a: 'start', z: 12, c: 'r'}) + K.T(40, 210, 'mương', {a: 'start', z: 12, c: 'r'}) + K.L(40, 31, 362, 31, 'r', {w: 3}) + K.L(40, 192, 362, 192, 'r', {w: 3}) + K.seq(35, i => K.R(X(i % 7) + 1.5, Y(Math.floor(i / 7)) + 1.5, 43, 28, st.on[i] ? 'g' : 's3', {r: 4, o: st.on[i] ? .55 : 1})).join('')
      + st.tr.map((a, j) => { const bad = a.at(-1) < 0 || a.at(-1) > 4, o = (j - 4.5) * 1.8; return K.P(a.map((y, t) => [X(t) + (t ? 0 : -12), line(y) + o]), bad ? 'r' : 'b', {w: 2, o: .85}) + (bad ? K.C(X(a.length - 1), line(a.at(-1)) + o, 4.5, 'r') : ''); }).join('')
      + K.seq(35, i => zone(i, X(i % 7), Y(Math.floor(i / 7)), 46, 31, `Cột ${i % 7 + 1}, làn ${Math.floor(i / 7) + 1}`, {on: st.on[i], r: 4})).join('')
      + K.T(200, 234, `đã đặt ${this.used(st)} trên 17 lời dặn`, {z: 13, c: 'd'}) + K.T(200, 262, st.tr.length ? `${st.ok} trên 10 xe tới đích` : 'chưa thả xe nào', {w: 700, z: 17});
  },
  say(st) { return !st.tr.length ? 'Thầy lái giỏi nên băng của thầy chỉ có cảnh chạy giữa đường.' : st.ok >= 9 ? 'Xe lệch ra vẫn có lời dặn chờ sẵn, nên nó quay về được.' : 'Nhìn các đường hồng: xe vừa ra khỏi ô có lời dặn là không ai chỉ gì nữa, và nó trôi dần xuống mương.'; },
  goals: [
    {ask: 'Chép băng của thầy rồi thả mười xe. Bao nhiêu xe tới đích?', ok: st => st.tape && st.tr.length === 10, say: 'Nhiều xe xuống mương, dù mọi ô giữa đường đều được dạy. Băng của thầy không có cảnh nào xe đã lệch.'},
    {ask: 'Đặt thêm lời dặn ở những ô xe hay lạc tới (tối đa 17 ô tất cả) để ít nhất 9 trên 10 xe tới đích.', ok: st => st.tr.length === 10 && st.ok >= 9, say: 'Bạn vừa làm một vòng DAgger: để student chạy, xem nó lạc ở đâu, rồi hỏi thầy ngay tại đó.'},
    {ask: 'Khó hơn: vẫn 9 trên 10 xe, nhưng chỉ dùng tối đa 11 lời dặn.', ok: st => PLAY.offlane.used(st) <= 11 && st.tr.length === 10 && st.ok >= 9, say: 'Trong đồ chơi này, lời dặn ở hai làn sát giữa đáng giá hơn lời dặn ngay giữa đường. Chỗ hay lạc là chỗ cần thầy nhất.'}
  ],
  demo: [e => { e.btn('tape'); e.btn('go'); }, e => { for (const c of [1, 2, 3, 4, 5]) { e.press(7 + c); e.press(21 + c); } e.btn('go'); }, e => { K.seq(7).forEach(c => e.press(14 + c)); e.btn('go'); }]
};

}

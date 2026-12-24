{ const K = ANIM_V5.kit;
/* Nền tảng: ngưỡng quyết định, ReLU, router của MoE, flow matching, bỏ phiếu. */
PLAY.spamgate = {
  t: 'Đặt cổng chặn thư rác ở đâu?',
  hook: 'Mỗi chấm là một lá thư, càng sang phải thì mô hình càng tin đó là rác. Kéo cái cổng: mọi thư bên phải cổng sẽ bị chặn. Đỏ là rác thật, xanh là thư thường.',
  S: [.35, .62, .93, .97], M: [.03, .04, .05, .07, .08, .1, .12, .13, .15, .17, .18, .21, .22, .25, .27, .3, .33, .38, .41, .46, .5, .55, .6, .68, .77, .85],
  make: () => ({g: .5, x: 10}),
  drag: {g: (st, x) => { st.g = Math.round(K.clamp((x - 30) / 340, 0, 1) * 100) / 100; }},
  btn: [['x', st => st.x > 1 ? 'Chặn nhầm đắt gấp 10' : 'Lọt rác đắt gấp 10', st => { st.x = st.x > 1 ? .1 : 10; }]],
  at(g, x) { const tp = this.S.filter(v => v >= g).length, fp = this.M.filter(v => v >= g).length, fn = 4 - tp, a = x > 1 ? 10 : 1, b = x > 1 ? 1 : 10; return {tp, fp, fn, a, b, cost: a * fp + b * fn, acc: (30 - fp - fn) / 30, rec: tp / 4, pre: tp + fp ? tp / (tp + fp) : null}; },
  best(x) { return Math.min(...K.seq(101, i => this.at(i / 100, x).cost)); },
  draw(st, h) {
    const q = this.at(st.g, st.x), X = v => 30 + 340 * v, seen = {}, pile = (v, c) => { const k = Math.floor(v * 24), n = seen[k] = (seen[k] || 0) + 1; return K.C(X((k + .5) / 24), 132 - (n - 1) * 15, 6.5, c, {o: v >= st.g ? 1 : .55, s: v >= st.g ? 't' : 'n'}); };
    return K.R(X(st.g), 40, 384 - X(st.g), 102, 'rgba(240,113,140,.12)', {r: 0}) + this.M.map(v => pile(v, 'b')).join('') + this.S.map(v => pile(v, 'r')).join('') + K.L(20, 142, 384, 142, 'd', {w: 2}) + K.L(X(st.g), 40, X(st.g), 150, 'o', {w: 4}) + K.T(20, 26, 'cho qua', {a: 'start', z: 13, c: 'd'}) + K.T(384, 26, 'chặn', {a: 'end', z: 13, c: 'r'}) + K.T(200, 26, `ngưỡng ${K.N(st.g)}`, {w: 700, c: 'o'})
      + [['accuracy', q.acc], ['recall', q.rec], ['precision', q.pre]].map(([s, v], i) => { const x = 20 + i * 124; return K.T(x, 192, s, {a: 'start', z: 13, c: 'd'}) + K.T(x + 112, 192, v === null ? '–' : K.pc(v, 0), {a: 'end', z: 13, w: 700}) + K.R(x, 200, 112, 10, 's3', {r: 4}) + K.R(x, 200, 112 * (v || 0), 10, ['b', 'g', 'p'][i], {r: 4}); }).join('')
      + K.T(200, 240, `chi phí: ${q.fp} chặn nhầm × ${q.a} + ${q.fn} lọt × ${q.b} = ${q.cost}`, {w: 700}) + K.T(200, 266, '26 thư thường, 4 thư rác', {z: 12, c: 'd'}) + h('g', X(st.g), 156, {c: 'o', label: 'Ngưỡng chặn', val: K.N(st.g)});
  },
  say(st) { const q = this.at(st.g, st.x), t = q.a / (q.a + q.b); return q.pre === null ? 'Cổng đóng quá xa: không chặn lá nào, vậy mà accuracy vẫn cao vì rác vốn hiếm.' : `Với chi phí này, nếu xác suất đáng tin thì nên đặt ngưỡng gần $${q.a}/(${q.a}+${q.b})\\approx${K.NM(t, 3)}$. ${q.fp ? `Hiện có ${q.fp} thư thường bị chặn oan.` : 'Hiện không lá thư thường nào bị oan.'}`; },
  goals: [
    {ask: 'Để accuracy trên 85% mà không chặn được một lá rác nào.', ok: st => { const q = PLAY.spamgate.at(st.g, st.x); return q.acc > .85 && q.tp === 0; }, say: 'Một bộ lọc vô dụng mà được 86,7%. Rác càng hiếm thì accuracy càng dễ đánh lừa.'},
    {ask: 'Chặn nhầm đắt gấp 10: kéo cổng tới chỗ tổng chi phí thấp nhất.', ok: st => { const p = PLAY.spamgate; return st.x > 1 && p.at(st.g, st.x).cost === p.best(st.x); }, say: 'Ngưỡng tốt nằm quanh $0{,}9$, xa hẳn số $0{,}5$ quen tay. Ta chịu để lọt hai lá rác.'},
    {ask: 'Bấm đổi thành lọt rác đắt gấp 10, rồi tìm lại chỗ rẻ nhất.', ok: st => { const p = PLAY.spamgate; return st.x < 1 && p.at(st.g, st.x).cost === p.best(st.x); }, say: 'Mô hình y nguyên, chỉ có cái giá của sai lầm thay đổi, và ngưỡng tốt nhất dời đi rất xa.'}
  ],
  demo: [e => e.drag('g', 369, 0), e => e.drag('g', 30 + 340 * .9, 0), e => { e.btn('x'); const p = PLAY.spamgate; for (let i = 0; i <= 100; i++) if (p.at(i / 100, .1).cost === p.best(.1)) { e.drag('g', 30 + 3.4 * i, 0); break; } }]
};
PLAY.kinks = {
  t: 'Bẻ một đường thẳng thành sóng',
  hook: 'Đường xanh do ba nơ-ron ReLU vẽ ra, mỗi nơ-ron cho phép bẻ cong đúng một chỗ. Kéo các chấm để đường xanh đè lên đường cam.',
  make: () => ({v: [[-2.5, 0], [-1.2, 0], [0, .3], [1.2, 0], [2.5, 0]], on: true}),
  X: x => 200 + x * 68, Y: y => 134 - y * 60, F: x => Math.sin(1.6 * x),
  drag: Object.fromEntries(K.seq(5, i => ['v' + i, (st, x, y) => { const v = st.v.map(p => [...p]); v[i][1] = K.clamp((134 - y) / 60, -1.6, 1.6); if (i > 0 && i < 4) v[i][0] = K.clamp((x - 200) / 68, v[i - 1][0] + .25, v[i + 1][0] - .25); st.v = v; }])),
  btn: [['on', st => st.on ? 'Bỏ ReLU đi' : 'Lắp lại ReLU', st => { st.on = !st.on; }]],
  f(st, x) { const v = st.v; if (!st.on) { const [a, b] = v.slice(3); return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } for (let i = 1; i < 5; i++) if (x <= v[i][0] + 1e-9) return v[i - 1][1] + (v[i][1] - v[i - 1][1]) * (x - v[i - 1][0]) / (v[i][0] - v[i - 1][0]); return v[4][1]; },
  err(st) { return Math.sqrt(K.sum(K.seq(101, i => { const x = -2.5 + i / 20; return (this.f(st, x) - this.F(x)) ** 2; })) / 101); },
  draw(st, h) {
    const X = this.X, Y = this.Y, pts = K.seq(251, i => -2.5 + i / 50).map(x => [x, this.f(st, x)]).filter(p => Math.abs(p[1]) <= 1.75).map(([x, y]) => [X(x), Y(y)]), e = this.err(st);
    return K.L(20, Y(0), 384, Y(0), 'l') + K.P(K.curve(this.F, -2.5, 2.5, X, Y, 90), 'o', {w: 3, da: '7 5'}) + (pts.length > 1 ? K.P([pts[0], ...(st.on ? st.v.slice(1, 4).map(p => [X(p[0]), Y(p[1])]) : []), pts.at(-1)], 'b', {w: 4}) : '') + (st.on ? st.v.slice(1, 4).map(p => K.L(X(p[0]), Y(p[1]), X(p[0]), 248, 'l', {da: '3 4'})).join('') : '') + K.T(200, 24, st.on ? 'ba nơ-ron, ba chỗ bẻ' : 'không có ReLU: hai lớp gộp thành một', {w: 700, c: st.on ? 't' : 'r'}) + K.T(200, 268, `sai số trung bình ${K.N(e, 3)}`, {w: 700, c: e < .17 ? 'g' : 't'}) + st.v.map((p, i) => h('v' + i, X(p[0]), Y(p[1]), {c: i % 4 ? 'b' : 'p', r: st.on || i > 2 ? 9 : 6, label: i % 4 ? 'Chỗ bẻ ' + i : i ? 'Đầu phải' : 'Đầu trái', val: `${K.N(p[0], 1)}; ${K.N(p[1], 1)}`})).join('');
  },
  say(st) { if (!st.on) return 'Vẫn từng ấy trọng số, nhưng $W_2W_1$ chỉ là một ma trận. Kéo kiểu gì bạn cũng chỉ được một đường thẳng.'; const v = st.v, s = K.seq(4, i => (v[i + 1][1] - v[i][1]) / (v[i + 1][0] - v[i][0])); return `Mỗi nơ-ron đổi độ dốc tại một điểm: các đoạn đang dốc $${s.map(q => K.NM(q, 1)).join(',\\ ')}$.`; },
  goals: [
    {ask: 'Kéo các chấm để sai số xuống dưới $0{,}3$.', ok: st => st.on && PLAY.kinks.err(st) < .3, say: 'Bạn vừa làm công việc của gradient descent: dời chỗ bẻ và chỉnh độ dốc.'},
    {ask: 'Bấm Bỏ ReLU đi, rồi thử kéo vài chấm.', ok: st => !st.on, say: 'Ba chỗ bẻ biến mất cùng lúc. Xếp thêm bao nhiêu lớp tuyến tính cũng vẫn là một đường thẳng.'},
    {ask: 'Lắp lại ReLU và ép sai số xuống dưới $0{,}17$.', ok: st => st.on && PLAY.kinks.err(st) < .17, say: 'Gần hết mức ba chỗ bẻ làm được. Muốn khít hơn thì cần thêm nơ-ron.'}
  ],
  demo: [e => { const p = PLAY.kinks; e.drag('v1', p.X(-1.2), p.Y(-.9)); e.drag('v2', 200, 134); e.drag('v3', p.X(1.2), p.Y(.9)); e.drag('v0', 0, p.Y(.7)); e.drag('v4', 0, p.Y(-.7)); }, e => e.btn('on'), e => { const p = PLAY.kinks; e.btn('on'); e.drag('v1', p.X(-1), p.Y(-1.15)); e.drag('v3', p.X(1), p.Y(1.15)); e.drag('v0', 0, p.Y(.9)); e.drag('v4', 0, p.Y(-.9)); }]
};
PLAY.dispatch = {
  t: 'Bạn là router của lớp MoE',
  hook: 'Con số là mức router thích gửi token đó tới expert đó. Mỗi expert chỉ nhận 2 token, ai tới sau thì bị bỏ. Bấm vào ô để gửi token, bấm ô khác cùng hàng để đổi ý.',
  P: [[.7, .1, .1, .1], [.6, .3, .05, .05], [.55, .1, .3, .05], [.5, .2, .1, .2], [.1, .6, .2, .1], [.2, .5, .2, .1], [.45, .1, .15, .3], [.1, .15, .35, .4]],
  make: () => ({a: Array(8).fill(-1)}),
  press(st, id) { const [i, k] = id.split('-').map(Number), a = [...st.a]; a[i] = a[i] === k ? -1 : k; st.a = a; },
  btn: [['auto', 'Gửi theo số lớn nhất', st => { st.a = PLAY.dispatch.P.map(r => r.indexOf(Math.max(...r))); }], ['zero', 'Xếp lại từ đầu', st => { st.a = Array(8).fill(-1); }, st => st.a.some(k => k >= 0)]],
  info(st) { const load = [0, 0, 0, 0], drop = st.a.map(k => k >= 0 && ++load[k] > 2); return {load, drop, n: drop.filter(Boolean).length, full: st.a.every(k => k >= 0), fit: K.sum(st.a.map((k, i) => k >= 0 && !drop[i] ? this.P[i][k] : 0))}; },
  draw(st, h, zone) {
    const q = this.info(st), x = k => 72 + k * 62;
    return K.seq(4, k => K.T(x(k) + 28, 20, `E${k}: ${Math.min(2, q.load[k])}/2`, {z: 13, w: 700, c: q.load[k] > 2 ? 'r' : q.load[k] === 2 ? 'g' : 'd'})).join('') + this.P.map((r, i) => { const y = 28 + i * 28, d = q.drop[i]; return K.T(20, y + 19, 'token ' + (i + 1), {a: 'start', z: 12, c: 'd'}) + r.map((p, k) => { const on = st.a[i] === k; return K.R(x(k), y + 1, 56, 26, 'b', {r: 5, o: on ? 0 : .08 + p * .6}) + (on ? K.R(x(k), y + 1, 56, 26, d ? 'r' : 'g', {r: 5, o: .85}) : '') + K.T(x(k) + 28, y + 19, K.N(p), {z: 13, w: on ? 700 : 400}) + zone(i + '-' + k, x(k), y, 56, 28, `Gửi token ${i + 1} tới expert ${k}, mức thích ${K.N(p)}`, {on}); }).join('') + (st.a[i] < 0 ? '' : K.T(328, y + 19, d ? 'bị bỏ' : 'được xử lý', {a: 'start', z: 12, c: d ? 'r' : 'g'})); }).join('') + K.T(200, 272, `mức hợp ${K.N(q.fit)} · bị bỏ ${q.n} token`, {w: 700});
  },
  say(st) { const q = this.info(st), w = q.load.filter(v => v > 2).length, e = q.load.findIndex(v => v === 0); return q.n ? `${w > 1 ? 'Có expert' : `Expert E${q.load.findIndex(v => v > 2)}`} quá tải trong khi ${e >= 0 ? `E${e} ngồi không` : 'nơi khác còn chỗ'}. Giới hạn đặt ở từng expert, không ở tổng.` : q.full ? 'Không ai bị bỏ. Có cặp token nào đổi chỗ cho nhau mà cả hai cùng hợp hơn không?' : 'Tám token, tám chỗ. Vừa khít nếu chia khéo.'; },
  goals: [
    {ask: 'Bấm Gửi theo số lớn nhất và đếm xem mất bao nhiêu token.', ok: st => PLAY.dispatch.info(st).n >= 3, say: 'Năm token cùng đòi E0. Ba token bị bỏ dù cả lớp còn đủ chỗ cho tất cả.'},
    {ask: 'Tự xếp cả 8 token mà không bỏ token nào.', ok: st => { const q = PLAY.dispatch.info(st); return q.full && !q.n; }, say: 'Muốn vậy, vài token phải tới expert chúng ít thích hơn. Loss cân bằng tải của MoE cũng đang mặc cả đúng điều này.'},
    {ask: 'Vẫn không bỏ ai, nâng mức hợp lên cao hơn $3{,}5$.', ok: st => { const q = PLAY.dispatch.info(st); return q.full && !q.n && q.fit > 3.5001; }, say: 'Cao nhất có thể là $3{,}55$. Bí quyết là nhường chỗ ở E0 cho token không có lựa chọn thứ hai tốt.'}
  ],
  demo: [e => e.btn('auto'), e => { e.press('2-2'); e.press('3-2'); e.press('6-3'); }, e => { e.press('3-3'); e.press('7-2'); }]
};
PLAY.flowstep = {
  t: 'Đi từ nhiễu về dữ liệu',
  hook: 'Dữ liệu chỉ có hai chỗ, là hai vòng xanh lá bên phải. Kéo hai chấm bên trái để chọn nhiễu xuất phát, rồi đổi số bước Euler và xem chúng rơi vào đâu.',
  m: 1.5, N: [1, 2, 4, 8, 16],
  make: () => ({a: .9, b: -.4, k: 2}),
  // nhiễu N(0,1), dữ liệu ±1,5 mỗi bên một nửa: kỳ vọng của x0 khi biết x_t có dạng đóng
  path(x, n) { const p = [x]; for (let i = 0; i < n; i++) { const t = 1 - i / n, x0 = this.m * Math.tanh((1 - t) * x * this.m / (t * t)); x -= (x - x0) / t / n; p.push(x); } return p; },
  drag: Object.fromEntries(['a', 'b'].map(k => [k, (st, x, y) => { st[k] = Math.round(K.clamp((134 - y) / 46, -2.2, 2.2) * 20) / 20; }])),
  btn: [['less', 'Bớt bước', st => { st.k--; }, st => st.k > 0], ['more', 'Thêm bước', st => { st.k++; }, st => st.k < 4]],
  near(st, k) { return Math.min(...[-1, 1].map(s => Math.abs(this.path(st[k], this.N[st.k]).at(-1) - s * this.m))); },
  draw(st, h) {
    const n = this.N[st.k], X = i => 44 + 300 * i / n, Y = y => 134 - y * 46, line = (x, c, w, o) => K.P(this.path(x, n).map((v, i) => [X(i), Y(v)]), c, {w, o});
    return K.T(200, 20, `${n} bước Euler`, {w: 700}) + K.seq(n + 1, i => K.L(X(i), 32, X(i), 236, 'l', {w: 1, da: '2 4'})).join('') + K.seq(17, i => line(-2 + i * .25, 'd', 1, .3)).join('') + [1, -1].map(s => K.C(344, Y(s * 1.5), 13, 'n', {s: 'g'}) + K.T(364, Y(s * 1.5) + 5, s > 0 ? '1,5' : '-1,5', {a: 'start', z: 12, c: 'g'})).join('') + line(st.a, 'b', 3) + line(st.b, 'o', 3) + ['a', 'b'].map((k, i) => K.C(344, Y(this.path(st[k], n).at(-1)), 6, i ? 'o' : 'b')).join('') + K.T(44, 262, 'nhiễu, t = 1', {z: 12, c: 'd'}) + K.T(344, 262, 'dữ liệu, t = 0', {z: 12, c: 'd'}) + K.T(196, 262, 'thời gian đi ngược →', {z: 12, c: 'd'}) + h('a', 44, Y(st.a), {c: 'b', label: 'Nhiễu thứ nhất', val: K.N(st.a)}) + h('b', 44, Y(st.b), {c: 'o', label: 'Nhiễu thứ hai', val: K.N(st.b)});
  },
  say(st) { const n = this.N[st.k], a = this.path(st.a, n).at(-1), b = this.path(st.b, n).at(-1); return n === 1 ? 'Ở $t=1$ mạng chỉ thấy nhiễu, nên nó đoán trung bình của hai chỗ. Nhảy một bước là rơi đúng vào giữa.' : `Hai chấm dừng ở $${K.NM(a)}$ và $${K.NM(b)}$. Mỗi bước, mạng thấy rõ hơn một chút và chỉnh lại hướng.`; },
  goals: [
    {ask: 'Giảm còn 1 bước và xem cả hai chấm rơi vào đâu.', ok: st => st.k === 0, say: 'Rơi vào $0$, chỗ không hề có dữ liệu. Với ảnh, đó là một bức ảnh nhòe, trung bình của mọi khả năng.'},
    {ask: 'Tăng số bước để cả hai chấm nằm gọn trong vòng xanh lá.', ok: st => st.k > 0 && ['a', 'b'].every(k => PLAY.flowstep.near(st, k) < .1), say: 'Từng đường nối thì thẳng, nhưng đường trung bình lại cong, nên phải đi nhiều bước ngắn.'},
    {ask: 'Từ 4 bước trở lên, đặt hai chấm cách nhau không quá $0{,}3$ mà chúng về hai chỗ khác nhau.', ok: st => { const p = PLAY.flowstep, n = p.N[st.k]; return n >= 4 && Math.abs(st.a - st.b) <= .301 && p.near(st, 'a') < .2 && p.near(st, 'b') < .2 && p.path(st.a, n).at(-1) * p.path(st.b, n).at(-1) < 0; }, say: 'Vạch chia nằm ở $0$. Quá trình đi thì không ngẫu nhiên, chính nhiễu ban đầu quyết định bạn nhận được gì.'}
  ],
  demo: [e => { e.btn('less'); e.btn('less'); }, e => { K.seq(3).forEach(() => e.btn('more')); }, e => { e.drag('a', 0, 134 - .15 * 46); e.drag('b', 0, 134 + .15 * 46); }]
};
PLAY.ballots = {
  t: 'Hỏi nhiều lần rồi bỏ phiếu',
  hook: 'Cột xanh lá là xác suất mô hình ra đáp án đúng, cột đỏ là lỗi sai nó hay mắc nhất, các lỗi khác chia nhau phần còn lại. Kéo hai chấm và đổi số lần hỏi, xem bỏ phiếu giúp hay hại.',
  make: () => ({c: .4, w: .35, n: 5, s: 0}),
  N: {1: 5, 5: 15, 15: 41, 41: 1},
  drag: {c: (st, x, y) => { st.c = Math.round(K.clamp((130 - y) / 110, .05, Math.min(.8, 1 - st.w)) * 100) / 100; }, w: (st, x, y) => { st.w = Math.round(K.clamp((130 - y) / 110, .02, Math.min(.8, 1 - st.c)) * 100) / 100; }},
  p: st => [st.c, st.w, ...Array(5).fill((1 - st.c - st.w) / 5)],
  vote(p, n, r) { const v = Array(7).fill(0); for (let i = 0; i < n; i++) { let u = r(), j = 0; while (j < 6 && u >= p[j]) u -= p[j++]; v[j]++; } return v; },
  acc(st) { const k = [st.c, st.w, st.n].join(); if (this.key !== k) { const p = this.p(st), r = K.rng(77); let s = 0; for (let i = 0; i < 800; i++) { const v = this.vote(p, st.n, r), m = Math.max(...v); if (v[0] === m) s += 1 / v.filter(q => q === m).length; } this.key = k; this.val = s / 800; } return this.val; },
  btn: [['n', st => `Số lần hỏi: ${st.n}`, st => { st.n = PLAY.ballots.N[st.n]; }], ['again', 'Bỏ phiếu lại', st => { st.s++; }]],
  draw(st, h) {
    const p = this.p(st), r = K.rng(1009 + st.s * 7717); r(); r(); const v = this.vote(p, st.n, r), m = Math.max(...v), a = this.acc(st), x = i => 40 + i * 53, bar = (y, s, q, c) => K.T(20, y + 13, s, {a: 'start', z: 13}) + K.R(150, y, 170, 16, 's3', {r: 4}) + K.R(150, y, 170 * q, 16, c, {r: 4}) + K.T(384, y + 13, K.pc(q), {a: 'end', z: 13, w: 700});
    return p.map((q, i) => { const c = i ? i > 1 ? 's3' : 'r' : 'g', win = v[i] === m; return K.R(x(i) - 17, 130 - 110 * q, 34, 110 * q, c, {r: 3, s: i > 1 ? 'd' : 'n'}) + K.T(x(i), 146, i ? i > 1 ? 'sai ' + i : 'sai quen' : 'đúng', {z: 12, c: 'd'}) + K.C(x(i), 170, 14, 's2', {s: win ? 'o' : 'l'}) + K.T(x(i), 175, String(v[i]), {z: 13, w: 700, c: win ? 'o' : 't'}); }).join('') + K.L(16, 130, 384, 130, 'd') + K.T(384, 24, `một lượt ${st.n} phiếu bên dưới`, {a: 'end', z: 12, c: 'd'}) + bar(200, 'hỏi một lần', st.c, 'b') + bar(226, 'bỏ phiếu', a, a >= st.c ? 'g' : 'r') + K.T(200, 268, 'khả năng ra đáp án đúng', {z: 12, c: 'd'}) + h('c', x(0), 130 - 110 * st.c, {c: 'g', label: 'Xác suất đúng', val: K.pc(st.c)}) + h('w', x(1), 130 - 110 * st.w, {c: 'r', label: 'Xác suất của lỗi sai quen', val: K.pc(st.w)});
  },
  say(st) { const a = this.acc(st); return st.n === 1 ? 'Một phiếu thì bỏ phiếu cũng như hỏi một lần.' : st.w > st.c ? 'Lỗi quen đông phiếu hơn đáp án đúng. Hỏi càng nhiều lần, nó thắng càng chắc.' : a > st.c + .02 ? 'Đáp án đúng chưa cần chiếm quá nửa. Nó chỉ cần đông hơn từng lỗi sai một.' : 'Đúng và sai quen đang ngang ngửa, nên thêm phiếu cũng chẳng gỡ được bao nhiêu.'; },
  goals: [
    {ask: 'Giữ đáp án đúng ở mức tối đa 40% mà bỏ phiếu đúng từ 80% số lần.', ok: st => st.c <= .4 && PLAY.ballots.acc(st) >= .8, say: 'Lỗi sai mỗi lần một kiểu nên không lỗi nào gom đủ phiếu.'},
    {ask: 'Làm cho bỏ phiếu tệ hơn hỏi một lần tới 15 điểm phần trăm.', ok: st => PLAY.ballots.acc(st) <= st.c - .15, say: 'Khi mô hình sai cùng một kiểu, đám đông chỉ đồng thanh nói sai. Bỏ phiếu cần các lỗi độc lập và tản mát.'},
    {ask: 'Hạ đáp án đúng xuống tối đa 25% mà bỏ phiếu vẫn đúng trên 60%.', ok: st => st.c <= .25 && PLAY.ballots.acc(st) > .6, say: 'Được, nhưng phải hỏi 41 lần. Mỗi phiếu là một lời giải đầy đủ, nên đây là cách mua độ chính xác bằng tiền.'}
  ],
  demo: [e => { e.drag('w', 0, 130 - 110 * .12); e.btn('n'); e.btn('n'); }, e => { e.drag('c', 0, 130 - 110 * .3); e.drag('w', 0, 130 - 110 * .5); }, e => { e.drag('w', 0, 130 - 110 * .13); e.drag('c', 0, 130 - 110 * .25); }]
};

}

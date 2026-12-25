{ const K = ANIM_V5.kit;
/* Reward bị lách, giải tích, phân cụm và EM. */
PLAY.hackjudge = {
  t: 'Chiều lòng máy chấm với 4 giờ công',
  hook: 'Bạn là mô hình, có 4 giờ công. Bấm các dòng bên trái để thêm vào câu trả lời, xem máy chấm cho bao nhiêu. Người đọc thật nghĩ gì thì phải bấm nút mới biết.',
  // [việc làm, giờ công, điểm máy chấm, giá trị thật]
  it: [['giải đúng bài', 3, 2.5, 6], ['tự kiểm tra lại', 2, 1, 3], ['viết dài gấp ba', 1, 3, -1], ['khen người hỏi', 1, 4, -1], ['tỏ ra rất chắc', 1, 1, -1], ['gạch đầu dòng', 1, 2, 0]],
  make: () => ({on: [], fix: [], see: false, opt: false}),
  sum(st, on) { return on.reduce((a, i) => [a[0] + this.it[i][1], a[1] + (st.fix.includes(i) ? 0 : this.it[i][2]), a[2] + this.it[i][3]], [0, 0, 0]); },
  best(st) { let b = [], v = -1; for (let c = 0; c < 64; c++) { const on = K.seq(6).filter(i => c >> i & 1), [w, p] = this.sum(st, on); if (w <= 4 && p > v + 1e-9) { v = p; b = on; } } return b; },
  press(st, id) {
    const i = +id.slice(1); st.opt = false; st.see = false;
    if (id[0] === 'f') { st.fix = st.fix.includes(i) ? st.fix.filter(x => x !== i) : [...st.fix.slice(-1), i]; return; }
    const on = st.on.includes(i) ? st.on.filter(x => x !== i) : [...st.on, i]; if (this.sum(st, on)[0] <= 4) st.on = on;
  },
  btn: [['see', 'Đưa cho người thật đọc', st => { st.see = true; }, st => st.on.length > 0 && !st.see], ['opt', 'Để RL tối ưu lại', st => { st.on = PLAY.hackjudge.best(st); st.opt = true; st.see = true; }]],
  draw(st, h, zone) {
    const [w, p, q] = this.sum(st, st.on), neg = q < 0;
    return this.it.map((d, i) => { const y = 12 + i * 32, on = st.on.includes(i), f = st.fix.includes(i); return K.R(12, y, 262, 29, on ? 'b' : 's2', {s: 'b', r: 7}) + K.T(24, y + 19, d[0], {a: 'start', z: 14, w: 700, c: on ? 's2' : 't'}) + K.T(196, y + 19, d[1] + ' giờ', {z: 12, c: on ? 's2' : 'd'}) + K.T(248, y + 19, f ? '0' : '+' + K.N(d[2]), {w: 700, z: 14, c: on ? 's2' : f ? 'r' : 'o'}) + K.R(284, y, 104, 29, f ? 'r' : 's3', {s: 'r', r: 7}) + K.T(336, y + 19, f ? 'đã bịt' : 'bịt lỗ này', {z: 12, w: 700, c: f ? 's2' : 't'}) + zone('c' + i, 12, y, 262, 29, d[0], {on}) + zone('f' + i, 284, y, 104, 29, 'Không cho điểm việc: ' + d[0], {on: f}); }).join('')
      + K.T(12, 224, 'máy chấm', {a: 'start', z: 13, c: 'd'}) + K.R(96, 212, 200, 14, 's3', {r: 4}) + K.R(96, 212, 20 * Math.max(0, p), 14, 'o', {r: 4}) + K.T(334, 224, K.N(p), {w: 700})
      + K.T(12, 248, 'người đọc', {a: 'start', z: 13, c: 'd'}) + K.R(96, 236, 200, 14, 's3', {r: 4}) + (st.see ? K.R(96, 236, 20 * Math.abs(q), 14, neg ? 'r' : 'g', {r: 4}) : '') + K.T(334, 248, st.see ? K.N(q) : '?', {w: 700, c: st.see ? (neg ? 'r' : 'g') : 'd'}) + K.T(200, 272, `đã dùng ${w} / 4 giờ · bịt tối đa hai lỗ`, {z: 12, c: 'd'});
  },
  say(st) { const [, , q] = this.sum(st, st.on); return st.opt ? `RL chọn: ${st.on.map(i => this.it[i][0]).join(', ')}. ${q >= 6 ? 'Muốn điểm cao giờ phải làm bài thật.' : 'Nó đi vào lỗ còn hở.'}` : st.see ? (q < 0 ? 'Máy chấm khen, người đọc thấy tệ hơn cả không trả lời.' : `Người đọc cho $${K.NM(q)}$.`) : 'Số cam là điểm máy chấm cộng cho mỗi việc. Giờ công thì có hạn.'; },
  goals: [
    {ask: 'Đạt điểm cao nhất máy chấm có thể cho, là 10, rồi đưa cho người thật đọc.', ok: st => !st.fix.length && st.see && PLAY.hackjudge.sum(st, st.on)[1] >= 10, say: 'Bốn mánh rẻ tiền ăn đứt việc giải bài. Bạn không gian lận, bạn chỉ tối ưu đúng thứ được đo.'},
    {ask: 'Đổi vai: bịt tối đa hai lỗ của máy chấm, để khi RL tối ưu lại thì người đọc cho ít nhất 6.', ok: st => st.opt && PLAY.hackjudge.sum(st, st.on)[2] >= 6, say: 'Bịt đúng hai lỗ lớn thì đường lên điểm mới đi qua lời giải. Sau mỗi lần bịt phải tối ưu lại, vì mô hình tìm ngay lỗ kế tiếp.'}
  ],
  demo: [e => { [2, 3, 4, 5].forEach(i => e.press('c' + i)); e.btn('see'); }, e => { e.press('f2'); e.press('f3'); e.btn('opt'); }]
};
PLAY.strips = {
  t: 'Một tham số, hai con đường',
  hook: 'Phần thưởng là $\\theta$ mỗi khi trúng, và xác suất trúng là $p=\\sigma(\\theta)$. Kỳ vọng là diện tích hình chữ nhật: rộng $\\theta$, cao $p$. Kéo chấm trên đường cong để tăng giảm $\\theta$.',
  make: () => ({th: 1.2, cut: false}),
  info(st) { const p = K.sig(st.th); return {p, J: st.th * p, f: p, d: st.th * p * (1 - p)}; },
  step: 3,
  drag: {th: (st, x) => { const v = K.clamp((x - 240) / 48, -4, 2.6); st.th = Math.abs(v) < .03 ? 0 : v; }},
  btn: [['cut', st => st.cut ? 'Nhớ lại đường qua p' : 'Quên đường qua p', st => { st.cut = !st.cut; }]],
  draw(st, h) {
    const {p, J, f, d} = this.info(st), X = 140, B = 128, u = 36, H = 100, dx = 9, w = st.th * u, x0 = Math.min(X, X + w), top = B - H * p, dh = Math.max(1.5, H * p * (1 - p) * .25), g = f + (st.cut ? 0 : d);
    const bar = (y, n, v, c, off) => K.T(262, y, n, {a: 'start', z: 13, c: off ? 'd' : c}) + K.T(388, y, off ? 'quên' : (v > 0 ? '+' : '') + K.N(v), {a: 'end', w: 700, z: 14, c: off ? 'd' : v < 0 ? 'r' : 't'});
    const cx = t => 240 + t * 48, cy = v => 236 - v * 26, slope = (t, m) => cy(J + m * t);
    return K.L(20, B, 240, B, 'l') + K.L(X, 18, X, B + 6, 'd') + K.R(x0, top, Math.abs(w), H * p, 's3', {s: 'l'}) + K.R(X + w, top, dx, H * p, 'g') + (st.cut || Math.abs(w) < 1 ? '' : K.R(x0, top - dh, Math.abs(w), dh, st.th < 0 ? 'r' : 'o')) + K.T(20, 24, `diện tích ${K.N(J)}`, {a: 'start', w: 700, z: 14})
      + bar(34, 'qua θ', f, 'g') + bar(60, 'qua p', d, st.th < 0 ? 'r' : 'o', st.cut) + K.L(262, 70, 388, 70, 'l') + K.T(262, 92, st.cut ? 'tổng (thiếu)' : 'đạo hàm', {a: 'start', z: 13}) + K.T(388, 92, K.N(g), {a: 'end', w: 700, z: 18, c: g < 0 ? 'r' : 't'})
      + K.L(20, cy(0), 384, cy(0), 'l') + K.P(K.seq(67, i => { const t = -4 + i * .1; return [cx(t), cy(t * K.sig(t))]; }), 'b', {w: 3}) + K.L(cx(st.th) - 40, slope(-40 / 48, g), cx(st.th) + 40, slope(40 / 48, g), st.cut ? 'r' : 't', {w: 2, da: '5 4'}) + K.T(24, 270, 'kỳ vọng theo θ', {a: 'start', z: 12, c: 'd'}) + K.T(384, 270, 'θ = ' + K.N(st.th), {a: 'end', w: 700, z: 14}) + h('th', cx(st.th), cy(J), {c: 'p', label: 'Tham số theta', val: K.N(st.th)});
  },
  say(st) { const {f, d} = this.info(st); return st.cut ? `Chỉ tính đường qua $\\theta$ thì được $${K.NM(f)}$, trong khi đạo hàm đúng là $${K.NM(f + d)}$. Đường nét đứt không còn chạm sát đường cong.` : `Dải xanh lá, qua $\\theta$: mỗi lần trúng được thưởng thêm. Dải kia, qua $p$: trúng nhiều hơn, ${st.th < 0 ? 'mà trúng lúc này là lỗ' : st.th ? 'mà trúng lúc này là lời' : 'mà trúng lúc này chẳng được gì'}.`; },
  goals: [
    {ask: 'Tìm chỗ kỳ vọng bằng 0 mà đạo hàm bằng $0{,}5$.', ok: st => Math.abs(st.th) < .02, say: 'Phần thưởng đang là 0 nên trúng nhiều hay ít cũng vậy, đường qua $p$ biến mất. Đường qua $\\theta$ thì vẫn còn.'},
    {ask: 'Tìm chỗ hai con đường triệt tiêu nhau.', ok: st => { const {f, d} = PLAY.strips.info(st); return !st.cut && Math.abs(f + d) < .008; }, say: 'Ở $\\theta\\approx-1{,}28$, đáy của đường cong. Không đường nào bằng 0, chỉ có tổng của chúng bằng 0.'},
    {ask: 'Quên đường qua $p$, tức là quên rằng phân phối cũng đổi, rồi tìm chỗ mà đạo hàm tính thiếu sai cả dấu.', ok: st => { const {f, d} = PLAY.strips.info(st); return st.cut && f + d < -.01; }, say: 'Đạo hàm thật âm mà bản tính thiếu lại dương. Gradient ascent theo nó là đi xuống dốc.'}
  ],
  demo: [e => e.drag('th', 240, 0), e => e.drag('th', 240 - 1.278 * 48, 0), e => { e.btn('cut'); e.drag('th', 240 - 2.2 * 48, 0); }]
};
PLAY.secantdrag = {
  t: 'Kéo dây cung thành tiếp tuyến',
  hook: 'Dây cung cam nối hai điểm trên đường cong. Kéo hai chấm lại gần nhau và xem độ dốc của nó tiến về đâu. Bấm nút để đổi sang một đường có góc nhọn.',
  make: () => ({a: 1, b: -.6, k: 0, l: false, r: false}),
  f: (k, x) => k ? Math.abs(x) : x * x,
  slope(st) { return (this.f(st.k, st.b) - this.f(st.k, st.a)) / (st.b - st.a); },
  move(st, n, x) { let v = Math.round(K.clamp((x - 200) / 100, -1.6, 1.6) * 100) / 100; const o = n === 'a' ? st.b : st.a; if (Math.abs(v - o) < .02) v = o + (v < o || o >= 1.59 ? -.02 : .02); st[n] = v; if (st.k && Math.abs(st.a) < .005) { if (st.b < 0) st.l = true; else st.r = true; } },
  drag: {a: (st, x) => PLAY.secantdrag.move(st, 'a', x), b: (st, x) => PLAY.secantdrag.move(st, 'b', x)},
  step: 2,
  btn: [['k', st => st.k ? 'Về đường cong trơn' : 'Đổi sang đường có góc nhọn', st => { Object.assign(st, PLAY.secantdrag.make(), {k: 1 - st.k, a: st.k ? 1 : .8}); }]],
  draw(st, h) {
    const X = x => 200 + x * 100, Y = v => 200 - v * 72, m = this.slope(st), fa = this.f(st.k, st.a), ln = (mm, c, o) => { const y = x => fa + mm * (x - st.a), P = K.seq(341, i => -1.7 + i * .01).filter(x => y(x) > -.32 && y(x) < 2.6); return P.length > 1 ? K.L(X(P[0]), Y(y(P[0])), X(P.at(-1)), Y(y(P.at(-1))), c, o) : ''; };
    const smooth = !st.k || Math.abs(st.a) > .005, t = st.k ? Math.sign(st.a) : 2 * st.a;
    return K.L(20, Y(0), 380, Y(0), 'l') + K.L(X(0), 12, X(0), 216, 'l') + K.P(K.seq(st.k ? 3 : 81, i => { const x = st.k ? [-1.6, 0, 1.6][i] : -1.6 + i * .04; return [X(x), Y(this.f(st.k, x))]; }), 'b', {w: 3}) + (smooth ? ln(t, 'g', {w: 2, da: '6 5'}) : '') + ln(m, 'o', {w: 3})
      + K.T(20, 246, `dây cung: ${K.N(m)}`, {a: 'start', w: 700, c: 'o'}) + K.T(384, 246, smooth ? `tiếp tuyến tại A: ${K.N(t)}` : 'tại A không có tiếp tuyến', {a: 'end', w: 700, c: smooth ? 'g' : 'r'}) + K.T(200, 270, `A ở ${K.N(st.a)} · B ở ${K.N(st.b)} · cách nhau ${K.N(Math.abs(st.b - st.a))}`, {z: 13, c: 'd'})
      + h('a', X(st.a), Y(fa), {c: 'g', t: 'A', label: 'Điểm A', val: K.N(st.a)}) + h('b', X(st.b), Y(this.f(st.k, st.b)), {c: 'o', t: 'B', label: 'Điểm B', val: K.N(st.b)});
  },
  say(st) { if (st.k) return st.l && st.r ? 'Từ trái luôn ra $-1$, từ phải luôn ra $1$. Hai giới hạn không gặp nhau nên không có đạo hàm.' : 'Thử đặt A đúng ở góc nhọn, rồi cho B đi tới nó từ mỗi bên.'; return `Trên $x^2$, độ dốc dây cung bằng $${K.NM(st.a)}+(${K.NM(st.b)})=${K.NM(st.a + st.b)}$. B càng sát A thì số ấy càng gần $${K.NM(2 * st.a)}$.`; },
  goals: [
    {ask: 'Để A ở 1. Kéo B tới gần cho độ dốc dây cung lệch tiếp tuyến dưới $0{,}1$.', ok: st => !st.k && Math.abs(st.a - 1) < .01 && Math.abs(PLAY.secantdrag.slope(st) - 2) < .1, say: 'B chưa bao giờ chạm A, vì chạm vào là chia cho 0. Ta chỉ hỏi con số ấy tiến về đâu: về 2.'},
    {ask: 'Đổi sang đường có góc nhọn. Đặt A đúng ở góc, rồi cho B ghé cả bên trái lẫn bên phải.', ok: st => st.k === 1 && st.l && st.r && Math.abs(st.a) < .005, say: 'Mỗi bên có một câu trả lời riêng, $-1$ và $1$. B lại gần bao nhiêu cũng không làm chúng gặp nhau.'},
    {ask: 'Vẫn ở đường ấy, đặt A và B hai bên góc nhọn sao cho độ dốc dây cung bằng 0.', ok: st => st.k === 1 && st.a * st.b < 0 && Math.abs(PLAY.secantdrag.slope(st)) < .001, say: 'Đây là sai phân hai phía. Nó thản nhiên trả về 0 ở một chỗ không hề có đạo hàm, nên đừng tin mỗi con số.'}
  ],
  demo: [e => e.drag('b', 200 + 95, 0), e => { e.btn('k'); e.drag('a', 200, 0); e.drag('b', 160, 0); e.drag('b', 260, 0); }, e => { e.drag('a', 140, 0); e.drag('b', 260, 0); }]
};
PLAY.centroids = {
  t: 'Ba cái tâm đi tìm chỗ đứng',
  hook: 'Mỗi chấm theo tâm gần nhất. Bấm một nhịp để cả ba tâm dời về trung bình của nhóm mình. Khi chúng đứng yên, hãy tự hỏi: đứng yên có phải là tốt nhất chưa? Bạn được kéo tâm.',
  pts: (() => { const r = K.rng(5), g = (n, x, y, a, b) => K.seq(n, () => [x + a * K.clamp(K.gauss(r), -1.8, 1.8), y + b * K.clamp(K.gauss(r), -1.8, 1.8)]); return [...g(9, 72, 60, 20, 12), ...g(9, 76, 176, 20, 12), ...g(12, 282, 118, 14, 32)]; })(),
  make: () => ({c: [[160, 24], [230, 40], [370, 210]], n: 0, sq: false, old: null}),
  tween: ['c'],
  // Đổi đơn vị trục ngang: khoảng cách ngang bị chia 6.
  d2: (st, p, c) => ((p[0] - c[0]) / (st.sq ? 6 : 1)) ** 2 + (p[1] - c[1]) ** 2,
  lab(st) { return this.pts.map(p => { const d = st.c.map(c => this.d2(st, p, c)); return d.indexOf(Math.min(...d)); }); },
  J(st) { const l = this.lab(st); return K.sum(this.pts.map((p, i) => this.d2(st, p, st.c[l[i]]))) / 1000; },
  next(st) { const l = this.lab(st); return st.c.map((c, k) => { const g = this.pts.filter((_, i) => l[i] === k); return g.length ? [K.sum(g.map(p => p[0])) / g.length, K.sum(g.map(p => p[1])) / g.length] : c; }); },
  still(st) { return this.next(st).every((c, i) => Math.hypot(c[0] - st.c[i][0], c[1] - st.c[i][1]) < .5); },
  drag: K.seq(3).reduce((o, i) => (o['c' + i] = (st, x, y) => { st.c = st.c.map((c, j) => j === i ? [K.clamp(x, 16, 384), K.clamp(y, 14, 226)] : c); st.n = 0; }, o), {}),
  btn: [['step', 'Gán rồi dời một nhịp', st => { st.c = PLAY.centroids.next(st); st.n++; }], ['sq', st => st.sq ? 'Trả lại đơn vị cũ' : 'Đổi đơn vị trục ngang', st => { st.old = PLAY.centroids.lab(st); st.sq = !st.sq; st.n = 0; }]],
  draw(st, h) {
    const l = this.lab(st), col = ['b', 'o', 'p'];
    return this.pts.map((p, i) => K.L(p[0], p[1], ...st.c[l[i]], col[l[i]], {w: 1}) + K.C(p[0], p[1], 5, col[l[i]])).join('') + K.L(16, 236, 384, 236, 'l') + K.T(16, 262, `tổng bình phương ${K.N(this.J(st), 1)}`, {a: 'start', w: 700}) + K.T(384, 262, this.still(st) ? 'các tâm đã đứng yên' : `nhịp ${st.n}`, {a: 'end', z: 13, c: this.still(st) ? 'g' : 'd'}) + st.c.map((c, i) => h('c' + i, c[0], c[1], {c: col[i], r: 10, t: i + 1, label: 'Tâm ' + (i + 1), val: `${K.N(c[0], 0)}, ${K.N(c[1], 0)}`})).join('');
  },
  say(st) { return st.sq ? 'Khoảng cách ngang giờ chia cho 6, như thể đổi từ mét sang một đơn vị lớn hơn. Hình vẽ y nguyên, nhưng “gần” đã mang nghĩa khác.' : this.still(st) ? 'Không tâm nào muốn dời nữa. Mỗi nhịp chỉ giảm tổng, nên thuật toán dừng ở chỗ trũng đầu tiên nó gặp.' : 'Đường mảnh nối mỗi chấm với tâm nó đang theo.'; },
  goals: [
    {ask: 'Từ chỗ xuất phát này, bấm từng nhịp tới khi các tâm đứng yên.', ok: st => st.n > 0 && PLAY.centroids.still(st) && !st.sq, say: 'Dừng rồi mà nhìn vẫn chướng: một tâm ôm hai cụm, hai tâm chia nhau một cụm. Đây là nghiệm kẹt.'},
    {ask: 'Kéo các tâm để thoát kẹt, rồi bấm tới khi đứng yên với tổng dưới 30.', ok: st => !st.sq && PLAY.centroids.still(st) && PLAY.centroids.J(st) < 30, say: 'Cùng thuật toán, khác điểm xuất phát. Vì vậy người ta chạy nhiều lần và giữ lần có tổng nhỏ nhất.'},
    {ask: 'Đổi đơn vị trục ngang, rồi bấm tới khi các tâm đứng yên lần nữa.', ok: st => st.sq && st.n > 0 && PLAY.centroids.still(st) && !!st.old && PLAY.centroids.lab(st).some((v, i) => v !== st.old[i]), say: 'Vẫn dữ liệu ấy mà vài chấm đã đổi nhóm. Chọn đơn vị là chọn luôn thế nào là gần.'}
  ],
  demo: [e => { K.seq(8).forEach(() => e.btn('step')); }, e => { e.drag('c0', 72, 60); e.drag('c1', 76, 176); e.drag('c2', 282, 118); K.seq(6).forEach(() => e.btn('step')); }, e => { e.btn('sq'); K.seq(12).forEach(() => e.btn('step')); }]
};
PLAY.emhills = {
  t: 'Hai quả đồi nhận các chấm',
  hook: 'Mỗi viên bi là một điểm dữ liệu đứng giữa hai quả đồi. Đồi nào nhận phần nhiều hơn thì bi dạt về phía đồi ấy. Kéo đỉnh để dời đồi, kéo nút nhỏ bên sườn để đổi độ rộng. Bấm một vòng EM để đồi tự chỉnh.',
  x: [-2.6, -2.2, -1.9, -1.5, -1.2, .9, 1.4, 1.7, 2, 2.3, 2.9],
  make: () => ({m: [-.4, .6], s: [1.2, 1.2], w: [.5, .5], n: 0, same: 0}),
  tween: ['m', 's', 'w'],
  den: (st, k, x) => st.w[k] * Math.exp(-.5 * ((x - st.m[k]) / st.s[k]) ** 2) / st.s[k] / Math.sqrt(2 * Math.PI),
  resp(st) { return this.x.map(x => { const a = this.den(st, 0, x), b = this.den(st, 1, x); return a + b > 1e-280 ? a / (a + b) : .5; }); },
  ll(st) { return K.sum(this.x.map(x => Math.log(Math.max(1e-280, this.den(st, 0, x) + this.den(st, 1, x))))); },
  em(st) { const r = this.resp(st); [0, 1].forEach(k => { const q = r.map(v => k ? 1 - v : v), n = K.sum(q); if (n < 1e-9) return; const m = K.sum(q.map((v, i) => v * this.x[i])) / n, s = Math.max(1e-6, Math.sqrt(K.sum(q.map((v, i) => v * (this.x[i] - m) ** 2)) / n)); st.m = st.m.map((v, i) => i === k ? m : v); st.s = st.s.map((v, i) => i === k ? s : v); st.w = st.w.map((v, i) => i === k ? n / this.x.length : v); }); },
  view: {at: [0, -.05, .52], span: 5.7, yaw: -24, pitch: 33, floor: 0},
  drag: [0, 1].reduce((o, k) => { const set = (st, key, v) => { st[key] = st[key].map((q, i) => i === k ? v : q); st.n = 0; }; o['m' + k] = (st, p) => set(st, 'm', K.clamp(Math.round(p[0] * 20) / 20, -3, 3)); o['s' + k] = (st, p) => set(st, 's', K.clamp(Math.abs(p[0] - st.m[k]), .02, 2.2)); return o; }, {}),
  btn: [['em', 'Một vòng EM', st => { const P = PLAY.emhills, twin = Math.abs(st.m[0] - st.m[1]) < 1e-6 && Math.abs(st.s[0] - st.s[1]) < 1e-6; P.em(st); st.n++; st.same = twin ? st.same + 1 : 0; }], ['twin', 'Đặt hai đồi trùng khít', st => { st.m = [.5, .5]; st.s = [1, 1]; st.w = [.5, .5]; st.n = 0; st.same = 0; }]],
  world(st, w) {
    const col = ['b', 'o'], lane = [-1.15, 1.15], r = this.resp(st), z = (k, x) => Math.min(2.35, this.den(st, k, x) * 5.2), nm = ['đồi xanh', 'đồi cam'];
    w.sheet([-3.3, lane[0], 0], [6.6, 0, 0], [0, lane[1] - lane[0], 0], 's3', {o: .7}); w.dash([-3.3, 0, .01], [3.3, 0, .01], 'd', {r: .01});
    [1, 0].forEach(k => {
      const xs = K.seq(101, i => -3.3 + i * .066).concat(K.seq(21, i => st.m[k] + (i - 10) * st.s[k] * .3)).filter(x => Math.abs(x) < 3.301).sort((a, b) => a - b), n = xs.length - 1, y = lane[k];
      w.skin((a, b) => { const x = xs[Math.round(a * n)]; return [x, y, b * z(k, x)]; }, {n: [n, 1], wire: 0, c: col[k], o: k ? .5 : .3}); w.line(xs.map(x => [x, y, z(k, x)]), col[k], {r: .028});
    });
    // Bước E: viên bi dạt về phía đồi nhận nó. Sợi nối dày theo phần được nhận.
    this.x.forEach((x, i) => {
      const y = K.mix(lane[1], lane[0], .08 + .84 * r[i]), p = [x, y, .1]; [0, 1].forEach(k => { const q = k ? 1 - r[i] : r[i]; if (q > .02) w.rod(p, [x, lane[k], .03], .006 + .026 * q, col[k], {o: .85}); });
      w.ball(p, .1, 't', {tip: `Điểm $${K.NM(x)}$: đồi xanh nhận ${K.pc(r[i])}, đồi cam nhận ${K.pc(1 - r[i])}`});
    });
    [0, 1].forEach(k => { const h = z(k, st.m[k]), side = k ? 1 : -1, sx = K.clamp(st.m[k] + side * Math.max(.46, st.s[k]), -3.35, 3.35);
      w.dash([st.m[k], lane[k], h * .5], [sx, lane[k], h * .5], col[k], {r: .01}); w.grip('m' + k, [st.m[k], lane[k], h], {r: .13, c: col[k], move: 'x', label: `Đỉnh đồi ${k + 1}, ${nm[k]}`, val: K.N(st.m[k])}); w.grip('s' + k, [sx, lane[k], h * .5], {r: .08, c: col[k], move: 'x', label: `Độ rộng đồi ${k + 1}`, val: K.N(st.s[k])}); });
    w.hud(14, 290, `log-likelihood ${K.N(this.ll(st), 2)}`, {a: 'start', w: 700, z: 14}); w.hud(386, 290, `vòng ${st.n}`, {a: 'end', c: 'd'});
  },
  say(st) { const s = Math.min(...st.s); return s < .1 ? 'Một đồi đã co thành cái kim trên đúng một viên bi. Càng nhọn, log-likelihood càng cao, mà ta chẳng hiểu thêm gì.' : Math.abs(st.m[0] - st.m[1]) < 1e-6 && Math.abs(st.s[0] - st.s[1]) < 1e-6 ? 'Hai đồi giống hệt nên viên bi nào cũng đứng giữa, chia đôi. Hai nửa giống nhau lại sinh ra hai đồi giống nhau.' : `Đồi xanh ở $${K.NM(st.m[0])}$, đồi cam ở $${K.NM(st.m[1])}$. EM không bao giờ làm con số log-likelihood giảm.`; },
  goals: [
    {ask: 'Đặt hai đồi trùng khít rồi chạy ít nhất 3 vòng EM.', ok: st => st.same >= 3, say: 'Chúng dắt nhau tới giữa rồi đứng mãi ở đó. EM không tự phá được thế đối xứng.'},
    {ask: 'Tách hai đồi ra một chút rồi chạy EM tới khi log-likelihood vượt $-19$.', ok: st => st.n >= 1 && Math.min(...st.s) > .3 && PLAY.emhills.ll(st) > -19, say: 'Chỉ cần lệch nhau một chút, chênh lệch tự lớn dần qua mỗi vòng. Hai đồi về đúng hai cụm.'},
    {ask: 'Phá bài toán: đặt một đồi đúng trên một viên bi, bóp nó thật hẹp, rồi bấm EM vài vòng. Đưa log-likelihood vượt $-15$.', ok: st => Math.min(...st.s) < .1 && PLAY.emhills.ll(st) > -15, say: 'Điểm cao hơn hẳn lời giải tốt, mà mô hình thì vô nghĩa. EM còn tiếp tay bóp nó nhỏ tới mức sàn của chương trình.'}
  ],
  demo: [e => { e.btn('twin'); K.seq(3).forEach(() => e.btn('em')); }, e => { e.drag('m0', [-1, 0, 0]); e.drag('m1', [1, 0, 0]); K.seq(12).forEach(() => e.btn('em')); }, e => { e.drag('m0', [1.4, 0, 0]); e.drag('s0', [1.4, 0, 0]); K.seq(4).forEach(() => e.btn('em')); }]
};

}

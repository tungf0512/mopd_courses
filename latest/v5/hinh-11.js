{ const K = ANIM_V5.kit;
/* Viết chữ, đo điểm, Bayes, mượn mẫu, kéo giãn trục. */
PLAY.writer = {
  t: 'Bạn là mô hình, viết từng token một',
  hook: 'Bấm một thanh để viết token đó, hoặc để xúc xắc chọn thay bạn. Câu kết thúc khi gặp dấu chấm. Để ý xác suất của cả câu nhỏ dần ra sao.',
  next: {'Hôm nay': [['trời', .5], ['tôi', .3], ['là', .2]], 'trời': [['mưa', .4], ['đẹp', .35], ['rất', .25]], 'tôi': [['đi', .5], ['học', .3], ['vui', .2]], 'là': [['thứ hai', .95], ['ngày vui', .05]], 'mưa': [['to', .4], ['.', .35], ['nhỏ', .25]], 'đẹp': [['.', .6], ['quá', .4]], 'rất': [['đẹp', .6], ['vui', .4]], 'đi': [['học', .6], ['chơi', .4]], 'học': [['.', .7], ['bài', .3]], 'thứ hai': [['.', .9], ['rồi', .1]]},
  make: () => ({s: ['Hôm nay'], ps: [], best: 0, text: '', full: 0, dice: 0, pure: true, r: K.rng(4711)}),
  opt(st) { const w = st.s.at(-1); return w === '.' ? [] : this.next[w] || [['.', 1]]; },
  prob: st => st.ps.reduce((a, b) => a * b, 1),
  add(st, i) {
    const o = this.opt(st)[i]; if (!o) return;
    st.s.push(o[0]); st.ps.push(o[1]);
    if (o[0] === '.') { st.full++; if (st.pure) st.dice++; const p = this.prob(st); if (p > st.best) { st.best = p; st.text = st.s.join(' ').replace(' .', '.'); } }
  },
  fresh(st) { st.s = ['Hôm nay']; st.ps = []; st.pure = true; },
  press(st, id) { if (!this.opt(st)[+id]) return; st.pure = false; this.add(st, +id); },
  btn: [['roll', 'Để xúc xắc chọn', st => { const g = PLAY.writer; if (!g.opt(st).length) g.fresh(st); let u = st.r(), i = 0; const o = g.opt(st); while (i < o.length - 1 && u >= o[i][1]) u -= o[i++][1]; g.add(st, i); }], ['new', 'Viết câu mới', st => PLAY.writer.fresh(st), st => st.s.length > 1]],
  draw(st, h, zone) {
    const o = this.opt(st), p = this.prob(st);
    return K.R(16, 14, 368, 40, 's2', {r: 10, s: 'l'}) + K.T(200, 40, st.s.join(' ').replace(' .', '.') + (o.length ? ' …' : ''), {z: 17, w: 700}) + K.T(200, 74, st.ps.length ? 'xác suất cả câu: ' + (st.ps.length > 1 ? st.ps.map(x => K.N(x)).join(' × ') + ' = ' : '') + K.N(p, 3) : 'chọn token kế tiếp', {z: 13, c: 'd'})
      + o.map(([w, q], i) => { const y = 88 + i * 42; return K.R(20, y, 360, 34, 's3', {r: 8}) + K.R(20, y, 360 * q, 34, 'b', {r: 8, o: .55}) + K.T(34, y + 22, w === '.' ? '. (kết thúc)' : w, {a: 'start', w: 700}) + K.T(368, y + 22, K.pc(q), {a: 'end', z: 13}) + zone(i, 20, y, 360, 34, `Viết ${w}, xác suất ${K.pc(q)}`); }).join('')
      + (o.length ? '' : K.T(200, 140, 'Câu đã kết thúc.', {z: 16, w: 700, c: 'g'})) + (st.full ? K.T(200, 238, `cao nhất bạn tìm được: ${st.text} (${K.N(st.best, 3)})`, {z: 13, c: 'g'}) + K.T(200, 262, 'luôn lấy token cao nhất: Hôm nay trời mưa to. (0,08)', {z: 13, c: 'd'}) : '');
  },
  say(st) { return st.s.at(-1) === '.' ? `Câu này có xác suất $${K.NM(this.prob(st), 3)}$. ${st.pure ? 'Xúc xắc viết trọn câu này.' : 'Viết câu mới để thử một đường khác.'}` : st.ps.length ? 'Phân phối vừa đổi, vì phần văn bản đã viết vừa dài thêm một token.' : 'Mô hình chỉ đưa ra phân phối. Chọn token nào là việc của người giải mã, tức là bạn.'; },
  goals: [
    {ask: 'Viết trọn một câu, tới dấu chấm.', ok: st => st.full >= 1, say: 'Mỗi token bạn chọn lại đổi phân phối của token sau. Cả câu là tích của các lựa chọn ấy.'},
    {ask: 'Tìm một câu có xác suất cao hơn câu mà cách “luôn lấy token cao nhất” viết ra ($0{,}08$).', ok: st => st.best > .081, say: 'Chọn tốt nhất ở từng bước chưa chắc cho câu tốt nhất. Có khi phải bắt đầu bằng một token kém hơn.'},
    {ask: 'Để xúc xắc tự viết trọn 5 câu.', ok: st => st.dice >= 5, say: 'Các câu khác nhau dù mô hình không đổi. Một lượt sinh chỉ là một lần gieo từ policy.'}
  ],
  demo: [e => { e.press(0); e.press(0); e.press(0); e.press(0); }, e => { e.btn('new'); e.press(2); e.press(0); e.press(0); }, e => { e.btn('new'); for (let i = 0; i < 60 && e.st.dice < 5; i++) e.btn('roll'); }]
};
PLAY.bench = {
  t: 'Dừng cuộc đua lúc nào?',
  hook: 'Mô hình A thật sự đúng 52%, mô hình B đúng 50%. Cho cả hai làm bài và xem khoảng cách đo được. Vùng xám là mức chênh hay gặp khi hai mô hình ngang nhau. Bạn quyết định lúc dừng.',
  make: () => ({n: 0, a: 0, b: 0, tr: [], run: false, seed: 3, r: K.rng(3 * 7919), acc: 0}),
  gap: st => st.n ? (st.a - st.b) / st.n : 0,
  se: n => Math.sqrt(.5 / n),
  tick(st, dt) {
    st.acc += dt * (50 + st.n * .45); const k = Math.floor(st.acc); st.acc -= k;
    for (let i = 0; i < k && st.n < 20000; i++) { st.n++; if (st.r() < .52) st.a++; if (st.r() < .5) st.b++; if (st.n >= 10 && (!st.tr.length || st.n > st.tr.at(-1)[0] * 1.025)) st.tr.push([st.n, this.gap(st)]); }
    if (st.n >= 20000) st.run = false;
  },
  btn: [['run', st => st.run ? 'Dừng ngay' : st.n ? 'Chấm tiếp' : 'Bắt đầu chấm', st => { st.run = !st.run && st.n < 20000; }, st => st.n < 20000], ['new', 'Bộ câu hỏi khác', st => { const s = st.seed + 1; Object.assign(st, PLAY.bench.make(), {seed: s, r: K.rng(s * 7919)}); }]],
  draw(st) {
    const X = n => 44 + 330 * Math.log(Math.max(n, 10) / 10) / Math.log(2000), Y = g => 128 - K.clamp(g, -.2, .2) * 490, ns = K.seq(41, i => 10 * 2000 ** (i / 40)), g = this.gap(st), now = Math.max(10, st.n);
    return K.P([...ns.map(n => [X(n), Y(2 * this.se(n))]), ...ns.slice().reverse().map(n => [X(n), Y(-2 * this.se(n))])], 'n', {f: 's3', z: 1}) + K.L(44, 128, 374, 128, 'd', {w: 1.5}) + K.L(44, Y(.02), 374, Y(.02), 'g', {da: '5 4', w: 1.5})
      + K.T(374, 22, 'A dẫn', {a: 'end', z: 13, c: 'b'}) + K.T(374, 222, 'B dẫn', {a: 'end', z: 13, c: 'o'}) + [10, 100, 1000, 10000].map(n => K.T(X(n), 246, K.N(n), {z: 12, c: 'd'})).join('')
      + K.P(st.tr.map(q => [X(q[0]), Y(q[1])]), g >= 0 ? 'b' : 'o', {w: 2.5}) + (st.n ? K.C(X(now), Y(g), 7, g >= 0 ? 'b' : 'o') : '') + K.T(200, 270, st.n ? `${K.N(st.n)} câu · A ${K.N(100 * st.a / st.n, 1)} · B ${K.N(100 * st.b / st.n, 1)}` : 'số câu hỏi đã chấm (thang log)', {w: 700});
  },
  say(st) { const g = this.gap(st), s = this.se(Math.max(st.n, 1)); return !st.n ? 'Đường nét đứt xanh là khoảng cách thật: 2 điểm. Bạn thấy được nó sau bao nhiêu câu?' : st.n < 10 ? 'Mới vài câu, chưa vẽ được gì.' : `Đang chênh $${K.NM(100 * g, 1)}$ điểm. Hai lần sai số chuẩn là $${K.NM(200 * s, 1)}$ điểm. ${Math.abs(g) > 2 * s ? 'Khoảng cách đã ra ngoài vùng xám.' : 'Chênh cỡ này vẫn dễ gặp khi hai mô hình ngang nhau.'}`; },
  goals: [
    {ask: 'Chấm ít nhất 200 câu.', ok: st => st.n >= 200, say: 'Ở 200 câu, vùng xám còn rộng tới 10 điểm mỗi phía. Hai điểm thật thì chìm nghỉm trong đó.'},
    {ask: 'Dừng đúng lúc mô hình yếu hơn (B) đang dẫn ít nhất 2 điểm, sau hơn 30 câu. Có thể đổi bộ câu hỏi.', ok: st => !st.run && st.n > 30 && PLAY.bench.gap(st) <= -.02, say: 'Bạn vừa có một “kết quả” ngược với sự thật, chỉ nhờ chọn lúc dừng. Vì vậy phải chốt số câu trước khi chấm.'},
    {ask: 'Chấm tới khi A dẫn ra ngoài vùng xám, với hơn 5000 câu.', ok: st => st.n > 5000 && PLAY.bench.gap(st) > 2 * PLAY.bench.se(st.n), say: 'Phải mất vài nghìn câu mới tách được 2 điểm. Benchmark 200 câu không làm được việc này.'}
  ],
  demo: [e => { e.btn('run'); while (e.st.n < 200) e.tick(.1); e.btn('run'); }, e => { for (let s = 0; s < 40; s++) { e.btn('new'); e.btn('run'); while (e.st.n < 3000 && !(e.st.n > 30 && PLAY.bench.gap(e.st) <= -.021)) e.tick(1 / 60); e.btn('run'); if (PLAY.bench.gap(e.st) <= -.02) break; } }, e => { e.btn('run'); while (e.st.run && !(e.st.n > 5000 && PLAY.bench.gap(e.st) > 2 * PLAY.bench.se(e.st.n))) e.tick(.1); if (e.st.run) e.btn('run'); }]
};
PLAY.bayesbox = {
  t: 'Máy báo dương: kéo ba cạnh của ô vuông',
  hook: 'Cả ô vuông là mọi trường hợp. Cột trái là những ca đúng thật, cột phải là ca không phải. Phần tô màu là những ca máy báo dương. Kéo ba chấm và xem trong phần tô màu có bao nhiêu là xanh.',
  make: () => ({w: .01, t: .9, f: .1}),
  post: st => st.w * st.t / (st.w * st.t + (1 - st.w) * st.f),
  drag: {
    w: (st, x) => { st.w = K.clamp(Math.round((x - 40) / 2.1) / 100, .01, .95); },
    t: (st, x, y) => { st.t = K.clamp(Math.round((226 - y) / 2) / 100, .01, 1); },
    f: (st, x, y) => { const v = Math.round((226 - y) / 2) / 100; st.f = v <= .005 ? .002 : Math.min(1, v); }
  },
  draw(st, h) {
    const m = 40 + 210 * st.w, y = v => 226 - 200 * v, p = this.post(st);
    return K.R(40, 26, 210, 200, 's3', {r: 0}) + K.R(40, y(st.t), m - 40, 200 * st.t, 'g', {r: 0}) + K.R(m, y(st.f), 250 - m, 200 * st.f, 'r', {r: 0, o: .85}) + K.L(m, 26, m, 226, 't', {w: 1}) + K.R(40, 26, 210, 200, 'n', {r: 0, s: 'd'})
      + K.T(40, 16, 'đúng thật', {a: 'start', z: 12, c: 'g'}) + K.T(250, 16, 'không phải', {a: 'end', z: 12, c: 'r'}) + K.T(330, 60, 'máy báo dương,', {z: 13, c: 'd'}) + K.T(330, 77, 'đúng thật là', {z: 13, c: 'd'}) + K.T(330, 114, K.pc(p), {z: 28, w: 700, c: p > .5 ? 'g' : 'r'})
      + K.R(286, 132, 88, 14, 'r', {r: 0}) + K.R(286, 132, 88 * p, 14, 'g', {r: 0}) + K.T(286, 178, 'bắt đúng ' + K.pc(st.t), {a: 'start', z: 12, c: 'g'}) + K.T(286, 198, 'báo nhầm ' + K.pc(st.f), {a: 'start', z: 12, c: 'r'}) + K.T(286, 218, 'có thật ' + K.pc(st.w), {a: 'start', z: 12})
      + h('w', m, 248, {c: 'p', r: 9, label: 'Tỉ lệ có thật', val: K.pc(st.w)}) + h('t', 28, y(st.t), {c: 'g', r: 9, label: 'Tỉ lệ bắt đúng', val: K.pc(st.t)}) + h('f', 262, y(st.f), {c: 'r', r: 9, label: 'Tỉ lệ báo nhầm', val: K.pc(st.f)});
  },
  say(st) { return `Diện tích xanh là $${K.NM(st.w * st.t, 4)}$, diện tích đỏ là $${K.NM((1 - st.w) * st.f, 4)}$. ${this.post(st) < .5 ? 'Đỏ lớn hơn, nên phần lớn tiếng báo là báo nhầm.' : 'Xanh lớn hơn, nên tiếng báo đáng tin hơn một nửa.'}`; },
  goals: [
    {ask: 'Kéo để một tiếng báo dương đáng tin hơn $50\\%$.', ok: st => PLAY.bayesbox.post(st) > .5, say: 'Đáp án là tỉ lệ giữa hai mảng màu. Kéo cạnh nào cũng chỉ để đổi hai diện tích ấy.'},
    {ask: 'Giữ tỉ lệ có thật không quá $5\\%$ mà vẫn đưa độ tin cậy lên trên $90\\%$.', ok: st => st.w <= .05 && PLAY.bayesbox.post(st) > .9, say: 'Với chuyện hiếm, bắt đúng $100\\%$ vẫn chưa đủ. Phải ép báo nhầm xuống gần 0.'},
    {ask: 'Cho máy bắt đúng khoảng $90\\%$, báo nhầm khoảng $20\\%$. Rồi chỉ đổi tỉ lệ có thật để độ tin cậy rơi xuống dưới $55\\%$.', ok: st => Math.abs(st.t - .9) < .035 && Math.abs(st.f - .2) < .035 && PLAY.bayesbox.post(st) < .55, say: 'Máy vẫn y như cũ mà độ tin cậy khác hẳn. Con số ấy là của cả máy lẫn dữ liệu đưa vào máy.'}
  ],
  demo: [e => { e.drag('f', 0, 226); }, e => { e.drag('w', 50.5, 0); e.drag('t', 0, 26); e.drag('f', 0, 226); }, e => { e.drag('t', 0, 46); e.drag('f', 0, 186); e.drag('w', 82, 0); }]
};
PLAY.borrow = {
  t: 'Mượn mẫu của người khác',
  hook: 'Đồi xanh là phân phối bạn quan tâm, đồi cam là nơi bạn thật sự lấy được 40 mẫu. Kéo đồi cam và chấm bên sườn. Mỗi que là trọng số của một mẫu: que càng cao, mẫu đó càng nặng tiếng nói.',
  make: () => ({m: 3, s: .5}),
  step: 4,
  z: (() => { const r = K.rng(99); return K.seq(40, () => K.gauss(r)); })(),
  p: x => .7 * Math.exp(-((x + 1.2) ** 2) / .5) / 1.2533 + .3 * Math.exp(-((x - 1.8) ** 2) / .5) / 1.2533,
  parts(st) {
    const q = x => Math.exp(-((x - st.m) ** 2) / 2 / st.s ** 2) / st.s / 2.506628, xs = this.z.map(z => st.m + st.s * z), raw = xs.map(x => Math.max(this.p(x) / q(x), 1e-300)), t = K.sum(raw), w = raw.map(v => v / t);
    return {q, xs, w, ess: 1 / K.sum(w.map(v => v * v)), top: Math.max(...w), est: K.sum(xs.map((x, i) => x * w[i]))};
  },
  drag: { m: (st, x) => { st.m = K.clamp((x - 200) / 44, -3.5, 3.5); }, s: (st, x) => { st.s = K.clamp((x - 200) / 44 - st.m, .35, 2.4); } },
  draw(st, h) {
    const d = this.parts(st), X = x => 200 + x * 44, Y = v => 128 - v * 118, top = 1 / st.s / 2.506628;
    return K.L(16, 128, 384, 128, 'd', {w: 1.5}) + K.P(K.curve(this.p, -4.1, 4.1, X, Y, 120), 'b', {w: 3, f: 'rgba(132,166,230,.18)'}) + K.P(K.curve(d.q, -4.1, 4.1, X, Y, 120), 'o', {w: 3})
      + K.L(16, 226, 384, 226, 'd', {w: 1.5}) + d.xs.map((x, i) => Math.abs(x) < 4.1 ? K.L(X(x), 226, X(x), 226 - 78 * Math.sqrt(d.w[i]), 'o', {w: 2, o: .8}) + K.C(X(x), 226 - 78 * Math.sqrt(d.w[i]), 3.2, 'o') : '').join('') + K.T(20, 146, 'trọng số từng mẫu', {a: 'start', z: 12, c: 'd'})
      + K.L(X(-.3), 220, X(-.3), 232, 'g', {w: 3}) + K.T(20, 250, `đáp án thật ${K.N(-.3)} · đo được ${K.N(d.est)}`, {a: 'start', z: 13}) + K.T(20, 270, `số mẫu hữu hiệu ESS ${K.N(d.ess, 1)} / 40`, {a: 'start', z: 13, w: 700}) + K.T(380, 270, 'mẫu nặng nhất ' + K.pc(d.top), {a: 'end', z: 13})
      + h('s', K.clamp(X(st.m + st.s), 16, 384), Y(top * .6065), {c: 'p', r: 8, hit: 18, label: 'Độ rộng nơi lấy mẫu', val: K.N(st.s)}) + h('m', X(st.m), Math.max(18, Y(top)), {c: 'o', label: 'Vị trí nơi lấy mẫu', val: K.N(st.m)});
  },
  say(st) { const d = this.parts(st); return d.top > .5 ? `Một mẫu gánh ${K.pc(d.top)} trọng số. Bạn có 40 mẫu trên giấy, nhưng gần như chỉ một mẫu lên tiếng.` : d.ess > 20 && Math.abs(d.est + .3) > .7 ? `ESS bằng $${K.NM(d.ess, 1)}$, trông yên ổn. Nhưng đáp số đo được lệch $${K.NM(Math.abs(d.est + .3))}$ so với sự thật.` : d.ess < 12 ? `40 mẫu này chỉ đáng giá khoảng $${K.NM(d.ess, 1)}$ mẫu. Vùng cần đo gần như không được ghé tới.` : `Trung bình có trọng số là $${K.NM(d.est)}$, sự thật là $${K.NM(-.3)}$.`; },
  goals: [
    {ask: 'Đưa ESS lên trên 18 và đáp số đo được cách sự thật không quá $0{,}3$.', ok: st => { const d = PLAY.borrow.parts(st); return d.ess > 18 && Math.abs(d.est + .3) < .3; }, say: 'Nơi lấy mẫu phải phủ cả hai đỉnh. Hơi rộng quá thì phí vài mẫu, nhưng không bỏ sót chỗ nào.'},
    {ask: 'Làm một mẫu gánh hơn nửa tổng trọng số.', ok: st => PLAY.borrow.parts(st).top > .5, say: 'Hai đồi xa nhau thì mẫu nào lọt vào vùng cần đo sẽ nặng khủng khiếp. Đổi một mẫu là đổi cả đáp số.'},
    {ask: 'Tìm chỗ mà ESS trên 30, trông rất đẹp, nhưng đáp số sai hơn $0{,}7$.', ok: st => { const d = PLAY.borrow.parts(st); return d.ess > 30 && Math.abs(d.est + .3) > .7; }, say: 'Cả 40 mẫu nằm trong đỉnh trái nên đều đồng ý với nhau. ESS không biết gì về vùng chưa từng được bốc trúng.'}
  ],
  demo: [e => { e.drag('m', 200, 0); e.drag('s', 200 + 1.4 * 44, 0); }, e => { e.drag('m', 200 + 3.5 * 44, 0); e.drag('s', 200 + 4 * 44, 0); }, e => { e.drag('m', 200 - 1.2 * 44, 0); e.drag('s', 200 - .7 * 44, 0); }]
};
PLAY.stretch = {
  t: 'Kéo giãn sợi dây rải cát',
  hook: 'Bốn đống cát, mỗi đống đúng một phần tư tổng xác suất. Kéo các chấm để làm mỗi đoạn dài hay ngắn. Cát không mất đi đâu, nên đoạn nào ngắn lại thì cát phải dâng lên.',
  make: () => ({k: [0, .75, 1.5, 2.25, 3]}),
  g: [.1, .2, .3, .4],
  w: st => K.seq(4, i => st.k[i + 1] - st.k[i]),
  ent: st => K.sum(PLAY.stretch.w(st).map(w => .25 * Math.log(4 * w))),
  drag: Object.fromEntries([1, 2, 3, 4].map(i => ['k' + i, (st, x) => { st.k[i] = K.clamp((x - 32) / 110, st.k[i - 1] + .08, i < 4 ? st.k[i + 1] - .08 : 3); }])),
  draw(st, h) {
    const X = v => 32 + v * 110, w = this.w(st), d = w.map(v => .25 / v);
    return K.L(28, 168, 372, 168, 'd', {da: '4 4', w: 1.5}) + K.T(384, 172, '1', {z: 12, c: 'd'}) + d.map((v, i) => K.R(X(st.k[i]), 220 - 52 * v, X(st.k[i + 1]) - X(st.k[i]), 52 * v, ['b', 'g', 'p', 'o'][i], {r: 0, o: .8}) + (w[i] > .3 ? K.T(X((st.k[i] + st.k[i + 1]) / 2), 212 - 52 * v, K.N(v), {z: 13, w: 700}) : '')).join('') + K.L(20, 220, 380, 220, 'd', {w: 1.5}) + st.k.slice(1).map((v, i) => K.L(X(v), 220, X(v), i % 2 ? 260 : 240, 'l', {w: 1.5})).join('')
      + K.T(20, 20, 'mật độ', {a: 'start', z: 13, c: 'd'}) + K.T(380, 20, `entropy h = ${K.N(this.ent(st))} nat`, {a: 'end', w: 700, c: this.ent(st) < 0 ? 'r' : 't'}) + K.T(380, 40, 'KL tới phân phối kia = 0,12', {a: 'end', z: 13, c: 'd'})
      + [1, 2, 3, 4].map(i => h('k' + i, X(st.k[i]), i % 2 ? 240 : 260, {c: 't', r: 8, hit: 14, label: 'Mép ' + i, val: 'ở ' + K.N(st.k[i])})).join('');
  },
  say(st) { const d = this.w(st).map(v => .25 / v), kl = K.sum(this.g.map(q => .25 * Math.log(.25 / q))); return `Chỗ dày nhất có mật độ $${K.NM(Math.max(...d))}$, nhưng mỗi đống vẫn giữ xác suất $0{,}25$. KL tới một phân phối chia cát theo tỉ lệ $1:2:3:4$ trên cùng sợi dây luôn là $${K.NM(kl, 3)}$, vì độ dài đoạn tự triệt tiêu.`; },
  goals: [
    {ask: 'Làm mật độ ở một đoạn vượt $1{,}5$.', ok: st => Math.min(...PLAY.stretch.w(st)) < .25 / 1.5, say: 'Mật độ vượt 1 mà không có gì sai. Xác suất là diện tích, và diện tích đoạn đó vẫn là $0{,}25$.'},
    {ask: 'Đưa entropy xuống dưới 0.', ok: st => PLAY.stretch.ent(st) < 0, say: 'Cả sợi dây ngắn lại nên $h$ âm. Đổi mét sang ki-lô-mét cũng làm đúng việc này, còn KL thì không nhúc nhích.'},
    {ask: 'Kéo mép phải về lại số 3, nhưng giữ $h$ dưới $0{,}6$.', ok: st => st.k[4] > 2.95 && PLAY.stretch.ent(st) < .6, say: 'Cùng một chiều dài, dồn cát vào vài chỗ thì entropy giảm. Rải đều mới cho entropy lớn nhất.'}
  ],
  demo: [e => { e.drag('k1', 42, 0); }, e => { e.drag('k2', 32 + 33, 0); e.drag('k3', 32 + 55, 0); e.drag('k4', 32 + 88, 0); }, e => { e.drag('k4', 362, 0); }]
};

}

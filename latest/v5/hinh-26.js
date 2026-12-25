{ const K = ANIM_V5.kit;
/* RL nền tảng: vách đá, lấy max trên số nhiễu, vòng tự kích, cánh cửa giấu, kẹo dọc đường. */
PLAY.cliffwalk = {
  t: 'Chọn làn đi khi chân hay run',
  hook: 'Bấm một làn để đi từ trái sang phải. Mỗi bước tốn 1 điểm, rơi vực mất 30 điểm và hết ván. Kéo $\\varepsilon$ để đổi độ run chân, rồi thả vài người đi thử.',
  make: () => ({lane: 3, eps: .1, tr: [], fall: 0, n: 0}),
  memo: {},
  way(r, c, lane) { return c === 6 ? 3 : r < lane ? 1 : r > lane ? 3 : 0; },
  move(r, c, d) { return [K.clamp(r + [0, 1, 0, -1][d], 0, 3), K.clamp(c + [1, 0, -1, 0][d], 0, 6)]; },
  val(lane, eps) {
    const key = lane + '/' + eps; if (this.memo[key] !== undefined) return this.memo[key];
    let v = K.seq(28, () => 0); const end = (r, c) => r === 0 && c > 0;
    for (let i = 0; i < 700; i++) v = v.map((_, s) => { const r = Math.floor(s / 7), c = s % 7; if (end(r, c)) return 0; const to = d => { const [a, b] = this.move(r, c, d); return -1 + (a === 0 && b > 0 && b < 6 ? -30 : v[a * 7 + b]); }; return (1 - eps) * to(this.way(r, c, lane)) + eps / 4 * K.sum(K.seq(4, to)); });
    return this.memo[key] = v[0];
  },
  best(eps) { const v = [1, 2, 3].map(l => this.val(l, eps)); return 1 + v.indexOf(Math.max(...v)); },
  drag: {eps: (st, x) => { st.eps = Math.round(K.clamp((x - 120) / 200 * .5, 0, .5) * 50) / 50; st.tr = []; st.n = 0; st.fall = 0; }},
  press(st, id) { st.lane = +id; st.tr = []; st.n = 0; st.fall = 0; },
  btn: [['go', 'Thả 10 người đi thử', st => {
    const p = PLAY.cliffwalk, f = K.rng(900 + st.n * 31 + st.lane * 7); st.tr = [];
    for (let i = 0; i < 10; i++) { let r = 0, c = 0; const t = [[0, 0]]; for (let k = 0; k < 60; k++) { [r, c] = p.move(r, c, f() < st.eps ? Math.floor(f() * 4) : p.way(r, c, st.lane)); t.push([r, c]); if (r === 0 && c > 0) break; } if (r === 0 && c > 0 && c < 6) st.fall++; st.tr.push(t); st.n++; }
  }]],
  draw(st, h, zone) {
    const X = c => 32 + c * 45, Y = r => 184 - r * 46, b = this.best(st.eps);
    return [1, 2, 3].map(l => K.R(12, Y(l) - 21, 310, 42, l === st.lane ? 'b' : 's3', {r: 8, o: l === st.lane ? .3 : .6}) + K.T(390, Y(l) + 5, K.N(this.val(l, st.eps), 1), {a: 'end', z: 15, w: 700, c: l === b ? 'g' : 't'}) + (l === b ? K.C(338, Y(l), 5, 'g') : '')).join('')
      + K.R(55, Y(0) - 21, 224, 42, 'r', {r: 4, o: .3}) + K.T(167, Y(0) + 6, 'vực', {w: 700, c: 'r'})
      + st.tr.map((t, i) => { const o = (i - 4.5) * 2.2, z = t.at(-1), bad = z[0] === 0 && z[1] > 0 && z[1] < 6; return K.P(t.map(q => [X(q[1]) + o, Y(q[0]) + o]), bad ? 'r' : 'o', {w: 1.6, o: .8}) + (bad ? K.C(X(z[1]) + o, Y(0) + o, 4, 'r') : ''); }).join('')
      + K.T(390, 16, 'return trung bình', {a: 'end', z: 12, c: 'd'}) + (st.n ? K.T(390, Y(0) + 5, `rơi ${st.fall}/${st.n}`, {a: 'end', z: 13, w: 700}) : '')
      + K.R(12, Y(0) - 21, 40, 42, 's3') + K.T(32, Y(0) + 5, 'đầu', {z: 13}) + K.R(282, Y(0) - 21, 40, 42, 's3') + K.R(282, Y(0) - 21, 40, 42, 'g', {o: .4}) + K.T(302, Y(0) + 5, 'đích', {z: 13})
      + K.L(120, 246, 320, 246, 'l', {w: 4}) + K.T(94, 251, 'độ run ε', {a: 'end', z: 13, c: 'd'}) + K.T(338, 251, K.pc(st.eps), {a: 'start', w: 700})
      + [1, 2, 3].map(l => zone(l, 12, Y(l) - 21, 310, 42, `Làn cách vực ${l} ô, return trung bình ${K.N(this.val(l, st.eps), 1)}`, {on: l === st.lane})).join('') + h('eps', 120 + st.eps * 400, 246, {c: 'p', label: 'Độ run epsilon', val: K.pc(st.eps)});
  },
  say(st) { const v = this.val(st.lane, st.eps); return st.eps === 0 ? 'Chân không run thì không bao giờ rơi, nên đường ngắn nhất là tốt nhất. Đây là thế giới mà Q-learning đang nghĩ tới.' : `Đi làn này với chân run $${K.NM(st.eps * 100, 0)}\\%$, trung bình được $${K.NM(v, 1)}$. Q-learning vẫn ghi $-8$ cho làn sát vực, vì nó giả định từ bước sau sẽ không run nữa.`; },
  goals: [
    {ask: 'Cho chân hết run ($\\varepsilon=0$) rồi đứng vào làn tốt nhất.', ok: st => st.eps === 0 && st.lane === 1, say: 'Không run thì sát mép là tốt nhất: 8 bước là tới. Đây là câu trả lời của Q-learning.'},
    {ask: 'Cho chân run tới khi làn sát vực không còn tốt nhất, rồi đứng vào làn tốt nhất.', ok: st => { const b = PLAY.cliffwalk.best(st.eps); return b > 1 && st.lane === b; }, say: 'Cùng bản đồ, cùng luật, mà làn tốt nhất đổi. SARSA học giá trị của chính đôi chân đang run nên thấy được điều này.'},
    {ask: 'Đứng ở làn sát vực và run tới mức return thật kém con số $-8$ của Q-learning ít nhất 10 điểm.', ok: st => st.lane === 1 && PLAY.cliffwalk.val(1, st.eps) < -18, say: 'Bảng Q của Q-learning không sai. Nó chấm một người khác: người không run. Còn người đang đi thì vẫn rơi.'}
  ],
  demo: [e => { e.drag('eps', 120, 0); e.press(1); }, e => { e.drag('eps', 200, 0); e.press(PLAY.cliffwalk.best(e.st.eps)); e.btn('go'); }, e => { e.drag('eps', 280, 0); e.press(1); e.btn('go'); }]
};
PLAY.maxpick = {
  t: 'Bạn là phép max',
  hook: 'Tám hành động đều đáng đúng 5 điểm, nhưng critic đoán có nhiễu. Mỗi ván hãy bấm cột bạn thấy cao nhất. Rồi xem trung bình critic đã hứa với bạn bao nhiêu.',
  modes: ['critic A tự chấm', 'critic B chấm hộ', 'lấy số nhỏ hơn'],
  make: () => ({k: 0, mode: 0, h: [[], [], []], last: null}),
  row(k) { const f = K.rng(k * 7919 + 77); f(); return [0, 1].map(() => K.seq(8, () => K.clamp(5 + 1.5 * K.gauss(f), .4, 9.6))); },
  press(st, id) { const [a, b] = this.row(st.k), i = +id, v = [a[i], b[i], Math.min(a[i], b[i])][st.mode]; st.h[st.mode].push(v); st.last = [i, a[i], v]; st.k++; },
  avg: a => a.length ? K.sum(a) / a.length : 0,
  btn: [['mode', st => 'Người chấm: ' + PLAY.maxpick.modes[st.mode], st => { st.mode = (st.mode + 1) % 3; st.last = null; }], ['auto', 'Chọn cột cao nhất 10 ván', st => { const p = PLAY.maxpick; for (let j = 0; j < 10; j++) { const a = p.row(st.k)[0]; p.press(st, a.indexOf(Math.max(...a))); } }, st => st.k < 400]],
  draw(st, h, zone) {
    const a = this.row(st.k)[0], X = v => 136 + (v - 2) / 7 * 196;
    return K.L(16, 150, 384, 150, 'd', {w: 1.5}) + a.map((v, i) => K.R(20 + i * 46, 150 - v * 13.5, 36, v * 13.5, 'b', {r: 4, o: .85}) + K.T(38 + i * 46, 143, K.N(v, 1), {z: 13, w: 700})).join('') + K.L(16, 82.5, 384, 82.5, 'g', {w: 2, da: '6 5'})
      + this.modes.map((n, m) => { const y = 180 + m * 28, r = st.h[m], g = this.avg(r); return (m === st.mode ? K.R(6, y - 13, 388, 26, 's3', {r: 6}) : '') + K.T(12, y + 5, n, {a: 'start', z: 12, w: m === st.mode ? 700 : 400}) + K.L(X(5), y - 10, X(5), y + 10, 'g', {w: 3}) + r.slice(-40).map(v => K.C(X(K.clamp(v, 2, 9)), y, 3, 'o', {o: .5})).join('') + (r.length ? K.L(X(g), y - 9, X(g), y + 9, 'o', {w: 4}) + K.T(388, y + 5, K.N(g, 1), {a: 'end', z: 14, w: 700}) : ''); }).join('')
      + K.T(200, 272, 'vạch xanh lá: giá trị thật là 5', {z: 12, c: 'd'}) + a.map((v, i) => zone(i, 18 + i * 46, 14, 40, 138, `Hành động ${i + 1}, critic đoán ${K.N(v, 1)}`)).join('');
  },
  say(st) { const r = st.h[st.mode]; return !st.last ? ['Bạn chọn theo số của A và cũng tin luôn số của A. Đó là mục tiêu của DQN.', 'Bạn vẫn chọn theo số của A, nhưng ghi lại số của B cho hành động ấy. Đó là ý của Double DQN.', 'Bạn chọn theo A, rồi ghi số nhỏ hơn trong hai critic. Đó là ý của TD3.'][st.mode] : `Bạn chọn cột $${K.NM(st.last[1], 1)}$ và ghi nhận $${K.NM(st.last[2], 1)}$. Sau ${r.length} ván theo cách này, trung bình được hứa $${K.NM(this.avg(r))}$, còn thật ra luôn là $5$.`; },
  goals: [
    {ask: 'Để A tự chấm, chơi ít nhất 5 ván sao cho trung bình được hứa trên 6 điểm.', ok: st => st.h[0].length >= 5 && PLAY.maxpick.avg(st.h[0]) > 6, say: 'Từng cột thì đoán đúng về trung bình, nhưng cột cao nhất thường là cột may mắn nhất. Đó là lý do $\\max Q$ bị thổi phồng.'},
    {ask: 'Đổi sang critic B chấm hộ và chơi ít nhất 10 ván. Trung bình phải nằm trong khoảng $4{,}4$ tới $5{,}6$.', ok: st => st.h[1].length >= 10 && Math.abs(PLAY.maxpick.avg(st.h[1]) - 5) <= .6, say: 'B có nhiễu riêng, nên cột A cho là cao chẳng có lý do gì để B cũng thấy cao. Lệch gần như biến mất.'},
    {ask: 'Đổi sang lấy số nhỏ hơn và chơi ít nhất 20 ván. Trung bình được hứa có còn vượt $5{,}2$ không?', ok: st => st.h[2].length >= 20 && PLAY.maxpick.avg(st.h[2]) < 5.2, say: 'Hết thổi phồng. Số nhỏ hơn không bao giờ vượt lời của A hay của B, nên nếu có lệch thì lệch về phía thấp. TD3 chấp nhận điều đó, vì chỗ nào đoán cao thì actor sẽ lao tới.'}
  ],
  demo: [e => e.btn('auto'), e => { e.btn('mode'); e.btn('auto'); e.btn('auto'); }, e => { e.btn('mode'); e.btn('auto'); e.btn('auto'); }]
};
PLAY.twovecs = {
  t: 'Tìm cách làm Q tự nổ tung',
  hook: 'Hai mũi tên là đặc trưng của hai trạng thái: xanh là chỗ đang học $X$, cam là chỗ dùng làm mục tiêu $X^*$. Cả hai dùng chung một bộ trọng số. Kéo đầu mũi tên rồi cho chạy.',
  make: () => ({a: [1, .2], b: [.4, .9], ln: false, w: [0, 0], n: 0, run: false, acc: 0, h: [0]}),
  dot: (p, q) => p[0] * q[0] + p[1] * q[1],
  feat(st) { const u = v => { const l = Math.hypot(...v); return [v[0] / l, v[1] / l]; }; return st.ln ? [u(st.a), u(st.b)] : [st.a, st.b]; },
  gap(st) { const [a, b] = this.feat(st); return 1 + .9 * this.dot(st.w, b) - this.dot(st.w, a); },
  A(st) { const [a, b] = this.feat(st); return .9 * this.dot(a, b) - this.dot(a, a); },
  zero(st) { st.w = [0, 0]; st.n = 0; st.h = [0]; st.run = false; st.acc = 0; },
  hot(st) { return Math.abs(st.h.at(-1)) > 30; },
  calm(st) { return st.n > 0 && Math.abs(this.gap(st)) < .05; },
  tick(st, dt) { st.acc += dt * 24; while (st.acc >= 1) { st.acc--; const [a] = this.feat(st), d = this.gap(st); st.w = st.w.map((x, i) => x + .15 * d * a[i]); st.n++; st.h.push(this.dot(st.w, a)); if (this.hot(st) || st.n >= 400 || Math.abs(this.gap(st)) < .004) { st.run = false; break; } } },
  drag: Object.fromEntries(['a', 'b'].map(k => [k, (st, x, y) => { const v = [(x - 100) / 62, (150 - y) / 62], l = Math.hypot(...v), m = K.clamp(l, .35, 1.45); st[k] = l < 1e-3 ? [.35, 0] : v.map(q => q / l * m); PLAY.twovecs.zero(st); }])),
  btn: [['run', st => st.run ? 'Dừng' : 'Cho học', st => { if (PLAY.twovecs.hot(st) || PLAY.twovecs.calm(st)) PLAY.twovecs.zero(st); st.run = !st.run; }], ['ln', st => st.ln ? 'Bỏ chuẩn hóa' : 'Chuẩn hóa độ dài', st => { st.ln = !st.ln; PLAY.twovecs.zero(st); }]],
  draw(st, h) {
    const [a, b] = this.feat(st), P = v => [100 + v[0] * 62, 150 - v[1] * 62], m = Math.max(4, ...st.h.map(Math.abs)), k = this.A(st), top = Math.ceil(st.h.length / 80);
    return K.C(100, 150, 62, 'n', {s: 'l'}) + K.L(100, 150, ...P(b), 'o', {w: 5, ar: 1}) + K.L(100, 150, ...P(a), 'b', {w: 5, ar: 1}) + K.C(100, 150, 4, 't') + K.T(100, 22, st.ln ? 'đã chuẩn hóa: mọi độ dài bằng 1' : 'vòng tròn: độ dài 1', {z: 12, c: 'd'})
      + K.L(222, 40, 222, 220, 'd', {w: 1.5}) + K.L(222, 130, 388, 130, 'd', {w: 1.5}) + K.P(st.h.filter((_, i) => i % top === 0 || i === st.h.length - 1).map((v, i, l) => [222 + 164 * i / Math.max(20, l.length - 1), 130 - v / m * 84]), this.hot(st) ? 'r' : 'b', {w: 3}) + K.T(228, 32, 'Q(X) khi học', {a: 'start', z: 12, c: 'd'}) + K.T(388, 32, K.N(st.h.at(-1), 1), {a: 'end', w: 700})
      + K.T(305, 240, `sau ${st.n} bước`, {z: 13, c: 'd'}) + K.T(200, 268, `γK(X*,X) − K(X,X) = ${K.N(k + this.dot(a, a))} − ${K.N(this.dot(a, a))} = ${K.N(k)}`, {z: 14, w: 700, c: k > .001 ? 'r' : 't'})
      + h('b', ...P(st.b), {c: 'o', t: 'X*', r: 11, hit: 20, label: 'Đặc trưng X sao', val: `dài ${K.N(Math.hypot(...st.b))}`}) + h('a', ...P(st.a), {c: 'b', t: 'X', r: 11, hit: 20, label: 'Đặc trưng X', val: `dài ${K.N(Math.hypot(...st.a))}`});
  },
  say(st) { const k = this.A(st); return this.hot(st) ? 'Mỗi lần đẩy $Q(X)$ lên, mục tiêu còn lên nhiều hơn, nên không bao giờ đuổi kịp. Reward vẫn chỉ là 1.' : k > .001 ? 'Đẩy $X$ một chút thì mục tiêu ở $X^*$ nhích lên nhiều hơn. Vòng lặp này sẽ tự nuôi mình.' : `Mỗi bước, sai số TD chỉ còn $${K.NM(1 + .15 * k, 3)}$ lần sai số cũ, nên $Q$ sẽ dừng lại.`; },
  goals: [
    {ask: 'Cho học tới khi $Q$ đứng yên.', ok: st => !st.run && PLAY.twovecs.calm(st), say: 'Đẩy $X$ thì $X^*$ cũng nhích theo, nhưng nhích ít hơn. Khoảng cách khép lại dần.'},
    {ask: 'Kéo hai mũi tên sao cho $Q$ nổ tung.', ok: st => PLAY.twovecs.hot(st), say: 'Hai mũi tên gần cùng hướng và mũi tên cam dài hơn: sửa $X$ thì $X^*$ bị kéo theo còn mạnh hơn. Không có reward lớn nào cả, chỉ có vòng lặp.'},
    {ask: 'Giữ nguyên hai mũi tên đang gây nổ, bật chuẩn hóa rồi cho học tới khi êm.', ok: st => st.ln && .9 * PLAY.twovecs.dot(st.a, st.b) > PLAY.twovecs.dot(st.a, st.a) && !st.run && PLAY.twovecs.calm(st), say: 'Khi mọi độ dài bằng 1, tích của hai mũi tên không vượt được 1, nhân thêm $\\gamma$ thì luôn thua $K(X,X)$. Đó là trực giác đằng sau LayerNorm, trong một mô hình đồ chơi.'}
  ],
  demo: [e => { e.btn('run'); e.tick(20); }, e => { e.drag('a', 144, 134); e.drag('b', 182, 114); e.btn('run'); e.tick(20); }, e => { e.btn('ln'); e.btn('run'); e.tick(20); }]
};
PLAY.tigerdoor = {
  t: 'Nghe thêm, hay mở cửa luôn?',
  hook: 'Kho báu nằm sau một trong hai cửa. Mở đúng được 1 điểm, mở nhầm mất 2 điểm. Mỗi lần nghe tốn 0,1 điểm và chỉ đúng 80%. Chơi 8 ván, mỗi ván bạn tự quyết nghe mấy lần.',
  side: [0, 1, 1, 0, 1, 0, 0, 1],
  make: () => ({g: 0, d: 0, n: 0, tot: 0, log: [], hear: [], set: 0}),
  tween: ['d'],
  bel: d => 1 / (1 + 4 ** d),
  at(st) { return this.side[(st.g + st.set * 3) % 8]; },
  btn: [['ear', 'Áp tai nghe (−0,1)', st => { const p = PLAY.tigerdoor, f = K.rng(st.set * 5003 + st.g * 911 + st.n * 37 + 5); f(); const s = f() < .8 ? p.at(st) : 1 - p.at(st); st.d += s ? 1 : -1; st.n++; st.hear.push(s); st.tot = Math.round(st.tot * 10 - 1) / 10; }, st => st.g < 8 && st.n < 10], ['new', 'Chơi loạt mới', st => { Object.assign(st, {g: 0, d: 0, n: 0, tot: 0, log: [], hear: [], set: st.set + 1}); }]],
  press(st, id) { if (st.g >= 8) return; const win = +id === this.at(st); st.tot = Math.round((st.tot + (win ? 1 : -2)) * 10) / 10; st.log.push({win, n: st.n}); st.g++; st.d = 0; st.n = 0; st.hear = []; },
  draw(st, h, zone) {
    const right = 1 - this.bel(st.d), over = st.g >= 8;
    return [0, 1].map(i => { const x = i ? 236 : 64, p = i ? right : 1 - right; return K.R(x, 26, 100, 130, 's3', {r: 10, s: 'l', sw: 2}) + K.R(x + 5, 151 - 120 * p, 90, 120 * p, 'b', {r: 6, o: .5}) + K.C(x + (i ? 14 : 86), 96, 4, 'o') + K.T(x + 50, 80, K.pc(p), {w: 700, z: 18}) + K.T(x + 50, 18, i ? 'cửa phải' : 'cửa trái', {z: 13, c: 'd'}) + (over ? '' : zone(i, x, 26, 100, 130, `Mở cửa ${i ? 'phải' : 'trái'}, bạn tin ${K.pc(p)}`)); }).join('')
      + (st.hear.length ? st.hear.map((s, i) => K.L(s ? 188 : 212, 150 - i * 13, s ? 212 : 188, 150 - i * 13, 'o', {ar: 1, w: 2.5})).join('') : K.T(200, 96, 'chưa nghe', {z: 12, c: 'd'}))
      + K.seq(8, i => { const q = st.log[i], x = 53 + i * 42; return K.R(x - 16, 176, 32, 32, q ? (q.win ? 'g' : 'r') : 's3', {r: 8, o: q ? .55 : 1, s: i === st.g ? 'o' : 'l'}) + K.T(x, 197, q ? (q.win ? '+1' : '−2') : i + 1, {z: 13, w: q ? 700 : 400, c: q ? 't' : 'd'}) + (q ? K.T(x, 226, q.n, {z: 13, c: 'd'}) : ''); }).join('') + (st.g ? K.T(4, 226, 'nghe', {a: 'start', z: 12, c: 'd'}) : '')
      + K.T(200, 262, `${over ? 'hết loạt' : 'ván ' + (st.g + 1)} · tổng ${K.N(st.tot, 1)} điểm`, {w: 700, z: 16});
  },
  say(st) {
    if (st.g >= 8) return `Loạt này được $${K.NM(st.tot, 1)}$ điểm. Nghe tới khi một bên hơn bên kia hai tiếng rồi mở thì trung bình được khoảng $0{,}53$ điểm mỗi ván.`;
    const b = Math.max(this.bel(st.d), 1 - this.bel(st.d)), v = 3 * b - 2; return `Mở cửa bạn tin hơn lúc này kỳ vọng được $${K.NM(b)}-2\\times${K.NM(1 - b)}=${K.NM(v)}$. ${v < 0 ? 'Mở bây giờ là lỗ.' : Math.abs(st.d) >= 2 ? 'Nghe thêm một lần cũng không đủ để bạn đổi cửa.' : 'Một tiếng trái ngược sẽ đưa bạn về lại 50%.'}`;
  },
  goals: [
    {ask: 'Nghe tới khi bạn tin một cửa hơn 90%.', ok: st => Math.abs(st.d) >= 2, say: 'Một bên phải hơn bên kia hai tiếng. Hai tiếng trái nhau thì xóa lẫn nhau, như chưa nghe gì.'},
    {ask: 'Chơi hết 8 ván với tổng từ 3 điểm trở lên. Chưa được thì chơi loạt mới.', ok: st => st.g >= 8 && st.tot >= 3, say: 'Bạn đã trả vài đồng 0,1 để tránh những cú mất 2 điểm. Thông tin chỉ đáng mua khi nó cứu được nhiều hơn giá của nó.'},
    {ask: 'Giờ phung phí: trong một ván, nghe ít nhất 6 lần rồi mới mở.', ok: st => st.log.some(q => q.n >= 6), say: 'Mở đúng cũng chỉ còn lời tối đa $0{,}4$ điểm. Bạn chắc chắn hơn, nhưng điểm số không cao hơn.'}
  ],
  demo: [e => { while (Math.abs(e.st.d) < 2) e.btn('ear'); }, e => { for (let k = 0; k < 40 && !(e.st.g >= 8 && e.st.tot >= 3); k++) { if (e.st.g >= 8) e.btn('new'); while (e.st.g < 8) { while (Math.abs(e.st.d) < 2 && e.st.n < 10) e.btn('ear'); e.press(e.st.d > 0 ? 1 : 0); } } }, e => { e.btn('new'); K.seq(6).forEach(() => e.btn('ear')); e.press(1); }]
};
PLAY.candytrail = {
  t: 'Rải kẹo dụ robot, đừng để nó lạc',
  hook: 'Đích đáng 5 điểm. Bấm một ô để đặt kẹo thưởng thêm 0,5 điểm. Robot tính đường đi có tổng thưởng cao nhất rồi đi theo. Bạn thử đặt kẹo dọc đường xem nó đi đâu.',
  make: () => ({c: K.seq(15, () => 0), pot: false}),
  near(s) { return [[1, 0], [0, -1], [-1, 0], [0, 1]].map(d => [s % 5 + d[0], Math.floor(s / 5) + d[1]]).filter(p => p[0] >= 0 && p[0] < 5 && p[1] >= 0 && p[1] < 3).map(p => p[1] * 5 + p[0]).filter(i => i !== 7); },
  plan(st) {
    const g = .9, c = i => i === 4 ? 0 : st.c[i], q = (v, s, i) => (i === 4 ? 5 : g * v[i]) + (st.pot ? g * .5 * c(i) - .5 * c(s) : .5 * c(i)); let v = K.seq(15, () => 0);
    for (let k = 0; k < 160; k++) v = v.map((_, s) => s === 4 || s === 7 ? 0 : Math.max(...this.near(s).map(i => q(v, s, i))));
    const path = [10]; while (path.length < 24 && path.at(-1) !== 4) { const s = path.at(-1), o = this.near(s); path.push(o.reduce((b, i) => q(v, s, i) > q(v, s, b) + 1e-6 ? i : b, o[0])); }
    return {path, home: path.at(-1) === 4};
  },
  press(st, id) { st.c[+id] = 1 - st.c[+id]; },
  btn: [['pot', st => st.pot ? 'Kiểu thưởng: chênh độ cao' : 'Kiểu thưởng: mỗi lần ghé', st => { st.pot = !st.pot; }], ['zero', 'Nhặt hết kẹo', st => { st.c = K.seq(15, () => 0); }]],
  view: {at: [0, -.2, .12], span: 4.75, yaw: -16, pitch: 46, floor: -.02},
  alive: true,
  world(st, w) {
    const d = this.plan(st), S = 1.02, X = s => (s % 5 - 2) * S, Y = s => (1 - Math.floor(s / 5)) * S, H = s => s === 4 ? .3 : st.pot && st.c[s] ? .62 : .14, col = d.home ? 'b' : 'r'; // kiểu chênh độ cao: ô có kẹo nhô lên thật
    K.seq(15, s => {
      const x = X(s), y = Y(s), z = H(s), c = st.c[s];
      if (s === 7) { w.box([x, y, .4], [S * .9, S * .9, .8], 'd', {o: .35, tip: 'Tường, robot không đi qua được'}); return; }
      if (s === 4) { w.box([x, y, z / 2], [S * .92, S * .92, z], 'g', {tip: 'Đích, tới nơi được 5 điểm rồi dừng'}); w.text([x, y, z], 'đích 5', {w: 700, dy: -14}); return; }
      const tip = c ? st.pot ? 'Bước lên được $0{,}9\\times0{,}5$, bước xuống trả lại $0{,}5$' : 'Mỗi lần bước vào được $0{,}5$ điểm' : 'Ô trống, chưa có kẹo';
      w.box([x, y, z / 2], [S * .92, S * .92, z], c && st.pot ? 'p' : 's3', {tip, ...(s === 10 ? {} : {tap: String(s), label: `Ô hàng ${Math.floor(s / 5) + 1} cột ${s % 5 + 1}${c ? ', có kẹo' : ''}. Bấm để ${c ? 'nhặt' : 'đặt'} kẹo`})});
      if (c) { const q = [x + .3, y + .3, z + .12]; w.ball(q, .12, 'o', {tip}); w.cone(w.add(q, [.2, 0, 0]), w.add(q, [.08, 0, 0]), .08, 'o'); w.cone(w.add(q, [-.2, 0, 0]), w.add(q, [-.08, 0, 0]), .08, 'o'); }
    });
    // Đi bên phải đường để lượt đi và lượt về không đè lên nhau.
    const leg = (p, s) => { const u = w.unit([X(s) - X(p), Y(s) - Y(p), 0]), o = [u[1] * .13, -u[0] * .13, 0], up = Math.max(H(p), H(s)) + .1, a = w.add([X(p), Y(p), H(p) + .1], o), b = w.add([X(s), Y(s), H(s) + .1], o), m = S * .5; return [a, [a[0] + u[0] * m, a[1] + u[1] * m, up], b]; };
    const seen = new Set(); d.path.slice(1).forEach((s, i) => { const p = d.path[i], key = p + '-' + s; if (seen.has(key)) return; seen.add(key); const [a, m, b] = leg(p, s); w.line([a, m], col, {r: .03}); w.arrow(m, b, col, {r: .03, head: .22}); });
    const from = d.home ? 0 : d.path.findIndex((s, i) => d.path.indexOf(s, i + 1) > 0), to = d.home ? d.path.length - 1 : d.path.indexOf(d.path[from], from + 1), n = to - from, m = w.now * 1.8 % (d.home ? n + 1 : n), j = Math.min(n - 1, Math.floor(m)), [a, c, b] = leg(d.path[from + j], d.path[from + j + 1]), f = Math.min(1, m - j) * 2;
    const at = f < 1 ? w.lerp(a, c, f) : w.lerp(c, b, f - 1); w.ball(w.add(at, [0, 0, .1]), .17, col, {tip: d.home ? 'Robot đang về đích' : 'Robot đi vòng này mãi'});
    w.text([X(10) - .3, Y(10) - S * .3, .14], 'xuất phát', {c: 'd', z: 12, a: 'start'});
    w.hud(200, 272, d.home ? `robot tới đích sau ${d.path.length - 1} bước` : 'robot đi vòng ăn kẹo, không tới đích', {w: 700, z: 15, c: d.home ? 'g' : 'r'}); w.hud(200, 292, st.pot ? 'thưởng thêm = 0,9 × độ cao ô mới − độ cao ô cũ' : 'thưởng thêm = 0,5 mỗi lần bước vào ô có kẹo', {c: 'd', z: 12});
  },
  say(st) { const n = K.sum(st.c), d = this.plan(st); return !n ? 'Chưa có kẹo nào. Robot đi thẳng tới đích.' : st.pot ? 'Bước vào ô có kẹo thì được thưởng, bước ra thì bị trừ lại. Đi vòng quanh không còn lời.' : d.home ? `Có ${n} viên kẹo mà robot vẫn về đích. Với nó, 5 điểm ở đích vẫn đáng hơn quay lại ăn kẹo.` : 'Với $\\gamma=0{,}9$, ăn kẹo mãi đáng giá hơn đi tới đích. Robot tối ưu đúng thứ bạn thưởng.'; },
  goals: [
    {ask: 'Đặt kẹo sao cho robot đi vòng mãi, không tới đích.', ok: st => !PLAY.candytrail.plan(st).home, say: 'Robot không hỏng. Nó làm đúng điều bạn trả tiền cho nó làm.'},
    {ask: 'Giữ nguyên ít nhất 2 viên kẹo, đổi kiểu thưởng để robot về đích.', ok: st => st.pot && K.sum(st.c) >= 2 && PLAY.candytrail.plan(st).home, say: 'Dạng $\\gamma\\Phi(s\')-\\Phi(s)$ cho rồi đòi lại, nên không đi vòng nào có lời. Đặt kẹo ở đâu robot cũng vẫn chọn một đường ngắn nhất.'},
    {ask: 'Quay lại kiểu mỗi lần ghé. Đặt ít nhất 2 viên kẹo mà robot vẫn về đích.', ok: st => !st.pot && K.sum(st.c) >= 2 && PLAY.candytrail.plan(st).home, say: 'Làm được, nhưng bạn phải dò từng chỗ và từng con số. Không có gì bảo đảm trước như dạng chênh độ cao.'}
  ],
  demo: [e => { e.press(11); e.press(12); }, e => e.btn('pot'), e => { e.btn('zero'); e.btn('pot'); e.press(9); e.press(14); }]
};

}

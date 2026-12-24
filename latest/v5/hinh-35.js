{ const K = ANIM_V5.kit;
/* On-policy distillation: bút đỏ của teacher, KL của cả câu, học cách quay lại, hỏi tiết kiệm, bước KL. */
PLAY.redpen = {
  t: 'Bạn là teacher, cầm bút đỏ',
  hook: 'Student vừa viết một phép tính, và sai ở token cuối. Cột cam là xác suất student đã cho token ấy. Kéo cột xanh để nói bạn, với tư cách teacher, cho nó bao nhiêu. Mũi tên là $\\log$ của tỉ số.',
  tok: ['3', '×', '4', '=', '7'], p: [.9, .95, .8, .97, .6],
  make: () => ({q: [.9, .95, .8, .97, .6], g: false}),
  step: 6,
  drag: Object.fromEntries([0, 1, 2, 3, 4].map(i => ['q' + i, (st, x, y) => { const v = K.clamp((230 - y) / 100, .02, .99); st.q[i] = Math.abs(v - PLAY.redpen.p[i]) < .025 ? PLAY.redpen.p[i] : v; }])),
  btn: [['g', st => st.g ? 'Trở lại bút đỏ của teacher' : 'Xem GRPO chấm câu này', st => { st.g = !st.g; }]],
  c(st, i) { return Math.log(st.q[i] / this.p[i]); },
  draw(st, h) {
    const X = i => 44 + i * 78, len = c => Math.abs(c) < .02 ? 0 : K.clamp(Math.sign(c) * 12 + c * 14, -48, 40);
    return K.L(14, 74, 386, 74, 'l', {w: 1.5, da: '4 4'}) + K.L(14, 230, 386, 230, 'd', {w: 1.5}) + this.tok.map((t, i) => { const c = st.g ? -1 : this.c(st, i), v = len(c), col = c > .02 ? 'g' : c < -.02 ? 'r' : 'd';
      return (Math.abs(v) > 1.2 ? K.L(X(i), 74, X(i), 74 - v, col, {w: 5, ar: 1}) : K.C(X(i), 74, 4, 'd')) + K.T(X(i), c < 0 ? 64 : 92, (c > 0 ? '+' : '') + K.N(c), {z: 13, c: col, w: 700})
        + K.R(X(i) - 26, 230 - 100 * this.p[i], 24, 100 * this.p[i], 'o', {r: 4}) + K.R(X(i) + 2, 230 - 100 * st.q[i], 24, 100 * st.q[i], 'g', {r: 4, o: st.g ? .2 : .8}) + K.T(X(i), 258, t, {z: 22, w: 700, c: i === 4 ? 'r' : 't'})
        + (st.g ? '' : h('q' + i, X(i) + 14, 230 - 100 * st.q[i], {c: 'g', r: 8, label: `Teacher cho token ${t}`, val: K.pc(st.q[i])})); }).join('')
      + K.T(14, 18, st.g ? 'GRPO: một điểm cho cả câu' : 'khen ở trên, chê ở dưới', {a: 'start', z: 13, c: 'd'}) + K.T(386, 18, 'cam: student · xanh: bạn', {a: 'end', z: 13, c: 'd'});
  },
  say(st) { if (st.g) return 'Câu sai nên cả năm token cùng bị trách như nhau, kể cả bốn token viết đúng. Đấy là cái giá của việc chỉ nhìn đáp số.'; const k = K.seq(5).reduce((a, b) => Math.abs(this.c(st, b)) > Math.abs(this.c(st, a)) ? b : a), c = this.c(st, k); return Math.abs(c) < .02 ? 'Bạn đồng ý hoàn toàn với student, nên chẳng có tín hiệu nào.' : `Mạnh nhất ở token “${this.tok[k]}”: $\\log\\frac{${K.NM(st.q[k])}}{${K.NM(this.p[k])}}=${K.NM(c)}$. ${c < 0 ? 'Xác suất của nó sẽ bị đẩy xuống.' : 'Xác suất của nó sẽ được đẩy lên.'}`; },
  goals: [
    {ask: 'Khen một token: cho nó xác suất cao hơn student.', ok: st => !st.g && [0, 1, 2, 3, 4].some(i => PLAY.redpen.c(st, i) > .03), say: 'Student đã tự tin 80% hay 95% rồi thì khen cũng chỉ thêm được chút ít. Lời khen bị chặn trên, lời chê thì không.'},
    {ask: 'Chỉ chê token “7”, thật mạnh, dưới $-1{,}5$. Bốn token kia gần như không đụng tới.', ok: st => !st.g && PLAY.redpen.c(st, 4) < -1.5 && [0, 1, 2, 3].every(i => Math.abs(PLAY.redpen.c(st, i)) < .15), say: 'Đúng chỗ sai và chỉ chỗ sai. Bấm nút để xem GRPO chấm cùng câu này ra sao.'},
    {ask: 'Giờ làm một teacher tồi: khen token “7” ít nhất $+0{,}3$.', ok: st => !st.g && PLAY.redpen.c(st, 4) > .3, say: 'Student sẽ viết 7 nhiều hơn, rất ngoan. Không chỗ nào trong công thức hỏi 3 × 4 bằng mấy.'}
  ],
  demo: [e => e.drag('q2', 0, 230 - 95), e => { e.drag('q2', 0, 150); e.drag('q4', 0, 230 - 5); }, e => e.drag('q4', 0, 230 - 95)]
};
PLAY.colsplit = {
  t: 'KL của cả tấm, cắt theo cột',
  hook: 'Hình vuông là xác suất của mọi câu hai token. Bề ngang của cột là token đầu, chiều cao vùng màu trong cột là token sau. Vạch trắng là teacher. Kéo ba vạch cam để đổi student.',
  q: [.5, .5, .8],
  make: () => ({a: .3, b: .5, g: .2}),
  drag: {
    a: (st, x) => { st.a = PLAY.colsplit.snap(K.clamp((x - 24) / 200, .06, .94), .5); },
    b: (st, x, y) => { st.b = PLAY.colsplit.snap(K.clamp((228 - y) / 200, .04, .96), .5); },
    g: (st, x, y) => { st.g = PLAY.colsplit.snap(K.clamp((228 - y) / 200, .04, .96), .8); }
  },
  snap: (v, t) => Math.abs(v - t) < .02 ? t : v,
  kl: (p, q) => p * Math.log(p / q) + (1 - p) * Math.log((1 - p) / (1 - q)),
  info(st) { const [q, qa, qb] = this.q, A = this.kl(st.b, qa), B = this.kl(st.g, qb), c = this.kl(st.a, q); return {c, A, B, i: st.a * A, j: (1 - st.a) * B, t: c + st.a * A + (1 - st.a) * B, best: -Math.log(q * Math.exp(-A) + (1 - q) * Math.exp(-B))}; },
  draw(st, h) {
    const X = v => 24 + 200 * v, Y = v => 228 - 200 * v, d = this.info(st), [q, qa, qb] = this.q, top = [[d.c, 'p', 'chia cột'], [d.i, 'b', 'trong cột A'], [d.j, 'g', 'trong cột B']]; let acc = 0;
    return K.R(24, 28, 200, 200, 's3', {r: 0}) + K.R(24, Y(st.b), 200 * st.a, 200 * st.b, 'b', {r: 0, o: .75}) + K.R(X(st.a), Y(st.g), 200 * (1 - st.a), 200 * st.g, 'g', {r: 0, o: .75}) + K.L(X(q), 28, X(q), 228, 't', {w: 2, da: '6 5'}) + K.L(24, Y(qa), X(q), Y(qa), 't', {w: 2, da: '6 5'}) + K.L(X(q), Y(qb), 224, Y(qb), 't', {w: 2, da: '6 5'}) + K.L(X(st.a), 28, X(st.a), 228, 'o', {w: 3}) + K.L(24, Y(st.b), X(st.a), Y(st.b), 'o', {w: 3}) + K.L(X(st.a), Y(st.g), 224, Y(st.g), 'o', {w: 3})
      + K.T(X(st.a / 2), 248, 'cột A', {z: 13, c: 'b'}) + K.T(X((1 + st.a) / 2), 248, 'cột B', {z: 13, c: 'g'}) + K.T(244, 46, 'KL cả tấm', {a: 'start', z: 13, c: 'd'}) + K.T(244, 74, K.N(d.t, 3), {a: 'start', z: 24, w: 700}) + K.R(244, 88, 140, 18, 's3', {r: 4})
      + top.map(([v, c, n], k) => { const w = Math.min(140 - acc, v * 140), x = 244 + acc; acc += w; return (w > .5 ? K.R(x, 88, w, 18, c, {r: 0}) : '') + K.R(244, 124 + k * 28, 12, 12, c, {r: 3}) + K.T(262, 135 + k * 28, n, {a: 'start', z: 13}) + K.T(386, 135 + k * 28, K.N(v, 3), {a: 'end', z: 13, w: 700}); }).join('')
      + K.T(244, 226, 'vạch trắng: teacher', {a: 'start', z: 12, c: 'd'}) + h('a', X(st.a), 28, {c: 'o', r: 9, label: 'Bề ngang cột A', val: K.N(st.a)}) + h('b', X(st.a / 2), Y(st.b), {c: 'o', r: 9, label: 'Chiều cao trong cột A', val: K.N(st.b)}) + h('g', X((1 + st.a) / 2), Y(st.g), {c: 'o', r: 9, label: 'Chiều cao trong cột B', val: K.N(st.g)});
  },
  say(st) { const d = this.info(st); return `$${K.NM(d.t, 3)}=${K.NM(d.c, 3)}+${K.NM(st.a)}\\times${K.NM(d.A, 3)}+${K.NM(1 - st.a)}\\times${K.NM(d.B, 3)}$. Sai lệch trong cột được nhân với bề ngang của chính cột đó.`; },
  goals: [
    {ask: 'Đưa phần “chia cột” về 0, mà KL cả tấm vẫn từ $0{,}3$ trở lên.', ok: st => { const d = PLAY.colsplit.info(st); return d.c < .001 && d.t >= .3; }, say: 'Nhìn tổng của từng cột thì giống hệt teacher. Bao nhiêu sai lệch trốn hết vào bên trong cột.'},
    {ask: 'Để cột B sai như cũ. Chỉ kéo vạch dọc, tìm KL thấp nhất.', ok: st => { const d = PLAY.colsplit.info(st); return d.B > .3 && d.t - d.best < .004; }, say: 'Student thu hẹp cột mà nó làm kém: né chỗ sai thay vì sửa chỗ sai. Cả câu rẻ hơn, dù token đầu giờ lệch khỏi teacher.'},
    {ask: 'Giờ sửa thật: đưa KL cả tấm xuống dưới $0{,}005$.', ok: st => PLAY.colsplit.info(st).t < .005, say: 'Khi bên trong hai cột đã khớp thì chẳng còn gì để né, và vạch dọc cũng tự muốn quay về teacher.'}
  ],
  demo: [e => e.drag('a', 124, 0), e => e.drag('a', 24 + 200 * .697, 0), e => { e.drag('g', 0, 228 - 160); e.drag('a', 124, 0); }]
};
PLAY.rescue = {
  t: 'Dạy ở đâu thì student quay lại được?',
  hook: 'Sáu student chạy từ trái sang phải, hay lỡ chân trượt khỏi làn giữa. Bấm vào ô để teacher có mặt ở đó: ai tới ô ấy sẽ được chỉ đường về giữa. Ở ô trống, đã lệch thì càng lệch thêm rồi rơi.',
  make: () => ({on: [], P: null, t: 0, run: false, k: 0}),
  press(st, id) { const i = +id; st.on = st.on.includes(i) ? st.on.filter(x => x !== i) : [...st.on, i]; st.P = null; st.t = 0; st.run = false; },
  btn: [
    ['mid', 'Chỉ dạy làn giữa', st => { st.on = K.seq(9, c => 18 + c); st.P = null; st.t = 0; st.run = false; }],
    ['go', st => st.run ? 'Đang chạy' : 'Cho sáu student chạy', st => {
      const r = K.rng(3301 + 613 * st.k++); r(); st.t = 0; st.run = true;
      st.P = K.seq(6, () => { const p = [0]; let s = 0; for (let c = 0; c < 9; c++) { const u = r(), v = r(), ok = st.on.includes((s + 2) * 9 + c); if (s === 0) s = u < (ok ? .2 : .4) ? (v < .5 ? -1 : 1) : 0; else s += ok ? -Math.sign(s) : Math.sign(s); p.push(s); if (Math.abs(s) > 2) break; } return p; });
    }, st => !st.run],
    ['clr', 'Bỏ hết ô', st => { st.on = []; st.P = null; st.t = 0; st.run = false; }, st => st.on.length > 0]
  ],
  tick(st, dt) { st.t = Math.min(9, st.t + dt * 3); if (st.t >= 9) st.run = false; },
  won(st) { return st.P && st.t >= 9 ? st.P.filter(p => Math.abs(p.at(-1)) <= 2).length : -1; },
  draw(st, h, zone) {
    const X = c => 20 + c * 40, Y = s => 118 + K.clamp(s, -2.55, 2.55) * 36, col = ['o', 'b', 'p', 'g', 'r', 't'], w = this.won(st);
    return K.R(16, 24, 368, 188, 's3', {r: 6}) + K.seq(45, i => { const c = i % 9, s = Math.floor(i / 9) - 2, on = st.on.includes(i); return K.R(X(c) + 2, Y(s) - 16, 36, 32, on ? 'g' : 's2', {r: 6, o: on ? .45 : 1, s: on ? 'g' : s ? 'l' : 'd', sw: 1.5}); }).join('')
      + (st.P || K.seq(6, () => [0])).map((p, j) => { const n = Math.min(st.t, p.length - 1), k = Math.floor(n), f = n - k, y = Y(p[k] + ((p[k + 1] ?? p[k]) - p[k]) * f) + (j - 2.5) * 4, off = Math.abs(p[k]) > 2, tr = p.slice(0, k + 1).map((s, c) => [X(c) + 8, Y(s) + (j - 2.5) * 4]); tr.push([X(n) + 8, y]); return K.P(tr, col[j], {w: 2, o: .8}) + K.C(X(n) + 8, y, 6, off ? 's2' : col[j], {s: col[j], sw: 2}); }).join('')
      + K.seq(45, i => zone(i, X(i % 9) + 2, 118 + (Math.floor(i / 9) - 2) * 36 - 16, 36, 32, `Làn ${Math.floor(i / 9) - 2}, bước ${i % 9 + 1}`, {on: st.on.includes(i)})).join('')
      + K.T(20, 244, `${st.on.length} ô có teacher`, {a: 'start', w: 700}) + K.T(380, 244, w < 0 ? 'chưa có kết quả' : `${w}/6 về đích`, {a: 'end', w: 700, c: w < 0 ? 'd' : w === 6 ? 'g' : 'r'}) + K.T(200, 266, 'rơi khỏi đường nếu lệch quá hai làn', {z: 12, c: 'd'});
  },
  say(st) { const w = this.won(st), n = st.on.length; return w >= 0 ? w === 6 ? `Cả sáu về đích với $${n}$ ô được dạy. Vẫn có người trượt, nhưng trượt chỗ nào cũng có người chỉ.` : `$${6 - w}$ student rơi. Nhìn vệt của họ: họ rời đi từ ô nào mà ô ấy không có ai dạy?` : n ? 'Mỗi ô có teacher là một lần gọi teacher. Cho chạy để xem chỗ đặt có trúng không.' : 'Chưa có teacher ở đâu cả. Trượt một lần là đi luôn.'; },
  goals: [
    {ask: 'Bấm “Chỉ dạy làn giữa” như bài mẫu của teacher, rồi cho chạy.', ok: st => PLAY.rescue.won(st) >= 0 && st.on.length === 9 && st.on.every(i => i >= 18 && i < 27), say: 'Teacher giỏi không bao giờ ra khỏi làn giữa, nên bài mẫu không có cảnh lệch. Student trượt ra là không biết phải làm gì.'},
    {ask: 'Dùng nhiều nhất 27 ô, đưa cả sáu student về đích.', ok: st => PLAY.rescue.won(st) === 6 && st.on.length <= 27, say: 'Teacher phải đứng ở những chỗ student hay lạc tới, chứ chẳng cần phủ kín mặt đường.'},
    {ask: 'Tiết kiệm hơn nữa: cả sáu về đích với nhiều nhất 16 ô.', ok: st => PLAY.rescue.won(st) === 6 && st.on.length <= 16, say: 'Hai làn sát giữa là nơi lỗi đầu tiên rơi vào. Dạy đúng chỗ ấy thì không cần dạy những gì student đã làm được.'}
  ],
  demo: [e => { e.btn('mid'); e.btn('go'); e.tick(4); }, e => { K.seq(9).forEach(c => { e.press(9 + c); e.press(27 + c); }); e.btn('go'); e.tick(4); }, e => { e.btn('clr'); K.seq(7).forEach(c => { e.press(10 + c); e.press(28 + c); }); e.btn('go'); e.tick(4); }]
};
PLAY.askfour = {
  t: 'Bốn câu hỏi cho mười hai token',
  hook: 'Bạn muốn biết tổng đóng góp của 12 token, nhưng chỉ đủ tiền hỏi teacher khoảng bốn. Cột xanh là dự đoán rẻ tiền có sẵn, cột cam là đóng góp thật, chỉ hiện khi đã hỏi. Bấm để chọn bốn token.',
  c: [.1, .2, .1, 1.6, .2, .3, .1, 1.1, .2, .1, .6, .2], g: [.2, .2, .1, 1.3, .3, .3, .1, 1.2, .3, .1, .7, .2],
  make: () => ({s: [], seen: [], e: [[], [], []], k: 0}),
  press(st, id) { const i = +id; st.s = st.s.includes(i) ? st.s.filter(x => x !== i) : st.s.length < 4 ? [...st.s, i] : st.s; },
  a(m, i) { return m === 1 ? 1 / 3 : Math.min(1, 4 * this.g[i] / 5); },
  rnd(st, m) { const r = K.rng(5077 + 389 * st.k++); r(); for (let j = 0; j < 5; j++) { const z = this.c.map((_, i) => r() < this.a(m, i)); st.seen = K.seq(12).filter(i => z[i]); st.e[m].push(K.sum(this.c.map((c, i) => z[i] ? c / this.a(m, i) : 0))); } },
  btn: [
    ['me', 'Hỏi 4 token đã chọn', st => { st.seen = [...st.s]; st.e[0].push(3 * K.sum(st.s.map(i => PLAY.askfour.c[i]))); }, st => st.s.length === 4 && st.e[0].length < 12],
    ['uni', 'Xu đều × 5', st => PLAY.askfour.rnd(st, 1), st => st.e[1].length < 40],
    ['imp', 'Xu theo dự đoán × 5', st => PLAY.askfour.rnd(st, 2), st => st.e[2].length < 40]
  ],
  draw(st, h, zone) {
    const X = i => 12 + i * 32, V = v => 110 + v * 18, names = ['tự chọn × 3', 'xu đều', 'xu theo đoán'], col = ['r', 'p', 'g'];
    return K.L(8, 88, 392, 88, 'd', {w: 1.5}) + this.g.map((g, i) => (st.s.includes(i) ? K.R(X(i) - 1, 14, 28, 80, 's3', {r: 6, s: 'o', sw: 2}) : '') + K.R(X(i) + 2, 88 - 42 * g, 10, 42 * g, 'b', {r: 2}) + (st.seen.includes(i) ? K.R(X(i) + 14, 88 - 42 * this.c[i], 10, 42 * this.c[i], 'o', {r: 2}) : K.T(X(i) + 19, 84, '?', {z: 12, c: 'd'})) + zone(i, X(i) - 1, 14, 28, 80, `Token ${i + 1}, dự đoán ${K.N(g)}`, {on: st.s.includes(i)})).join('')
      + K.L(V(4.8), 108, V(4.8), 236, 't', {w: 2, da: '5 4'}) + K.T(V(4.8), 254, 'tổng thật 4,8', {z: 12}) + names.map((n, m) => K.L(110, 130 + m * 40, 386, 130 + m * 40, 'l', {w: 2}) + K.T(14, 134 + m * 40, n, {a: 'start', z: 13, c: col[m], w: 700}) + st.e[m].map((v, j) => K.C(V(Math.min(15, v)), 130 + m * 40 + (j % 5 - 2) * 4, 4.5, col[m], {o: .7})).join('')).join('') + K.T(110, 254, '0', {z: 12, c: 'd'}) + K.T(V(15), 254, '15', {z: 12, c: 'd'}) + K.T(14, 274, `đang chọn ${st.s.length}/4`, {a: 'start', z: 12, c: 'd'});
  },
  say(st) { const m = st.e.map(a => a.length ? K.sum(a) / a.length : null); return st.e[1].length || st.e[2].length ? `Trung bình các lần đoán: ${m[1] !== null ? `xu đều $${K.NM(m[1], 1)}$` : ''}${m[1] !== null && m[2] !== null ? ', ' : ''}${m[2] !== null ? `xu theo đoán $${K.NM(m[2], 1)}$` : ''}. Cả hai đều chia cho xác suất được hỏi.` : m[0] !== null ? `Bạn đoán tổng là $${K.NM(st.e[0].at(-1), 1)}$, vì hỏi 4 trong 12 nên nhân 3.` : 'Chọn bốn token rồi bấm hỏi. Bạn sẽ chọn những token nào?'; },
  goals: [
    {ask: 'Chọn bốn token bạn thấy đáng hỏi nhất, rồi hỏi teacher.', ok: st => st.e[0].length >= 1, say: 'Con số ở hàng đỏ là tổng của bốn token nhân ba, như thể bốn token ấy đại diện cho cả câu.'},
    {ask: 'Làm cho cách tự chọn báo gấp đôi tổng thật trở lên.', ok: st => st.e[0].some(v => v >= 9.6), say: 'Chọn toàn token lớn rồi coi chúng là tiêu biểu thì phóng đại. Chọn khéo mà quên ghi xác suất chọn thì không sửa lại được.'},
    {ask: 'Tung xu mỗi kiểu ít nhất 15 lần, rồi so độ rộng của hai đám chấm.', ok: st => st.e[1].length >= 15 && st.e[2].length >= 15, say: 'Tung đủ nhiều thì cả hai đám đều cân quanh 4,8. Tung theo dự đoán gọn hơn hẳn, vì token lớn gần như luôn được hỏi.'}
  ],
  demo: [e => { [0, 1, 2, 4].forEach(i => e.press(i)); e.btn('me'); }, e => { [0, 1, 2, 4].forEach(i => e.press(i)); [3, 7, 10, 5].forEach(i => e.press(i)); e.btn('me'); }, e => { K.seq(3).forEach(() => { e.btn('uni'); e.btn('imp'); }); }]
};
PLAY.klhop = {
  t: 'Mốc đứng yên, mốc biết đi',
  hook: 'Policy là một điểm trong tam giác ba token A, B, C. Mỗi vòng, bạn chỉ được rời mốc trong vùng tím, nơi KL tới mốc không quá $0{,}1$. Kéo chấm cam tới mép vùng về phía C, rồi bấm nhận bước.',
  s0: [.75, .2, .05], d: .1,
  make: () => ({m: [.75, .2, .05], c: [.75, .2, .05], tr: [[.75, .2, .05]], mv: true, n: 0}),
  xy(p) { const V = [[34, 226], [150, 24], [266, 226]]; return [0, 1].map(d => K.sum(p.map((v, i) => v * V[i][d]))); },
  inv(x, y) { const b = (226 - y) / 202, c = (x - 34 - 116 * b) / 232; let p = [1 - b - c, b, c].map(v => Math.max(.004, v)); const s = K.sum(p); return p.map(v => v / s); },
  kl: (p, q) => K.sum(p.map((v, i) => v > 0 ? v * Math.log(v / q[i]) : 0)),
  cut(m, t) { if (this.kl(t, m) <= this.d) return t; let a = 0, b = 1; for (let i = 0; i < 26; i++) { const k = (a + b) / 2; if (this.kl(m.map((v, j) => v + (t[j] - v) * k), m) > this.d) b = k; else a = k; } return m.map((v, j) => v + (t[j] - v) * a); },
  drag: { c: (st, x, y) => { st.c = PLAY.klhop.cut(st.m, PLAY.klhop.inv(x, y)); } },
  btn: [
    ['go', 'Nhận bước', st => { st.tr.push([...st.c]); st.n++; if (st.mv) st.m = [...st.c]; }, st => st.n < 12 && PLAY.klhop.kl(st.c, st.tr.at(-1)) > 1e-6],
    ['mv', st => st.mv ? 'Đổi sang mốc đứng yên' : 'Đổi sang mốc biết đi', st => { const mv = !st.mv; Object.assign(st, PLAY.klhop.make(), {mv}); }]
  ],
  draw(st, h) {
    const V = [this.xy([1, 0, 0]), this.xy([0, 1, 0]), this.xy([0, 0, 1])], m = this.xy(st.m), ball = K.seq(48, i => { const a = i / 48 * 6.2832; let r = 300, t; do { r *= .94; t = [m[0] + r * Math.cos(a), m[1] + r * Math.sin(a)]; } while (r > 2 && ((226 - t[1]) / 202 < 0 || (t[0] - 34 - 116 * (226 - t[1]) / 202) / 232 < 0 || 1 - (226 - t[1]) / 202 - (t[0] - 34 - 116 * (226 - t[1]) / 202) / 232 < 0)); return this.xy(this.cut(st.m, this.inv(t[0], t[1]))); }), c = this.xy(st.c), used = this.kl(st.c, st.m);
    return K.P(V, 'd', {w: 2, z: 1, f: 's3'}) + K.P(ball, 'p', {w: 2, z: 1, f: 'p', o: .4}) + K.P(st.tr.map(p => this.xy(p)), 'o', {w: 3}) + st.tr.map(p => { const [x, y] = this.xy(p); return K.C(x, y, 4, 'o'); }).join('') + K.R(m[0] - 6, m[1] - 6, 12, 12, 'n', {r: 2, s: 't', sw: 2.5})
      + K.T(26, 246, 'A', {w: 700}) + K.T(150, 16, 'B', {w: 700}) + K.T(274, 246, 'C', {w: 700}) + K.T(270, 44, st.mv ? 'mốc biết đi' : 'mốc đứng yên', {a: 'start', w: 700, z: 14, c: 'p'}) + K.T(296, 84, 'KL đã dùng', {a: 'start', z: 13, c: 'd'}) + K.R(296, 92, 88, 12, 's3', {r: 4}) + K.R(296, 92, 88 * K.clamp(used / this.d, 0, 1), 12, 'p', {r: 4}) + K.T(296, 138, 'xác suất C', {a: 'start', z: 13, c: 'd'}) + K.T(296, 164, K.pc(st.tr.at(-1)[2]), {a: 'start', z: 20, w: 700, c: 'o'}) + K.T(150, 270, `đã nhận ${st.n} bước, ô vuông trắng là mốc`, {z: 13, c: 'd'}) + h('c', c[0], c[1], {c: 'o', r: 9, label: 'Policy ứng viên', val: st.c.map(v => K.pc(v)).join(', ')});
  },
  say(st) { return st.mv ? `KL từ policy hiện tại tới chỗ xuất phát: $${K.NM(this.kl(st.tr.at(-1), this.s0))}$ nat, sau $${st.n}$ bước mà mỗi bước không quá $0{,}1$.` : `Mốc luôn là điểm xuất phát, nên tổng quãng đường cũng chỉ có $0{,}1$ nat. Đang dùng $${K.NM(this.kl(st.tr.at(-1), this.s0))}$.`; },
  goals: [
    {ask: 'Kéo ứng viên về phía C hết mức cho phép rồi nhận bước.', ok: st => st.n >= 1 && st.tr.at(-1)[2] > .13, say: 'Mốc nhảy tới chỗ mới, vùng cho phép cũng theo nó. Để ý vùng tím không tròn: gần cạnh tam giác, nó dẹt lại.'},
    {ask: 'Với mốc biết đi, đưa C lên trên 60% trong nhiều nhất 5 bước.', ok: st => st.mv && st.tr.at(-1)[2] > .6 && st.n <= 5, say: 'Bước nào cũng ngoan ngoãn, vậy mà cả chặng đã đi rất xa. Giới hạn mỗi bước chỉ là giới hạn tốc độ.'},
    {ask: 'Đổi sang mốc đứng yên. Nhận ít nhất hai bước và đi xa về phía C hết mức.', ok: st => !st.mv && st.n >= 2 && st.tr.at(-1)[2] > .17, say: 'Bấm thêm bao nhiêu lần cũng dừng ở mép vùng đầu tiên. Đây là thứ giữ mô hình ở gần SFT.'}
  ],
  demo: [e => { e.drag('c', 266, 226); e.btn('go'); }, e => { K.seq(4).forEach(() => { if (e.st.tr.at(-1)[2] < .6) { e.drag('c', 266, 226); e.btn('go'); } }); }, e => { e.btn('mv'); e.drag('c', 150, 226); e.btn('go'); e.drag('c', 266, 226); e.btn('go'); }]
};

}

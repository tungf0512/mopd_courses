{ const K = ANIM_V5.kit;
/* Embedding câu, khớp dữ liệu, SFT và adapter. */
PLAY.infonce = {
  t: 'Kéo gần câu đúng, đẩy xa câu sai',
  hook: 'Mỗi câu là một chấm trên quả cầu, câu hỏi là mũi tên chỉ lên đỉnh. A là câu ghép cặp với nó. B, C, D, E bị coi là sai, nhưng E thật ra cũng trả lời đúng. Kéo các chấm, đổi nhiệt độ $\\tau$ và xem loss.',
  n: ['A', 'B', 'C', 'D', 'E'], col: ['g', 'o', 'o', 'o', 'p'],
  // a: góc lệch so với câu hỏi (0 là trùng hướng, 180 là ngược hẳn). f: hướng quay quanh trục câu hỏi.
  make: () => ({a: [70, 35, 130, 120, 160], f: [-40, -125, -150, -35, -85], tau: .5}),
  info(st) { const tau = st.tau, s = st.a.map(d => Math.cos(d * Math.PI / 180)), p = K.soft(s.map(x => x / tau)), neg = 1 - p[0]; return {tau, s, p, loss: -Math.log(Math.max(1e-12, p[0])), share: p.slice(1).map(v => v / Math.max(1e-12, neg))}; },
  at(a, f, r = 1.4) { const t = a * Math.PI / 180, g = f * Math.PI / 180; return [r * Math.sin(t) * Math.cos(g), r * Math.sin(t) * Math.sin(g), r * Math.cos(t)]; },
  view: {at: [1.05, 0, .1], span: 4.55, yaw: 0, pitch: 18, floor: -1.5},
  dial: {tau: {label: 'Nhiệt độ $\\tau$', min: .1, max: 1, step: .1}},
  drag: K.seq(5).reduce((o, i) => (o['d' + i] = (st, p) => { const n = Math.hypot(...p) || 1, put = (l, v) => l.map((q, j) => j === i ? v : q); st.a = put(st.a, Math.round(Math.acos(K.clamp(p[2] / n, -1, 1)) * 180 / Math.PI)); if (Math.hypot(p[0], p[1]) > .02) st.f = put(st.f, Math.round(Math.atan2(p[1], p[0]) * 180 / Math.PI)); }, o), {}),
  world(st, w) {
    const d = this.info(st), at = this.at, R = 1.4, put = []; // put: chỗ đã có chữ, để hai chấm sát nhau không đè tên lên nhau
    w.skin((u, v) => at(v * 180, u * 360), {n: [40, 28], c: 's3', c2: 'r', o: .4, wire: 4, shade: (u, v) => Math.exp((Math.cos(v * Math.PI) - 1) / d.tau)});
    w.arrow([0, 0, 0], [0, 0, R + .4], 't', {r: .045, tip: 'Câu hỏi'}); w.text([0, 0, R + .4], 'câu hỏi', {a: 'start', dx: 10, c: 'd'});
    st.a.forEach((a, i) => {
      const P = at(a, st.f[i]), f = i ? d.p[i] : 1 - d.p[0], c = this.col[i], out = at(a, st.f[i], 1), n = at(a + 90, st.f[i], i ? 1 : -1), l = .14 + .75 * f;
      w.rod([0, 0, 0], P, .011, c, {o: .6});
      if (f > .03 && (i ? a < 176 : a > 4)) { const b = w.add(w.add(P, out, .1), n, .12); w.arrow(b, w.add(b, n, l), i ? 'r' : 'g', {r: .034}); }
      w.grip('d' + i, P, {r: .13, c, move: 'wall', label: 'Câu ' + this.n[i], val: `lệch ${a} độ`, tip: i ? `Câu ${this.n[i]} lệch $${a}$ độ, chịu $${K.NM(100 * d.share[i - 1], 0)}\\%$ lực đẩy` : `Câu A lệch $${a}$ độ`}); const sx = 69 * P[0], sy = -69 * (P[2] * .95 + P[1] * .31), [dx, dy] = [[15, -8], [-15, -8], [15, 12], [-15, 12], [0, -20], [0, 22], [28, 2], [-28, 2]].find(q => put.every(o => Math.hypot(o[0] - sx - q[0], o[1] - sy - q[1]) > 17)) || [0, -34]; put.push([sx + dx, sy + dy]); w.text(P, this.n[i], {w: 700, c, dx, dy});
      const x = 1.98 + i * .43, h = Math.max(.02, d.p[i] * 2.2); w.box([x, 0, -1.23 + h / 2], [.3, .3, h], c, {tip: `Xác suất câu ${this.n[i]} được chọn: $${K.NM(100 * d.p[i], 1)}\\%$`}); w.text([x, 0, -1.23 + h], K.pc(Math.round(d.p[i] * 100) / 100), {z: 12, dy: -8}); w.text([x, -.15, -1.25], this.n[i], {w: 700, c, dy: 12});
    });
    w.hud(14, 290, 'loss ' + K.N(d.loss, 2), {a: 'start', w: 700, z: 20, c: d.loss < .1 ? 'g' : 't'}); w.hud(386, 290, 'cột: xác suất được chọn', {a: 'end', z: 12, c: 'd'});
  },
  say(st) { const d = this.info(st), j = d.share.indexOf(Math.max(...d.share)) + 1; return `Trong các câu bị coi là sai, câu ${this.n[j]} chịu $${K.NM(100 * d.share[j - 1], 0)}\\%$ lực đẩy.${j === 4 ? ' Loss không biết E cũng đúng, nên vẫn đẩy nó đi.' : ' Câu càng gần câu hỏi càng bị đẩy mạnh.'}`; },
  goals: [
    {ask: 'Đưa loss xuống dưới $0{,}1$.', ok: st => PLAY.infonce.info(st).loss < .1, say: 'A sát câu hỏi, các câu kia dạt ra xa. Để ý E cũng bị xua đi, dù nó trả lời đúng.'},
    {ask: 'Làm điều hợp lẽ: đặt cả A và E lệch câu hỏi dưới 8 độ.', ok: st => Math.abs(st.a[0]) < 8 && Math.abs(st.a[4]) < 8, say: 'Bộ tìm kiếm giờ tốt hơn, mà loss mắc kẹt quanh $\\ln 2\\approx0{,}69$. Hai câu đúng bị bắt tranh nhau một chỗ.'},
    {ask: 'Kéo E ra xa. Đặt ít nhất hai câu sai cách câu hỏi không quá 60 độ, rồi làm cho một câu sai gánh trên $90\\%$ lực đẩy.', ok: st => Math.abs(st.a[4]) > 60 && st.a.slice(1).filter(a => Math.abs(a) <= 60).length >= 2 && Math.max(...PLAY.infonce.info(st).share) > .9, say: 'Chỉ nhiệt độ thấp mới dồn lực được như vậy. Nó tập trung vào câu sai giống câu hỏi nhất, cũng là câu dễ bị gán nhầm nhất.'}
  ],
  demo: [e => { e.st.a = [0, 170, 170, 160, 160]; }, e => { e.st.a = [4, 170, 170, 160, 4]; }, e => { e.st.a = [4, 20, 58, 160, 160]; e.dial('tau', .1); }]
};
PLAY.fitcurve = {
  t: 'Vẽ đường cong, rồi nộp bài',
  hook: 'Tám chấm xám là dữ liệu huấn luyện, có lẫn nhiễu. Kéo các chấm cam để uốn đường cong. Sai số huấn luyện luôn hiện. Sai số kiểm định chỉ hiện khi bạn nộp bài.',
  f: x => 1.1 * Math.sin(1.5 * Math.PI * x + .3),
  X: K.seq(8, i => i / 7), noise: [.38, -.42, .3, -.36, .44, -.3, -.4, .42],
  make: () => ({k: K.seq(8, () => 0), sub: [], open: false}),
  tween: ['k'], step: 6,
  at: (k, x) => { const p = K.clamp(x * 7, 0, 6.9999), i = Math.floor(p); return K.mix(k[i], k[i + 1], p - i); },
  test() { const r = K.rng(77); return K.seq(24, i => { const x = (i + .5) / 24; return [x, this.f(x) + .25 * K.clamp(K.gauss(r), -2, 2)]; }); },
  err(k) { const m = a => Math.sqrt(K.sum(a) / a.length); return [m(this.X.map((x, i) => (k[i] - this.f(x) - this.noise[i]) ** 2)), m(this.test().map(([x, y]) => (this.at(k, x) - y) ** 2))]; },
  drag: K.seq(8).reduce((o, i) => (o['k' + i] = (st, x, y) => { const v = K.clamp((106 - y) / 48, -1.75, 1.75); st.k = st.k.map((q, j) => j === i ? v : q); }, o), {}),
  btn: [['go', 'Nộp bài', st => { st.sub = [...st.sub.slice(-5), PLAY.fitcurve.err(st.k)]; }], ['open', st => st.open ? 'Giấu dữ liệu kiểm định' : 'Mở dữ liệu kiểm định', st => { st.open = !st.open; }, st => st.sub.length > 1]],
  draw(st, h) {
    const X = x => 28 + x * 344, Y = v => 106 - v * 48, [tr] = this.err(st.k), best = Math.min(...st.sub.map(s => s[1]));
    return K.L(20, 196, 384, 196, 'l') + (st.open ? this.test().map(([x, y]) => K.C(X(x), Y(y), 3.5, 'b')).join('') : '') + this.X.map((x, i) => K.C(X(x), Y(this.f(x) + this.noise[i]), 6, 'd')).join('') + K.P(this.X.map((x, i) => [X(x), Y(st.k[i])]), 'o', {w: 3})
      + K.T(20, 216, `huấn luyện: ${K.N(tr, 2)}`, {a: 'start', w: 700}) + K.T(384, 216, st.sub.length ? `kiểm định: ${K.N(st.sub.at(-1)[1], 2)}` : 'kiểm định: chưa nộp', {a: 'end', w: 700, c: st.sub.length ? 'b' : 'd'})
      + st.sub.map(([a, b], i) => K.T(46 + i * 62, 242, `lần ${i + 1}`, {z: 12, c: 'd'}) + K.T(46 + i * 62, 262, K.N(b, 2), {w: 700, c: b === best ? 'g' : 't'})).join('') + (st.sub.length ? '' : K.T(200, 252, 'mỗi lần nộp ghi lại một điểm kiểm định', {z: 13, c: 'd'}))
      + this.X.map((x, i) => h('k' + i, X(x), Y(st.k[i]), {c: 'o', r: 7, label: 'Nút uốn ' + (i + 1), val: K.N(st.k[i])})).join('');
  },
  say(st) {
    if (!st.sub.length) return 'Đường này đi giữa hai nút theo đoạn thẳng. Bạn có 8 nút cho 8 điểm, nên khớp hết cũng được.';
    if (st.sub.length >= 5) return 'Bạn đã nộp nhiều lần và chỉnh theo điểm kiểm định. Điểm ấy đang dần mất tính khách quan, nên cuối cùng cần một tập test chưa ai đụng tới.';
    const [a, b] = st.sub.at(-1); return `Lần nộp cuối: huấn luyện $${K.NM(a)}$, kiểm định $${K.NM(b)}$. ${b > a + .15 ? 'Khoảng cách lớn thế này là dấu hiệu bám nhiễu.' : 'Hai con số đi gần nhau.'}`;
  },
  goals: [
    {ask: 'Ép sai số huấn luyện xuống dưới $0{,}1$ rồi nộp bài.', ok: st => st.sub.some(s => s[0] < .1), say: 'Huấn luyện gần như hoàn hảo, còn điểm kiểm định thì sao? Đường của bạn đã đi qua cả phần nhiễu.'},
    {ask: 'Nộp một bài khớp dữ liệu huấn luyện kém hơn mà điểm kiểm định lại tốt hơn.', ok: st => st.sub.some((s, j) => st.sub.some((r, i) => i < j && r[0] < .1 && s[0] > r[0] && s[1] < r[1])), say: 'Một đường mượt chịu bỏ qua vài điểm lệch. Nhìn riêng sai số huấn luyện, bạn sẽ chọn nhầm bài trước.'}
  ],
  demo: [e => { e.st.k = PLAY.fitcurve.X.map((x, i) => PLAY.fitcurve.f(x) + PLAY.fitcurve.noise[i]); e.btn('go'); }, e => { e.st.k = PLAY.fitcurve.X.map(PLAY.fitcurve.f); e.btn('go'); }]
};
PLAY.brush = {
  t: 'Vẽ bức tranh bằng hai cây cọ hạng 1',
  hook: 'Mỗi cọ có một dãy công tắc hàng (bên trái) và một dãy công tắc cột (phía trên). Ô nào có cả hàng lẫn cột đang bật thì cọ tô ô ấy. Bấm công tắc để vẽ giống mẫu.',
  pic: [['110011', '110011', '000000', '000000', '110011', '000000'], ['111000', '111000', '111000', '000111', '000111', '000111'], ['100000', '010000', '001000', '000100', '000010', '000001']],
  make: () => ({r: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], c: [[0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0]], k: 0}),
  // Ma trận là tổng của hai tích hàng nhân cột, nên hạng không quá 2.
  mat: st => K.seq(6, i => K.seq(6, j => st.r[0][i] * st.c[0][j] + st.r[1][i] * st.c[1][j])),
  used: st => K.sum([0, 1].map(b => +(st.r[b].some(Boolean) && st.c[b].some(Boolean)))),
  wrong(st) { return K.sum(this.mat(st).map((row, i) => K.sum(row.map((v, j) => +(v !== +this.pic[st.k][i][j]))))); },
  press(st, id) { const w = id[0], b = +id[1], i = +id[2]; st[w] = st[w].map((a, q) => q === b ? a.map((v, j) => j === i ? 1 - v : v) : a); },
  btn: [['next', 'Tranh tiếp theo', st => { Object.assign(st, PLAY.brush.make(), {k: (st.k + 1) % 3}); }], ['clean', 'Rửa cọ', st => { Object.assign(st, PLAY.brush.make(), {k: st.k}); }]],
  draw(st, h, zone) {
    const m = this.mat(st), S = 30, X = j => 76 + j * S, Y = i => 72 + i * S, col = ['b', 'o'], z = [], sw = (id, x, y, on, c, n) => { z.push(zone(id, x, y, 30, 30, n, {on: !!on, r: 5})); return K.R(x + 4, y + 4, 22, 22, on ? c : 's3', {s: c, sw: 1.5, r: 5}); };
    return [0, 1].map(b => st.r[b].map((v, i) => sw('r' + b + i, 10 + b * 32, Y(i), v, col[b], `Cọ ${b + 1}, hàng ${i + 1}`)).join('') + st.c[b].map((v, j) => sw('c' + b + j, X(j), 6 + b * 32, v, col[b], `Cọ ${b + 1}, cột ${j + 1}`)).join('')).join('')
      + m.map((row, i) => row.map((v, j) => { const bad = v !== +this.pic[st.k][i][j]; return K.R(X(j) + 1, Y(i) + 1, S - 2, S - 2, v > 1 ? 'r' : v ? (st.r[0][i] * st.c[0][j] ? 'b' : 'o') : 's2', {s: 'l', r: 3}) + (bad ? K.T(X(j) + 15, Y(i) + 20, '×', {z: 14, c: 't', w: 700}) : ''); }).join('')).join('')
      + K.T(324, 34, 'mẫu ' + (st.k + 1), {w: 700}) + this.pic[st.k].map((row, i) => [...row].map((v, j) => K.R(276 + j * 16, 44 + i * 16, 14, 14, +v ? 'g' : 's3', {r: 2})).join('')).join('')
      + K.T(324, 176, `${this.wrong(st)} ô sai`, {w: 700, z: 19, c: this.wrong(st) ? 't' : 'g'}) + K.T(324, 204, `hạng tối đa ${this.used(st)}`, {z: 13, c: 'd'}) + K.T(324, 226, `${12 * this.used(st)} số thay cho 36`, {z: 13, c: 'd'}) + K.T(324, 246, 'dấu × là ô chưa khớp', {z: 12, c: 'd'}) + z.join('');
  },
  say(st) { return this.mat(st).flat().some(v => v > 1) ? 'Ô đỏ bị cả hai cọ tô nên cộng thành 2, đậm hơn mẫu.' : ['Một cọ là một cột nhân một hàng. Bật một hàng và một cột để thấy một ô.', 'Mẫu này có hai kiểu hàng khác nhau, một cọ không đủ.', 'Đường chéo có sáu hàng chẳng hàng nào giống hàng nào. Thử xem hai cọ làm được tới đâu.'][st.k]; },
  goals: [
    {ask: 'Vẽ đúng mẫu 1 chỉ bằng một cọ.', ok: st => st.k === 0 && PLAY.brush.wrong(st) === 0 && PLAY.brush.used(st) === 1, say: 'Tranh có 16 ô tô kín mà bạn chỉ cần 12 công tắc. Các hàng được tô giống hệt nhau, nên hạng là 1.'},
    {ask: 'Sang mẫu 2 và vẽ đúng, dùng cả hai cọ.', ok: st => st.k === 1 && PLAY.brush.wrong(st) === 0, say: 'Hai khối, hai cọ, hạng 2. Đây là việc LoRA làm: cộng vài bức tranh hạng 1 lại thành phần cần sửa.'},
    {ask: 'Sang mẫu 3. Hai cọ không vẽ nổi đường chéo, hãy đưa số ô sai xuống 4.', ok: st => st.k === 2 && PLAY.brush.wrong(st) <= 4, say: 'Mỗi cọ chỉ cứu được một ô. Muốn đúng hết cần hạng 6, tức 72 con số, nhiều hơn cả 36 số của ma trận đầy đủ.'}
  ],
  demo: [e => { ['r00', 'r01', 'r04', 'c00', 'c01', 'c04', 'c05'].forEach(e.press); }, e => { e.btn('next'); ['r00', 'r01', 'r02', 'c00', 'c01', 'c02', 'r13', 'r14', 'r15', 'c13', 'c14', 'c15'].forEach(e.press); }, e => { e.btn('next'); ['r00', 'c00', 'r11', 'c11'].forEach(e.press); }]
};
PLAY.maskpaint = {
  t: 'Tô những token được chấm điểm',
  hook: 'Bấm vào một token để bật hoặc tắt việc chấm nó. Số bên dưới là loss của token ấy khi mô hình đoán nó từ các token đứng trước. Loss của cả câu là trung bình các ô đã tô.',
  tok: ['BOS', 'Thủ đô', 'Pháp?', 'Trợ lý:', 'Paris', '.', 'EOT'], loss: [null, 4.2, 3.1, .02, 1.6, .4, .9],
  make: () => ({m: [0, 1, 1, 1, 1, 1, 1], cut: false}),
  // Khi cắt nhầm, nhãn i nhận cờ của token i − 1.
  eff: st => st.cut ? st.m.map((_, i) => i ? st.m[i - 1] : 0) : st.m,
  mean(m) { const n = K.sum(m); return n ? K.sum(m.map((v, i) => v ? this.loss[i] : 0)) / n : 0; },
  press(st, id) { st.m = st.m.map((v, i) => i === +id ? 1 - v : v); },
  btn: [['cut', st => st.cut ? 'Sửa lại: cắt đúng đầu' : 'Cắt nhầm đầu của mặt nạ', st => { st.cut = !st.cut; }]],
  draw(st, h, zone) {
    const e = this.eff(st), n = K.sum(e), X = i => 11 + i * 54.3;
    return K.T(12, 28, 'mặt nạ bạn tô trên từng token', {a: 'start', z: 13, c: 'd'}) + this.tok.map((t, i) => K.R(X(i), 40, 51, 42, st.m[i] ? 'b' : 's3', {s: i >= 4 ? 'g' : 'l', sw: i >= 4 ? 2 : 1, r: 8}) + K.T(X(i) + 25.5, 66, t, {z: 12, w: 700, c: st.m[i] ? 's2' : 't'})).join('')
      + this.tok.slice(1).map((_, k) => { const i = k + 1, s = st.cut ? i - 1 : i; return st.m[s] ? K.L(X(s) + 25.5, 86, X(i) + 25.5, 116, 'o', {ar: 1, w: 2}) : ''; }).join('')
      + this.loss.map((v, i) => v === null ? K.T(X(i) + 25.5, 144, '–', {c: 'd'}) : K.R(X(i), 124, 51, 32, 's2', {s: e[i] ? 'o' : 'l', sw: e[i] ? 2.5 : 1, r: 7}) + K.T(X(i) + 25.5, 145, K.N(v), {w: e[i] ? 700 : 400, c: e[i] ? 't' : 'd'})).join('')
      + K.T(12, 178, 'loss của từng nhãn, viền cam là được chấm', {a: 'start', z: 13, c: 'd'}) + K.T(200, 218, n ? `loss trung bình ${K.N(this.mean(e))}` : 'chưa chấm ô nào', {w: 700, z: 20}) + K.T(200, 246, `${n} nhãn được chấm · viền xanh lá là lượt của trợ lý`, {z: 13, c: 'd'}) + this.tok.slice(1).map((t, k) => zone(k + 1, X(k + 1), 40, 51, 42, 'Chấm token ' + t, {on: !!st.m[k + 1]})).join('');
  },
  say(st) {
    const e = this.eff(st), out = [];
    if (!K.sum(e)) return 'Không ô nào được chấm thì không có gradient, và phép chia trung bình cũng hỏng.';
    if (e[1] || e[2]) out.push('Mô hình đang tập viết hộ câu hỏi của người dùng.'); if (e[3]) out.push('Nó học cả nhãn vai, thứ khuôn mẫu tự chèn.');
    if (!e[4]) out.push('Token đầu của câu trả lời không được dạy.'); if (!e[6]) out.push('Không ai dạy nó dừng.');
    return out.length ? out.join(' ') : 'Mô hình học đúng ba việc: nói “Paris”, chấm câu, rồi dừng.';
  },
  goals: [
    {ask: 'Chỉ chấm những gì trợ lý phải tự viết ra, kể cả lúc kết thúc lượt.', ok: st => PLAY.maskpaint.eff(st).join('') === '0000111', say: 'Ba nhãn: Paris, dấu chấm, EOT. Câu hỏi vẫn nằm trong đầu vào làm ngữ cảnh, chỉ là không bị chấm.'},
    {ask: 'Tạo một mô hình biết trả lời mà không bao giờ học dừng.', ok: st => PLAY.maskpaint.eff(st).join('') === '0000110', say: 'Thiếu đúng một ô EOT. Loss vẫn chạy bình thường, còn lúc dùng thì mô hình nói mãi.'},
    {ask: 'Tìm một mặt nạ sai mà loss lại thấp hơn mặt nạ đúng ($0{,}97$).', ok: st => { const e = PLAY.maskpaint.eff(st); return K.sum(e) > 0 && e.join('') !== '0000111' && PLAY.maskpaint.mean(e) < .96; }, say: 'Loss thấp hơn vì bạn đã bỏ ô khó hoặc thêm ô dễ. Vì vậy phải in mặt nạ ra đọc, đừng tin con số loss.'}
  ],
  demo: [e => { e.press(1); e.press(2); e.press(3); }, e => e.press(6), e => { e.press(6); e.btn('cut'); }]
};
PLAY.pack = {
  t: 'Xếp bảy mẫu vào những hàng dài 12 ô',
  hook: 'Các mẫu đến lần lượt, dài ngắn khác nhau. Bấm vào một hàng để đặt mẫu đang chờ. Ô trống là chỗ GPU vẫn phải tính mà không học được gì.',
  it: [7, 5, 8, 3, 4, 6, 3], col: ['b', 'o', 'g', 'p', 'b', 'o', 'p'],
  make: () => ({r: [], wall: false, no: false}),
  rows: st => K.seq(4, q => st.r.map((r, i) => [r, i]).filter(([r]) => r === q).map(([, i]) => i)),
  load(st, q) { return K.sum(this.rows(st)[q].map(i => this.it[i])); },
  // Số cặp (token sau, token trước) nằm chung hàng mà khác mẫu.
  leak(st) { return st.wall ? 0 : K.sum(this.rows(st).map(a => K.sum(a.map((i, x) => K.sum(a.slice(0, x).map(j => this.it[i] * this.it[j])))))); },
  press(st, id) { const q = +id, i = st.r.length; if (i >= 7) return; st.no = this.load(st, q) + this.it[i] > 12; if (!st.no) st.r = [...st.r, q]; },
  btn: [['undo', 'Nhấc mẫu cuối ra', st => { st.r = st.r.slice(0, -1); st.no = false; }, st => st.r.length > 0], ['new', 'Xếp lại từ đầu', st => { st.r = []; st.no = false; }, st => st.r.length > 0], ['wall', st => st.wall ? 'Gỡ tường attention' : 'Dựng tường attention', st => { st.wall = !st.wall; }]],
  draw(st, h, zone) {
    const R = this.rows(st), n = K.sum(R.map(a => +(a.length > 0))), now = st.r.length, waste = n ? 1 - K.sum(st.r.map((_, i) => this.it[i])) / (12 * n) : 0; let qx = 100;
    return R.map((a, q) => { const y = 12 + q * 42; let c = 0; return K.T(14, y + 23, 'hàng ' + (q + 1), {a: 'start', z: 13, c: 'd'}) + K.R(68, y, 316, 36, 's2', {s: 'l', r: 6}) + K.seq(11, i => K.L(70 + (i + 1) * 26, y + 8, 70 + (i + 1) * 26, y + 28, 'l')).join('') + a.map((i, k) => { const x = 70 + c * 26, w = this.it[i] * 26; c += this.it[i]; return K.R(x + 1, y + 3, w - 2, 30, this.col[i], {r: 5}) + K.T(x + w / 2, y + 23, 'mẫu ' + (i + 1), {z: 13, w: 700, c: 's2'}) + (k && st.wall ? K.L(x, y - 2, x, y + 38, 't', {w: 4}) : ''); }).join(''); }).join('')
      + K.T(14, 202, now < 7 ? 'đang chờ' : 'đã xếp hết', {a: 'start', z: 13, c: 'd'}) + this.it.map((v, i) => { if (i < now) return ''; const w = v * 7.6, x = qx; qx += w + 3; return K.R(x, 186, w, 24, this.col[i], {r: 4, o: i === now ? 1 : .4, s: i === now ? 't' : 'n', sw: 2}) + K.T(x + w / 2, 203, v, {z: 12, w: 700, c: i === now ? 's2' : 't'}); }).join('')
      + K.T(14, 242, `${n} hàng, ${K.pc(waste)} ô trống`, {a: 'start', w: 700}) + K.T(14, 264, `${K.N(this.leak(st), 0)} cặp token nhìn nhầm sang mẫu khác`, {a: 'start', z: 13, c: this.leak(st) ? 'r' : 'd'}) + R.map((_, q) => zone(q, 68, 12 + q * 42, 316, 36, `Đặt vào hàng ${q + 1}`)).join('');
  },
  say(st) { return st.no ? `Mẫu dài ${this.it[st.r.length]} không vừa hàng ấy, chỉ còn ${K.seq(4).map(q => 12 - this.load(st, q)).join(', ')} ô ở bốn hàng.` : st.r.length === 7 ? (this.leak(st) ? 'Hai mẫu chung hàng mà không có tường thì mẫu sau đọc được mẫu trước.' : 'Mỗi token chỉ nhìn thấy các token đứng trước trong chính mẫu của nó.') : `Mẫu đang chờ dài ${this.it[st.r.length]} token. Hãy nhìn cả hàng đợi phía sau trước khi đặt.`; },
  goals: [
    {ask: 'Xếp hết bảy mẫu.', ok: st => st.r.length === 7, say: 'Cứ thấy vừa là đặt vào hàng đầu tiên thì tốn 4 hàng, trống 25%. Bạn dùng mấy hàng?'},
    {ask: 'Xếp hết vào đúng 3 hàng, không thừa ô nào.', ok: st => st.r.length === 7 && new Set(st.r).size === 3, say: 'Phải chừa chỗ cho mẫu đến sau. Biết trước cả danh sách thì xếp chặt hơn hẳn xếp theo thứ tự đến.'},
    {ask: 'Giữ cách xếp chặt ấy và đưa số cặp nhìn nhầm về 0.', ok: st => st.r.length === 7 && new Set(st.r).size === 3 && PLAY.pack.leak(st) === 0, say: 'Tường là mặt nạ attention tách theo từng mẫu. Xếp chặt tiết kiệm phép tính, còn tường giữ cho kết quả giống hệt lúc mỗi mẫu đứng riêng.'}
  ],
  demo: [e => [0, 0, 1, 1, 2, 2, 3].forEach(e.press), e => { e.btn('new'); [0, 0, 1, 2, 1, 2, 2].forEach(e.press); }, e => e.btn('wall')]
};

}

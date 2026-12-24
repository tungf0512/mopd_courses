{ const K = ANIM_V5.kit;
/* Scaling law và học từ sở thích, phần 1. */
PLAY.chinchilla = {
  t: 'Tiêu ngân sách: mô hình to hay đọc nhiều?',
  hook: 'Đi sang phải là mô hình to hơn, đi lên là đọc nhiều token hơn. Kéo chấm đi trên bản đồ mà không vượt vạch cam, là chỗ hết tiền. Mỗi đường xanh nối những điểm có cùng loss.',
  // L = A/N^a + B/D^b + E, bộ hệ số do Besiroglu và cộng sự (2024) khớp lại từ dữ liệu Chinchilla
  L: (n, d) => 482.01 * 10 ** (-.3478 * n) + 2085.43 * 10 ** (-.3658 * d) + 1.8172,
  X: n => 50 + (n - 9) * 110, Y: d => 226 - (d - 11) * 62,
  room(st) { return Math.log10(st.c / 6); },
  best(st) { const s = this.room(st); let b = 9; for (let n = 9; n <= 12; n += .005) if (this.L(n, s - n) < this.L(b, s - b)) b = n; return b; },
  make: () => ({n: 10.2, d: 11.2, c: 1e23}),
  drag: {p: (st, x, y) => { st.n = K.clamp(9 + (x - 50) / 110, 9, 12); st.d = K.clamp(11 + (226 - y) / 62, 11, 14); }},
  btn: [['c', st => 'Ngân sách: ' + (st.c > 5e23 ? '10²⁴' : '10²³') + ' FLOP', st => { st.c = st.c > 5e23 ? 1e23 : 1e24; }]],
  draw(st, h) {
    const X = this.X, Y = this.Y, s = this.room(st), l = this.L(st.n, st.d), over = st.n + st.d > s + 1e-9, iso = v => { const p = []; for (let n = 9; n <= 12.001; n += .03) { const r = v - 1.8172 - 482.01 * 10 ** (-.3478 * n); if (r > 0) { const d = -Math.log10(r / 2085.43) / .3658; if (d >= 11 && d <= 14) p.push([X(n), Y(d)]); } } return p; };
    const lo = Math.max(9, s - 14), hi = Math.min(12, s - 11), edge = [[X(lo), Y(s - lo)], [X(hi), Y(s - hi)]];
    return K.R(50, 40, 330, 186, 's2', {r: 0, o: .5}) + K.P([edge[0], ...(s - 9 < 14 ? [[50, 40]] : []), [380, 40], [380, 226], edge[1]], 'n', {f: 'rgba(230,120,130,.13)', z: 1}) + [2.4, 2.25, 2.12, 2.03, 1.97].map(v => K.P(iso(v), 'b', {w: 1.2, o: .55})).join('') + K.P(iso(l), 'b', {w: 3}) + K.L(...edge[0], ...edge[1], 'o', {w: 3}) + K.axes(50, 40, 330, 186)
      + ['1 tỉ', '10 tỉ', '100 tỉ', '1000 tỉ'].map((v, i) => K.T(Math.min(362, X(9 + i)), 243, v, {z: 12, c: 'd'})).join('') + K.T(215, 262, 'số tham số', {z: 12, c: 'd'}) + ['10¹¹', '10¹²', '10¹³', '10¹⁴'].map((v, i) => K.T(44, Y(11 + i) + 4, v, {a: 'end', z: 12, c: 'd'})).join('')
      + K.T(200, 24, `loss ${K.N(l, 3)} · ${K.N(10 ** (st.d - st.n), st.d - st.n < 1 ? 1 : 0)} token mỗi tham số`, {w: 700, c: over ? 'r' : 't'}) + (over ? K.T(374, 58, 'vượt ngân sách', {a: 'end', z: 13, c: 'r'}) : '') + h('p', X(st.n), Y(st.d), {c: over ? 'r' : 'g', label: 'Cấu hình huấn luyện', val: `${K.N(10 ** (st.n - 9), 1)} tỉ tham số, loss ${K.N(l, 3)}`});
  },
  say(st) { const s = this.room(st), over = st.n + st.d > s + 1e-9, used = 10 ** (st.n + st.d - s), a = 482.01 * 10 ** (-.3478 * st.n), b = 2085.43 * 10 ** (-.3658 * st.d); return over ? `Cấu hình này cần gấp ${K.N(used, 1)} lần số FLOP bạn có.` : `Phần loss vì mô hình nhỏ: $${K.NM(a, 3)}$. Phần loss vì đọc ít: $${K.NM(b, 3)}$. Bạn đã tiêu ${K.pc(used)} ngân sách.`; },
  goals: [
    {ask: 'Với $10^{23}$ FLOP, đưa loss xuống dưới $2{,}04$ mà không vượt ngân sách.', ok: st => { const p = PLAY.chinchilla; return st.c < 5e23 && st.n + st.d <= p.room(st) && p.L(st.n, st.d) < 2.04; }, say: 'Điểm tốt nằm quanh chỗ đường loss vừa chạm vạch ngân sách, khoảng hai chục token cho mỗi tham số.'},
    {ask: 'Đứng trên cùng vạch ấy nhưng chọn mô hình từ 100 tỉ tham số.', ok: st => { const p = PLAY.chinchilla; return st.c < 5e23 && st.n >= 11 && Math.abs(st.n + st.d - p.room(st)) < .06; }, say: 'Cùng số FLOP, mô hình to hơn ba lần mà loss lại cao hơn, vì mỗi tham số chỉ còn một hai token để đọc.'},
    {ask: 'Người dùng cần mô hình rẻ: tối đa 8 tỉ tham số, loss dưới $2{,}04$. Bạn được đổi ngân sách.', ok: st => { const p = PLAY.chinchilla; return st.n <= Math.log10(8) + 9.001 && st.n + st.d <= p.room(st) && p.L(st.n, st.d) < 2.04; }, say: 'Phải tốn thêm vài lần FLOP để mô hình nhỏ đuổi kịp. Trả một lần lúc train, đỡ tiền ở mọi lần phục vụ về sau.'}
  ],
  demo: [e => { const p = PLAY.chinchilla, s = p.room(e.st), n = p.best(e.st); e.drag('p', p.X(n), p.Y(s - n) + .3); }, e => { const p = PLAY.chinchilla, s = p.room(e.st); e.drag('p', p.X(11.05), p.Y(s - 11.05) + .3); }, e => { const p = PLAY.chinchilla; e.btn('c'); e.drag('p', p.X(9.9), p.Y(13.2)); }]
};
PLAY.tiltpolicy = {
  t: 'Nghiêng một policy bằng reward',
  hook: 'Khung rỗng là mô hình tham chiếu, cột đặc là policy tốt nhất với reward bạn đặt. Kéo ba chấm lên xuống để đổi reward, kéo thanh dưới để đổi $\\beta$.',
  Q: [.7, .2, .1],
  make: () => ({r: [0, 0, 0], b: 1}),
  tween: ['r'],
  pi(st) { return K.soft(st.r.map((r, i) => r / st.b + Math.log(this.Q[i]))); },
  kl(st) { const p = this.pi(st); return K.sum(p.map((v, i) => v > 0 ? v * Math.log(v / this.Q[i]) : 0)); },
  drag: {...Object.fromEntries(K.seq(3, i => ['r' + i, (st, x, y) => { const r = [...st.r]; r[i] = Math.round(K.clamp((74 - y) / 22, -2, 2) * 10) / 10; st.r = r; }])), b: (st, x) => { st.b = Math.round(.2 * 25 ** K.clamp((x - 110) / 200, 0, 1) * 20) / 20; }},
  btn: [['up', 'Cộng 0,5 vào cả ba reward', st => { st.r = st.r.map(v => Math.round((v + .5) * 10) / 10); }, st => Math.max(...st.r) <= 1.5]],
  draw(st, h) {
    const p = this.pi(st), X = i => 80 + i * 120;
    return K.seq(3, i => K.L(X(i), 30, X(i), 118, 'l', {w: 3}) + K.L(X(i) - 12, 74, X(i) + 12, 74, 'd', {w: 1.5}) + K.T(X(i) + 20, 78 - st.r[i] * 22, K.N(st.r[i], 1), {a: 'start', z: 13, c: 'p'}) + K.R(X(i) - 24, 214 - 66 * p[i], 48, 66 * p[i], 'b', {r: 3}) + K.R(X(i) - 24, 214 - 66 * this.Q[i], 48, 66 * this.Q[i], 'n', {r: 3, s: 'o', sw: 2, da: '4 3'}) + K.T(X(i) + 30, 210, K.pc(p[i]), {a: 'start', z: 13, w: 700}) + K.T(X(i) - 30, 210, 'ABC'[i], {a: 'end', w: 700})).join('')
      + K.T(20, 24, 'reward', {a: 'start', z: 12, c: 'p'}) + K.T(200, 138, `KL so với tham chiếu: ${K.N(this.kl(st), 3)}`, {z: 13, c: 'd'}) + K.L(30, 214, 382, 214, 'd', {w: 1.5}) + K.L(110, 248, 310, 248, 'l', {w: 4}) + K.T(98, 253, '0,2', {a: 'end', z: 12, c: 'd'}) + K.T(330, 253, `β = ${K.N(st.b)}`, {a: 'start', w: 700}) + K.T(210, 274, 'β: giá phải trả khi rời tham chiếu', {z: 12, c: 'd'})
      + h('b', 110 + 200 * Math.log(st.b / .2) / Math.log(25), 248, {c: 'g', r: 9, label: 'Hệ số beta', val: K.N(st.b)}) + K.seq(3, i => h('r' + i, X(i), 74 - st.r[i] * 22, {c: 'p', r: 9, label: 'Reward của câu ' + 'ABC'[i], val: K.N(st.r[i], 1)})).join('');
  },
  say(st) { const p = this.pi(st), top = p.indexOf(Math.max(...p)), r = Math.max(...st.r) - Math.min(...st.r); return r < .05 ? 'Ba câu có cùng reward, nên không có gì kéo policy rời khỏi tham chiếu.' : `Mỗi câu bắt đầu từ xác suất của tham chiếu rồi được nhân với $e^{r/\\beta}$. Lúc này câu ${'ABC'[top]} đứng đầu.`; },
  goals: [
    {ask: 'Làm cho câu $C$, vốn chỉ có 10%, thành câu hay được sinh ra nhất.', ok: st => { const p = PLAY.tiltpolicy.pi(st); return p[2] > p[0] && p[2] > p[1]; }, say: 'Với $\\beta=1$, $C$ phải hơn $A$ ít nhất $\\ln 7\\approx1{,}95$ điểm mới lật được chỗ đứng ban đầu.'},
    {ask: 'Giữ chênh lệch reward ít nhất 1,5 điểm nhưng đưa KL xuống dưới $0{,}03$.', ok: st => Math.max(...st.r) - Math.min(...st.r) >= 1.5 && PLAY.tiltpolicy.kl(st) < .03, say: 'Reward y nguyên, chỉ có $\\beta$ lớn lên. Rời tham chiếu quá đắt nên policy gần như đứng yên.'},
    {ask: 'Đặt cả ba reward bằng nhau nhưng khác 0.', ok: st => st.r[0] !== 0 && st.r.every(v => v === st.r[0]), say: 'Policy trùng khít với tham chiếu. Nhìn policy, bạn chỉ đọc ngược ra được reward tới một hằng số, và phần đó nằm trong $\\log Z$.'}
  ],
  demo: [e => { e.drag('r2', 0, 30); e.drag('r0', 0, 96); }, e => e.drag('b', 310, 0), e => { for (const i of [0, 1, 2]) e.drag('r' + i, 0, 52); }]
};
PLAY.tugpref = {
  t: 'Kéo co giữa hai loại phiếu',
  hook: 'Nút tím là khoảng cách giữa câu $A$ và câu $B$. Người chọn $A$ kéo nó sang phải, người chọn $B$ kéo sang trái. Đổi tỉ lệ phiếu, đổi loss, rồi bấm Kéo.',
  make: () => ({h: 0, p: 1, ipo: false, n: 0}),
  tween: ['h'],
  C: 2, // đích của IPO, tức 1/(2τ) với τ = 0,25
  pull(st) { return st.ipo ? [2 * st.p * (this.C - st.h), 2 * (1 - st.p) * (-this.C - st.h)] : [st.p * K.sig(-st.h), -(1 - st.p) * K.sig(st.h)]; },
  stop(st) { return st.ipo ? (2 * st.p - 1) * this.C : st.p >= 1 ? Infinity : Math.log(st.p / (1 - st.p)); },
  loss(st, h) { return st.ipo ? st.p * (h - this.C) ** 2 + (1 - st.p) * (h + this.C) ** 2 : st.p * Math.log(1 + Math.exp(-h)) + (1 - st.p) * Math.log(1 + Math.exp(h)); },
  drag: {h: (st, x) => { st.h = K.clamp((x - 100) / 48, -1.4, 5.7); st.n = 0; }, p: (st, x) => { st.p = Math.round(K.clamp((x - 130) / 200, 0, 1) * 10) / 20 + .5; st.n = 0; }},
  btn: [['go', 'Kéo 5 bước', st => { for (let i = 0; i < 5; i++) st.h = K.clamp(st.h + (st.ipo ? .1 : .8) * K.sum(PLAY.tugpref.pull(st)), -1.4, 5.7); st.n += 5; }], ['k', st => st.ipo ? 'Loss: IPO' : 'Loss: DPO', st => { st.ipo = !st.ipo; st.n = 0; }]],
  draw(st, h) {
    const X = v => 100 + v * 48, [a, b] = this.pull(st), s = this.stop(st), len = v => K.clamp(v * (st.ipo ? 22 : 120), -110, 110), x = X(st.h), top = Math.max(this.loss(st, -1.4), this.loss(st, 5.7)), Y = v => 196 - 62 * v / top;
    const arm = (v, y, c, t) => Math.abs(len(v)) < 2 ? '' : K.L(x, y, K.clamp(x + len(v), 8, 392), y, c, {ar: 1, w: 3}) + K.T(v > 0 ? Math.min(x + 8, 306) : Math.max(x - 8, 92), y - 9, t, {a: v > 0 ? 'start' : 'end', z: 12, c});
    return K.T(200, 22, `h = ${K.N(st.h)} · lực tổng cộng ${K.N(a + b, 3)}`, {w: 700}) + arm(a, 54, 'b', 'người chọn A') + arm(b, 82, 'o', 'người chọn B') + K.L(20, 108, 384, 108, 'd', {w: 3}) + K.seq(7, i => K.L(X(i - 1), 103, X(i - 1), 113, 'd', {w: 1.5}) + K.T(X(i - 1), 130, String(i - 1), {z: 12, c: 'd'})).join('')
      + K.P(K.curve(v => this.loss(st, v), -1.4, 5.7, X, Y, 70), 'g', {w: 2}) + K.C(x, Y(this.loss(st, st.h)), 5, 'g') + K.T(20, 212, 'loss', {a: 'start', z: 12, c: 'g'}) + (Number.isFinite(s) ? K.L(X(s), 92, X(s), 196, 'g', {da: '4 4', w: 1.5}) + K.T(X(s), 212, 'cân bằng', {z: 12, c: 'g'}) : '')
      + K.L(130, 244, 330, 244, 'l', {w: 4}) + K.T(118, 249, 'phiếu cho A', {a: 'end', z: 13, c: 'd'}) + K.T(350, 249, K.pc(st.p), {a: 'start', z: 14, w: 700}) + h('p', 130 + (st.p - .5) * 400, 244, {c: 'b', r: 9, label: 'Tỉ lệ phiếu cho A', val: K.pc(st.p)}) + h('h', x, 108, {c: 'p', label: 'Khoảng cách h', val: K.N(st.h)});
  },
  say(st) { const s = this.stop(st), g = K.sum(this.pull(st)); return !st.ipo && st.p >= 1 ? 'Mọi phiếu cùng một chiều: DPO lúc nào cũng bảo “nữa đi”, chỉ nhỏ giọng dần.' : Math.abs(g) < .02 ? `Hai bên kéo ngang nhau tại $h=${K.NM(s)}$. ${st.ipo ? 'Với IPO, đó là $(2p-1)c$, và ở đây $c=2$.' : 'Với DPO, đó là chỗ $\\sigma(h)$ bằng đúng tỉ lệ phiếu.'}` : st.h > s ? 'Nút đã vượt điểm cân bằng nên bị kéo ngược lại.' : `Lực vẫn nghiêng về phía người chọn $A$. Điểm cân bằng nằm ở $h=${K.NM(s)}$.`; },
  goals: [
    {ask: 'DPO, 100% phiếu cho $A$: kéo tới khi $h$ vượt 3.', ok: st => !st.ipo && st.p >= 1 && st.h > 3, say: 'Vẫn còn lực. Không có phiếu nào kéo ngược lại thì DPO không có điểm dừng.'},
    {ask: 'Thêm vài phiếu cho $B$ để DPO tự dừng lại.', ok: st => !st.ipo && st.p < 1 && st.p > .5 && Math.abs(K.sum(PLAY.tugpref.pull(st))) < .02, say: 'Bất đồng tạo ra điểm dừng: $\\sigma(h)$ khớp với tỉ lệ phiếu, nên $h=\\ln\\frac{p}{1-p}$.'},
    {ask: 'Trở về 100% phiếu, chọn IPO, thả nút ở bên phải số 4 rồi để nó tự về.', ok: st => st.ipo && st.p >= 1 && st.n > 0 && Math.abs(st.h - 2) < .1, say: 'Dù mọi người đồng lòng, IPO vẫn dừng ở mức đích $1/(2\\tau)$ và kéo lại khi đi quá.'}
  ],
  demo: [e => { K.seq(9).forEach(() => e.btn('go')); }, e => { e.drag('p', 250, 0); K.seq(8).forEach(() => e.btn('go')); }, e => { e.drag('p', 330, 0); e.btn('k'); e.drag('h', 330, 0); K.seq(4).forEach(() => e.btn('go')); }]
};
PLAY.pickpos = {
  t: 'Chấm câu trả lời bằng ô nào?',
  hook: 'Hàng trên là token đưa vào, hàng dưới là token mà vị trí ấy phải đoán, kèm xác suất mô hình cho. Bấm chọn những ô được cộng vào điểm của câu trả lời. Prompt là BOS Q, câu trả lời là H A EOS.',
  I: ['BOS', 'Q', 'H', 'A', 'EOS', 'PAD'], P: [.9, .5, .6, .8, .02],
  make: () => ({s: [0, 0, 0, 0, 0], mean: false}),
  press(st, id) { const s = [...st.s]; s[id] = 1 - s[id]; st.s = s; },
  btn: [['m', st => st.mean ? 'Điểm: trung bình' : 'Điểm: tổng', st => { st.mean = !st.mean; }]],
  key: st => st.s.join(''),
  score(st) { const n = K.sum(st.s), t = K.sum(st.s.map((v, i) => v ? Math.log(this.P[i]) : 0)); return {n, t, v: st.mean ? t / Math.max(1, n) : t}; },
  draw(st, h, zone) {
    const x = i => 22 + i * 60, q = this.score(st), good = Math.log(.24) / (st.mean ? 3 : 1), W = v => 240 * Math.min(1, -v / 5.5);
    return K.T(22, 28, 'đưa vào', {a: 'start', z: 12, c: 'd'}) + this.I.map((s, i) => K.R(x(i), 36, 52, 32, 's3', {r: 6, s: i < 2 ? 'p' : i < 5 ? 'b' : 'l'}) + K.T(x(i) + 26, 57, s, {z: 13})).join('') + this.P.map((p, i) => K.L(x(i) + 26, 70, x(i) + 26, 92, 'd', {ar: 1, w: 1.5})).join('')
      + this.P.map((p, i) => K.R(x(i), 96, 52, 50, st.s[i] ? 'g' : 's2', {r: 6, s: st.s[i] ? 'g' : 'd', o: st.s[i] ? .35 : 1}) + K.T(x(i) + 26, 117, this.I[i + 1], {z: 13, w: 700}) + K.T(x(i) + 26, 136, K.N(p), {z: 13, c: 'd'}) + zone(i, x(i), 96, 52, 50, `Vị trí ${i} đoán ${this.I[i + 1]}, xác suất ${K.N(p)}`, {on: !!st.s[i]})).join('') + K.T(x(5) + 26, 126, 'bỏ', {z: 12, c: 'd'}) + K.T(22, 166, 'phải đoán token kế tiếp', {a: 'start', z: 12, c: 'd'})
      + K.T(22, 200, 'điểm bạn chấm', {a: 'start', z: 13}) + K.R(130, 188, 240, 14, 's3', {r: 4}) + K.R(130, 188, W(q.v), 14, 'o', {r: 4}) + K.T(22, 228, 'điểm đúng', {a: 'start', z: 13}) + K.R(130, 216, 240, 14, 's3', {r: 4}) + K.R(130, 216, W(good), 14, 'g', {r: 4}) + K.T(200, 262, q.n ? `${q.n} ô, ${st.mean ? 'trung bình' : 'tổng'} log-xác suất ${K.N(q.v, 3)} (đúng: ${K.N(good, 3)})` : 'chưa chọn ô nào', {w: 700, z: 13});
  },
  say(st) {
    const s = st.s; if (!K.sum(s)) return 'Ô ở vị trí $t$ cho xác suất của token $t+1$. Hãy tìm ô nào đoán ra $H$.';
    return s.join('') === '01110' ? 'Đúng ba ô: từ $Q$ đoán $H$, từ $H$ đoán $A$, từ $A$ đoán EOS. Xác suất cả câu là $0{,}5\\times0{,}6\\times0{,}8=0{,}24$.' : s[4] ? 'Ô cuối đoán PAD, là phần đệm. Mô hình không cần học việc đó.' : s[0] ? 'Ô đầu đoán $Q$, vốn là một phần của prompt chứ không phải câu trả lời.' : !s[3] ? 'EOS chưa được chấm. Biết dừng đúng chỗ cũng là một phần của câu trả lời.' : 'Vẫn thiếu một token của câu trả lời.';
  },
  goals: [
    {ask: 'Chọn đúng những ô chấm câu trả lời H A EOS.', ok: st => PLAY.pickpos.key(st) === '01110', say: 'Ô chấm lệch một bước so với token: $H$ được chấm tại vị trí của $Q$.'},
    {ask: 'Chọn sai mà vẫn đủ ba ô, sao cho điểm đẹp hơn điểm đúng.', ok: st => { const q = PLAY.pickpos.score(st); return q.n === 3 && PLAY.pickpos.key(st) !== '01110' && q.t > Math.log(.24); }, say: 'Tensor cùng kích thước, loss vẫn chạy, con số còn đẹp hơn. Shape đúng không chứng minh được gì.'},
    {ask: 'Làm lỗi EOS trùng số hiệu với PAD: che cả hai, chỉ chấm H và A.', ok: st => PLAY.pickpos.key(st) === '01100', say: 'Mask dựng bằng cách tìm PAD sẽ che luôn EOS thật. Mô hình không bao giờ được dạy lúc nào nên dừng.'}
  ],
  demo: [e => { for (const i of [1, 2, 3]) e.press(i); }, e => { e.press(1); e.press(0); }, e => { e.press(0); e.press(1); e.press(3); }]
};
PLAY.blindspot = {
  t: 'Cùng một loss, đứng ở đâu cũng được',
  hook: 'Mỗi điểm trong tam giác là một cách chia xác suất cho ba câu $A,B,C$. Dữ liệu chỉ có cặp $A$ thắng $B$. Kéo chấm, nhìn loss và để ý câu $C$.',
  V: [[50, 218], [250, 218], [150, 45]],
  make: () => ({p: [.34, .33, .33], two: false}),
  drag: {p: (st, x, y) => { const c = (218 - y) / 173, b = (x - 50 - 100 * c) / 200, q = [1 - b - c, b, c].map(v => Math.max(.01, v)), s = K.sum(q); st.p = q.map(v => v / s); }},
  btn: [['two', st => st.two ? 'Bỏ cặp A thắng C' : 'Thêm cặp A thắng C', st => { st.two = !st.two; }]],
  loss(st) { const [a, b, c] = st.p, l = z => -Math.log(a / (a + z)); return st.two ? (l(b) + l(c)) / 2 : l(b); },
  draw(st, h) {
    const V = this.V, [a, b, c] = st.p, at = p => [0, 1].map(k => K.sum(p.map((v, i) => v * V[i][k]))), l = this.loss(st), t = a / (a + b), col = ['b', 'o', 'r'];
    const same = st.two ? '' : K.L(...at([t, 1 - t, 0]), ...V[2], 'g', {da: '6 4', w: 2});
    return K.P(V, 'd', {z: 1, f: 'rgba(132,166,230,.08)', w: 2}) + same + K.T(50, 240, 'chỉ có A', {z: 13, c: 'b', w: 700}) + K.T(250, 240, 'chỉ có B', {z: 13, c: 'o', w: 700}) + K.T(150, 34, 'chỉ có C', {z: 13, c: 'r', w: 700}) + (st.two ? '' : K.T(150, 268, 'nét đứt: cùng một loss', {z: 12, c: 'g'}))
      + K.T(336, 60, 'loss', {z: 13, c: 'd'}) + K.T(336, 84, K.N(l, 3), {w: 700, z: 20, c: l < .15 ? 'g' : 't'}) + st.p.map((v, i) => K.R(294 + i * 30, 214 - 90 * v, 24, 90 * v, col[i], {r: 3}) + K.T(306 + i * 30, 232, 'ABC'[i], {z: 13, w: 700})).join('') + K.L(288, 214, 384, 214, 'd', {w: 1.5}) + K.T(336, 254, `C chiếm ${K.pc(c)}`, {z: 12, c: 'r'}) + h('p', ...at(st.p), {c: 'p', label: 'Cách chia xác suất', val: `A ${K.pc(a)}, B ${K.pc(b)}, C ${K.pc(c)}`});
  },
  say(st) { const [a, b, c] = st.p; return st.two ? 'Giờ $C$ cũng nằm trong một cặp, nên đi về phía $C$ là bị phạt ngay.' : c > .6 ? `Loss chỉ nhìn tỉ số $\\pi_A/\\pi_B=${K.NM(a / b, 1)}$. Câu $C$ đang chiếm gần hết mà loss không hề lên tiếng.` : `Loss chỉ nhìn tỉ số $\\pi_A/\\pi_B=${K.NM(a / b, 1)}$. Thử kéo chấm dọc theo đường nét đứt.`; },
  goals: [
    {ask: 'Đưa loss xuống dưới $0{,}15$ mà câu $C$ chiếm chưa tới 20%.', ok: st => !st.two && PLAY.blindspot.loss(st) < .15 && st.p[2] < .2, say: 'Đây là kết quả ta mong: $A$ lên, $B$ xuống, $C$ không phình ra.'},
    {ask: 'Giữ loss dưới $0{,}15$ nhưng để $C$ chiếm hơn 85%.', ok: st => !st.two && PLAY.blindspot.loss(st) < .15 && st.p[2] > .85, say: 'Loss không phân biệt được hai điểm này. $C$ chưa từng xuất hiện trong cặp nào nên nó là điểm mù.'},
    {ask: 'Bấm Thêm cặp $A$ thắng $C$, rồi tìm lại chỗ có loss dưới $0{,}15$.', ok: st => st.two && PLAY.blindspot.loss(st) < .15, say: 'Chỉ còn góc của $A$. Một cặp nối tới $C$ đã xóa điểm mù, và đó là lý do cần xem dữ liệu phủ tới đâu.'}
  ],
  demo: [e => e.drag('p', 76, 205), e => e.drag('p', 141, 62), e => { e.btn('two'); e.drag('p', 60, 212); }]
};

}

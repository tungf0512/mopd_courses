{ const K = ANIM_V5.kit;
/* RL nền tảng và mở rộng: chấm bằng nhật ký cũ, việc không hồi kết, ngân sách rủi ro, ổ khóa, cú sút trượt. */
PLAY.olddoctor = {
  t: 'Chấm bác sĩ mới bằng hồ sơ của bác sĩ cũ',
  hook: 'Thuốc X giúp 80% số ca, thuốc thường giúp 40%. Kéo hai chấm để đặt tỉ lệ kê thuốc X của bác sĩ cũ và mới. Mỗi chấm cam là một lời ước lượng từ 40 hồ sơ cũ đã hiệu chỉnh.',
  U: (() => { const r = K.rng(20317); return K.seq(28 * 40 * 12, () => r()); })(),
  make: () => ({mu: .3, pi: .8, T: 1, cap: false}),
  truth: st => .4 + .4 * st.pi,
  est(st) {
    let k = 0; return K.seq(28, d => { k = d * 480; let s = 0; for (let i = 0; i < 40; i++) { let w = 1, g = 0; for (let t = 0; t < st.T; t++) { const j = k + (i * 6 + t) * 2, x = this.U[j] < st.mu; w *= x ? st.pi / Math.max(st.mu, 1e-9) : (1 - st.pi) / Math.max(1 - st.mu, 1e-9); g += this.U[j + 1] < (x ? .8 : .4) ? 1 : 0; } s += (st.cap ? Math.min(8, w) : w) * g / st.T; } return s / 40; });
  },
  stat(st) { const e = this.est(st), m = K.sum(e) / e.length, v = this.truth(st); return {e, m, sd: Math.sqrt(K.sum(e.map(x => (x - m) ** 2)) / e.length), rmse: Math.sqrt(K.sum(e.map(x => (x - v) ** 2)) / e.length)}; },
  drag: Object.fromEntries(['mu', 'pi'].map(k => [k, (st, x) => { st[k] = Math.round(K.clamp((x - 130) / 200, 0, 1) * 20) / 20; }])),
  btn: [['T', st => 'Số lần khám liên tiếp: ' + st.T, st => { st.T = {1: 3, 3: 6, 6: 1}[st.T]; }], ['cap', st => st.cap ? 'Trọng số: cắt ở 8' : 'Trọng số: để nguyên', st => { st.cap = !st.cap; }]],
  draw(st, h) {
    const d = this.stat(st), X = v => 30 + K.clamp(v, 0, 1.6) / 1.6 * 340, w = Math.max(st.pi / Math.max(st.mu, 1e-9), (1 - st.pi) / Math.max(1 - st.mu, 1e-9)) ** st.T;
    return K.L(30, 130, 370, 130, 'd', {w: 1.5}) + [0, .5, 1, 1.5].map(v => K.T(X(v), 148, K.N(v, 1), {z: 12, c: 'd'})).join('') + d.e.map((v, i) => K.C(X(v), 118 - i % 7 * 11, 5, v > 1.6 ? 'r' : 'o', {o: .75})).join('')
      + K.L(X(this.truth(st)), 38, X(this.truth(st)), 130, 'g', {w: 3}) + K.T(X(this.truth(st)), 28, 'điểm thật ' + K.N(this.truth(st)), {z: 13, c: 'g', w: 700})
      + K.T(200, 172, w > 1e6 ? 'có ca không bao giờ xuất hiện trong hồ sơ' : `trọng số lớn nhất ${K.N(st.cap ? Math.min(8, w) : w, 1)} · sai số thường gặp ${K.N(d.rmse)}`, {z: 13, w: 700})
      + [['mu', 'bác sĩ cũ', 205, 'b'], ['pi', 'bác sĩ mới', 247, 'p']].map(a => K.L(130, a[2], 330, a[2], 'l', {w: 4}) + K.T(108, a[2] + 5, a[1], {a: 'end', z: 13, c: a[3]}) + K.T(392, a[2] + 5, K.pc(st[a[0]]), {a: 'end', w: 700}) + h(a[0], 130 + st[a[0]] * 200, a[2], {c: a[3], label: 'Tỉ lệ kê thuốc X của ' + a[1], val: K.pc(st[a[0]])})).join('');
  },
  say(st) { const d = this.stat(st), v = this.truth(st); return st.mu === 0 && st.pi > 0 ? 'Bác sĩ cũ chưa từng kê thuốc X, nên không hồ sơ nào nói về nó. Ước lượng chỉ còn phần của thuốc thường.' : st.mu === st.pi ? 'Hai bác sĩ kê giống nhau, mọi trọng số bằng 1. Lấy trung bình hồ sơ là xong.' : `Trung bình các lời ước lượng là $${K.NM(d.m)}$, điểm thật là $${K.NM(v)}$. ${st.cap ? 'Cắt trọng số làm đám chấm gọn lại nhưng cả đám bị dời đi.' : 'Từng lời ước lượng thì có thể lệch xa.'}`; },
  goals: [
    {ask: 'Kéo để sai số thường gặp xuống dưới $0{,}08$ khi hai bác sĩ kê khác nhau.', ok: st => st.mu !== st.pi && PLAY.olddoctor.stat(st).rmse < .08, say: 'Hai người càng giống nhau, trọng số càng gần 1 và ước lượng càng chắc.'},
    {ask: 'Tạo tình huống mà cả 28 lời ước lượng đều sai về cùng một phía.', ok: st => { const d = PLAY.olddoctor.stat(st), v = PLAY.olddoctor.truth(st); return d.e.every(x => x < v - .05) || d.e.every(x => x > v + .05); }, say: 'Thêm bao nhiêu hồ sơ kiểu này cũng không cứu được. Dữ liệu không chứa câu trả lời.'},
    {ask: 'Đặt bác sĩ cũ 40%, mới 80%, khám 6 lần liên tiếp. Tìm cách đưa sai số xuống dưới $0{,}35$.', ok: st => st.mu === .4 && st.pi === .8 && st.T === 6 && PLAY.olddoctor.stat(st).rmse < .35, say: 'Trọng số là tích của sáu tỉ số nên có ca nặng gấp 64. Cắt bớt thì cả đám lệch thấp đi, đổi lại bớt hẳn những lời nói quá. Cắt tỉ số để đổi nhiễu lấy lệch là ý của V-trace.'}
  ],
  demo: [e => { e.drag('mu', 130 + .75 * 200, 0); }, e => e.drag('mu', 130, 0), e => { e.drag('mu', 210, 0); e.btn('T'); e.btn('T'); e.btn('cap'); }]
};
PLAY.foreverloop = {
  t: 'Chạy mãi, chọn vòng nào?',
  hook: 'Robot giao hàng chạy không có hồi kết. Bấm một vòng để nó rẽ vào đó khi về tới trạm. Vòng dài trả nhiều điểm hơn nhưng lâu hơn. Để ý điểm mỗi phút.',
  L: [2, 5, 9], R: [1, 4, 6.3], dir: [Math.PI, -1.32, -.12], far: [66, 98, 158],
  make: () => ({run: false, t: 0, u: 0, cur: 0, next: 0, pts: 0, g: .95}),
  pos(i, u) { const a = this.dir[i] + (u - .5) * 1.05, r = this.far[i] * Math.sin(Math.PI * u); return [122 + r * Math.cos(a), 138 + r * Math.sin(a)]; },
  val(i, g) { return this.R[i] * g ** (this.L[i] - 1) / (1 - g ** this.L[i]); },
  boss(g) { const v = [0, 1, 2].map(i => this.val(i, g)); return v.indexOf(Math.max(...v)); },
  tick(st, dt) { const s = dt * 5; st.t += s; st.u += s / this.L[st.cur]; if (st.u >= 1) { st.pts += this.R[st.cur]; st.u = (st.u - 1) * this.L[st.cur]; st.cur = st.next; st.u /= this.L[st.cur]; } if (st.t >= 120) st.run = false; },
  press(st, id) { st.next = +id; if (!st.t) st.cur = st.next; },
  drag: {g: (st, x) => { st.g = Math.round(K.clamp((x - 120) / 190 * .49 + .5, .5, .99) * 100) / 100; }},
  btn: [['run', st => st.run ? 'Dừng' : st.t >= 120 ? 'Hết 120 phút' : 'Cho chạy', st => { st.run = !st.run; }, st => st.t < 120], ['zero', 'Đếm lại từ đầu', st => { st.t = 0; st.pts = 0; st.u = 0; st.cur = st.next; }]],
  draw(st, h, zone) {
    const nm = 'ABC', b = this.boss(st.g), p = this.pos(st.cur, st.u), at = [[47, 96], [142, 14], [336, 112]];
    return [0, 1, 2].map(i => K.P(K.seq(41, k => this.pos(i, k / 40)), i === st.next ? 'b' : 'l', {w: i === st.next ? 5 : 3}) + K.T(at[i][0], at[i][1], 'vòng ' + nm[i], {z: 13, w: 700, c: i === st.next ? 'b' : 't'}) + K.T(at[i][0], at[i][1] + 16, `${K.N(this.R[i], 1)} điểm · ${this.L[i]} phút`, {z: 12, c: 'd'})).join('')
      + K.R(110, 126, 24, 24, 's3', {r: 6, s: 'd'}) + K.C(p[0], p[1], 8, 'o') + K.T(395, 170, st.t > 0 ? K.N(st.pts / st.t) : '0', {a: 'end', z: 22, w: 700}) + K.T(395, 188, 'điểm mỗi phút', {a: 'end', z: 12, c: 'd'}) + K.T(395, 206, `sau ${K.N(st.t, 0)} phút`, {a: 'end', z: 12, c: 'd'})
      + K.L(120, 238, 310, 238, 'l', {w: 4}) + K.T(104, 243, 'chiết khấu γ', {a: 'end', z: 13, c: 'd'}) + K.T(328, 243, K.N(st.g), {a: 'start', w: 700}) + K.T(200, 271, `tính theo γ này thì vòng ${nm[b]} có giá trị cao nhất`, {z: 13, w: 700, c: b === 1 ? 'g' : 'o'})
      + zone(0, 30, 80, 78, 104, 'Chọn vòng A', {on: st.next === 0}) + zone(1, 84, 0, 118, 112, 'Chọn vòng B', {on: st.next === 1}) + zone(2, 204, 72, 116, 116, 'Chọn vòng C', {on: st.next === 2}) + h('g', 120 + (st.g - .5) / .49 * 190, 238, {c: 'p', label: 'Hệ số chiết khấu', val: K.N(st.g)});
  },
  say(st) { const v = [0, 1, 2].map(i => K.NM(this.R[i] / this.L[i])), d = [0, 1, 2].map(i => K.NM(this.val(i, st.g), 1)); return st.t < 1 ? `Với $\\gamma=${K.NM(st.g)}$, tổng chiết khấu của ba vòng là $${d[0]}$, $${d[1]}$ và $${d[2]}$.` : `Chạy lâu dài, ba vòng cho $${v[0]}$, $${v[1]}$ và $${v[2]}$ điểm mỗi phút. Tổng điểm thì vòng nào cũng tăng mãi.`; },
  goals: [
    {ask: 'Chạy ít nhất 60 phút với tốc độ từ $0{,}75$ điểm mỗi phút trở lên.', ok: st => st.t >= 60 && st.pts / st.t >= .75, say: 'Vòng B thắng dù mỗi chuyến chỉ được 4 điểm. Vòng C trả nhiều nhất mỗi chuyến, nhưng chia cho 9 phút thì thua.'},
    {ask: 'Kéo $\\gamma$ tới khi phép tính chiết khấu lại chọn vòng A, vòng chậm điểm nhất.', ok: st => PLAY.foreverloop.boss(st.g) === 0, say: 'Khi $\\gamma$ nhỏ, một điểm sau 2 phút đáng hơn bốn điểm sau 5 phút. Bạn đang tối ưu sự nóng ruột, không phải tốc độ dài hạn.'},
    {ask: 'Tìm $\\gamma$ nhỏ nhất mà phép tính chiết khấu vẫn chọn vòng B.', ok: st => PLAY.foreverloop.boss(st.g) === 1 && PLAY.foreverloop.boss(st.g - .01) !== 1, say: 'Từ ngưỡng này trở lên, hai cách tính xếp hạng giống nhau ở bài này. Đổi độ dài các vòng thì ngưỡng cũng đổi.'}
  ],
  demo: [e => { e.press(1); e.btn('run'); e.tick(14); e.btn('run'); }, e => e.drag('g', 160, 0), e => { for (let g = .5; g < .99; g += .01) { e.drag('g', 120 + (g - .5) / .49 * 190, 0); if (PLAY.foreverloop.boss(e.st.g) === 1) break; } }]
};
PLAY.roadbudget = {
  t: 'Chạy nhanh ở đoạn nào thì đáng?',
  hook: 'Sáu đoạn đường. Bấm một đoạn để chạy nhanh: bớt được vài phút nhưng thêm rủi ro. Tổng rủi ro không được quá 10. Bạn tự chọn, rồi thử để một mức giá phạt chọn hộ.',
  g: [5, 4, 6, 2, 7, 2], c: [1, 2, 4, 2.5, 6.5, .5],
  make: () => ({on: [0, 0, 0, 0, 0, 0], eta: 4, auto: false}),
  sum(st) { return [K.sum(this.g.map((v, i) => v * st.on[i])), K.sum(this.c.map((v, i) => v * st.on[i]))]; },
  press(st, id) { st.on[+id] = 1 - st.on[+id]; st.auto = false; },
  drag: {eta: (st, x) => { const p = PLAY.roadbudget; st.eta = Math.round(K.clamp((x - 110) / 220 * 5, 0, 5) * 20) / 20; st.on = p.g.map((v, i) => v > st.eta * p.c[i] ? 1 : 0); st.auto = true; }},
  draw(st, h, zone) {
    const [g, c] = this.sum(st), X = i => 40 + i * 64, Y = i => 72 + 24 * Math.sin(i * 1.25), W = v => v / 16.5 * 300;
    return K.P(K.curve(x => 72 + 24 * Math.sin(x * 1.25), -.6, 5.6, x => 40 + x * 64, y => y, 60), 's3', {w: 34}) + this.g.map((v, i) => K.C(X(i), Y(i), 25, st.on[i] ? 'o' : 's2', {s: st.on[i] ? 'o' : 'l'}) + K.T(X(i), Y(i) - 1, '−' + v, {w: 700, z: 15, c: st.on[i] ? 'var(--sky-deep)' : 't'}) + K.T(X(i), Y(i) + 14, 'phút', {z: 12, c: st.on[i] ? 'var(--sky-deep)' : 'd'}) + K.T(X(i), 142, K.N(this.c[i], 1), {z: 14, w: 700, c: 'r'})).join('') + K.T(200, 18, `bớt được ${g} phút`, {w: 700, z: 17})
      + K.T(200, 160, 'rủi ro của từng đoạn', {z: 12, c: 'd'}) + K.R(50, 176, 300, 16, 's3', {r: 8}) + K.R(50, 176, W(c), 16, c > 10 ? 'r' : 'g', {r: 8}) + K.L(50 + W(10), 170, 50 + W(10), 198, 't', {w: 3}) + K.T(50 + W(10), 212, 'ngân sách 10', {z: 12, c: 'd'}) + K.T(358, 189, K.N(c, 1), {a: 'start', w: 700, c: c > 10 ? 'r' : 't'})
      + K.L(110, 240, 330, 240, 'l', {w: 4}) + K.T(96, 245, 'giá phạt η', {a: 'end', z: 13, c: 'd'}) + K.T(348, 245, st.auto ? K.N(st.eta) : 'tắt', {a: 'start', w: 700}) + K.T(200, 272, st.auto ? 'η đang chọn: đoạn nào phút > η × rủi ro thì chạy nhanh' : 'bạn đang tự chọn', {z: 12, c: 'd'})
      + this.g.map((v, i) => zone(i, X(i) - 27, Y(i) - 27, 54, 54, `Đoạn ${i + 1}: bớt ${v} phút, rủi ro ${K.N(this.c[i], 1)}`, {on: st.on[i]})).join('') + h('eta', 110 + st.eta * 44, 240, {c: 'p', label: 'Giá phạt eta', val: K.N(st.eta)});
  },
  say(st) { const [g, c] = this.sum(st); return st.auto ? `Với $\\eta=${K.NM(st.eta)}$, tổng rủi ro là $${K.NM(c, 1)}$. Kéo $\\eta$ từ từ và để ý: con số này nhảy cóc chứ không trượt.` : c > 10 ? 'Vượt ngân sách rồi. Bỏ bớt đoạn nào mà mỗi đơn vị rủi ro đổi được ít phút nhất?' : c === 10 ? `Tiêu đúng hết ngân sách và bớt được ${g} phút.` : `Còn dư $${K.NM(10 - c, 1)}$ đơn vị rủi ro chưa dùng tới.`; },
  goals: [
    {ask: 'Tự chọn để bớt ít nhất 15 phút mà không vượt ngân sách.', ok: st => { const [g, c] = PLAY.roadbudget.sum(st); return !st.auto && g >= 15 && c <= 10; }, say: 'Bạn đang so phút bớt được trên mỗi đơn vị rủi ro. Đó chính là một mức giá.'},
    {ask: 'Kéo giá phạt $\\eta$ để nó chọn được nhiều phút nhất mà vẫn trong ngân sách.', ok: st => { const [g, c] = PLAY.roadbudget.sum(st); return st.auto && g === 17 && c <= 10; }, say: 'Được 17 phút với rủi ro 7,5. Hạ giá thêm chút nữa thì rủi ro nhảy thẳng lên 14. Không mức giá nào dừng ở 10.'},
    {ask: 'Tự tay chọn để hơn cả mức giá tốt nhất: bớt 19 phút, trong ngân sách.', ok: st => { const [g, c] = PLAY.roadbudget.sum(st); return !st.auto && g >= 19 && c <= 10; }, say: 'Muốn dùng hết ngân sách, bạn phải nhìn vào chính ngân sách. Giá phạt thì không biết con số 10 là gì.'}
  ],
  demo: [e => [0, 1, 2].forEach(i => e.press(i)), e => e.drag('eta', 110 + 1.3 * 44, 0), e => e.press(3)]
};
PLAY.lock8 = {
  t: 'Mở ổ khóa tám vòng',
  hook: 'Mỗi vòng có hai nút, chỉ một nút đúng. Bấm sai là về lại vòng một. Bảng dưới ghi lại những gì bạn đã thử. Mở được khóa trong bao nhiêu lượt?',
  code: ['10110010', '01101001', '11000101', '00111010'],
  make: () => ({at: 0, tries: 1, seen: K.seq(8, () => [0, 0]), k: 0, open: false, best: 0, mt: 0, mw: 0, bad: false}),
  press(st, id) {
    if (st.open) return; const a = +id, good = +this.code[st.k % 4][st.at] === a; st.seen[st.at][a] = good ? 2 : 1; st.bad = !good;
    if (good) { st.at++; st.best = Math.max(st.best, st.at); if (st.at === 8) st.open = true; } else { st.at = 0; st.tries++; }
  },
  btn: [['monkey', 'Cho người bấm bừa thử 100 lượt', st => { const f = K.rng(st.mt * 131 + 9); for (let i = 0; i < 100; i++) { st.mt++; let ok = true; for (let j = 0; j < 8; j++) if (f() < .5) { ok = false; break; } if (ok) st.mw++; } }, st => st.mt < 2000], ['new', 'Đổi mã khóa', st => { Object.assign(st, {at: 0, tries: 1, seen: K.seq(8, () => [0, 0]), k: st.k + 1, open: false, best: 0, bad: false}); }]],
  draw(st, h, zone) {
    const X = i => 40 + i * 46;
    return K.seq(8, i => K.R(X(i) - 19, 14, 38, 38, i < st.at ? 'g' : 's3', {r: 10, s: i === st.at ? 'o' : 'l', sw: i === st.at ? 3 : 1.5, o: i < st.at ? .5 : 1}) + K.T(X(i), 38, i < st.at ? (this.code[st.k % 4][i] === '1' ? '■' : '●') : i + 1, {z: 14, w: 700}) + [0, 1].map(a => { const s = st.seen[i][a], y = 72 + a * 26; return K.R(X(i) - 19, y, 38, 22, s === 2 ? 'g' : s ? 'r' : 'n', {r: 5, s: 'l', o: s ? .45 : 1}) + K.T(X(i), y + 16, s === 2 ? 'đúng' : s ? 'sai' : '?', {z: 12, c: s ? 't' : 'd'}); }).join('')).join('')
      + [0, 1].map(a => { const x = a ? 216 : 84; return K.R(x, 140, 100, 62, 's3', {r: 14, s: st.open ? 'l' : 'b', sw: 2.5}) + K.T(x + 50, 181, a ? '■' : '●', {z: 26, c: 'b'}) + (st.open ? '' : zone(a, x, 140, 100, 62, a ? 'Nút vuông' : 'Nút tròn')); }).join('')
      + K.T(200, 230, st.open ? `mở được ở lượt thứ ${st.tries}` : `lượt thứ ${st.tries} · đang ở vòng ${st.at + 1}`, {w: 700, z: 16, c: st.open ? 'g' : 't'}) + K.T(200, 258, st.mt ? `người bấm bừa: ${st.mt} lượt, mở được ${st.mw} lần` : 'hàng trên của bảng là nút ●, hàng dưới là nút ■', {z: 13, c: 'd'});
  },
  say(st) { return st.open ? `Tám vòng có $2^8=256$ mã, mà bạn chỉ cần ${st.tries} lượt. Mỗi lượt hỏng đều cho bạn một điều chắc chắn.` : st.bad ? 'Sai, về lại vòng một. Nhưng giờ bạn biết chắc nút đúng của vòng vừa hỏng.' : st.at ? 'Tới được đây rồi thì hãy thử nút chưa ai bấm ở vòng này. Đứng lại vòng quen chẳng học thêm gì.' : 'Đi lại đoạn đã biết, rồi thử điều chưa biết ở chỗ xa nhất.'; },
  goals: [
    {ask: 'Đi tới được vòng 5.', ok: st => st.best >= 4, say: 'Bạn dùng những gì đã biết để đi tới chỗ chưa biết. Khám phá sâu là vậy.'},
    {ask: 'Mở khóa trong tối đa 9 lượt.', ok: st => st.open && st.tries <= 9, say: 'Xui nhất cũng chỉ hỏng mỗi vòng một lần, nên 9 lượt luôn đủ, miễn là bạn không thử lại nút đã biết là sai.'},
    {ask: 'Cho người bấm bừa thử ít nhất 500 lượt rồi so với bạn.', ok: st => st.mt >= 500, say: 'Trung bình 256 lượt mới trúng một lần. Thêm một vòng khóa, họ tốn gấp đôi, còn bạn chỉ tốn thêm một lượt.'}
  ],
  demo: [e => { while (e.st.best < 4) e.press(e.st.seen[e.st.at][0] === 1 || e.st.seen[e.st.at][1] === 2 ? 1 : 0); }, e => { while (!e.st.open) e.press(e.st.seen[e.st.at][0] === 1 || e.st.seen[e.st.at][1] === 2 ? 1 : 0); }, e => K.seq(5).forEach(() => e.btn('monkey'))]
};
PLAY.kicks = {
  t: 'Sút trượt cũng là một bài mẫu',
  hook: 'Sân có gió lạ nên bóng không bay thẳng. Kéo chấm ngắm rồi sút. Trượt khung được giao cũng không sao: khung nào bóng bay vào, sổ tay ghi lại cách ngắm vào khung đó.',
  make: () => ({aim: 200, book: K.seq(8, () => 0), shot: null, goal: 4, n: 0, hit: 0, round: 0, first: 0, got: false}),
  land(a) { return K.clamp(a + 62 * Math.sin(a / 58) + 24 * Math.cos(a / 27), 26, 374); },
  slot(x) { return K.clamp(Math.floor((x - 20) / 45), 0, 7); },
  drag: {aim: (st, x) => { st.aim = Math.round(K.clamp(x, 24, 376)); st.shot = null; }},
  press(st, id) { if (st.book[+id]) { st.aim = st.book[+id]; st.shot = null; } },
  btn: [
    ['go', 'Sút', st => { const p = PLAY.kicks, x = p.land(st.aim), s = p.slot(x); st.shot = {a: st.aim, x, s}; if (!st.got) st.n++; if (!st.book[s]) st.book[s] = st.aim; if (s === st.goal && !st.got) { st.got = true; st.hit++; if (st.n === 1 && st.round > 0) st.first++; } }],
    ['new', 'Nhận đề mới', st => { const open = K.seq(8).filter(i => st.book[i] && i !== st.goal); st.goal = open[(st.round * 3 + 1) % open.length]; st.n = 0; st.got = false; st.shot = null; st.round++; }, st => st.book.filter((b, i) => b && i !== st.goal).length >= 3]
  ],
  draw(st, h, zone) {
    const X = i => 20 + i * 45, s = st.shot;
    return K.seq(8, i => K.R(X(i), 24, 43, 46, i === st.goal ? 'o' : st.book[i] ? 'g' : 's3', {r: 6, o: i === st.goal ? .45 : st.book[i] ? .35 : 1, s: i === st.goal ? 'o' : 'l', sw: i === st.goal ? 3 : 1.5}) + K.T(X(i) + 21, 44, i + 1, {w: 700}) + (st.book[i] ? K.T(X(i) + 21, 62, 'đã ghi', {z: 12, c: 'd'}) : '')).join('')
      + K.T(X(st.goal) + 21, 16, 'đích', {z: 13, c: 'o', w: 700}) + K.L(200, 236, K.mix(200, st.aim, .8), K.mix(236, 150, .8), 'p', {da: '5 5', w: 2}) + (s ? K.P(K.seq(25, i => { const u = i / 24, c = K.mix(200, s.a, 1.5); return [(1 - u) ** 2 * 200 + 2 * u * (1 - u) * c + u * u * s.x, 236 - u * 162]; }), 'b', {w: 3}) + K.C(s.x, 74, 8, 'b') : '') + K.C(200, 236, 9, 'b')
      + K.T(200, 268, st.got ? `trúng khung ${st.goal + 1} sau ${st.n} cú` : `đề: khung ${st.goal + 1} · đã sút ${st.n} cú · sổ tay ${st.book.filter(Boolean).length}/8`, {w: 700, c: st.got ? 'g' : 't'})
      + K.seq(8).filter(i => st.book[i]).map(i => zone(i, X(i), 24, 43, 46, `Khung ${i + 1}, mở lại cách ngắm đã ghi`)).join('') + h('aim', st.aim, 150, {c: 'p', label: 'Điểm ngắm', val: 'ngắm ở ' + st.aim});
  },
  say(st) { const s = st.shot; return st.got ? (st.round && st.n === 1 ? 'Trúng ngay cú đầu. Cách ngắm này lấy từ một cú sút hỏng trước đó.' : 'Trúng rồi. Bấm nhận đề mới để xem sổ tay có ích không.') : s ? `Bóng vào khung ${s.s + 1}. Với đề khung ${st.goal + 1} thì đây là cú hỏng, với đề khung ${s.s + 1} thì đây là lời giải.` : 'Bấm vào một khung đã ghi để lấy lại cách ngắm của nó.'; },
  goals: [
    {ask: 'Sút để sổ tay có ít nhất 4 khung khác nhau.', ok: st => st.book.filter(Boolean).length >= 4, say: 'Nếu chỉ tính trúng hay trượt đề được giao, phần lớn các cú ấy cho 0 điểm và không dạy được gì.'},
    {ask: 'Nhận một đề mới và trúng ngay cú đầu tiên.', ok: st => st.first >= 1, say: 'Bạn đã học cách sút vào khung này từ lúc đang nhắm khung khác. HER chỉ làm đúng việc ghi sổ ấy.'},
    {ask: 'Trúng ngay cú đầu ở 3 đề mới.', ok: st => st.first >= 3, say: 'Sổ tay dùng được cho mọi đề vì luật bay của bóng không phụ thuộc bạn đang nhắm khung nào.'}
  ],
  demo: [e => { for (let x = 30; x < 376 && e.st.book.filter(Boolean).length < 4; x += 26) { e.drag('aim', x, 0); e.btn('go'); } }, e => { e.btn('new'); e.press(e.st.goal); e.btn('go'); }, e => K.seq(2).forEach(() => { e.btn('new'); e.press(e.st.goal); e.btn('go'); })]
};

}

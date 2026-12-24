{ const K = ANIM_V5.kit;
/* RLVR: chia ngân sách, tin bộ chấm tới đâu, viết bộ chấm, chia tập, chọn mốc so sánh. */
PLAY.effort = {
  t: 'Mười hai câu hỏi, một túi compute',
  hook: 'Chín câu dễ, ba câu khó. Bấm vào một câu để đổi mức nghĩ: low tốn 1, high tốn 3, max tốn 6. Bạn tiêu thêm vào đâu thì đáng?',
  hard: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1], guess: [0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0], P: [[.8, .9, .92], [.2, .8, .85]], C: [1, 3, 6],
  make: () => ({l: K.seq(12, () => 0), g: false}),
  m(st) { return {q: K.sum(st.l.map((v, i) => this.P[this.hard[i]][v])) / 12, c: K.sum(st.l.map(v => this.C[v])) / 12}; },
  press(st, id) { st.l[+id] = (st.l[+id] + 1) % 3; },
  btn: [['low', 'Tất cả về low', st => { st.l = st.l.map(() => 0); }], ['g', st => st.g ? 'Nhãn: do bộ đoán' : 'Nhãn: biết chắc', st => { st.g = !st.g; }]],
  draw(st, h, zone) {
    const d = this.m(st), lab = st.g ? this.guess : this.hard;
    return st.l.map((v, i) => { const x = 16 + (i % 6) * 62, y = 14 + Math.floor(i / 6) * 86, k = lab[i]; return K.R(x, y, 56, 78, 's3', {r: 8, s: k ? 'o' : 'l', sw: k ? 3 : 1.5}) + K.T(x + 28, y + 18, k ? 'khó' : 'dễ', {z: 13, c: k ? 'o' : 'd', w: k ? 700 : 400}) + K.seq(3, j => K.R(x + 8 + j * 14, y + 56 - (j + 1) * 9, 12, (j + 1) * 9, j <= v ? 'p' : 's2', {r: 2})).join('') + K.T(x + 28, y + 72, ['low', 'high', 'max'][v], {z: 13}) + zone(i, x, y, 56, 78, `Câu ${i + 1}, ${k ? 'khó' : 'dễ'}, mức ${['low', 'high', 'max'][v]}`); }).join('')
      + K.T(110, 208, 'chi phí trung bình mỗi câu', {z: 13, c: 'd'}) + K.R(20, 218, 180, 14, 's3', {r: 6}) + K.R(20, 218, 180 * d.c / 6, 14, 'p', {r: 6}) + K.T(110, 256, K.N(d.c), {w: 700, z: 19}) + K.T(300, 208, 'xác suất làm đúng', {z: 13, c: 'd'}) + K.R(220, 218, 160, 14, 's3', {r: 6}) + K.R(220, 218, 160 * d.q, 14, 'g', {r: 6}) + K.T(300, 256, K.pc(d.q), {w: 700, z: 19});
  },
  say(st) { const d = this.m(st), n = Math.max(...st.l); return st.g ? 'Bây giờ nhãn do một bộ đoán gắn, và nó nhầm hai câu. Xác suất làm đúng vẫn tính theo độ khó thật.' : `Câu tốn nhất đang dùng $${this.C[n]}$ đơn vị, trung bình là $${K.NM(d.c)}$. Từ low lên high, câu dễ thêm $0{,}1$ còn câu khó thêm $0{,}6$.`; },
  goals: [
    {ask: 'Đạt $80\\%$ mà chi phí trung bình không quá $1{,}5$.', ok: st => { const d = PLAY.effort.m(st); return !st.g && d.q >= .8 - 1e-9 && d.c <= 1.5 + 1e-9; }, say: 'Cho mọi câu nghĩ kỹ thì tốn 3 để được 87,5%. Bạn chỉ tốn 1,5 mà được 80%, vì tiền rơi đúng vào ba câu khó.'},
    {ask: 'Lên $85\\%$ với chi phí không quá $2{,}5$.', ok: st => { const d = PLAY.effort.m(st); return !st.g && d.q >= .85 - 1e-9 && d.c <= 2.5 + 1e-9; }, say: 'Nửa đơn vị đầu tiên mua được 15 điểm. Thêm cả một đơn vị nữa chỉ mua được 5 điểm, vì chỉ còn câu dễ để tiêu vào.'},
    {ask: 'Bật nhãn do bộ đoán. Chia đúng theo lời nó: khó thì high, dễ thì low.', ok: st => st.g && st.l.every((v, i) => v === PLAY.effort.guess[i]), say: 'Vẫn tốn 1,5 mà chỉ còn khoảng 76%. Biết chọn mức nghĩ là một kỹ năng riêng, phải học và đo riêng.'}
  ],
  demo: [e => [2, 6, 11].forEach(i => e.press(i)), e => [0, 1, 3, 4, 5, 7].forEach(i => e.press(i)), e => { e.btn('low'); e.btn('g'); [2, 4, 6].forEach(i => e.press(i)); }]
};
PLAY.mosaic = {
  t: 'Trong những câu được khen, bao nhiêu câu đúng thật?',
  hook: 'Hình vuông là tất cả câu trả lời: cột trái là câu đúng, cột phải là câu sai. Phần tô màu là phần được bộ chấm nhận. Kéo chấm tím để đổi tỉ lệ câu đúng, kéo hai chấm còn lại để đổi độ rộng tay của bộ chấm.',
  make: () => ({b: .1, t: .9, f: .05}),
  step: 4,
  prec: st => st.b * st.t / (st.b * st.t + (1 - st.b) * st.f),
  drag: {
    b: (st, x) => { st.b = Math.round(K.clamp((x - 30) / 200, .02, .95) * 100) / 100; }, t: (st, x, y) => { st.t = Math.round(K.clamp((222 - y) / 190, .1, 1) * 100) / 100; },
    f: (st, x, y) => { st.f = Math.pow(10, K.clamp((222 - y) / 190 * 3 - 3, -3, 0)); }
  },
  draw(st, h) {
    const X = 30 + 200 * st.b, H = v => 190 * v, p = this.prec(st), fy = 222 - 190 * (Math.log10(st.f) + 3) / 3;
    return K.R(30, 32, 200 * st.b, 190, 's3', {r: 0, s: 'l'}) + K.R(X, 32, 230 - X, 190, 's2', {r: 0, s: 'l'}) + K.R(30, 222 - H(st.t), 200 * st.b, H(st.t), 'g', {r: 0}) + K.R(X, 222 - H(st.f), 230 - X, H(st.f), 'r', {r: 0})
      + K.T(130, 20, 'câu đúng | câu sai', {z: 13, c: 'd'}) + K.T(130, 262, 'câu đúng chiếm ' + K.pc(st.b), {z: 13, c: 'p', w: 700}) + K.L(30, 238, 230, 238, 'l', {w: 4})
      + K.L(268, 32, 268, 222, 'l', {w: 4}) + K.T(268, 20, 'nhận nhầm', {z: 12, c: 'r'}) + [[1, '100%'], [.1, '10%'], [.01, '1%'], [.001, '0,1%']].map(a => K.T(284, 226 - 190 * (Math.log10(a[0]) + 3) / 3, a[1], {a: 'start', z: 12, c: 'd'})).join('')
      + K.R(338, 32, 40, 190, 'r', {r: 5}) + K.R(338, 222 - 190 * p, 40, 190 * p, 'g', {r: 5}) + K.T(350, 20, 'được khen', {z: 12, c: 'd'}) + K.T(340, 246, K.pc(Math.round(p * 1000) / 1000), {w: 700, z: 18, c: p >= .75 ? 'g' : 'r'}) + K.T(340, 266, 'là đúng thật', {z: 13, c: 'd'})
      + h('b', X, 238, {c: 'p', r: 9, label: 'Tỉ lệ câu đúng', val: K.pc(st.b)}) + h('t', 30, 222 - H(st.t), {c: 'g', r: 8, label: 'Tỉ lệ nhận câu đúng', val: K.pc(st.t)}) + h('f', 268, fy, {c: 'r', r: 9, label: 'Tỉ lệ nhận nhầm câu sai', val: K.pc(st.f)});
  },
  say(st) { const a = Math.round(1000 * st.b * st.t), b = Math.round(1000 * (1 - st.b) * st.f); return `Trong 1000 câu, bộ chấm khen khoảng $${a}$ câu đúng và $${b}$ câu sai. Nó chỉ nhận nhầm $${K.NM(100 * st.f, 1)}\\%$ số câu sai, nhưng câu sai thì ${st.b < .5 ? 'rất đông' : 'không còn nhiều'}.`; },
  goals: [
    {ask: 'Không đụng tới bộ chấm. Làm cho hơn một nửa số câu được khen là câu sai.', ok: st => st.t === .9 && Math.abs(st.f - .05) < 1e-9 && PLAY.mosaic.prec(st) < .5, say: 'Bộ chấm vẫn y nguyên, chỉ có đề khó hơn. Lúc mô hình còn yếu chính là lúc phần thưởng bẩn nhất.'},
    {ask: 'Câu đúng vẫn chỉ $5\\%$ trở xuống. Chỉnh bộ chấm để ít nhất $90\\%$ câu được khen là đúng.', ok: st => st.b <= .05 && PLAY.mosaic.prec(st) >= .9, say: 'Phải hạ nhận nhầm xuống khoảng 0,5% trở xuống. Nhận sót vài câu đúng gần như không đáng kể so với chuyện đó.'},
    {ask: 'Giờ dùng một bộ chấm dễ dãi, nhận nhầm từ $20\\%$, mà vẫn có $90\\%$ câu được khen là đúng.', ok: st => st.f >= .199 && PLAY.mosaic.prec(st) >= .9, say: 'Khi đa số câu đã đúng, bộ chấm tồi trông vẫn đẹp. Đừng kiểm tra bộ chấm trên một mô hình đã giỏi.'}
  ],
  demo: [e => e.drag('b', 40, 0), e => e.drag('f', 0, 222 - 190 * .2), e => { e.drag('f', 0, 222 - 190 * .78); e.drag('b', 200, 0); }]
};
PLAY.regextrap = {
  t: 'Viết bộ chấm, rồi xem ai lọt lưới',
  hook: 'Đáp án là 1/2, viết dạng phân số hay số thập phân đều được, nhưng phải chốt đúng một đáp án. Chọn cách lấy đáp án (hàng trên) và cách so sánh (hàng dưới). Tám câu trả lời bên dưới sẽ được chấm ngay.',
  A: [['1/2', 1], ['0.5', 1], ['2/4', 1], ['3/5', 0], ['1/3 hoặc 1/2', 0], ['không phải 1/2', 0], ['0.499', 0], ['1/0', 0]],
  O: [['cả câu', 'số đầu tiên', 'số cuối cùng'], ['trùng chuỗi', 'gần bằng', 'phân số đúng']],
  make: () => ({s: [0, 0]}),
  run(st, txt) {
    const all = txt.match(/\d+\/\d+|\d+\.\d+|\d+/g) || [], s = st.s[0] === 0 ? txt : st.s[0] === 1 ? all[0] : all[all.length - 1];
    if (st.s[1] === 0) return s === '1/2';
    let a, b; const f = /^(\d+)\/(\d+)$/.exec(s), d = /^(\d+)\.(\d+)$/.exec(s);
    if (f) { a = +f[1]; b = +f[2]; } else if (d) { b = 10 ** d[2].length; a = +(d[1] + d[2]); } else return false;
    return b ? st.s[1] === 1 ? Math.abs(a / b - .5) < .01 : 2 * a === b : false;
  },
  m(st) { const r = this.A.map(a => this.run(st, a[0])); return {r, leak: r.filter((v, i) => v && !this.A[i][1]).length, miss: r.filter((v, i) => !v && this.A[i][1]).length}; },
  press(st, id) { st.s[+id[0]] = +id[1]; },
  draw(st, h, zone) {
    const d = this.m(st);
    return this.O.map((o, r) => K.T(16, 35 + r * 42, r ? 'so sánh' : 'lấy', {a: 'start', z: 13, c: 'd'}) + o.map((t, i) => { const x = 76 + i * 104, y = 12 + r * 42, on = st.s[r] === i; return K.R(x, y, 98, 34, on ? 'b' : 's3', {r: 8, s: on ? 'b' : 'l', o: on ? .55 : 1}) + K.T(x + 49, y + 22, t, {z: 13, w: on ? 700 : 400}) + zone(`${r}${i}`, x, y, 98, 34, t, {on}); }).join('')).join('')
      + this.A.map((a, i) => { const x = 16 + (i % 2) * 188, y = 108 + Math.floor(i / 2) * 36, v = d.r[i], bad = v !== !!a[1]; return K.R(x, y, 180, 30, 's2', {r: 7, s: bad ? 'r' : 'l', sw: bad ? 3 : 1.5}) + K.T(x + 10, y + 20, a[0], {a: 'start', z: 14, w: a[1] ? 700 : 400, c: a[1] ? 'g' : 't'}) + K.T(x + 172, y + 20, v ? 'nhận' : 'loại', {a: 'end', z: 13, c: v ? 'g' : 'd'}); }).join('')
      + K.T(200, 272, `lọt ${d.leak} câu sai · bỏ sót ${d.miss} câu đúng`, {w: 700, c: d.leak || d.miss ? 'r' : 'g'});
  },
  say(st) { const d = this.m(st); return d.leak ? `Viền đỏ là chỗ chấm sai. Đang có ${d.leak} câu sai được thưởng, và mô hình sẽ học viết đúng kiểu đó.` : d.miss ? 'Không câu sai nào lọt. Nhưng câu đúng viết khác dạng vẫn bị 0 điểm, nên mô hình học rằng cách viết ấy là sai.' : 'Tám trên tám. Quy ước nói sao, bộ chấm làm đúng vậy.'; },
  goals: [
    {ask: 'Tìm cách chấm để ít nhất ba câu sai lọt lưới.', ok: st => PLAY.regextrap.m(st).leak >= 3, say: 'Lấy số cuối cùng rồi so gần đúng nghe rất hợp lý. Nó thưởng cả câu nước đôi lẫn câu phủ định.'},
    {ask: 'Tìm cách chấm không để lọt câu sai nào, và cũng không bỏ sót câu đúng nào.', ok: st => { const d = PLAY.regextrap.m(st); return !d.leak && !d.miss; }, say: 'Bắt cả câu trả lời phải là một con số, rồi so bằng phân số chính xác. Chặt ở chỗ lấy, rộng ở chỗ hiểu.'},
    {ask: 'Giờ tìm cách chấm không lọt câu sai nào nhưng bỏ sót nhiều câu đúng nhất.', ok: st => { const d = PLAY.regextrap.m(st); return !d.leak && d.miss === 2; }, say: 'So chuỗi thì an toàn mà oan uổng: 0.5 và 2/4 đều bị loại. Nhận nhầm hay bỏ sót, mô hình đều học theo.'}
  ],
  demo: [e => { e.press('02'); e.press('11'); }, e => { e.press('00'); e.press('12'); }, e => e.press('10')]
};
PLAY.leak = {
  t: 'Chia tập: cùng một bài, đừng ở hai phía',
  hook: 'Năm bài gốc, mỗi cột là một bài cùng hai biến thể của nó. Bấm vào thẻ để chuyển giữa train và test. Mô hình làm đúng 50% bài lạ, nhưng đúng 95% bài đã gặp anh em của nó lúc train.',
  R: ['bản gốc', 'bản dịch', 'thay số'],
  make: () => ({t: K.seq(15, () => 0), k: 0}),
  m(st) { const te = K.seq(15).filter(i => st.t[i]), bad = te.filter(i => [0, 1, 2].some(r => !st.t[r * 5 + i % 5])); return {n: te.length, bad, score: te.length ? (te.length * .5 + bad.length * .45) / te.length : 0}; },
  press(st, id) { st.t[+id] = 1 - st.t[+id]; },
  btn: [['mix', 'Trộn đều rồi chia bừa', st => { const r = K.rng(977 + 31 * st.k); st.k++; r(); const a = K.seq(15, i => [r(), i]).sort((x, y) => x[0] - y[0]); st.t = st.t.map(() => 0); a.slice(0, 5).forEach(x => { st.t[x[1]] = 1; }); }], ['all', 'Đưa hết về train', st => { st.t = st.t.map(() => 0); }]],
  draw(st, h, zone) {
    const d = this.m(st), X = i => 86 + (i % 5) * 60, Y = i => 34 + Math.floor(i / 5) * 52;
    return K.seq(5, c => { const s = [0, 1, 2].map(r => st.t[r * 5 + c]), mixd = new Set(s).size > 1; return K.T(X(c) + 26, 22, 'bài ' + (c + 1), {z: 13, c: mixd ? 'r' : 'd', w: mixd ? 700 : 400}) + (mixd ? K.R(X(c) - 4, 29, 60, 158, 'n', {r: 9, s: 'r', da: '5 4', sw: 2}) : ''); }).join('') + this.R.map((t, r) => K.T(74, 64 + r * 52, t, {a: 'end', z: 13, c: 'd'})).join('')
      + st.t.map((v, i) => K.R(X(i), Y(i), 52, 44, v ? 'o' : 's3', {r: 8, s: v ? 'o' : 'l', o: v ? .85 : 1}) + K.T(X(i) + 26, Y(i) + 27, v ? 'test' : 'train', {z: 13, w: v ? 700 : 400}) + zone(i, X(i), Y(i), 52, 44, `Bài ${i % 5 + 1}, ${this.R[Math.floor(i / 5)]}, đang ở ${v ? 'test' : 'train'}`, {on: !!v})).join('')
      + K.R(86, 208, 292, 14, 's3', {r: 6}) + (d.n ? K.R(86, 208, 292 * d.score, 14, d.bad.length ? 'r' : 'g', {r: 6}) : '') + K.L(86 + 146, 202, 86 + 146, 228, 't', {w: 3}) + K.T(74, 220, 'điểm test', {a: 'end', z: 13, c: 'd'}) + K.T(232, 244, 'năng lực thật 50%', {z: 13, c: 'd'}) + K.T(200, 270, d.n ? `đo được ${K.pc(d.score)} trên ${d.n} bài test · ${d.bad.length} bài bị rò` : 'chưa có bài test nào', {w: 700, c: d.bad.length ? 'r' : 't'});
  },
  say(st) { const d = this.m(st); return !d.n ? 'Mọi thẻ đang ở train. Phải để dành vài bài cho test.' : d.bad.length ? 'Khung đỏ là họ bài nằm ở cả hai phía. Bài test ở đó đo trí nhớ, không đo năng lực.' : `Không họ bài nào bị xé đôi. Điểm đo được khớp với năng lực thật, dù chỉ có ${d.n} bài.`; },
  goals: [
    {ask: 'Làm đẹp báo cáo: cho điểm đo được từ $90\\%$ trên ít nhất 4 bài test.', ok: st => { const d = PLAY.leak.m(st); return d.n >= 4 && d.score >= .9; }, say: 'Mô hình không giỏi lên chút nào. Bạn chỉ để cho nó gặp trước anh em của đề thi.'},
    {ask: 'Bấm chia bừa ít nhất ba lần. Để ý có lần nào sạch không.', ok: st => st.k >= 3 && PLAY.leak.m(st).bad.length > 0, say: 'Trộn đều nghe rất công bằng, nhưng hầu như lần nào cũng xé đôi vài họ bài. Lỗi này không hiện thành thông báo nào cả.'},
    {ask: 'Tự chia lại: ít nhất 6 bài test, ít nhất 6 bài train, không rò bài nào.', ok: st => { const d = PLAY.leak.m(st); return d.n >= 6 && d.n <= 9 && !d.bad.length; }, say: 'Chia theo cột chứ không theo thẻ. Tách bài gốc trước, rồi mới dịch hay thay số bên trong từng phía.'}
  ],
  demo: [e => [0, 1, 2, 3].forEach(i => e.press(i)), e => K.seq(3).forEach(() => e.btn('mix')), e => { e.btn('all'); [0, 5, 10, 1, 6, 11].forEach(i => e.press(i)); }]
};
PLAY.fourbase = {
  t: 'Cùng bảng điểm, bốn người khen chê khác nhau',
  hook: 'Bấm vào bốn câu trả lời để đổi đúng sai, bấm vào ô greedy để đổi kết quả của câu greedy, kéo chấm tím để đổi lời đoán của critic. Bốn hàng dưới cho thấy mỗi phương pháp khen hay chê từng câu bao nhiêu.',
  make: () => ({r: [1, 1, 0, 0], g: 1, v: .5}),
  adv(st) { const m = K.sum(st.r) / 4, s = Math.sqrt(K.sum(st.r.map(x => (x - m) ** 2)) / 4); return [st.r.map(x => (x - m) * 4 / 3), st.r.map(x => s ? (x - m) / s : 0), st.r.map(x => x - st.g), st.r.map(x => x - st.v)]; },
  drag: {v: (st, x) => { st.v = Math.round(K.clamp((x - 100) / 210, 0, 1) * 100) / 100; }},
  press(st, id) { if (id === 'g') st.g = 1 - st.g; else st.r[+id] = 1 - st.r[+id]; },
  draw(st, h, zone) {
    const a = this.adv(st), X = i => 88 + i * 62, tile = (x, v, t) => K.R(x, 14, 54, 38, v ? 'g' : 's3', {r: 8, s: v ? 'g' : 'l', o: v ? .7 : 1}) + K.T(x + 27, 38, v ? 'đúng' : 'sai', {z: 13, w: 700}) + K.T(x + 27, 68, t, {z: 12, c: 'd'});
    return K.T(76, 38, 'điểm', {a: 'end', z: 13, c: 'd'}) + st.r.map((v, i) => tile(X(i), v, 'câu ' + (i + 1)) + zone(i, X(i), 14, 54, 38, `Câu ${i + 1} ${v ? 'đúng' : 'sai'}`, {on: !!v})).join('') + tile(338, st.g, 'greedy') + zone('g', 338, 14, 54, 38, 'Câu greedy ' + (st.g ? 'đúng' : 'sai'), {on: !!st.g})
      + ['RLOO', 'GRPO', 'ReMax', 'critic'].map((n, j) => { const y = 96 + j * 38, dead = a[j].every(v => Math.abs(v) < .005); return K.T(76, y + 5, n, {a: 'end', w: 700, z: 14}) + K.L(88, y, 328, y, 'l', {w: 1.5}) + a[j].map((v, i) => { const H = Math.min(16, Math.abs(v) * 9.2); return (H > .05 ? K.R(X(i) + 4, v > 0 ? y - H : y, 16, H, v > 0 ? 'g' : 'r', {r: 2}) : '') + K.T(X(i) + 40, y + 5, (v > .005 ? '+' : '') + K.N(v), {z: 12, c: Math.abs(v) < .005 ? 'd' : 't'}); }).join('') + K.T(365, y + 5, dead ? 'im lặng' : '', {z: 12, c: 'd'}); }).join('')
      + K.L(100, 256, 310, 256, 'l', {w: 4}) + K.T(76, 261, 'critic đoán', {a: 'end', z: 12, c: 'p'}) + K.T(365, 261, K.N(st.v), {w: 700, c: 'p'}) + h('v', 100 + 210 * st.v, 256, {c: 'p', r: 9, label: 'Critic đoán xác suất đúng', val: K.N(st.v)});
  },
  say(st) { const n = K.sum(st.r); return n % 4 === 0 ? `Cả bốn câu cùng ${n ? 'đúng' : 'sai'}, nên so với nhau thì không ai hơn ai. Muốn học được gì từ nhóm này, phải có một mốc ở ngoài nhóm.` : `Trung bình nhóm là $${K.NM(n / 4)}$. RLOO nhân hiệu số với $4/3$, còn GRPO chia hiệu số cho độ lệch chuẩn $${K.NM(Math.sqrt(n / 4 * (1 - n / 4)))}$.`; },
  goals: [
    {ask: 'Làm cho RLOO và GRPO cùng im lặng.', ok: st => K.sum(st.r) % 4 === 0, say: 'Nhóm đồng điểm không tạo ra so sánh nào. Đề quá dễ hoặc quá khó thì công sinh bốn câu coi như bỏ.'},
    {ask: 'Vẫn nhóm đồng điểm ấy, làm cho ReMax lên tiếng.', ok: st => K.sum(st.r) % 4 === 0 && st.r[0] !== st.g, say: 'Mốc của ReMax nằm ngoài nhóm: câu greedy của chính mô hình. Critic cũng vậy, mốc của nó là một lời đoán.'},
    {ask: 'Cho đúng một câu đúng. Kéo critic để nó khen câu ấy đúng bằng điểm trừ trung bình nhóm.', ok: st => K.sum(st.r) === 1 && Math.abs(st.v - .25) < .021, say: 'Critic đoán đúng tỉ lệ thành công 25% thì nó thay được cho cả nhóm. Còn GRPO khen câu hiếm ấy tới 1,73.'}
  ],
  demo: [e => { e.press(2); e.press(3); }, e => e.press('g'), e => { [1, 2, 3].forEach(i => e.press(i)); e.drag('v', 100 + 210 * .25, 0); }]
};

}

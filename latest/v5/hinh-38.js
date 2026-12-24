{ const K = ANIM_V5.kit;
/* Các bài báo về chưng cất: ngưỡng chặn, skew KL, lời giảng vừa sức, đi gần nhà, cân hai teacher. */
PLAY.clipduel = {
  t: 'Hai teacher kéo co trên một logit',
  hook: 'Student đang phân vân 50/50 giữa A và B. Kéo hai chấm trên cùng để đổi ý hai teacher, kéo chấm tím để đổi ngưỡng chặn $c$. Thanh dưới cùng cho biết phe nào thắng.',
  make: () => ({q: [.9, .01], c: 4.2, bin: false}),
  w: [.6, .4], L0: 96, L1: 324,
  force(st) {
    const cut = a => st.bin ? Math.sign(a) : st.c > 4 ? a : K.clamp(a, -st.c, st.c);
    const f = st.q.map((q, i) => { const a = Math.log(q / .5), b = Math.log((1 - q) / .5); return this.w[i] * .25 * (cut(a) - cut(b)); });
    return {f, net: f[0] + f[1], cut: !st.bin && st.c <= 4 && st.q.some(q => Math.max(Math.abs(Math.log(q / .5)), Math.abs(Math.log((1 - q) / .5))) > st.c)};
  },
  put: x => K.sig(K.clamp((x - 210) / 22, -5.2, 5.2)),
  drag: {
    a: (st, x) => { st.q[0] = PLAY.clipduel.put(x); }, b: (st, x) => { st.q[1] = PLAY.clipduel.put(x); },
    c: (st, x) => { st.c = Math.round(K.clamp((x - 130) / 200 * 4.2, .2, 4.2) * 20) / 20; }
  },
  btn: [['bin', st => st.bin ? 'Đang chỉ giữ dấu' : 'Đang giữ độ lớn', st => { st.bin = !st.bin; }]],
  draw(st, h) {
    const d = this.force(st), X = q => 210 + 22 * Math.log(q / (1 - q)), z = 330, end = v => 210 + K.clamp(v * z, -150, 150);
    const row = (y, i, c, n) => K.L(this.L0, y, this.L1, y, 'l', {w: 4}) + K.L(210, y - 6, 210, y + 6, 'd', {w: 1.5}) + K.T(82, y + 5, n, {a: 'end', z: 13, c}) + K.T(392, y + 5, K.pc(st.q[i]) , {a: 'end', z: 13, w: 700});
    const arm = (y, v, c) => Math.abs(v) < .003 ? K.C(210, y, 3, c) : K.L(210, y, end(v), y, c, {w: 7}) + K.T(end(v) + (v > 0 ? 8 : -8), y + 5, K.N(Math.abs(v)), {a: v > 0 ? 'start' : 'end', z: 13, c});
    return K.T(210, 18, 'xác suất teacher cho A', {c: 'd', z: 12}) + row(38, 0, 'b', 'thầy 1 (60%)') + row(74, 1, 'o', 'thầy 2 (40%)')
      + K.L(210, 100, 210, 206, 'l', {da: '4 4'}) + K.T(20, 114, '← về B', {a: 'start', c: 'd', z: 13}) + K.T(392, 114, 'về A →', {a: 'end', c: 'd', z: 13}) + arm(126, d.f[0], 'b') + arm(150, d.f[1], 'o')
      + (Math.abs(d.net) < .002 ? K.C(210, 186, 6, 'd') : K.L(210, 186, end(d.net) + Math.sign(d.net) * 10, 186, d.net > 0 ? 'g' : 'r', {w: 9})) + K.T(d.net > 0 ? 200 : 220, 191, d.net > 0 ? 'A thắng' : 'B thắng', {a: d.net > 0 ? 'end' : 'start', w: 700, c: d.net > 0 ? 'g' : 'r'})
      + K.L(130, 246, 330, 246, 'l', {w: 4, o: st.bin ? .3 : 1}) + K.T(118, 251, 'ngưỡng c', {a: 'end', z: 13, c: 'd'}) + K.T(392, 251, st.bin ? 'chỉ dấu' : st.c > 4 ? 'tắt' : K.N(st.c), {a: 'end', w: 700, z: 13})
      + h('c', 130 + st.c / 4.2 * 200, 246, {c: 'p', r: 9, label: 'Ngưỡng chặn c', val: st.c > 4 ? 'không chặn' : K.N(st.c)}) + h('a', X(st.q[0]), 38, {c: 'b', r: 9, label: 'Teacher 1 cho A', val: K.pc(st.q[0])}) + h('b', X(st.q[1]), 74, {c: 'o', r: 9, label: 'Teacher 2 cho A', val: K.pc(st.q[1])});
  },
  say(st) { const d = this.force(st); return `Lực của hai teacher là $${K.NM(d.f[0], 3)}$ và $${K.NM(d.f[1], 3)}$, cộng lại $${K.NM(d.net, 3)}$. ${st.bin ? 'Mỗi teacher chỉ còn được nói tăng hay giảm, nên phe nặng phiếu hơn thắng.' : d.cut ? 'Có điểm đang bị cắt ở ngưỡng.' : st.c > 4 ? 'Chưa chặn gì cả.' : 'Chưa điểm nào chạm ngưỡng.'}`; },
  goals: [
    {ask: 'Giữ nguyên hai teacher. Chỉ kéo ngưỡng $c$ để phe A thắng.', ok: st => !st.bin && st.q[0] > .89 && st.q[0] < .91 && st.q[1] < .011 && PLAY.clipduel.force(st).net > .01, say: 'Không điểm nào đổi dấu, vậy mà hướng học quay ngược. Chặn là chọn nghe ai bao nhiêu, không phải chỉ đi chậm lại.'},
    {ask: 'Bật chế độ chỉ giữ dấu, rồi cho thầy 2 phản đối gay gắt hết mức (A dưới $0{,}8\\%$).', ok: st => st.bin && st.q[1] < .008 && st.q[0] > .5, say: 'Thầy 2 hét to tới đâu lực cũng vậy. Khi chỉ còn dấu, độ gay gắt không được đếm nữa.'},
    {ask: 'Quay về giữ độ lớn, để $c$ từ 1 trở xuống. Chỉnh hai teacher khác 50% mà không điểm nào bị cắt.', ok: st => !st.bin && st.c <= 1 && !PLAY.clipduel.force(st).cut && st.q.every(q => Math.abs(q - .5) > .05), say: 'Khi hai teacher chỉ lệch vừa phải, chặn hay không cho cùng một gradient. Ngưỡng chỉ lên tiếng ở phần đuôi.'}
  ],
  demo: [e => e.drag('c', 130 + 200 / 4.2, 0), e => { e.btn('bin'); e.drag('b', 91, 0); }, e => { e.btn('bin'); e.drag('a', 235, 0); e.drag('b', 185, 0); }]
};
PLAY.skewcap = {
  t: 'Hạ trần cho loss, rồi tìm lực đẩy đã mất',
  hook: 'Teacher cho token này xác suất 0,8. Kéo chấm xanh để đổi xác suất của student, kéo chấm tím để nâng hay hạ mức trần. Hình dưới là lực kéo student về phía token ấy.',
  make: () => ({q: .2, cap: 2.303}),
  p: .8,
  at(st, q) {
    const p = this.p, a = Math.exp(-st.cap), m = a * p + (1 - a) * q, n = a * (1 - p) + (1 - a) * (1 - q), kl = (x, y) => p * Math.log(p / x) + (1 - p) * Math.log((1 - p) / y);
    return {a, f: kl(q, 1 - q), s: kl(m, n), gf: p - q, gs: (1 - a) * q * (1 - q) * (p / m - (1 - p) / n)};
  },
  X: q => 48 + (Math.log10(q) + 4) / 4 * 300,
  drag: {
    q: (st, x) => { st.q = Math.pow(10, K.clamp((x - 48) / 300 * 4 - 4, -4, -.12)); },
    cap: (st, x, y) => { st.cap = K.clamp((132 - y) / 15.5, .15, 6.9); }
  },
  draw(st, h) {
    const d = this.at(st, st.q), Y = v => 132 - v * 15.5, Z = v => 256 - v * 95, qs = K.seq(61, i => Math.pow(10, -4 + i / 60 * 3.88)), line = (k, F, c, o) => K.P(qs.map(q => [this.X(q), F(Math.max(0, this.at(st, q)[k]))]), c, o), x = this.X(st.q);
    return K.L(48, 132, 352, 132, 'd', {w: 1.5}) + K.L(48, 256, 352, 256, 'd', {w: 1.5}) + K.T(170, 24, 'loss', {z: 13, c: 'd'}) + K.T(200, 156, 'lực kéo về phía token', {z: 13, c: 'd'})
      + K.L(48, Y(st.cap), 352, Y(st.cap), 'p', {da: '5 4', w: 1.5}) + line('f', Y, 'b') + line('s', Y, 'o') + line('gf', Z, 'b') + line('gs', Z, 'o') + K.L(x, 30, x, 256, 'l', {da: '3 4'})
      + K.C(x, Y(d.s), 5, 'o') + K.C(x, Z(Math.max(0, d.gf)), 5, 'b') + K.C(x, Z(Math.max(0, d.gs)), 5, 'o') + K.T(240, 24, 'forward', {c: 'b', z: 13}) + K.T(300, 24, 'skew', {c: 'o', z: 13})
      + K.T(48, 274, '0,0001', {z: 12, c: 'd'}) + K.T(200, 274, 'xác suất student cho token', {z: 12, c: 'd'}) + K.T(348, 274, '1', {z: 12, c: 'd'})
      + h('cap', 372, Y(st.cap), {c: 'p', r: 9, label: 'Mức trần của loss', val: K.N(st.cap)}) + h('q', x, Y(d.f), {c: 'b', r: 9, label: 'Xác suất của student', val: K.N(st.q, 4)});
  },
  say(st) { const d = this.at(st, st.q); return `Trần $-\\ln\\alpha=${K.NM(st.cap)}$ ứng với $\\alpha=${K.NM(d.a, 4)}$. Ở đây forward KL là $${K.NM(d.f)}$, skew KL là $${K.NM(d.s)}$. Lực kéo lần lượt là $${K.NM(d.gf, 3)}$ và $${K.NM(d.gs, 3)}$.`; },
  goals: [
    {ask: 'Tìm chỗ forward KL vượt 5 mà skew KL vẫn dưới 2.', ok: st => { const d = PLAY.skewcap.at(st, st.q); return d.f > 5 && d.s < 2; }, say: 'Loss đã có trần. Giờ nhìn hình dưới: lực cam ở đúng chỗ đó gần như bằng 0.'},
    {ask: 'Giữ student ở mức $0{,}01$ trở xuống. Đổi trần để lực cam được ít nhất một nửa lực xanh.', ok: st => { const d = PLAY.skewcap.at(st, st.q); return st.q <= .0101 && d.gs >= d.gf / 2; }, say: 'Muốn lấy lại lực thì phải nâng trần lên rất cao, tức là gần bỏ luôn phép sửa. Đó là hóa đơn của skew KL.'},
    {ask: 'Đưa $\\alpha$ về từ $0{,}1$ trở lên. Kéo student tới chỗ lực cam đạt ít nhất $80\\%$ lực xanh.', ok: st => { const d = PLAY.skewcap.at(st, st.q); return d.a >= .0999 && d.gf > .05 && d.gs >= .8 * d.gf; }, say: 'Khi student đã biết token ấy tương đối, hai loss dạy gần như nhau. Chúng chỉ khác nhau ở những token bị bỏ quên.'}
  ],
  demo: [e => e.drag('q', 100, 0), e => { e.drag('q', 197, 0); e.drag('cap', 0, 132 - 5 * 15.5); }, e => { e.drag('cap', 0, 132 - 2.2 * 15.5); e.drag('q', 328, 0); }]
};
PLAY.ladder = {
  t: 'Bắc thang cho vừa chân trò',
  hook: 'Lời giảng phải đưa trò từ đề bài lên tới đáp số qua bốn bậc. Kéo ba bậc giữa lên xuống. Độ cao mỗi bậc là mức bất ngờ của câu ấy với trò.',
  top: 4.6,
  make: () => ({y: [.4, .8, 1.2], fill: 0}),
  tween: ['y'],
  m(st) { const s = [0, ...st.y, this.top], d = K.seq(4, i => Math.max(0, s[i + 1] - s[i])), T = 4 + st.fill; return {d, max: Math.max(...d), avg: K.sum(d) / T, g: Math.exp(-.5 * Math.log((K.sum(d.map(x => Math.exp(2 * x))) + st.fill) / T))}; },
  drag: Object.fromEntries([0, 1, 2].map(i => ['s' + i, (st, x, y) => { st.y[i] = K.clamp((205 - y) / 36, 0, 4.6); }])),
  btn: [['add', 'Rắc 5 câu thừa', st => { st.fill += 5; }, st => st.fill < 20], ['del', 'Bỏ hết câu thừa', st => { st.fill = 0; }, st => st.fill > 0]],
  draw(st, h) {
    const d = this.m(st), s = [0, ...st.y, this.top], X = i => 24 + i * 74, Y = v => 205 - v * 36, bad = d.d.indexOf(d.max);
    const meter = (x, n, v, c) => K.T(x, 240, n, {z: 12, c: 'd'}) + K.T(x, 262, K.N(v), {w: 700, z: 17, c});
    return s.map((v, i) => K.R(X(i), Y(v), 70, 212 - Y(v), i === 4 ? 'g' : 's3', {r: 3, o: i === 4 ? .5 : 1, s: i === 4 ? 'g' : 'l'})).join('') + d.d.map((v, i) => v > .05 ? K.L(X(i + 1) - 4, Y(s[i]), X(i + 1) - 4, Y(s[i + 1]), i === bad ? 'r' : 'd', {w: i === bad ? 5 : 2}) : '').join('')
      + K.T(X(0) + 35, 197, 'đề bài', {z: 13}) + K.T(X(4) + 35, 62, 'đáp số', {z: 13, w: 700}) + K.T(24, 28, st.fill ? `thêm ${st.fill} câu thừa, câu nào cũng dễ đoán` : 'chưa có câu thừa nào', {a: 'start', z: 13, c: 'd'})
      + K.seq(st.fill, i => K.C(28 + i * 11, 42, 3.5, 'd')).join('') + meter(76, 'bậc cao nhất', d.max, 'r') + meter(200, 'trung bình mỗi câu', d.avg, 't') + meter(322, 'điểm G', d.g, 'p')
      + st.y.map((v, i) => h('s' + i, X(i + 1) + 35, Y(v), {c: 'o', r: 9, label: 'Độ cao bậc ' + (i + 1), val: K.N(v)})).join('');
  },
  say(st) { const d = this.m(st); return `Bậc cao nhất là $${K.NM(d.max)}$, tức xác suất trò tự viết đúng câu đó chỉ khoảng $${K.NM(100 * Math.exp(-d.max), 1)}\\%$. Điểm $G$ dùng $\\beta=2$, $\\lambda=1$, nên bậc này lấn át các bậc khác.`; },
  goals: [
    {ask: 'Sắp ba bậc sao cho không bậc nào cao quá $1{,}6$.', ok: st => PLAY.ladder.m(st).max <= 1.6, say: 'Tổng độ cao vẫn vậy, chỉ là chia đều ra. Trò leo được vì không còn cú nhảy nào.'},
    {ask: 'Giờ gian lận: cho trung bình xuống dưới $0{,}5$ mà vẫn còn một bậc cao hơn 3.', ok: st => { const d = PLAY.ladder.m(st); return d.avg < .5 && d.max > 3; }, say: 'Câu thừa làm trung bình đẹp lên, cú nhảy thì vẫn nằm đó. Vì vậy người ta đo chỗ gập ghềnh nhất.'},
    {ask: 'Bỏ hết câu thừa, rồi đưa điểm $G$ lên từ $0{,}3$.', ok: st => !st.fill && PLAY.ladder.m(st).g >= .3, say: 'Không có câu thừa để che, cách duy nhất là chia bốn bậc gần bằng nhau.'}
  ],
  demo: [e => [1.2, 2.4, 3.5].forEach((v, i) => e.drag('s' + i, 0, 205 - v * 36)), e => { [.3, .6, 1].forEach((v, i) => e.drag('s' + i, 0, 205 - v * 36)); e.btn('add'); e.btn('add'); }, e => { e.btn('del'); [1.15, 2.3, 3.45].forEach((v, i) => e.drag('s' + i, 0, 205 - v * 36)); }]
};
PLAY.nearhome = {
  t: 'Giỏi việc mới, đi xa nhà bao nhiêu?',
  hook: 'Mỗi điểm trong tam giác là một mô hình, chia xác suất cho ba cách trả lời. Cách A sai với việc mới, B và C đều đúng. Kéo mô hình từ nhà tới vùng xanh. Nền càng cam là càng xa nhà theo KL.',
  home: [.6, .35, .05], V: [[70, 226], [200, 34], [330, 226]],
  make: () => ({p: [.6, .35, .05]}),
  step: 4,
  kl(p) { return K.sum(p.map((x, i) => x * Math.log(x / this.home[i]))); },
  xy(p) { return [0, 1].map(k => K.sum(p.map((x, i) => x * this.V[i][k]))); },
  drag: {p: (st, x, y) => { const [a, b, c] = PLAY.nearhome.V, B = (a[1] - y) / (a[1] - b[1]), C = (x - a[0] - B * (b[0] - a[0])) / (c[0] - a[0]), r = [1 - B - C, B, C].map(v => Math.max(.004, v)), s = K.sum(r); st.p = r.map(v => v / s); }},
  draw(st, h) {
    const V = this.V, xy = p => this.xy(p), n = 16; let dots = '';
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const p = [i, j, n - i - j].map(v => (v + .02) / (n + .06)), q = xy(p); dots += K.C(q[0], q[1], 5.5, 'o', {o: K.clamp(this.kl(p) / 2.6, .02, .85)}); }
    const a = xy([.1, .9, 0]), b = xy([.1, 0, .9]), m = xy(st.p), o = xy(this.home), acc = 1 - st.p[0], kl = this.kl(st.p);
    return dots + K.P(V, 'd', {w: 1.5, z: 1}) + K.P([a, V[1], V[2], b], 'g', {w: 3, z: 1, f: 'rgba(120,190,140,.14)'}) + K.T(62, 246, 'A · cách cũ', {z: 13}) + K.T(200, 22, 'B · đúng, gần lối cũ', {z: 13, c: 'g'}) + K.T(334, 246, 'C · đúng, lối lạ', {z: 13, c: 'g'})
      + K.L(o[0], o[1], m[0], m[1], 'p', {w: 2, da: '4 3'}) + K.R(o[0] - 7, o[1] - 7, 14, 14, 'p', {r: 3}) + K.T(o[0] - 28, o[1] + 5, 'nhà', {a: 'end', z: 13, c: 'p', w: 700})
      + K.T(110, 270, 'đúng việc mới: ' + K.pc(acc), {w: 700, c: acc >= .9 ? 'g' : 't'}) + K.T(300, 270, 'KL tới nhà: ' + K.N(kl), {w: 700, c: 'o'}) + h('p', m[0], m[1], {c: 'b', label: 'Mô hình', val: `đúng ${K.pc(acc)}, KL ${K.N(kl)}`});
  },
  say(st) { return `Mô hình chọn A, B, C với xác suất $${st.p.map(v => K.NM(v)).join(';\\ ')}$. ${st.p[0] > .1 ? 'Vạch xanh là mức 90% đúng ở việc mới.' : st.p[2] > .5 ? 'Bạn đang làm đúng theo một lối mà mô hình cũ gần như chưa bao giờ đi.' : 'Bạn đang tăng phần đúng mà mô hình cũ vốn đã biết.'}`; },
  goals: [
    {ask: 'Đưa mô hình vào vùng đúng việc mới từ $90\\%$.', ok: st => st.p[0] <= .1, say: 'Cả vùng xanh đều đạt điểm này. Nhìn mỗi điểm việc mới, bạn không biết mình đang đứng ở đâu trong đó.'},
    {ask: 'Vẫn đúng từ $90\\%$, đưa KL tới nhà xuống dưới $0{,}6$.', ok: st => st.p[0] <= .1 && PLAY.nearhome.kl(st.p) < .6, say: 'Chỗ gần nhà nhất giữ nguyên tỉ lệ B và C mà mô hình cũ đã có. RL học từ chính câu mình viết nên hay rơi về đây.'},
    {ask: 'Vẫn đúng từ $90\\%$, nhưng tìm chỗ có KL trên $1{,}8$.', ok: st => st.p[0] <= .1 && PLAY.nearhome.kl(st.p) > 1.8, say: 'Cùng điểm việc mới mà xa nhà gấp ba. Bắt chước bài mẫu viết theo lối lạ dễ kéo mô hình tới góc này, và kỹ năng cũ dễ rơi trên đường.'}
  ],
  demo: [e => e.drag('p', ...PLAY.nearhome.xy([.05, .6, .35])), e => e.drag('p', ...PLAY.nearhome.xy([.095, .79, .115])), e => e.drag('p', ...PLAY.nearhome.xy([.05, .1, .85]))]
};
PLAY.seesaw = {
  t: 'Chia đề đều mà cân vẫn lệch',
  hook: 'Batch có mười đề. Bấm vào một ô để chuyển đề đó cho thầy kia. Câu của thầy A dài 60 token, của thầy B chỉ 15 token. Cái cân cho biết ai nắm nhiều gradient hơn.',
  make: () => ({s: [1, 1, 1, 1, 1, 0, 0, 0, 0, 0], by: 0}),
  share(st) { const a = K.sum(st.s), b = 10 - a; return st.by ? a / 10 : 60 * a / (60 * a + 15 * b); },
  press(st, id) { st.s[+id] = 1 - st.s[+id]; },
  btn: [['by', st => st.by ? 'Đang chia: mỗi câu một phiếu' : 'Đang chia: mỗi token một phiếu', st => { st.by = 1 - st.by; }]],
  draw(st, h, zone) {
    const v = this.share(st), n = K.sum(st.s), t = (v - .5) * 44, L = [80, 216 + t], R = [320, 216 - t];
    return st.s.map((a, i) => { const x = 22 + i * 36, H = a ? 88 : 22; return K.R(x, 114 - H, 30, H, a ? 'b' : 'o', {r: 5, o: st.by ? .5 : .95}) + K.T(x + 15, 132, a ? 'A' : 'B', {z: 13, w: 700, c: a ? 'b' : 'o'}) + zone(i, x - 1, 22, 32, 116, `Đề ${i + 1}, đang giao thầy ${a ? 'A' : 'B'}`, {on: !!a}); }).join('')
      + K.T(200, 160, `${n} đề cho thầy A · ${10 - n} đề cho thầy B`, {z: 13, c: 'd'}) + K.L(...L, ...R, 'd', {w: 5}) + K.P([[200, 218], [186, 250], [214, 250]], 'd', {z: 1, f: 's3', w: 2})
      + K.C(...L, 10 + 22 * Math.sqrt(v), 'b') + K.C(...R, 10 + 22 * Math.sqrt(1 - v), 'o') + K.T(80, 274, 'A nắm ' + K.pc(v), {w: 700, c: 'b'}) + K.T(320, 274, 'B nắm ' + K.pc(1 - v), {w: 700, c: 'o'});
  },
  say(st) { const n = K.sum(st.s); return st.by ? `Mỗi câu góp như nhau dù dài hay ngắn, nên phần của thầy A đúng bằng $${n}/10$.` : `Thầy A góp $${n}\\times60=${60 * n}$ token, thầy B góp $${10 - n}\\times15=${15 * (10 - n)}$ token. Ai nhiều token hơn thì cầm lái.`; },
  goals: [
    {ask: 'Vẫn tính mỗi token một phiếu, chia lại đề để cân thăng bằng.', ok: st => !st.by && Math.abs(PLAY.seesaw.share(st) - .5) < .03, say: 'Phải tới 8 đề ngắn mới cân được 2 đề dài. Đếm đề và đếm tiếng nói là hai chuyện khác nhau.'},
    {ask: 'Trả về 5 đề mỗi thầy mà cân vẫn thăng bằng.', ok: st => K.sum(st.s) === 5 && Math.abs(PLAY.seesaw.share(st) - .5) < .03, say: 'Bạn đổi đơn vị bỏ phiếu từ token sang câu. Không cách nào tự nó đúng hơn, nhưng phải biết mình đang chọn cách nào.'},
    {ask: 'Quay lại mỗi token một phiếu. Giữ đúng một đề cho thầy A và xem thầy ấy còn nắm bao nhiêu.', ok: st => !st.by && K.sum(st.s) === 1, say: 'Một đề trong mười mà vẫn giữ gần một phần ba tín hiệu. Hãy vẽ phần token của từng teacher ngay từ lần chạy đầu.'}
  ],
  demo: [e => [0, 1, 2].forEach(i => e.press(i)), e => { [0, 1, 2].forEach(i => e.press(i)); e.btn('by'); }, e => { e.btn('by'); [0, 1, 2, 3].forEach(i => e.press(i)); }]
};

}

{ const K = ANIM_V5.kit;
/* Hệ thống tự cải tiến. */
const pick = (a, b, c) => { let s = Math.imul(a + 1, 40503) ^ Math.imul(b + 7, 2246822507) ^ Math.imul(c + 3, 3266489909); s = Math.imul(s ^ s >>> 15, 739982445); s = Math.imul(s ^ s >>> 12, 695872825); const r = K.rng(s ^ s >>> 15); r(); return r(); };
const norm = (a, b, c) => Math.sqrt(-2 * Math.log(1 - pick(a, b, c) * .9999)) * Math.cos(2 * Math.PI * pick(a, b, c + 50));
PLAY.congduyet = {
  t: 'Bạn là cổng duyệt',
  hook: 'Hệ thống đưa ra mười đề xuất tự sửa. Sáu cái thật ra làm nó kém đi 1 điểm, bốn cái làm nó tốt thêm 1 điểm. Mỗi lần đo đều nhiễu. Bạn có 24 lần đo để quyết định nhận hay bỏ.',
  eff: g => { const good = K.seq(10).sort((a, b) => pick(g, a, 21) - pick(g, b, 21)).slice(0, 4); return K.seq(10, i => good.includes(i) ? 1 : -1); },
  m(st, i, k) { return this.eff(st.g)[i] + 1.4 * norm(st.g * 11 + i, k, 31); },
  make: () => ({g: 1, i: 0, k: 1, left: 24, dec: []}),
  avg(st, i, k) { return K.sum(K.seq(k, j => this.m(st, i, j))) / k; },
  real(st) { const e = this.eff(st.g); return K.sum(st.dec.map((d, i) => d[0] ? e[i] : 0)); },
  think(st) { return K.sum(st.dec.map((d, i) => d[0] ? this.avg(st, i, d[1]) : 0)); },
  go(st, y) { st.dec.push([y, st.k]); st.i++; st.k = 1; },
  btn: [
    ['more', 'Đo thêm một lần', st => { st.k++; st.left--; }, st => st.i < 10 && st.left > 0 && st.k < 9],
    ['yes', 'Nhận', st => PLAY.congduyet.go(st, 1), st => st.i < 10], ['no', 'Bỏ', st => PLAY.congduyet.go(st, 0), st => st.i < 10],
    ['new', 'Đợt khác', st => { st.g++; st.i = 0; st.k = 1; st.left = 24; st.dec = []; }]
  ],
  draw(st) {
    const X = v => 200 + K.clamp(v, -4.6, 4.6) * 40, end = st.i >= 10, e = this.eff(st.g), a = end ? 0 : this.avg(st, st.i, st.k), se = 1.4 / Math.sqrt(st.k);
    return K.seq(10, i => { const d = st.dec[i], good = e[i] > 0; return K.R(23 + i * 36, 12, 30, 30, d ? (d[0] ? 'b' : 's3') : 's2', {r: 7, o: d && d[0] ? .5 : 1}) + K.R(23 + i * 36, 12, 30, 30, 'n', {r: 7, s: end ? (good ? 'g' : 'r') : i === st.i ? 'o' : 'l', sw: end || i === st.i ? 2.5 : 1.5}) + K.T(38 + i * 36, 32, d ? (d[0] ? '✓' : '✕') : i + 1, {z: 12}); }).join('')
      + (end ? K.T(200, 98, '✓ bạn nhận · viền xanh: tốt thật · viền đỏ: xấu thật', {z: 13, c: 'd'}) + K.T(200, 136, `bạn tưởng được ${K.N(this.think(st), 1).replace('-', '−')} điểm`, {z: 18, w: 700, c: 'o'}) + K.T(200, 168, `thật ra được ${K.N(this.real(st), 0).replace('-', '−')} điểm`, {z: 18, w: 700, c: this.real(st) > 0 ? 'g' : 'r'})
        : K.T(200, 72, `đề xuất ${st.i + 1}: điểm thay đổi bao nhiêu?`, {z: 13, c: 'd'}) + K.L(16, 150, 384, 150, 'd', {w: 1.5}) + K.L(200, 90, 200, 158, 'd', {da: '4 4', w: 1.5}) + [-3, 3].map(v => K.T(X(v), 172, (v > 0 ? '+' : '−') + '3', {z: 13, c: 'd'})).join('') + K.T(200, 172, '0', {z: 13, c: 'd'}) + K.L(X(a - se), 110, X(a + se), 110, 'o', {w: 5, o: .45}) + K.C(X(a), 110, 7, 'o') + K.seq(st.k, j => K.C(X(this.m(st, st.i, j)), 142, 5, 'b', {o: .8})).join(''))
      + K.T(200, 212, `còn ${st.left} lần đo thêm`, {w: 700}) + K.T(200, 240, end ? 'hết đợt' : `chấm cam: trung bình ${st.k} lần đo`, {z: 13, c: 'd'}) + K.T(200, 264, `đã nhận ${st.dec.filter(d => d[0]).length} đề xuất`, {z: 13, c: 'd'});
  },
  say(st) {
    if (st.i >= 10) return 'Phần chênh giữa hai con số là ảo giác của người chọn: bạn nhận đúng những cái vừa gặp may lúc đo.';
    const a = this.avg(st, st.i, st.k), se = 1.4 / Math.sqrt(st.k), o = (4 / 6) * Math.exp(2 * a * st.k / 1.96), p = o / (1 + o); return `Trung bình đo được $${K.NM(a)}$, sai số chuẩn $${K.NM(se)}$. Tính cả việc đa số đề xuất là xấu, khả năng cái này tốt chỉ khoảng ${K.N(100 * p, 0)}%.`;
  },
  goals: [
    {ask: 'Đo thêm ít nhất một lần rồi mới nhận một đề xuất.', ok: st => st.dec.some(d => d[0] && d[1] > 1), say: 'Một lần đo có sai số lớn hơn cả tác dụng cần tìm. Đo lần thứ hai, có khi bạn đổi ý.'},
    {ask: 'Duyệt hết mười đề xuất và thật sự tăng ít nhất 3 điểm.', ok: st => st.i >= 10 && PLAY.congduyet.real(st) >= 3, say: 'Cổng tốt quan trọng ngang với ý tưởng tốt. Bỏ sót một cái tốt chỉ mất 1 điểm, nhận nhầm một cái xấu cũng vậy.'},
    {ask: 'Mở đợt khác và tự lừa mình: tưởng được nhiều hơn thật ít nhất 4 điểm.', ok: st => { const P = PLAY.congduyet; return st.g > 1 && st.i >= 10 && P.think(st) - P.real(st) >= 4; }, say: 'Chỉ cần đo một lần rồi nhận mọi cái dương. Bảng thành tích của bạn sẽ rất đẹp, còn hệ thống thì không.'}
  ],
  demo: [
    e => { const P = PLAY.congduyet; while (P.eff(e.st.g)[e.st.i] < 0) e.btn('no'); e.btn('more'); e.btn('yes'); },
    e => { const P = PLAY.congduyet; while (e.st.i < 10) e.btn(P.eff(e.st.g)[e.st.i] > 0 ? 'yes' : 'no'); },
    e => { const P = PLAY.congduyet; for (let r = 0; r < 12; r++) { e.btn('new'); while (e.st.i < 10) e.btn(P.m(e.st, e.st.i, 0) > 0 ? 'yes' : 'no'); if (PLAY.congduyet.goals[2].ok(e.st)) break; } }
  ]
};
PLAY.photocopy = {
  t: 'Photocopy của photocopy',
  hook: 'Kho có 24 mẫu thuộc năm loài. Mỗi thế hệ, mọi ô được thay bằng một bản sao chọn ngẫu nhiên từ thế hệ trước. Bấm vào ô để khóa: ô khóa luôn giữ dữ liệu thật ban đầu.',
  col: ['b', 'o', 'g', 'p', 'r'],
  base: [...'AAAAAAAAABBBBBBCCCCDDDEE'].map(c => 'ABCDE'.indexOf(c)).map((_, i, a) => a[(i * 7) % 24]),
  make: () => ({x: [...PLAY.photocopy.base], lock: Array(24).fill(0), n: 0, tr: [PLAY.photocopy.rich(PLAY.photocopy.base)], game: 0, max: 0}),
  rich: x => 1 - K.sum(K.seq(5, k => (x.filter(v => v === k).length / 24) ** 2)),
  step(st) { const old = st.x; st.n++; st.x = old.map((_, i) => st.lock[i] ? this.base[i] : old[Math.floor(pick(st.game * 100 + st.n, i, 41) * 24)]); st.tr.push(this.rich(st.x)); },
  live: st => new Set(st.x).size,
  press(st, id) { const i = +id; st.lock[i] = st.lock[i] ? 0 : 1; if (st.lock[i]) st.x[i] = this.base[i]; st.max = Math.max(st.max, K.sum(st.lock)); },
  btn: [['one', 'Sao chép 1 thế hệ', st => PLAY.photocopy.step(st), st => st.n < 200], ['ten', '10 thế hệ', st => K.seq(10).forEach(() => PLAY.photocopy.step(st)), st => st.n < 200], ['new', 'Về dữ liệu gốc', st => { st.x = [...PLAY.photocopy.base]; st.n = 0; st.game++; st.tr = [PLAY.photocopy.rich(st.x)]; st.max = K.sum(st.lock); }]],
  draw(st, h, zone) {
    const N = Math.max(20, st.n), X = i => 262 + 124 * i / N, Y = v => 150 - 100 * v / .8;
    return st.x.map((v, i) => { const x = 12 + (i % 6) * 38, y = 14 + Math.floor(i / 6) * 38; return K.R(x, y, 33, 33, this.col[v], {r: 7, o: .8}) + (st.lock[i] ? K.R(x - 1, y - 1, 35, 35, 'n', {r: 8, s: 't', sw: 3}) : '') + K.T(x + 16.5, y + 22, 'ABCDE'[v], {w: 700, c: 'var(--sky-deep)'}) + zone(i, x, y, 33, 33, `Ô ${i + 1} loài ${'ABCDE'[v]}, ${st.lock[i] ? 'đang khóa' : 'không khóa'}`, {on: !!st.lock[i]}); }).join('')
      + K.T(324, 30, 'độ phong phú', {z: 13, c: 'd'}) + K.L(262, 150, 386, 150, 'd', {w: 1.5}) + K.L(262, 44, 262, 150, 'd', {w: 1.5}) + K.P(st.tr.map((v, i) => [X(i), Y(v)]), 'o', {w: 2.5}) + K.C(X(st.n), Y(st.tr.at(-1)), 4, 'o')
      + K.seq(5, k => { const n = st.x.filter(v => v === k).length, x = 22 + k * 74; return K.R(x, 186, 60, 12, 's3', {r: 6}) + K.R(x, 186, 60 * n / 24, 12, this.col[k], {r: 6}) + K.T(x + 30, 218, `${'ABCDE'[k]}: ${n || 'mất'}`, {z: 13, c: n ? 't' : 'r', w: n ? 400 : 700}); }).join('')
      + K.T(200, 254, `thế hệ ${st.n} · còn ${this.live(st)} loài · khóa ${K.sum(st.lock)} ô`, {w: 700});
  },
  say(st) { const k = this.live(st), lost = K.seq(5).filter(i => !st.x.includes(i)); return !st.n ? 'Loài E chỉ có 2 mẫu. Khả năng nó vắng mặt ngay ở thế hệ sau là $(22/24)^{24}\\approx0{,}12$ nếu không khóa ô nào.' : lost.length ? `Loài ${lost.map(i => 'ABCDE'[i]).join(', ')} đã biến mất. Sao chép không bao giờ gọi lại được nó, chỉ dữ liệu thật mới làm được.` : `Vẫn đủ ${k} loài. Độ phong phú từ $${K.NM(st.tr[0])}$ nay là $${K.NM(st.tr.at(-1))}$.`; },
  goals: [
    {ask: 'Sao chép tới khi có ít nhất một loài biến mất.', ok: st => PLAY.photocopy.live(st) < 5, say: 'Không ai làm sai bước nào. Loài hiếm chỉ cần một lần không được chọn là mất hẳn.'},
    {ask: 'Không khóa ô nào, sao chép tới khi chỉ còn một loài.', ok: st => PLAY.photocopy.live(st) === 1, say: 'Khi chẳng có thông tin mới, đây là điểm dừng duy nhất. Loài nào thắng là do may.'},
    {ask: 'Về dữ liệu gốc, khóa tối đa 5 ô sao cho sau 20 thế hệ vẫn đủ năm loài.', ok: st => st.n >= 20 && st.max > 0 && st.max <= 5 && PLAY.photocopy.live(st) === 5, say: 'Mỗi loài một ô thật là đủ để không loài nào mất hẳn. Một phần nhỏ dữ liệu gốc giữ được cả vòng lặp.'}
  ],
  demo: [e => { while (e.st.n < 200 && PLAY.photocopy.live(e.st) === 5) e.btn('one'); }, e => { while (e.st.n < 200 && PLAY.photocopy.live(e.st) > 1) e.btn('ten'); }, e => { [0, 1, 2, 3, 4].forEach(k => e.press(PLAY.photocopy.base.indexOf(k))); e.btn('new'); e.btn('ten'); e.btn('ten'); }]
};
PLAY.rade = {
  t: 'Bạn ra đề, ai trả tiền?',
  hook: 'Bạn được thưởng theo tỉ lệ trượt của người giải, nhưng không ai giải được thì trắng tay. Kéo chấm cam để chọn độ khó, bấm Ra đề để thử vận may, và tìm chỗ được trả cao nhất.',
  make: () => ({p: .8, G: 8, bad: false, n: 0, sum: 0, res: null}),
  E: (p, G) => (1 - p) - (1 - p) ** G,
  peak: G => 1 - G ** (-1 / (G - 1)),
  eff: st => st.bad ? .25 : st.p,
  drag: {p: (st, x) => { st.p = K.clamp((x - 40) / 320, .01, .99); st.res = null; }},
  btn: [
    ['go', 'Ra đề này', st => { const p = PLAY.rade.eff(st); st.n++; st.res = K.seq(st.G, k => pick(st.n + 9, k, 61) < p ? 1 : 0); const w = K.sum(st.res) / st.G; st.sum += w ? 1 - w : 0; }],
    ['G', st => 'Số lần thử: ' + st.G, st => { st.G = {4: 8, 8: 64, 64: 4}[st.G]; st.res = null; st.n = 0; st.sum = 0; }],
    ['bad', st => st.bad ? 'Đang ra đề hỏng' : 'Đang ra đề tử tế', st => { st.bad = !st.bad; st.res = null; st.n = 0; st.sum = 0; }]
  ],
  draw(st, h) {
    const X = p => 40 + 320 * p, Y = v => 150 - 118 * v, p = this.eff(st), E = this.E(p, st.G), w = st.res ? K.sum(st.res) : 0, c = Math.min(32, st.G);
    return K.L(30, 150, 370, 150, 'd', {w: 1.5}) + K.P(K.curve(q => this.E(q, st.G), 0, 1, X, Y, 100), 'b', {w: 3}) + (st.bad ? K.L(X(st.p), Y(E), X(st.p), 150, 'r', {w: 1.5, da: '4 4'}) : K.L(X(st.p), Y(E), X(st.p), 150, 'o', {w: 1.5, da: '4 4'}))
      + K.T(40, 170, 'không ai giải được', {a: 'start', z: 12, c: 'd'}) + K.T(360, 170, 'ai cũng giải được', {a: 'end', z: 12, c: 'd'}) + K.T(376, 24, `thưởng trung bình ${K.N(E)}`, {a: 'end', w: 700, c: st.bad ? 'r' : 'o'})
      + (st.res ? st.res.map((r, i) => { const x = 200 - c * 5.5 + (i % 32) * 11 + 5.5, y = 194 + Math.floor(i / 32) * 13; return K.C(x, y, 4.5, r ? 'g' : 'n', {s: r ? 'g' : 'd', sw: 1.5}); }).join('') + K.T(200, 236, w ? `${w}/${st.G} lần giải được, bạn nhận ${K.N(1 - w / st.G)}` : 'không ai giải được, bạn nhận 0', {w: 700}) : K.T(200, 212, st.bad ? 'đáp án sai ngẫu nhiên, đoán mò trúng 25%' : `khoảng ${K.N(100 * st.p, 0)}% số lần giải được`, {c: 'd'}))
      + K.T(200, 264, st.n ? `sau ${st.n} đề: trung bình ${K.N(st.sum / st.n)}` : 'chưa ra đề nào', {z: 13, c: 'd'}) + h('p', X(st.p), Y(E), {c: st.bad ? 'r' : 'o', label: 'Tỉ lệ giải được', val: K.N(100 * st.p, 0) + '%'});
  },
  say(st) { const q = this.peak(st.G); return st.bad ? `Đề hỏng, nên kéo đi đâu người giải cũng chỉ trúng $25\\%$. Bạn vẫn nhận trung bình $${K.NM(this.E(.25, st.G))}$${st.G === 8 ? ', gần như bằng đỉnh của đường cong.' : `, còn đỉnh đường cong là $${K.NM(this.E(q, st.G))}$.`}` : `Với $G=${st.G}$ và $p=${K.NM(st.p)}$, phần thưởng trung bình là $(1-p)-(1-p)^{${st.G}}=${K.NM(this.E(st.p, st.G))}$.`; },
  goals: [
    {ask: 'Với 8 lần thử, đứng đúng ở đỉnh phần thưởng.', ok: st => !st.bad && st.G === 8 && PLAY.rade.E(st.p, 8) > PLAY.rade.E(PLAY.rade.peak(8), 8) - .002, say: 'Đỉnh ở khoảng 26% số lần giải được. Khó hơn nữa thì hay trắng tay, dễ hơn thì ít tiền.'},
    {ask: 'Đổi số lần thử để đề dưới $10\\%$ lại thành đề được trả cao nhất, rồi tới đứng ở đó.', ok: st => { const P = PLAY.rade; return !st.bad && st.p < .1 && P.E(st.p, st.G) > P.E(P.peak(st.G), st.G) - .004; }, say: 'Bạn chỉ định đo chính xác hơn, vậy mà người ra đề được giục viết đề khó gấp bốn.'},
    {ask: 'Kiếm thưởng trung bình trên $0{,}6$ bằng một đề chẳng dạy được gì, với 8 lần thử.', ok: st => st.bad && st.G === 8 && PLAY.rade.E(.25, 8) > .6, say: 'Phần thưởng chỉ thấy tỉ lệ giải được. Vì vậy phải kiểm tra đề có đáp án ổn định trước khi trả tiền.'}
  ],
  demo: [e => e.drag('p', 40 + 320 * .257, 0), e => { e.btn('G'); e.drag('p', 40 + 320 * .064, 0); }, e => { e.btn('G'); e.btn('G'); e.btn('bad'); e.btn('go'); }]
};
PLAY.bungno = {
  t: 'Cùng quá khứ, hai tương lai',
  hook: 'Ba vạch xanh là số đo trong nửa năm qua. Kéo chấm tím trên bảng nhỏ để chọn phần do đổ thêm đầu vào và phần phản hồi. Làm cho đường cam đi qua cả ba vạch, rồi nhìn nó đi đâu.',
  obs: [[0, 1, .03], [.25, 1.12, .045], [.5, 1.25, .08]],
  make: () => ({l: .55, f: .35, ice: false}),
  g(st, t) { const a = st.ice ? 0 : 1.4 * st.l, f = st.f, d = a < 1e-6 ? 1 - f * t : a + f * (1 - Math.exp(a * t)); return d <= 1e-9 ? 1e9 : a < 1e-6 ? 1 / d : a * Math.exp(a * t) / d; },
  fit(st) { return !st.ice && this.obs.every(o => Math.abs(this.g(st, o[0]) - o[1]) <= o[2]); },
  drag: {k: (st, x, y) => { st.l = Math.round(K.clamp((x - 24) / 100, 0, 1.2) * 50) / 50; st.f = Math.round(K.clamp((130 - y) / 80, -1.2, 1) * 50) / 50; }},
  btn: [['ice', st => st.ice ? 'Mở lại đầu vào' : 'Đóng băng đầu vào', st => { st.ice = !st.ice; }]],
  draw(st, h) {
    const X = t => 178 + t * 34, Y = g => 226 - Math.min(g, 4) * 46, pts = []; for (let i = 0; i <= 180; i++) { const t = i / 30, g = this.g(st, t); pts.push([X(t), Y(g)]); if (g >= 4) break; }
    const ok = this.fit(st), px = 24 + st.l * 100, py = 130 - st.f * 80;
    return K.R(24, 50, 120, 176, 's3', {r: 6}) + K.L(24, 130, 144, 130, 'd', {da: '4 4', w: 1.5}) + K.T(28, 44, 'phản hồi', {a: 'start', z: 13, c: 'd'}) + K.T(140, 68, 'tự đẩy mình', {a: 'end', z: 12, c: 'd'}) + K.T(28, 218, 'cạn ý tưởng', {a: 'start', z: 12, c: 'd'}) + K.T(84, 246, 'sức của đầu vào', {z: 13, c: 'd'})
      + K.L(178, 226, 386, 226, 'd', {w: 1.5}) + K.L(178, 34, 178, 226, 'd', {w: 1.5}) + [1, 2, 3].map(v => K.T(172, Y(v) + 4, v, {a: 'end', z: 12, c: 'd'})).join('') + [2, 4, 6].map(v => K.T(X(v) - (v > 5 ? 4 : 0), 244, v, {z: 12, c: 'd'})).join('') + K.T(282, 264, 'số năm kể từ hôm nay', {z: 13, c: 'd'}) + K.T(170, 24, 'tốc độ tiến bộ', {a: 'start', z: 13, c: 'd'})
      + K.P(pts, 'o', {w: 3}) + this.obs.map(o => K.L(X(o[0]), Y(o[1] - o[2]) + 1, X(o[0]), Y(o[1] + o[2]) - 1, 'b', {w: 6})).join('') + K.T(386, 24, st.ice ? 'đã đóng băng' : ok ? 'khớp quá khứ' : 'chưa khớp', {a: 'end', w: 700, c: st.ice ? 'p' : ok ? 'g' : 'r'})
      + h('k', px, py, {c: 'p', label: 'Đầu vào và phản hồi', val: `đầu vào ${K.N(st.l)}, phản hồi ${K.N(st.f)}`});
  },
  say(st) {
    const a = st.ice ? 0 : 1.4 * st.l, f = st.f, end = f > 1e-6 ? (a < 1e-6 ? 1 / f : Math.log((a + f) / f) / a) : null;
    return `Gia tốc hôm nay là $1{,}4\\lambda+\\text{phản hồi}=${K.NM(a + f)}$, số đo được là $0{,}48$. ${end !== null ? `Trong mô hình này, tốc độ vọt lên vô hạn sau khoảng $${K.NM(end, 1)}$ năm.` : f < -1e-6 && a > 0 ? `Tốc độ dừng ở khoảng $${K.NM(a / -f)}$ lần hôm nay.` : 'Tốc độ không tự vọt lên được.'}`;
  },
  goals: [
    {ask: 'Khớp cả ba vạch xanh với phản hồi dương, từ $0{,}2$ trở lên.', ok: st => PLAY.bungno.fit(st) && st.f >= .2, say: 'Đường cong đi qua mọi số đo rồi dựng đứng sau vài năm.'},
    {ask: 'Giờ khớp đúng ba vạch ấy với phản hồi âm, từ $-0{,}5$ trở xuống.', ok: st => PLAY.bungno.fit(st) && st.f <= -.5, say: 'Quá khứ y hệt, tương lai thì chững lại. Ba số đo ấy không phân biệt nổi hai thế giới.'},
    {ask: 'Đóng băng đầu vào mà tốc độ vẫn vượt 5 lần hôm nay trong 6 năm.', ok: st => st.ice && PLAY.bungno.g(st, 6) > 5, say: 'Khi phản hồi dương, cắt đầu vào chỉ làm chậm. Khi phản hồi âm, cắt đầu vào là đủ để hãm lại.'}
  ],
  demo: [e => e.drag('k', 34, 130 - .34 * 80), e => e.drag('k', 124, 130 + .92 * 80), e => { e.btn('ice'); e.drag('k', 34, 130 - .34 * 80); }]
};

}

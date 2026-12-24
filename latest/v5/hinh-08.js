{ const K = ANIM_V5.kit;
/* Toán phỏng vấn và PyTorch: cận xác suất, chuỗi Markov, Monty Hall, shape, năm dòng huấn luyện. */
PLAY.boundmap = {
  t: 'Cận nào thắng ở vùng nào?',
  hook: 'Tung đồng xu cân bằng $n$ lần và hỏi: xác suất tỉ lệ ngửa lệch khỏi $0{,}5$ ít nhất $\\varepsilon$ là bao nhiêu? Kéo chấm trên bản đồ để đổi $n$ và $\\varepsilon$, rồi so hai cận với đáp án chính xác.',
  make: () => ({n: 2000, e: .1}),
  X: n => 48 + (Math.log10(n) - 1) / 2.7 * 190, Y: e => 226 - Math.log(e / .01) / Math.log(25) * 180,
  drag: {p: (st, x, y) => { const n = 10 ** (1 + K.clamp((x - 48) / 190, 0, 1) * 2.7), s = n < 100 ? 1 : 10; st.n = Math.round(n / s) * s; st.e = Math.round(200 * .01 * 25 ** K.clamp((226 - y) / 180, 0, 1)) / 200; }},
  ch: st => .25 / (st.n * st.e ** 2), ho: st => 2 * Math.exp(-2 * st.n * st.e ** 2),
  exact(st) { const n = st.n; let l = -n * Math.LN2, s = 0; for (let k = 0; k <= n; k++) { if (Math.abs(k - n / 2) >= n * st.e - 1e-7) s += Math.exp(l); l += Math.log((n - k) / (k + 1)); } return Math.min(1, s); },
  draw(st, h) {
    const X = this.X, Y = this.Y, cut = u => { const p = []; for (let i = 0; i <= 60; i++) { const n = 10 ** (1 + 2.7 * i / 60), e = Math.sqrt(u / n); if (e <= .25 && e >= .01) p.push([X(n), Y(e)]); } return p; };
    const a = cut(.25), b = cut(1.0755), v = [this.ch(st), this.ho(st), this.exact(st)], show = q => q >= 1 ? 'trên 100%' : q < 1e-4 ? 'dưới 0,01%' : K.pc(q);
    return K.R(48, 46, 190, 180, 'rgba(94,214,177,.14)', {r: 0}) + K.P([[48, Y(.25)], ...b, [238, 226], [48, 226]], 'n', {z: 1, f: 'rgba(243,167,95,.3)'}) + K.P([...a, [X(2500), 226], [48, 226], [48, a[0][1]]], 'n', {z: 1, f: '#4a5470'}) + K.axes(48, 46, 190, 180) + K.T(182, 70, 'Hoeffding', {z: 13, c: 'g', w: 700}) + K.T(90, 212, 'cả hai vô ích', {z: 12})
      + [10, 100, 1000].map(n => K.T(X(n), 243, String(n), {z: 12, c: 'd'})).join('') + K.T(143, 264, 'số lần tung n', {z: 12, c: 'd'}) + [.25, .1, .05, .025, .01].map(e => K.T(42, Y(e) + 4, K.N(e, 3), {a: 'end', z: 12, c: 'd'})).join('') + K.T(48, 34, 'độ lệch ε', {z: 12, c: 'd'})
      + ['Chebyshev', 'Hoeffding', 'chính xác'].map((s, i) => { const y = 62 + i * 56, c = ['o', 'g', 'b'][i]; return K.T(256, y, s, {a: 'start', z: 13, w: 700, c}) + K.R(256, y + 8, 128, 10, 's3', {r: 4}) + K.R(256, y + 8, 128 * Math.min(1, v[i]), 10, c, {r: 4}) + K.T(384, y + 34, show(v[i]), {a: 'end', z: 13}); }).join('') + K.T(320, 243, `n = ${K.N(st.n)}`, {w: 700}) + K.T(320, 264, `ε = ${K.N(st.e, 3)}`, {w: 700}) + h('p', X(st.n), Y(st.e), {c: 'p', label: 'Số lần tung và độ lệch', val: `n ${st.n}, độ lệch ${K.N(st.e, 3)}`});
  },
  say(st) { const c = this.ch(st), o = this.ho(st); return c >= 1 && o >= 1 ? 'Cả hai cận đều nói “không quá 100%”. Đúng, nhưng chẳng cho ta biết gì.' : c < o ? 'Đang ở dải cam: hằng số 2 đứng trước khiến Hoeffding thua Chebyshev ở đây.' : 'Đang ở vùng xanh: Hoeffding giảm theo hàm mũ nên bỏ xa Chebyshev.'; },
  goals: [
    {ask: 'Tìm một chỗ mà Chebyshev chặt hơn Hoeffding và còn dưới 100%.', ok: st => { const p = PLAY.boundmap, c = p.ch(st); return c < 1 && c < p.ho(st); }, say: 'Đó là dải cam mỏng ở giữa. Cận nổi tiếng hơn không thắng ở mọi nơi.'},
    {ask: 'Muốn lệch không quá $0{,}05$ và Hoeffding bảo đảm sai dưới 5%. Chỉ được dùng tối đa 900 lần.', ok: st => st.e <= .0501 && st.n <= 900 && PLAY.boundmap.ho(st) <= .05, say: 'Mốc tối thiểu là 738 lần, từ $\\ln(40)/(2\\varepsilon^2)$.'},
    {ask: 'Giờ đòi chính xác gấp đôi: lệch không quá $0{,}025$, vẫn bảo đảm 5%.', ok: st => st.e <= .0251 && PLAY.boundmap.ho(st) <= .05, say: 'Độ lệch giảm một nửa thì số mẫu phải gấp bốn, khoảng 2.952 lần. Lý do là $\\varepsilon$ đứng trong bình phương.'}
  ],
  demo: [e => { const p = PLAY.boundmap; e.drag('p', p.X(100), p.Y(.08)); }, e => { const p = PLAY.boundmap; e.drag('p', p.X(800), p.Y(.05)); }, e => { const p = PLAY.boundmap; e.drag('p', p.X(3300), p.Y(.025)); }]
};
PLAY.stroller = {
  t: 'Xây đường cho đám đông',
  hook: 'Cả đám đông đứng ở Nhà. Mỗi bước, họ chia nhau đi theo các mũi tên, số trên mũi tên càng lớn thì càng nhiều người theo. Bấm vào con số để đổi, rồi bấm Chạy.',
  P: [[62, 78], [208, 78], [135, 204]], S: ['Nhà', 'Quán', 'Vườn'], O: [[24, 38], [246, 38], [135, 256]],
  make: () => ({w: [0, 1, 1, 1, 0, 1, 1, 1, 0], q: [1, 0, 0], old: [1, 0, 0], t: 0, c: 0, run: false}),
  row(st, i) { const r = st.w.slice(i * 3, i * 3 + 3), s = K.sum(r); return s ? r.map(v => v / s) : K.seq(3, j => +(j === i)); },
  go(st, q) { const M = K.seq(3, i => this.row(st, i)); return K.seq(3, j => K.sum(q.map((v, i) => v * M[i][j]))); },
  pi(st) { let q = [1, 0, 0], s = [0, 0, 0]; for (let i = 0; i < 660; i++) { q = this.go(st, q); if (i >= 60) s = s.map((v, j) => v + q[j] / 600); } return s; },
  press(st, id) { const w = [...st.w]; w[id] = {0: 1, 1: 3, 3: 0}[w[id]]; Object.assign(st, {w, q: [1, 0, 0], old: [1, 0, 0], t: 0}); },
  step(st) { st.old = st.q; st.q = this.go(st, st.q); st.t++; },
  btn: [['go', st => st.run ? 'Dừng' : 'Chạy', st => { st.run = !st.run; }], ['one', 'Một bước', st => PLAY.stroller.step(st), st => !st.run], ['home', 'Đưa mọi người về Nhà', st => { Object.assign(st, {q: [1, 0, 0], old: [1, 0, 0], t: 0}); }]],
  tick(st, dt) { st.c += dt; if (st.c > .28) { st.c = 0; this.step(st); } },
  draw(st, h, zone) {
    const pi = this.pi(st), P = this.P; let a = '', b = '';
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      const w = st.w[i * 3 + j]; let x, y;
      if (i === j) { [x, y] = this.O[i]; a += K.C((x * 1.2 + P[i][0]) / 2.2, (y * 1.2 + P[i][1]) / 2.2, 14, 'n', {s: w ? 'g' : 'l', sw: w ? 1 + w : 1}); }
      else { const dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1], d = Math.hypot(dx, dy), u = dx / d, v = dy / d, ox = P[i][0] - v * 13, oy = P[i][1] + u * 13; a += K.L(ox + u * 26, oy + v * 26, ox + u * (d - 25), oy + v * (d - 25), w ? 'g' : 'l', {w: w ? 1 + w * .7 : 1.5, ar: w ? 1 : 0, da: w ? '' : '4 4'}); x = ox + u * d * .34; y = oy + v * d * .34; }
      b += K.C(x, y, 11, 's2', {s: w ? 'g' : 'l'}) + K.T(x, y + 5, String(w), {z: 13, w: 700, c: w ? 't' : 'd'}) + zone(i * 3 + j, x - 14, y - 14, 28, 28, `Từ ${this.S[i]} tới ${this.S[j]}, trọng số ${w}`, {on: w > 0});
    }
    return a + P.map((p, i) => K.C(p[0], p[1], 23, 's3', {s: 'd'}) + K.C(p[0], p[1], 22 * Math.sqrt(st.q[i]), 'b') + K.T(p[0], p[1] + 5, this.S[i], {z: 13, w: 700})).join('') + b + K.T(330, 34, `bước ${st.t}`, {w: 700}) + this.S.map((s, i) => { const y = 76 + i * 56; return K.T(276, y, s, {a: 'start', z: 13, w: 700}) + K.T(386, y, K.pc(st.q[i]), {a: 'end', z: 13, c: 'b'}) + K.R(276, y + 8, 110, 14, 's3', {r: 4}) + K.R(276, y + 8, 110 * st.q[i], 14, 'b', {r: 4}) + K.L(276 + 110 * pi[i], y + 4, 276 + 110 * pi[i], y + 26, 'o', {w: 3}); }).join('') + K.T(331, 248, 'xanh: đang ở đó', {z: 12, c: 'b'}) + K.T(331, 268, 'cam: chia theo lâu dài', {z: 12, c: 'o'});
  },
  say(st) { const m = Math.max(...st.q.map((v, i) => Math.abs(v - st.old[i]))); return st.t < 6 ? 'Vài bước đầu, nơi xuất phát vẫn còn ảnh hưởng.' : m > .3 ? 'Cả đám cứ nhảy vòng quanh. Vạch cam vẫn có, nhưng cột xanh không bao giờ đứng yên trên nó.' : Math.max(...st.q) > .97 ? 'Chỗ này vào thì có đường, ra thì không. Mọi người rồi cũng kẹt ở đây.' : m < .01 ? 'Từng người vẫn đi, mà tỉ lệ ở mỗi nơi không đổi nữa: $\\pi=\\pi P$.' : 'Các tỉ lệ đang tiến dần về vạch cam.'; },
  goals: [
    {ask: 'Sửa đường sao cho sau ít nhất 12 bước, hơn một nửa đám đông ở Vườn mà vẫn còn người đi ra.', ok: st => st.t >= 12 && st.q[2] > .5 && st.q[2] < .97, say: 'Muốn một nơi đông thì cho nhiều đường dẫn vào, hoặc cho người ta ở lại lâu hơn bằng mũi tên tự quay về.'},
    {ask: 'Xây một cái bẫy: sau 12 bước, gần như tất cả kẹt ở một nơi.', ok: st => st.t >= 12 && Math.max(...st.q) > .97, say: 'Trạng thái chỉ có vào mà không có ra gọi là trạng thái hấp thụ. Trong RL, trạng thái kết thúc chính là như vậy.'},
    {ask: 'Làm cho đám đông không bao giờ ổn định, dù đã đi ít nhất 12 bước.', ok: st => st.t >= 12 && Math.max(...st.q.map((v, i) => Math.abs(v - st.old[i]))) > .3, say: 'Mỗi nơi chỉ có một lối ra và cả ba tạo thành vòng tròn: chuỗi có chu kỳ. Thêm một mũi tên tự quay về là nó ổn định ngay.'}
  ],
  demo: [e => { e.press(2); e.press(5); e.press(8); e.press(8); K.seq(14).forEach(() => e.btn('one')); }, e => { e.press(6); e.press(6); e.press(7); e.press(7); K.seq(14).forEach(() => e.btn('one')); }, e => { const want = [0, 1, 0, 0, 0, 1, 1, 0, 0]; want.forEach((v, i) => { for (let k = 0; k < 3 && e.st.w[i] !== v; k++) e.press(i); }); K.seq(14).forEach(() => e.btn('one')); }]
};
PLAY.montyhost = {
  t: 'Lần này bạn là người dẫn chương trình',
  hook: 'Khách đã chọn một cửa. Bạn nhìn thấy xe ở đâu và phải mở một cửa có dê, khác cửa của khách. Bấm vào cửa bạn muốn mở, rồi xem khách nên giữ hay nên đổi.',
  U: (r => K.seq(4500, () => r()))(K.rng(21)),
  deal(k) { const r = i => this.U[(k * 3 + i) % 4500]; return {car: Math.floor(r(0) * 3), pick: Math.floor(r(1) * 3), z: r(2)}; },
  make: () => ({k: 0, open: -1, hand: 0, n: 0, sw: 0, bust: 0, blind: false, msg: ''}),
  play(st, d) { const {car, pick} = this.deal(st.k); if (d === car) st.bust++; else { st.n++; if (pick !== car) st.sw++; } },
  press(st, id) {
    const d = +id, {car, pick} = this.deal(st.k); if (st.open >= 0) return;
    if (d === pick) { st.msg = 'Đó là cửa khách đang giữ. Mở nó ra thì hết trò chơi.'; return; }
    if (d === car && !st.blind) { st.msg = 'Bạn biết xe ở đó mà. Mở ra là lộ hết.'; return; }
    st.open = d; st.hand++; this.play(st, d); st.msg = d === car ? 'Lộ xe rồi, ván này bỏ, không tính.' : pick === car ? 'Khách đang giữ đúng cửa có xe, nên bạn được chọn thoải mái một trong hai cửa dê. Ván này giữ là thắng.' : 'Khách đang giữ dê, nên bạn chỉ còn đúng một cửa để mở. Cửa bạn chừa lại chính là xe.';
  },
  btn: [
    ['next', 'Ván tiếp', st => { st.k++; st.open = -1; st.msg = ''; }, st => st.open >= 0],
    ['many', 'Chơi nhanh 100 ván', st => { const p = PLAY.montyhost; for (let i = 0; i < 100; i++) { st.k++; const {car, pick, z} = p.deal(st.k), can = [0, 1, 2].filter(d => d !== pick && (st.blind || d !== car)); p.play(st, can[Math.floor(z * can.length)]); } st.k++; st.open = -1; st.msg = ''; }],
    ['mode', st => st.blind ? 'Bạn quên chỗ để xe' : 'Bạn nhớ chỗ để xe', st => { Object.assign(st, PLAY.montyhost.make(), {k: st.k + 1, blind: !st.blind}); }]
  ],
  draw(st, h, zone) {
    const {car, pick} = this.deal(st.k), done = st.open >= 0, r = st.n ? st.sw / st.n : 0;
    const goat = (x, y) => K.C(x, y, 11, 't') + K.L(x - 8, y - 9, x - 13, y - 19, 't', {w: 3}) + K.L(x + 8, y - 9, x + 13, y - 19, 't', {w: 3}) + K.C(x - 4, y - 2, 1.8, 's2') + K.C(x + 4, y - 2, 1.8, 's2'), auto = (x, y) => K.R(x - 20, y - 6, 40, 12, 'o', {r: 4}) + K.R(x - 11, y - 16, 22, 12, 'o', {r: 4}) + K.C(x - 11, y + 7, 5, 't') + K.C(x + 11, y + 7, 5, 't');
    return K.seq(3, i => { const x = 40 + i * 118, see = done || !st.blind; return K.R(x, 26, 84, 106, i === st.open ? 's2' : 's3', {r: 6, s: i === pick ? 'b' : 'd', sw: i === pick ? 4 : 1.5, da: i === st.open ? '5 4' : ''}) + (see ? (i === car ? auto : goat)(x + 42, 82) : K.T(x + 42, 92, '?', {z: 30, c: 'd'})) + K.T(x + 42, 48, i === pick ? 'khách chọn' : i === st.open ? 'đã mở' : '', {z: 12, c: i === pick ? 'b' : 'd'}) + zone(i, x, 26, 84, 106, 'Mở cửa ' + (i + 1)); }).join('')
      + ['giữ cửa cũ', 'đổi cửa'].map((s, i) => { const v = i ? r : st.n ? 1 - r : 0, y = 166 + i * 34; return K.T(118, y + 13, s, {a: 'end', z: 13}) + K.R(128, y, 190, 18, 's3', {r: 4}) + K.R(128, y, 190 * v, 18, i ? 'g' : 'b', {r: 4}) + K.T(328, y + 14, st.n ? K.pc(v) : '…', {a: 'start', z: 13, w: 700}); }).join('') + K.L(128 + 190 * 2 / 3, 160, 128 + 190 * 2 / 3, 222, 'o', {da: '4 3', w: 2}) + K.T(128 + 190 * 2 / 3, 238, '2/3', {z: 12, c: 'o'}) + K.T(200, 264, `${st.n} ván tính điểm${st.bust ? `, ${st.bust} ván lộ xe phải bỏ` : ''}`, {z: 13, c: 'd'});
  },
  say(st) { return st.msg || (st.blind ? 'Giờ bạn không nhớ xe ở đâu, chỉ mở bừa một cửa. Ván nào lộ xe thì bỏ.' : 'Để ý xem: có mấy cửa bạn thật sự được phép mở?'); },
  goals: [
    {ask: 'Dẫn đủ 4 ván bằng tay.', ok: st => st.hand >= 4 && !st.blind, say: 'Khi khách chọn trượt, bạn không có quyền lựa chọn nào. Chính sự ép buộc ấy chỉ chỗ cho khách.'},
    {ask: 'Chơi nhanh cho đủ 200 ván rồi đọc hai thanh.', ok: st => !st.blind && st.n >= 200, say: 'Khách chọn trượt lần đầu với xác suất $2/3$, và cứ trượt là đổi sẽ trúng.'},
    {ask: 'Đổi sang người dẫn hay quên và chơi ít nhất 200 ván tính điểm.', ok: st => st.blind && st.n >= 200, say: 'Giữ và đổi giờ ngang nhau, khoảng 50%. Cùng thấy một con dê, nhưng dê lộ ra vì may mắn thì không cho biết thêm gì về cửa kia.'}
  ],
  demo: [e => { const p = PLAY.montyhost; for (let i = 0; i < 4; i++) { const {car, pick} = p.deal(e.st.k); e.press([0, 1, 2].find(d => d !== car && d !== pick)); e.btn('next'); } }, e => { e.btn('many'); e.btn('many'); }, e => { e.btn('mode'); K.seq(4).forEach(() => e.btn('many')); }]
};
PLAY.shapefit = {
  t: 'Ghép hai shape',
  hook: 'Bấm vào hai ô của $B$ để đổi shape của nó. PyTorch so từ phải sang trái và tự nhân bản những ô còn thiếu, vẽ bằng nét đứt. Số trong ô cho biết phần tử nào của $B$ được dùng.',
  make: () => ({a: [3, 4], b: [0, 3]}),
  press(st, id) { const i = +id, o = i ? [1, 3, 4] : [0, 1, 3, 4], b = [...st.b]; b[i] = o[(o.indexOf(b[i]) + 1) % o.length]; st.b = b; },
  btn: [['a', st => `A có shape (${st.a.join(', ')})`, st => { st.a = st.a[1] === 4 ? [4, 1] : [3, 4]; }]],
  out(st) { const r = [0, 1].map(i => { const x = st.a[i], y = st.b[i] || 1; return x === y || y === 1 ? x : x === 1 ? y : 0; }); return r[0] && r[1] ? r : null; },
  draw(st, h, zone) {
    const o = this.out(st), C = 23, b = [st.b[0] || 1, st.b[1]], grid = (x, real, all, c, lab) => K.seq(all[0], i => K.seq(all[1], j => { const own = i < real[0] && j < real[1]; return K.R(x + j * C + 1, 122 + i * C, C - 2, C - 2, own ? c : 'n', {r: 3, o: own ? .75 : 1, s: c, sw: 1.2, da: own ? '' : '3 3'}) + (lab ? K.T(x + j * C + C / 2, 137 + i * C, lab(i, j), {z: 12, c: own ? 't' : c}) : ''); }).join('')).join('');
    const bi = (i, j) => String((b[0] === 1 ? 0 : i) * b[1] + (b[1] === 1 ? 0 : j)), ok = i => { const y = st.b[i] || 1; return st.a[i] === y || y === 1 || st.a[i] === 1; };
    return K.T(28, 52, 'A', {w: 700, c: 'b'}) + K.T(28, 98, 'B', {w: 700, c: 'o'}) + [0, 1].map(i => { const x = 60 + i * 56; return K.R(x, 30, 44, 34, 's2', {s: 'b', r: 6}) + K.T(x + 22, 53, String(st.a[i]), {w: 700}) + K.R(x, 76, 44, 34, 's3', {s: 'o', r: 6, sw: 2.5}) + K.T(x + 22, 99, st.b[i] ? String(st.b[i]) : 'trống', {w: 700, z: st.b[i] ? 16 : 12}) + zone(i, x, 76, 44, 34, `Chiều ${i ? 'cuối' : 'đầu'} của B: ${st.b[i] || 'trống'}`) + K.C(x + 22, 70, 4, ok(i) ? 'g' : 'r'); }).join('')
      + K.T(180, 76, '→', {z: 20, c: 'd'}) + K.T(294, 66, o ? `kết quả (${o.join(', ')})` : 'không ghép được', {w: 700, c: o ? 'g' : 'r'}) + K.T(294, 88, o ? `${o[0] * o[1]} ô` : `chiều ${ok(1) ? 'đầu' : 'cuối'}: ${ok(1) ? st.a[0] : st.a[1]} gặp ${ok(1) ? st.b[0] : st.b[1]}`, {z: 13, c: 'd'})
      + grid(20, st.a, o || st.a, 'b') + grid(152, b, o || b, 'o', bi) + (o ? grid(290, o, o, 'g', bi) : K.R(290, 122, 90, 68, 'n', {s: 'r', da: '4 4'}) + K.T(335, 162, 'lỗi', {c: 'r', w: 700})) + K.T(66, 240, 'A', {z: 13, c: 'b'}) + K.T(198, 240, 'B', {z: 13, c: 'o'}) + K.T(336, 240, 'A + B', {z: 13, c: 'g'}) + K.T(200, 266, 'nét đứt: phần được nhân bản, không tốn thêm bộ nhớ', {z: 12, c: 'd'});
  },
  say(st) { const o = this.out(st), sh = st.b[0] ? `(${st.b.join(', ')})` : `(${st.b[1]},)`; return !o ? `$B$ có shape ${sh}. Hai số ở cùng một chiều vừa khác nhau vừa không có số nào bằng 1, nên PyTorch báo lỗi. Ít ra nó còn báo.` : st.a[1] === 1 && o[1] > 1 ? `$A$ là một cột, $B$ có shape ${sh}. Cả hai cùng bị kéo giãn, và không có cảnh báo nào.` : `$B$ có shape ${sh}. Nhìn các con số để biết phần tử nào của $B$ rơi vào ô nào.`; },
  goals: [
    {ask: 'Cộng cho mỗi cột của $A$ một số riêng: bốn cột, bốn số.', ok: st => { const p = PLAY.shapefit; return st.a[1] === 4 && !!p.out(st) && st.b[1] === 4 && st.b[0] < 2; }, say: 'Shape (4,) hoặc (1, 4): chiều cuối khớp nhau, chiều đầu được nhân bản xuống ba hàng.'},
    {ask: 'Giờ cộng cho mỗi hàng một số riêng: ba hàng, ba số.', ok: st => st.a[1] === 4 && st.b[0] === 3 && st.b[1] === 1, say: 'Shape (3,) thì hỏng vì PyTorch so từ bên phải. Phải thêm một chiều để thành (3, 1).'},
    {ask: 'Đổi $A$ thành (4, 1), rồi để hai danh sách bốn số cộng nhau ra tận 16 ô.', ok: st => { const o = PLAY.shapefit.out(st); return st.a[1] === 1 && !!o && o[0] === 4 && o[1] === 4 && st.b[0] < 2; }, say: 'Đây là lỗi kinh điển khi tính loss: dự đoán (4, 1) trừ nhãn (4,) ra bảng 4×4, loss vẫn chạy và vẫn sai.'}
  ],
  demo: [e => e.press(1), e => { e.press(1); e.press(0); e.press(0); }, e => { e.btn('a'); e.press(1); e.press(1); e.press(0); e.press(0); }]
};
PLAY.fiveline = {
  t: 'Xếp lại năm dòng huấn luyện',
  hook: 'Năm dòng này đang đứng sai thứ tự nên mô hình không học được gì. Kéo chấm ở đầu mỗi dòng lên xuống để xếp lại, rồi bấm chạy. Đường xanh cần tiến tới vạch cam.',
  D: {f: ['pred = model(x)', 'b'], l: ['loss = loss_fn(pred, y)', 'p'], z: ['opt.zero_grad()', 'o'], b: ['loss.backward()', 'r'], s: ['opt.step()', 'g']},
  make: () => ({o: ['f', 'l', 'b', 'z', 's'], path: null, err: ''}),
  y: i => 44 + i * 40,
  drag: Object.fromEntries(['f', 'l', 'z', 'b', 's'].map(k => [k, (st, x, y) => { if (!st.o.includes(k)) return; const o = st.o.filter(v => v !== k), i = K.clamp(Math.round((y - 44) / 40), 0, o.length); o.splice(i, 0, k); if (o.join('') !== st.o.join('')) { st.o = o; st.path = null; st.err = ''; } }])),
  sim(o) { // một tham số w, loss = ½(w − 3)², learning rate 0,3
    let w = 0, g = 0, pred = null, loss = null; const path = [0];
    for (let t = 0; t < 24; t++) { for (const k of o) { if (k === 'f') pred = w; if (k === 'l') { if (pred === null) return [null, 'loss_fn cần pred, mà pred chưa có.']; loss = pred - 3; } if (k === 'z') g = 0; if (k === 'b') { if (loss === null) return [null, 'backward cần loss, mà loss chưa có.']; g += loss; } if (k === 's') w -= .3 * g; } path.push(w); }
    return [path, ''];
  },
  learned: st => !!st.path && st.path.slice(-4).every(v => Math.abs(v - 3) < .1),
  btn: [['run', 'Chạy 24 batch', st => { [st.path, st.err] = PLAY.fiveline.sim(st.o); }], ['zero', st => st.o.includes('z') ? 'Xóa dòng zero_grad' : 'Trả lại zero_grad', st => { st.o = st.o.includes('z') ? st.o.filter(k => k !== 'z') : [...st.o.slice(0, 2), 'z', ...st.o.slice(2)]; st.path = null; st.err = ''; }]],
  draw(st, h) {
    const X = t => 252 + t * 5.4, Y = v => 190 - (v + 1) * 18;
    return K.T(120, 20, 'mỗi batch chạy từ trên xuống', {z: 12, c: 'd'}) + st.o.map((k, i) => K.R(44, this.y(i) - 15, 184, 30, 's3', {r: 6, s: this.D[k][1]}) + K.T(54, this.y(i) + 5, this.D[k][0], {a: 'start', z: 13})).join('') + K.L(26, 32, 26, this.y(st.o.length - 1) + 12, 'l', {w: 2, ar: 1}) + K.R(248, 28, 138, 184, 's2', {r: 6, s: 'l'}) + K.L(252, Y(3), 382, Y(3), 'o', {w: 2, da: '5 4'}) + (st.path ? K.P(st.path.map((v, t) => [X(t), Y(K.clamp(v, -1, 7.8))]), 'b', {w: 3}) + K.C(X(24), Y(K.clamp(st.path.at(-1), -1, 7.8)), 5, 'b') : K.T(317, 180, st.err ? 'báo lỗi' : 'chưa chạy', {c: st.err ? 'r' : 'd', w: 700})) + K.T(317, 232, 'tham số w, vạch cam: đích', {z: 12, c: 'd'}) + K.T(200, 268, st.path ? `sau 24 batch: w = ${K.N(st.path.at(-1))}, cần 3` : 'đích: w = 3', {w: 700}) + st.o.map((k, i) => h(k, 26, this.y(i), {c: this.D[k][1], r: 8, label: this.D[k][0], val: 'dòng ' + (i + 1)})).join('');
  },
  say(st) {
    if (st.err) return st.err + ' Lỗi kiểu này dễ chịu, vì nó dừng ngay và nói rõ.';
    if (!st.path) return st.o.includes('z') ? 'Hỏi từng dòng: nó cần thứ gì đã được tính ở phía trên?' : 'Không có zero_grad thì gradient mỗi batch cộng dồn vào gradient cũ.';
    if (this.learned(st)) return 'Tham số đi thẳng về đích rồi đứng yên.';
    const p = st.path; return Math.max(...p) - Math.min(...p) < .01 ? 'Không có lỗi nào, mà tham số cũng không nhúc nhích: gradient bị xóa ngay trước khi step kịp dùng.' : 'Tham số chạy qua chạy lại mãi, vì mỗi bước đang dùng tổng gradient của tất cả batch trước.';
  },
  goals: [
    {ask: 'Xếp lại để tham số học được và dừng ở đích.', ok: st => PLAY.fiveline.learned(st), say: 'Xóa gradient cũ rồi mới backward, rồi mới step. Giữa backward và step không được xóa gì.'},
    {ask: 'Xóa hẳn dòng zero_grad và chạy lại.', ok: st => !st.o.includes('z') && !!st.path, say: 'Không báo lỗi gì, loss vẫn in ra, nhưng gradient cộng dồn làm tham số dao động quanh đích mãi.'},
    {ask: 'Trả zero_grad lại, đặt nó ở dòng đầu tiên hoặc dòng cuối cùng, mà vẫn học được.', ok: st => PLAY.fiveline.learned(st) && (st.o[0] === 'z' || st.o[4] === 'z'), say: 'Vòng lặp nối cuối với đầu, nên có nhiều thứ tự đúng. Điều cần giữ là: xóa, backward, step, theo đúng vòng ấy.'}
  ],
  demo: [e => { e.drag('z', 0, 84); e.btn('run'); }, e => { e.btn('zero'); e.btn('run'); }, e => { e.btn('zero'); e.drag('z', 0, 204); e.btn('run'); }]
};

}

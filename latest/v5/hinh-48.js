{ const K = ANIM_V5.kit;
/* Diffusion và flow matching: dòng chảy, ảnh nhiễu, đoán gốc, đẩy lệch, nối cặp. */
const pick = (a, b, c) => { let s = Math.imul(a + 1, 40503) ^ Math.imul(b + 7, 2246822507) ^ Math.imul(c + 3, 3266489909); s = Math.imul(s ^ s >>> 15, 739982445); s = Math.imul(s ^ s >>> 12, 695872825); const r = K.rng(s ^ s >>> 15); r(); return r(); };
const norm = (a, b, c) => Math.sqrt(-2 * Math.log(1 - pick(a, b, c) * .9999)) * Math.cos(2 * Math.PI * pick(a, b, c + 50));
const qn = p => { let a = -5, b = 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, t = 1 / (1 + .2316419 * Math.abs(m)), d = .39894228 * Math.exp(-m * m / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); (m > 0 ? 1 - d : d) < p ? a = m : b = m; } return (a + b) / 2; };
PLAY.dongcat = {
  t: 'Nắn dòng nước',
  hook: 'Đám hạt xuất phát từ nhiễu ở trên và trôi xuống dưới. Năm chấm cam là vận tốc tại năm chỗ: kéo lên thì nước chảy sang phải, kéo xuống thì sang trái. Hãy đưa cả đám vào vệt xanh.',
  xs: [-3, -1, 1, 3, 5], z: K.seq(24, i => qn((i + .5) / 24)),
  make: () => ({v: [0, 0, 0, 0, 0]}),
  vel(st, x) { const u = K.clamp((x + 3) / 2, 0, 3.999), i = Math.floor(u); return K.mix(st.v[i], st.v[i + 1], u - i); },
  path(st, z) { const p = [z]; let x = z; for (let i = 0; i < 40; i++) { const a = this.vel(st, x), b = this.vel(st, x + a / 80); x += b / 40; p.push(x); } return p; },
  end(st) { return this.z.map(z => this.path(st, z)[40]); },
  stat(st) { const e = this.end(st), m = K.sum(e) / 24; return [m, Math.sqrt(K.sum(e.map(x => (x - m) ** 2)) / 24)]; },
  drag: Object.fromEntries([0, 1, 2, 3, 4].map(i => ['v' + i, (st, x, y) => { st.v[i] = Math.round(K.clamp((214 - y) / 7, -6, 6) * 10) / 10; }])),
  draw(st, h) {
    const X = x => K.clamp(200 + (x - 1) * 37, 6, 394), Y = i => 24 + i * 2.8, V = v => 214 - v * 7, [m, s] = this.stat(st);
    return K.R(X(1.5), 128, X(2.5) - X(1.5), 18, 'g', {r: 5, o: .35}) + this.z.map(z => { const p = this.path(st, z); return K.P(p.map((x, i) => [X(x), Y(i)]), 'b', {w: 1.3, o: .5}) + K.C(X(z), 24, 3, 'd') + K.C(X(p[40]), 136, 4, 'b'); }).join('')
      + K.T(8, 16, 'nhiễu', {a: 'start', z: 12, c: 'd'}) + K.T(392, 16, `trung bình ${K.N(m)} · độ rộng ${K.N(s)}`, {a: 'end', w: 700, z: 13}) + K.T(X(2), 160, 'đích', {z: 12, c: 'g', w: 700})
      + K.L(12, 214, 388, 214, 'd', {w: 1.5, da: '4 4'}) + K.P([[6, V(st.v[0])], ...this.xs.map((x, i) => [X(x), V(st.v[i])]), [394, V(st.v[4])]], 'o', {w: 2.5}) + K.T(8, 160, 'kéo lên: sang phải', {a: 'start', z: 12, c: 'd'}) + K.T(8, 275, 'kéo xuống: sang trái', {a: 'start', z: 12, c: 'd'}) + K.T(392, 275, 'vận tốc tại từng chỗ', {a: 'end', z: 12, c: 'd'})
      + this.xs.map((x, i) => h('v' + i, X(x), V(st.v[i]), {c: 'o', r: 8, hit: 20, label: 'Vận tốc tại x = ' + x, val: K.N(st.v[i], 1)})).join('');
  },
  say(st) { const [m, s] = this.stat(st); return m > 1.8 && m < 2.2 ? s > .6 ? `Trung bình đúng rồi, nhưng đám hạt còn rộng $${K.NM(s)}$. Muốn nó hẹp lại, phía trái phải chảy nhanh hơn phía phải.` : `Cả đám đã gom quanh vệt xanh với độ rộng $${K.NM(s)}$. Đường của hai hạt không bao giờ cắt nhau.` : 'Vận tốc như nhau ở mọi chỗ thì cả đám chỉ dời đi. Vận tốc khác nhau thì đám hạt co hoặc giãn.'; },
  goals: [
    {ask: 'Đưa trung bình của đám hạt tới gần 2 (từ $1{,}8$ tới $2{,}2$).', ok: st => { const m = PLAY.dongcat.stat(st)[0]; return m >= 1.8 && m <= 2.2; }, say: 'Dời cả đám thì dễ: chỗ nào cũng chảy sang phải với vận tốc 2 là đủ.'},
    {ask: 'Giữ trung bình đó và bóp độ rộng còn từ $0{,}4$ tới $0{,}6$.', ok: st => { const [m, s] = PLAY.dongcat.stat(st); return m >= 1.8 && m <= 2.2 && s >= .4 && s <= .6; }, say: 'Vận tốc giảm dần từ trái sang phải, nên hạt phía sau đuổi kịp hạt phía trước.'},
    {ask: 'Giờ xé đám hạt thành hai cụm, mỗi bên ít nhất 8 hạt, ở giữa gần như trống.', ok: st => { const e = PLAY.dongcat.end(st); return e.filter(x => x > -1 && x < 1).length <= 2 && e.filter(x => x <= -1).length >= 8 && e.filter(x => x >= 1).length >= 8; }, say: 'Quanh số 0, bên trái chảy sang trái và bên phải chảy sang phải. Một đám nhiễu tròn trịa đã thành hai nhóm.'}
  ],
  demo: [e => PLAY.dongcat.xs.forEach((x, i) => e.drag('v' + i, 0, 214 - 14)), e => PLAY.dongcat.xs.forEach((x, i) => e.drag('v' + i, 0, 214 - 7 * (2.7726 - .6931 * x))), e => [0, -5, 5, 0, 0].forEach((v, i) => e.drag('v' + i, 0, 214 - 7 * v))]
};
PLAY.anhnhieu = {
  t: 'Hình gì sau lớp nhiễu?',
  hook: 'Bên trái là một hình đã bị phủ nhiễu, giấu trong bốn hình ở dưới. Bên phải là hình mà máy đoán. Kéo núm nhiễu, rồi bấm vào hình bạn nghĩ là đúng.',
  names: ['mặt cười', 'ngôi nhà', 'cái cây', 'trái tim'],
  art: ['0011110001000010101001011000000110100101100110010100001000111100', '0001100000111100011111101111111101000010010110100101101001011010', '0001100000111100011111100011110001111110111111110001100000011000', '0110011011111111111111111111111101111110001111000001100000000000'].map(s => [...s.slice(0, 64)].map(c => +c)),
  make: () => ({g: 1, u: .3, ans: -1, tries: 0}),
  who: st => Math.floor(pick(st.g, 3, 71) * 4) % 4,
  ab: st => K.sig(4 - 10 * st.u),
  noisy(st) { const a = this.ab(st), k = this.who(st); return this.art[k].map((b, i) => Math.sqrt(a) * (2 * b - 1) + Math.sqrt(1 - a) * norm(st.g, i, 72)); },
  post(st) { const a = this.ab(st), x = this.noisy(st); return K.soft(this.art.map(p => K.sum(p.map((b, i) => x[i] * (2 * b - 1))) * Math.sqrt(a) / (1 - a))); },
  drag: {u: (st, x) => { st.u = K.clamp((x - 60) / 280, 0, 1); }},
  press(st, id) { if (st.ans === this.who(st)) return; st.ans = +id; st.at = this.ab(st); st.tries++; },
  btn: [['new', 'Hình khác', st => { st.g++; st.ans = -1; st.tries = 0; }]],
  draw(st, h, zone) {
    const x = this.noisy(st), q = this.post(st), d = K.seq(64, i => K.sum(q.map((w, k) => w * this.art[k][i]))), px = (ox, oy, s, f) => K.seq(64, i => { const o = K.clamp(f(i), 0, 1); return o < .03 ? '' : K.R(ox + (i % 8) * s, oy + (i >> 3) * s, s - 1, s - 1, 'b', {r: 1.5, o: Math.round(o * 100) / 100}); }).join('');
    return K.R(54, 26, 116, 116, 's3', {r: 6}) + px(56.5, 28.5, 14, i => (x[i] + 2) / 4) + K.R(230, 26, 116, 116, 's3', {r: 6}) + px(232.5, 28.5, 14, i => d[i]) + K.T(112, 18, 'bạn thấy', {z: 13, w: 700}) + K.T(288, 18, 'máy đoán', {z: 13, w: 700}) + K.T(200, 88, '→', {z: 22, c: 'd'})
      + this.art.map((p, k) => { const X = 13 + k * 95, on = st.ans === k, good = k === this.who(st); return K.R(X, 158, 89, 52, on ? 's3' : 's2', {r: 8, s: on ? (good ? 'g' : 'r') : 'l', sw: on ? 3 : 1.5}) + px(X + 5, 164, 5, i => p[i]) + K.T(X + 67, 189, K.N(100 * q[k], 0) + '%', {z: 12, w: 700, c: q[k] > .5 ? 'o' : 'd'}) + zone(k, X, 158, 89, 52, 'Đoán ' + this.names[k], {on}); }).join('')
      + K.L(60, 236, 340, 236, 's3', {w: 8}) + K.T(52, 241, 'rõ', {a: 'end', z: 13, c: 'd'}) + K.T(358, 241, 'nhiễu', {a: 'start', z: 13, c: 'd'}) + K.T(200, 268, `phần tín hiệu còn lại: ${K.N(100 * this.ab(st), 1)}%`, {w: 700, z: 13}) + h('u', 60 + 280 * st.u, 236, {c: 'o', label: 'Mức nhiễu', val: `tín hiệu còn ${K.N(100 * this.ab(st), 1)}%`});
  },
  say(st) { const q = this.post(st), a = this.ab(st), m = Math.max(...q); return (st.ans < 0 ? '' : st.ans === this.who(st) ? `Đúng, là ${this.names[st.ans]}. ` : 'Chưa đúng, thử hình khác. ') + (m < .4 ? 'Máy không chắc hình nào, nên nó đưa ra trung bình của cả bốn hình.' : a > .4 ? 'Hình còn rõ, máy nhận ra ngay.' : m > .95 ? `Tín hiệu chỉ còn $\\bar\\alpha=${K.NM(a, 3)}$ mà máy vẫn chắc, vì nó gom bằng chứng từ cả 64 điểm ảnh.` : 'Máy đang trộn vài hình theo xác suất của chúng.'); },
  goals: [
    {ask: 'Kéo nhiễu lên tới khi không hình nào được máy tin quá $40\\%$.', ok: st => Math.max(...PLAY.anhnhieu.post(st)) < .4, say: 'Hình đoán thành một vệt nhòe. Khi không biết, câu trả lời tốt nhất theo sai số bình phương là trung bình.'},
    {ask: 'Đoán trúng hình gốc khi tín hiệu còn dưới $20\\%$.', ok: st => st.ans === PLAY.anhnhieu.who(st) && st.at < .2, say: 'Mắt bạn đang làm đúng việc của mạng khử nhiễu: tìm hình sạch khớp nhất với đám chấm.'},
    {ask: 'Tìm chỗ tín hiệu còn dưới $10\\%$ mà máy vẫn chắc trên $95\\%$. Không được thì đổi hình khác.', ok: st => PLAY.anhnhieu.ab(st) < .1 && Math.max(...PLAY.anhnhieu.post(st)) > .95, say: 'Từng điểm ảnh gần như chỉ là nhiễu, nhưng 64 điểm cùng nói thì vẫn ra hình. Vì vậy bố cục chung hiện ra sớm.'}
  ],
  demo: [e => e.drag('u', 340, 0), e => { e.drag('u', 60 + 280 * .56, 0); e.press(PLAY.anhnhieu.who(e.st)); }, e => { for (let g = 0; g < 12; g++) { for (let u = .7; u > .62; u -= .01) { e.drag('u', 60 + 280 * u, 0); if (PLAY.anhnhieu.goals[2].ok(e.st)) return; } e.btn('new'); } }]
};
PLAY.doangoc = {
  t: 'Mũi tên chỉ về gốc',
  hook: 'Dữ liệu sạch chỉ có hai giá trị, −1 và +1. Đẩy chấm xanh sang ngang để đặt một điểm đã nhiễu, đẩy ra xa để tăng mức nhiễu. Mũi tên dưới sàn cho biết máy đoán điểm gốc ở đâu.',
  make: () => ({x: -.6, s: .8, w: .5}),
  D: (x, s, w) => Math.tanh(x / (s * s) + .5 * Math.log(w / (1 - w))),
  view: {at: [.05, -.62, .2], span: 5.9, yaw: -14, pitch: 42, floor: -.02},
  dial: {s: {label: 'Mức nhiễu $\\sigma$', min: .25, max: 2, step: .05}},
  drag: {x: (st, p) => { st.x = K.clamp(p[0] / 1.15, -2.5, 2.5); st.s = K.clamp((p[1] + .26) / 1.9 + 1.12, .25, 2); }},
  btn: [['w', st => st.w > .3 ? 'Cụm phải còn 10%' : 'Trả lại 50/50', st => { st.w = st.w > .3 ? .1 : .5; }]],
  world(st, w) {
    const X = x => 1.15 * x, Y = s => (s - 1.12) * 1.9, f = (x, s) => (((1 - st.w) * Math.exp(-((x + 1) ** 2) / 2 / s ** 2) + st.w * Math.exp(-((x - 1) ** 2) / 2 / s ** 2)) / s) ** .7 * .62, minus = x => K.N(x).replace('-', '−');
    const d = this.D(st.x, st.s, st.w), d0 = this.D(st.x, st.s, .5), y = Y(st.s), fr = Y(.25) - .75, low = y - .26;
    w.sheet([X(-2.6), fr, 0], [X(5.2), 0, 0], [0, Y(2.05) - fr, 0], 's3', {o: .6});
    [[-1, 1 - st.w], [1, st.w]].forEach(([v, m]) => { w.rod([X(v), fr, .012], [X(v), Y(2.05), .012], .012 + .03 * m, 'g', {tip: `Cụm $${v > 0 ? '+1' : '-1'}$ giữ $${K.NM(100 * m, 0)}\\%$ dữ liệu`}); w.text([X(v), fr, 0], `${v > 0 ? '+1' : '−1'} (${K.pc(m)})`, {c: 'g', w: 700, dy: 13}); });
    w.skin((a, b) => { const x = K.mix(-2.6, 2.6, a), s = K.mix(st.s, 2.05, b); return [X(x), Y(s), f(x, s)]; }, {n: [50, Math.max(2, Math.round((2.05 - st.s) * 18))], c: 's3', c2: 'b', lo: 0, hi: .9, o: .95, wire: 4});
    w.skin((a, b) => { const x = K.mix(-2.6, 2.6, a); return [X(x), y, f(x, st.s) * b]; }, {n: [50, 1], c: 'b', o: .45, wire: 0});
    w.line(K.seq(91, i => { const x = K.mix(-2.6, 2.6, i / 90); return [X(x), y, f(x, st.s) + .01]; }), 'b', {r: .028});
    const top = [X(st.x), y - .02, f(st.x, st.s) + .12], arrow = (q, e, c, r, tip) => { if (Math.abs(e - st.x) > .04) w.arrow([X(st.x), q, .05], [X(e), q, .05], c, {r, tip}); w.ring([X(e), q, .03], .13, [0, 0, 1], c, {r: .02, m: 24}); };
    w.dash(top, [X(st.x), low, .04], 'b', {r: .013}); w.ball(top, .1, 'b', {tip: `Mật độ tại chỗ $${K.NM(st.x)}$: chỗ càng cao càng dễ gặp`}); arrow(low, d, 'o', .045, `Máy đoán gốc ở $${K.NM(d)}$`);
    if (st.w < .3) arrow(low - .32, d0, 'd', .028, `Nếu hai cụm 50/50, máy đoán $${K.NM(d0)}$`);
    w.grip('x', [X(st.x), low, .1], {r: .13, c: 'b', label: 'Điểm đã nhiễu', val: `ở ${K.N(st.x)}, mức nhiễu ${K.N(st.s)}`});
    w.hud(200, 292, `chấm ở ${minus(st.x)} · máy đoán gốc ở ${minus(d)}`, {w: 700, c: 'o'}); if (st.w < .3) w.hud(14, 270, 'xám: nếu 50/50', {a: 'start', z: 12, c: 'd'});
  },
  say(st) { const d = this.D(st.x, st.s, st.w), n = Math.round((d - st.x) / st.s ** 2 * 100) / 100 || 0; return `$\\hat x_0=${K.NM(d)}$, nên score là $(\\hat x_0-x)/\\sigma^2=${K.NM(n)}$. ${Math.abs(n) < .05 ? 'Mũi tên gần như biến mất: chỗ này đã cân bằng.' : `Nó đẩy điểm về phía ${n > 0 ? 'phải' : 'trái'}.`}`; },
  goals: [
    {ask: 'Đặt chấm xanh từ $0{,}5$ trở lên mà máy vẫn đoán gần 0 (dưới $0{,}3$).', ok: st => st.w === .5 && st.x >= .5 && Math.abs(PLAY.doangoc.D(st.x, st.s, .5)) < .3, say: 'Nhiễu lớn thì vị trí của bạn chẳng nói được gì nhiều. Máy trả lời bằng trung bình của hai cụm.'},
    {ask: 'Đặt chấm trong khoảng $0{,}2$ tới $0{,}4$ mà máy đoán chắc từ $0{,}95$ trở lên.', ok: st => st.x >= .2 && st.x <= .4 && PLAY.doangoc.D(st.x, st.s, st.w) >= .95, say: 'Nhiễu nhỏ thì hơi lệch phải cũng đủ kết luận. Cùng một chỗ, hai mức nhiễu, hai câu trả lời.'},
    {ask: 'Cho cụm phải còn $10\\%$, rồi tìm một chỗ mà mũi tên y hệt lúc 50/50.', ok: st => st.w < .3 && Math.abs(PLAY.doangoc.D(st.x, st.s, st.w) - PLAY.doangoc.D(st.x, st.s, .5)) < .01, say: 'Đứng sát một cụm, score chỉ biết cụm đó. Tỉ lệ giữa hai cụm nằm ở vùng giữa, nơi hầu như không có mẫu để học.'}
  ],
  demo: [e => { e.drag('x', [1.15 * .6, 1.9 * .88 - .26, 0]); }, e => { e.drag('x', [1.15 * .3, 1.9 * (.35 - 1.12) - .26, 0]); }, e => { e.btn('w'); e.drag('x', [1.15, 1.9 * (.35 - 1.12) - .26, 0]); }]
};
PLAY.daylech = {
  t: 'Đẩy lệch đúng lúc',
  hook: 'Mười hai điểm đang được khử nhiễu, rơi từ trên xuống. Bấm Chạy, rồi bấm Đẩy lệch vào lúc bạn chọn. Đường xám là số phận của chính các điểm đó nếu bạn không đụng vào.',
  L: Math.log(26), n: 100, lam: 0,
  make: () => ({lam: 0, p: 0, push: -1, run: false, k: 1}),
  sim(st, sh) { const d = this.L / this.n, m = Math.floor(st.p * this.n); return K.seq(12, i => { let y = qn((i + .5) / 12); const a = [y]; for (let j = 0; j < m; j++) { if (sh && j === Math.floor(st.push * this.n)) y += 1.5; y += -(st.lam ** 2) / 2 * y * d + st.lam * Math.sqrt(d) * norm(st.k * 50 + i, j, 81); a.push(y); } if (sh && m === Math.floor(st.push * this.n)) a[a.length - 1] += 1.5; return a; }); },
  left(st) { return st.push < 0 ? 0 : 1.5 * Math.exp(-(st.lam ** 2) / 2 * this.L * Math.max(0, st.p - st.push)); },
  tick(st, dt) { st.p = Math.min(1, st.p + dt / 5); if (st.p >= 1) st.run = false; },
  btn: [
    ['run', st => st.run ? 'Dừng' : st.p >= 1 ? 'Thả lại' : 'Chạy', st => { if (st.p >= 1) { st.p = 0; st.push = -1; st.k++; } st.run = !st.run; }],
    ['push', 'Đẩy lệch', st => { st.push = st.p; }, st => st.push < 0 && st.p < 1],
    ['lam', st => ['ODE: không thêm nhiễu', 'SDE: có thêm nhiễu', 'SDE: nhiễu gấp đôi'][st.lam], st => { st.lam = (st.lam + 1) % 3; st.p = 0; st.push = -1; st.run = false; }]
  ],
  draw(st) {
    const X = y => K.clamp(136 + y * 36, 6, 296), Y = j => 26 + j * 2, tr = (A, c, w, o) => A.map(a => K.P(a.map((y, j) => [X(y), Y(j)]), c, {w, o})).join(''), l = this.left(st), A = this.sim(st, false), B = st.push < 0 ? null : this.sim(st, true);
    return K.T(150, 16, 'toàn nhiễu', {z: 12, c: 'd'}) + K.T(150, 246, 'ảnh sạch', {z: 12, c: 'd'}) + K.L(10, 26, 290, 26, 'l') + K.L(10, 226, 290, 226, 'd', {w: 1.5}) + tr(A, B ? 'd' : 'b', 1.5, B ? .4 : .8) + (B ? tr(B.map(a => a), 'o', 1.8, .9) + K.L(10, Y(st.push * 100), 290, Y(st.push * 100), 'r', {da: '4 4', w: 1.5}) : '') + (B || A).map(a => K.C(X(a.at(-1)), Y(a.length - 1), 4, B ? 'o' : 'b')).join('')
      + K.T(346, 40, 'độ lệch', {w: 700}) + K.T(346, 58, 'còn lại', {w: 700}) + K.R(330, 72, 32, 150, 's3', {r: 6}) + K.R(330, 222 - 100 * l, 32, 100 * l, 'o', {r: 6}) + [.5, 1.2].map(v => K.L(324, 222 - 100 * v, 368, 222 - 100 * v, 't', {w: 1.5, da: '3 3'}) + K.T(372, 226 - 100 * v, K.N(v), {a: 'start', z: 12, c: 'd'})).join('') + K.T(346, 246, K.N(l), {z: 18, w: 700, c: 'o'}) + K.T(200, 270, st.push < 0 ? 'chưa đẩy' : `đã đẩy khi đi được ${K.N(100 * st.push, 0)}% đường`, {z: 13, c: 'd'});
  },
  say(st) { return !st.lam ? 'Không có nhiễu mới, nên mỗi điểm giữ nguyên chỗ đứng tương đối của nó. Lỗi cũng được giữ nguyên.' : `Mỗi bước trộn thêm nhiễu mới và kéo về giữa, nên lỗi co lại theo $e^{-\\lambda^2\\ell/2}$, với $\\lambda=${st.lam}$ và $\\ell$ là quãng đường còn lại sau cú đẩy.`; },
  goals: [
    {ask: 'Với ODE, đẩy lệch rồi để chạy tới đích.', ok: st => !st.lam && st.push >= 0 && st.p >= 1, say: 'Đẩy sớm hay muộn cũng vậy: độ lệch 1,5 tới đích còn nguyên 1,5.'},
    {ask: 'Đổi sang SDE, đẩy sao cho tới đích độ lệch còn dưới $0{,}5$.', ok: st => st.lam > 0 && st.push >= 0 && st.p >= 1 && PLAY.daylech.left(st) < .5, say: 'Lỗi xảy ra sớm thì còn nhiều đường để quên. Nhiễu mới đã xóa dấu vết của nó.'},
    {ask: 'Vẫn dùng SDE, nhưng đẩy sao cho tới đích độ lệch còn trên $1{,}2$.', ok: st => st.lam > 0 && st.push >= 0 && st.p >= 1 && PLAY.daylech.left(st) > 1.2, say: 'Lỗi ở gần đích thì SDE cũng không kịp quên. Nhiễu chỉ chữa được những gì xảy ra trước đó đủ lâu.'}
  ],
  demo: (() => { const go = (e, at) => { e.btn('run'); while (e.st.p < at) e.tick(.05); e.btn('push'); let n = 0; while (e.st.p < 1 && n++ < 200) e.tick(.05); }; return [e => go(e, .3), e => { e.btn('lam'); go(e, .1); }, e => { e.btn('run'); e.btn('run'); go(e, .9); }]; })()
};
PLAY.noicap = {
  t: 'Gỡ rối những sợi dây',
  hook: 'Mỗi điểm nhiễu bên trái được nối với một điểm dữ liệu bên phải. Bấm hai điểm bên phải để đổi dây của chúng cho nhau. Đường cam là dòng chảy mà mạng học được từ mớ dây đó.',
  a: [62, 84, 106, 132, 154, 176], b: [36, 70, 104, 138, 172, 206],
  make: () => ({p: [3, 0, 5, 1, 4, 2], sel: -1, n: 2}),
  cross: p => { let c = 0; for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if (p[j] > p[i]) c++; return c; },
  flow(st) { return this.a.map(y0 => { let y = y0; const o = [y]; for (let k = 0; k < st.n; k++) { const t = k / st.n, l = K.seq(6, i => -((y - K.mix(this.a[i], this.b[st.p[i]], t)) ** 2) / 2 / 49), w = K.soft(l); y += K.sum(w.map((q, i) => q * (this.b[st.p[i]] - this.a[i]))) / st.n; o.push(y); } return o; }); },
  hits(st) { const F = this.flow(st); return this.b.filter(b => F.some(o => Math.abs(o.at(-1) - b) < 12)).length; },
  press(st, id) { const i = +id; if (st.sel < 0) st.sel = i; else { if (st.sel !== i) { const u = st.p.indexOf(st.sel), v = st.p.indexOf(i); st.p[u] = i; st.p[v] = st.sel; } st.sel = -1; } },
  btn: [['n', st => st.n === 2 ? 'Đang đi 2 bước' : 'Đang đi 20 bước', st => { st.n = st.n === 2 ? 20 : 2; }]],
  draw(st, h, zone) {
    const X = t => 50 + 294 * t, F = this.flow(st), c = this.cross(st.p), hit = this.hits(st);
    return K.T(50, 22, 'nhiễu', {z: 13, c: 'd'}) + K.T(340, 22, 'dữ liệu', {z: 13, c: 'd'}) + st.p.map((q, i) => K.L(X(0), this.a[i], X(1), this.b[q], 'b', {w: 2, o: .55})).join('') + F.map(o => K.P(o.map((y, k) => [X(k / st.n), y]), 'o', {w: 2.5}) + K.C(X(1), o.at(-1), 4, 'o')).join('') + this.a.map(y => K.C(X(0), y, 5, 'd')).join('')
      + this.b.map((y, i) => K.C(360, y, 10, st.sel === i ? 'p' : 'g', {s: st.sel === i ? 't' : 'g', sw: 2}) + zone(i, 344, y - 16, 32, 32, 'Đầu dây dữ liệu số ' + (i + 1), {on: st.sel === i})).join('')
      + K.T(200, 242, `${c} chỗ cắt nhau`, {w: 700, z: 16, c: c ? 't' : 'g'}) + K.T(200, 266, `dòng chảy trúng ${hit} trong 6 điểm dữ liệu`, {z: 13, c: 'd'});
  },
  say(st) { const c = this.cross(st.p); return c ? 'Ở chỗ hai dây cắt nhau, mạng chỉ nói được một vận tốc, nên nó trả lời bằng trung bình và đường cam bị bẻ cong.' : 'Không dây nào cắt nhau, nên trung bình ở mọi chỗ gần như trùng với chính sợi dây đó.'; },
  goals: [
    {ask: 'Giữ nguyên mớ dây, tìm cách cho dòng chảy trúng cả 6 điểm.', ok: st => PLAY.noicap.cross(st.p) >= 5 && PLAY.noicap.hits(st) === 6, say: 'Đi 20 bước nhỏ thì bám được đường cong. Bạn trả giá cho mớ rối bằng số lần gọi mạng.'},
    {ask: 'Làm rối tối đa: đủ 15 chỗ cắt.', ok: st => PLAY.noicap.cross(st.p) === 15, say: 'Mọi dây dồn qua một khe hẹp ở giữa. Với mạng nhìn hơi nhòe như ở đây, 20 bước cũng lạc mất vài điểm.'},
    {ask: 'Trúng cả 6 điểm mà chỉ đi 2 bước, không còn chỗ cắt nào.', ok: st => st.n === 2 && !PLAY.noicap.cross(st.p) && PLAY.noicap.hits(st) === 6, say: 'Điểm trên nối điểm trên, điểm dưới nối điểm dưới. Hai đầu vẫn y nguyên, chỉ đổi cách ghép, mà rẻ đi mười lần.'}
  ],
  demo: (() => { const to = (e, T) => T.forEach((q, i) => { if (e.st.p[i] !== q) { e.press(e.st.p[i]); e.press(q); } }); return [e => e.btn('n'), e => to(e, [5, 4, 3, 2, 1, 0]), e => { to(e, [0, 1, 2, 3, 4, 5]); e.btn('n'); }]; })()
};

}

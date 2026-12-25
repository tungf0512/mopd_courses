{ const K = ANIM_V5.kit;
/* Bước giải, guidance, chưng cất, RL cho diffusion, lấy mẫu có che. */
const pick = (a, b, c) => { let s = Math.imul(a + 1, 40503) ^ Math.imul(b + 7, 2246822507) ^ Math.imul(c + 3, 3266489909); s = Math.imul(s ^ s >>> 15, 739982445); s = Math.imul(s ^ s >>> 12, 695872825); const r = K.rng(s ^ s >>> 15); r(); return r(); };
const norm = (a, b, c) => Math.sqrt(-2 * Math.log(1 - pick(a, b, c) * .9999)) * Math.cos(2 * Math.PI * pick(a, b, c + 50));
const qn = p => { let a = -5, b = 5; for (let i = 0; i < 40; i++) { const m = (a + b) / 2, t = 1 / (1 + .2316419 * Math.abs(m)), d = .39894228 * Math.exp(-m * m / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); (m > 0 ? 1 - d : d) < p ? a = m : b = m; } return (a + b) / 2; };
PLAY.datbuoc = {
  t: 'Đặt mốc cho đáng tiền',
  hook: 'Dòng chảy đưa nhiễu tới hai đích, +1 và −1. Mỗi đoạn giữa hai mốc tốn một lần gọi mạng. Thêm mốc, kéo mốc sang trái phải, và làm sai số nhỏ nhất với ít bước nhất.',
  z: K.seq(18, i => qn((i + .5) / 18)),
  make: () => ({k: [], re: false}),
  v(st, x, t) { if (st.re) { const s = x < 0 ? -1 : 1; return s - (x - t * s) / (1 - t); } return (Math.tanh(t * x / (1 - t) ** 2) - x) / (1 - t); },
  path(st, z) { const T = [0, ...st.k, 1]; let x = z; const o = [[0, x]]; for (let i = 0; i + 1 < T.length; i++) { x += this.v(st, x, T[i]) * (T[i + 1] - T[i]); o.push([T[i + 1], x]); } return o; },
  w1(st) { return K.sum(this.z.map(z => Math.abs(this.path(st, z).at(-1)[1] - Math.sign(z)))) / 18; },
  drag: Object.fromEntries([0, 1, 2].map(i => ['k' + i, (st, x) => { if (i < st.k.length) st.k[i] = K.clamp((x - 30) / 340, (st.k[i - 1] || 0) + .04, (st.k[i + 1] || 1) - .04); }])),
  btn: [
    ['add', 'Thêm mốc', st => { const n = st.k.length + 2; st.k = K.seq(n - 1, i => (i + 1) / n); }, st => st.k.length < 3],
    ['del', 'Bớt mốc', st => { const n = st.k.length; st.k = K.seq(n - 1, i => (i + 1) / n); }, st => st.k.length > 0],
    ['re', st => st.re ? 'Bỏ reflow' : 'Reflow một vòng', st => { st.re = !st.re; }]
  ],
  draw(st, h) {
    const X = t => 30 + 340 * t, Y = x => 108 - 36 * x, w = this.w1(st);
    return [1, -1].map(v => K.L(370, Y(v) - 9, 370, Y(v) + 9, 'g', {w: 7}) + K.T(382, Y(v) + 5, v > 0 ? '+1' : '−1', {a: 'start', z: 12, c: 'g', w: 700}).replace('382', '378')).join('') + st.k.map(t => K.L(X(t), 14, X(t), 204, 'd', {da: '4 4', w: 1.5})).join('')
      + this.z.map(z => { const p = this.path(st, z), c = z > 0 ? 'b' : 'p'; return K.P(p.map(a => [X(a[0]), Y(a[1])]), c, {w: 1.8, o: .75}) + p.slice(1).map((a, i) => K.C(X(a[0]), Y(a[1]), i === p.length - 2 ? 4 : 2.5, c)).join('') + K.C(30, Y(z), 3, 'd'); }).join('')
      + K.L(30, 212, 370, 212, 'd', {w: 1.5}) + K.C(30, 212, 5, 'd') + K.C(370, 212, 5, 'd') + K.T(30, 234, 'nhiễu', {z: 12, c: 'd'}) + K.T(370, 234, 'đích', {z: 12, c: 'd'}) + K.T(200, 262, `${st.k.length + 1} bước · sai số ${K.N(w)}`, {z: 17, w: 700, c: w < .1 ? 'g' : 't'})
      + st.k.map((t, i) => h('k' + i, X(t), 212, {c: 'o', r: 9, hit: 20, label: 'Mốc thứ ' + (i + 1), val: 't = ' + K.N(t)})).join('');
  },
  say(st) { return st.re ? 'Sau reflow, mỗi điểm nhiễu đã có đích riêng và đi thẳng tới đó, nên đi mấy bước cũng ra cùng một kết quả.' : !st.k.length ? 'Lúc đầu chưa biết sẽ về đích nào, nên mạng chỉ tay vào trung bình của hai đích, tức số 0.' : `Mốc cuối ở $t=${K.NM(st.k.at(-1))}$. Từ đó, mạng nhảy thẳng tới dự đoán $\\mathbb{E}[x_1\\mid x_t]$ của nó.`; },
  goals: [
    {ask: 'Thêm một mốc và nhìn đám hạt tách làm hai.', ok: st => !st.re && st.k.length === 1, say: 'Một bước thì mọi hạt rơi vào 0, chỗ không có dữ liệu nào. Hai bước thì chúng bắt đầu chọn phe.'},
    {ask: 'Chỉ dùng 2 bước mà đưa sai số xuống dưới $0{,}1$.', ok: st => !st.re && st.k.length === 1 && PLAY.datbuoc.w1(st) < .1, say: 'Kéo mốc về sát cuối. Với bài toán này, mạng chỉ biết rõ đích khi đã gần tới nơi, nên hỏi lần hai muộn mới đáng.'},
    {ask: 'Đạt sai số gần 0 với đúng một bước.', ok: st => st.re && !st.k.length && PLAY.datbuoc.w1(st) < .01, say: 'Reflow học lại từ các cặp mà dòng cũ đã nối. Đường thẳng thì một bước là đủ. Ở ảnh thật, đường chỉ thẳng hơn chứ chưa thẳng hẳn.'}
  ],
  demo: [e => e.btn('add'), e => e.drag('k0', 30 + 340 * .93, 0), e => { e.btn('re'); e.btn('del'); }]
};
PLAY.cuaso = {
  t: 'Đẩy lúc nào thì vừa?',
  hook: 'Bạn muốn mẫu của lớp nằm phía trên vạch đứt. Kéo núm tím để đẩy mạnh hay nhẹ, kéo hai núm cam để chọn đoạn đường được đẩy. Cần mẫu đúng lớp mà vẫn đa dạng.',
  z: K.seq(40, i => qn((i + .5) / 40)), S: K.seq(49, i => 10 * Math.pow(.02 / 10, i / 48)),
  make: () => ({w: 1, a: 0, b: 1}),
  D(x, s, w) { const V = .25 + s * s, g = .25 / V, c = 1 + g * (x - 1), d = -1 + g * (x + 1), q = K.sig(2 * x / V), u = q * c + (1 - q) * d; return u + w * (c - u); },
  run(st) { const S = this.S; return this.z.map(z => { let x = 1 + z * Math.sqrt(100.25); const p = [x]; for (let i = 0; i < 48; i++) { const u = (i + .5) / 48, w = u >= st.a && u <= st.b ? st.w : 1; x += (x - this.D(x, S[i], w)) / S[i] * (S[i + 1] - S[i]); p.push(x); } return p; }); },
  stat(st) { const e = this.run(st).map(p => p[48]), m = K.sum(e) / 40; return {e, m, sd: Math.sqrt(K.sum(e.map(x => (x - m) ** 2)) / 40), bad: e.filter(x => x < 0).length}; },
  drag: {w: (st, x) => { st.w = Math.round(K.clamp(1 + (x - 96) / 260 * 9, 1, 10) * 10) / 10; }, a: (st, x) => { st.a = K.clamp((x - 20) / 250, 0, st.b - .06); }, b: (st, x) => { st.b = K.clamp((x - 20) / 250, st.a + .06, 1); }},
  draw(st, h) {
    const X = u => 20 + 250 * u, Y = (x, i) => K.clamp(88 - 28 * x / Math.sqrt(1.25 + this.S[i] ** 2), 14, 160), P = this.run(st), {e, m, sd, bad} = this.stat(st), B = Array(18).fill(0); e.forEach(x => B[K.clamp(Math.floor((x + 1.5) / .25), 0, 17)]++);
    return K.R(X(st.a), 12, X(st.b) - X(st.a), 150, 'o', {r: 4, o: st.w > 1 ? .22 : .1}) + P.filter((_, i) => i % 2).map(p => K.P(p.map((x, i) => [X(i / 48), Y(x, i)]), p[48] < 0 ? 'r' : 'b', {w: 1.4, o: .65})).join('') + K.L(20, 172, 270, 172, 'd', {w: 1.5}) + K.L(20, 88, 270, 88, 'd', {da: '3 4'})
      + B.map((n, k) => K.R(296, 150 - k * 7.6, Math.min(90, n * 4.2), 6.4, k < 6 ? 'r' : 'b', {r: 2, o: .85})).join('') + K.L(294, 14, 294, 158, 'd', {w: 1.5}) + K.L(290, 111.5, 386, 111.5, 'd', {da: '3 4'}) + K.T(386, 24, 'mẫu cuối', {a: 'end', z: 12, c: 'd'}) + K.T(386, 156, 'sai lớp', {a: 'end', z: 12, c: 'r'})
      + K.T(20, 196, 'nhiễu cao', {a: 'start', z: 12, c: 'd'}) + K.T(270, 196, 'gần xong', {a: 'end', z: 12, c: 'd'}) + K.L(96, 222, 356, 222, 's3', {w: 8}) + K.T(20, 227, 'sức đẩy', {a: 'start', z: 13}) + K.T(200, 262, `sai lớp ${bad}/40 · độ đa dạng ${K.N(sd)}`, {w: 700, z: 16})
      + h('w', 96 + (st.w - 1) / 9 * 260, 222, {c: 'p', label: 'Sức đẩy guidance', val: 'w = ' + K.N(st.w, 1)}) + h('a', X(st.a), 172, {c: 'o', r: 9, hit: 20, label: 'Bắt đầu đẩy', val: K.N(100 * st.a, 0) + '% đường'}) + h('b', X(st.b), 172, {c: 'o', r: 9, hit: 20, label: 'Ngừng đẩy', val: K.N(100 * st.b, 0) + '% đường'});
  },
  say(st) { const {m, sd} = this.stat(st); return `Với $w=${K.NM(st.w, 1)}$, trung bình mẫu là $${K.NM(m)}$ và độ đa dạng $${K.NM(sd)}$. Dữ liệu thật của lớp này có trung bình 1 và độ rộng $0{,}5$.`; },
  goals: [
    {ask: 'Đẩy tới khi không còn mẫu nào sai lớp.', ok: st => PLAY.cuaso.stat(st).bad === 0, say: 'Chỉ cần nhích nhẹ là các mẫu lạc đã về đúng bên.'},
    {ask: 'Đẩy cả đoạn đường thật mạnh, tới khi độ đa dạng còn dưới $0{,}25$.', ok: st => PLAY.cuaso.stat(st).sd < .25, say: 'Mẫu nào cũng đúng lớp và cũng gần giống nhau. Chúng còn trôi xa khỏi trung bình thật là 1.'},
    {ask: 'Giữ sức đẩy từ 5 trở lên nhưng chỉ đẩy tối đa $30\\%$ quãng đường, sao cho không mẫu nào sai lớp mà độ đa dạng trên $0{,}4$.', ok: st => { const s = PLAY.cuaso.stat(st); return st.w >= 5 && st.b - st.a < .305 && !s.bad && s.sd > .4; }, say: 'Một quãng ngắn là đủ chọn lớp. Trong bài này, nửa đầu của đường là chỗ sức đẩy bóp mất đa dạng nhiều nhất.'}
  ],
  demo: [e => e.drag('w', 96 + 260 * 2 / 9, 0), e => e.drag('w', 96 + 260 * 7 / 9, 0), e => { e.drag('a', 20 + 250 * .66, 0); e.drag('b', 20 + 250 * .86, 0); }]
};
PLAY.hieuscore = {
  t: 'Hai mũi tên trừ nhau',
  hook: 'Dãy đồi xanh là phân phối của teacher, càng ra xa thì càng nhiều nhiễu nên hai đỉnh càng nhòa vào nhau. Các bi cam là mẫu của student. Kéo cả cụm cam tới chỗ xuất phát, kéo vạch tím ra xa hay lại gần để chọn mức nhiễu lúc so sánh, rồi bấm Học.',
  make: () => ({c: 0, s: .6, x: K.seq(12, i => .5 * qn((i + .5) / 12)), n: 0, tr: 0}),
  mix(x, C, v) { const l = C.map(c => -((x - c) ** 2) / 2 / v), w = K.soft(l); return K.sum(w.map((q, i) => q * (C[i] - x))) / v; },
  g(st, y) { const v = st.s ** 2; return this.mix(y, [-2, 2], .16 + v) - this.mix(y, st.x, .02 + v); },
  pull(st, x) { return .12 * (st.s ** 2 + .16) * K.sum(K.seq(5, j => this.g(st, x + st.s * [-1.4, -.6, 0, .6, 1.4][j]))) / 5; },
  side: st => [st.x.filter(x => Math.abs(x + 2) < .9).length, st.x.filter(x => Math.abs(x - 2) < .9).length],
  view: {at: [.1, 1, .25], span: 6.3, yaw: -14, pitch: 38, floor: -.03},
  drag: {c: (st, p) => { st.c = K.clamp(p[0] / .85, -2.6, 2.6); st.x = K.seq(12, i => st.c + .5 * qn((i + .5) / 12)); st.n = 0; }, s: (st, p) => { st.s = K.clamp(.3 + p[1] / 1.2, .3, 3); }},
  step(st, k) { for (let r = 0; r < k; r++) { const nx = st.x.map(x => x + this.pull(st, x)); st.x = nx.map(x => K.clamp(x, -3.8, 3.8)); st.n++; } },
  btn: [['one', 'Học 5 bước', st => PLAY.hieuscore.step(st, 5)], ['ten', 'Học 50 bước', st => PLAY.hieuscore.step(st, 50)], ['re', 'Thả lại cụm', st => { st.x = K.seq(12, i => st.c + .5 * qn((i + .5) / 12)); st.n = 0; }]],
  world(st, w) {
    const X = x => x * .85, Y = s => (s - .3) * 1.2, nd = (x, C, q) => K.sum(C.map(c => Math.exp(-((x - c) ** 2) / 2 / q))), xs = K.seq(61, i => -4 + i * 8 / 60), top = (C, q) => Math.max(...xs.map(x => nd(x, C, q))), y = Y(st.s), [l, r] = this.side(st);
    // Mỗi lát được kéo về cùng chiều cao: score chỉ nhìn hình dạng.
    const tall = s => { const q = .16 + s * s, m = top([-2, 2], q); return x => 1.15 * nd(x, [-2, 2], q) / m; }, rows = K.seq(25, j => tall(.3 + j * 2.7 / 24));
    w.skin((a, b) => { const x = -4 + 8 * a; return [X(x), 3.24 * b, rows[Math.round(b * 24)](x)]; }, {n: [60, 24], c: 's3', c2: 'g', lo: 0, hi: 1.2, o: .72, wire: 4});
    const f = tall(st.s), V = .02 + st.s ** 2, m = top(st.x, V), h = x => 1.15 * nd(x, st.x, V) / m;
    w.line(xs.map(x => [X(x), y, f(x) + .015]), 'g', {r: .03}); w.line(xs.map(x => [X(x), y, h(x) + .015]), 'o', {r: .03}); w.rod([X(-4), y, .01], [X(4), y, .01], .018, 'p');
    w.grip('s', [X(4), y, .02], {r: .12, c: 'p', move: 'y', label: 'Mức nhiễu khi so', val: K.N(st.s)}); w.text([X(4), y, .02], 'nhiễu ' + K.N(st.s), {c: 'p', w: 700, dy: -17});
    // Mẫu của student xếp trước chân đồi, mũi tên là hiệu hai score.
    w.rod([X(-4), -.75, 0], [X(4), -.75, 0], .014, 'd'); [-2, 2].forEach(c => { w.dash([X(c), -1.15, .005], [X(c), -.1, .005], 'g', {r: .014}); }); w.text([X(-4), -.75, 0], 'student', {c: 'o', w: 700, a: 'start', dy: 14}); w.text([0, 3.24, rows[24](0)], 'teacher', {c: 'g', w: 700, dy: -10});
    st.x.forEach((x, i) => { const p = [X(x), -.98 + i % 3 * .23, .09], a = this.pull(st, x), n = K.clamp(a * 9, -.75, .75); w.ball(p, .09, 'o', {tip: `Mẫu ở $${K.NM(x)}$, bước tới dời $${K.NM(a, 3)}$`}); if (Math.abs(n) > .06) w.arrow(w.add(p, [0, 0, .13]), w.add(p, [n, 0, .13]), 'b', {r: .022, head: .16}); });
    if (!st.n) w.grip('c', [X(st.c), -1.2, .1], {r: .12, c: 'r', move: 'x', label: 'Chỗ xuất phát của student', val: K.N(st.c)});
    w.hud(200, 292, `đỉnh trái ${l} · đỉnh phải ${r} · bước ${st.n}`, {w: 700});
  },
  say(st) { const [l, r] = this.side(st); return st.n < 5 ? 'Mũi tên xanh trên mỗi bi là hiệu hai score: được teacher kéo lại, và bị chính đám student đẩy ra.' : l && r ? 'Student phủ cả hai đỉnh. Phần đẩy ra giữa các chấm giữ cho chúng không dồn hết về một chỗ.' : 'Mọi chấm nằm ở một đỉnh. Với mức nhiễu này, ở chỗ chúng đứng gần như không có tín hiệu nào nói rằng còn đỉnh kia.'; },
  goals: [
    {ask: 'Cho student phủ cả hai đỉnh, mỗi bên ít nhất 4 chấm.', ok: st => Math.min(...PLAY.hieuscore.side(st)) >= 4 && st.n > 0, say: 'Xuất phát ở giữa thì hai bên kéo đều nhau, và student chia đôi.'},
    {ask: 'Làm student kẹt: cả 12 chấm ở một đỉnh sau ít nhất 50 bước.', ok: st => Math.max(...PLAY.hieuscore.side(st)) === 12 && st.n >= 50, say: 'Xuất phát sát một đỉnh và nhiễu thấp. Từng mẫu đều đẹp, chỉ là một nửa dữ liệu đã biến mất.'},
    {ask: 'Không kéo cụm cam, chỉ đổi mức nhiễu, đưa ít nhất 3 chấm sang đỉnh kia.', ok: st => Math.abs(st.c) >= 1.2 && st.n > 0 && Math.min(...PLAY.hieuscore.side(st)) >= 3, say: 'Nhiễu lớn làm hai phân phối chồng lên nhau, nên đỉnh xa mới gọi tới. Vì vậy người ta đi từ nhiễu lớn xuống nhiễu nhỏ.'}
  ],
  demo: [e => { e.btn('ten'); e.btn('ten'); }, e => { e.btn('re'); e.drag('c', [1.7, 0, 0]); e.drag('s', [0, 0, 0]); e.btn('ten'); e.btn('ten'); }, e => { e.drag('s', [0, 3.24, 0]); for (let i = 0; i < 6; i++) e.btn('ten'); e.drag('s', [0, .48, 0]); for (let i = 0; i < 3; i++) e.btn('ten'); }]
};
PLAY.bontao = {
  t: 'Vẽ cho đúng bốn quả táo',
  hook: 'Mô hình vẽ sáu tấm, tấm nào có đúng bốn quả thì được điểm. Bấm Vẽ, xem nhóm, rồi bấm Học. Núm tím quyết định bao nhiêu phần ngẫu nhiên nằm trong các bước mà ta tính được xác suất.',
  make: () => ({m: 2.9, a: .3, g: 0, X: null, dud: 0, h: [], learned: 0}),
  S: .6,
  p4(st) { const f = z => K.sig(1.702 * z); return f((4.5 - st.m) / this.S) - f((3.5 - st.m) / this.S); },
  roll(st) { st.g++; st.X = K.seq(6, i => { const z = norm(st.g, i, 91), u = norm(st.g, i, 92), x = st.m + st.a * z + Math.sqrt(Math.max(0, this.S ** 2 - st.a ** 2)) * u; return {z, n: Math.round(K.clamp(x, 1, 7))}; }); },
  learn(st) { const R = st.X.map(o => o.n === 4 ? 1 : 0), m = K.sum(R) / 6, sd = Math.sqrt(m * (1 - m)), g = sd ? K.sum(R.map((r, i) => (r - m) / sd * st.X[i].z)) / 6 : 0, d = .5 * st.a * g; if (st.a < .01 && sd) st.dud++; if (Math.abs(d) > 1e-6) st.learned++; st.m = K.clamp(st.m + d, 1.5, 6.5); st.h.push(this.p4(st)); st.X = null; },
  drag: {a: (st, x) => { const a = K.clamp((x - 150) / 200 * .6, 0, .6); st.a = a < .02 ? 0 : a; st.X = null; }},
  btn: [['draw', 'Vẽ 6 tấm', st => PLAY.bontao.roll(st)], ['learn', 'Học từ nhóm này', st => PLAY.bontao.learn(st), st => !!st.X], ['ten', 'Vẽ và học 10 lần', st => K.seq(10).forEach(() => { PLAY.bontao.roll(st); PLAY.bontao.learn(st); })]],
  draw(st, h) {
    const H = st.h.slice(-60), N = Math.max(20, H.length), p = this.p4(st);
    return K.seq(6, i => { const x = 12 + i * 63, o = st.X && st.X[i], ok = o && o.n === 4; return K.R(x, 12, 57, 68, 's2', {r: 8, s: o ? (ok ? 'g' : 'r') : 'l', sw: o ? 2.5 : 1.5}) + (o ? K.seq(o.n, k => K.C(x + 13 + (k % 3) * 15.5, 25 + Math.floor(k / 3) * 17, 6, 'r')).join('') + K.T(x + 28, 98, ok ? '1 điểm' : '0 điểm', {z: 12, c: ok ? 'g' : 'd', w: ok ? 700 : 400}) : K.T(x + 28, 52, '?', {z: 20, c: 'd'})); }).join('')
      + K.L(30, 196, 380, 196, 'd', {w: 1.5}) + K.L(30, 118, 30, 196, 'd', {w: 1.5}) + K.L(30, 196 - 78 * .5, 380, 196 - 78 * .5, 'g', {da: '4 4', w: 1.5}) + K.T(376, 151, 'một nửa số tấm', {a: 'end', z: 12, c: 'g'}) + (H.length ? K.P([[30, 196 - 78 * .144], ...H.map((v, i) => [30 + 350 * (i + 1) / N, 196 - 78 * v])].slice(st.h.length > 60 ? 1 : 0), 'o', {w: 3}) : '') + K.C(30 + 350 * H.length / N, 196 - 78 * p, 5, 'o') + K.T(38, 126, `tỉ lệ vẽ đúng ${K.N(100 * p, 0)}%`, {a: 'start', w: 700, z: 13, c: 'o'})
      + K.L(150, 226, 350, 226, 's3', {w: 8}) + K.T(12, 231, 'nhiễu tính được', {a: 'start', z: 13}) + K.T(200, 266, st.a ? `sau ${st.h.length} lần học` : 'ODE thuần: không có xác suất để học', {z: 13, c: st.a ? 'd' : 'r', w: st.a ? 400 : 700}) + h('a', 150 + st.a / .6 * 200, 226, {c: 'p', label: 'Lượng nhiễu tính được xác suất', val: K.N(st.a)});
  },
  say(st) { if (!st.X) return st.h.length ? `Trung bình mô hình vẽ $${K.NM(st.m)}$ quả. Vẽ nhóm mới để có gì mà so.` : 'Lúc đầu mô hình thường vẽ ba quả, thỉnh thoảng trúng bốn.'; const k = st.X.filter(o => o.n === 4).length; return !k || k === 6 ? 'Cả nhóm cùng điểm, nên advantage bằng 0 hết. Học từ nhóm này không đổi gì.' : `${k} trong 6 tấm trúng. Các tấm đó có advantage dương, những tấm kia có advantage âm.`; },
  goals: [
    {ask: 'Vẽ tới khi được một nhóm có cả tấm trúng lẫn tấm trượt.', ok: st => !!st.X && (k => k > 0 && k < 6)(st.X.filter(o => o.n === 4).length), say: 'Chỉ nhóm lẫn lộn mới có thứ để so, đúng như GRPO với văn bản.'},
    {ask: 'Kéo nhiễu về 0, rồi học từ một nhóm lẫn lộn.', ok: st => st.dud > 0, say: 'Điểm vẫn chênh mà mô hình đứng im. Mọi thứ do điểm nhiễu ban đầu quyết định, nên không bước nào có xác suất để tăng.'},
    {ask: 'Đưa tỉ lệ vẽ đúng lên trên $50\\%$.', ok: st => PLAY.bontao.p4(st) > .5, say: 'Cùng độ ngẫu nhiên tổng cộng, chỉ chuyển một phần vào chỗ tính được, là GRPO chạy được trên diffusion.'}
  ],
  demo: [e => { let n = 0; do e.btn('draw'); while (!PLAY.bontao.goals[0].ok(e.st) && n++ < 40); }, e => { e.drag('a', 150, 0); let n = 0; while (!e.st.dud && n++ < 40) { e.btn('draw'); e.btn('learn'); } }, e => { e.drag('a', 330, 0); for (let i = 0; i < 25 && !PLAY.bontao.goals[2].ok(e.st); i++) e.btn('ten'); }]
};
PLAY.molop = {
  t: 'Mở nhiều ô cùng lúc',
  hook: 'Câu có sáu ô bị che. Bấm để chọn các ô, rồi mở chúng trong cùng một lượt. Các ô mở cùng lượt không nhìn thấy nhau. Bấm vào ô đã mở để che lại.',
  W: [['Pháp', 'Ý'], ['Paris', 'Rome'], ['nắng', 'mưa'], ['mũ', 'ô'], ['tôi', 'mình'], ['chơi', 'dạo']], P: [[58, 32, 0], [230, 32, 1], [96, 90, 2], [280, 90, 3], [42, 148, 4], [172, 148, 5]],
  make: () => ({g: 0, o: Array(6).fill(-1), sel: [], t: 0, risk: 0, broke: false, fixed: false}),
  mate: i => i < 4 ? i ^ 1 : -1,
  bad: st => [0, 2].filter(i => st.o[i] >= 0 && st.o[i + 1] >= 0 && st.o[i] !== st.o[i + 1]),
  press(st, id) { const i = +id; if (st.o[i] >= 0) { st.o[i] = -1; st.hid = 1; } else st.sel = st.sel.includes(i) ? st.sel.filter(j => j !== i) : [...st.sel, i]; },
  open(st) { const was = [...st.o]; st.t++; st.sel.forEach(i => { const m = this.mate(i); st.o[i] = m >= 0 && was[m] >= 0 ? was[m] : pick(st.g * 40 + st.t, i, 5) < .5 ? 0 : 1; if (m >= 0 && was[m] < 0 && st.sel.includes(m) && i < m) st.risk++; }); st.sel = []; if (st.o.every(v => v >= 0)) { if (this.bad(st).length) st.broke = true; else if (st.broke) st.fixed = true; } },
  btn: [['open', st => `Mở ${st.sel.length} ô đã chọn`, st => PLAY.molop.open(st), st => st.sel.length > 0], ['new', 'Câu mới', st => { const g = st.g + 1; Object.assign(st, PLAY.molop.make(), {g, hid: 0}); }]],
  draw(st, h, zone) {
    const B = this.bad(st);
    return K.T(12, 53, 'Nước', {a: 'start'}) + K.T(138, 53, 'có thủ đô là', {a: 'start'}) + K.T(12, 111, 'Hôm nay trời', {a: 'start', z: 13}) + K.T(176, 111, 'nên nhớ mang', {a: 'start'}) + K.T(12, 169, 'Rồi', {a: 'start'}) + K.T(122, 169, 'sẽ đi', {a: 'start'})
      + this.P.map(([x, y, i]) => { const o = st.o[i], s = st.sel.includes(i), r = B.includes(i & ~1) && i < 4; return K.R(x, y, 72, 32, o >= 0 ? 's2' : 's3', {r: 8, s: r ? 'r' : s ? 'o' : o >= 0 ? 'g' : 'l', sw: s || r ? 3 : 1.5}) + K.T(x + 36, y + 21, o >= 0 ? this.W[i][o] : s ? 'chọn' : '•••', {w: 700, c: r ? 'r' : o >= 0 ? 't' : s ? 'o' : 'd'}) + zone(i, x, y, 72, 32, o >= 0 ? `Che lại ô ${i + 1}, đang là ${this.W[i][o]}` : `Chọn ô ${i + 1}`, {on: s}); }).join('')
      + K.T(200, 222, `${st.t} lượt gọi mô hình · ${st.o.filter(v => v >= 0).length}/6 ô đã mở`, {w: 700}) + K.T(200, 250, st.risk ? `${st.risk} cặp phụ thuộc bị mở cùng lượt` : 'chưa có cặp phụ thuộc nào bị mở cùng lượt', {z: 13, c: st.risk ? 'r' : 'g'});
  },
  say(st) { const B = this.bad(st); return B.length ? `${B.map(i => this.W[i][st.o[i]] + ' đi với ' + this.W[i + 1][st.o[i + 1]]).join(', ')}: từng ô đều hợp lý, ghép lại thì sai. Che lại một trong hai ô rồi mở lần nữa.` : st.o.every(v => v >= 0) ? 'Câu ăn khớp từ đầu tới cuối.' : 'Hai ô phụ thuộc hoàn toàn mà mở cùng lượt thì mất $\\ln 2\\approx0{,}69$ nat thông tin chung, và sai một nửa số lần.'; },
  goals: [
    {ask: 'Mở cả sáu ô trong một lượt duy nhất.', ok: st => st.t === 1 && st.o.every(v => v >= 0), say: 'Nhanh gấp sáu lần viết từng ô. Hai cặp phụ thuộc mở cùng lượt, nên chỉ một phần tư số câu ăn khớp cả hai.'},
    {ask: 'Sửa một câu đã hỏng: che lại đúng chỗ rồi mở lần nữa.', ok: st => st.fixed, say: 'Ô mở lại nhìn thấy ô kia nên hết đoán bừa. Quyền che lại tốn thêm lượt, và nó đáng giá.'},
    {ask: 'Lấy câu mới, mở xong trong đúng 2 lượt mà không cặp phụ thuộc nào mở cùng lượt.', ok: st => st.t === 2 && !st.risk && !st.hid && st.o.every(v => v >= 0), say: 'Mỗi cặp mở một ô ở lượt đầu, ô kia ở lượt sau. Hai ô độc lập thì mở lúc nào cũng được.'}
  ],
  demo: [e => { [0, 1, 2, 3, 4, 5].forEach(i => e.press(i)); e.btn('open'); }, e => { let n = 0; while (!PLAY.molop.bad(e.st).length && n++ < 9) { e.btn('new'); [0, 1, 2, 3, 4, 5].forEach(i => e.press(i)); e.btn('open'); } const B = PLAY.molop.bad(e.st); B.forEach(i => e.press(i)); B.forEach(i => e.press(i)); e.btn('open'); }, e => { e.btn('new'); [0, 2, 4, 5].forEach(i => e.press(i)); e.btn('open'); [1, 3].forEach(i => e.press(i)); e.btn('open'); }]
};

}

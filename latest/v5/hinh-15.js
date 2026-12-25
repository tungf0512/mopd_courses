{ const K = ANIM_V5.kit;
/* Đi ngược đồ thị, shape, trục chuẩn hóa, query. */
PLAY.backorder = {
  t: 'Bạn là backprop: bấm nút nào trước?',
  hook: 'Loss đã tính xong ở lượt đi. Giờ bấm từng nút để nó gửi gradient về phía trước nó. Mỗi nút chỉ gửi được một lần, gửi đúng con số nó đang giữ lúc ấy.',
  pos: {L: [352, 108], v: [250, 48], w: [250, 168], u: [146, 108], x: [46, 108]},
  into: {L: [['v', 1], ['w', 1]], v: [['u', 8]], w: [['u', 3]], u: [['x', 4]], x: []},
  make: () => ({g: {L: 1, v: 0, w: 0, u: 0, x: 0}, sent: [], cut: false}),
  press(st, id) { if (id === 'cut') { if (!st.sent.length) st.cut = !st.cut; return; } if (st.sent.includes(id) || id === 'x') return; st.sent = [...st.sent, id]; for (const [to, k] of this.into[id]) if (!(st.cut && id === 'w')) st.g = {...st.g, [to]: st.g[to] + k * st.g[id]}; },
  btn: [['again', 'Đi ngược lại từ đầu', st => { st.g = {L: 1, v: 0, w: 0, u: 0, x: 0}; st.sent = []; }, st => st.sent.length > 0]],
  draw(st, h, zone) {
    const p = this.pos, name = {L: 'L = v + w', v: 'v = u²', w: 'w = 3u', u: 'u = x²', x: 'x = 2'}, val = {L: 28, v: 16, w: 12, u: 4, x: 2};
    const edge = (a, b, k) => { const [x1, y1] = p[a], [x2, y2] = p[b], n = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / n * 27, uy = (y2 - y1) / n * 27, on = st.sent.includes(a), dead = st.cut && a === 'w'; return K.L(x1 + ux, y1 + uy, x2 - ux, y2 - uy, dead ? 'r' : on ? 'o' : 'l', {w: on ? 4 : 2, ar: 1, da: dead ? '4 5' : ''}) + K.T((x1 + x2) / 2, (y1 + y2) / 2 + (y2 === y1 ? -10 : (y1 < 108) === (a !== 'L' || b !== 'w') ? -12 : 22), '× ' + k, {z: 13, c: dead ? 'r' : 'd'}); };
    return edge('L', 'v', 1) + edge('L', 'w', 1) + edge('v', 'u', 8) + edge('w', 'u', 3) + edge('u', 'x', 4)
      + Object.keys(p).map(k => { const [x, y] = p[k], done = st.sent.includes(k); return K.C(x, y, 25, done ? 's2' : 's3', {s: done ? 'g' : k === 'x' ? 'p' : 'd'}) + K.T(x, y + 6, K.N(st.g[k]), {z: 17, w: 700, c: k === 'x' ? 'p' : done ? 'g' : 't'}) + K.T(x, y + 43, name[k], {z: 13}) + (k === 'x' ? '' : zone(k, x - 28, y - 28, 56, 56, `Nút ${k}, giá trị ${val[k]}, đang giữ gradient ${st.g[k]}`, {on: done})); }).join('')
      + K.R(150, 196, 70, 28, 's3', {r: 8, s: st.cut ? 'r' : 'l'}) + K.T(185, 215, st.cut ? 'đã cắt' : '✂ cắt', {z: 13, c: st.cut ? 'r' : 'd'}) + zone('cut', 150, 196, 70, 28, 'Cắt đường từ w về u', {on: st.cut}) + K.T(200, 262, `loss 28 · gradient tại x: ${K.N(st.g.x)}`, {z: 16, w: 700, c: 'p'});
  },
  say(st) { return !st.sent.length ? 'Số trong vòng tròn là gradient đang giữ. Bắt đầu từ $L$, vì $\\partial L/\\partial L=1$.' : st.sent.includes('u') && !st.sent.includes('w') ? '$u$ gửi đi khi chưa nghe đủ hai phía. Phần tới sau từ $w$ sẽ nằm lại ở $u$, không về được $x$.' : st.sent.includes('u') && !st.sent.includes('v') ? '$u$ gửi đi khi chưa nghe từ $v$.' : st.sent.length === 4 ? `Đi hết đồ thị. Gradient tại $x$ là $${st.g.x}$.` : `Vừa bấm ${st.sent.at(-1)}. Nút nào đã nghe đủ mọi phía thì sẵn sàng gửi.`; },
  goals: [
    {ask: 'Đưa gradient về $x$ cho đúng: $4x^3+6x=44$.', ok: st => st.g.x === 44, say: 'Nút $u$ được dùng hai lần nên phải chờ cả hai phía rồi mới gửi. Autograd sắp thứ tự này giúp bạn.'},
    {ask: 'Không cắt đường nào mà vẫn làm $x$ nhận thiếu, chỉ được 32.', ok: st => !st.cut && st.g.x === 32, say: 'Loss vẫn là 28, không dòng lỗi nào hiện ra. Mất hẳn một con đường mà chương trình vẫn chạy.'},
    {ask: 'Cắt đường từ $w$ về $u$, rồi đi ngược đúng thứ tự qua cả bốn nút.', ok: st => st.cut && st.sent.length === 4 && st.g.x === 32 && st.sent.at(-1) === 'u', say: 'Đây là stopgrad: cùng loss, khác gradient. Lần này số 32 là chủ ý, không phải lỗi.'}
  ],
  demo: [e => ['L', 'v', 'w', 'u'].forEach(k => e.press(k)), e => { e.btn('again'); ['L', 'v', 'u', 'w'].forEach(k => e.press(k)); }, e => { e.btn('again'); ['cut', 'L', 'v', 'w', 'u'].forEach(k => e.press(k)); }]
};
PLAY.casting = {
  t: 'Dự đoán đúng hết mà loss vẫn không về 0',
  hook: 'Ba dự đoán (chấm xanh) đang trùng khít ba nhãn (ô cam). Bảng bên phải là các hiệu bình phương mà loss lấy trung bình. Bấm để đổi shape hai bên, rồi thử kéo dự đoán.',
  make: () => ({a: '3', b: '31', p: [0, 1, 2]}),
  y: [0, 1, 2], show: {'3': '(3,)', '31': '(3, 1)', '13': '(1, 3)'},
  step: 6,
  wide: st => (st.a === '31') !== (st.b === '31'),
  loss(st) { return PLAY.casting.wide(st) ? K.sum(st.p.flatMap(p => PLAY.casting.y.map(y => (p - y) ** 2))) / 9 : K.sum(st.p.map((p, i) => (p - PLAY.casting.y[i]) ** 2)) / 3; },
  press(st, id) { st[id[0]] = id.slice(1); },
  btn: [['fit', 'Đặt dự đoán về đúng nhãn', st => { st.p = [0, 1, 2]; }]],
  drag: Object.fromEntries([0, 1, 2].map(i => ['p' + i, (st, x, y) => { st.p[i] = K.clamp(Math.round((150 - y) / 3) / 20, -.3, 2.3); }])),
  draw(st, h, zone) {
    const Y = v => 150 - 60 * v, X = i => 46 + i * 52, w = this.wide(st), rows = w ? 3 : st.a === '31' ? 3 : 1, cols = w ? 3 : st.a === '31' ? 1 : 3, predRow = st.a === '31';
    const cell = (r, c) => { const i = w ? (predRow ? r : c) : Math.max(r, c), j = w ? (predRow ? c : r) : i, d = (st.p[i] - this.y[j]) ** 2, x = 296 - cols * 27 + c * 54, y = 86 - rows * 20 + r * 40; return K.R(x, y, 50, 36, 's3', {r: 5}) + K.R(x, y, 50, 36, 'r', {r: 5, o: Math.min(.8, d / 4)}) + K.T(x + 25, y + 23, K.N(d), {z: 13, w: 700}); };
    const pick = (k, yy, s, c) => K.T(20, yy + 20, s, {a: 'start', z: 13, c}) + ['3', '31', '13'].map((v, i) => K.R(96 + i * 72, yy, 64, 30, 's3', {r: 8, s: st[k] === v ? c : 'l', sw: st[k] === v ? 2.5 : 1.5}) + K.T(128 + i * 72, yy + 20, this.show[v], {z: 13, w: st[k] === v ? 700 : 400}) + zone(k + v, 96 + i * 72, yy, 64, 30, `${s} shape ${this.show[v]}`, {on: st[k] === v})).join('');
    return K.L(20, Y(0), 182, Y(0), 'l', {w: 1.5}) + [0, 1, 2].map(i => K.L(X(i), Y(-.3), X(i), Y(2.3), 'l', {w: 4}) + K.R(X(i) - 14, Y(this.y[i]) - 14, 28, 28, 'n', {r: 4, s: 'o', sw: 2.5})).join('') + K.seq(rows, r => K.seq(cols, c => cell(r, c)).join('')).join('') + K.T(296, 166, w ? 'mọi dự đoán trừ mọi nhãn' : 'từng cặp trừ nhau', {z: 13, c: w ? 'r' : 'g'})
      + pick('a', 184, 'dự đoán', 'b') + pick('b', 220, 'nhãn', 'o') + K.T(380, 232, 'loss', {a: 'end', z: 13, c: 'd'}) + K.T(384, 256, K.N(this.loss(st)), {a: 'end', z: 20, w: 700, c: this.loss(st) < .02 ? 'g' : 'r'}) + [0, 1, 2].map(i => h('p' + i, X(i), Y(st.p[i]), {c: 'b', r: 9, hit: 22, label: 'Dự đoán ' + (i + 1), val: K.N(st.p[i])})).join('');
  },
  say(st) { return this.wide(st) ? `Shape ${this.show[st.a]} trừ shape ${this.show[st.b]} được một bảng $3\\times3$. Không có lỗi nào được báo, vì broadcast coi đó là ý bạn.` : 'Hai bên xếp cùng một trục nên mỗi dự đoán chỉ gặp nhãn của nó.'; },
  goals: [
    {ask: 'Đổi shape để dự đoán hoàn hảo nhận đúng loss bằng 0.', ok: st => PLAY.casting.loss(st) < 1e-9, say: 'Con số $1{,}33$ lúc nãy không nói gì về mô hình. Nó chỉ nói hai shape không khớp nhau.'},
    {ask: 'Đặt lại shape lệch, $(3,)$ với $(3,1)$, rồi kéo ba dự đoán tới chỗ loss nhỏ nhất, dưới $0{,}68$.', ok: st => PLAY.casting.wide(st) && PLAY.casting.loss(st) < .68, say: 'Cả ba dự đoán dồn về 1, trung bình của nhãn. Huấn luyện bằng loss này, mô hình học cách trả lời mọi câu như nhau.'},
    {ask: 'Tìm hai shape viết khác nhau mà mỗi dự đoán vẫn chỉ gặp đúng nhãn của nó.', ok: st => st.a !== st.b && !PLAY.casting.wide(st), say: 'Broadcast căn từ trục cuối, nên $(3,)$ được hiểu là $(1,3)$. Lệch hay không là do trục, không do số chiều.'}
  ],
  demo: [e => e.press('b3'), e => { e.press('b31'); e.drag('p0', 0, 90); e.drag('p2', 0, 90); }, e => e.press('b13')]
};
PLAY.normspy = {
  t: 'Chọc một ô, đoán xem lớp chuẩn hóa gộp gì',
  hook: 'Có ba hộp kín, mỗi hộp là một kiểu chuẩn hóa. Bấm một ô đầu vào để tăng nó thêm 3 và xem những ô đầu ra nào sáng lên. Rồi gọi tên hộp.',
  x: (() => { const r = K.rng(515); return K.seq(6, () => K.seq(5, () => K.gauss(r))); })(),
  order: ['cau', 'batch', 'token'],
  make: () => ({box: 0, hit: null, known: [], wrong: 0, leak: false}),
  norm(x, k) { const grp = k === 'token' ? (i, j) => i : k === 'batch' ? (i, j) => 'c' + j : i => 's' + Math.floor(i / 3), G = {}; x.forEach((r, i) => r.forEach((v, j) => (G[grp(i, j)] ||= []).push(v))); for (const g in G) { const m = K.sum(G[g]) / G[g].length, s = Math.sqrt(K.sum(G[g].map(v => (v - m) ** 2)) / G[g].length + 1e-5); G[g] = [m, s]; } return x.map((r, i) => r.map((v, j) => (v - G[grp(i, j)][0]) / G[grp(i, j)][1])); },
  moved(st) { if (!st.hit) return null; const k = this.order[st.box], [a, b] = st.hit, y = this.x.map((r, i) => r.map((v, j) => v + (i === a && j === b ? 3 : 0))), p = this.norm(this.x, k), q = this.norm(y, k); return p.map((r, i) => r.map((v, j) => Math.abs(v - q[i][j]))); },
  press(st, id) { st.hit = id.split('_').map(Number); const m = this.moved(st), [a] = st.hit; if (m.some((r, i) => i < a && Math.floor(i / 3) === Math.floor(a / 3) && r.some(v => v > 1e-6))) st.leak = true; },
  guess(st, k) { if (PLAY.normspy.order[st.box] === k) { if (!st.known.includes(st.box)) st.known = [...st.known, st.box]; } else st.wrong++; },
  btn: [['token', 'Từng token', st => PLAY.normspy.guess(st, 'token'), st => !!st.hit], ['batch', 'Từng cột, cả batch', st => PLAY.normspy.guess(st, 'batch'), st => !!st.hit], ['cau', 'Gộp cả câu', st => PLAY.normspy.guess(st, 'cau'), st => !!st.hit], ['next', 'Sang hộp kế', st => { st.box = (st.box + 1) % 3; st.hit = null; st.leak = false; }]],
  draw(st, h, zone) {
    const m = this.moved(st), Y = i => 46 + i * 30 + (i > 2 ? 10 : 0), known = st.known.includes(st.box);
    return K.T(100, 24, 'đầu vào', {z: 13, c: 'd'}) + K.T(310, 24, 'đầu ra', {z: 13, c: 'd'}) + ['câu 1', 'câu 2'].map((s, i) => K.T(14, Y(1 + 3 * i) + 17, s, {a: 'start', z: 12, c: 'd'})).join('') + K.R(196, 100, 34, 60, known ? 'g' : 's3', {r: 8, s: 'd', o: .8}) + K.T(213, 136, known ? '✓' : '?', {z: 22, w: 700}) + K.L(190, 130, 196, 130, 'd', {w: 2}) + K.L(230, 130, 240, 130, 'd', {w: 2, ar: 1})
      + this.x.map((r, i) => r.map((v, j) => { const on = st.hit && st.hit[0] === i && st.hit[1] === j, d = m ? m[i][j] : 0; return K.R(50 + j * 28, Y(i), 25, 26, on ? 'o' : 's3', {r: 4, s: 'l'}) + K.R(244 + j * 28, Y(i), 25, 26, d > 1e-6 ? 'b' : 's3', {r: 4, s: 'l', o: d > 1e-6 ? K.clamp(.4 + d, .4, 1) : 1}) + zone(i + '_' + j, 48.5 + j * 28, Y(i) - 1, 28, 28, `Câu ${i < 3 ? 1 : 2}, token ${i % 3 + 1}, đặc trưng ${j + 1}`, {r: 4, on}); }).join('')).join('')
      + K.T(200, 262, known ? 'Hộp này: ' + {token: 'từng token (LayerNorm)', batch: 'từng cột qua batch (BatchNorm)', cau: 'gộp cả câu'}[this.order[st.box]] : `hộp ${st.box + 1}/3 · đã gọi đúng ${st.known.length} · đoán sai ${st.wrong}`, {z: 14, w: 700, c: known ? 'g' : 't'});
  },
  say(st) { const m = this.moved(st); if (!m) return 'Mỗi hàng là một token, mỗi cột là một đặc trưng. Chọc thử một ô.'; const n = K.sum(m.map(r => r.filter(v => v > 1e-6).length)); return `Bạn chọc một ô, ${n} ô đầu ra thay đổi. Những ô ấy đang dùng chung trung bình và độ lệch chuẩn với ô bạn chọc.`; },
  goals: [
    {ask: 'Chọc vài ô rồi gọi đúng tên hộp đầu tiên.', ok: st => st.known.length >= 1, say: 'Những ô cùng sáng là những ô được tính chung. Bạn không cần đọc code để biết lớp này gộp trục nào.'},
    {ask: 'Gọi đúng tên cả ba hộp.', ok: st => st.known.length === 3, say: 'Cùng một công thức trừ rồi chia, chỉ khác nhóm lấy thống kê. Với BatchNorm, câu bên cạnh cũng làm đổi kết quả của bạn.'},
    {ask: 'Quay lại hộp gộp cả câu. Chọc một token sao cho token đứng trước nó đổi theo.', ok: st => st.leak && PLAY.normspy.order[st.box] === 'cau', say: 'Token sau làm đổi đầu ra của token trước: tương lai vừa lọt qua lớp chuẩn hóa, dù causal mask hoàn toàn đúng.'}
  ],
  demo: [e => { e.press('1_2'); e.btn('cau'); }, e => { e.btn('next'); e.press('1_2'); e.btn('batch'); e.btn('next'); e.press('1_2'); e.btn('token'); }, e => { e.btn('next'); e.press('2_1'); }]
};
PLAY.blindnorm = {
  t: 'Đổi đầu vào mà đầu ra không hay biết',
  hook: 'Bên trái là ba đặc trưng, kéo được. Bên phải là kết quả sau chuẩn hóa, viền đứt là kết quả lúc đầu của $(1,2,6)$. Hãy tìm những cách đổi đầu vào mà bên phải không nhúc nhích.',
  make: () => ({x: [1, 2, 6], rms: false}),
  step: 11,
  z(x, rms) { const m = rms ? 0 : K.sum(x) / 3, s = Math.sqrt(K.sum(x.map(v => (v - m) ** 2)) / 3); return x.map(v => s > 1e-9 ? (v - m) / s : 0); },
  still: st => { const g = PLAY.blindnorm, a = g.z(st.x, st.rms), b = g.z([1, 2, 6], st.rms); return Math.max(...a.map((v, i) => Math.abs(v - b[i]))) < .001; },
  drag: Object.fromEntries([0, 1, 2].map(i => ['x' + i, (st, x, y) => { st.x[i] = K.clamp(Math.round((212 - y) / 11) / 2, 0, 8); }])),
  btn: [['mode', st => st.rms ? 'Đổi sang LayerNorm' : 'Đổi sang RMSNorm', st => { st.rms = !st.rms; }], ['back', 'Về lại (1, 2, 6)', st => { st.x = [1, 2, 6]; }]],
  draw(st, h) {
    const z = this.z(st.x, st.rms), z0 = this.z([1, 2, 6], st.rms), X = i => 44 + i * 54, U = i => 252 + i * 50, V = v => 134 - 50 * v, ok = this.still(st), m = K.sum(st.x) / 3;
    const bar = (x, v, c, o) => K.R(x - 15, v > 0 ? V(v) : V(0), 30, 50 * Math.abs(v), c, o);
    return K.T(98, 20, 'đầu vào', {z: 13, c: 'd'}) + K.T(302, 20, st.rms ? 'sau RMSNorm' : 'sau LayerNorm', {z: 13, c: 'd'}) + K.L(16, 212, 184, 212, 'd', {w: 1.5}) + st.x.map((v, i) => K.R(X(i) - 15, 212 - 22 * v, 30, 22 * v, 'b', {r: 3, o: .6}) + K.T(X(i), 230, K.N(v, 1), {w: 700})).join('') + (st.rms ? '' : K.L(16, 212 - 22 * m, 184, 212 - 22 * m, 'g', {w: 1.5, da: '5 4'}))
      + K.L(192, 126, 218, 126, 'd', {w: 2, ar: 1}) + K.L(226, 134, 380, 134, 'd', {w: 1.5}) + z.map((v, i) => bar(U(i), v, ok ? 'g' : 'o', {r: 3, o: .7}) + bar(U(i), z0[i], 'n', {r: 3, s: 't', da: '4 3'}) + K.T(U(i), 230, K.N(v), {w: 700, z: 13})).join('') + K.T(200, 264, ok ? 'đầu ra y hệt lúc đầu' : 'đầu ra đã khác', {z: 15, w: 700, c: ok ? 'g' : 'o'}) + st.x.map((v, i) => h('x' + i, X(i), 212 - 22 * v, {c: 'b', label: 'Đặc trưng ' + (i + 1), val: K.N(v, 1)})).join('');
  },
  say(st) { const [a, b, c] = st.x; return st.rms ? `RMSNorm chỉ chia cho độ lớn. Nó giữ nguyên tỉ lệ $${K.NM(a, 1)}:${K.NM(b, 1)}:${K.NM(c, 1)}$.` : `Khoảng cách giữa các đặc trưng đang là $${K.NM(b - a, 1)}$ và $${K.NM(c - b, 1)}$. LayerNorm chỉ để ý tỉ lệ giữa hai khoảng này.`; },
  goals: [
    {ask: 'Dùng LayerNorm: đổi cả ba đặc trưng, giữ nguyên các khoảng cách, để đầu ra y hệt lúc đầu.', ok: st => { const [a, b, c] = st.x; return !st.rms && a !== 1 && b - a === 1 && c - b === 4; }, say: 'Cộng cùng một số vào mọi đặc trưng thì LayerNorm không thấy gì. Theo hướng ấy, gradient về đầu vào cũng bằng 0.'},
    {ask: 'Vẫn LayerNorm: đổi cả các khoảng cách mà đầu ra vẫn không đổi.', ok: st => !st.rms && Math.abs(st.x[2] - st.x[0] - 5) > .2 && PLAY.blindnorm.still(st), say: 'Co giãn quanh trung bình cũng bị xóa. Hai hướng mù: dời đều và phóng to.'},
    {ask: 'Đổi sang RMSNorm và tìm một đầu vào khác $(1,2,6)$ cho đúng đầu ra lúc đầu.', ok: st => st.rms && st.x[0] !== 1 && PLAY.blindnorm.still(st), say: 'Dời đều giờ bị phát hiện, chỉ còn phóng to là vô hình. RMSNorm bỏ bớt một hướng mù so với LayerNorm.'}
  ],
  demo: [e => [2, 3, 7].forEach((v, i) => e.drag('x' + i, 0, 212 - 22 * v)), e => [1, 1.5, 3.5].forEach((v, i) => e.drag('x' + i, 0, 212 - 22 * v)), e => { e.btn('mode'); [.5, 1, 3].forEach((v, i) => e.drag('x' + i, 0, 212 - 22 * v)); }]
};
PLAY.qdrag = {
  t: 'Xoay câu hỏi, đổi người trả lời',
  hook: 'Bốn mũi tên xanh trên sàn là key của bốn chữ đã đọc. Mũi tên cam là query của chữ “nó”. Kéo đầu mũi tên cam theo mọi hướng, dài hay ngắn, và xem cột trọng số nào mọc cao lên.',
  words: ['mèo', 'đuổi', 'chuột', 'qua'], k: [[1.6, .6], [-.4, 1.7], [1.2, -1.3], [-1.6, -.5]],
  make: () => ({q: [-1, -.8]}),
  parts(st) { const s = this.k.map(k => (k[0] * st.q[0] + k[1] * st.q[1]) / Math.SQRT2); return {s, w: K.soft(s)}; },
  view: {at: [.02, -.2, .15], span: 5.7, yaw: -16, pitch: 44, floor: -.02},
  drag: {q: (st, p) => { const n = Math.hypot(p[0], p[1]), k = n > 2.8 ? 2.8 / n : 1; st.q = n < .12 ? [0, 0] : [p[0] * k, p[1] * k]; }},
  world(st, w) {
    const d = this.parts(st), H = 1.7, z = .05;
    w.ring([0, 0, 0], 2.8, [0, 0, 1], 'l', {r: .014}); w.dash([-2.8, 0, 0], [2.8, 0, 0], 'l', {r: .009}); w.dash([0, -2.8, 0], [0, 2.8, 0], 'l', {r: .009});
    this.k.forEach((k, i) => {
      const n = Math.hypot(...k), e = [k[0] * (1 + .3 / n), k[1] * (1 + .3 / n)], h = Math.max(.03, d.w[i] * H), tip = `“${this.words[i]}”: điểm $${K.NM(d.s[i], 1)}$, trọng số $${K.NM(100 * d.w[i], 0)}\\%$`;
      w.arrow([0, 0, z], [k[0], k[1], z], 'b', {r: .025 + .035 * d.w[i], tip}); w.box([e[0], e[1], h / 2], [.4, .4, h], 'b', {o: .86, tip}); w.text([e[0], e[1], h], `${this.words[i]} ${K.pc(Math.round(d.w[i] * 100) / 100)}`, {w: 700, dy: -9});
    });
    w.ball([0, 0, z], .07, 'd'); w.arrow([0, 0, z + .06], [st.q[0], st.q[1], z + .06], 'o', {r: .045}); w.grip('q', [st.q[0], st.q[1], z + .06], {r: .13, c: 'o', label: 'Query của chữ nó', val: `ngang ${K.N(st.q[0], 1)}, dọc ${K.N(st.q[1], 1)}`});
    w.hud(200, 293, 'trọng số = softmax của tích vô hướng chia √2', {c: 'd'});
  },
  say(st) { const d = this.parts(st), i = d.w.indexOf(Math.max(...d.w)), n = Math.hypot(...st.q); return n < .15 ? 'Query gần bằng 0 nên mọi điểm bằng nhau: “nó” nghe đều cả bốn chữ.' : `“nó” đang nghe chữ “${this.words[i]}” nhiều nhất, $${K.NM(100 * d.w[i], 0)}\\%$. ${d.w[i] > .8 ? 'Query cùng hướng với key và đủ dài.' : n < 1.2 ? 'Query ngắn thì các điểm sát nhau, trọng số trải đều.' : ''}`; },
  goals: [
    {ask: 'Cho “nó” nghe “mèo” trên $80\\%$.', ok: st => PLAY.qdrag.parts(st).w[0] > .8, say: 'Hướng quyết định nghe ai, độ dài quyết định nghe chăm chú tới đâu.'},
    {ask: 'Làm bốn trọng số gần bằng nhau, chữ nào cũng dưới $27\\%$.', ok: st => Math.max(...PLAY.qdrag.parts(st).w) < .27, say: 'Query ngắn lại thì điểm số co về 0. Chia cho $\\sqrt{d_k}$ cũng kéo điểm số lại như vậy, nên softmax bớt cực đoan.'},
    {ask: 'Bắt “nó” nghe “mèo” và “chuột”, mỗi bên ít nhất $45\\%$.', ok: st => { const w = PLAY.qdrag.parts(st).w; return w[0] >= .45 && w[2] >= .45; }, say: 'Một query phải đứng chính giữa hai key mới chia đều được. Hai head thì mỗi head nhìn thẳng một nơi, khỏi thỏa hiệp.'}
  ],
  demo: [e => e.drag('q', [2.35, 1.45, 0]), e => e.drag('q', [0, 0, 0]), e => e.drag('q', [2.72, -.573, 0])]
};

}

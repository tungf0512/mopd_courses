{ const K = ANIM_V5.kit;
/* Đại số tuyến tính bằng tay, và một chuỗi trạng thái ẩn. */
PLAY.gridpull = {
  t: 'Nắm hai cột của ma trận mà kéo',
  hook: 'Mũi tên xanh là cột thứ nhất, nơi $(1,0)$ được đưa tới. Mũi tên cam là cột thứ hai, nơi $(0,1)$ được đưa tới. Kéo hai đầu mũi tên và xem cả tấm lưới cùng chữ F đi theo.',
  make: () => ({a: [1, 0], b: [0, 1]}),
  tween: ['a', 'b'],
  drag: Object.fromEntries(['a', 'b'].map(k => [k, (st, x, y) => { const v = [K.clamp((x - 200) / 52, -2.8, 2.8), K.clamp((136 - y) / 52, -2, 2)].map(q => Math.round(q * 10) / 10); if (Math.hypot(...v) >= .3) st[k] = v; }])),
  det: st => st.a[0] * st.b[1] - st.a[1] * st.b[0],
  btn: [['id', 'Về ma trận đơn vị', st => { st.a = [1, 0]; st.b = [0, 1]; }]],
  draw(st, h) {
    const M = (u, v) => [200 + 52 * (u * st.a[0] + v * st.b[0]), 136 - 52 * (u * st.a[1] + v * st.b[1])], lines = [];
    const cut = (p, q) => { let a = 0, b = 1; for (const [i, lo, hi] of [[0, 6, 394], [1, 22, 250]]) { const d = q[i] - p[i]; if (Math.abs(d) < 1e-9) { if (p[i] < lo || p[i] > hi) return ''; continue; } const s = [(lo - p[i]) / d, (hi - p[i]) / d].sort((x, y) => x - y); a = Math.max(a, s[0]); b = Math.min(b, s[1]); } return a < b ? K.L(K.mix(p[0], q[0], a), K.mix(p[1], q[1], a), K.mix(p[0], q[0], b), K.mix(p[1], q[1], b), 'l', {w: 1.5}) : ''; };
    for (let i = -8; i <= 8; i++) lines.push(cut(M(i, -12), M(i, 12)), cut(M(-12, i), M(12, i)));
    const F = [[.2, .1], [.2, .9], [.8, .9], [.8, .72], [.4, .72], [.4, .56], [.68, .56], [.68, .38], [.4, .38], [.4, .1]], d = this.det(st), cell = [M(0, 0), M(1, 0), M(1, 1), M(0, 1)];
    return lines.join('') + K.P(cell, d < 0 ? 'r' : 'g', {z: 1, w: 1.5, f: d < 0 ? 'rgba(230,130,150,.16)' : 'rgba(90,200,160,.16)'}) + K.P(F.map(p => M(...p)), 't', {z: 1, w: 1.5, f: 'rgba(150,160,190,.55)'})
      + K.L(200, 136, ...M(1, 0), 'b', {w: 3.5}) + K.L(200, 136, ...M(0, 1), 'o', {w: 3.5}) + K.C(200, 136, 4, 't') + K.T(200, 273, `cột 1 = (${K.N(st.a[0], 1)}; ${K.N(st.a[1], 1)}) · cột 2 = (${K.N(st.b[0], 1)}; ${K.N(st.b[1], 1)}) · diện tích ×${K.N(d)}`, {z: 13})
      + h('a', ...M(1, 0), {c: 'b', r: 8, label: 'Cột thứ nhất', val: st.a.map(x => K.N(x, 1)).join('; ')}) + h('b', ...M(0, 1), {c: 'o', r: 8, label: 'Cột thứ hai', val: st.b.map(x => K.N(x, 1)).join('; ')});
  },
  say(st) { const d = this.det(st); return Math.abs(d) < .06 ? 'Cả tấm lưới dồn vào một đường thẳng. Nhiều điểm khác nhau giờ trùng làm một, và không phép nào tách chúng ra lại được.' : d < 0 ? 'Diện tích mang dấu âm: tấm lưới đã bị lật mặt, chữ F nhìn như trong gương.' : `Ô vuông đơn vị thành hình bình hành có diện tích $${K.NM(d)}$. Biết hai cột đi đâu là biết mọi điểm đi đâu.`; },
  goals: [
    {ask: 'Xoay chữ F một góc $90°$ ngược chiều kim đồng hồ, không làm méo.', ok: st => Math.hypot(st.a[0], st.a[1] - 1) < .15 && Math.hypot(st.b[0] + 1, st.b[1]) < .15, say: 'Bạn vừa viết ra ma trận quay: cột một là $(0,1)$, cột hai là $(-1,0)$. Không cần nhớ công thức nào.'},
    {ask: 'Đè bẹp cả mặt phẳng thành một đường, nhưng cả hai mũi tên vẫn dài ít nhất $0{,}6$.', ok: st => Math.abs(PLAY.gridpull.det(st)) < .06 && Math.min(Math.hypot(...st.a), Math.hypot(...st.b)) >= .6, say: 'Hai cột cùng nằm trên một đường, nên hạng còn 1. Ma trận vẫn có bốn số khác 0 mà đầu ra chỉ còn một hướng.'},
    {ask: 'Lật chữ F như trong gương mà giữ nguyên diện tích ô vuông.', ok: st => Math.abs(PLAY.gridpull.det(st) + 1) < .12, say: 'Định thức bằng $-1$: độ lớn là diện tích, dấu trừ là đã lật mặt.'}
  ],
  demo: [e => { e.drag('a', 200, 84); e.drag('b', 148, 136); }, e => { e.drag('a', 252, 84); e.drag('b', 148, 188); }, e => { e.drag('a', 148, 136); e.drag('b', 200, 84); }]
};
PLAY.mixreach = {
  t: 'Đi tới ngôi sao bằng ba mũi tên',
  hook: 'Ba cột của ma trận là ba mũi tên: xanh dương dài 1, cam dài 2 cùng hướng, xanh lá đi lên. Kéo ba nút để chọn mỗi mũi tên dùng bao nhiêu lần, sao cho cả ba nối nhau tới ngôi sao.',
  make: () => ({x: [1, .5, 1], found: []}),
  step: 2,
  rail: [[24, 1, -1, 4], [150, 1, -.5, 2.5], [276, 1, 0, 5]],
  hit: st => Math.abs(st.x[0] + 2 * st.x[1] - 3) < .01 && Math.abs(st.x[2] - 4) < .01,
  drag: Object.fromEntries([0, 1, 2].map(i => ['x' + i, (st, x) => { const [x0, , lo, hi] = PLAY.mixreach.rail[i], g = i === 2 ? 2 : 10; st.x = st.x.map((v, j) => j === i ? Math.round(K.mix(lo, hi, K.clamp((x - x0) / 100, 0, 1)) * g) / g : v); if (PLAY.mixreach.hit(st) && !st.found.includes(st.x[1])) st.found = [...st.found, st.x[1]]; }])),
  draw(st, h) {
    const X = v => 82 + v * 34, Y = v => 196 - v * 34, [a, b, c] = st.x, e = a + 2 * b, near = this.hit(st), star = K.seq(10, i => { const r = i % 2 ? 5 : 12, t = -Math.PI / 2 + i * Math.PI / 5; return [X(3) + r * Math.cos(t), Y(4) + r * Math.sin(t)]; });
    return K.seq(9, i => K.L(X(i - 2), 24, X(i - 2), 206, 'l', {w: 1})).join('') + K.seq(6, i => K.L(14, Y(i), 354, Y(i), 'l', {w: 1})).join('') + K.L(14, Y(0), 354, Y(0), 'd', {w: 1.5}) + K.L(X(0), 24, X(0), 206, 'd', {w: 1.5})
      + K.P(star, near ? 'g' : 'p', {z: 1, w: 2, f: near ? 'rgba(90,200,160,.5)' : 'rgba(180,140,230,.35)'}) + K.L(X(0), Y(0) - 3, X(a), Y(0) - 3, 'b', {w: 4, ar: 1}) + K.L(X(a), Y(0) + 4, X(e), Y(0) + 4, 'o', {w: 4, ar: 1}) + K.L(X(e), Y(0), X(e), Y(c), 'g', {w: 4, ar: 1}) + K.C(X(e), Y(c), 6, 't')
      + K.T(376, 20, `đã tìm ${st.found.length} cách`, {a: 'end', z: 13, w: 700}) + K.T(376, 40, `độ dài x = ${K.N(Math.hypot(...st.x))}`, {a: 'end', z: 13, c: 'd'})
      + this.rail.map(([x0, , lo, hi], i) => K.L(x0, 254, x0 + 100, 254, 'l', {w: 5}) + K.T(x0 + 50, 232, `x${'₁₂₃'[i]} = ${K.N(st.x[i], 1)}`, {w: 700, c: 'bog'[i]}) + h('x' + i, x0 + (st.x[i] - lo) / (hi - lo) * 100, 254, {c: 'bog'[i], r: 8, label: 'Hệ số của cột ' + (i + 1), val: K.N(st.x[i], 1)})).join('');
  },
  say(st) { return this.hit(st) ? `Tới nơi với $x=(${K.NM(st.x[0], 1)};\\ ${K.NM(st.x[1], 1)};\\ ${K.NM(st.x[2], 1)})$. Thêm một phần cam thì bớt hai phần xanh, điểm cuối vẫn đứng yên.` : `Đang ở $(${K.NM(st.x[0] + 2 * st.x[1], 1)};\\ ${K.NM(st.x[2], 1)})$, còn ngôi sao ở $(3;\\ 4)$.`; },
  goals: [
    {ask: 'Đi tới ngôi sao.', ok: st => PLAY.mixreach.hit(st), say: 'Ngôi sao nằm trong không gian cột, nên có ít nhất một cách pha. Có cách nào khác không?'},
    {ask: 'Tìm một cách pha khác hẳn: $x_2$ lệch ít nhất 1 so với lần trước.', ok: st => st.found.length > 1 && Math.max(...st.found) - Math.min(...st.found) >= 1, say: 'Hướng $(-2,1,0)$ đi vào ma trận rồi biến mất. Đó là hạt nhân, và nó sinh ra vô số nghiệm.'},
    {ask: 'Trong vô số cách tới sao, tìm cách có vector $x$ ngắn nhất.', ok: st => PLAY.mixreach.hit(st) && Math.abs(st.x[1] - 1.2) < .05, say: 'Cách ngắn nhất là $(0{,}6;\\ 1{,}2;\\ 4)$. Nó vuông góc với hạt nhân, và chính là nghiệm mà pseudoinverse chọn ở LA2.'}
  ],
  demo: [e => { e.drag('x2', 276 + 80, 0); e.drag('x0', 24 + 60, 0); }, e => { e.drag('x1', 150 + 2.5 / 3 * 100, 0); e.drag('x0', 24, 0); }, e => { e.drag('x1', 150 + 1.7 / 3 * 100, 0); e.drag('x0', 24 + 1.6 / 5 * 100, 0); }]
};
PLAY.shadow = {
  t: 'Bóng của một điểm trên một đường',
  hook: 'Bạn chỉ được dùng các điểm trên đường thẳng xanh. Kéo chấm cam dọc đường để đứng gần đích tím nhất. Đích tím cũng kéo được.',
  a: [1, 2], a2: [1, 2.1],
  make: () => ({w: 1.1, b: [2, 0], two: false}),
  step: 3,
  sol(st) { const [a, c] = [this.a, this.a2], D = a[0] * c[1] - a[1] * c[0]; return [(st.b[0] * c[1] - st.b[1] * c[0]) / D, (a[0] * st.b[1] - a[1] * st.b[0]) / D]; },
  best: st => (st.b[0] + 2 * st.b[1]) / 5,
  drag: {
    w: (st, x, y) => { st.w = Math.round(K.clamp(((x - 150) / 56 + 2 * (176 - y) / 56) / 5, -.75, 1.35) * 100) / 100; },
    b: (st, x, y) => { st.b = [Math.round(K.clamp((x - 150) / 56, -2.3, 3.8) * 20) / 20, Math.round(K.clamp((176 - y) / 56, -1.5, 2.6) * 20) / 20]; }
  },
  btn: [['two', st => st.two ? 'Bỏ cột thứ hai' : 'Thêm cột gần song song', st => { st.two = !st.two; }]],
  draw(st, h) {
    const X = v => 150 + v * 56, Y = v => 176 - v * 56, g = [st.w, 2 * st.w], r = [st.b[0] - g[0], st.b[1] - g[1]], err = Math.hypot(...r), dot = r[0] + 2 * r[1], L = c => K.L(X(-1.5 / c), Y(-1.5), X(2.7 / c), Y(2.7), c === 2 ? 'b' : 'p', {w: 3});
    const base = K.L(14, Y(0), 386, Y(0), 'l', {w: 1.5}) + K.L(X(0), 18, X(0), 262, 'l', {w: 1.5}) + L(2);
    if (st.two) { const [u, v] = this.sol(st); return base + L(2.1) + K.C(X(0), Y(0), 4, 't') + K.T(384, 30, 'hệ số cột xanh: ' + K.N(u, 1), {a: 'end', w: 700, c: 'b'}) + K.T(384, 52, 'hệ số cột tím: ' + K.N(v, 1), {a: 'end', w: 700, c: 'p'}) + K.T(384, 74, 'dự đoán khớp hoàn toàn', {a: 'end', z: 13, c: 'd'}) + h('b', X(st.b[0]), Y(st.b[1]), {c: 'g', t: 'b', label: 'Đích b', val: st.b.map(x => K.N(x)).join('; ')}); }
    const n = Math.max(err, 1e-9), t = 10, q = [X(g[0]), Y(g[1])], ur = [r[0] / n * t, -r[1] / n * t], ua = [t / Math.sqrt(5), -2 * t / Math.sqrt(5)];
    return base + K.C(X(0), Y(0), 4, 't') + K.L(...q, X(st.b[0]), Y(st.b[1]), Math.abs(dot) < .06 ? 'g' : 'r', {w: 3, da: '5 4'}) + (Math.abs(dot) < .06 && err > .3 ? K.P([[q[0] + ur[0], q[1] + ur[1]], [q[0] + ur[0] + ua[0], q[1] + ur[1] + ua[1]], [q[0] + ua[0], q[1] + ua[1]]], 'g', {w: 2}) : '')
      + K.T(384, 30, `khoảng cách ${K.N(err, 3)}`, {a: 'end', w: 700}) + K.T(384, 52, `w = ${K.N(st.w)}`, {a: 'end', c: 'o', w: 700}) + K.T(384, 74, `aᵀ(b − wa) = ${K.N(dot)}`, {a: 'end', z: 13, c: 'd'})
      + h('b', X(st.b[0]), Y(st.b[1]), {c: 'p', t: 'b', label: 'Đích b', val: st.b.map(x => K.N(x)).join('; ')}) + h('w', ...q, {c: 'o', r: 8, label: 'Điểm trên đường', val: 'w = ' + K.N(st.w)});
  },
  say(st) {
    if (st.two) { const [u, v] = this.sol(st), k = this.sol({b: [st.b[0], st.b[1] + .05]}); return `Nhích đích lên $0{,}05$ thôi, hệ số xanh đổi từ $${K.NM(u, 1)}$ thành $${K.NM(k[0], 1)}$, dù dự đoán vẫn khớp.`; }
    const d = (st.b[0] - st.w) + 2 * (st.b[1] - 2 * st.w); return Math.abs(d) < .06 ? 'Đoạn nối vuông góc với đường xanh. Nhích sang bên nào khoảng cách cũng tăng.' : `Đoạn nối còn nghiêng. Phần dư vẫn chứa một chút hướng của $a$, nên ${d > 0 ? 'tăng' : 'giảm'} $w$ sẽ gần hơn.`;
  },
  goals: [
    {ask: 'Kéo chấm cam tới chỗ gần đích nhất.', ok: st => !st.two && Math.abs(st.w - PLAY.shadow.best(st)) < .012, say: 'Gần nhất khi đoạn nối vuông góc với đường. Từ điều kiện ấy ra luôn công thức $w=a^\\top b/a^\\top a$.'},
    {ask: 'Dời đích tới chỗ mà dự đoán tốt nhất là chính gốc tọa độ, dù đích cách gốc ít nhất 1.', ok: st => !st.two && Math.abs(PLAY.shadow.best(st)) < .012 && Math.hypot(...st.b) >= 1 && Math.abs(st.w) < .012, say: 'Đích vuông góc với $a$ thì $a$ không giúp được chút nào. Hệ số tốt nhất bằng 0.'},
    {ask: 'Thêm cột gần song song. Tìm chỗ đặt đích, cách gốc ít nhất 1, để cả hai hệ số nằm giữa $-2$ và $2$.', ok: st => st.two && Math.hypot(...st.b) >= 1 && PLAY.shadow.sol(st).every(x => Math.abs(x) <= 2), say: 'Chỉ khi đích nằm sát hai đường. Ra khỏi đó, hệ số vọt lên hàng chục với dấu ngược nhau, nên đừng đọc ý nghĩa vào từng hệ số.'}
  ],
  demo: [e => e.drag('w', 150 + .4 * 56, 176 - .8 * 56), e => { e.drag('b', 150 + 112, 176 + 56); e.drag('w', 150, 176); }, e => { e.btn('two'); e.drag('b', 150 + 56, 176 - 2 * 56); }]
};
PLAY.fogprobe = {
  t: 'Dò mặt đất trong sương mù',
  hook: 'Bạn đứng ở chỗ độ dốc bằng 0. Kéo chấm cam quanh vòng tròn để chọn một hướng và đo xem mặt đất cong lên hay xuống theo hướng ấy. Chấm xanh lá là cong lên, chấm đỏ là cong xuống.',
  land: [[1, 2, 1], [2, 1, 2], [-2, .5, -1]],
  make: () => ({k: 0, a: 0, seen: [0]}),
  curv: (st, a) => { const [p, q, r] = PLAY.fogprobe.land[st.k], c = Math.cos(a), s = Math.sin(a); return p * c * c + 2 * q * c * s + r * s * s; },
  drag: { a: (st, x, y) => { let d = Math.round(Math.atan2(136 - y, x - 112) * 180 / Math.PI / 3) * 3; const old = st.a; if (d < 0) d += 360; if (d === 360) d = 0; const gap = (d - old + 540) % 360 - 180, n = Math.abs(gap) <= 60 ? Math.abs(gap) / 3 : 0; for (let i = 0; i <= n; i++) { const v = (((old + Math.sign(gap) * i * 3) % 180) + 180) % 180; if (!st.seen.includes(v)) st.seen.push(v); } if (!st.seen.includes(d % 180)) st.seen.push(d % 180); st.a = d; } },
  btn: [['next', 'Sang vùng đất khác', st => { st.k = (st.k + 1) % 3; st.a = 0; st.seen = [0]; }]],
  draw(st, h) {
    const cx = 112, cy = 136, rad = st.a * Math.PI / 180, k = this.curv(st, rad), R = v => 48 + v * 11, col = v => v > .02 ? 'g' : v < -.02 ? 'r' : 'd';
    return K.C(cx, cy, 92, 's2', {s: 'l'}) + K.C(cx, cy, 48, 'n', {s: 'd', sw: 1}) + st.seen.flatMap(d => [d, d + 180]).map(d => { const t = d * Math.PI / 180, v = this.curv(st, t); return K.C(cx + R(v) * Math.cos(t), cy - R(v) * Math.sin(t), 3, col(v)); }).join('') + K.L(cx - 92 * Math.cos(rad), cy + 92 * Math.sin(rad), cx + 92 * Math.cos(rad), cy - 92 * Math.sin(rad), 'o', {w: 2}) + K.C(cx, cy, 5, 't')
      + K.T(cx, 26, `vùng đất ${st.k + 1}`, {w: 700}) + K.T(cx, 262, `đã dò ${K.N(st.seen.length / 60 * 100, 0)}% số hướng`, {z: 13, c: 'd'}) + K.T(308, 26, 'lát cắt theo hướng này', {z: 13, c: 'd'}) + K.L(228, 136, 388, 136, 'l', {w: 1.5}) + K.P(K.curve(t => k * t * t, -1, 1, t => 308 + t * 72, v => 136 - v * 26), col(k), {w: 3.5}) + K.C(308, 136, 6, 't')
      + K.T(308, 240, `độ cong ${K.N(k)}`, {w: 700, z: 17, c: col(k)}) + h('a', cx + 92 * Math.cos(rad), cy - 92 * Math.sin(rad), {c: 'o', label: 'Hướng dò', val: st.a + ' độ, độ cong ' + K.N(k)});
  },
  say(st) {
    const v = st.seen.map(d => this.curv(st, d * Math.PI / 180)), lo = Math.min(...v), hi = Math.max(...v), full = st.seen.length === 60;
    return `Độ cong bạn đã đo nằm từ $${K.NM(lo)}$ tới $${K.NM(hi)}$. ${lo < -.02 && hi > .02 ? 'Có hướng lên, có hướng xuống: đây là yên ngựa.' : full ? (lo > 0 ? 'Đã đủ mọi hướng và đều cong lên: đây là đáy.' : 'Mọi hướng đều cong xuống: đây là đỉnh.') : 'Còn hướng chưa dò, nên chưa kết luận được.'}`;
  },
  goals: [
    {ask: 'Ở vùng đất 1, hướng ngang và hướng dọc đều cong lên. Tìm một hướng cong xuống.', ok: st => st.k === 0 && st.seen.some(d => PLAY.fogprobe.curv(st, d * Math.PI / 180) < -.3), say: 'Ma trận $\\begin{pmatrix}1&2\\\\2&1\\end{pmatrix}$ có bốn số dương mà vẫn cong xuống theo hướng chéo. Chỉ đo hai trục thì bạn đã gọi nhầm nó là đáy.'},
    {ask: 'Vẫn ở vùng 1, dừng ở hướng cong lên mạnh nhất.', ok: st => st.k === 0 && PLAY.fogprobe.curv(st, st.a * Math.PI / 180) > 2.99, say: 'Đỉnh ấy là trị riêng lớn nhất, bằng 3, và hướng này là vector riêng. Hướng yếu nhất, $-1$, vuông góc với nó.'},
    {ask: 'Sang vùng đất 2. Dò đủ mọi hướng để chắc chắn đây là đáy.', ok: st => st.k === 1 && st.seen.length === 60, say: 'Mọi hướng đều cong lên, thấp nhất là 1. “Xác định dương” là câu nói về tất cả các hướng, không phải về từng phần tử.'}
  ],
  demo: [e => { for (let d = 0; d <= 135; d += 9) e.drag('a', 112 + 92 * Math.cos(d * Math.PI / 180), 136 - 92 * Math.sin(d * Math.PI / 180)); }, e => e.drag('a', 112 + 65, 136 - 65), e => { e.btn('next'); for (let d = 0; d <= 180; d += 9) e.drag('a', 112 + 92 * Math.cos(d * Math.PI / 180), 136 - 92 * Math.sin(d * Math.PI / 180)); }]
};
PLAY.machine = {
  t: 'Nghe tiếng máy, vẽ lại câu chuyện',
  hook: 'Bảy giờ liền bạn nghe máy êm hoặc kêu. Bấm vào mỗi cột để chọn máy lúc ấy tốt hay lỗi. Câu chuyện hợp lý phải khớp tiếng nghe được, mà cũng không đổi trạng thái quá thường.',
  // 0 = tốt, 1 = lỗi. Máy ít khi đổi trạng thái; máy tốt đôi khi vẫn kêu.
  pi: [.8, .2], A: [[.85, .15], [.15, .85]], B: [.2, .7],
  make: () => ({z: [0, 0, 0, 0, 0, 0, 0], o: [0, 1, 0, 0, 1, 0, 1]}),
  emit: (s, o) => { const b = PLAY.machine.B[s]; return o ? b : 1 - b; },
  prob(z, o) { return z.reduce((p, s, t) => p * (t ? this.A[z[t - 1]][s] : this.pi[s]) * this.emit(s, o[t]), 1); },
  info(st) { const w = [0, 0, 0, 0, 0, 0, 0]; let best = 0, arg = null, tot = 0; for (let m = 0; m < 128; m++) { const z = K.seq(7, t => m >> t & 1), p = this.prob(z, st.o); tot += p; z.forEach((s, t) => { w[t] += s * p; }); if (p > best * (1 + 1e-9)) { best = p; arg = z; } } return {best, arg, tot, bad: w.map(x => x / tot), p: this.prob(st.z, st.o)}; },
  press(st, id) { const t = +id.slice(1); if (id[0] === 'z') st.z = st.z.map((s, i) => i === t ? 1 - s : s); else st.o = st.o.map((s, i) => i === t ? 1 - s : s); },
  btn: [['flat', 'Kể lại: tốt suốt', st => { st.z = st.z.map(() => 0); }]],
  draw(st, h, zone) {
    const d = this.info(st), X = t => 66 + t * 48, Y = s => s ? 112 : 58, r = d.p / d.best;
    return K.T(8, 63, 'tốt', {a: 'start', w: 700, c: 'g'}) + K.T(8, 117, 'lỗi', {a: 'start', w: 700, c: 'r'}) + K.T(8, 174, 'nghe', {a: 'start', z: 13, c: 'd'}) + K.T(200, 24, 'câu chuyện bạn kể', {z: 13, c: 'd'})
      + K.seq(7, t => K.R(X(t) - 20, 36, 40, 98, 's2', {s: 'l', r: 9}) + K.C(X(t), Y(0), 13, 's3') + K.C(X(t), Y(1), 13, 's3')).join('') + K.P(st.z.map((s, t) => [X(t), Y(s)]), 'o', {w: 3}) + st.z.map((s, t) => K.C(X(t), Y(s), 11, s ? 'r' : 'g')).join('')
      + st.o.map((o, t) => K.R(X(t) - 20, 152, 40, 34, o ? 'o' : 's3', {r: 8, s: o ? 'o' : 'l'}) + K.T(X(t), 174, o ? 'kêu' : 'êm', {z: 13, w: 700, c: o ? 's2' : 't'})).join('')
      + K.R(66, 206, 276, 14, 's3', {r: 7}) + K.R(66, 206, 276 * r, 14, r > .999 ? 'g' : 'b', {r: 7}) + K.T(200, 242, r > .999 ? 'không câu chuyện nào hợp lý hơn' : `bằng ${K.N(r * 100, r < .1 ? 1 : 0)}% câu chuyện hợp lý nhất`, {w: 700}) + K.T(200, 264, `đổi trạng thái ${st.z.filter((s, t) => t && s !== st.z[t - 1]).length} lần`, {z: 13, c: 'd'})
      + K.seq(7, t => zone('z' + t, X(t) - 20, 36, 40, 98, `Giờ ${t + 1}: đang ${st.z[t] ? 'lỗi' : 'tốt'}, bấm để đổi`) + zone('o' + t, X(t) - 20, 152, 40, 34, `Giờ ${t + 1}: nghe ${st.o[t] ? 'kêu' : 'êm'}, bấm để đổi`)).join('');
  },
  say(st) { const d = this.info(st); return `Xác suất chung của câu chuyện này và chuỗi tiếng động là $${K.NM(d.p * 1000, 3)}$ phần nghìn. Cộng cả 128 câu chuyện được $${K.NM(d.tot * 1000, 2)}$ phần nghìn.`; },
  goals: [
    {ask: 'Kể đúng theo tai nghe: êm là tốt, kêu là lỗi, từng giờ một.', ok: st => st.z.every((s, t) => s === st.o[t]) && st.z.includes(1), say: 'Khớp từng tiếng một mà cả câu chuyện lại rất kém hợp lý. Máy phải đổi trạng thái liên tục, điều nó hiếm khi làm.'},
    {ask: 'Tìm câu chuyện hợp lý nhất cho chuỗi êm, êm, kêu, êm, kêu, kêu, kêu. Bấm vào hàng “nghe” để đặt chuỗi ấy.', ok: st => { const d = PLAY.machine.info(st); return st.o.join('') === '0010111' && d.p > d.best * .9999; }, say: 'Tiếng êm lẻ ở giờ 4 bị coi là nhiễu của một cỗ máy đã lỗi từ giờ 3. Viterbi tìm ra đúng câu chuyện này mà không phải thử cả 128.'},
    {ask: 'Đặt một chuỗi có ít nhất hai tiếng kêu mà câu chuyện hợp lý nhất vẫn là “tốt suốt”.', ok: st => st.o.filter(x => x).length >= 2 && !PLAY.machine.info(st).arg.includes(1) && !st.z.includes(1), say: 'Vài tiếng kêu rải rác chưa đủ sức kéo máy sang “lỗi”. Dồn chúng đứng liền nhau thì câu trả lời có thể khác.'}
  ],
  demo: [e => { for (const t of [1, 4, 6]) e.press('z' + t); }, e => { for (const t of [1, 2, 5]) e.press('o' + t); e.press('z1'); e.press('z5'); const a = PLAY.machine.info(e.st).arg; e.st.z.forEach((s, t) => { if (s !== a[t]) e.press('z' + t); }); }, e => { e.btn('flat'); e.press('o0'); e.press('o4'); e.press('o5'); e.press('o6'); }]
};

}

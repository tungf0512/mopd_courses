{ const K = ANIM_V5.kit;
/* RL nền tảng: chấm điểm mũi tên, lan tin bằng tay, đẩy policy, cắt tỉ số, pha critic với reward thật. */
PLAY.gridarrows = {
  t: 'Xoay mũi tên, xem giá trị cả bản đồ đổi theo',
  hook: 'Mỗi mũi tên là policy ở một ô, và cột càng cao thì $V$ của policy ấy ở ô đó càng lớn. Bấm vào mặt trên của một cột để xoay mũi tên. Sàn hơi trơn: 20% số lần robot trượt sang hai bên.',
  D: [[0, -1], [1, 0], [0, 1], [-1, 0]],
  make: () => ({a: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], last: -1}),
  go(s, d) { const x = s % 4 + this.D[d][0], y = Math.floor(s / 4) + this.D[d][1]; return x < 0 || x > 3 || y < 0 || y > 2 || y * 4 + x === 5 ? s : y * 4 + x; },
  q(v, s, d) { return .9 * (.8 * v[this.go(s, d)] + .1 * v[this.go(s, (d + 1) % 4)] + .1 * v[this.go(s, (d + 3) % 4)]); },
  val(a) { let v = K.seq(12, () => 0); v[3] = 1; v[7] = -1; for (let i = 0; i < 90; i++) v = v.map((x, s) => s === 3 || s === 7 || s === 5 ? x : this.q(v, s, a[s])); return v; },
  gain(v, a, s) { return Math.max(...K.seq(4, d => this.q(v, s, d))) - this.q(v, s, a[s]); },
  open: [0, 1, 2, 4, 6, 8, 9, 10, 11],
  press(st, id) { st.a[+id] = (st.a[+id] + 1) % 4; st.last = +id; },
  view: {at: [.02, -.12, .5], span: 4.3, yaw: -13, pitch: 51, floor: -.01},
  alive: true,
  world(st, w) {
    const v = this.val(st.a), names = ['lên', 'phải', 'xuống', 'trái'], S = .92, X = s => (s % 4 - 1.5) * S, Y = s => (1 - Math.floor(s / 4)) * S, H = x => .1 + (x + 1) * .62;
    K.seq(12, s => { const x = X(s), y = Y(s), z = H(v[s]);
      if (s === 5) { w.box([x, y, .36], [S * .94, S * .94, .72], 'd', {o: .3, tip: 'Tường, robot đụng vào thì đứng yên'}); w.text([x, y, .72], 'tường', {c: 'd', z: 12}); return; }
      if (s === 3 || s === 7) { w.box([x, y, z / 2], [S * .94, S * .94, z], s === 3 ? 'g' : 'r', {tip: s === 3 ? 'Đích, giá trị $+1$' : 'Hố, giá trị $-1$'}); w.text([x, y, z], s === 3 ? 'đích +1' : 'hố −1', {w: 700}); return; }
      const d = this.D[st.a[s]], up = this.gain(v, st.a, s) > .004, on = s === st.last, a = .24;
      w.box([x, y, z / 2], [S * .94, S * .94, z], v[s] > .004 ? 'g' : v[s] < -.004 ? 'r' : 'l');
      if (on) w.box([x, y, z + .008], [S * .93, S * .93, .016], 'b');
      w.box([x, y, z + .015], [S * .8, S * .8, .03], 's3', {tap: String(s), label: `Ô ${s + 1}, mũi tên đang chỉ ${names[st.a[s]]}, giá trị ${K.N(v[s])}. Bấm để xoay`}); w.arrow([x - d[0] * a, y + d[1] * a + .1, z + .09], [x + d[0] * a, y - d[1] * a + .1, z + .09], 'b', {r: .045, head: .22});
      w.text([x, y - S * .47, z], K.N(v[s]), {z: 14, w: 700, dy: -4}); if (up) w.ball([x + S * .32, y + S * .3, z + .12], .085, 'o', {tip: 'Ô này còn một hướng tốt hơn'});
      if (s === 8) w.text([x - S * .47, y, z * .5], 'đầu', {z: 13, a: 'end', dx: -4, c: 'd'}); });
    // Robot đi theo mũi tên từ ô đầu, chỉ tính những lần không trượt.
    const way = [8]; for (let i = 0; i < 9; i++) { const n = this.go(way.at(-1), st.a[way.at(-1)]); if (n === way.at(-1) || way.includes(n)) break; way.push(n); if (n === 3 || n === 7) break; }
    const P = way.map(s => [X(s), Y(s), H(v[s]) + .24]), m = way.length > 1 ? Math.min(way.length - 1.0001, w.now * 1.4 % (way.length + .4)) : 0, i = Math.floor(m), f = m - i, b = way.length > 1 ? w.lerp(P[i], P[i + 1], f) : P[0];
    w.ball([b[0], b[1], b[2] + .3 * Math.sin(Math.PI * f)], .11, 'p', {tip: 'Robot đi theo mũi tên, khi không bị trượt'});
    w.hud(200, 291, `còn ${this.open.filter(s => this.gain(v, st.a, s) > .004).length} ô có hướng khác tốt hơn (chấm cam)`, {z: 13, c: 'd'});
  },
  say(st) {
    const v = this.val(st.a), s = st.last; if (s < 0) return 'Chấm cam đánh dấu ô mà một hướng khác có advantage dương. Bắt đầu từ các ô sát đích thử xem.';
    const g = this.gain(v, st.a, s); return `Ở ô vừa xoay, $Q$ của hướng này là $${K.NM(this.q(v, s, st.a[s]))}$. ${g > .004 ? `Hướng tốt nhất còn hơn nó $${K.NM(g)}$.` : 'Không hướng nào khác hơn được nữa.'} Để ý các ô phía sau cũng đổi số theo.`;
  },
  goals: [
    {ask: 'Xoay mũi tên để $V$ ở ô đầu lên trên $0{,}4$.', ok: st => PLAY.gridarrows.val(st.a)[8] > .4, say: 'Bạn chỉ sửa vài mũi tên ở xa mà giá trị ô đầu vẫn tăng. $V$ của một ô phụ thuộc vào cách đi ở mọi ô phía sau nó.'},
    {ask: 'Dắt robot xuống hố: làm $V$ ở ô đầu âm.', ok: st => PLAY.gridarrows.val(st.a)[8] < -.05, say: 'Bản đồ không đổi, phần thưởng không đổi. Chỉ policy đổi, và ô đầu từ chỗ tốt thành chỗ xấu.'},
    {ask: 'Tắt hết chấm cam: không ô nào còn hướng tốt hơn.', ok: st => { const p = PLAY.gridarrows, v = p.val(st.a); return p.open.every(s => p.gain(v, st.a, s) <= .004); }, say: 'Không còn advantage dương ở đâu nữa, tức là phương trình Bellman tối ưu đã thỏa. Đây là policy tốt nhất.'}
  ],
  set(e, a) { a.forEach((d, s) => { if (this.open.includes(s)) while (e.st.a[s] !== d) e.press(s); }); },
  demo: [e => PLAY.gridarrows.set(e, [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 3]), e => PLAY.gridarrows.set(e, [2, 1, 2, 0, 2, 0, 1, 0, 1, 1, 1, 0]), e => PLAY.gridarrows.set(e, [1, 1, 1, 0, 0, 0, 0, 0, 0, 3, 0, 3])]
};
PLAY.backupcells = {
  t: 'Bạn là người đưa tin',
  hook: 'Đích đáng 10 điểm nhưng các ô khác chưa biết. Bấm một ô để nó hỏi hàng xóm rồi sửa giá trị của mình. Hãy làm cả bảng đúng với ít lần bấm nhất.',
  make: () => ({v: K.seq(15, () => 0), n: 0, door: false, show: false, last: -1, first: 0}),
  tween: ['v'],
  near(st, s) { return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [s % 5 + d[0], Math.floor(s / 5) + d[1]]).filter(p => p[0] >= 0 && p[0] < 5 && p[1] >= 0 && p[1] < 3).map(p => p[1] * 5 + p[0]).filter(i => ![6, 7, 8].includes(i) && (i !== 13 || st.door)); },
  to(st, v, s) { return Math.max(0, ...this.near(st, s).map(i => i === 4 ? 10 : .9 * v[i])); },
  cells(st) { return K.seq(15).filter(s => s !== 4 && ![6, 7, 8].includes(s) && (s !== 13 || st.door)); },
  off(st, s) { return Math.abs(this.to(st, st.v, s) - st.v[s]); },
  done(st) { return this.cells(st).every(s => this.off(st, s) < 1e-6); },
  press(st, id) { const s = +id; st.v[s] = this.to(st, st.v, s); st.n++; st.last = s; },
  btn: [
    ['eye', st => st.show ? 'Giấu chỗ lệch' : 'Hiện chỗ lệch', st => { st.show = !st.show; }],
    ['door', 'Mở cửa tắt', st => { st.door = true; st.first = st.n; st.n = 0; st.last = -1; }, st => !st.door && PLAY.backupcells.done(st)],
    ['zero', 'Xóa bảng', st => { st.v = K.seq(15, () => 0); st.n = 0; st.door = false; st.last = -1; }]
  ],
  draw(st, h, zone) {
    return K.seq(15, s => { const x = 25 + s % 5 * 71, y = 14 + Math.floor(s / 5) * 71;
      if (s === 4) return K.R(x, y, 66, 66, 'g', {r: 8, o: .3}) + K.T(x + 33, y + 30, 'đích') + K.T(x + 33, y + 50, '10', {w: 700});
      if ([6, 7, 8].includes(s) || s === 13 && !st.door) return K.R(x, y, 66, 66, 's3', {r: 8, o: s === 13 ? .6 : 1}) + (s === 13 ? K.T(x + 33, y + 38, 'cửa', {z: 12, c: 'd'}) : '');
      const o = st.show && this.off(st, s) > .005;
      return K.R(x, y, 66, 66, 'b', {r: 8, o: st.v[s] / 10 * .5}) + K.R(x, y, 66, 66, 'n', {r: 8, s: o ? 'o' : s === st.last ? 'b' : 'l', sw: o || s === st.last ? 3 : 1.5}) + K.T(x + 33, y + 39, st.v[s] > .005 ? K.N(st.v[s], 1) : '?', {w: 700, z: 16, c: st.v[s] > .005 ? 't' : 'd'})
        + (s === 10 ? K.T(x + 33, y + 58, 'đầu', {z: 12, c: 'd'}) : '') + zone(s, x, y, 66, 66, `Ô hàng ${Math.floor(s / 5) + 1} cột ${s % 5 + 1}, giá trị ${K.N(st.v[s], 1)}. Bấm để hỏi hàng xóm`); }).join('')
      + K.T(200, 256, `${st.n} lần bấm${this.done(st) ? ' · cả bảng đã đúng' : ''}`, {w: 700});
  },
  say(st) {
    if (this.done(st)) return st.door ? 'Bảng lại khớp với bản đồ mới. Phần lớn các ô không cần đụng tới.' : 'Bấm thêm ô nào cũng không đổi gì nữa. Giờ bạn có thể mở cửa tắt để làm bản đồ thay đổi.';
    if (st.last < 0) return st.door ? 'Cửa vừa mở nhưng bảng vẫn là chuyện cũ. Những ô nào cần hỏi lại?' : 'Mỗi lần bấm là một phép $V(s)\\leftarrow\\max_a\\,[r+\\gamma V(s\')]$ với $\\gamma=0{,}9$.';
    return st.v[st.last] < .005 ? 'Hàng xóm của ô này cũng chưa biết gì, nên lần bấm vừa rồi không mang tin nào về.' : `Ô vừa bấm nhận $${K.NM(st.v[st.last], 1)}$ từ hàng xóm tốt nhất của nó. Ai đứng cạnh nó giờ có tin để hỏi?`;
  },
  goals: [
    {ask: 'Đưa tin về tới ô đầu, để nó hết dấu hỏi.', ok: st => st.v[10] > .01, say: 'Tin chỉ đi được một ô mỗi lần. Ô nào hỏi quá sớm thì hỏi xong vẫn chẳng biết gì.'},
    {ask: 'Xóa bảng, rồi làm đúng cả bảng trong đúng 10 lần bấm.', ok: st => !st.door && PLAY.backupcells.done(st) && st.n <= 10, say: 'Đi ngược từ đích ra thì mỗi ô chỉ cần một lần. Thứ tự tính toán đáng giá ngang với chính phép tính.'},
    {ask: 'Mở cửa tắt, rồi sửa lại bảng trong tối đa 3 lần bấm.', ok: st => st.door && PLAY.backupcells.done(st) && st.n <= 3, say: 'Chỉ vài ô quanh chỗ thay đổi là lệch. Ưu tiên chỗ có Bellman error lớn thì khỏi quét lại cả bảng.'}
  ],
  demo: [e => [3, 2, 1, 0, 5, 10].forEach(s => e.press(s)), e => { e.btn('zero'); [3, 9, 2, 14, 1, 0, 5, 10, 11, 12].forEach(s => e.press(s)); }, e => { e.btn('door'); [13, 12, 11].forEach(s => e.press(s)); }]
};
PLAY.pushtri = {
  t: 'Ba lực đẩy trong một tam giác',
  hook: 'Chấm trắng là policy trên ba hành động, mỗi góc là một hành động chắc chắn. Mỗi mũi tên cam là lực đẩy nếu bốc trúng hành động đó. Kéo mốc $b$ rồi xem mũi tên nào đổi, mũi tên nào không.',
  c: [[46, 222], [160, 46], [274, 222]], r: [6, 7, 9],
  make: () => ({b: 0, p: [.4, .35, .25], n: 0, last: -1}),
  tween: ['p'],
  xy(p) { return [0, 1].map(k => K.sum(p.map((x, i) => x * PLAY.pushtri.c[i][k]))); },
  parts(st) {
    const {r, c} = this, o = this.xy(st.p), w = r.map(x => x - st.b), one = c.map((q, i) => [0, 1].map(k => .06 * w[i] * (q[k] - o[k]))), bar = K.sum(st.p.map((x, i) => x * r[i])), g = st.p.map((x, i) => x * (r[i] - bar));
    const mean = [0, 1].map(k => K.sum(one.map((v, i) => st.p[i] * v[k]))), sq = K.sum(st.p.map((x, i) => x * w[i] * w[i] * K.sum(st.p.map((y, j) => ((i === j) - y) ** 2)))), s2 = K.sum(g.map(x => x * x));
    return {o, w, one, mean, noise: Math.sqrt(Math.max(0, sq - s2)) / Math.sqrt(Math.max(1e-9, s2))};
  },
  drag: {
    b: (st, x, y) => { st.b = Math.round(K.clamp((222 - y) / 176 * 10, 0, 10) * 10) / 10; },
    p: (st, x, y) => { const c = (222 - y) / 176, k = (x - 46 - 114 * c) / 228; let p = [1 - c - k, c, k].map(q => Math.max(.04, q)); const s = K.sum(p); st.p = p.map(q => q / s); st.n = 0; st.last = -1; }
  },
  btn: [['go', 'Bốc một mẫu rồi bước', st => { const f = K.rng(st.n * 7919 + 31); f(); const u = f(), a = u < st.p[0] ? 0 : u < st.p[0] + st.p[1] ? 1 : 2, w = PLAY.pushtri.r[a] - st.b; st.p = K.soft(st.p.map((x, i) => Math.log(Math.max(x, 1e-9)) + .25 * w * ((i === a) - x))); st.last = a; st.n++; }]],
  draw(st, h) {
    const d = this.parts(st), {c, r} = this, yb = v => 222 - v * 17.6, nm = ['A', 'B', 'C'];
    return K.P(c, 'l', {z: 1, w: 2, f: 'var(--surface-2)'}) + c.map((q, i) => K.T(q[0] + [-4, 0, 4][i], q[1] + (i === 1 ? -12 : 22), `${nm[i]} · ${r[i]} điểm`, {z: 13, w: 700, c: i === st.last ? 'o' : 't'})).join('')
      + d.one.map(v => { const l = Math.hypot(...v) || 1, u = v.map(q => q / l * 13); return l < 5.4 ? '' : K.L(d.o[0] + u[0], d.o[1] + u[1], d.o[0] + u[0] + v[0] * 1.15, d.o[1] + u[1] + v[1] * 1.15, 'o', {ar: 1, w: 3}); }).join('') + K.L(d.o[0], d.o[1], d.o[0] + d.mean[0] * 6, d.o[1] + d.mean[1] * 6, 'g', {ar: 1, w: 4})
      + K.L(340, 46, 340, 222, 'l', {w: 4}) + r.map((v, i) => K.L(332, yb(v), 348, yb(v), 'b', {w: 3}) + K.T(362, yb(v) + 5, nm[i], {z: 13, a: 'start', c: 'b'})).join('') + K.T(340, 30, 'mốc b', {z: 13, c: 'd'})
      + K.L(22, 266, 42, 266, 'g', {w: 4}) + K.T(48, 270, 'trung bình, vẽ to gấp 6', {a: 'start', z: 12, c: 'd'}) + K.T(382, 270, `nhiễu gấp ${K.N(d.noise, 1)} lần tín hiệu`, {a: 'end', z: 13, w: 700})
      + h('b', 340, yb(st.b), {c: 'p', label: 'Mốc b', val: K.N(st.b, 1)}) + h('p', d.o[0], d.o[1], {c: 't', r: 7, hit: 18, label: 'Policy', val: nm.map((n, i) => n + ' ' + K.pc(st.p[i])).join(', ')});
  },
  say(st) { const w = this.parts(st).w, s = st.last >= 0 ? `Sau ${st.n} bước, xác suất của C là $${K.NM(100 * st.p[2], 0)}\\%$. ` : ''; return s + (w[0] > 0 ? 'Bốc trúng gì cũng được đẩy tới, kể cả A kém nhất. Ba lực chỉ hơn thua nhau một chút.' : w[2] < 0 ? 'Mốc cao hơn mọi điểm số: bốc trúng gì cũng bị đẩy lùi, kể cả C.' : 'Mốc nằm giữa các điểm số: A bị đẩy lùi, C được đẩy tới.') + ' Mũi tên xanh không nhúc nhích khi bạn kéo mốc.'; },
  goals: [
    {ask: 'Kéo mốc $b$ để A bị đẩy lùi còn C vẫn được đẩy tới.', ok: st => st.b > 6 && st.b < 9, say: 'Cùng những điểm số ấy, giờ mỗi lực nói đúng ý hơn: hơn mốc thì tới, kém mốc thì lui.'},
    {ask: 'Đưa nhiễu xuống dưới $1{,}5$ lần tín hiệu.', ok: st => PLAY.pushtri.parts(st).noise < 1.5, say: 'Kéo $b$ lên xuống lần nữa mà xem: mũi tên xanh đứng yên. Mốc chỉ bớt nhiễu, không đổi hướng trung bình.'},
    {ask: 'Bấm bước tới khi C chiếm trên 90%.', ok: st => st.n > 0 && st.p[2] > .9, say: 'Thử lại với $b=0$ xem: policy thường dính vào hành động nào nó tình cờ bốc trúng trước, dù hành động ấy không phải tốt nhất.'}
  ],
  demo: [e => e.drag('b', 340, 222 - 7.5 * 17.6), e => { e.drag('p', 160, 140); e.drag('b', 340, 222 - 7.5 * 17.6); }, e => { for (let i = 0; i < 90 && e.st.p[2] <= .9; i++) e.btn('go'); }]
};
PLAY.clipbeads = {
  t: 'Bốn token trên vùng cắt của PPO',
  hook: 'Mỗi hạt là một token, đứng ở tỉ số $r$ giữa policy mới và cũ. Kéo hạt và nhìn mũi tên: còn mũi tên là còn gradient, vào vùng xám của hàng mình thì hết.',
  A: [2, 1, -1, -.5],
  make: () => ({r: [1, 1.1, .9, 1], jump: 0, n: 0}),
  tween: ['r'],
  flat(st, i) { return this.A[i] > 0 ? st.r[i] > 1.2 : st.r[i] < .8; },
  x: r => 60 + (r - .4) * 190,
  drag: Object.fromEntries([0, 1, 2, 3].map(i => ['k' + i, (st, x) => { st.r[i] = Math.round(K.clamp((x - 60) / 190 + .4, .4, 2) * 100) / 100; st.jump = 0; st.n = 0; }])),
  btn: [['one', 'Đặt cả bốn về 1', st => { st.r = [1, 1, 1, 1]; st.jump = 0; st.n = 0; }], ['go', 'Một bước optimizer', st => { const p = PLAY.clipbeads; st.r = st.r.map((r, i) => p.flat(st, i) ? r : K.clamp(r * Math.exp(.22 * r * p.A[i]), .4, 2)); st.n++; st.jump = Math.max(...st.r); }]],
  draw(st, h) {
    const X = this.x;
    return K.seq(4, i => { const y = 52 + i * 48, up = this.A[i] > 0, f = this.flat(st, i), g = st.r[i] * this.A[i], x = X(st.r[i]);
      return K.R(up ? X(1.2) : X(.4), y - 19, up ? X(2) - X(1.2) : X(.8) - X(.4), 38, 's3', {r: 6}) + K.L(X(.4), y, X(2), y, 'l', {w: 2}) + K.T(8, y + 5, 'A = ' + K.N(this.A[i], 1), {a: 'start', z: 12, w: 700, c: up ? 'g' : 'r'})
        + (f ? '' : K.L(x, y, K.clamp(x + (up ? 1 : -1) * (14 + Math.abs(g) * 22), 58, 392), y, up ? 'g' : 'r', {w: 4, ar: 1})); }).join('')
      + [.8, 1, 1.2].map(r => K.L(X(r), 28, X(r), 222, 'd', {w: 1.5, da: '4 4'}) + K.T(X(r), 20, K.N(r, 1), {z: 13, c: 'd'})).join('') + K.T(X(2) - 4, 20, 'tỉ số r', {a: 'end', z: 13, c: 'd'})
      + K.T(200, 256, `${K.seq(4).filter(i => !this.flat(st, i)).length} trong 4 token còn gradient${st.n ? ` · sau ${st.n} bước` : ''}`, {w: 700})
      + K.seq(4, i => h('k' + i, X(st.r[i]), 52 + i * 48, {c: this.flat(st, i) ? 'd' : this.A[i] > 0 ? 'g' : 'r', r: 9, hit: 22, label: `Token ${i + 1}, advantage ${K.N(this.A[i], 1)}`, val: 'tỉ số ' + K.N(st.r[i])})).join('');
  },
  say(st) { const odd = K.seq(4).filter(i => !this.flat(st, i) && (st.r[i] > 1.2 || st.r[i] < .8)); return st.jump > 1.5 ? `Có token vừa nhảy tới $r=${K.NM(st.jump)}$. Phép cắt chỉ thôi đẩy sau khi token đã ở ngoài, nó không chặn cú nhảy.` : odd.length ? `Có ${odd.length} token nằm ngoài khoảng $[0{,}8;\\,1{,}2]$ mà vẫn có gradient: chúng đang ở phía sai, và PPO vẫn kéo chúng về.` : 'Vùng xám của $A>0$ nằm bên phải, của $A<0$ nằm bên trái. Độ dài mũi tên là $|rA|$.'; },
  goals: [
    {ask: 'Làm cả bốn token hết gradient.', ok: st => K.seq(4).every(i => PLAY.clipbeads.flat(st, i)), say: 'Hai token tốt phải sang phải quá $1{,}2$, hai token xấu phải sang trái quá $0{,}8$. Mỗi dấu của $A$ chỉ có một phía phẳng.'},
    {ask: 'Đặt cả bốn ra ngoài khoảng $[0{,}8;\\,1{,}2]$ mà token nào cũng còn gradient.', ok: st => K.seq(4).every(i => !PLAY.clipbeads.flat(st, i) && (st.r[i] > 1.2 || st.r[i] < .8)), say: 'Đây là trường hợp hay bị nhầm. Ra ngoài khoảng ở phía sai thì PPO vẫn kéo về như thường.'},
    {ask: 'Đặt cả bốn về 1, rồi chỉ bấm bước để một token vượt quá $1{,}5$.', ok: st => st.n > 0 && st.jump > 1.5, say: 'Một bước đủ dài vẫn đưa tỉ số đi rất xa. Vì vậy người ta theo dõi KL chứ không phó mặc cho phép cắt.'}
  ],
  demo: [e => [1.3, 1.4, .6, .7].forEach((r, i) => e.drag('k' + i, PLAY.clipbeads.x(r), 0)), e => [.6, .7, 1.4, 1.3].forEach((r, i) => e.drag('k' + i, PLAY.clipbeads.x(r), 0)), e => { e.btn('one'); e.btn('go'); }]
};
PLAY.critstrip = {
  t: 'Tin critic, hay tin reward thật?',
  hook: 'Năm chấm cam là lời đoán của critic, kéo lên xuống được. Vạch xanh là giá trị thật. Bên dưới là mục tiêu học của bước đầu, tính từ 40 ván khác nhau. Kéo $\\lambda$ để chọn tin ai nhiều hơn.',
  R: [0, 0, 1, 0, 1], T: [2, 2, 2, 1, 1],
  noise: (() => { const r = K.rng(4711); return K.seq(40, () => K.seq(5, () => .35 * K.gauss(r))); })(),
  make: () => ({v: [2, 2, 2, 1, 1], lam: 0}),
  aim(st, e) { let g = 0; for (let t = 4; t >= 0; t--) g = this.R[t] + (e ? e[t] : 0) + (t < 4 ? (1 - st.lam) * st.v[t + 1] + st.lam * g : 0); return g; },
  stat(st) { const bias = this.aim(st) - 2, sd = .35 * Math.sqrt(K.sum(K.seq(5, k => st.lam ** (2 * k)))); return {bias, sd, rmse: Math.hypot(bias, sd)}; },
  drag: Object.assign({lam: (st, x) => { st.lam = Math.round(K.clamp((x - 88) / 216, 0, 1) * 50) / 50; }}, Object.fromEntries([0, 1, 2, 3, 4].map(i => ['v' + i, (st, x, y) => { st.v[i] = Math.round(K.clamp((132 - y) / 34, 0, 3) * 10) / 10; }]))),
  draw(st, h) {
    const X = i => 74 + i * 72, Y = v => 132 - v * 34, U = v => 200 + (v - 2) * 88, s = this.stat(st);
    return K.L(38, 132, 392, 132, 'd', {w: 1.5}) + K.T(32, 136, '0', {a: 'end', z: 12, c: 'd'}) + K.T(32, Y(2) + 4, '2', {a: 'end', z: 12, c: 'd'}) + this.T.map((v, i) => K.L(X(i) - 26, Y(v), X(i) + 26, Y(v), 'b', {w: 4}) + K.T(X(i), 150, 'bước ' + (i + 1), {z: 12, c: 'd'})).join('')
      + this.noise.map((e, i) => { const x = U(this.aim(st, e)); return x > 8 && x < 392 ? K.C(x, 186 + (i % 5) * 7, 3.4, 'o', {o: .75}) : ''; }).join('') + K.L(200, 176, 200, 222, 'b', {w: 3}) + K.L(U(2 + s.bias), 176, U(2 + s.bias), 222, 'o', {w: 3, da: '4 3'})
      + K.T(8, 172, 'mục tiêu của bước 1', {a: 'start', z: 12, c: 'd'}) + K.T(392, 172, `lệch ${K.N(s.bias)} · tản ${K.N(s.sd)}`, {a: 'end', z: 13, w: 700})
      + K.L(88, 246, 304, 246, 'l', {w: 4}) + K.T(66, 250, 'tin critic', {a: 'end', z: 12, c: 'd'}) + K.T(326, 250, 'tin reward', {a: 'start', z: 12, c: 'd'}) + K.T(196, 275, 'λ = ' + K.N(st.lam), {z: 13, w: 700})
      + K.seq(5, i => h('v' + i, X(i), Y(st.v[i]), {c: 'o', r: 8, hit: 22, label: 'Critic ở bước ' + (i + 1), val: K.N(st.v[i], 1), now: st.v[i] * 10})).join('') + h('lam', 88 + st.lam * 216, 246, {c: 'p', r: 8, hit: 20, label: 'Lambda', val: K.N(st.lam)});
  },
  say(st) { const s = this.stat(st); return st.lam === 0 ? `Với $\\lambda=0$, mục tiêu chỉ là reward đầu cộng chấm cam ở bước 2. ${Math.abs(s.bias) > .05 ? 'Chấm ấy sai bao nhiêu thì mục tiêu lệch bấy nhiêu.' : 'Chấm ấy đang đúng nên mục tiêu không lệch.'}` : st.lam === 1 ? 'Với $\\lambda=1$, mục tiêu là tổng reward thật của cả ván. Critic sai cỡ nào cũng không ảnh hưởng, nhưng đám chấm tản rất rộng.' : `Sai số tổng là $\\sqrt{\\text{lệch}^2+\\text{tản}^2}=${K.NM(s.rmse)}$.`; },
  goals: [
    {ask: 'Để $\\lambda=0$ và kéo một chấm cam làm mục tiêu lệch ít nhất $0{,}8$.', ok: st => st.lam === 0 && Math.abs(PLAY.critstrip.stat(st).bias) >= .79, say: 'Chỉ chấm ở bước 2 làm được điều đó. TD một bước tin trọn vào lời đoán ngay sau mình.'},
    {ask: 'Giữ critic sai như vậy, kéo $\\lambda$ để độ lệch xuống dưới $0{,}1$.', ok: st => Math.abs(st.v[1] - 2) >= .79 && Math.abs(PLAY.critstrip.stat(st).bias) < .1, say: 'Hết lệch, nhưng đám chấm tản ra gấp đôi. Reward thật của năm bước mang theo nhiễu của cả năm bước.'},
    {ask: 'Critic vẫn sai. Tìm $\\lambda$ để sai số tổng dưới $0{,}62$.', ok: st => Math.abs(st.v[1] - 2) >= .79 && PLAY.critstrip.stat(st).rmse < .62, say: 'Hai đầu đều tệ hơn chỗ ở giữa. Critic càng đúng thì $\\lambda$ tốt nhất càng nhỏ.'}
  ],
  demo: [e => e.drag('v1', 0, 132 - 2.8 * 34), e => e.drag('lam', 304, 0), e => e.drag('lam', 88 + .5 * 216, 0)]
};

}

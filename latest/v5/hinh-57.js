{ const K = ANIM_V5.kit;
PLAY.mg1arrows = {
  t: 'Pha hai kỹ năng, mỗi thứ một liều',
  hook: 'Hai mũi tên là hai task vector, đi ra từ mô hình gốc. Kéo đầu mũi tên để đổi liều. Chấm xanh lá là mô hình sau khi cộng. Hai vạch là chỗ mỗi việc được làm đúng.',
  A: [2, 0], B: [.3, 2.1], D: [2, 2],
  make: () => ({a: 1, b: 1, far: false}),
  tween: ['a', 'b'],
  two(st) { return st.far ? this.D : this.B; },
  w(st) { const t = this.two(st); return [1 + st.a * this.A[0] + st.b * t[0], 1 + st.a * this.A[1] + st.b * t[1]]; },
  left(st) { const [x, y] = this.w(st); return [Math.abs(x - 3) / 2, st.far ? Math.abs(x + y - 6) / 4 : Math.abs(x + 7 * y - 23) / 15]; },
  X: x => 96 + x * 27, Y: y => 178 - y * 27,
  dose(t, x, y) { const u = (x - 96) / 27 - 1, v = (178 - y) / 27 - 1; return K.clamp(Math.round((u * t[0] + v * t[1]) / (t[0] ** 2 + t[1] ** 2) * 20) / 20, -1, 1.5); },
  drag: {
    a: (st, x, y) => { st.a = PLAY.mg1arrows.dose(PLAY.mg1arrows.A, x, y); },
    b: (st, x, y) => { st.b = PLAY.mg1arrows.dose(PLAY.mg1arrows.two(st), x, y); }
  },
  btn: [['far', st => st.far ? 'Đổi sang hai việc khác hẳn nhau' : 'Đổi sang hai việc gần giống nhau', st => { st.far = !st.far; st.a = 1; st.b = 1; }]],
  draw(st, h) {
    const {X, Y} = this, t = this.two(st), w = this.w(st), pa = [1 + st.a * 2, 1], pb = [1 + st.b * t[0], 1 + st.b * t[1]], e = this.left(st);
    const line = st.far ? [[1.5, 4.5], [6.5, -.5]] : [[-3, 26 / 7], [7, 16 / 7]];
    return K.L(X(3), Y(4.7), X(3), Y(-1.3), 'b', {w: 2, o: .55}) + K.T(X(3), Y(4.7) - 6, 'việc 1 đúng', {z: 12, c: 'b'})
      + K.L(X(line[0][0]), Y(line[0][1]), X(line[1][0]), Y(line[1][1]), 'o', {w: 2, o: .55}) + (st.far ? K.T(X(5.2), Y(-.5) + 18, 'việc 2 đúng', {z: 12, c: 'o'}) : K.T(8, Y(26 / 7) - 8, 'việc 2 đúng', {z: 12, c: 'o', a: 'start'}))
      + K.L(X(pa[0]), Y(pa[1]), X(w[0]), Y(w[1]), 'd', {w: 1.5, da: '4 4'}) + K.L(X(pb[0]), Y(pb[1]), X(w[0]), Y(w[1]), 'd', {w: 1.5, da: '4 4'})
      + K.L(X(1), Y(1), X(pa[0]), Y(pa[1]), 'b', {w: 3}) + K.L(X(1), Y(1), X(pb[0]), Y(pb[1]), 'o', {w: 3}) + K.C(X(1), Y(1), 5, 't') + K.T(X(1) - 9, Y(1) + 18, 'gốc', {z: 12, c: 'd', a: 'end'})
      + K.C(X(w[0]), Y(w[1]), 8, 'g', {s: 's2'}) + h('b', X(pb[0]), Y(pb[1]), {c: 'o', r: 9, label: 'Liều của việc 2', val: K.N(st.b)}) + h('a', X(pa[0]), Y(pa[1]), {c: 'b', r: 9, label: 'Liều của việc 1', val: K.N(st.a)})
      + K.T(342, 34, 'sai số còn lại', {z: 13, c: 'd'}) + e.map((z, i) => { const H = Math.min(z, 2.2) * 62, x = 308 + i * 40; return K.R(x, 190 - H, 28, H, i ? 'o' : 'b', {r: 3}) + K.T(x + 14, 184 - H, K.N(z * 100, 0) + '%', {z: 12, w: 700}); }).join('') + K.L(300, 190, 384, 190, 'd', {w: 1.5}) + K.L(300, 128, 384, 128, 't', {w: 1, da: '3 3'}) + K.T(342, 207, 'vạch đứt: gốc', {z: 12, c: 'd'})
      + K.T(110, 262, 'liều việc 1: ' + K.N(st.a), {c: 'b', w: 700}) + K.T(280, 262, 'liều việc 2: ' + K.N(st.b), {c: 'o', w: 700});
  },
  say(st) {
    const e = this.left(st), t = this.two(st), c = t[0] / Math.hypot(...t);
    return `Cosine giữa hai task vector là $${K.NM(c)}$. So với mô hình gốc, việc 1 còn $${K.NM(e[0] * 100, 0)}\\%$ sai số, việc 2 còn $${K.NM(e[1] * 100, 0)}\\%$.`;
  },
  goals: [
    {ask: 'Với hai việc khác hẳn nhau, chỉnh hai liều để cả hai sai số còn không quá 5%.', ok: st => !st.far && Math.max(...PLAY.mg1arrows.left(st)) <= .05, say: 'Hai hướng gần vuông góc nên liều hơi dưới 1 là đủ. Phần dư ra ở liều 1 là chút việc này rơi sang việc kia.'},
    {ask: 'Đổi sang hai việc gần giống. Liều 1 và 1 đưa sai số việc 1 về lại 100%. Tìm liều để cả hai còn không quá 5%.', ok: st => st.far && Math.max(...PLAY.mg1arrows.left(st)) <= .05, say: 'Liều của việc 1 phải về 0. Vector của việc 2 đã mang sẵn phần việc 1 cần, cộng thêm lần nữa là đếm hai lần.'},
    {ask: 'Quay lại hai việc khác hẳn. Làm mô hình quên việc 1: sai số việc 1 từ 190% trở lên, còn việc 2 không quá 115%.', ok: st => { const e = PLAY.mg1arrows.left(st); return !st.far && e[0] >= 1.9 && e[1] <= 1.15; }, say: 'Liều âm đẩy mô hình đi ngược hướng đã học. Việc 2 chỉ nhích khoảng 13% vì hướng của nó gần vuông góc.'}
  ],
  demo: [e => { const p = PLAY.mg1arrows; e.drag('a', p.X(1 + .85 * 2), p.Y(1)); e.drag('b', p.X(1 + .9 * .3), p.Y(1 + .9 * 2.1)); }, e => { const p = PLAY.mg1arrows; e.btn('far'); e.drag('a', p.X(1), p.Y(1)); e.drag('b', p.X(3), p.Y(3)); }, e => { const p = PLAY.mg1arrows; e.btn('far'); e.drag('b', p.X(1), p.Y(1)); e.drag('a', p.X(-1), p.Y(1)); }]
};

PLAY.mg2ballot = {
  t: 'Bạn là người bầu dấu',
  hook: 'Ba task vector đã cắt, mỗi việc còn ba ô. Bấm vào ô ở hàng dưới để chọn dấu: dương, âm hoặc bỏ trống. Ô được bầu lấy trung bình các số cùng dấu. Bên phải là phần mỗi việc giữ được.',
  V: [[.9, -.6, .5, 0, 0, 0], [.7, .8, 0, -.6, 0, 0], [0, .9, 0, 0, -.7, .4]],
  make: () => ({s: [0, 0, 0, 0, 0, 0]}),
  can(i) { return [0, 1, -1].filter(g => !g || this.V.some(t => t[i] * g > 0)); },
  val(st) { return st.s.map((g, i) => { const z = this.V.map(t => t[i]).filter(x => x * g > 0); return z.length ? K.sum(z) / z.length : 0; }); },
  keep(st) { const m = this.val(st); return this.V.map(t => Math.max(0, 1 - K.sum(t.map((x, i) => x ? (m[i] - x) ** 2 : 0)) / K.sum(t.map(x => x * x)))); },
  press(st, id) { const i = +id, c = PLAY.mg2ballot.can(i); st.s = st.s.map((g, j) => j === i ? c[(c.indexOf(g) + 1) % c.length] : g); },
  btn: [['ties', 'Bầu theo tổng, như TIES', st => { st.s = K.seq(6, i => K.sum(PLAY.mg2ballot.V.map(t => t[i])) > 0 ? 1 : -1); }], ['clear', 'Bỏ trống tất cả', st => { st.s = [0, 0, 0, 0, 0, 0]; }]],
  draw(st, h, zone) {
    const X = i => 66 + i * 44, Y = [52, 104, 156], U = 24, col = ['b', 'o', 'p'], m = this.val(st), q = this.keep(st);
    const bar = (x, y, z, c, o = 1) => K.R(x, z > 0 ? y - z * U : y, 26, Math.max(1, Math.abs(z) * U), c, {r: 2, o});
    return K.seq(6, i => K.T(X(i) + 13, 16, 'ô ' + (i + 1), {z: 12, c: 'd'})).join('') + K.T(364, 16, 'giữ được', {z: 12, c: 'd'})
      + this.V.map((t, k) => K.T(8, Y[k] + 5, 'việc ' + (k + 1), {a: 'start', z: 13, c: col[k]}) + K.L(58, Y[k], 326, Y[k], 'l', {w: 1}) + t.map((x, i) => x ? bar(X(i), Y[k], x, col[k], st.s[i] && x * st.s[i] < 0 ? .25 : 1) : '').join('') + K.R(338, Y[k] - 9, 52, 18, 's3') + K.R(338, Y[k] - 9, 52 * q[k], 18, col[k], {o: .5}) + K.T(364, Y[k] + 5, K.N(q[k] * 100, 0) + '%', {z: 13, w: 700})).join('')
      + K.T(8, 227, 'bản gộp', {a: 'start', z: 12, c: 'g'})
      + st.s.map((g, i) => K.R(X(i) - 7, 194, 40, 58, 's2', {s: g ? 'g' : 'l', r: 6}) + (g ? bar(X(i), 222, m[i], 'g') : K.T(X(i) + 13, 228, '?', {c: 'd', z: 16})) + K.T(X(i) + 13, 270, g ? K.N(m[i]) : 'trống', {z: 12, c: g ? 't' : 'd', w: g ? 700 : 400})).join('')
      + st.s.map((g, i) => zone('' + i, X(i) - 7, 194, 40, 58, `Ô ${i + 1}: ${g > 0 ? 'dấu dương' : g < 0 ? 'dấu âm' : 'bỏ trống'}`, {on: g !== 0})).join('');
  },
  say(st) {
    const q = this.keep(st), lo = q.indexOf(Math.min(...q));
    if (!st.s.some(Boolean)) return 'Chưa bầu ô nào, nên bản gộp vẫn là mô hình gốc và chưa việc nào được giữ.';
    return `Trung bình ba việc là $${K.NM(K.sum(q) / 3 * 100, 0)}\\%$, việc ${lo + 1} thấp nhất với $${K.NM(q[lo] * 100, 0)}\\%$. ${st.s[1] > 0 ? 'Ô 2 đang theo hai việc 2 và 3.' : st.s[1] < 0 ? 'Ô 2 đang theo việc 1.' : 'Ô 2 đang bỏ trống, chẳng theo ai.'}`;
  },
  goals: [
    {ask: 'Cho ít nhất hai việc giữ được trên 90%.', ok: st => PLAY.mg2ballot.keep(st).filter(q => q > .9).length >= 2, say: 'Bầu theo tổng cứu được việc 2 và 3. Việc 1 mất trắng, dù trung bình ba việc trông khá đẹp.'},
    {ask: 'Không để ai bị bỏ rơi: cả ba việc giữ từ 40% trở lên.', ok: st => Math.min(...PLAY.mg2ballot.keep(st)) >= .4, say: 'Phải để trống ô 2, nơi hai bên trái dấu. Không ai được trọn, nhưng việc yếu nhất không còn bằng 0.'},
    {ask: 'Khách hàng chỉ cần việc 1. Cho nó giữ từ 95% trở lên và xem hai việc kia.', ok: st => PLAY.mg2ballot.keep(st)[0] >= .95, say: 'Một ô đổi dấu mà việc 2 và 3 cùng về 0. Đây là đánh đổi ở MI1: bạn đang chọn việc nào được ưu tiên.'}
  ],
  demo: [e => e.btn('ties'), e => { e.press('1'); e.press('1'); }, e => { e.press('1'); e.press('1'); }]
};

PLAY.mg3route = {
  t: 'Gộp tới đâu, học tiếp bao nhiêu?',
  hook: 'Kéo chấm tím dọc đường đứt để chọn gộp mạnh hay nhẹ. Rồi cho student học từng thầy: mỗi chặng đưa nó tới điểm gần nhất làm đúng việc của thầy ấy.',
  make: () => ({lam: 1, path: [[1.5, -.5]], who: ''}),
  X: a => 56 + a * 38, Y: b => 56 - b * 38,
  err: w => [Math.abs(w[0] - 3), Math.abs(w[0] + w[1] + 1)],
  now(st) { return this.err(st.path.at(-1)); },
  drag: { m: (st, x, y) => { const u = (x - 56) / 38 - 1, v = (56 - y) / 38 - 1, l = Math.round(K.clamp((u * .5 - v * 1.5) / 2.5, 0, 4) * 10) / 10; st.lam = l; st.path = [[1 + .5 * l, 1 - 1.5 * l]]; st.who = ''; } },
  go(st, k) { const [x, y] = st.path.at(-1), r = (x + y + 1) / 2; st.path = [...st.path, k === 'A' ? [3, y] : [x - r, y - r]]; st.who += k; },
  btn: [['A', 'Học thầy A một chặng', st => PLAY.mg3route.go(st, 'A'), st => st.who.length < 12], ['B', 'Học thầy B một chặng', st => PLAY.mg3route.go(st, 'B'), st => st.who.length < 12]],
  draw(st, h) {
    const {X, Y} = this, w = st.path.at(-1), e = this.err(w), s = st.path[0], pts = st.path.map(p => [X(p[0]), Y(p[1])]);
    return K.L(X(3), 10, X(3), 270, 'b', {w: 2.5}) + K.L(X(-1.1), Y(.1), X(4.4), Y(-5.4), 'o', {w: 2.5}) + K.T(X(3) + 7, 22, 'việc A đúng', {a: 'start', z: 12, c: 'b'}) + K.T(8, 120, 'việc B', {a: 'start', z: 12, c: 'o'}) + K.T(8, 134, 'đúng', {a: 'start', z: 12, c: 'o'})
      + K.L(X(1), Y(1), X(3), Y(-5), 'p', {w: 2, da: '4 5', o: .6}) + K.C(X(1), Y(1), 5, 'd') + K.T(X(1) - 13, Y(1) + 4, 'gốc', {z: 12, c: 'd', a: 'end'})
      + (pts.length > 1 ? K.P(pts, 'g', {w: 2.5}) + K.C(...pts.at(-1), 7, 'g', {s: 's2'}) : '') + h('m', X(s[0]), Y(s[1]), {c: 'p', r: 9, label: 'Hệ số gộp', val: K.N(st.lam, 1)})
      + K.T(320, 48, 'sai số', {z: 13, c: 'd'}) + K.L(268, 190, 372, 190, 'd', {w: 1.5}) + K.L(268, 178, 372, 178, 't', {w: 1, da: '3 3'})
      + e.map((z, i) => { const H = Math.min(z, 5) * 24; return K.R(280 + i * 46, 190 - H, 32, H, i ? 'o' : 'b', {r: 3}) + K.T(296 + i * 46, 184 - Math.max(H, 12), K.N(z), {z: 13, w: 700}) + K.T(296 + i * 46, 207, i ? 'B' : 'A', {z: 13, c: 'd'}); }).join('')
      + K.T(320, 236, 'hệ số gộp ' + K.N(st.lam, 1), {c: 'p', w: 700, z: 13}) + K.T(320, 256, 'đã học ' + st.who.length + ' chặng', {c: 'g', w: 700, z: 13});
  },
  say(st) {
    const e = this.now(st), n = st.who.length;
    return `${n ? `Sau $${n}$ chặng` : `Mới gộp với hệ số $${K.NM(st.lam, 1)}$, chưa học`}: việc A sai $${K.NM(e[0])}$, việc B sai $${K.NM(e[1])}$.${n >= 12 ? ' Hết lượt, hãy kéo chấm tím để làm lại.' : ''}`;
  },
  goals: [
    {ask: 'Kéo hệ số gộp về $0$, tức bắt đầu từ mô hình gốc. Học xen kẽ hai thầy tới khi cả hai sai số dưới $0{,}5$.', ok: st => st.lam === 0 && st.who.length > 0 && Math.max(...PLAY.mg3route.now(st)) < .5, say: 'Mỗi lần học thầy này, việc của thầy kia lại lệch ra, nhưng ít dần. Từ gốc phải mất ít nhất bảy chặng.'},
    {ask: 'Không học chặng nào, chỉ kéo hệ số gộp, đưa cả hai sai số xuống dưới $0{,}5$.', ok: st => !st.who && Math.max(...PLAY.mg3route.now(st)) < .5, say: 'Hệ số tốt nằm quá $3$, xa mức $1$ mà ai cũng thử đầu tiên. Bạn tìm được nhờ hai cột sai số, tức là nhờ có dữ liệu để đo.'},
    {ask: 'Kéo hệ số về đúng $1$, học đúng một chặng, và làm cho việc còn lại tệ hơn lúc chưa học.', ok: st => { const p = PLAY.mg3route, a = p.err(st.path[0]), b = p.now(st); return st.lam === 1 && st.who.length === 1 && b[st.who === 'A' ? 1 : 0] > a[st.who === 'A' ? 1 : 0]; }, say: 'Học thầy nào cũng thế. Đây là chuyện quên ở bài 6, thu nhỏ còn hai con số. Vì vậy MOPD trộn các thầy trong cùng một lượt học.'}
  ],
  demo: [e => { const p = PLAY.mg3route; e.drag('m', p.X(1), p.Y(1)); 'BABABAB'.split('').forEach(k => e.btn(k)); }, e => { const p = PLAY.mg3route; e.drag('m', p.X(2.6), p.Y(-3.8)); }, e => { const p = PLAY.mg3route; e.drag('m', p.X(1.5), p.Y(-.5)); e.btn('A'); }]
};

}

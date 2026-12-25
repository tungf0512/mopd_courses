{ const K = ANIM_V5.kit;
PLAY.mg1arrows = {
  t: 'Pha hai kỹ năng, mỗi thứ một liều',
  hook: 'Hai mũi tên trên sàn là hai task vector, đi ra từ mô hình gốc. Kéo đầu mũi tên để đổi liều. Bóng xanh lá là mô hình sau khi cộng, đứng cao bằng tổng sai số còn lại. Hai vạch là chỗ mỗi việc được làm đúng.',
  A: [2, 0], B: [.3, 2.1], D: [2, 2],
  make: () => ({a: 1, b: 1, far: false}),
  tween: ['a', 'b'],
  two(st) { return st.far ? this.D : this.B; },
  w(st) { const t = this.two(st); return [1 + st.a * this.A[0] + st.b * t[0], 1 + st.a * this.A[1] + st.b * t[1]]; },
  left(st) { return this.err(st, ...this.w(st)); },
  H: .42,
  at: (x, y, z = 0) => [(x - 2.4) * .5, (y - 1.6) * .5, z],
  dose(t, p) { const u = p[0] / .5 + 1.4, v = p[1] / .5 + .6; return K.clamp(Math.round((u * t[0] + v * t[1]) / (t[0] ** 2 + t[1] ** 2) * 20) / 20, -1, 1.5); },
  view: {at: [.1, .05, .45], span: 4.8, yaw: -24, pitch: 42, floor: -.02},
  drag: {
    a: (st, p) => { st.a = PLAY.mg1arrows.dose(PLAY.mg1arrows.A, p); },
    b: (st, p) => { st.b = PLAY.mg1arrows.dose(PLAY.mg1arrows.two(st), p); }
  },
  btn: [['far', st => st.far ? 'Đổi sang hai việc khác hẳn nhau' : 'Đổi sang hai việc gần giống nhau', st => { st.far = !st.far; st.a = 1; st.b = 1; }]],
  err(st, x, y) { return [Math.abs(x - 3) / 2, st.far ? Math.abs(x + y - 6) / 4 : Math.abs(x + 7 * y - 23) / 15]; },
  world(st, w) {
    const {at, H} = this, t = this.two(st), m = this.w(st), e = this.left(st), tall = (x, y) => K.sum(this.err(st, x, y)) * H, up = z => at(z[0], z[1], tall(z[0], z[1]) + .01), pa = [1 + st.a * 2, 1], pb = [1 + st.b * t[0], 1 + st.b * t[1]];
    const L1 = [[3, -1], [3, 4.5]], L2 = st.far ? [[1.5, 4.5], [6.5, -.5]] : [[-1, 24 / 7], [6.5, 16.5 / 7]], X = [3, st.far ? 3 : 20 / 7];
    w.grid({x: [-2, 2], y: [-1.5, 1.5], step: .5, z: -.01});
    w.skin((u, v) => up([K.mix(-1, 6.5, u), K.mix(-1, 4.5, v)]), {n: [45, 33], c: 's3', c2: 'p', lo: 0, hi: 1.7, o: .4, wire: 0});
    for (const [l, c, i] of [[L1, 'b', 1], [L2, 'o', 2]]) { w.rod(at(...l[0], .01), at(...l[1], .01), .024, c, {tip: `Trên vạch này việc ${i} được làm đúng`}); w.line([up(l[0]), up(X), up(l[1])], c, {r: .012}); }
    w.text(at(3, 4.5), 'việc 1 đúng', {c: 'b', w: 700, z: 12, dy: -19, dx: -6}); w.text(at(...L2[1]), 'việc 2 đúng', {c: 'o', w: 700, z: 12, dy: 16});
    w.dash(at(...pa, .03), at(...m, .03), 'd', {r: .012}); w.dash(at(...pb, .03), at(...m, .03), 'd', {r: .012});
    w.arrow(at(1, 1, .04), at(...pa, .04), 'b', {r: .032, tip: `Task vector của việc 1, liều $${K.NM(st.a)}$`}); w.arrow(at(1, 1, .04), at(...pb, .04), 'o', {r: .032, tip: `Task vector của việc 2, liều $${K.NM(st.b)}$`});
    w.ball(at(1, 1, .04), .07, 't', {tip: 'Mô hình gốc: mỗi việc còn $100\\%$ sai số'}); w.text(at(1, 1), 'gốc', {c: 'd', dy: 16, dx: -12});
    const a = e[0] * H, b = e[1] * H; if (a > .004) w.rod(at(...m), at(...m, a), .06, 'b', {tip: `Việc 1 còn $${K.NM(e[0] * 100, 0)}\\%$ sai số`}); if (b > .004) w.rod(at(...m, a), at(...m, a + b), .06, 'o', {tip: `Việc 2 còn $${K.NM(e[1] * 100, 0)}\\%$ sai số`});
    w.ball(at(...m, a + b + .1), .12, 'g', {tip: 'Mô hình sau khi cộng'});
    w.grip('b', at(...pb, .05), {r: .1, c: 'o', label: 'Liều của việc 2', val: K.N(st.b)}); w.grip('a', at(...pa, .05), {r: .1, c: 'b', label: 'Liều của việc 1', val: K.N(st.a)});
    w.hud(14, 274, `việc 1: liều ${K.N(st.a)}, còn sai ${K.N(e[0] * 100, 0)}%`, {a: 'start', c: 'b', w: 700}); w.hud(14, 291, `việc 2: liều ${K.N(st.b)}, còn sai ${K.N(e[1] * 100, 0)}%`, {a: 'start', c: 'o', w: 700});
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
  demo: [e => { const p = PLAY.mg1arrows; e.drag('a', p.at(1 + .85 * 2, 1)); e.drag('b', p.at(1 + .9 * .3, 1 + .9 * 2.1)); }, e => { const p = PLAY.mg1arrows; e.btn('far'); e.drag('a', p.at(1, 1)); e.drag('b', p.at(3, 3)); }, e => { const p = PLAY.mg1arrows; e.btn('far'); e.drag('b', p.at(1, 1)); e.drag('a', p.at(-1, 1)); }]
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

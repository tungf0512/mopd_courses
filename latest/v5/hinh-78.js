{ const K = ANIM_V5.kit;
/* Flow matching, guidance, chưng cất, RL cho diffusion, robot: thời gian hoặc guidance chạy ra xa; mật độ, vận tốc hay KL là chiều cao. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const cdf = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .39894228 * Math.exp(-z * z / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - d : d; };
const pull = (x, t) => (Math.tanh(t * x / (1 - t) ** 2) - x) / (1 - t); // vận tốc trung bình tại (x, t) khi đích là -1 và +1

/* Ngã tư: nhấc mỗi đường lên đúng vận tốc của nó thì chúng thôi cắt nhau. */
let streams = null;
SPACE.avgvel = {
  view: {at: [0, 1.85, .05], span: 4.5, yaw: -58, pitch: 24},
  make(v) {
    const x = +v.x, p = K.sig(4 * x), vu = 2 * (1 - x), vd = 2 * (-1 - x), va = 2 * (2 * p - 1 - x), r = K.rng(5), pr = seq(16, () => [clamp(K.gauss(r), -2.3, 2.3), r() < .5 ? 1 : -1]), P = (t, a, z = 0) => [a, t * 3.7, z * .34];
    streams = streams || [-1.9, -1.1, -.5, -.12, .12, .5, 1.1, 1.9].map(x0 => { let z = x0; const q = [[0, z]]; for (let i = 0; i < 60; i++) { z += pull(z, i / 60) / 60; q.push([(i + 1) / 60, z]); } return q.filter((_, i) => i % 3 === 0); });
    return {draw(w, s, {k}) {
      const up = s(1), f = 1 - .85 * s(3), c = y => y > 0 ? 'b' : 'r';
      w.grid({x: [-2.5, 2.5], y: [0, 3.7], step: .5}); w.line([P(0, -2.5), P(0, 2.5)], 'd', {r: .014}); w.line([P(1, -2.5), P(1, 2.5)], 'd', {r: .014});
      pr.forEach(([a, y]) => w.rod(P(0, a, (y - a) * up), P(1, y, (y - a) * up), .013, c(y), {o: mix(.75, .4, up) * f, tip: `Đường từ $${NM(a)}$ tới $${NM(y, 0)}$, vận tốc $${NM(y - a)}$`}));
      [1, -1].forEach(y => { if (up) w.rod(P(1, y, -3.2 * up), P(1, y, 3.2 * up), .02, 'g', {o: .45 * f}); w.ball(P(1, y), .11, 'g', {tip: `Dữ liệu nằm ở $${y > 0 ? '+1' : '-1'}$`}); w.text(P(1, y), y > 0 ? '+1' : '−1', {c: 'g', w: 700, dx: 17, dy: -8}); });
      w.text(P(0, 0), 'nhiễu', {c: 'd', dy: 22}); w.text(P(1, 0), 'dữ liệu', {c: 'd', dy: -13});
      if (up) {
        const big = (y, z, q) => w.rod(P(0, y - z, z * up), P(1, y, z * up), .02 + .035 * q, c(y), {o: up * f, tip: `Đường về $${y > 0 ? '+1' : '-1'}$, chiếm ${pc(q)} số đường đi qua đây`});
        big(1, vu, p); big(-1, vd, 1 - p); w.rod(P(.5, x, Math.min(vd, 0) * up), P(.5, x, Math.max(vu, 0) * up), .016, 't', {o: f});
        const m = s(2), g = z => P(.5, x, mix(z, va, m) * up);
        [[vu, 'b', p], [vd, 'r', 1 - p]].forEach(([z, b, q]) => { w.ball(P(.5, x, z * up), .06 + .07 * q, b, {o: f, tip: `${pc(q)} số đường, vận tốc $${NM(z)}$`}); if (k < 3) w.text(P(.5, x, z * up), N(z), {c: b, w: 700, z: 15, a: 'end', dx: -13, dy: -4, o: up}); if (m && m < 1) w.ball(g(z), .05 + .06 * q, 'o'); });
        if (m >= 1) w.ball(g(va), .14, 'o', {o: f, tip: `Trung bình có trọng số: $${NM(va)}$`}); if (m && k < 3) w.text(P(.5, x, va), 'mạng: ' + N(va), {c: 'o', w: 700, z: 15, a: 'start', dx: 14, dy: 3, o: m});
      }
      if (s(3)) streams.forEach(q => { const n = (q.length - 1) * s(3), a = q.filter((_, i) => i <= n).map(z => P(z[0], z[1], .06)); if (a.length > 1) w.line(a, 'b', {r: .026}); w.ball(a.at(-1), .07, 'o'); });
      w.grip('x', P(.5, x), {r: .1, c: 't', move: 'x', label: 'Điểm xét ở giữa đường', val: 'x = ' + N(x)});
    }};
  },
  say({k, v}) { return !k ? 'Mặt lưới gồm vị trí và thời gian. Trên đó, các đường cắt nhau chằng chịt.' : k === 1 ? 'Ta nhấc mỗi đường lên cao đúng bằng vận tốc của nó: trên lưới là đi về phía số lớn, dưới lưới là đi về phía số nhỏ.' : k === 2 ? `Mạng chỉ biết vị trí và thời gian, nên trên cây cột tại $x=${NM(+v.x)}$ nó phải chọn một độ cao duy nhất.` : 'Mỗi điểm trên mặt lưới giờ chỉ còn một hướng đi, nên các đường cong không cắt nhau.'; },
  grab: {x(p, {set}) { set('x', p[0]); }}
};

/* Sáu hạt đi trên địa hình mật độ: một bước dài thì rơi vào thung lũng. */
SPACE.fewstep = {
  view: {at: [.1, 1.75, .35], span: 4.9, yaw: -20, pitch: 38, floor: -.03},
  own: () => ({a: -.35}),
  make(v, u) {
    const n = +v.n, st = [-1.7, -.9, u.a, .2, .8, 1.5], ps = st.map(x => { const p = [x]; for (let i = 0; i < n; i++) { x += pull(x, i / n) / n; p.push(x); } return p; }), er = sum(ps.map(p => Math.abs(Math.abs(p.at(-1)) - 1))) / 6;
    const D = 3.5, H = (x, t) => { const g = Math.hypot(1 - t, .17), e = c => Math.exp(-((x - c) ** 2) / 2 / g / g); return .19 * (e(t) + e(-t)) / g; }, P = (x, t, up = .05) => [x, t * D, H(x, t) + up], col = ['b', 'p', 'o', 'g', 'r', 't'];
    return {
      caps: ['Ta có sáu điểm nhiễu và hai đích ở $-1$ và $+1$.', ...seq(n, i => `Bước ${i + 1} trên ${n}: đi thẳng theo vận tốc tại điểm hiện tại.`), `Tính trung bình, các điểm còn cách đích gần nhất $${NM(er)}$.`],
      draw(w, s) {
        w.surf((x, y) => H(x, y / D), {x: [-2.4, 2.4], y: [0, D], n: [48, 32], c: 's3', c2: 'g', lo: .12, hi: 1.1, o: .93, wire: 4});
        seq(n - 1, i => w.line(seq(25, j => P(-2.4 + j * .2, (i + 1) / n, .012)), 'd', {r: .012}));
        [1, -1].forEach(y => w.text(P(y, 1, .1), y > 0 ? 'đích +1' : 'đích −1', {c: 'g', w: 700, dy: -8}));
        w.text([0, 0, 0], 'nhiễu', {c: 'd', dy: 24});
        const far = s(n + 1), m = n > 4 ? 5 : n > 1 ? 10 : 20;
        ps.forEach((p, j) => {
          const q = trail(p.map((x, i) => [x, i / n]), s), e = q.at(-1);
          w.line(q.flatMap((z, i) => i ? seq(m, h => { const a = w.lerp([...q[i - 1], 0], [...z, 0], (h + 1) / m); return P(a[0], a[1]); }) : [P(...z)]), col[j], {r: .022});
          if (j !== 2 || q.length > 1) w.ball(P(e[0], e[1], .1), .085, col[j], {tip: `Đang ở $${NM(e[0])}$, cách đích gần nhất $${NM(Math.abs(Math.abs(e[0]) - 1))}$`});
        });
        if (far) ps.forEach(p => { const x = p[n], y = x < 0 ? -1 : 1, z = mix(x, y, far); if (Math.abs(x - y) > .03) w.line(seq(9, i => P(mix(x, z, i / 8), 1, .1)), 'r', {r: .018}); });
        w.grip('a', P(u.a, 0, .1), {r: .1, move: 'x', label: 'Chỗ xuất phát của hạt cam', val: N(u.a)});
        w.grip('n', [2.4, D / n, .06], {r: .1, c: 'p', move: 'y', label: 'Điểm đặt chân đầu tiên', val: n + ' bước'}); w.text([2.4, D / n, .06], n + ' bước', {c: 'p', dy: -16, w: 700});
      }};
  },
  say({k, v, u}) { return !k ? 'Chỗ đồi cao là chỗ có nhiều dữ liệu. Núm tím chọn điểm đặt chân đầu tiên, càng gần thì càng nhiều bước.' : +v.n === 1 ? 'Cả sáu hạt đáp xuống thung lũng giữa hai đỉnh, nơi không có dữ liệu.' : !u.a ? 'Hạt cam đứng đúng giữa nên hai đích kéo ngang nhau, và nó đi mãi trong thung lũng.' : k > +v.n ? 'Vạch đỏ là quãng còn thiếu để lên tới đỉnh gần nhất.' : 'Tới mỗi vạch, hạt hỏi lại vận tốc tại chỗ mới rồi mới đi tiếp.'; },
  grab: {a(p, {u}) { u.a = clamp(Math.round(p[0] * 20) / 20, -2.2, 2.2) || 0; }, n(p, {set}) { set('n', 3.5 / Math.max(.4, p[1])); }}
};

/* Guidance chạy ra xa: mỗi w là một lát mật độ, sống núi trôi khỏi tâm lớp. */
const GW = [1, 2, 4, 8], GA = [[.957, .51], [1.27, .357], [1.599, .278], [1.996, .224]], gRef = m => m === 't' ? [[1, .5], [1.036, .468], [1.062, .45], [1.087, .434]] : seq(4, () => [1, .5]);
SPACE.guide = {
  view: {at: [.2, 1.4, .4], span: 4.85, yaw: 22, pitch: 27, floor: 0},
  own: () => ({c: 1.6}),
  make(v, u) {
    const X = x => (x - 1.35) * 1.2, g = ([m, d], x) => Math.exp(-((x - m) ** 2) / 2 / d / d) / d * .35, ref = gRef(v.m), mid = (list, i) => { const j = Math.floor(i), n = Math.min(3, j + 1); return [0, 1].map(h => mix(list[j][h], list[n][h], i - j)); };
    return {draw(w, s, {k}) {
      const now = k ? k - 1 + s(k) : 0, c = clamp(u.c, -.6, 3.3);
      const slice = (i, last) => {
        const p = mid(GA, i), cut = (f, lo, hi, col, o) => { if (hi - lo > .01) w.skin((e, z) => { const x = mix(lo, hi, e); return [X(x), i, z * g(f, x)]; }, {n: [36, 1], wire: 0, c: col, o}); };
        cut(mid(ref, i), -.6, 3.3, 'd', last ? .3 : .16); cut(p, -.6, c, 'o', last ? .4 : .2); cut(p, c, 3.3, 'o', last ? .92 : .5);
        w.line(seq(41, j => { const x = mix(-.6, 3.3, j / 40); return [X(x), i, g(p, x)]; }), 'o', {r: last ? .024 : .014});
        w.ball([X(p[0]), i, g(p, p[0])], .055, 'o', {tip: `$w=${NM(GW[Math.round(i)])}$: mẫu quanh $${NM(p[0])}$, độ rộng $${NM(p[1])}$`});
      };
      w.grid({x: [X(-.6), X(3.3)], y: [0, 3], step: .585}); w.sheet([X(1), -.25, 0], [0, 3.5, 0], [0, 0, 1.75], 'g', {o: .13}); w.rod([X(1), -.25, .01], [X(1), 3.25, .01], .018, 'g'); w.text([X(1), 3.25, 1.75], 'tâm lớp', {c: 'g', w: 700, dy: -8});
      [0, 1, 2, 3].forEach(z => w.text([X(z), -.25, 0], z, {c: 'd', dy: 15}));
      seq(4, i => w.text([X(3.3), i, 0], 'w = ' + GW[i], {c: Math.abs(now - i) < .5 ? 'o' : 'd', w: 700, a: 'start', dx: 7}));
      seq(4, i => { if (i < now - .02) slice(i); }); slice(now, true);
      if (now > .02) w.line(seq(Math.ceil(now * 8) + 1, j => { const i = Math.min(now, j / 8), p = mid(GA, i); return [X(p[0]), i, g(p, p[0])]; }), 'r', {r: .026});
      w.rod([X(c), -.25, .015], [X(c), 3.25, .015], .018, 'p'); w.grip('c', [X(c), -.25, .05], {r: .1, c: 'p', move: 'x', label: 'Vạch đếm mẫu', val: 'x = ' + N(c, 1)});
      w.hud(200, 292, `xám: ${v.m === 't' ? 'đích nghiêng' : 'lớp thật'} · đậm: phần bên phải vạch tím`, {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const f = ([m, d]) => pc(Math.round(100 * (1 - cdf((u.c - m) / d))) / 100); return `Bên phải vạch tím $x=${NM(u.c, 1)}$ có khoảng ${f(GA[k])} số mẫu, còn ở ${v.m === 't' ? 'đích nghiêng' : 'lớp thật'} là khoảng ${f(gRef(v.m)[k])}.`; },
  grab: {c(p, {u}) { u.c = Math.round(clamp(p[0] / 1.2 + 1.35, -.4, 3.1) * 10) / 10; }}
};

/* Chưng cất: student là một viên bi trên mặt KL theo tâm và độ rộng. */
const teach = x => .7 * Math.exp(-((x + 2) ** 2) * 2) / 1.2533 + .3 * Math.exp(-((x - 2) ** 2) * 2) / 1.2533 + 1e-12;
const klOf = (m, l) => { const d = Math.exp(l); let h = 0; for (let i = -24; i <= 24; i++) { const e = i / 8; h += Math.exp(-e * e / 2) / 8 / 2.5066 * (-l - e * e / 2 - .9189 - Math.log(teach(m + d * e))); } return h; };
const NK = [48, 28], LK = [-1.15, .95], MK = 3.5, klUp = k => 2.3 * (1 - Math.exp(-k / 3)); let hill = null;
SPACE.dmd = {
  view: {at: [0, -.5, .62], span: 6.4, yaw: -16, pitch: 46, floor: -.02},
  make(v) {
    const X = m => m * .82, Y = l => l * 1.55 + .3, way = [[+v.x, 0]], mark = [0, 8, 25, 60, 160]; let m = +v.x, l = 0;
    for (let i = 1; i <= 160; i++) { const e = .01, gm = (klOf(m + e, l) - klOf(m - e, l)) / 2 / e, gl = (klOf(m, l + e) - klOf(m, l - e)) / 2 / e; m -= clamp(.06 * gm, -.15, .15); l -= clamp(.06 * gl, -.15, .15); way.push([m, l]); }
    hill = hill || seq(NK[1] + 1, j => seq(NK[0] + 1, i => { const a = mix(-MK, MK, i / NK[0]), b = mix(...LK, j / NK[1]); return [X(a), Y(b), klUp(klOf(a, b))]; }));
    const up = way.map(([a, b]) => [X(a), Y(b), klUp(klOf(a, b)) + .05]);
    return {draw(w, s, {k}) {
      w.skin((a, b) => hill[Math.round(b * NK[1])][Math.round(a * NK[0])], {n: NK, c: 'b', c2: 'p', lo: .2, hi: 2.2, o: .94, wire: 4});
      const t = k ? mix(mark[k - 1], mark[k], s(k)) : 0, i = Math.floor(t), j = Math.min(160, i + 1), here = [mix(way[i][0], way[j][0], t - i), mix(way[i][1], way[j][1], t - i)], ball = w.lerp(up[i], up[j], t - i), d = Math.exp(here[1]);
      if (t > 0) w.line([...up.slice(0, i + 1).filter((_, q) => q < 30 || q % 3 === 0), ball], 'o', {r: .028});
      mark.forEach((z, q) => { if (q && z <= t) w.ball(up[z], .06, 'o', {tip: `Sau ${z} bước: KL còn $${NM(klOf(...way[z]))}$`}); });
      if (k) w.ball(w.add(ball, [0, 0, .07]), .12, 'r', {tip: `Student: tâm $${NM(here[0])}$, độ rộng $${NM(d)}$, KL $${NM(klOf(...here))}$`});
      // Tờ giấy trước chân đồi: cùng trục ngang, vẽ hai phân phối.
      const y0 = -1.75, dens = (f, c, o, r) => { w.skin((a, b) => { const x = mix(-MK, MK, a); return [X(x), y0 - b * f(x) * 1.7, .012]; }, {n: [60, 1], wire: 0, c, o}); w.line(seq(61, q => { const x = mix(-MK, MK, q / 60); return [X(x), y0 - f(x) * 1.7, .02]; }), c, {r}); };
      w.line([[X(-MK), y0, .01], [X(MK), y0, .01]], 'd', {r: .012}); dens(teach, 'g', .35, .014); dens(x => Math.min(.9, Math.exp(-((x - here[0]) ** 2) / 2 / d / d) / d / 2.5066), 'o', .25, .024);
      w.text([X(-2), y0 - .95, 0], 'teacher 70%', {c: 'g', dy: 14, z: 12}); w.text([X(.45), y0 - .42, 0], 'teacher 30%', {c: 'g', dy: 14, z: 12}); w.text(w.add(ball, [0, 0, .2]), 'student', {c: 'r', w: 700, dy: -9});
      w.text([X(-MK), Y(LK[0]), 0], 'hẹp', {c: 'd', a: 'end', dx: -5}); w.text([X(-MK), Y(LK[1]), 1.6], 'rộng', {c: 'd', a: 'end', dx: -5});
      w.grip('x', w.add(up[0], [0, 0, .07]), {r: k ? .08 : .13, c: k ? 'd' : 'r', move: 'x', label: 'Chỗ student bắt đầu', val: 'x = ' + N(+v.x)});
    }};
  },
  say({k}) { return !k ? 'Mỗi điểm trên mặt đồi là một student có tâm và độ rộng riêng, càng cao thì KL càng lớn. Hãy cầm viên bi và chọn chỗ thả.' : 'Viên bi chỉ biết đi xuống dốc tại chỗ nó đứng, nên nó không biết bên kia sườn còn chỗ thấp hơn hay không.'; },
  grab: {x(p, {set}) { set('x', p[0] / .82); }}
};

/* Bốn lần sinh từ một nhiễu: chuông là phân phối của từng bước. */
SPACE.flowrl = {
  view: {at: [-.15, 1.95, .28], span: 4.75, yaw: -30, pitch: 33, floor: -.02},
  own: () => ({end: [1.5, -1.2, 1.1, .2], who: 0}),
  make(v, u) {
    const on = v.a === '1', base = [.1, .2, .25, .3], n = [[.5, .9, .6], [-.4, -.2, -.9], [.2, .7, 1.3], [0, -.5, -.1]], pt = n.map((r, j) => [0, ...(on ? [...r, u.end[j]] : base)]), rw = pt.map(p => p[4] > .8 ? 1 : 0), mean = sum(rw) / 4, flat = rw.every(a => a === mean), S = 1.15, P = (x, i, z = 0) => [x * S, i * .95, z], col = ['b', 'o', 'p', 'r'];
    return {
      caps: ['Bốn lần sinh cùng bắt đầu từ một nhiễu.', on ? 'Bước 1 và 2: mỗi bước rút mẫu từ một Gaussian nên có log-xác suất.' : 'Bước 1 và 2: mỗi bước đều tất định, nên bốn lần đi y như nhau.', 'Bước 4: ta có bốn ảnh hoàn chỉnh.', `Bốn ảnh được chấm ${rw.join(', ')} điểm. Trung bình là ${N(mean)}.`, !flat ? 'Lấy điểm trừ trung bình, ta biết đường nào nên đi thường xuyên hơn.' : 'Mọi advantage bằng 0 nên trọng số không đổi.'],
      draw(w, s) {
        const t = 2 * s(1) + 2 * s(2), z0 = .05;
        w.grid({x: [-1.7 * S, 1.7 * S], y: [0, 3.8], step: .95}); seq(5, i => w.text(P(-1.7, i), i ? 'bước ' + i : 'nhiễu', {c: 'd', z: 12, a: 'end', dx: -5}));
        w.box(P(1.25, 4, .012), [.9 * S, .5, .024], 'g', {o: .4, tip: 'Vùng ảnh đạt: rơi vào đây thì được 1 điểm'}); w.text(P(1.7, 4), 'vùng đạt', {c: 'g', z: 12, w: 700, a: 'start', dx: 4});
        pt.forEach((p, j) => {
          const a = rw[j] - mean, off = on ? 0 : (j - 1.5) * .09, m = s(4), win = a > 0 ? m : 0, lose = a < 0 ? m : 0, q = p.map((x, i) => [x + (i ? off : 0), i]), cut = Math.floor(t), r = q.slice(0, cut + 1); if (cut < 4) r.push(q[cut].map((x, h) => mix(x, q[cut + 1][h], t - cut)));
          w.line(r.map(([x, i]) => P(x, i, z0)), col[j], {r: .024 + .035 * win, o: 1 - .7 * lose});
          r.forEach(([x, i], h) => { if (h && h < Math.min(4, r.length - 1)) w.ball(P(x, i, z0), .06 + .035 * win, col[j], {o: 1 - .6 * lose, ...(on ? {tap: 'p' + j + h} : {}), label: `Đường ${j + 1}, bước ${h}`, tip: `Đường ${j + 1}, bước ${h}`}); });
          const e = r.at(-1); if (t < 4) w.ball(P(e[0], e[1], z0), .09, col[j]);
          else { // ảnh dựng đứng, nâng lên hay hạ xuống theo advantage
            const c = P(e[0], 4, z0 + .34 + .7 * a * m); w.rod(P(e[0], 4, 0), c, .014, col[j]); w.box(w.add(c, [0, on ? 0 : j * .09, .17]), [.3, .05, .3], col[j], {tip: s(3) ? `Ảnh ${j + 1}: ${rw[j]} điểm, trừ trung bình còn $${NM(a)}$` : `Ảnh của đường ${j + 1}`});
            if (s(3)) w.text(w.add(c, [0, 0, .34]), m > .5 ? (a > 0 ? '+' : '') + N(a) : rw[j] + ' điểm', {c: m > .5 ? a > 0 ? 'g' : a < 0 ? 'r' : 'd' : col[j], w: 700, dy: -8 - 15 * pt.filter((z, i) => i < j && rw[i] === rw[j] && (!on || Math.abs(z[4] - p[4]) < .55)).length, o: s(3)});
          }
          if (on && t >= 4) w.grip('e' + j, P(e[0], 4, z0), {r: .1, c: col[j], move: 'x', label: `Ảnh ${j + 1}: kéo ra hoặc vào vùng đạt`, val: rw[j] + ' điểm'});
        });
        w.ball(P(0, 0, z0), .11, 't', {tip: 'Cùng một nhiễu ban đầu'});
        // Chuông của từng bước trên đường được chọn. Không có nhiễu thì chuông co lại thành một cây kim.
        const p = pt[u.who], fade = 1 - s(3);
        seq(4, i => { const g = clamp(t - i, 0, 1) * fade; if (g < .02) return; const c = on ? p[i] + base[i] - (i ? base[i - 1] : 0) : base[i]; if (on) w.skin((a, b) => { const x = c + mix(-1.1, 1.1, a); return P(x, i + 1, .02 + b * g * .62 * Math.exp(-((x - c) ** 2) / .32)); }, {n: [28, 1], wire: 0, c: col[u.who], o: .3}); else w.rod(P(c, i + 1, 0), P(c, i + 1, .8 * g), .016, 't'); });
      }};
  },
  say({k, v, u}) {
    const r = u.end.map(x => x > .8 ? 1 : 0), same = r.every(a => a === r[0]);
    return v.a === '0' ? (k < 3 ? 'Mỗi bước chỉ có một cây kim: đúng một chỗ để tới, không có gì để rút mẫu.' : 'Bốn ảnh chồng lên nhau nên cùng điểm. Lấy điểm trừ trung bình thì không còn gì.') : !k ? 'Khi chạy, mỗi quả chuông cho thấy bước kế tiếp có thể rơi vào đâu.' : k === 1 ? `Chuông đang vẽ cho đường ${u.who + 1}. Chạm vào một chấm để xem chuông của đường khác.` : same ? 'Bốn ảnh cùng điểm, nên dù có nhiễu cũng chẳng có gì để so. Kéo một ảnh sang phía kia xem.' : 'Kéo chân một ảnh ra hoặc vào vùng đạt: điểm trung bình đổi, nên advantage của cả bốn cùng đổi.';
  },
  grab: Object.fromEntries(seq(4, j => ['e' + j, (p, {u}) => { u.end[j] = Math.round(clamp(p[0] / 1.15, -1.6, 1.65) * 20) / 20; }])),
  press(id, {u}) { u.who = +id[1]; }
};

/* Robot và vật là hai vệt trong thời gian; tia nhìn chỉ có ở lượt nhìn lại. */
SPACE.vla = {
  view: {at: [.2, 1.95, .1], span: 5, yaw: -24, pitch: 40, floor: -.05},
  own: () => ({at: 3}),
  make(v, u) {
    const c = +v.c, p = [40], tg = i => i < u.at ? 200 : 300, look = [], X = a => (a - 170) / 70, P = (a, i, z = 0) => [X(a), i * .5, z]; let plan = 200;
    for (let i = 0; i < 8; i++) { if (i % c === 0) { plan = tg(i); look.push(i); } p.push(p.at(-1) + clamp(plan - p.at(-1), -45, 45)); }
    return {
      caps: p.map((x, i) => i ? `Bước ${i}: robot ${look.includes(i - 1) ? 'nhìn rồi mới đi' : 'đi theo kế hoạch cũ'}, còn cách vật ${N(Math.abs(tg(i) - x), 0)} đơn vị.` : `Robot (xanh) phải tới chỗ vật (cam). Vật sẽ bị dời sau bước ${u.at}.`),
      draw(w, s, {k}) {
        const t = k ? k - 1 + s(k) : 0, j = Math.min(8, Math.floor(t)), rx = mix(p[j], p[Math.min(8, j + 1)], t - j), mv = clamp((t - u.at + .5) * 2, 0, 1), ox = mix(200, 300, mv), got = clamp(2 - Math.abs(rx - ox) / 15, 0, 1), old = {r: .022, o: .8};
        seq(8, i => { const done = i < t, see = look.includes(i); w.box([0, i * .5 + .25, -.02], [4.3, .46, .03], done && see ? 'g' : 's3', {o: done && see ? .35 : 1, tip: done ? `Bước ${i + 1}: ${see ? 'có nhìn lại' : 'đi mà không nhìn'}` : `Bước ${i + 1}`}); });
        if (t > 0) w.line([P(200, 0, .02), P(200, Math.min(t, u.at), .02)], 'o', old); if (mv) w.line([P(200, u.at, .02), P(ox, u.at, .02)], 'o', old); if (t > u.at) w.line([P(300, u.at, .02), P(300, t, .02)], 'o', old);
        w.line([...p.slice(0, j + 1).map((x, i) => P(x, i, .03)), P(rx, t, .03)], 'b', {r: .035});
        look.forEach(i => { if (i >= t) return; const a = P(p[i], i, .3), b = w.lerp(a, P(tg(i), i, .16), Math.min(1, (t - i) * 3)), o = t - i > 1 ? .55 : 1; w.rod(a, b, .022, 'g', {o, tip: `Lượt nhìn trước bước ${i + 1}: thấy vật ở ${tg(i)}`}); w.ball(b, .045, 'g', {o}); w.ball(a, .045, 'g', {o}); });
        if (k && t < 8) { const i = Math.ceil(t - 1e-6), q = Math.floor((i - 1) / c) * c, e = Math.min(8, q + c); let a = P(rx, t, .05); seq(Math.max(0, e - i + 1), h => { const b = P(p[i + h], i + h, .05); w.dash(a, b, 'p', {r: .018}); w.ball(b, .035, 'p', {tip: 'Bước đã lên kế hoạch từ lượt nhìn trước'}); a = b; }); }
        const R = P(rx, t); w.box(w.add(R, [0, 0, .17]), [.4, .3, .3], 'b', {tip: `Robot ở ${N(rx, 0)}`}); [-.1, .1].forEach(d => w.ball(w.add(R, [d, .15, .3]), .045, 't')); w.box(P(ox, t, .15 + .31 * got), [.28, .28, .28], 'o', {tip: `Vật ở ${N(ox, 0)}`});
        w.text(w.add(R, [0, 0, .34]), 'robot', {c: 'b', w: 700, dy: -9, o: 1 - got}); w.text(P(ox, t, .3 + .31 * got), 'vật', {c: 'o', w: 700, dy: -9 - 15 * (1 - got) * clamp(1 - Math.abs(ox - rx) / 60, 0, 1)});
        w.rod([2.3, 0, .03], [2.3, c * .5, .03], .025, 'p'); w.ball([2.3, 0, .03], .045, 'p'); w.grip('c', [2.3, c * .5, .03], {r: .1, c: 'p', move: 'y', label: 'Số bước mỗi lần nhìn', val: c + ' bước'}); w.text([2.3, c * .5, .03], c + ' bước', {c: 'p', w: 700, ...(c > 2 ? {a: 'start', dx: 11} : {dy: -16})});
        w.grip('at', [-2.3, u.at * .5, .03], {r: .1, move: 'y', label: 'Lúc vật bị dời', val: 'sau bước ' + u.at}); w.text([-2.3, u.at * .5, .03], 'dời vật', {c: 'o', w: 700, dy: -16});
        w.text([-.6, 0, 0], 'bước 1', {c: 'd', z: 12, dy: 22}); w.text([-1.2, 4, 0], 'bước 8', {c: 'd', z: 12, dy: -12});
      }};
  },
  say({k, v, u}) { const c = +v.c, i = seq(8).find(q => q >= u.at && q % c === 0), d = i - u.at; return k <= u.at ? 'Mỗi hàng gạch là một bước, đi dần ra xa. Núm tím chọn số bước mỗi lần nhìn, núm cam chọn lúc vật bị dời.' : i === undefined ? 'Vật đã dời nhưng tới hết 8 bước robot không nhìn lại lần nào nữa, nên nó không hề biết.' : k <= i ? 'Vật đã sang chỗ khác, mà robot vẫn đi theo điều nó thấy lúc trước.' : d ? `Vật dời sau bước ${u.at}, tới trước bước ${i + 1} robot mới nhìn lại. Nó đi mù ${d} bước.` : `Lượt nhìn trước bước ${i + 1} rơi đúng lúc vật vừa dời, nên robot biết ngay.`; },
  grab: {c(p, {set}) { set('c', p[1] / .5); }, at(p, {u}) { u.at = clamp(Math.round(p[1] / .5), 1, 7); }}
};

}

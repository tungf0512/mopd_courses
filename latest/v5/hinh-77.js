{ const K = ANIM_V5.kit;
/* Diffusion trong không gian: nhiễu rơi về dữ liệu, các lượt lộ ô, dòng chảy, nhân hai gợi ý, score, ODE và SDE. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = u => u * u * (3 - 2 * u), minus = x => N(x).replace('-', '−');

/* Độ cao là lượng nhiễu còn lại: các hạt rơi từng tầng xuống mặt dữ liệu. */
SPACE.denoise = {
  view: {at: [0, -.05, 1.28], span: 5.4, yaw: -20, pitch: 24, floor: -.02},
  own: () => ({p: [-.5, .9]}),
  make(v, u) {
    const n = +v.n, r = K.rng(31), P0 = seq(46, () => [K.gauss(r) * 1.2, K.gauss(r) * 1.2]), c = [[-1.6, .6], [1.6, -.6]];
    const step = (a, t0, t1) => { const w = K.soft(c.map(z => -((a[0] - z[0] * (1 - t0)) ** 2 + (a[1] - z[1] * (1 - t0)) ** 2) / (2 * (.05 + t0 * t0 * 1.4)))), k = t0 ? t1 / t0 : 0; return a.map((z, j) => { const x = w[0] * c[0][j] + w[1] * c[1][j], d = z - x * (1 - t0); return x * (1 - t1) + d * k + (t1 === 0 ? d * .45 : 0); }); };
    const run = a => { if (n === 1) return [a, a.map(z => z * .18)]; const q = [a]; for (let i = 0; i < n; i++) q.push(step(q[i], 1 - i / n, 1 - (i + 1) / n)); return q; };
    const top = 2.7, Z = i => top * (1 - i / n) + .06, put = (a, z) => [clamp(a[0], -2.6, 2.6), clamp(-a[1], -1.6, 1.6), z];
    const all = P0.map(run), mine = run(u.p), away = a => Math.min(...c.map(z => Math.hypot(a[0] - z[0], a[1] - z[1]))), home = a => c.findIndex(z => Math.hypot(a[0] - z[0], a[1] - z[1]) < .5834);
    return {mine, home, draw(w, s, {k}) {
      const frame = (z, col) => w.line([[-2.7, -1.7, z], [2.7, -1.7, z], [2.7, 1.7, z], [-2.7, 1.7, z], [-2.7, -1.7, z]], col, {r: .01});
      frame(Z(0) - .06, 'l'); [[-2.7, -1.7], [2.7, -1.7], [2.7, 1.7], [-2.7, 1.7]].forEach(q => w.rod([...q, 0], [...q, top], .01, 'l')); w.sheet([-2.7, -1.7, 0], [5.4, 0, 0], [0, 3.4, 0], 's3', {o: .75});
      c.forEach((z, i) => { const q = put(z, .012); w.disc(q, .583, [0, 0, 1], 'g', {o: .4}); w.ring(q, .583, [0, 0, 1], 'g', {r: .016}); w.text(q, i ? 'cụm phải' : 'cụm trái', {c: 'g', w: 700, dy: 27}); });
      const fall = ease(s(k)), z = k ? mix(Z(k - 1), Z(k), fall) : Z(0), at = q => k ? put(q[k - 1].map((a, j) => mix(a, q[k][j], fall)), z) : put(q[0], z);
      all.forEach((q, i) => { const p = at(q); for (let j = 1; j <= k; j++) w.rod(put(q[j - 1], Z(j - 1)), j === k ? p : put(q[j], Z(j)), .007, 'l', {soft: 1}); w.ball(p, .062, 'b', {tip: k < n ? `Hạt ${i + 1}: còn lại $${NM(100 * (1 - k / n), 0)}\\%$ nhiễu` : `Hạt ${i + 1}: cách tâm cụm gần nhất $${NM(away(q[n]))}$`}); });
      if (z > .1) frame(z - .06, 'd'); const m = at(mine); if (k) { w.line([...seq(k, j => put(mine[j], Z(j))), m], 'r', {r: .025}); w.ball(m, .1, 'r', {tip: 'Hạt của bạn'}); }
      w.grip('mine', put(u.p, Z(0)), {r: .11, c: 'r', label: 'Hạt của bạn'});
      w.text([2.7, 1.7, top], 'toàn nhiễu', {c: 'd', a: 'end', dx: -6, dy: -10}); w.text([2.7, -1.7, 0], 'dữ liệu', {c: 'd', a: 'end', dy: 14});
    }};
  },
  say({k, u, v, film}) { const {mine, home} = SPACE.denoise.make(v, u); if (k < film.caps.length - 1) return 'Kéo hạt đỏ ở tầng trên cùng tới chỗ khác, rồi xem nó rơi theo đường nào.'; const h = home(mine.at(-1)); return h < 0 ? 'Hạt đỏ dừng ở khoảng trống, nơi không có dữ liệu thật.' : `Hạt đỏ đáp xuống cụm ${h ? 'phải' : 'trái'}. Thử tìm chỗ xuất phát khiến nó đổi cụm.`; },
  grab: {mine(p, {u}) { u.p = [clamp(p[0], -2.5, 2.5), clamp(-p[1], -1.5, 1.5)].map(x => Math.round(x * 20) / 20); }}
};

/* Mỗi lượt chạy là một hàng. Hàng cũ lùi ra xa, mũi tên là những ô đã được nhìn thấy. */
SPACE.reveal = {
  view: ({v, x}) => { const l = x * (v.m === '1' ? .52 : 1.25); return {at: [0, l * .42, .12], span: 4.25 + l * .22, yaw: -13, pitch: 42, floor: -.01}; },
  own: () => ({sel: -1}),
  make(v, u) {
    const W = ['Hà', 'Nội', 'là', 'thủ', 'đô', 'Việt', 'Nam', '.'], one = v.m === '1', ord = one ? [[1], [0], [2], [4], [3], [6], [5], [7]] : [[0, 2, 4, 6], [1, 3, 5, 7]], bad = one ? {} : {0: 'Hồ', 4: 'phố'}, G = W.map((_, i) => ord.findIndex(o => o.includes(i)) + 1), d = one ? .52 : 1.25, X = i => (i - 3.5) * .66;
    return {G, W: W.map((a, i) => bad[i] || a), draw(w, s, {k, x}) {
      const done = s(ord.length) === 1, y = r => Math.max(0, x - r) * d, dep = one ? .36 : .5;
      for (let r = 0; r <= k; r++) seq(8, i => {
        const now = G[i] === r && r > 0, open = G[i] <= r, up = now && r === k ? ease(s(k)) : 1, h = open ? mix(.07, .3, up) : .07, front = r === k, wrong = bad[i] && done && open;
        const o = {tip: open ? `“${bad[i] || W[i]}”: lộ ở lượt ${G[i]}, lúc đó đã thấy $${G.filter(g => g < G[i]).length}$ ô` : 'Ô này còn bị che'}; if (front && open && up > .5) Object.assign(o, {tap: 'o' + i, label: `Ô “${bad[i] || W[i]}” đã nhìn thấy gì`});
        w.box([X(i), y(r) + (front ? -.003 : 0), h / 2 + (front ? .003 : 0)], [.58, dep, h], !open || up < .15 ? 's3' : wrong ? 'r' : now ? 'g' : 'b', o);
        if (front) w.text([X(i), y(r) - dep / 2, 0], open && up > .5 ? bad[i] || W[i] : '?', {z: open && up > .5 ? 16 : 13, w: 700, c: open && up > .5 ? wrong ? 'r' : 't' : 'd', dy: 12});
      });
      const link = (i, q) => { const g = G[i]; G.forEach((a, j) => { if (a >= g) return; const p = [X(j), y(g - 1), .3], e = [X(i), y(g), .32], m = seq(13, t => { const z = w.lerp(p, e, t / 12); z[2] += Math.sin(Math.PI * t / 12) * (.42 + .05 * Math.abs(i - j)); return z; }), n = Math.max(1, Math.round(12 * q)); w.line(m.slice(0, n + 1), 'o', {r: .017}); if (n > 11) w.cone(m[11], m[12], .055, 'o'); }); };
      if (u.sel >= 0 && G[u.sel] <= k && s(G[u.sel]) > .5) { link(u.sel, 1); w.ring([X(u.sel), y(k), .32], .2, [0, 0, 1], 'o', {r: .02, m: 24}); }
      else if (k) ord[k - 1].forEach(i => link(i, s(k)));
      w.hud(200, 290, `đã chạy ${k} lượt`, {c: 'd'});
    }};
  },
  say({k, u, v}) { const m = SPACE.reveal.make(v, u); if (u.sel >= 0 && m.G[u.sel] <= k) { const n = m.G.filter(g => g < m.G[u.sel]).length; return n ? `Ô “${m.W[u.sel]}” được chọn sau khi đã nhìn thấy ${n} ô. Mỗi mũi tên là một ô nó dựa vào.` : `Không có mũi tên nào tới “${m.W[u.sel]}”: lúc được chọn, nó chưa thấy ô nào.`; } return k ? 'Chạm một ô đã lộ ở hàng gần nhất để xem lúc đó nó dựa vào đâu.' : 'Mỗi lượt chạy sẽ thêm một hàng ở phía trước, hàng cũ lùi ra xa.'; },
  press(id, {u}) { const i = +id.slice(1); u.sel = u.sel === i ? -1 : i; }
};

/* Thời gian đi ra xa, mật độ là độ cao: cả ngọn đồi trượt đi và đổi bề rộng. */
SPACE.flowmap = {
  view: {at: [0, 0, .5], span: 6.2, yaw: -13, pitch: 38, floor: -.02},
  own: () => ({x: 1.5}),
  make(v, u) {
    const e = +v.s, ts = [0, .25, .5, .75, 1], sd = t => 1 + (e - 1) * t, mu = t => 2 * t, X = x => (x - 1.75) * .8, Y = t => (t - .5) * 3.8, f = (x, t) => Math.exp(-((x - mu(t)) ** 2) / 2 / sd(t) ** 2) / sd(t) * .85, P = (a, t, up = .04) => { const x = mu(t) + a * sd(t); return [X(x), Y(t), f(x, t) + up]; };
    return {
      caps: ts.map(t => `Lúc $t=${NM(t)}$: tâm ở $${NM(mu(t))}$, độ rộng $${NM(sd(t))}$. Hạt cam đang ở $${NM(mu(t) + u.x * sd(t))}$.`),
      draw(w, s, {k}) {
        const t = K.stage(ts.map(a => [a]), s)[0], n = Math.max(2, Math.ceil(t * 28)), lane = a => seq(n + 1, i => P(a, t * i / n, .025));
        w.grid({x: [X(-2.6), X(6.15)], y: [Y(0), Y(1)], step: .95, z: 0}); [-2, 0, 2, 4, 6].forEach(a => w.text([X(a), Y(0), 0], minus(a), {c: 'd', z: 12, dy: 13}));
        if (t > .01) w.skin((a, b) => { const x = mix(-2.6, 6.15, a), q = t * b; return [X(x), Y(q), f(x, q)]; }, {n: [48, Math.max(2, Math.round(t * 30))], c: 's3', c2: 'b', lo: 0, hi: 1, wire: 0, o: .93});
        const cut = (q, c, r) => w.line(seq(61, i => { const x = mix(-2.6, 6.15, i / 60); return [X(x), Y(q), f(x, q) + .01]; }), c, {r}); cut(0, 'd', .018); cut(t, 'b', .035);
        if (t > .01) [-2, -1.5, -.5, .5, 1, 2].forEach(a => w.line(lane(a), 'l', {r: .009}));
        [[-1, 'g'], [0, 'p'], [u.x, 'o']].forEach(([a, c], i) => { if (t > .01) w.line(lane(a), c, {r: .032}); const p = P(a, t, .1); if (i < 2) w.ball(p, .1, c, {tip: `Xuất phát ở $${NM(a)}$, đã đi $${NM(mu(t) + a * sd(t) - a)}$`}); else if (t > .01 && k < 4) w.ball(p, .11, c, {tip: `Hạt cam, cách tâm $${NM(Math.abs(a * sd(t)))}$`}); });
        w.grip('from', P(u.x, 0, .1), {r: .12, c: 'o', move: 'x', label: 'Chỗ xuất phát của hạt cam', val: N(u.x)});
        if (k === 4) { if (Math.abs(u.x) >= .4) w.grip('to', P(u.x, t, .1), {r: .12, c: 'o', move: 'x', label: 'Chỗ hạt cam tới', val: N(mu(t) + u.x * sd(t))}); else w.ball(P(u.x, t, .1), .11, 'o'); }
        w.text([X(5), Y(0), 0], 't = 0', {c: 'd', z: 12, dy: 13}); if (t > .2) w.text([X(6.15), Y(t), 0], `t = ${N(t)}`, {c: 'b', z: 12, a: 'end', dy: -11});
      }};
  },
  say({k, u, v}) { return k < 4 ? 'Độ cao là mật độ. Thời gian đi ra xa bạn. Nắm hạt cam để đổi chỗ xuất phát.' : `Hạt cam cách tâm cũ $${NM(Math.abs(u.x))}$, giờ cách tâm mới $${NM(Math.abs(u.x * v.s))}$. Kéo đầu xa của vệt cam để đổi độ rộng của đích.`; },
  grab: {
    from(p, {u}) { u.x = clamp(Math.round((p[0] / .8 + 1.75) * 10) / 10, -2, 2); },
    to(p, {u, set}) { set('s', (p[0] / .8 + 1.75 - 2) / u.x); }
  }
};

/* Chiều sâu là giá trị nhiễu: độ nghiêng của sống núi cho thấy ai được nghe nhiều hơn. */
SPACE.ddpmpost = {
  view: {at: [0, -.3, .5], span: 5.9, yaw: -20, pitch: 40, floor: -.02},
  make(v) {
    const xt = +v.x, a = Math.sqrt(.9), M = [() => a, y => y / Math.sqrt(.8), y => (10 * a + 4 * y / Math.sqrt(.8)) / 14], pr = [10, 4, 14], col = ['b', 'o', 'g'], name = ['từ x₀', 'từ xₜ', 'gộp lại'], X = x => (x - .47) * 1.5, Y = y => (y - .4) * 1.35, f = (j, x, y) => Math.sqrt(pr[j]) * Math.exp(-pr[j] * (x - M[j](y)) ** 2 / 2) * .5;
    return {draw(w, s) {
      w.grid({x: [X(-1.35), X(2.3)], y: [Y(-1), Y(1.8)], step: .54}); [-1, 0, 1, 2].forEach(q => w.text([X(q), Y(-1), 0], minus(q), {c: 'd', z: 12, dy: 13}));
      [0, 1, 2].forEach(j => {
        const q = ease(s(j + 1)); if (!q) return; const m = M[j](xt), show = q * (1 - (j < 2 ? s(j + 2) : 0));
        if (show > .02 && xt < 1.75) w.skin((b, c) => { const x = mix(-1.35, 2.3, b), y = mix(xt, 1.8, c); return [X(x), Y(y), f(j, x, y) * q]; }, {n: [48, 20], c: 's3', c2: col[j], lo: 0, hi: f(j, m, xt) * .8, o: .9 * show, wire: 4});
        w.line([[X(M[j](-1)), Y(-1), .015], [X(M[j](1.8)), Y(1.8), .015]], col[j], {r: .022, o: q});
        w.line(seq(81, i => { const x = mix(-1.35, 2.3, i / 80); return [X(x), Y(xt) - .02, f(j, x, xt) * q + .012]; }), col[j], {r: .034});
        w.ball([X(m), Y(xt) - .02, f(j, m, xt) * q], .075, col[j], {tip: `${['Gợi ý từ $x_0$', 'Gợi ý từ $x_t$', 'Gộp lại'][j]}: tâm $${NM(m, 3)}$, độ chính xác $${pr[j]}$`});
        w.hud([90, 200, 310][j], 291, '● ' + name[j], {c: col[j], w: 700, o: q});
      });
      if (s(3)) w.dash([X(M[2](xt)), Y(xt) - .03, 0], [X(M[2](xt)), Y(xt) - .03, f(2, M[2](xt), xt)], 'g', {r: .014, o: s(3)});
      w.line([[X(-1.35), Y(xt), .012], [X(2.3), Y(xt), .012]], 't', {r: .016}); w.grip('xt', [X(2.3) + .12, Y(xt), .03], {r: .12, c: 'o', move: 'y', label: 'Giá trị nhiễu xₜ', val: N(xt)}); w.text([X(2.3) + .12, Y(xt), 0], `xₜ = ${minus(xt)}`, {c: 'o', w: 700, a: 'end', dy: -18, dx: 14});
    }};
  },
  say({k}) { return k < 3 ? 'Mặt cắt có đường đậm ứng với $x_t$ hiện tại. Kéo núm cam ra xa hoặc lại gần để đổi $x_t$.' : `Nhìn ba vạch dưới sàn: $x_t$ dời 1 đơn vị thì vạch cam dời $${NM(1 / Math.sqrt(.8))}$, vạch xanh lá chỉ dời $${NM(4 / 14 / Math.sqrt(.8))}$.`; },
  grab: {xt(p, {set}) { set('x', p[1] / 1.35 + .4); }}
};

/* Chiều sâu là mức nhiễu: hai đỉnh núi nhập làm một, điểm đoán trôi về giữa. */
SPACE.tweedie = {
  view: {at: [.1, -.42, .44], span: 5.9, yaw: -17, pitch: 40, floor: -.02},
  make(v) {
    const g = +v.s, xs = [2.4, 1, .3, -.3, -1.8], X = x => x * .98, Y = s => (s - 1.45) * 1.75, D = (x, s) => Math.tanh(x / s / s), f = (x, s) => (Math.exp(-((x - 1) ** 2) / 2 / s / s) + Math.exp(-((x + 1) ** 2) / 2 / s / s)) / 2 / s * 1.5;
    return {draw(w, s, {k}) {
      const x = K.stage(xs.map(a => [a]), s)[0], d = D(x, g), y = Y(g), fr = Y(.4) - .5, drift = k > 1 && g > .45;
      w.sheet([X(-3), fr, 0], [X(6), 0, 0], [0, Y(2.5) - fr, 0], 's3', {o: .6});
      [-1, 1].forEach(a => { w.rod([X(a), fr, .012], [X(a), Y(2.5), .012], .02, 'g', {tip: `Điểm gốc $${a > 0 ? '+1' : '-1'}$`}); w.text([X(a), fr, 0], a > 0 ? '+1' : '−1', {c: 'g', w: 700, dy: 13}); });
      if (g < 2.48) w.skin((a, b) => { const q = mix(-3, 3, a), z = mix(g, 2.5, b); return [X(q), Y(z), f(q, z)]; }, {n: [48, Math.max(3, Math.round((2.5 - g) * 15))], c: 's3', c2: 'b', lo: 0, hi: 1, o: .95, wire: 4});
      w.skin((a, b) => { const q = mix(-3, 3, a); return [X(q), y, f(q, g) * b]; }, {n: [48, 1], c: 'b', o: .5, wire: 0}); w.line(seq(81, i => { const q = mix(-3, 3, i / 80); return [X(q), y, f(q, g) + .01]; }), 'b', {r: .032});
      const top = [X(x), y - .02, f(x, g) + .11], low = y - .22; w.dash(top, [X(x), low, .03], 'o', {r: .013}); w.ball(top, .12, 'o', {tip: `Đang đứng ở $x=${NM(x)}$, score là $${NM(Math.round((d - x) / g / g * 100) / 100 || 0)}$`});
      w.ball([X(x), low, .04], .05, 'o'); if (Math.abs(d - x) > .03) w.arrow([X(x), low, .05], [X(d), low, .05], 'o', {r: .045, tip: `Mũi tên dài $${NM(Math.abs(d - x))}$, tới $${NM(d)}$`}); w.ring([X(d), low, .03], .13, [0, 0, 1], 'o', {r: .02, m: 24});
      if (drift) w.line(seq(41, i => { const z = mix(.4, g, i / 40); return [X(D(x, z)), Y(z) - .22, .02]; }), 'p', {r: .02});
      w.grip('sig', [X(3) + .1, y, .04], {r: .12, c: 'b', move: 'y', label: 'Mức nhiễu σ', val: N(g)}); w.text([X(3), y, 0], `σ = ${N(g)}`, {c: 'b', w: 700, dy: -18, dx: 4});
      w.hud(200, 291, drift ? 'vệt tím: điểm đoán đã trôi thế nào khi σ tăng dần' : 'độ cao: mật độ sau khi cộng nhiễu', {c: drift ? 'p' : 'd', z: 12});
    }};
  },
  say({k, v}) { const x = [2.4, 1, .3, -.3, -1.8][k], d = Math.tanh(x / v.s / v.s); return `Mũi tên dưới sàn đi từ $${NM(x)}$ tới $${NM(d)}$. Kéo núm xanh ra xa để tăng $\\sigma$.`; },
  grab: {sig(p, {set}) { set('s', p[1] / 1.75 + 1.45); }}
};

/* Từ trái sang phải nhiễu giảm dần. Mặt đất gợn thành hai dãy núi, mỗi lần chạy trèo lên một dãy. */
SPACE.odesde = {
  view: {at: [.1, -.15, .35], span: 6.1, yaw: -22, pitch: 42, floor: -.02},
  own: () => ({x: 1.2, seed: 0}),
  make(v, u) {
    const sde = v.m === 's', n = 60, sg = i => 3 * (.06 / 3) ** (i / n), parts = (x, g) => { const q = g * g + .03; return [.4 * Math.exp(-((x - 1) ** 2) / 2 / q), .6 * Math.exp(-((x + 1) ** 2) / 2 / q), q]; };
    const sc = (x, g) => { const [a, b, q] = parts(x, g); return ((a * (1 - x) + b * (-1 - x)) / (a + b + 1e-300)) / q; }, den = (x, g) => { const [a, b, q] = parts(x, g); return ((a + b) / Math.sqrt(q)) ** .6 * .85; };
    const run = j => { const r = K.rng(11 + j * 37 + u.seed * 1009); let x = u.x; const p = [x]; for (let i = 0; i < n; i++) { const d = sg(i) ** 2 - sg(i + 1) ** 2; x += sde ? d * sc(x, sg(i)) + Math.sqrt(d) * K.gauss(r) : d / 2 * sc(x, sg(i)); p.push(x); } return p; };
    const rs = seq(4, run), X = i => (i / n - .5) * 5.2, Y = y => clamp(y, -4, 4) * .5, up = rs.filter(p => p.at(-1) > 0).length, col = ['b', 'o', 'p', 'r'];
    return {
      up, caps: [`Bốn lần chạy cùng bắt đầu ở ${minus(u.x)}, tại mức nhiễu cao nhất.`, sde ? 'Nhiễu còn lớn, và các đường tách nhau ngay.' : 'Nhiễu còn lớn, nhưng bốn đường vẫn là một.', sde ? 'Mỗi bước kéo điểm về phía dữ liệu rồi thêm chút nhiễu mới.' : 'Không có nhiễu mới nên không có gì để tách chúng ra.', sde ? 'Nhiễu nhỏ dần và mỗi đường chọn một cụm.' : 'Nhiễu nhỏ dần và cả bốn đường cùng chọn một cụm.', `Kết quả: ${up} lần về cụm $+1$, ${4 - up} lần về cụm $-1$.`],
      draw(w, s, {k}) {
        const t = K.stage([0, .25, .5, .75, 1].map(a => [a]), s)[0], P = (x, i, z) => [X(i), Y(x), den(clamp(x, -4, 4), sg(i)) + z];
        w.skin((a, b) => { const i = a * n, y = mix(-4, 4, b); return [X(i), Y(y), den(y, sg(i))]; }, {n: [44, 50], c: 's3', c2: 'g', lo: 0, hi: 1.6, wire: 0, o: .95});
        rs.forEach((p, j) => { const m = K.part(p.map((x, i) => [i, x]), t).map(([i, x]) => P(x, i, sde ? .035 : .03 + j * .035)); if (m.length > 1) w.line(m, col[j], {r: sde ? .026 : .085 - j * .021}); if (k) w.ball(w.add(m.at(-1), [0, 0, .04]), sde ? .085 : .12 - j * .02, col[j], {tip: `Lần chạy ${j + 1}: đang ở $${NM(p[Math.round(t * n)])}$`}); });
        [-1, 1].forEach(a => w.text([X(n), Y(a), den(a, .06)], a > 0 ? 'cụm +1' : 'cụm −1', {c: 'g', w: 700, a: a > 0 ? 'middle' : 'start', dx: a > 0 ? 0 : 9, dy: a > 0 ? -20 : 6}));
        w.grip('start', P(u.x, 0, .1), {r: .13, c: 't', move: 'y', label: 'Điểm đầu chung', val: N(u.x)});
        w.box([X(0) + .5, Y(-4) - .1, .14], [.28, .28, .28], 'o', {tap: 'again', label: 'Gieo lại nhiễu cho cả bốn lần', spin: u.seed * .7 + .4}); w.text([X(0) + .5, Y(-4) - .1, .1], 'gieo lại', {c: 'o', w: 700, a: 'start', dx: 16});
        w.text([X(0), Y(4), 0], 'nhiều nhiễu', {c: 'd', dy: -10}); w.text([X(n), Y(-4), 0], 'sạch', {c: 'd', dy: 13});
      }};
  },
  say({k, u, v}) { const {up} = SPACE.odesde.make(v, u); return k < 4 ? 'Kéo chấm đậm để đổi điểm đầu, chạm khối cam để gieo nhiễu khác.' : v.m === 's' ? `Lần gieo này: ${up} đường về $+1$, ${4 - up} đường về $-1$. Chạm khối cam để gieo lại.` : `Gieo lại bao nhiêu lần cũng vậy: cả bốn về $${up ? '+1' : '-1'}$. Chỉ dời điểm đầu mới đổi được kết quả.`; },
  grab: {start(p, {u}) { u.x = clamp(Math.round(p[1] / .5 * 10) / 10, -3, 3); }},
  press(id, {u}) { u.seed++; }
};

}

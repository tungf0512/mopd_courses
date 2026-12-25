{ const K = ANIM_V5.kit;
/* Toán nền trong không gian: mặt phẳng nghiệm, máng và bát, con đường trên sườn, lát cắt đồi, cầu thang bit, cây câu, thung lũng chờ, đời của một kết quả. */
const {N, NM, mix, sum, seq, clamp, stage} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), near = (x, d) => Math.round(x / d) * d;

/* LA1. Ba trục là ba ẩn. Bệ bên phải là đầu ra: đi dọc đường nghiệm thì chấm ở đó đứng yên. */
SPACE.la1meet = {
  view: {at: [1.8, .1, .84], span: 4.05, yaw: -24, pitch: 26, floor: -.02},
  own: () => ({p: [4.4, 1]}),
  make(v, u) {
    const m = v.e, S = [.46, .72, .4], pt = (a, b, c) => [a * S[0], b * S[1], c * S[2]], lift = m === 'line' ? 4 : 2.4, rhs = {line: [3, 4], same: [3, 6], none: [3, 8]}[m];
    const out = ([a, b]) => [a + 2 * b, m === 'line' ? lift : 2 * a + 4 * b], hit = q => Math.hypot(...out(q).map((x, i) => x - rhs[i])) < .05;
    return {
      out, rhs, hit,
      draw(w, s, {k}) {
        const wall = (r, c, o, dy, lo = -1.15, hi = 1.6, top = 5.2) => w.sheet(w.add(pt(r - 2 * lo, lo, 0), [0, dy, 0]), w.sub(pt(r - 2 * hi, hi, 0), pt(r - 2 * lo, lo, 0)), pt(0, 0, top), c, {o});
        w.grid({x: [-.46, 2.76], y: [-1.08, 1.44], step: .46, z: 0}); w.axes({x: [-.46, 3, 'x₁'], y: [-1.08, 1.7, 'x₂'], z: [0, 2.3, 'x₃']});
        const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = s(4), e5 = ease(s(5));
        if (e1) wall(3, 'b', .34 * e1, (1 - e1) * 1.2);
        if (e2 && m === 'line') w.sheet(pt(-.4, -1.3, 4 + (1 - e2) * 1.6), pt(5.9, 0, 0), pt(0, 3, 0), 'o', {o: .4 * e2});
        if (e2 && m !== 'line') wall(m === 'same' ? 3.03 : 4, 'o', .4 * e2, -(1 - e2) * 1);
        const L0 = pt(5.3, -1.15, 4), L1 = pt(-.2, 1.6, 4);
        if (e3 && m === 'line') w.rod(L0, w.lerp(L0, L1, e3), .035, 'g', {tip: 'Mọi điểm $(3-2t,\\,t,\\,4)$ đều là nghiệm'});
        if (e3 && m === 'same') { const c = [pt(5.3, -1.15, 0), pt(-.2, 1.6, 0), pt(-.2, 1.6, 5.2), pt(5.3, -1.15, 5.2), pt(5.3, -1.15, 0)]; w.line(c, 'g', {r: .03 * e3}); }
        if (e3 && m === 'none') { const a = pt(3, 0, 5.2), b = pt(4, 0, 5.2); w.rod(a, b, .02, 'r', {o: e3}); w.text(w.lerp(a, b, .5), 'không gặp nhau', {c: 'r', w: 700, dy: -10, o: e3}); }
        if (e4 && m !== 'none') [-1, 0, 1].forEach((t, i) => { const g = ease(part(e4, i * .25, .5 + i * .25)); if (g) w.ball(pt(3 - 2 * t, t, lift), .075 * g, 'g', {tip: `Nghiệm ứng với $t=${t}$: $(${3 - 2 * t},${t},${NM(lift)})$`}); });
        if (e5) { const mv = q => w.lerp(q, w.add(q, pt(-3, 0, m === 'line' ? -4 : 0)), e5);
          if (m === 'line') { const a = pt(4.6, -.8, 4), b = pt(1.6, .7, 4); w.rod(mv(a), mv(b), .04, 'p', {tip: 'Hạt nhân: các bội của $(-2,1,0)$'}); }
          else { const a = mv(pt(5.3, -1.15, 0)), b = mv(pt(1.9, .55, 0)); w.sheet(a, w.sub(b, a), pt(0, 0, 4.2), 'p', {o: .5, tip: 'Hạt nhân hai chiều'}); }
          w.text(m === 'line' ? mv(pt(4.6, -.8, 4)) : mv(pt(5.3, -1.15, 0)), 'hạt nhân', {c: 'p', w: 700, dy: 17, dx: -8, o: part(e5, .6, 1)}); }
        w.ball([0, 0, 0], .045, 't');
        // Bệ đầu ra.
        const q = u.p, y = out(q), ok = hit(q) && m !== 'none', U = 3.72, Q = (a, b) => [U + clamp(a, -1, 7) * .1, -.5 + clamp(b, -2, 14) * (m === 'line' ? .1 : .055), .07];
        w.box([U + .3, -.05, .02], [1, 1.25, .05], 's3'); w.ring(Q(...rhs), .1, [0, 0, 1], 'o', {r: .016, m: 24, tip: `Vế phải $b=(${rhs[0]},${rhs[1]})$`});
        w.ball(Q(...y), .065, ok ? 'g' : 'r', {tip: `$Ax=(${NM(y[0])};\\,${NM(y[1])})$`}); w.text([U + .3, -.67, 0], 'đầu ra Ax', {c: 'd', z: 13, dy: 12});
        const P = pt(q[0], q[1], lift); w.rod([P[0], P[1], 0], P, .01, 'r', {o: .7}); w.grip('x', P, {r: .095, c: ok ? 'g' : 'r', label: 'Điểm x đem thử', val: `x₁ = ${N(q[0])}, x₂ = ${N(q[1])}`});
      }
    };
  },
  say({u, v}) { const f = SPACE.la1meet.make(v, u), y = f.out(u.p); return `Bạn đang thử $x=(${NM(u.p[0])};\\,${NM(u.p[1])};\\,${v.e === 'line' ? 4 : '2{,}4'})$: $Ax=(${NM(y[0])};\\,${NM(y[1])})$, cần $(${f.rhs[0]};\\,${f.rhs[1]})$. ${v.e === 'none' ? 'Đi đâu cũng không khớp được cả hai số.' : f.hit(u.p) ? 'Đây là một nghiệm. Kéo tiếp để tìm nghiệm khác.' : 'Kéo chấm tới chỗ khớp.'}`; },
  grab: {x(p, {u}) { const b = clamp(near(p[1] / .72, .1), -1.1, 1.5); let a = clamp(near(p[0] / .46, .1), -.2, 5.4); if (Math.abs(a + 2 * b - 3) < .3) a = 3 - 2 * b; u.p = [near(a, .1), near(b, .1)]; }}
};

/* LA2. Nền là hai hệ số, độ cao là loss. Không phạt: lòng máng. Có phạt: máng cong lên thành bát. */
SPACE.la2ridge = {
  view: {at: [1.08, .95, .5], span: 4.35, yaw: 24, pitch: 35, floor: -.04},
  own: () => ({b: [-.3, .9]}),
  make(v, u) {
    const l = +v.l, m = 2 / (2 + l), r2 = Math.SQRT2, H = .62, S = [u.b, [2.1, -.5], [1.9, 1.5]], end = S.map(([a, b]) => { const d = (2 - a - b) / 2; return [a + d, b + d]; });
    const loss = (x, y, n) => .5 * (x + y - 2) ** 2 + n / 2 * (x * x + y * y);
    return {draw(w, s, {k}) {
      const e1 = s(1), e3 = ease(s(3)), n = l * e3, c = 2 / (2 + n), low = loss(c, c, n), A = Math.sqrt(2 * mix(2.1, 1.25, e3) / (2 + n)), B = Math.min(1.95, Math.sqrt(2 * 1.15 / Math.max(.01, n))), z = (x, y) => loss(x, y, n) * H, on = (x, y, d = 0) => [x, y, z(x, y) + d];
      w.grid({x: [-.6, 2.9], y: [-.6, 2.9], step: .5, z: 0}); w.axes({x: [-.6, 3.05, 'x₁'], y: [-.6, 3.05, 'x₂']});
      const at = (a, b) => { const x = c + a / r2 + b / r2, y = c + a / r2 - b / r2; return [x, y, z(x, y)]; };
      w.skin((p, q) => at(mix(-A, A, p), mix(-B, B, q)), {n: [32, 32], c: 'b', c2: 'p', lo: low * H, hi: (low + mix(3, 2.4, e3)) * H, o: mix(.8, .6, e3), wire: 4, tip: 'Độ cao là loss'});
      const q0 = [2.38, -.38, .015], q1 = [-.38, 2.38, .015]; w.rod(q0, q1, .02, 'g', {o: 1 - .5 * e3, tip: 'Mọi điểm có $x_1+x_2=2$'});
      if (s(2)) { const R = r2 * ease(s(2)); w.line(seq(33, i => { const t = mix(-.42, 1.99, i / 32); return [R * Math.cos(t), R * Math.sin(t), .02]; }), 'd', {r: .014, o: 1 - .5 * e3}); w.rod([0, 0, .02], [R / r2, R / r2, .02], .016, 'd', {o: 1 - .5 * e3}); if (s(2) > .9) { w.ball([1, 1, .04], .07, 'g', {tip: 'Nghiệm ngắn nhất, dài $\\sqrt2$'}); if (k === 2) w.text([1, 1, .04], '(1; 1)', {c: 'g', w: 700, dy: -14, dx: 20}); } }
      w.ball([0, 0, .02], .05, 't', {tip: 'Gốc: mọi hệ số bằng 0'}); if (k < 3) w.text([0, 0, 0], '0', {c: 'd', dy: 16, dx: -6});
      // Ba viên bi: lăn xuống lòng máng, rồi trượt dọc máng khi nó cong lên.
      S.forEach((a, i) => { let p = a.map((x, j) => mix(x, end[i][j], ease(e1))); if (e3) { const along = (end[i][0] - end[i][1]) / r2 * (1 - ease(part(s(3), .1, 1))), lim = B * .92, b = clamp(along, -lim, lim); p = [c + b / r2, c - b / r2]; } const g = on(...p, .09); if (i || k > 0) w.ball(g, .09, 'o', {tip: `Loss ở đây là $${NM(loss(...p, n), 3)}$`}); else w.grip('drop', g, {r: .11, c: 'o', label: 'Chỗ thả một viên bi', val: `(${N(a[0], 1)}; ${N(a[1], 1)})`}); });
      if (s(3) > .9) { const t = on(m, m); w.dash([m, m, .02], t, 'o', {r: .012, gap: .1}); w.text([m, m, 0], `(${N(m)}; ${N(m)})`, {c: 'o', w: 700, dy: 16, dx: -26}); if (k >= 3) w.grip('low', [m, m, .03], {r: .085, c: 'o', move: [1, 1, 0], label: 'Kéo đáy mới', val: 'λ = ' + N(l)}); }
      if (s(4)) { const a = [1, 1, .03], b = [m, m, .03]; w.arrow(a, w.lerp(a, b, ease(s(4)) * .9), 'r', {r: .025, tip: `Dự đoán tụt từ 2 xuống $${NM(2 * m)}$`}); }
      if (k === 0) w.hud(200, 290, 'độ cao: loss của từng cặp hệ số', {c: 'd', z: 12}); if (k >= 3) w.hud(200, 290, `dự đoán ${N(2 * m)}, đích 2`, {c: 'o', w: 700});
    }};
  },
  say({k, u, v}) { const d = (2 - u.b[0] - u.b[1]) / 2, l = +v.l; return k < 3 ? `Bi của bạn thả ở $(${NM(u.b[0], 1)};\\,${NM(u.b[1], 1)})$ và dừng ở $(${NM(u.b[0] + d)};\\,${NM(u.b[1] + d)})$. Thả chỗ khác thì dừng chỗ khác.` : `Với $\\lambda=${NM(l)}$, thả đâu cũng về $(${NM(2 / (2 + l))};\\,${NM(2 / (2 + l))})$.`; },
  grab: {
    drop(p, {u}) { u.b = [clamp(near(p[0], .1), -.4, 2.3), clamp(near(p[1], .1), -.4, 2.3)]; const t = u.b[0] + u.b[1]; if (t > 3.6) u.b = u.b.map(x => x * 3.6 / t); if (t < .3) u.b = u.b.map(x => x + (.3 - t) / 2); if (Math.abs(u.b[0] - u.b[1]) > 2.4) { const c = (u.b[0] + u.b[1]) / 2, g = Math.sign(u.b[0] - u.b[1]) * 1.2; u.b = [c + g, c - g]; } },
    low(p, {set}) { set('l', clamp(2 / clamp((p[0] + p[1]) / 2, .05, 1) - 2, .25, 8)); }
  }
};

/* CA2. Bát loss, một con đường bị rào lại trên sườn. */
SPACE.ca2path = {
  view: {at: [.05, -.05, .5], span: 3.7, yaw: 4, pitch: 46, floor: -.03},
  own: () => ({d: .8}),
  make(v, u) {
    const c = +v.c, h = c / 2, H = .5, f = (x, y) => x * x + y * y, z = (x, y) => f(x, y) * H, zero = Math.abs(c) < 1e-9, pt = (a, b) => `(${NM(a)};\\,${NM(b)})`, lim = Math.sqrt(1.62 ** 2 - c * c / 2) / Math.SQRT2 - .08, d0 = clamp(u.d, -lim, lim), x0 = h + d0, y0 = h - d0, stay = Math.abs(d0) < .05;
    return {
      caps: [`Loss là $x^2+y^2$, đáy ở gốc. Nhưng ta bị buộc phải đi trên đường $x+y=${NM(c)}$.`,
        `Bóng bắt đầu ở $${pt(x0, y0)}$, nơi loss bằng $${NM(f(x0, y0))}$. Nó chỉ được trượt dọc theo đường.`,
        stay ? 'Bạn đặt bóng ở đúng chỗ thấp nhất của con đường. Dốc còn đó nhưng không còn phần nào dọc theo đường.' : `Dốc xuống nhất là hướng $-\\nabla f=${pt(-2 * x0, -2 * y0)}$. Một phần của nó nằm dọc theo đường, nên bóng còn trượt được.`,
        zero ? 'Bóng dừng ở $(0;\\,0)$. Đường này đi qua đúng đáy bát, nên gradient bằng 0.' : `Bóng dừng ở $${pt(h, h)}$. Gradient là $${pt(c, c)}$, khác 0, nhưng vuông góc với đường.`,
        zero ? 'Ràng buộc chẳng phải giữ gì cả: $\\nabla f+\\lambda(1,1)=0$ với $\\lambda=0$.' : `Sườn dốc kéo bóng, ràng buộc giữ lại bằng một lực vừa khít: $\\nabla f+\\lambda(1,1)=0$ với $\\lambda=${NM(-c)}$.`,
        zero ? 'Bỏ ràng buộc, bóng vẫn nằm yên. Nó đã ở đáy từ trước.' : 'Bỏ ràng buộc, bóng lăn tiếp về gốc. Tới đó gradient mới bằng 0.'],
      draw(w, s, {k}) {
        const R = 1.62, off = c / Math.SQRT2, T = Math.sqrt(R * R - off * off) / Math.SQRT2, at = d => [h + d, h - d], up = (x, y, g = 0) => [x, y, z(x, y) + g], e3 = ease(s(3)), e5 = ease(s(5));
        w.skin((a, b) => { const t = a * 2 * Math.PI, r = b * R; return up(r * Math.cos(t), r * Math.sin(t)); }, {n: [48, 16], c: 'b', c2: 'p', lo: 0, hi: 1.35, o: .92, wire: 4});
        const top = R * R * H + .06, fade = 1 - e5; if (fade > .02) { const a = at(-T), b = at(T); w.skin((p, q) => { const [x, y] = at(mix(-T, T, p)), lo = z(x, y); return [x, y, mix(lo, top, q * ease(clamp(.25 + s(1), 0, 1)))]; }, {n: [28, 1], wire: 0, c: 'g', o: .3 * fade}); w.line(seq(29, i => up(...at(mix(-T, T, i / 28)), .02)), 'g', {r: .022, o: fade}); }
        w.ball(up(0, 0, .03), .05, 't', {tip: 'Đáy bát: gradient bằng 0'});
        const d = mix(d0, 0, e3), [bx, by] = at(d).map(x => x * (1 - e5)), B = up(bx, by, .1), n = Math.hypot(bx, by), g = q => [B[0] - bx * q, B[1] - by * q, B[2] + .03];
        const down = ease(s(2)); if (down && n > .06) { w.arrow(g(0), g(mix(.72, .98, e3) * down), 'r', {r: .03, tip: `Hướng dốc xuống $-\\nabla f=${pt(-2 * bx, -2 * by)}$`}); }
        // Phần của dốc nằm dọc theo đường: còn thì bóng còn trượt.
        if (k === 2 && down && Math.abs(d) > .06) w.arrow(g(0), w.add(g(0), [-d * .72 * down, d * .72 * down, 0]), 'o', {r: .022, tip: 'Phần dốc nằm dọc theo đường'});
        const hold = ease(s(4)) * fade; if (hold > .05 && !zero) w.arrow(g(0), g(-.98 * hold), 'g', {r: .03, tip: `Lực giữ của ràng buộc, độ lớn theo $|\\lambda|=${NM(c)}$`});
        if (k >= 1 && k <= 2) w.grip('ball', B, {r: .11, c: 'o', move: [1, -1, 0], label: 'Bóng trên con đường', val: `(${N(x0)}; ${N(y0)})`}); else w.ball(B, .11, 'o', {tip: `Loss ở đây là $${NM(f(bx, by))}$`});
        if (k < 5) { const q = at(T); w.grip('road', [q[0], q[1], top + .04], {r: .085, c: 'g', move: [1, 1, 0], label: 'Dời con đường', val: `x + y = ${N(c)}`}); w.text([q[0], q[1], top], `x + y = ${N(c)}`, {c: 'g', w: 700, dy: 22, dx: 4}); }
        if (k === 0) w.text(up(0, 0), 'đáy', {dy: 20}); if (k >= 2) w.hud(200, 290, ['', '', 'đỏ: dốc xuống · cam: phần dọc đường', 'đỏ: dốc xuống, vuông góc với đường', zero ? 'không có lực nào phải giữ' : 'đỏ: dốc kéo · xanh lá: ràng buộc giữ', 'hết ràng buộc'][k], {c: 'd', z: 12});
      }
    };
  },
  say({k, v}) { return k < 3 ? 'Kéo quả bóng dọc con đường, hoặc dời cả con đường lại gần hay ra xa đáy.' : +v.c < .05 ? 'Con đường đi qua đáy, nên ràng buộc không phải giữ gì.' : `Con đường cách gốc $${NM(+v.c / Math.SQRT2)}$, nhân tử là $\\lambda=${NM(-v.c)}$. Dời đường ra xa thì lực giữ lớn lên.`; },
  grab: {
    ball(p, {u, v}) { const c = +v.c, T = Math.sqrt(1.62 ** 2 - c * c / 2) / Math.SQRT2 - .08; u.d = clamp(near((p[0] - p[1]) / 2, .05), -T, T); },
    road(p, {u, set}) { const c = clamp(p[0] + p[1], 0, 1.6), T = Math.sqrt(1.62 ** 2 - c * c / 2) / Math.SQRT2 - .08; u.d = clamp(u.d, -T, T); set('c', c); }
  }
};

/* PB3. Đồi mật độ chung: ngang là Y, chiều sâu là X. Con dao dời theo chiều sâu. */
SPACE.pb3slice = {
  view: {at: [.12, .02, .6], span: 4.05, yaw: 21, pitch: 25, floor: -.02},
  make(v) {
    const x = +v.x, r = +v.r, sd = Math.sqrt(1 - r * r), phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), cond = (y, a) => phi((y - r * a) / sd) / sd, f = (y, a) => phi(a) * cond(y, a), Z = 3.2, S = .5, D = .56, ref = Math.abs(x) < .05 ? 1.5 : 0;
    return {draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = ease(s(4)), Y = 3.3, X = 2.7, yb = x * D;
      w.grid({x: [-Y * S, Y * S], y: [-X * D, X * D], step: 1 * S, z: 0}); w.axes({at: [-Y * S, -X * D, 0], x: [-Y * S, Y * S - .1, 'Y'], y: [-X * D, X * D + .15, 'X']});
      const hill = (lo, hi, o) => { if (hi - lo > .02 && o > .02) w.skin((p, q) => { const a = mix(lo, hi, q), y = r * a + sd * Math.sqrt(Math.max(0, 7.6 - a * a)) * mix(-1, 1, p); return [y * S, a * D, f(y, a) * Z + .005]; }, {n: [44, Math.max(4, Math.round((hi - lo) * 8))], c: 'b', c2: 'p', lo: 0, hi: .2 * Z, o, wire: 4}); };
      if (!e2) hill(-X, X, 1 - .25 * e1); else { hill(-X, x, mix(.75, .22, e2) - .1 * e3); hill(x, X, .75 - .35 * e3); }
      if (e1 && e2 < .98) w.box([0, yb, .5 * Z * .2], [2 * Y * S, .1 * D, Z * .22], 'o', {o: .4 * e1 * (1 - e2), tip: `Dải rộng $0{,}1$, xác suất khoảng $${NM(phi(x) * .1, 4)}$`});
      const cut = (a, g, c, o, tip) => { const top = y => f(y, a) * Z * g + .008; w.skin((p, q) => { const y = mix(-Y, Y, p); return [y * S, a * D, top(y) * q]; }, {n: [48, 1], wire: 0, c, o: .5 * o, tip}); w.line(seq(49, i => { const y = mix(-Y, Y, i / 48); return [y * S, a * D, top(y)]; }), c, {r: .022, o}); };
      const g = mix(1, 1 / phi(x), e3), area = mix(phi(x), 1, e3);
      const ruler = (a, c, o) => { const z = cond(r * a + sd, a) * Z, m = r * a, l = [(m - sd) * S, a * D, z], h = [(m + sd) * S, a * D, z]; w.rod(l, h, .018, c, {o, tip: `Hai phía tâm, mỗi phía một độ lệch chuẩn $${NM(sd)}$`}); w.ball(l, .035, c, {o}); w.ball(h, .035, c, {o}); };
      if (e4) { cut(ref, mix(1, 1 / phi(ref), e4), 'g', e4, `Lát ở $X=${NM(ref)}$ sau khi phóng`); if (e4 > .9) { ruler(ref, 'g', 1); ruler(x, 'o', 1); } }
      if (e2) cut(x, g, 'o', e2, `Lát cắt ở $X=${NM(x)}$, diện tích $${NM(area, 3)}$`);
      const kx = (Y + .25) * S; w.rod([kx, -X * D, .02], [kx, X * D, .02], .012, 'd'); w.grip('knife', [kx, yb, .05], {r: .1, c: 'o', move: 'y', label: 'Chỗ cắt', val: 'X = ' + N(x)}); w.text([kx, yb, .05], `X = ${N(x)}`, {c: 'o', w: 700, dx: 12, a: 'start', dy: 4});
      if (k >= 4) w.hud(130, 290, `hai lát cùng rộng, σ = ${N(sd)}`, {w: 700}); else if (e2) w.hud(130, 290, `diện tích lát cắt: ${N(area, 3)}`, {c: 'o', w: 700});
    }};
  },
  say({v}) { const x = +v.x, r = +v.r; return `Đang cắt ở $X=${NM(x)}$. Biết vậy, tâm của $Y$ nằm ở $${NM(r * x)}$ và độ lệch chuẩn là $${NM(Math.sqrt(1 - r * r))}$. Dời dao ra vào, chỉ tâm chạy.`; },
  grab: {knife(p, {set}) { set('x', clamp(p[1] / .56, -2, 2)); }}
};

/* IT7. Mỗi hàng là một độ mịn, càng xa càng mịn. Khối cao bằng số bit để ghi ô ấy. */
const cdf = z => { const a = Math.abs(z) / Math.SQRT2, t = 1 / (1 + .3275911 * a), e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-a * a); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
SPACE.it7halve = {
  view: ({v}) => ({at: [.28, .05, v.d === 'half' ? .5 : .75], span: v.d === 'half' ? 4.15 : 4.25, yaw: -30, pitch: 25, floor: -.02}),
  own: () => ({r: 3}),
  make(v) {
    const d = v.d, norm = d === 'norm', len = d === 'half' ? .5 : 1, h = norm ? Math.log2(2 * Math.PI * Math.E) / 2 : Math.log2(len), wide = norm ? .31 : 1.9, B = norm ? .165 : .43, D = .62, Yr = k => (k - 2) * D, pcell = (a, w) => norm ? cdf(a + w) - cdf(a) : w / len;
    const all = k => { const w = 2 ** -k; return norm ? seq(Math.round(12 / w), i => [-6 + i * w, w]) : seq(Math.round(len / w), i => [i * w - len / 2, w]); }, row = k => all(k).filter(([a, w]) => !norm || Math.abs(a + w / 2) < 2.5), H = k => k ? -sum(all(k).map(([a, w]) => { const p = pcell(a, w); return p > 1e-15 ? p * Math.log2(p) : 0; })) : h;
    const rows = [0, 1, 2, 3, 4].map(k => ({k, H: H(k), cells: k ? row(k).map(([a, w]) => ({a, w, b: -Math.log2(pcell(a, w))})) : []}));
    return {
      rows,
      draw(w, s, {k, u}) {
        const post = 1.3; w.grid({x: [-1, 1.6], y: [-1.6, 1.5], step: .52, z: 0});
        rows.slice(1).forEach(({k: r, H: bits, cells}) => { const e = r === 1 ? 1 : ease(s(r - 1)); if (!e) return; const go = part(e, 0, .55), rise = part(e, .5, 1), y = mix(Yr(r - 1), Yr(r), go), me = u.r === r;
          // Mỗi ô mới tách ra từ nửa ô cũ, lùi ra xa rồi cao thêm một bit.
          cells.forEach((c, i) => { const ht = Math.max(.02, (r === 1 ? c.b : c.b - 1 + rise) * B), gap = Math.min(.05, c.w * wide * .16) * (r === 1 ? 1 : go); w.box([(c.a + c.w / 2) * wide - .05, y, ht / 2], [c.w * wide - gap, D * .62, ht], me ? 'o' : 'b', {tip: `Ô rộng $1/${2 ** r}$, xác suất $${NM(pcell(c.a, c.w), 3)}$: cần $${NM(c.b)}$ bit`}); });
          const ph = Math.max(.02, (r === 1 ? bits : mix(rows[r - 1].H, bits, rise)) * B); w.box([post, y, ph / 2], [.22, D * .9, ph], 'g', {tip: `Trung bình $${NM(bits)}$ bit cho mỗi số`}); if (rise > .5 || r === 1) w.text([post, y, ph], `${N(bits)} bit`, {c: 'g', w: 700, a: 'start', dx: 14, dy: -2}); });
        const e = ease(s(4)); if (e) { const z = h * B * e; w.box([post, Yr(0), z / 2], [.22, D * .9, Math.max(.02, Math.abs(z))], h < 0 ? 'r' : 'g', {tip: `$h=${NM(h, 3)}$ bit, đọc ở ô rộng 1`}); w.text([post, Yr(0), h < 0 ? z : Math.max(z, 0)], 'h = ' + N(h), {c: h < 0 ? 'r' : 'g', w: 700, a: 'start', dx: 14, dy: h < 0 ? 4 : -2, o: e});
          const P = rows.flatMap(({k: r, H: z}) => [[post - .13, Yr(r) - D / 2, z * B + .012], [post - .13, Yr(r) + D / 2, z * B + .012]]); w.line(P, 't', {r: .014, o: e}); }
        const last = Math.min(4, k + 1), lx = -1.12; w.rod([lx, Yr(1), .02], [lx, Yr(4), .02], .012, 'd'); w.grip('row', [lx, Yr(u.r), .05], {r: .09, c: 'o', move: 'y', label: 'Chọn độ mịn', val: `ô rộng 1/${2 ** u.r}`}); w.text([lx, Yr(u.r), .05], `ô 1/${2 ** u.r}`, {c: 'o', w: 700, a: 'end', dx: -9, dy: 5});
        if (u.r > last) w.box([-.05, Yr(u.r), .005], [norm ? 1.8 : wide * len, D * .62, .01], 'o', {o: .35});
        w.hud(200, 290, k < 4 ? 'càng xa: ô càng nhỏ · cao: số bit' : 'mỗi bậc cao chừng 1 bit', {c: 'd', z: 12});
      }
    };
  },
  say({k, u, v}) { const R = SPACE.it7halve.make(v).rows[u.r]; if (u.r > k + 1) return `Hàng ô rộng $1/${2 ** u.r}$ chưa được chia tới. Bạn đoán nó cần mấy bit?`; return `Ở ô rộng $1/${2 ** u.r}$: cần $${NM(R.H)}$ bit, trong đó $${u.r}$ bit là giá của độ mịn. Phần của riêng phân phối là $${NM(R.H - u.r)}$.`; },
  grab: {row(p, {u}) { u.r = clamp(Math.round(p[1] / .62 + 2), 1, 4); }}
};

/* IT8. Mỗi câu là một ống chạy ra xa theo thứ tự chữ. Ống dày là câu hay gặp. */
SPACE.it8echo = {
  view: {at: [.1, .1, .62], span: 4.8, yaw: 58, pitch: 23, floor: -.32},
  own: () => ({t: 4}),
  make(v, u) {
    const q = +v.s, l2 = Math.log(2), H1 = q > .9999 ? 0 : -(q * Math.log(q) + (1 - q) * Math.log(1 - q)), Y = t => -1.75 + t * .62, dx = [0, .5, 0, .26, 0, .13], dz = [.5, 0, .25, 0, .125, 0];
    const lv = seq(7, t => seq(2 ** t, i => { let p = t ? .5 : 1, x = 0, z = 1.15; for (let j = 0; j < t; j++) { const b = (i >> j) & 1 ? 1 : -1; x += b * dx[j]; z -= b * dz[j]; if (j) p *= ((i >> j) & 1) === ((i >> (j - 1)) & 1) ? q : 1 - q; } return {i, p, at: [x, Y(t), z]}; }));
    const name = (i, t) => seq(t, j => (i >> j) & 1 ? 'S' : 'N').join('');
    return {
      H1, l2,
      draw(w, s, {k}) {
        const on = t => t === 1 ? 1 : t <= 3 ? clamp(s(2) * 2 - (t - 2), 0, 1) : clamp(s(3) * 3 - (t - 4), 0, 1);
        w.ball(lv[0][0].at, .1, 't', {tip: 'Trước chữ đầu tiên'});
        for (let t = 1; t <= 6; t++) { const g = ease(on(t)); if (!g) continue; lv[t].forEach(n => { if (n.p < 1e-6) return; const a = lv[t - 1][n.i & (2 ** (t - 1) - 1)].at, b = w.lerp(a, n.at, g), r = Math.max(.007, Math.sqrt(n.p) * .1), tail = (n.i >> (t - 1)) & 1; w.rod(a, b, r, tail ? 'o' : 'b', {tip: `Câu ${name(n.i, t)} (N: ngửa, S: sấp), xác suất $${NM(n.p, 4)}$`}); if (n.p > .02 || t === 6) w.ball(b, r * 1.25, tail ? 'o' : 'b'); }); }
        // Hai cột luôn bằng nhau: nhìn riêng từng vị trí.
        const bx = 1.5; seq(6, i => { const g = i ? ease(clamp(s(1) * 3 - i * .4, 0, 1)) : 1, y = Y(i + 1); if (!g) return; [['b', 0, 'ngửa'], ['o', .2, 'sấp']].forEach(([c, x, m]) => w.box([bx + x, y, -.3 + .2 * g], [.18, .3, .4 * g], c, {tip: `Riêng vị trí ${i + 1}: ${m} $\\tfrac12$`})); });
        w.text([bx, Y(1) - .3, -.3], 'từng vị trí', {c: 'd', z: 12, dy: 17, dx: -22}); w.text(lv[1][0].at, 'ngửa', {c: 'b', dy: -14, o: k < 2 ? 1 : 0}); w.text(lv[1][1].at, 'sấp', {c: 'o', dy: 22, o: k < 2 ? 1 : 0});
        // Cánh cổng để dừng ở một vị trí.
        const y = Y(u.t), a = 1.12, z0 = -.3, z1 = 2.18, gx = 1.86; if (k >= 1) { w.line([[-a, y, z0], [-a, y, z1], [a, y, z1], [a, y, z0]], 'g', {r: .014}); w.rod([gx, y, z0], [-a, y, z0], .012, 'g'); }
        w.rod([gx, Y(1), z0], [gx, Y(6), z0], .012, 'd'); w.grip('gate', [gx, y, z0], {r: .09, c: 'g', move: 'y', label: 'Dừng ở vị trí', val: 'chữ thứ ' + u.t}); w.text([gx, y, z0], `chữ ${u.t}`, {c: 'g', w: 700, dy: 21, dx: 6});
        if (k >= 4) w.hud(294, 290, `cả câu ${N(l2 + 5 * H1, 3)} · cộng rời ${N(6 * l2, 3)}`, {w: 700}); else w.hud(294, 290, k < 2 ? 'càng xa: chữ càng về sau' : 'ống dày: câu hay gặp', {c: 'd', z: 12});
      }
    };
  },
  say({u, v}) { const f = SPACE.it8echo.make(v, u); return u.t === 1 ? 'Chữ thứ nhất: chưa biết gì, entropy là $0{,}693$ nat.' : `Đứng riêng ở chữ thứ ${u.t}: ngửa và sấp ngang nhau, $0{,}693$ nat. Đã đọc các chữ trước rồi thì chữ này chỉ còn $${NM(f.H1, 3)}$ nat mới.`; },
  grab: {gate(p, {u}) { u.t = clamp(Math.round((p[1] + 1.75) / .62), 1, 6); }}
};

/* OP1. Địa hình của thời gian chờ: ngang là độ cong, chiều sâu là β, cao là số bước. */
const wait = (a, b) => { const t = 1 + b - a, D = t * t - 4 * b, r = D < 0 ? Math.sqrt(b) : (Math.abs(t) + Math.sqrt(D)) / 2; return r < 1e-9 ? 1 : Math.log(100) / -Math.log(r); };
SPACE.op1wait = {
  view: {at: [0, -.1, .5], span: 4.7, yaw: 33, pitch: 35, floor: -.02},
  make(v) {
    const b = +v.b, X = l => (l + 1.85) * 1.12, Y = d => (d - 1) * 1.45, Z = n => (Math.log10(Math.max(6, n)) - .7) * .52, dep = q => -Math.log10(1 - q), A = [.1, .001], nm = ['vách dốc', 'lòng khe'], col = ['o', 'g'], n = z => N(Math.round(z));
    return {draw(w, s, {k}) {
      const far = 2.02 * ease(s(1)), pos = [b * ease(s(3)), b * ease(s(2))], z = (l, d) => Z(wait(10 ** l, 1 - 10 ** -d));
      w.grid({x: [X(-3.3), X(-.4)], y: [Y(0), Y(2.02)], step: .5, z: 0});
      const skirt = seq(41, i => { const l = mix(-3.3, -.4, i / 40); return [X(l), Y(0), z(l, 0)]; }); w.skin((p, q) => { const l = mix(-3.3, -.4, p); return [X(l), Y(0), z(l, 0) * q]; }, {n: [40, 1], wire: 0, c: 'b', o: .3}); w.line(skirt, 'b', {r: .02, tip: 'Không momentum: độ cong càng nhỏ, chờ càng lâu'});
      if (far > .02) w.skin((p, q) => { const l = mix(-3.3, -.4, p), d = q * far; return [X(l), Y(d), z(l, d)]; }, {n: [44, 48], c: 'b', c2: 'p', lo: .2, hi: 1.7, o: .82, wire: 4});
      A.forEach((a, i) => { const l = Math.log10(a), d = dep(pos[i]), P = [X(l), Y(d), z(l, d) + .08];
        if (far > .02) w.line(seq(41, j => { const e = j / 40 * far; return [X(l), Y(e), z(l, e) + .015]; }), col[i], {r: .018, o: .8});
        w.ball(P, .095, col[i], {tip: `${nm[i]}, $\\beta=${NM(pos[i])}$: chờ $${NM(Math.round(wait(a, pos[i])))}$ bước`}); w.dash([P[0], P[1], .01], P, col[i], {r: .01, gap: .12}); w.text(P, k < 1 ? nm[i] : n(wait(a, pos[i])), {c: col[i], w: 700, dy: -14}); });
      w.text([X(-3), Y(0), 0], 'thoải', {c: 'g', dy: 16, z: 12}); w.text([X(-1), Y(0), 0], 'dốc', {c: 'o', dy: 16, z: 12});
      const gx = X(-.4) + .22, gy = Y(dep(b)); w.rod([gx, Y(0), .02], [gx, Y(2), .02], .012, 'd'); w.grip('beta', [gx, gy, .05], {r: .095, c: 'r', move: 'y', label: 'Trí nhớ β', val: 'β = ' + N(b)}); w.text([gx, gy, .05], `β = ${N(b)}`, {c: 'r', w: 700, a: 'start', dx: 11, dy: 5});
      if (k >= 1) w.sheet([X(-3.3), gy, .01], [gx - X(-3.3), 0, 0], [0, 0, 1.75], 'r', {o: .1 * s(1)});
      w.hud(124, 291, k < 4 ? 'cao: chờ lâu · càng xa: nhớ càng lâu' : `cả khe phải chờ ${n(Math.max(...A.map(a => wait(a, b))))} bước`, k < 4 ? {c: 'd', z: 12} : {w: 700});
    }};
  },
  say({v}) { const b = +v.b, a = wait(.1, b), c = wait(.001, b); return `Với $\\beta=${NM(b)}$: vách dốc chờ ${N(Math.round(a))} bước, lòng khe chờ ${N(Math.round(c))} bước. ${Math.abs(a / c - 1) < .02 ? 'Hai hướng giờ chậm như nhau.' : 'Lòng khe là chỗ bắt ta đợi.'}`; },
  grab: {beta(p, {set}) { set('b', clamp(1 - 10 ** -clamp(p[1] / 1.45 + 1, 0, 2), 0, .99)); }}
};

/* BP1. Ngang là tầng, chiều sâu là thời gian. Mỗi thanh là khoảng đời của một kết quả trong bộ nhớ. */
const life = v => {
  const n = 64, all = v === 'all', g = all ? 1 : +v, keep = [], redo = []; let t = n;
  if (all) { seq(n, i => keep.push([i, i + 1, n + 2 * (n - i)])); t = 3 * n; }
  else for (let j = n / g - 1; j >= 0; j--) { const t0 = t, a = j * g; seq(g, i => redo.push([a + i, t0 + i + 1, t0 + g + 2 * (g - i)])); t += 3 * g; keep.push([a, a + 1, t]); }
  return {keep, redo, end: t, all, g, m: n / g, count: x => [...keep, ...redo].filter(b => x >= b[1] && x < b[2]).length, first: all ? n + 32 : n + g, peak: all ? n : n / g + g};
};
SPACE.bp1ckpt = {
  view: {at: [-.1, -.2, .1], span: 4.4, yaw: -18, pitch: 40, floor: -.03},
  own: () => ({q: 170}),
  make(v, u) {
    const f = life(v.s), X = l => -1.7 + l / 64 * 2.7, Y = t => -1.45 + t / 256 * 3, Z = c => c * .021, wx = 1.35, now = [12, 64, f.first, 160, f.end];
    // Đầu đọc: lượt đi, tính lại, lượt về.
    const head = t => { if (t <= 64) return [t, 'b']; if (f.all) return [64 - (t - 64) / 2, 'r']; const j = Math.floor((t - 64 - 1e-6) / (3 * f.g)), r = t - 64 - j * 3 * f.g, a = 64 - (j + 1) * f.g; return r <= f.g ? [a + r, 'b'] : [a + f.g - (r - f.g) / 2, 'r']; };
    return {f, draw(w, s, {k}) {
      const t = stage(now.map(z => [z]), s)[0], bw = 2.7 / 64;
      w.box([X(32), Y(128), -.015], [2.8, 3.05, .02], 's3');
      const bar = ([l, a, b], c, h, tip) => { if (a >= t) return; const e = Math.min(b, t); w.box([X(l + .5), (Y(a) + Y(e)) / 2, h / 2], [c === 'o' ? bw * 1.5 : bw * .8, Math.max(.01, Y(e) - Y(a)), h], c, {tip}); };
      f.redo.forEach(b => bar(b, 'b', .07, `Tầng ${b[0] + 1}, tính lại rồi giữ tới khi lượt về dùng xong`)); f.keep.forEach(b => bar(b, f.all ? 'b' : 'o', f.all ? .07 : .12, f.all ? `Tầng ${b[0] + 1}, nằm chờ $${b[2] - b[1]}$ nhịp` : `Mốc ở tầng ${b[0] + 1}, nằm chờ $${b[2] - b[1]}$ nhịp`));
      const [l, c] = head(Math.max(.01, t)); if (k < 4) w.ball([X(l), Y(t), .17], .085, c === 'r' ? 'r' : 't', {tip: c === 'r' ? 'Lượt về đang ở đây' : t <= 64 ? 'Lượt đi đang ở đây' : 'Đang tính lại đoạn này'});
      // Bức tường ghi số kết quả đang giữ.
      const m = Math.max(2, Math.round(t / 1.5)), P = seq(m + 1, i => { const q = t * i / m; return [wx, Y(q), Z(f.count(Math.min(q, f.end - .01)))]; }); w.skin((p, q) => { const z = P[Math.round(p * m)]; return [z[0], z[1], z[2] * q]; }, {n: [m, 1], wire: 0, c: 'g', o: .42}); w.line(P, 'g', {r: .018}); w.rod([wx, Y(0), 0], [wx, Y(256), 0], .012, 'd');
      if (k >= 1) { const pk = f.all ? [64, 64] : k === 1 ? [64, f.m] : [f.first, f.peak], o = s(k === 1 ? 1 : f.all ? 1 : 2); w.ball([wx, Y(pk[0]), Z(pk[1])], .055, 'g', {o}); if (k < 4) w.text([wx, Y(pk[0]), Z(pk[1])], (k === 1 && !f.all ? 'giữ ' : 'đỉnh ') + pk[1], {c: 'g', w: 700, dy: -14, dx: -14, o}); }
      w.text([X(0), Y(0), 0], 'tầng 1', {c: 'd', z: 12, dy: 15, dx: 6}); w.text([X(64), Y(0), 0], 'tầng 64', {c: 'd', z: 12, dy: 15});
      w.rod([X(0) - .14, Y(0), .02], [X(0) - .14, Y(64), .02], .02, 'b'); w.text([X(0) - .14, Y(32), .02], 'lượt đi', {c: 'b', z: 12, a: 'end', dx: -8}); if (s(2)) { w.rod([X(0) - .14, Y(66), .02], [X(0) - .14, Y(Math.max(67, t)), .02], .02, 'r'); w.text([X(0) - .14, Y(Math.min(150, t)), .02], 'lượt về', {c: 'r', z: 12, a: 'end', dx: -8, o: s(2)}); }
      if (k === 4 && s(4) > .9) { const q = Math.min(u.q, f.end), n = f.count(q); w.sheet([X(0) - .05, Y(q), 0], [wx - X(0) + .05, 0, 0], [0, 0, .3], 'r', {o: .3}); w.grip('clock', [wx + .16, Y(q), .06], {r: .09, c: 'r', move: 'y', label: 'Dừng đồng hồ', val: `nhịp ${q}, đang giữ ${n}`}); w.text([wx + .16, Y(q), .06], 'giữ ' + n, {c: 'r', w: 700, a: 'start', dx: 10, dy: 12}); }
      w.hud(200, 291, k < 4 ? 'càng xa: càng muộn · tường xanh: đang giữ' : `hết ${f.end} nhịp, đỉnh ${f.peak}`, k < 4 ? {c: 'd', z: 12} : {w: 700});
    }};
  },
  say({k, u, v}) { const f = life(v.s), q = Math.min(u.q, f.end); return k < 4 ? 'Mỗi thanh là một kết quả: bắt đầu khi được tính, kết thúc khi lượt về dùng xong. Một nhịp là công của một tầng ở lượt đi.' : `Ở nhịp ${q}, bộ nhớ đang giữ ${f.count(q)} kết quả. Kéo chấm hồng dọc theo thời gian để dừng ở lúc khác.`; },
  grab: {clock(p, {u, v}) { u.q = clamp(Math.round((p[1] + 1.45) / 3 * 256), 1, life(v.s).end - 1); }}
};

}

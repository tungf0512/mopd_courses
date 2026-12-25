{ const K = ANIM_V5.kit;
/* Policy và reward trong không gian: hai bậc thềm của PPO, vùng tin cậy, tam giác xác suất, mặt nghiêng của hệ số phạt, khối bốn cách giải. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = u => u * u * (3 - 2 * u), minus = x => N(x).replace('-', '−'), one = (list, s) => K.stage(list.map(a => [a]), s)[0], snap = (x, h) => Math.round(Math.round(x / h) * h * 1e6) / 1e6;

/* Chiều sâu là advantage, độ cao là điểm thêm được so với khi tỉ số bằng 1. */
SPACE.ppoclip = {
  view: {at: [.05, -.1, -.45], span: 4.7, yaw: -24, pitch: 34, floor: -1.36},
  own: () => ({m: 1, d: .5}),
  make(v, u) {
    const g = +v.a, A = g * u.m, F = (r, a) => Math.min(r * a, clamp(r, .8, 1.2) * a), rs = [1, 1 + g * .1, 1 + g * .2, 1 + g * .35, 1 + g * u.d], flat = r => g > 0 ? r > 1.2 + 1e-9 : r < .8 - 1e-9;
    const X = r => (r - 1) * 3.9, Y = a => a * 1.15, Z = q => q * 1.95, lo = -1.35, P = (r, a, up = 0) => [X(r), Y(a), Z(F(r, a) - a) + up];
    return {A, rs, flat,
      caps: rs.map((r, i) => `Tỉ số $r=${NM(r)}$ cho mục tiêu $${NM(F(r, A))}$${i ? `, ${F(r, A) - A >= -1e-9 ? 'thêm' : 'mất'} $${NM(Math.abs(F(r, A) - A))}$ so với lúc đầu` : ''}${flat(r) ? '. Đường đã phẳng, không còn lực đẩy.' : '.'}`),
      draw(w, s, {k}) {
        const r = one(rs, s), h = one([.17, .17, .22, .37, .5], s);
        w.sheet([X(.5), Y(-1.3), lo], [X(1.5) - X(.5), 0, 0], [0, Y(2.6), 0], 's3', {o: .7}); w.sheet([X(.8), Y(-1.3), lo + .008], [X(1.2) - X(.8), 0, 0], [0, Y(2.6), 0], 'g', {o: .28, tip: 'Vùng cho phép: tỉ số từ 0,8 tới 1,2'});
        [.8, 1, 1.2].forEach(q => w.text([X(q), Y(-1.3), lo], N(q), {c: q === 1 ? 'd' : 'g', dy: 13})); w.text([X(1.5), Y(-1.3), lo], 'tỉ số', {c: 'd', dy: 13});
        w.skin((a, b) => P(mix(1 - h, 1 + h, a), mix(-1.3, 1.3, b)), {n: [48, 26], c: 'd', c2: 'b', shade: (a, b) => { const q = mix(1 - h, 1 + h, a), z = mix(-1.3, 1.3, b); return (z > 0 ? q > 1.21 : q < .79) ? .02 : .55 + .3 * Math.abs(z); }, wire: 4, o: .96, tip: 'Độ cao: điểm thêm được khi tỉ số rời khỏi 1'});
        w.line([[X(1), Y(-1.3), .012], [X(1), Y(1.3), .012]], 'd', {r: .012});
        w.line(seq(61, i => P(mix(1 - h, 1 + h, i / 60), A, .02)), 't', {r: .024}); w.line([[X(.5) - .18, Y(A), lo + .02], [X(1.5), Y(A), lo + .02]], 'o', {r: .014});
        const p = P(r, A, .13), dead = flat(r); w.dash(p, [p[0], p[1], lo], 'o', {r: .01});
        const tip = `Tỉ số $${NM(r)}$, mục tiêu $${NM(F(r, A))}$, lực đẩy $${dead ? 0 : NM(A)}$`; if (k === 4) w.grip('ratio', p, {r: .14, c: 'o', move: 'x', label: 'Tỉ số mới / cũ', val: N(r), tip}); else w.ball(p, .14, 'o', {tip});
        if (!dead) w.arrow(w.add(p, [0, 0, .24]), w.add(p, [A * .75, 0, .24]), 'g', {r: .035, tip: 'Lực đẩy: dốc của mặt theo chiều tỉ số'}); else if (k) w.text(p, 'hết lực đẩy', {c: 'r', w: 700, dy: -20});
        w.grip('adv', [X(.5) - .18, Y(A), lo + .05], {r: .12, c: 'p', move: 'y', label: 'Advantage', val: N(A)}); w.text([X(.5) - .18, Y(A), lo], `A = ${minus(A)}`, {c: 'p', w: 700, dy: -18, dx: -4});
      }};
  },
  say({k, u, v}) { const m = SPACE.ppoclip.make(v, u); return k < 3 ? 'Đi sang phải là tăng tỉ số, đi ra xa là advantage lớn dần. Kéo núm tím để đổi advantage.' : m.flat(m.rs[k]) ? `Quả bóng đứng trên bậc thềm phẳng: đi thêm cũng không cao lên. ${k === 4 ? 'Kéo nó ngược lại để tìm mép thềm.' : ''}` : 'Chỗ này còn dốc nên vẫn có lực đẩy. Kéo bóng tới lúc mũi tên xanh lá biến mất.'; },
  grab: {
    adv(p, {u, set}) { const a = p[1] / 1.15; u.m = clamp(snap(Math.abs(a), .1), .3, 1.3); set('a', a < 0 ? '-1' : '1'); },
    ratio(p, {u, v}) { u.d = clamp(snap(p[0] / 3.9, .05), -.5, .5) * +v.a; }
  }
};

/* Chiều sâu là điểm xuất phát. Mặt KL thoải dần khi xác suất đã gần chắc. */
SPACE.trust = {
  view: {at: [.05, -.02, .55], span: 4.9, yaw: -24, pitch: 32, floor: -.02},
  make(v) {
    const z0 = +v.z, kl = (z, d) => { const p = K.sig(z), q = K.sig(z + d); return p * Math.log(p / q) + (1 - p) * Math.log((1 - p) / (1 - q)); }, ds = [0, .4, .8, 1.2, 1.6, 2];
    const X = d => (d - 1) * 1.95, Y = z => (2 - z) * .82, H = 4.1, P = (z, d, up = 0) => [X(d), Y(z), kl(z, d) * H + up], edge = z => { let a = 0, b = 2.6; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (kl(z, m) < .1) a = m; else b = m; } return a; };
    return {edge, draw(w, s, {k}) {
      const d = one(ds, s), col = kl(z0, d) > .1 ? 'r' : 'o';
      w.grid({x: [X(0), X(2)], y: [Y(4), Y(0)], step: .39, z: -.035}); [0, 1, 2].forEach(q => w.text([X(q), Y(4), 0], N(q), {c: 'd', dy: 13})); w.text([X(1.5), Y(4), 0], 'dịch logit', {c: 'd', dy: 13});
      if (d > .02) {
        w.skin((a, b) => P(mix(0, 4, b), d * a), {n: [Math.max(4, Math.round(d * 22)), 34], c: 'g', c2: 'r', shade: (a, b) => clamp((kl(mix(0, 4, b), d * a) - .085) / .03, 0, 1), wire: 4, o: .93, tip: 'Độ cao là KL. Xanh lá: còn trong ngưỡng'});
        const line = seq(41, i => i / 10).filter(z => edge(z) <= d).map(z => P(z, edge(z), .015)); if (line.length > 1) w.line(line, 't', {r: .022, tip: 'Mép vùng tin cậy: KL vừa bằng $0{,}1$'});
        w.line(seq(41, i => P(z0, d * i / 40, .02)), 'b', {r: .035});
      }
      w.line([[X(0), Y(z0), .012], [X(2), Y(z0), .012]], 'b', {r: .012, o: .7});
      const p = P(z0, d, .1); w.dash(p, [p[0], p[1], 0], col, {r: .012}); w.ball(p, .13, col, {tip: `Dịch $${NM(d)}$: xác suất $${NM(100 * K.sig(z0), 1)}\\%\\to${NM(100 * K.sig(z0 + d), 1)}\\%$, KL là $${NM(kl(z0, d), 3)}$`}); if (k) w.text(p, `KL ${N(kl(z0, d), 3)}`, {c: col, w: 700, dy: -18});
      w.grip('from', [X(0) - .2, Y(z0), .05], {r: .13, c: 'b', move: 'y', label: 'Điểm xuất phát', val: pc(K.sig(z0))}); w.text([X(0) - .2, Y(z0), 0], N(100 * K.sig(z0), 0) + '%', {c: 'b', w: 700, dy: -16, dx: -4});
      w.hud(270, 291, `xác suất ${pc(K.sig(z0))} → ${pc(K.sig(z0 + d))}`, {c: 'd'});
    }};
  },
  say({k, v}) { const e = SPACE.trust.make(v).edge(+v.z); return k < 2 ? 'Kéo núm xanh lại gần bạn để xuất phát từ xác suất cao hơn.' : e > 2.2 ? 'Từ đây, dịch cả 2 đơn vị vẫn nằm trong phần xanh lá.' : `Từ đây chỉ dịch được khoảng $${NM(e)}$ là chạm mép vùng tin cậy. Đường đậm trên mặt là mép ấy.`; },
  grab: {from(p, {set}) { set('z', 2 - p[1] / .82); }}
};

/* Ba xác suất là ba trục. Tổng bằng 1 nên điểm chỉ đi được trên một tam giác nghiêng. */
SPACE.pgstep = {
  view: {at: [.2, -.35, .98], span: 4.1, yaw: -14, pitch: 17, floor: -.02},
  make(v) {
    let z = [1, .5, 0]; const r = +v.r, H = [K.soft(z)]; for (let i = 0; i < 5; i++) { const p = K.soft(z); z = z.map((a, j) => a + r * .9 * ((j === 1 ? 1 : 0) - p[j])); H.push(K.soft(z)); }
    const S = 2.25, ax = [[-.76, -.5, 0], [0, 0, 1], [.76, -.5, 0]], at = (i, q) => ax[i].map(x => x * q * S), P = p => ax[0].map((_, j) => sum(p.map((q, i) => q * ax[i][j] * S))), name = ['A', 'B', 'C'], bc = r < 0 ? 'r' : 'g';
    return {H, draw(w, s, {k}) {
      const p = K.stage(H, s), q = P(p), O = [0, 0, 0], T = [0, 1, 2].map(i => at(i, 1));
      w.skin((a, b) => w.lerp(w.lerp(T[0], T[2], a), T[1], b), {n: [2, 20], c: 's3', c2: 'p', lo: 0, hi: S * 1.5, wire: 0, o: .36, tip: 'Mọi điểm trên tam giác có $p_A+p_B+p_C=1$'}); w.line([T[0], T[1], T[2], T[0]], 'p', {r: .014});
      [0, 1, 2].forEach(i => { const c = i === 1 ? bc : 'b'; w.rod(O, T[i], .012, 'd'); w.rod(O, at(i, p[i]), .062, c, {tip: `Xác suất của ${name[i]}: $${NM(100 * p[i], 1)}\\%$`}); w.ball(at(i, p[i]), .075, c); });
      w.text(T[0], `A ${pc(p[0])}`, {c: 'b', w: 700, dy: 18, z: 14}); w.text(T[1], `B ${pc(p[1])}`, {c: bc, w: 700, dy: -10, z: 14}); w.text(T[2], `C ${pc(p[2])}`, {c: 'b', w: 700, dy: 18, z: 14});
      const way = trail(H.map(P), s).map(a => w.add(a, [0, -.03, .02])); if (way.length > 1) w.line(way, 'o', {r: .03}); H.forEach((h, i) => { if (i < k) w.ball(w.add(P(h), [0, -.03, .02]), .05, 'o', {tip: `Sau ${i} lần: A $${NM(100 * h[0], 1)}\\%$, B $${NM(100 * h[1], 1)}\\%$, C $${NM(100 * h[2], 1)}\\%$`}); });
      w.dash(q, at(1, p[1]), bc, {r: .011}); w.ball(w.add(q, [0, -.04, .02]), .11, 'o', {tip: 'Policy đang ở đây. Ba đoạn đậm cộng lại bằng $1$'});
      const gx = 2.35, gz = 1; w.rod([gx, -.5, gz - .6], [gx, -.5, gz + .6], .02, 'd'); w.ball([gx, -.5, gz], .045, 'd', {tip: 'Vừa bằng trung bình'}); w.text([gx, -.5, gz + .6], 'tốt hơn', {c: 'g', z: 12, dy: -14}); w.text([gx, -.5, gz - .6], 'kém hơn', {c: 'r', z: 12, dy: 16});
      w.grip('res', [gx, -.5, gz + .6 * r], {r: .12, c: r > 0 ? 'g' : r < 0 ? 'r' : 'd', move: 'z', label: 'Kết quả của B so với trung bình', val: N(r)});
    }};
  },
  say({k, v}) { const m = SPACE.pgstep.make(v), a = m.H[0], b = m.H[k]; return !k ? 'Ba đoạn đậm là ba xác suất. Kéo núm bên phải để đổi kết quả của B.' : +v.r === 0 ? 'Kết quả đúng bằng trung bình nên điểm cam đứng yên.' : `So với lúc đầu: B ${b[1] > a[1] ? 'thêm' : 'mất'} $${NM(100 * Math.abs(b[1] - a[1]), 1)}$ điểm phần trăm, đúng bằng phần A và C ${b[1] > a[1] ? 'mất' : 'nhận'} cộng lại.`; },
  grab: {res(p, {set}) { set('r', (p[2] - 1) / .6); }}
};

/* Chiều sâu là số câu đúng trong nhóm: chín nhóm xếp thành chín hàng. */
SPACE.groupadv = {
  view: ({x, v}) => { const q = ease(clamp((x - 2) * 2, 0, 1)), y = (+v.k - 4) * .5; return {at: [mix(.32, .5, q), mix(y, 0, q), mix(.08, .02, q)], span: mix(4.3, 5.5, q), yaw: -20, pitch: mix(24, 36, q), floor: -1.02}; },
  make(v) {
    const n = +v.k, o = [2, 5, 7, 0, 3, 6, 1, 4], R = k => seq(8, i => o.indexOf(i) < k ? 1 : 0), adv = k => { const m = k / 8, sd = Math.sqrt(m * (1 - m)); return R(k).map(x => sd ? (x - m) / sd : 0); }, X = i => (i - 3.5) * .54, Y = k => (k - 4) * .5, h = .37;
    return {draw(w, s) {
      const r = R(n), a = adv(n), m = n / 8, q = ease(s(2)), y = Y(n), all = ease(clamp(s(3) * 2 - 1, 0, 1));
      if (all) seq(9, k => { if (k === n) return; adv(k).forEach((z, i) => w.box([X(i), Y(k), Math.max(.02, z * h * all) / 2], [.4, .3, Math.max(.02, z * h * all)], !z ? 'l' : z > 0 ? 'g' : 'r', {o: (z > 0 ? .62 : .3) * all, tip: `Nhóm có ${k} câu đúng: câu ${z > 0 ? 'đúng' : z < 0 ? 'sai' : 'nào cũng'} nhận $${NM(z)}$`})); });
      r.forEach((x, i) => { const z = mix(x * .9, a[i] * h, q), c = x ? 'g' : 'r'; w.box([X(i), y, z / 2], [.42, .32, Math.max(.03, Math.abs(z))], c, {tip: `Câu ${i + 1} ${x ? 'đúng' : 'sai'}, advantage $${NM(a[i])}$`}); if (!all) w.text([X(i), y - .16, Math.min(0, z)], x ? 'đúng' : 'sai', {c, dy: 14}); });
      if (s(1) && q < 1) { const top = m * .9 * (1 - q); w.sheet([X(0) - .3, y - .3, top + .006], [mix(0, X(7) - X(0) + .6, s(1)), 0, 0], [0, .6, 0], 'o', {o: .5 * (1 - q), tip: `Trung bình của nhóm: $${NM(m, 3)}$`}); w.text([X(0) - .3, y, top], `TB ${N(m, 3)}`, {c: 'o', w: 700, dy: -10, dx: 8, o: s(1) * (1 - q)}); }
      w.line([[X(0) - .35, y - .18, .004], [X(7) + .35, y - .18, .004]], 'd', {r: .012});
      w.grip('num', [X(7) + .5, y, .02], {r: .12, c: 'b', move: 'y', label: 'Số câu đúng trong nhóm', val: n + ' trên 8'}); w.text([X(7) + .5, y, 0], s(3) ? `${n}/8` : `${n}/8 đúng`, {c: 'b', w: 700, a: 'start', dx: 15, dy: 2});
      if (all) { const g = n && n < 8 ? Math.max(...a) : 0; w.hud(200, 291, g ? `mỗi câu đúng nhận ${N(g)}` : 'nhóm này không có gì để học', {c: g ? 'g' : 'd', w: 700, o: all}); }
    }};
  },
  say({k, v}) { const n = +v.k; return k < 3 ? 'Kéo núm xanh dương ra xa hoặc lại gần để đổi số câu đúng trong nhóm.' : n === 0 || n === 8 ? 'Hàng này phẳng lì. Kéo núm xanh dương sang hàng khác để thấy cột mọc lên.' : 'Mỗi hàng mờ là một nhóm khác, đi ra xa thì số câu đúng tăng dần. Tìm hàng có cột cao nhất.'; },
  grab: {num(p, {set}) { set('k', p[1] / .5 + 4); }}
};

/* Chiều sâu là cỡ reward model. Dải cam luôn đi lên, mặt đất xanh thì quay đầu. */
SPACE.goodhart = {
  view: {at: [.1, -.05, .68], span: 5.25, yaw: -22, pitch: 30, floor: -.02},
  own: () => ({x: 3.9}),
  make(v, u) {
    const n = +v.n, pr = x => 1.35 * Math.sqrt(x), tr = (x, m) => pr(x) - .42 / m * x ** 1.35, xs = [0, .7, 1.4, 2.1, 2.8, 3.5, u.x], top = m => (.675 / (.567 / m)) ** (1 / .85), X = x => (x - 1.95) * 1.12, Y = m => (m - 2.5) * .95, H = .72, G = (x, m, up = 0) => [X(x), Y(m), tr(x, m) * H + up];
    return {tr, top, n,
      caps: xs.map(x => x ? `Tối ưu tới mức $${NM(x)}$: reward model chấm $${NM(pr(x))}$, chất lượng thật là $${NM(tr(x, n))}$.` : 'Chưa tối ưu gì: điểm của reward model và chất lượng thật đều bằng 0.'),
      draw(w, s, {k}) {
        const x = one(xs, s), e = k === 6 ? mix(3.5, 3.9, s(6)) : x, gap = pr(x) - tr(x, n), ln = (f, a, b) => seq(41, i => f(mix(a, b, i / 40)));
        w.grid({x: [X(0), X(3.9)], y: [Y(1), Y(4)], step: .4368}); w.text([X(1.5), Y(1), 0], 'mức tối ưu', {c: 'd', dy: 15});
        if (e > .02) {
          w.skin((a, b) => G(e * a, mix(1, 4, b)), {n: [Math.max(3, Math.round(e * 11)), 26], c: 's3', c2: 'g', lo: -.2, hi: 1.35, wire: 4, o: .95, tip: 'Độ cao: chất lượng thật'});
          const ridge = seq(41, i => 1 + i * .075).filter(m => top(m) <= Math.min(e, 3.88)); if (ridge.length > 1) w.line(ridge.map(m => G(top(m), m, .015)), 't', {r: .024, tip: 'Sống núi: chỗ chất lượng thật cao nhất'});
          [1, 2, 3, 4].forEach(m => w.line(ln(q => [X(q), Y(m), pr(q) * H], 0, e), 'o', {r: .01, o: .4})); w.line(ln(q => [X(q), Y(n), pr(q) * H], 0, e), 'o', {r: .032}); w.line(ln(q => G(q, n, .02), 0, e), 'g', {r: .034});
        }
        const a = [X(x), Y(n), pr(x) * H + .03], b = G(x, n, .09); if (gap > .06) w.dash(a, b, 'r', {r: .016}); w.ball(a, .1, 'o', {tip: `Reward model chấm $${NM(pr(x))}$`});
        const tip = `Chất lượng thật $${NM(tr(x, n))}$`; if (k === 6 && s(6) > .98) w.grip('stop', b, {r: .13, c: 'g', move: 'x', label: 'Chỗ dừng tối ưu', val: N(x), tip}); else w.ball(b, .11, 'g', {tip});
        if (k) { w.text(a, `chấm ${N(pr(x))}`, {c: 'o', w: 700, dy: -14, a: x > 3 ? 'end' : 'middle', dx: x > 3 ? 8 : 0}); if (gap > .35) w.text(b, `thật ${N(tr(x, n))}`, {c: 'g', w: 700, a: 'end', dx: -4, dy: 18}); }
        w.grip('size', [X(0) - .22, Y(n), .05], {r: .12, c: 'p', move: 'y', label: 'Cỡ reward model', val: N(n)}); w.text([X(0) - .22, Y(n), 0], `cỡ ${N(n)}`, {c: 'p', w: 700, dy: 21});
      }};
  },
  say({k, u, v}) { const m = SPACE.goodhart.make(v, u); if (k < 6) return 'Đường cam là điều ta nhìn thấy, mặt xanh lá là chất lượng thật. Kéo núm tím để đổi cỡ reward model.'; const t = m.top(m.n), best = m.tr(Math.min(3.9, t), m.n), now = m.tr(u.x, m.n); return now > best - .012 ? `Dừng ở $${NM(u.x)}$ là vừa đẹp: chất lượng thật đạt $${NM(now)}$, gần như cao nhất.` : `Dừng ở $${NM(u.x)}$ thì chất lượng thật còn $${NM(now)}$. Kéo quả bóng xanh lá để tìm chỗ dừng tốt hơn.`; },
  grab: {
    size(p, {set}) { set('n', p[1] / .95 + 2.5); },
    stop(p, {u}) { u.x = clamp(snap(p[0] / 1.12 + 1.95, .1), .3, 3.9); }
  }
};

/* Mỗi hàng ra xa là gấp đôi số câu. Ngọn đồi là chỗ câu tốt nhất hay rơi vào. */
SPACE.bestofn = {
  view: {at: [.12, -.05, .4], span: 5.75, yaw: -20, pitch: 38, floor: -.02},
  own: () => ({n: 0}),
  make(v, u) {
    const r = K.rng(+v.r * 37 + u.n * 1009), x = seq(16, () => K.gauss(r)), ns = [1, 2, 4, 8, 16], best = n => Math.max(...x.slice(0, n)), phi = a => Math.exp(-a * a / 2) / 2.5066, cdf = a => { const t = 1 / (1 + .2316419 * Math.abs(a)), q = phi(a) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return a > 0 ? 1 - q : q; };
    const den = (a, n) => n * phi(a) * cdf(a) ** (n - 1), X = a => clamp(a, -3, 3.4) * .88 - .15, Y = j => (j - 2) * .86, H = 1.5, P = (a, j, up = 0) => [X(a), Y(j), den(clamp(a, -3, 3.4), 2 ** j) * H + up];
    return {best, caps: ns.map(n => `Với $N=${n}$, câu tốt nhất được $${NM(best(n))}$ điểm và tốn ${n} lượt sinh.`), draw(w, s, {k}) {
      const j = one([0, 1, 2, 3, 4], s), rows = s(k) > .5 || !k ? k : k - 1;
      w.sheet([X(-3), Y(0) - .3, 0], [X(3.4) - X(-3), 0, 0], [0, Y(4) - Y(0) + .5, 0], 's3', {o: .7}); [-2, 0, 2].forEach(a => w.text([X(a), Y(0) - .3, 0], minus(a), {c: 'd', dy: 13})); w.text([X(3.4), Y(0) - .3, 0], 'điểm', {c: 'd', dy: 13, a: 'end'});
      if (j > .02) w.skin((a, b) => P(mix(-3, 3.4, a), j * b), {n: [48, Math.max(2, Math.round(j * 9))], c: 's3', c2: 'b', lo: 0, hi: 1, wire: 0, o: .93, tip: 'Độ cao: câu tốt nhất hay rơi vào điểm nào'});
      seq(rows + 1, i => { w.line(seq(61, q => P(mix(-3, 3.4, q / 60), i, .012)), 'b', {r: i === rows ? .026 : .013}); const n = ns[i], m = best(n); x.slice(0, n).forEach((a, q) => { if (a < m) { const f = i === k && k && q >= n / 2 ? ease(clamp(s(k) * 2 - 1, 0, 1)) : 1; w.ball(P(a, i, .06 + (1 - f) * 1.3), .055, 'd', {o: f, tip: `Câu ${q + 1}: $${NM(a)}$ điểm`}); } }); w.ball(P(m, i, .1), .11, 'g', {tip: `Tốt nhất trong ${n} câu: $${NM(m)}$ điểm`}); w.text([X(3.4), Y(i), 0], `N = ${n}`, {c: i === rows ? 'b' : 'd', w: i === rows ? 700 : 500, a: 'start', dx: 7, dy: 1}); });
      if (rows) w.line(seq(rows + 1, i => P(best(ns[i]), i, .1)), 'g', {r: .025});
      w.box([X(-3) - .32, Y(1), .13], [.26, .26, .26], 'o', {tap: 'again', label: 'Sinh lại 16 câu khác', spin: .4 + u.n * .7}); w.text([X(-3) - .32, Y(1), .13], 'sinh lại', {c: 'o', w: 700, dy: -18});
      w.hud(290, 291, `tốn ${ns[rows]} lượt sinh`, {c: 'd'});
    }};
  },
  say({k, u, v}) { const m = SPACE.bestofn.make(v, u); return k < 4 ? 'Mỗi hàng ra xa gấp đôi số câu. Quả xanh lá là câu được giữ lại. Chạm khối cam để sinh lại.' : `Từ $N=4$ lên $N=16$: lượt sinh gấp 4, còn điểm đi từ $${NM(m.best(4))}$ tới $${NM(m.best(16))}$. Sinh lại vài lần để xem có khi nào khác không.`; },
  press(id, {u}) { u.n++; }
};

/* Độ cao là điểm sau khi trừ phạt. Hệ số phạt làm nghiêng cả mặt phẳng, và bóng lăn tới chỗ cao nhất. */
SPACE.pareto = {
  view: {at: [.05, -.05, .94], span: 4.5, yaw: -30, pitch: 27, floor: -.02},
  own: () => ({x: .55, y: .45}),
  make(v, u) {
    const f = x => Math.sqrt(Math.max(0, 1 - (1 - x) ** 2)), ls = [0, .5, 1, 2, 5], pick = l => 1 - l / Math.hypot(1, l), X = x => (x - .5) * 3.3, Y = y => (y - .5) * 2.7, J = (x, y, l) => y - l * x, Z = (x, y, l) => 1.12 + J(x, y, l) / Math.hypot(1, l) * .95;
    return {f, ls, pick, J, draw(w, s) {
      const l = one(ls, s), x = pick(l), y = f(x), P = (a, b, up = 0) => [X(a), Y(b), Z(a, b, l) + up], cur = z => seq(49, i => { const t = i / 48 * Math.PI / 2; return z(1 - Math.cos(t), Math.sin(t)); });
      const fan = z => (a, b) => { const t = a * Math.PI / 2; return z(mix(1 - Math.cos(t), 1, b), Math.sin(t) * (1 - b)); };
      w.skin(fan((a, b) => [X(a), Y(b), .004]), {n: [32, 1], c: 's3', wire: 0, o: .9}); w.line(cur((a, b) => [X(a), Y(b), .012]), 'd', {r: .012});
      w.arrow([X(0), Y(0), .01], [X(1.12), Y(0), .01], 'd', {r: .014}); w.arrow([X(0), Y(0), .01], [X(0), Y(1.12), .01], 'd', {r: .014}); w.text([X(.8), Y(0), 0], 'vi phạm', {c: 'd', dy: 14}); w.text([X(0), Y(1.12), 0], 'hữu ích', {c: 'd', a: 'end', dx: -4, dy: 4});
      w.skin(fan((a, b) => P(a, b)), {n: [36, 18], c: 's3', c2: 'b', lo: .3, hi: 2.1, wire: 4, o: .9, tip: 'Mặt nghiêng: hữu ích trừ hệ số phạt nhân vi phạm'}); w.line(cur((a, b) => P(a, b, .01)), 'b', {r: .03, tip: 'Biên: những điểm tốt nhất có thể đạt'});
      const p = P(x, y, .13); w.dash(p, [p[0], p[1], 0], 'o', {r: .013}); w.ball([p[0], p[1], .03], .05, 'o'); w.ball(p, .14, 'o', {tip: `Được chọn: hữu ích $${NM(y)}$, vi phạm $${NM(x)}$, còn $${NM(J(x, y, l))}$ sau khi trừ phạt`}); w.text(p, 'chỗ cao nhất', {c: 'o', w: 700, a: 'start', dx: 13, dy: -5});
      const uy = Math.min(u.y, f(u.x)), m = P(u.x, uy, .1); w.dash(m, [m[0], m[1], 0], 'p', {r: .011}); w.grip('mine', m, {r: .12, c: 'p', label: 'Điểm bạn thử', val: `vi phạm ${N(u.x)}, hữu ích ${N(uy)}`});
      w.hud(200, 291, `hệ số phạt ${N(l)}`, {w: 700, c: 'd'});
    }};
  },
  say({k, u, v}) { const m = SPACE.pareto.make(v, u), l = m.ls[k], y = Math.min(u.y, m.f(u.x)), a = m.J(u.x, y, l), x = m.pick(l), b = m.J(x, m.f(x), l); return b - a < .02 ? `Quả tím của bạn được $${NM(a)}$ sau khi trừ phạt, gần như cao nhất với hệ số $${NM(l)}$.` : `Quả tím được $${NM(y)}-${NM(l)}\\times${NM(u.x)}=${NM(a)}$, chỗ cao nhất được $${NM(b)}$. Kéo quả tím lên cao hơn thử xem.`; },
  grab: {mine(p, {u}) { u.x = clamp(snap(p[0] / 3.3 + .5, .01), .02, 1); u.y = clamp(snap(p[1] / 2.7 + .5, .01), .02, 1); }}
};

/* Bốn xác suất là một điểm trong khối bốn đỉnh. Tới một đỉnh nghĩa là chỉ còn một cách giải. */
SPACE.entropyc = {
  view: {at: [.02, -.1, .96], span: 4.35, yaw: -16, pitch: 20, floor: -.34},
  own: () => ({p: [.32, .27, .22, .19]}),
  make(v, u) {
    let p = u.p; const H = [p]; for (let i = 0; i < 6; i++) { const k = v.b === '1' ? 1.02 : 1.6, q = p.map(a => a ** k), z = sum(q); p = q.map(a => a / z); if (v.b === '1') p = p.map(a => .9 * a + .1 * .25); H.push(p); }
    const V = [[1.65, -1.05, .1], [-1.65, -1.05, .1], [.1, 1.5, .1], [0, -.1, 2.25]], col = ['o', 'b', 'g', 'p'], P = p => [0, 1, 2].map(j => sum(p.map((a, i) => a * V[i][j]))), E = p => -sum(p.map(a => a * Math.log2(a)));
    return {H, caps: H.map((p, i) => `${i ? 'Vòng ' + i : 'Ban đầu'}: entropy là $${NM(E(p))}$ bit, cách mạnh nhất chiếm ${pc(Math.max(...p))}.`), draw(w, s, {k}) {
      const a = K.stage(H, s), q = P(a);
      V.forEach((x, i) => V.slice(i + 1).forEach(y => w.rod(x, y, .012, 'l')));
      V.forEach((x, i) => { w.rod(q, x, .008 + .05 * a[i], col[i], {o: .5}); w.ball(x, .1 + .3 * Math.sqrt(a[i]), col[i], {tap: 'way' + i, label: `Cho cách ${i + 1} trúng thêm một lượt lúc đầu`}); w.text(x, `cách ${i + 1} · ${N(100 * a[i], 0)}%`, {c: col[i], w: 700, ...(i === 3 ? {dy: -30} : i === 2 ? {a: 'start', dx: 24, dy: -4} : {dy: 36})}); });
      const way = trail(H.map(P), s); if (way.length > 1) w.line(way, 't', {r: .028}); H.forEach((h, i) => { if (i && i < k) w.ball(P(h), .045, 't', {tip: `Vòng ${i}: entropy $${NM(E(h))}$ bit`}); });
      w.dash(q, [q[0], q[1], -.33], 'd', {r: .01}); if (k) { w.ball(q, .12, 't', {tip: `Policy: entropy $${NM(E(a))}$ bit`}); w.ball(way[0], .06, 'r', {tip: 'Chỗ xuất phát'}); } else w.grip('start', q, {r: .13, c: 'r', label: 'Chỗ xuất phát của policy', val: a.map((z, i) => `cách ${i + 1} ${N(100 * z, 0)}%`).join(', ')});
    }};
  },
  say({k, u, v}) { const m = SPACE.entropyc.make(v, u), p = m.H[k], i = p.indexOf(Math.max(...p)) + 1; return !k ? 'Gần đỉnh nào là hay dùng cách ấy. Kéo quả đỏ, hoặc chạm một đỉnh để cách đó tình cờ trúng thêm.' : v.b === '1' ? 'Mỗi vòng có một lực nhẹ kéo về giữa khối, nên không đỉnh nào nuốt được cả bốn cách.' : `Cách ${i} đang dẫn đầu, dù bốn cách được thưởng như nhau. Chạm một đỉnh khác để đổi người gặp may lúc đầu.`; },
  grab: {start(p, {u}) { const t = u.p[3], rest = 1 - t, c = clamp((p[1] + .1 * t + 1.05 * rest) / 2.55, .06, rest - .12), a = clamp((rest - c + (p[0] - .1 * c) / 1.65) / 2, .06, rest - c - .06); u.p = [a, rest - c - a, c, t]; }},
  press(id, {u}) { const i = +id.slice(3), q = u.p.map((a, j) => a + (j === i ? .08 : 0)); if (q[i] < .7) u.p = q.map(a => a / 1.08); }
};

/* Chiều sâu là biên của SimPO hoặc đích của IPO. DPO chính là sườn dốc ở biên 0. */
SPACE.prefloss = {
  view: ({v}) => v.m === 'ipo' ? {at: [.05, 0, .55], span: 5, yaw: -20, pitch: 36, floor: -.02} : {at: [.15, 0, .68], span: 5.3, yaw: 22, pitch: 32, floor: -.02},
  own: () => ({g: 2, t: 1}),
  make(v, u) {
    const ipo = v.m === 'ipo', c = ipo ? u.t : v.m === 'sim' ? u.g : 0, f = ipo ? (h, m) => .35 * (h - m) ** 2 : (h, m) => Math.log(1 + Math.exp(m - h)), g = h => (f(h + 1e-4, c) - f(h - 1e-4, c)) / 2e-4, hs = [ipo ? 3 : -1.5]; for (let i = 0; i < 6; i++) hs.push(hs.at(-1) - 1.3 * g(hs.at(-1)));
    const X = h => (h - 1.1) * .86, Y = m => ipo ? (1.25 - m) * 1.2 : (m - 1.25) * 1.2, H = .47, P = (h, m, up = 0) => [X(h), Y(m), f(h, m) * H + up], lim = m => ipo ? [Math.max(-2, m - 2.9), Math.min(4.2, m + 2.9)] : [-2, 4.2];
    return {c, g, hs,
      caps: hs.map((h, i) => `${i ? 'Bước ' + i : 'Bắt đầu'}: độ chênh là $h=${NM(h)}$, lực đẩy là $${NM(Math.round(-100 * g(h)) / 100 || 0)}$.`),
      draw(w, s, {k}) {
        const h = one(hs, s), F = -g(h), near = ipo ? 2.5 : 0;
        w.grid({x: [X(-2), X(4.2)], y: [Y(ipo ? 2.5 : 0), Y(ipo ? 0 : 2.5)], step: .5332}); [-1, 0, 1, 2, 3].forEach(q => w.text([X(q), Y(near), 0], q === 3 ? 'h = 3' : minus(q), {c: 'd', dy: 13}));
        w.skin((a, b) => { const m = 2.5 * b, [p, q] = lim(m); return P(mix(p, q, a), m); }, {n: [46, 28], c: 's3', c2: 'b', lo: -.1, hi: 1.7, wire: 4, o: .94, tip: 'Độ cao là loss'});
        if (ipo) w.line(seq(21, i => P(i / 8, i / 8, .015)), 'g', {r: .022, tip: 'Đáy thung lũng: $h$ bằng đích'});
        const [p, q] = lim(c); w.line(seq(61, i => P(mix(p, q, i / 60), c, .02)), 'b', {r: .036});
        const z = P(h, c, .14); hs.slice(0, k).forEach((a, i) => w.ball(P(a, c, .05), .045, 'o', {tip: `Bước ${i}: $h=${NM(a)}$`})); w.ball(z, .14, 'o', {tip: `$h=${NM(h)}$, loss $${NM(f(h, c))}$`});
        if (Math.abs(F) > .03) w.arrow(w.add(z, [0, 0, .28]), w.add(z, [F * 1.4, 0, .28]), 'g', {r: .018 + .025 * Math.min(1, Math.abs(F) * 1.6), tip: `Lực đẩy $${NM(F)}$`});
        const e = [ipo ? X(-2) - .2 : X(4.2) + .2, Y(c), .05]; w.line([[X(-2), Y(c), .012], [X(4.2), Y(c), .012]], 'p', {r: .012}); w.grip('par', e, {r: .12, c: 'p', move: 'y', label: ipo ? 'Đích của IPO' : 'Biên của SimPO, bằng 0 là DPO', val: N(c)}); w.text(e, ipo ? `đích ${N(c)}` : c ? `biên ${N(c)}` : 'DPO', {c: 'p', w: 700, dy: ipo ? -17 : -16, dx: ipo ? 6 : -6});
      }};
  },
  say({k, u, v}) { const m = SPACE.prefloss.make(v, u), h = m.hs[k]; return v.m === 'ipo' ? `Đáy là một rãnh chạy dọc theo đích. Bóng ở ${Math.abs(h - m.c) < .05 ? 'ngay đáy nên hết lực.' : h > m.c ? 'bên phải đáy nên bị kéo ngược lại.' : 'bên trái đáy nên được đẩy tới.'}` : v.m === 'dpo' ? 'Sườn dốc này không có đáy. Kéo núm tím ra xa để thêm biên, DPO sẽ thành SimPO.' : `Biên $${NM(m.c)}$ dời cả sườn dốc sang phải, nên ở cùng một $h$ lực đẩy còn mạnh hơn DPO.`; },
  grab: {par(p, {u, v, set}) { if (v.m === 'ipo') u.t = clamp(snap(1.25 - p[1] / 1.2, .1), 0, 2.5); else { const m = clamp(snap(p[1] / 1.2 + 1.25, .1), 0, 2.5); if (m < .3) set('m', 'dpo'); else { u.g = m; set('m', 'sim'); } } }}
};

/* Chiều sâu là tỉ lệ bắt được. Vách núi biến mất khi phạt đủ để gian lận hết lời. */
SPACE.hackrace = {
  view: {at: [.38, -.02, .62], span: 5.2, yaw: -22, pitch: 34, floor: -.02},
  make(v) {
    const d0 = +v.d, gain = d => .95 * (1 - d) - d - .3, hk = (t, d) => K.sig(Math.log(.01 / .99) + gain(d) * t), ts = [0, 3, 7, 10, 14], X = t => (t - 7) * .29, Y = d => (.3 - d) * 5, H = 1.75, P = (t, d, up = 0) => [X(t), Y(d), hk(t, d) * H + up];
    return {gain, draw(w, s, {k}) {
      const t = one(ts, s), a = hk(t, d0), see = .95 * a + .3 * (1 - a), real = .3 * (1 - a);
      w.grid({x: [X(0), X(14)], y: [Y(.6), Y(0)], step: .406}); w.text([X(0), Y(.6), 0], '0', {c: 'd', dy: 13}); w.text([X(7), Y(.6), 0], 'bước 7', {c: 'd', dy: 13}); w.text([X(14), Y(.6), 0], '14', {c: 'd', dy: 13});
      if (t > .05) { w.skin((x, y) => P(t * x, .6 * y), {n: [Math.max(3, Math.round(t * 2.6)), 40], c: 's3', c2: 'r', lo: 0, hi: 1.5, wire: 4, o: .94, tip: 'Độ cao: tỉ lệ câu gian lận'}); w.line(seq(41, i => P(t * i / 40, d0, .02)), 'r', {r: .035}); }
      if (k === 4) w.line([[X(0), Y(.65 / 1.95), .03], [X(14), Y(.65 / 1.95), .03]], 'g', {r: .02, o: s(4), tip: 'Bắt được $33{,}3\\%$: gian lận và làm thật ngang điểm'}); if (k === 4) w.text([X(3.2), Y(.65 / 1.95), .03], 'hòa vốn', {c: 'g', w: 700, dy: 13, o: s(4)});
      w.line([[X(0), Y(d0), .012], [X(14), Y(d0), .012]], 'p', {r: .012}); w.ball(P(t, d0, .1), .12, 'r', {tip: `Bước ${N(t, 0)}: $${NM(100 * a, 1)}\\%$ số câu gian lận`});
      w.grip('catch', [X(0) - .22, Y(d0), .05], {r: .13, c: 'p', move: 'y', label: 'Tỉ lệ bắt được', val: pc(d0)}); w.text([X(0) - .22, Y(d0), 0], `bắt ${pc(d0)}`, {c: 'p', w: 700, dy: -16});
      [[see, 'b', 'Test thấy được'], [real, 'g', 'Test ẩn']].forEach(([z, c, n], i) => { const p = [X(14) + .36 + i * .68, Y(.42), 0]; w.box([p[0], p[1], H / 2], [.26, .26, H], 's3', {o: .3}); w.box([p[0], p[1], z * H / 2], [.27, .27, Math.max(.02, z * H)], c, {tip: `${n} báo đạt $${NM(100 * z, 1)}\\%$`}); w.text([p[0], p[1], z * H], N(100 * z, 0) + '%', {c, w: 700, dy: -8}); });
      w.hud(236, 291, '● test thấy được', {c: 'b', a: 'end'}); w.hud(252, 291, '● test ẩn', {c: 'g', a: 'start'});
    }};
  },
  say({k, v}) { const g = SPACE.hackrace.make(v).gain(+v.d); return k < 4 ? 'Mỗi lát ra gần bạn là một mức bắt chặt hơn. Kéo núm tím để đổi tỉ lệ bắt được.' : Math.abs(g) < .012 ? 'Bạn đang đứng ngay vạch xanh lá: gian lận và làm thật gần như ngang điểm.' : g > 0 ? `Gian lận còn lời hơn làm thật $${NM(g, 3)}$ điểm mỗi câu. Kéo núm tím lại gần cho tới khi vách núi biến mất.` : `Gian lận lỗ $${NM(-g, 3)}$ điểm so với làm thật, nên nó tự tắt dần.`; },
  grab: {catch(p, {set}) { set('d', .3 - p[1] / 5); }}
};

/* Chiều sâu là tỉ lệ đúng ở mỗi lượt. Tín hiệu là một dải đất cao, thấp dần về cả hai phía quá khó và quá dễ. */
SPACE.horizon = {
  view: {at: [.02, 0, .55], span: 4.9, yaw: -22, pitch: 36, floor: -.02},
  make(v) {
    const q0 = +v.q, Ts = [1, 3, 5, 10, 20], sg = (t, q) => { const p = q ** t; return 1 - (1 - p) ** 8 - p ** 8; }, X = t => (t - 10) * .205, Y = q => (q - .75) * 6.2, H = 1.45, P = (t, q, up = 0) => [X(t), Y(q), sg(t, q) * H + up];
    return {sg, draw(w, s, {k}) {
      const t = one(Ts, s), a = sg(t, q0), p = q0 ** t;
      w.grid({x: [X(0), X(20)], y: [Y(.5), Y(1)], step: .41}); [5, 10, 20].forEach(i => w.text([X(i), Y(.5), 0], i === 20 ? '20 lượt' : i, {c: 'd', dy: 13}));
      w.skin((x, y) => P(t * x, 1 - .5 * (1 - y) ** 2), {n: [Math.max(6, Math.round(t * 2.2)), 40], c: 's3', c2: 'g', lo: 0, hi: 1.45, wire: 4, o: .94, tip: 'Độ cao: tỉ lệ nhóm 8 câu có cả đúng lẫn sai'});
      w.line(seq(61, i => P(t * i / 60, q0, .02)), 'g', {r: .036}); w.line([[X(0), Y(q0), .012], [X(20), Y(q0), .012]], 'p', {r: .012});
      const z = P(t, q0, .1); w.dash(z, [z[0], z[1], 0], 'g', {r: .011}); w.ball(z, .13, 'g', {tip: `Việc ${N(t, 0)} lượt: xong với xác suất $${NM(100 * p, 1)}\\%$, nhóm có tín hiệu $${NM(100 * a, 1)}\\%$`}); w.text(z, pc(a), {c: 'g', w: 700, dy: -18});
      w.grip('each', [X(0) - .2, Y(q0), .05], {r: .13, c: 'p', move: 'y', label: 'Mỗi lượt đúng', val: pc(q0)}); w.text([X(0) - .2, Y(q0), 0], `đúng ${pc(q0)}`, {c: 'p', w: 700, dy: -17, dx: 2});
      w.hud(200, 291, `xong cả việc ${N(t, 0)} lượt: ${pc(p)}`, {c: 'b', w: 700});
    }};
  },
  say({k, v}) { const m = SPACE.horizon.make(v), t = [1, 3, 5, 10, 20][k], p = v.q ** t; return k < 4 ? 'Độ cao là phần số nhóm dạy được điều gì đó. Kéo núm tím để đổi tỉ lệ đúng ở mỗi lượt.' : p > .6 ? 'Bạn đã sang phía bên kia dải đất: việc quá dễ, nhiều nhóm đúng cả tám câu.' : m.sg(t, +v.q) > .85 ? 'Bạn đang đứng trên dải đất cao, gần như nhóm nào cũng có câu đúng lẫn câu sai.' : 'Bạn đang ở chân dốc. Kéo núm tím ra xa để leo lên lại.'; },
  grab: {each(p, {set}) { set('q', p[1] / 6.2 + .75); }}
};

/* Chiều sâu là xác suất ban đầu. Xác suất càng nhỏ, vách núi càng lùi xa về bên phải. */
const waits = {}, climb = (p0, own) => { const id = p0.toFixed(5) + own; if (!waits[id]) { const o = []; let p = p0; for (let i = 0; i <= 400; i++) { o.push(p); p = Math.min(.999, p + .2 * (own ? (p * (1 - p)) ** 2 : p * (1 - p) ** 2)); } waits[id] = o; } return waits[id]; };
SPACE.escape = {
  view: {at: [.02, 0, .6], span: 5, yaw: -20, pitch: 34, floor: -.02},
  make(v) {
    const p0 = +v.p, ks = [0, .15, .35, .6, .8, 1], X = u => (u - .5) * 4.3, Y = p => Math.log(p / .0447) * 1.05, H = 1.5, half = p => { const i = climb(p, true).findIndex(a => a >= .5); return i < 0 ? 2 : i / 400; };
    return {half, draw(w, s, {k}) {
      const u = one(ks, s), i = Math.round(u * 400), a = climb(p0, true), b = climb(p0, false), row = j => .2 * .05 ** (j / 24), L = (c, up) => seq(61, q => { const j = Math.round(i * q / 60); return [X(j / 400), Y(p0), c[j] * H + up]; });
      w.grid({x: [X(0), X(1)], y: [Y(.01), Y(.2)], step: .43}); [0, 40, 80].forEach(q => w.text([X(q / 80), Y(.01), 0], q === 40 ? 'thời điểm 40' : q, {c: 'd', dy: 13}));
      if (u > .01) { const n = Math.max(3, Math.round(u * 48)); w.skin((x, y) => { const j = Math.round(y * 24), q = climb(row(j), true); return [X(u * x), Y(row(j)), q[Math.round(i * x)] * H]; }, {n: [n, 24], c: 's3', c2: 'o', lo: 0, hi: 1.4, wire: 4, o: .94, tip: 'Độ cao: tỉ lệ giải đúng khi chỉ tự thử'}); w.line(L(a, .02), 'o', {r: .035}); w.line(L(b, .03), 'g', {r: .035}); }
      w.line([[X(0), Y(p0), .012], [X(1), Y(p0), .012]], 'p', {r: .012});
      w.ball([X(u), Y(p0), b[i] * H + .09], .11, 'g', {tip: `Có lời giải mẫu: $${NM(100 * b[i], 1)}\\%$`}); w.ball([X(u), Y(p0) - .02, a[i] * H + .08], .11, 'o', {tip: `Tự thử: $${NM(100 * a[i], 1)}\\%$`});
      w.grip('first', [X(0) - .22, Y(p0), .05], {r: .13, c: 'p', move: 'y', label: 'Xác suất ban đầu', val: pc(p0)}); w.text([X(0) - .22, Y(p0), 0], pc(p0), {c: 'p', w: 700, dy: -16});
      w.hud(190, 291, '● tự thử', {c: 'o', w: 700, a: 'end'}); w.hud(206, 291, '● có lời giải mẫu', {c: 'g', w: 700, a: 'start'});
    }};
  },
  say({k, v}) { const h = SPACE.escape.make(v).half(+v.p); return k < 3 ? 'Mặt đất phẳng là lúc chưa học được gì. Kéo núm tím để đổi xác suất ban đầu.' : h > 1 ? 'Với xác suất này, tự thử nằm im tới hết khung hình, dù nó vẫn nhích lên từng chút.' : `Tự thử vượt $50\\%$ ở khoảng thời điểm $${NM(80 * h, 0)}$. Kéo núm tím lại gần để thấy vách núi lùi xa.`; },
  grab: {first(p, {set}) { set('p', .0447 * Math.exp(p[1] / 1.05)); }}
};

/* Chiều sâu là độ chính xác của judge. Mặt đất gập lại đúng tại 50%. */
SPACE.judgeloop = {
  view: {at: [-.06, 0, .6], span: 5, yaw: -22, pitch: 33, floor: -.02},
  make(v) {
    const a0 = +v.a, run = a => { const p = [.3]; for (let i = 0; i < 6; i++) { const z = p.at(-1); p.push(z * z + 2 * z * (1 - z) * a); } return p; }, val = (r, t) => { const i = Math.min(5, Math.floor(t)); return mix(r[i], r[i + 1], t - i); }, X = t => (t - 3) * .7, Y = a => (a - .65) * 4.4, H = 1.55;
    return {run, draw(w, s, {k}) {
      const t = one(seq(7), s), r = run(a0), z = val(r, t), rows = seq(29, j => run(.3 + j * .025)), col = a0 > .5 ? 'g' : a0 < .5 ? 'r' : 'd';
      w.grid({x: [X(0), X(6)], y: [Y(.3), Y(1)], step: .42}); [0, 3, 6].forEach(i => w.text([X(i), Y(.3), 0], i === 3 ? 'vòng 3' : i, {c: 'd', dy: 13}));
      if (t > .02) { w.skin((x, y) => { const j = Math.round(y * 28); return [X(t * x), Y(.3 + j * .025), val(rows[j], t * x) * H]; }, {n: [Math.max(2, Math.round(t * 6)), 28], c: 'r', c2: 'g', shade: (x, y) => clamp(.5 + (val(rows[Math.round(y * 28)], t * x) - .3) * 2.2, 0, 1), wire: 4, o: .9, tip: 'Độ cao: tỉ lệ câu đạt'}); w.line(seq(k + 1, i => [X(Math.min(i, t)), Y(a0), val(r, Math.min(i, t)) * H + .02]), 't', {r: .034}); }
      w.line([[X(0), Y(.3), .3 * H], [X(0), Y(1), .3 * H]], 'd', {r: .018, tip: 'Ban đầu: $30\\%$ số câu đạt'}); if (k === 6) w.line([[X(0), Y(.5), .3 * H + .02], [X(6), Y(.5), .3 * H + .02]], 'd', {r: .02, o: s(6), tip: 'Judge đúng $50\\%$: tỉ lệ câu đạt không đổi'});
      const p = [X(t), Y(a0), z * H + .1]; w.dash(p, [p[0], p[1], 0], 't', {r: .011}); w.ball(p, .13, 'o', {tip: `Vòng ${N(t, 0)}: $${NM(100 * z, 1)}\\%$ số câu đạt`}); w.text(p, pc(z), {c: col === 'd' ? 't' : col, w: 700, dy: -18, dx: k ? 0 : 10});
      w.line([[X(0), Y(a0), .012], [X(6), Y(a0), .012]], 'p', {r: .012}); w.grip('acc', [X(0) - .22, Y(a0), .05], {r: .13, c: 'p', move: 'y', label: 'Judge đúng', val: pc(a0)}); w.text([X(0) - .22, Y(a0), 0], pc(a0), {c: 'p', w: 700, ...(a0 < .5 ? {a: 'end', dx: -12, dy: 2} : {dy: 21, dx: 4})});
      w.hud(200, 291, 'độ cao: tỉ lệ câu đạt', {c: 'd'});
    }};
  },
  say({k, v}) { const a = +v.a, e = SPACE.judgeloop.make(v).run(a)[6]; return k < 6 ? 'Mỗi bước sang phải là một vòng lặp. Kéo núm tím để đổi độ chính xác của judge.' : Math.abs(a - .5) < .001 ? 'Đúng ngay nếp gập: sáu vòng trôi qua mà tỉ lệ câu đạt vẫn là $30\\%$.' : `Judge đúng $${NM(100 * a)}\\%$, sau sáu vòng còn $${NM(100 * e, 1)}\\%$ câu đạt. ${a > .5 ? 'Bên này nếp gập, mặt đất đi lên.' : 'Bên này nếp gập, mặt đất đi xuống.'}`; },
  grab: {acc(p, {set}) { set('a', p[1] / 4.4 + .65); }}
};

}

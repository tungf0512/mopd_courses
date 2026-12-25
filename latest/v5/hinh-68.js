{ const K = ANIM_V5.kit;
/* OPD: ngã rẽ của câu, trộn teacher, lực kéo theo alpha, đường nối hai teacher, bập bênh của bộ lọc, bản đồ advantage, thang thưởng, sống núi vừa sức, ghép yêu cầu. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = x => x * x * (3 - 2 * x);

/* Hai con đường của một câu: teacher rẽ ra xa, student rẽ lại gần. Cột cao là khoảng cách giữa hai mô hình. */
SPACE.opdloop = {
  view: {at: [0, 0, .12], span: 4.95, yaw: -11, pitch: 47, floor: -.02},
  own: () => ({sel: -1}),
  make(v, u) {
    const on = v.m === 'on', W = {on: ['x', 'bằng', '7', 'nên', 'sai'], off: ['x', 'bằng', '5', 'nên', 'đúng']}, w0 = W[v.m], kl = on ? [.1, .1, 1.6, .7, .9] : [.1, .2, .4, .1, .1], X = i => -1.42 + i * .93, side = [0, 0, .7, 1.15, 1.15], road = (sg, b = 1) => [[-2.5, 0, .02], ...seq(5, i => [X(i), sg * side[i] * b, .02])];
    return {on, w: w0, kl, draw(w, s, {k}) {
      const me = on ? -1 : 1, mine = road(me), other = road(-me), at = (P, t) => { const i = Math.min(P.length - 2, Math.floor(t)); return w.lerp(P[i], P[i + 1], clamp(t - i, 0, 1)); };
      w.line(road(1), 'g', {r: .022, o: on ? .45 : 1}); w.line(road(-1).slice(2), 'b', {r: .022, o: on ? 1 : .45});
      w.box([-2.5, 0, .1], [.74, .46, .2], 'p', {tip: 'Prompt: cả hai mô hình cùng đọc'}); w.text([-2.5, -.23, .1], 'prompt', {dy: 1, w: 700, z: 12});
      [[-1.2, 'b', 'student', 'on'], [1.2, 'g', 'teacher', 'off']].forEach(([y, c, n, id]) => { const now = id === v.m; w.box([-2.5, y, .2], [.4, .32, .4], c, {o: now ? 1 : .5, tap: id, label: `Để ${n} viết câu`}); w.ball([-2.5, y, .56], .17, c, {o: now ? 1 : .5}); if (now) w.ring([-2.5, y, .01], .38, [0, 0, 1], 'o', {r: .025, m: 32}); w.text([-2.5, y - .16, 0], n, {c, w: 700, dy: 12}); });
      seq(5, i => { // tấm chữ rơi xuống mặt đường
        const f = clamp(s(1) * 5 - i, 0, 1); if (!f) return; const y = me * side[i], z = .06 + 1.1 * (1 - f) * (1 - f);
        w.box([X(i), y, z], [.76, .5, .12], on ? 'b' : 'g', {o: Math.min(1, f * 1.4), tap: 't' + i, label: `Tiền tố kết thúc ở “${w0[i]}”`}); w.text([X(i), y - .25, z], w0[i], {w: 700, z: 14, dy: 3, o: f});
        const h = kl[i] * .82 * ease(clamp(s(2) * 6 - i, 0, 1)); if (h > .001) w.box([X(i), y + .08, .12 + h / 2], [.27, .27, h], kl[i] > 1 ? 'r' : 'o', {tip: `Khoảng cách ở “${w0[i]}”: $${NM(kl[i])}$`});
        if (u.sel === i && s(1) === 1) w.ring([X(i), y, .13], .47, [0, 0, 1], 't', {r: .018, m: 32});
      });
      if (s(1) && s(1) < 1) w.ball(w.add(at(mine, s(1) * 5), [0, 0, .3]), .1, on ? 'b' : 'g');
      if (s(2) && s(2) < 1) { const q = at(mine, s(2) * 5); w.ball(w.add(q, [0, -.2, 1.05]), .12, 'b'); w.ball(w.add(q, [0, .2, 1.05]), .12, 'g'); w.dash(w.add(q, [0, -.1, .95]), w.add(q, [0, 0, .2]), 'd', {r: .012}); }
      if (s(3) && on) { w.ring([X(2), me * side[2] + .08, .125], .26, [0, 0, 1], 'r', {r: .03, m: 32, o: s(3)}); w.text([X(2), me * side[2] + .08, .12 + kl[2] * .82], 'đi lạc ở đây', {c: 'r', w: 700, dy: -12, o: s(3)}); }
      if (s(3) && !on) seq(3, i => { const p = other[i + 3]; w.box([p[0], p[1], .05], [.76, .5, .08], 's3', {o: .85 * s(3), tip: 'Tiền tố này không có trong câu mẫu nên không được chấm'}); w.text([p[0], p[1] - .25, .05], '?', {c: 'r', w: 700, z: 15, dy: 3, o: s(3)}); });
      if (s(4) && on) { const b = mix(1, .1, ease(s(4))), go = road(-1, b); w.line(go.slice(2).map(p => w.add(p, [0, 0, .13])), 'b', {r: .035}); seq(3, i => { const a = [X(i + 2) - .28, -side[i + 2] + .05, .17], e = [a[0], go[i + 3][1] - .04, .17]; w.arrow(a, w.lerp(a, e, s(4)), 'g', {r: .042}); }); w.text(w.add(go[5], [0, 0, .2]), 'lần sau', {c: 'b', w: 700, dy: -15, dx: 6, o: s(4)}); }
      if (s(4) && !on) { const n = s(4) * 4.98, q = at(other, n); w.line([...other.slice(0, 1 + Math.floor(n)), q].map(p => w.add(p, [0, 0, .1])), 'r', {r: .026}); w.ball(w.add(q, [0, 0, .25]), .14, 'b', {tip: 'Student tự viết và đi vào chỗ chưa được dạy'}); }
      if (k < 3 && (on || !k)) w.text(road(1)[5], 'đường của teacher', {c: 'g', z: 12, a: 'end', dx: 24, dy: -14}); if (k < 3 && (!on || !k)) w.text(road(-1)[5], 'đường của student', {c: 'b', z: 12, a: 'end', dx: 24, dy: 18});
      if (k > 1) w.hud(390, 290, 'cột cao: hai mô hình nghĩ khác nhau nhiều', {c: 'd', z: 13, a: 'end'});
    }};
  },
  say({k, u, v}) {
    const m = SPACE.opdloop.make(v, u), i = u.sel;
    if (i >= 0 && k > 0) return k > 1 ? `Sau “${m.w.slice(0, i + 1).join(' ')}”, khoảng cách giữa hai mô hình là $${NM(m.kl[i])}$.` : `Tiền tố đang chọn: “${m.w.slice(0, i + 1).join(' ')}”.`;
    return k ? 'Chạm một tấm chữ để đọc tiền tố ấy, hoặc chạm hình student, teacher để đổi người viết.' : 'Cùng một prompt mà có hai con đường. Chạm vào student hoặc teacher để chọn ai viết câu.';
  },
  press(id, {u, set}) { if (id[0] === 't') { const i = +id[1]; u.sel = u.sel === i ? -1 : i; } else { u.sel = -1; set('m', id); } }
};

/* Mỗi token là một điểm trên sàn: đi về bên trái là teacher 1 chấm cao, về bên phải là teacher 2. Độ cao là điểm sau khi trộn. */
SPACE.pool = {
  view: {at: [0, -.12, .3], span: 3.95, yaw: -9, pitch: 41, floor: -.01},
  own: () => ({c: [.2, .2]}),
  make(v, u) {
    const [c, d] = u.c, p = [.79 / .8 * (1 - c), .01 / .8 * (1 - c), c], z = [.01 / .8 * (1 - d), .79 / .8 * (1 - d), d], arith = v.m === 'a', raw = p.map((x, i) => arith ? (x + z[i]) / 2 : Math.sqrt(x * z[i])), Z = sum(raw), m = raw.map(x => x / Z), H = 1.75, f = (a, b) => arith ? (a + b) / 2 : Math.sqrt(Math.max(0, a * b)), P = (a, b, h = 0) => [(b - a) * 1.95, .95 - (a + b) * 1.95, h * H];
    return {p, z, m, caps: [`Hai teacher chấm ba token. ${c === d ? `Cả hai đều cho C xác suất ${N(c)}.` : `Với C, teacher 1 cho ${N(c)}, teacher 2 cho ${N(d)}.`}`, arith ? 'Cộng rồi chia đôi: giữ lại cả A lẫn B.' : 'Nhân với nhau, lấy căn rồi chia lại: chỉ giữ chỗ cả hai cùng chấp nhận.', arith ? `Kết quả là ${m.map(x => N(x)).join('; ')}. Cách này hợp khi ta muốn giữ mọi ý kiến.` : `Kết quả là ${m.map(x => N(x)).join('; ')}. Mỗi teacher gần như có quyền phủ quyết.`],
      draw(w, s, {k}) {
        const rise = ease(clamp(s(1) * 1.6, 0, 1)), wide = arith ? 1 : mix(1, 1 / Z, ease(clamp(s(1) * 2.5 - 1.5, 0, 1))), R = 1;
        w.skin((a, b) => P(R * b * (1 - a), R * b * a), {n: [12, 6], wire: 2, c: 's3', o: .8});
        [0, 1].forEach(i => { const e = i ? P(0, R + .1) : P(R + .1, 0); w.arrow(P(0, 0, .005), [e[0], e[1], .01], i ? 'o' : 'b', {r: .018, head: .12}); w.text(e, 'teacher ' + (i + 1), {c: i ? 'o' : 'b', w: 700, a: i ? 'end' : 'start', dx: i ? 14 : -14, dy: i ? 21 : 16}); });
        if (rise) { const roof = (r, a) => { const q = .5 - .5 * Math.cos(Math.PI * a), x = r * (1 - q), y = r * q; return P(x, y, f(x, y) * wide * rise + .004); }; w.skin((a, b) => roof(R * b, a), {n: [32, 14], c: 's3', c2: 'g', lo: 0, hi: 1.7, o: .5, wire: 2}); w.line(seq(33, i => roof(R, i / 32)), 'g', {r: .014}); }
        ['A', 'B', 'C'].forEach((n, i) => {
          const h = raw[i] * wide * rise, b = P(p[i], z[i]), tip = k ? `Token ${n}: sau khi trộn còn $${NM(m[i])}$` : `Token ${n}: teacher 1 cho $${NM(p[i])}$, teacher 2 cho $${NM(z[i])}$`;
          if (h > .002) { w.box([b[0], b[1], h * H / 2], [.15, .15, h * H], 'g', {tip}); w.ball([b[0], b[1], h * H], .1, 'g', {tip}); } else if (i < 2) w.ball([b[0], b[1], .06], .1, 't', {tip});
          w.text(b, n, {w: 700, z: 16, dy: i < 2 ? 19 : 22}); if (s(1) === 1) w.text([b[0], b[1], h * H], N(m[i]), {w: 700, z: i === 2 ? 17 : 14, c: i === 2 && !arith ? 'g' : 't', dy: -16});
        });
        w.grip('c', P(c, d, .035), {r: .1, c: 'p', label: 'Hai teacher chấm token C', val: `teacher 1: ${N(c)}, teacher 2: ${N(d)}`});
        w.hud(200, 291, rise ? 'độ cao: xác suất sau khi trộn' : 'vị trí trên sàn: hai teacher chấm token ấy bao nhiêu', {c: 'd', z: 13});
      }};
  },
  say({k, u, v}) { const {m, p, z} = SPACE.pool.make(v, u); return !k ? `C đang được chấm $${NM(p[2])}$ và $${NM(z[2])}$. Nắm chấm tím để hai teacher chấm C khác đi.` : v.m === 'a' ? `Mặt phẳng nghiêng: A và B ở sát mép mà vẫn cao. C đang được $${NM(m[2])}$.` : `Mái vòm chạm đất ở hai mép: một teacher cho gần 0 là token rớt. C đang được $${NM(m[2])}$. Thử kéo chấm tím sát một mép.`; },
  grab: {c(p, {u}) { const a = (.95 - p[1]) / 1.95, b = p[0] / 1.95; u.c = [(a - b) / 2, (a + b) / 2].map(x => clamp(Math.round(x * 50) / 50, .02, .4)); }}
};

/* Chiều sâu là alpha. Mép xa nhất có alpha = 0, chính là forward KL; càng lại gần, mặt đất càng sụt. */
SPACE.skew = {
  view: {at: [.05, -.2, .3], span: 5.05, yaw: -24, pitch: 33, floor: -.02},
  make(v) {
    const A = +v.a, p = .8, gr = (x, a) => { const m1 = a * p + (1 - a) * x, m2 = a * (1 - p) + (1 - a) * (1 - x); return Math.abs(x * (1 - x) * (1 - a) * ((1 - p) / m2 - p / m1)); }, X = l => (l + 2.05) * 1.2, Y = a => 1.3 - Math.sqrt(a / .5) * 2.6, H = 2.1, ls = [-.3, -1, -2, -3, -4];
    return {gr, draw(w, s, {k}) {
      const l = K.stage(ls.map(z => [z]), s)[0], x = 10 ** l, P = (z, a, up = 0) => [X(z), Y(a), gr(10 ** z, a) * H + up], cut = a => seq(49, i => P(mix(l, -.1, i / 48), a, .012));
      w.grid({x: [X(-4), X(-.1)], y: [-1.3, 1.3], step: .52}); [-4, -3, -2, -1].forEach(a => w.text([X(a), -1.3, 0], ['0,0001', '0,001', '0,01', '0,1'][a + 4], {c: 'd', z: 12, dy: 13}));
      w.skin((a, b) => P(mix(l, -.1, a), .5 * b * b), {n: [Math.max(4, Math.round(44 * (-.1 - l) / 3.9)), 28], c: 's3', c2: 'o', lo: 0, hi: 1.75, o: .93, wire: 4});
      w.line(cut(0), 'b', {r: .034}); w.line(cut(A), 'o', {r: .034});
      const b = P(l, 0), o = P(l, A); [[b, 'b', Math.abs(p - x), 'Forward KL'], [o, 'o', gr(x, A), 'Skew KL']].forEach(([q, c, g, n]) => { w.rod([q[0], q[1], 0], q, .022, c); w.ball(q, .11, c, {tip: `${n} kéo với lực $${NM(g, 3)}$`}); });
      w.text(b, 'forward ' + N(Math.abs(p - x)), {c: 'b', w: 700, dy: -17, a: k > 2 ? 'start' : 'middle', dx: k > 2 ? -10 : 0}); w.text(o, 'skew ' + N(gr(x, A), 3), {c: 'o', w: 700, a: k > 2 ? 'start' : 'end', dx: k > 2 ? -6 : -13, dy: k > 2 ? -20 : -8});
      w.rod([X(-4), Y(A), .01], [X(-.1), Y(A), .01], .012, 'o'); w.grip('a', [X(-.1) + .16, Y(A), .08], {r: .12, c: 'o', move: 'y', label: 'Skew α', val: N(A)}); w.text([X(-.1) + .16, Y(A), 0], 'α = ' + N(A), {c: 'o', w: 700, dy: 20});
      w.hud(200, 291, 'độ cao: lực kéo · trục ngang: xác suất student cho token', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const x = 10 ** [-.3, -1, -2, -3, -4][k], g = SPACE.skew.make(v).gr(x, +v.a); return k ? `Forward KL kéo mạnh gấp $${NM(Math.abs(.8 - x) / g, 1)}$ lần skew KL ở chỗ này. Đẩy núm cam ra xa để giảm $\\alpha$.` : 'Mép xa nhất là forward KL. Kéo núm cam lại gần để tăng $\\alpha$ và xem mặt đất đổi thế nào.'; },
  grab: {a(p, {set}) { set('a', .5 * clamp((1.3 - p[1]) / 2.6, 0, 1) ** 2); }}
};

/* Tam giác xác suất dựng đứng: độ cao của một điểm chính là xác suất của token 2. */
SPACE.twolines = {
  view: {at: [0, 0, .88], span: 4.15, yaw: -14, pitch: 24, floor: -.01},
  own: () => ({a: .09, b: .09}),
  make(v, u) {
    const A = [(1 - u.a) * 90 / 91, u.a, (1 - u.a) / 91], B = [(1 - u.b) / 91, u.b, (1 - u.b) * 90 / 91], norm = z => z.map(x => x / sum(z)), add = t => A.map((a, i) => mix(a, B[i], t)), log = t => norm(A.map((a, i) => a ** (1 - t) * B[i] ** t)), g = v.m === 'm' ? add : log, o = v.m === 'm' ? log : add, ks = [0, .25, .5, .75, 1], P = (p, up = .02) => [(p[2] - p[0]) * 1.75, .85 - (p[0] + p[2]) * 1.75 - up, p[1] * 2.475 + up * .4];
    return {g, caps: ks.map(t => `Đi được ${pc(t)} đường, ba token có xác suất ${g(t).map(pc).join('; ')}.`), draw(w, s, {k}) {
      const t = K.stage(ks.map(a => [a]), s)[0], p = g(t), q = P(p, .05), foot = [q[0], q[1], .01], V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => P(e, 0));
      w.sheet([-1.75, -.9, 0], [3.5, 0, 0], [0, 1.75, 0], 's3', {o: .7});
      w.skin((a, b) => w.lerp(w.lerp(V[0], V[2], a), V[1], b), {n: [20, 20], c: 's3', c2: 'o', lo: 0, hi: 4, o: .58, wire: 4}); w.line([V[0], V[1], V[2], V[0]], 'd', {r: .016});
      w.text(V[0], 'token 1', {c: 'b', w: 700, dy: 14}); w.text(V[2], 'token 3', {c: 'b', w: 700, dy: 14}); w.text(V[1], 'token 2', {c: 'o', w: 700, dy: -9});
      if (t > .005) { const n = Math.max(2, Math.round(t * 48)); w.line(seq(n + 1, i => P(g(t * i / n), .035)), 'o', {r: .035}); seq(n, i => { if (i % 2 === 0) w.rod(P(o(t * i / n), .03), P(o(t * (i + 1) / n), .03), .014, 'd'); }); }
      if (t > .005 && t < .995) { w.rod(foot, q, .03, 'o', {tip: `Độ cao là xác suất của token 2: $${NM(100 * p[1], 1)}\\%$`}); w.ball(q, .1, 'o', {tip: `Token 1, 2, 3: $${p.map(x => NM(100 * x, 1) + '\\%').join(';\\ ')}$`}); w.text(q, pc(Math.round(p[1] * 100) / 100), {c: 'o', w: 700, z: 17, dy: -19}); }
      [['a', A], ['b', B]].forEach(([id, e], i) => { w.grip(id, P(e, .05), {r: .1, c: 'b', move: 'z', label: `Teacher ${i + 1} cho token 2 bao nhiêu`, val: pc(e[1])}); w.text(P(e, .05), 'teacher ' + (i + 1), {w: 700, dy: -2, a: i ? 'start' : 'end', dx: i ? 11 : -11}); });
      if (k === 4) { const h = g(.5), z = P(h, .05); w.dash([z[0], z[1], .01], z, 'o', {r: .02}); w.ball(z, .07, 'o', {tip: `Giữa đường: token 2 có $${NM(100 * h[1], 1)}\\%$`}); w.text(z, pc(Math.round(h[1] * 100) / 100), {c: 'o', w: 700, z: 17, dy: -16}); }
      w.hud(200, 291, 'độ cao: xác suất token 2' + (k ? ' · nét đứt: đường kia' : ''), {c: 'd', z: 13});
    }};
  },
  say({k, u, v}) { const h = SPACE.twolines.make(v, u).g(.5)[1]; return k < 2 ? 'Kéo hai chấm xanh lên xuống để đổi phần mỗi teacher dành cho token 2.' : `Hai teacher cho token 2 là $${NM(100 * u.a, 0)}\\%$ và $${NM(100 * u.b, 0)}\\%$, còn giữa đường là $${NM(100 * h, 1)}\\%$.`; },
  grab: Object.fromEntries(['a', 'b'].map(id => [id, (p, {u}) => { u[id] = clamp(Math.round(p[2] / 2.475 * 100) / 100, .01, .6); }]))
};

/* Bập bênh: trục đỡ đặt đúng ở trung bình cũ. Bỏ token ở đuôi là bớt vật nặng, bên còn lại chúi xuống. */
SPACE.ratioband = {
  view: ({v}) => ({at: [.1, -.05, -.4], span: 4.35 + Math.max(0, v.b - 1.8) * 1.15, yaw: -14, pitch: 30, floor: -1.02}),
  make(v) {
    const b = +v.b, r = K.rng(77), x = seq(40, i => K.gauss(r) * .55 + (i % 8 === 0 ? 1.5 : 0)), keep = x.map(a => Math.abs(a) <= b), m = a => a.length ? sum(a) / a.length : 0, m0 = m(x), mk = m(x.filter((_, i) => keep[i])), S = 1.12, far = Math.max(b, ...x.map(Math.abs)) + .12, rare = i => i % 8 === 0;
    const lost = seq(40).filter(i => !keep[i]), hard = lost.filter(rare).length;
    return {m0, mk, lost: lost.length, hard, draw(w, s, {k}) {
      const tilt = clamp((mk - m0) * 1.5, -.42, .42) * ease(s(3)), P = (a, y, z = 0) => { const q = (a - m0) * S; return [m0 * S + q * Math.cos(tilt) + z * Math.sin(tilt), y, z * Math.cos(tilt) - q * Math.sin(tilt)]; }, gone = ease(clamp(s(2) * 1.5, 0, 1)), Y = i => rare(i) ? .86 : .42 - (i % 8 - 1) * .2 - (Math.floor(i / 8) % 2) * .08;
      const plank = (a, c, o, g = 0) => { if (o > .02 && c > a) w.skin((q, y) => P(mix(a, c, q), mix(-1.1, 1.1, y)), {n: 1, wire: 0, c: 's3', c2: 'g', shade: () => g, o}); };
      plank(-far, -b, 1 - gone, .1); plank(b, far, 1 - gone, .1); plank(-b, b, 1, mix(.1, .42, s(1)));
      w.rod(P(-far, .64, .012), P(far, .64, .012), .008, 'd', {o: k < 2 ? .7 : .7 * (1 - gone)});
      w.cone([m0 * S, 0, -1], [m0 * S, 0, -.03], .3, 'd', {tip: `Trục đỡ ở trung bình ban đầu, $${NM(m0)}$`}); w.rod([m0 * S, -1.1, .02], [m0 * S, 1.1, .02], .02, 'o', {o: 1 - s(3)});
      x.forEach((a, i) => { const f = keep[i] ? 0 : clamp(s(2) * 1.7 - (i % 5) * .15, 0, 1), top = P(a, Y(i), .09), z = mix(top[2], -.93, f * f); w.ball([f ? a * S : top[0], Y(i), z], .085, f > .1 ? 'r' : rare(i) ? 'p' : 'b', {tip: `Token ${rare(i) ? 'hiếm' : 'thường'}, log-ratio $${NM(a)}$${k > 1 ? keep[i] ? ', được giữ' : ', bị bỏ' : ''}`}); });
      if (s(1)) [-1, 1].forEach(g => { const h = .5 * ease(s(1)), a = g * b; w.skin((q, t) => P(a, mix(-1.1, 1.1, q), t * h), {n: 1, wire: 0, c: 'g', o: .32}); w.line([P(a, -1.1), P(a, -1.1, h), P(a, 1.1, h), P(a, 1.1)], 'g', {r: .02}); w.grip(g < 0 ? 'lo' : 'hi', P(a, -1.1, h), {r: .1, c: 'g', move: 'x', label: g < 0 ? 'Vách trái của dải' : 'Vách phải của dải', val: '±' + N(b)}); w.text(P(a, -1.1, h), N(a), {c: 'g', w: 700, dy: -18}); });
      if (k < 1) { w.text(P(-far, .86), 'token hiếm', {c: 'p', w: 700, a: 'start', dy: -9}); w.text(P(-far, -.5), 'token thường', {c: 'b', w: 700, a: 'start', dx: 6}); [-2, 0, 2].forEach(a => w.text(P(a, -1.1), N(a), {c: 'd', dy: 13})); }
      w.hud(200, 291, s(3) > .5 ? `trung bình: ${N(m0)} → ${N(mk)}` : k > 1 ? `giữ ${40 - lost.length}, bỏ ${lost.length}` : 'trục ngang: log-ratio · trục đỡ ở trung bình', {c: k > 1 ? 'o' : 'd', w: k > 1 ? 700 : 500, z: k > 1 ? 15 : 13});
    }};
  },
  say({k, v}) { const m = SPACE.ratioband.make(v); return !k ? 'Mỗi viên bi là một token, đặt đúng chỗ log-ratio của nó. Năm viên tím là token hiếm.' : k < 2 ? 'Nắm một trong hai vách xanh lá để nới hoặc siết dải.' : `Bị bỏ: $${m.hard}/5$ token hiếm và $${m.lost - m.hard}/35$ token thường. ${m.hard / 5 > (m.lost - m.hard) / 35 ? 'Bộ lọc không hề bỏ đều tay.' : 'Dải này không nhắm riêng vào nhóm hiếm.'}`; },
  grab: Object.fromEntries(['lo', 'hi'].map(id => [id, (p, {set}) => { set('b', Math.abs(p[0]) / 1.12); }]))
};

/* Chiều sâu là số câu đúng trong nhóm, từ 1/8 ở xa tới 7/8 ở gần. Mỗi thuật toán là hai dải lụa. */
SPACE.advmap = {
  view: {at: [-.12, 0, .72], span: 4.6, yaw: -19, pitch: 23},
  make(v) {
    const k0 = +v.k, al = k => { const m = k / 8, sd = Math.sqrt(m * (1 - m)); return [['REINFORCE', 1, 0], ['RLOO', 1 - (k - 1) / 7, -k / 7], ['Dr. GRPO', 1 - m, -m], ['GRPO', (1 - m) / sd, -m / sd], ['MaxRL', (1 - m) / m, -1]]; }, me = al(k0), H = .3, X = i => (i - 2) * .92, Y = k => 1.05 - (k - 1) * .35;
    return {me, draw(w, s, {k}) {
      w.grid({x: [-2.3, 2.3], y: [-1.05, 1.05], step: .35}); w.sheet([-2.3, Y(k0) - .15, .004], [4.6, 0, 0], [0, .3, 0], 'o', {o: .22});
      me.forEach((a, i) => {
        const now = i === k, u = i > k ? 0 : i === k && k ? ease(s(k)) : 1; if (i > k) return; w.text([X(i), -1.05, 0], a[0], {z: 12, w: now ? 700 : 500, c: now ? 't' : 'd', dy: 34, o: k ? Math.max(.3, u) : 1}); if (!u) return;
        [[1, 'g', -.17], [2, 'r', .17]].forEach(([j, c, dx]) => {
          w.skin((q, t) => { const n = mix(7, 1, t * u); return [X(i) + dx + (q - .5) * .27, Y(n), al(n)[i][j] * H]; }, {n: [1, 24], wire: 0, c, o: now ? .5 : .26});
          const h = a[j] * H * u; w.box([X(i) + dx, Y(k0), h / 2], [.27, .27, Math.max(.015, Math.abs(h))], c, {o: now ? 1 : .8, tip: `${a[0]}, ${k0}/8 câu đúng: mỗi câu ${j === 1 ? 'đúng' : 'sai'} nhận $${a[j] > 0 ? '+' : ''}${NM(a[j])}$`});
          if (now && s(k) === 1) w.text([X(i) + dx, Y(k0), j === 1 ? h : h / 2], (a[j] > 0 ? '+' : '') + N(a[j]), {c, w: 700, z: 15, dy: j === 1 ? -9 : 0, dx: j === 1 ? -4 : 15, a: j === 1 ? 'middle' : 'start'});
        });
      });
      w.grip('k', [-2.42, Y(k0), .02], {r: .11, c: 'o', move: 'y', label: 'Số câu đúng trên 8', val: `${k0}/8`}); w.text([-2.42, Y(k0), 0], `${k0}/8`, {c: 'o', w: 700, dy: k0 > 5 ? -20 : 21});
      w.hud(14, 50, '■ mỗi câu đúng', {c: 'g', a: 'start'}); w.hud(14, 69, '■ mỗi câu sai', {c: 'r', a: 'start'});
    }};
  },
  say({k, v}) { const a = SPACE.advmap.make(v).me[k], k0 = +v.k; return `Hàng cam là nhóm có $${k0}/8$ câu đúng. ${a[0]}: $${k0}$ câu đúng cộng lại $${NM(k0 * a[1])}$, $${8 - k0}$ câu sai cộng lại $${NM((8 - k0) * a[2])}$. Kéo núm cam để đổi nhóm.`; },
  grab: {k(p, {set}) { set('k', (1.05 - p[1]) / .35 + 1); }}
};

/* Chiều sâu là hệ số nhân của phần thưởng. Hàng sau cao gấp mười, chuẩn hóa xong thì ngang hàng trước. */
SPACE.grouprew = {
  view: ({x}) => { const q = clamp(x - 2, 0, 1), up = Math.sin(Math.PI * clamp(q * 1.15, 0, 1)); return {at: [mix(-.08, .12, q), mix(-1, 0, ease(q)), mix(.2, .1, q) + up * 2], span: mix(3.85, 4.75, q) + up * 3.6, yaw: -18, pitch: 26}; },
  own: () => ({c: 10}),
  make(v, u) {
    const n = +v.n, r = seq(8, i => i < n ? 1 : 0), m = n / 8, d = Math.sqrt(m * (1 - m)), X = i => (i - 3.5) * .52, H = .5, Y = c => -.9 + (c - 1) * .24, z = r.map(x => d ? (x - m) / d : 0);
    return {n, m, d, z, draw(w, s, {k}) {
      const row = (c, a, b, o) => { [-.19, .19].forEach(e => w.rod([X(0) - .32, Y(c) + e, 0], [X(7) + .32, Y(c) + e, 0], .012, 'd', {o})); return r.map((x, i) => { const h = mix(mix(x * c, (x - m) * c, a), z[i], b) * H; w.box([X(i), Y(c), h / 2], [.34, .3, Math.max(.03, Math.abs(h))], r[i] ? 'g' : 'r', {o, tip: `Câu ${i + 1} ${r[i] ? 'đúng' : 'sai'}: $${b > .5 ? NM(z[i]) : a > .5 ? NM((x - m) * c, 3) : NM(x * c)}$`}); return h; }); };
      const q = s(3) * 3, rise = clamp(q * 1.5, 0, 1), a2 = ease(clamp(q - 1, 0, 1)), b2 = ease(clamp(q - 2, 0, 1)), front = row(1, ease(s(1)), ease(s(2)), 1);
      if (s(3)) { row(u.c, a2, b2, rise); if (b2 > .9 && d) [[0, n, 'g'], [n, 8, 'r']].forEach(([a, b, c]) => w.sheet([X(a) - .17, Y(1) - .15, front[a]], [(b - a) * .52 - .18, 0, 0], [0, Y(u.c) - Y(1) + .3, 0], c, {o: (b2 - .9) * 3.2})); w.grip('c', [X(7) + .45, Y(u.c), .02], {r: .1, c: 'o', move: 'y', label: 'Nhân phần thưởng với', val: '×' + N(u.c)}); w.text([X(7) + .45, Y(u.c), 0], '×' + N(u.c), {c: 'o', w: 700, dy: 19}); }
      const txt = i => { const t = k > 1 ? z[i] : k ? r[i] - m : r[i]; return (k && t > 0 ? '+' : '') + N(t); };
      if (s(k) === 1 || !k) [n > 0 && ['g', Math.floor((n - 1) / 2)], n < 8 && ['r', n > 3 ? 7 : n + Math.floor((7 - n) / 2)]].filter(Boolean).forEach(([c, i]) => w.text([X(i), Y(1), front[i]], txt(i), {c, w: 700, z: 16, dy: k && front[i] < 0 ? 15 : -13}));
      w.grip('n', [X(n) - .26, Y(1) - .35, .02], {r: .09, c: 'g', move: 'x', label: 'Số câu đúng trên 8', val: n + ' câu'}); w.text([X(n) - .26, Y(1) - .35, 0], `${n}/8 đúng`, {c: 'g', w: 700, dy: 20, a: n > 6 ? 'end' : n < 2 ? 'start' : 'middle', dx: n > 6 ? 16 : n < 2 ? -16 : 0});
      w.hud(200, 291, s(3) ? `hàng sau: điểm nhân ${N(u.c)}, advantage như cũ` : ['độ cao: điểm thô', 'độ cao: điểm trừ trung bình', 'độ cao: advantage'][Math.min(k, 2)], {c: s(3) ? 'o' : 'd', w: s(3) ? 700 : 500, o: s(3) && s(3) < 1 ? 0 : 1});
    }};
  },
  say({k, u, v}) { const g = SPACE.grouprew.make(v, u); return k < 3 ? 'Nắm chấm xanh lá để đổi số câu đúng trong nhóm.' : g.d ? `Điểm thô nhân $${NM(u.c)}$ thì độ lệch chuẩn cũng nhân $${NM(u.c)}$, thành $${NM(g.d * u.c)}$. Chia xong, hai thừa số triệt tiêu. Kéo núm cam thử số khác.` : 'Độ lệch chuẩn vẫn bằng 0, nhân với số nào cũng không tạo ra khác biệt.'; },
  grab: {n(p, {set}) { set('n', p[0] / .52 + 4); }, c(p, {u}) { u.c = clamp(Math.round((p[1] + .9) / .24 + 1), 3, 10); }}
};

/* Từ trái sang phải là từ khó tới dễ, đi ra xa là kỹ năng tăng. Sống núi là chỗ tỉ lệ đúng bằng 50%. */
SPACE.curriculum = {
  view: {at: [0, -.12, .18], span: 5.05, yaw: -24, pitch: 40, floor: -.02},
  own: () => ({a: -1.4}),
  make(v, u) {
    const b = [-3.5, -2, -.8, .4, 1.8], X = a => (a + .85) * .72, Y = k => (k - 2) * .72, f = p => 2 * p * (1 - p), H = 2.3, P = (a, k, up = 0) => [X(a), Y(k), f(K.sig(a + k)) * H + up];
    return {f, draw(w, s, {k}) {
      const t = K.stage(seq(5, i => [i]), s)[0], end = Math.max(t, .12), ok = p => p > .2 && p < .8, n = Math.max(3, Math.round(t * 10));
      w.grid({x: [X(-4.2), X(2.5)], y: [Y(0), Y(4)], step: .48}); w.skin((a, c) => P(mix(-4.2, 2.5, a), end * c), {n: [46, Math.max(2, Math.round(end * 9))], c: 's3', c2: 'g', o: .94, wire: 0, shade: (a, c) => { const p = K.sig(mix(-4.2, 2.5, a) + end * c); return clamp((f(p) - .24) / .16, 0, 1) * .75; }});
      w.line(seq(61, i => P(mix(-4.2, 2.5, i / 60), end, .012)), 'b', {r: .026});
      [...b, u.a].forEach((a, i) => {
        const p = K.sig(a + t), me = i === 5, q = P(a, t, .13), tip = `Tỉ lệ đúng $${NM(100 * p, 0)}\\%$, hai câu khác nhau $${NM(100 * f(p), 0)}\\%$ số lần`;
        if (t > .03) w.line(seq(n, j => P(a, t * j / (n - 1), .015)), me ? 'o' : 'd', {r: me ? .022 : .011});
        if (me) w.grip('mine', q, {r: .12, c: 'o', move: 'x', label: 'Độ khó của bài cam', val: `tỉ lệ đúng ${pc(Math.round(p * 100) / 100)}`, tip}); else { w.ball(q, .13, ok(p) ? 'g' : 'd', {tip}); w.text(q, i + 1, {w: 700, dy: -17, z: 14}); }
      });
      w.text([X(-4.2), Y(0), 0], 'bài khó', {c: 'd', a: 'end', dx: 0, dy: 3}); w.text([X(2.5), Y(0), 0], 'bài dễ', {c: 'd', a: 'end', dy: 17, dx: 10}); w.arrow([X(2.5) + .12, Y(0), 0], [X(2.5) + .12, Y(4) + .15, 0], 'd', {r: .014, head: .13}); if (k < 3) w.text([X(2.5) + .12, Y(4) + .15, 0], 'kỹ năng', {c: 'd', dy: -12});
      if (k === 4) w.text(P(-1.75, 1.3), 'vùng vừa sức', {c: 'g', w: 700});
      w.hud(200, 291, 'độ cao: hai câu trả lời hay khác nhau tới đâu', {c: 'd', z: 13});
    }};
  },
  say({k, u}) { const p = K.sig(u.a + k); return k ? `Bài cam: tỉ lệ đúng $${NM(100 * p, 0)}\\%$, hai câu trả lời khác nhau $${NM(200 * p * (1 - p), 0)}\\%$ số lần. Kéo nó lên sống núi thử.` : 'Mỗi bi là một bài. Kéo bi cam sang trái cho khó hơn, sang phải cho dễ hơn.'; },
  grab: {mine(p, {u}) { u.a = clamp(Math.round((p[0] / .72 - .85) * 10) / 10, -4, 2.3); }}
};

/* Mỗi hàng là một cách ra đề, hàng mới đứng phía trước. Vạch cam là số lần đạt trung bình, trôi dần về bên trái. */
SPACE.dials = {
  view: {at: [.3, -.2, .06], span: 5.25, yaw: 15, pitch: 48, floor: -.02},
  make(v) {
    const p = +v.p, ch = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; }, B = q => seq(9, k => ch(8, k) * q ** k * (1 - q) ** (8 - k)), gate = seq(9, k => (B(.03)[k] + B(.97)[k]) / 2), ms = [1, 2, 3, 8], ds = [gate, ...ms.map(m => B(p ** m))], X = k => (k - 4) * .46, Y = r => 1.5 - r * .76, H = 1.6;
    return {p, ms, ds, draw(w, s, {k}) {
      const edge = Y(k ? mix(k - 1, k, s(k)) : 0) - .42; w.sheet([X(.5), edge, 0], [.46 * 3, 0, 0], [0, Y(0) - edge + .35, 0], 'g', {o: .22});
      ds.forEach((d, r) => { if (r > k) return; const u = r === k && k ? ease(s(k)) : 1, on = r === k; w.rod([X(-.6), Y(r) - .21, .004], [X(8.6), Y(r) - .21, .004], .008, 'l');
        d.forEach((q, i) => w.box([X(i), Y(r), Math.max(.012, q * H * u) / 2], [.36, .36, Math.max(.012, q * H * u)], i > 0 && i < 4 ? 'g' : 'b', {tip: `Đạt ${i}/8 lần: $${NM(100 * q, 1)}\\%$ số đề`}));
        w.text([X(8.6), Y(r), 0], r ? `ghép ${ms[r - 1]}` : 'cổng sập', {c: on ? 't' : 'd', w: on ? 700 : 500, a: 'start', dx: 5, z: 13}); });
      const mean = r => [X(8 * p ** ms[r - 1]), Y(r) - .3, .05], dots = seq(k, i => mean(i + 1)); if (k > 1) w.line([...dots.slice(0, -1), w.lerp(dots[k - 2], dots[k - 1], s(k))], 'o', {r: .018});
      dots.forEach((q, i) => { if (i) w.ball(i === k - 1 ? w.lerp(dots[i - 1], q, s(k)) : q, .065, 'o', {tip: `Ghép ${ms[i]}: trung bình đạt $${NM(8 * p ** ms[i])}$ trên 8 lần`}); }); if (k) w.grip('p', dots[0], {r: .1, c: 'o', move: 'x', label: 'Tỉ lệ đạt mỗi yêu cầu', val: pc(p)});
      [0, 1, 3, 8].forEach(i => w.text([X(i), edge, 0], i, {c: i === 1 || i === 3 ? 'g' : 'd', w: 700, dy: 8}));
      w.hud(200, 291, 'số lần đạt trong 8 lần thử · thảm xanh lá: dải hữu ích', {c: 'd', z: 13});
    }};
  },
  say({k, v}) { const f = SPACE.dials.make(v); return k ? `Mỗi yêu cầu đạt $${NM(100 * f.p, 0)}\\%$, ghép ${f.ms[k - 1]} thì trung bình đạt $${NM(8 * f.p ** f.ms[k - 1])}$ trong 8 lần. Kéo chấm cam để đổi trình độ model.` : 'Hai cột ở hai đầu: đề kiểu này không cho biết model đang tiến bộ hay không.'; },
  grab: {p(q, {set}) { set('p', clamp((q[0] / .46 + 4) / 8, 0, 1)); }}
};

}

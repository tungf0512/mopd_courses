{ const K = ANIM_V5.kit;
/* Bảy cảnh riêng trong không gian: con đường xác suất, sân bốn ô, lòng chảo trên tam giác, sườn đồi của hai núm, hồ nước KL, vòng ngân sách trên dốc reward, nước và đáy cốc. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), calc = (n, ...a) => ANIM_V5.scenes[n].calc(...a), near = (x, d) => Math.round(x / d) * d;

/* SP2. Chiều sâu là các bước token. Bề rộng của làn là xác suất đi qua, độ cao là xác suất của riêng bước ấy. */
SPACE.sp2flip = {
  view: {at: [-.12, 1.62, .38], span: 5.1, yaw: -27, pitch: 33, floor: -.01},
  make(v) {
    const c = calc('sp2flip', v), {p2, pW, gW, flip} = c, X0 = -1.6, Y1 = 1.7, Y2 = 3.4, HZ = 1.5, T0 = .07, xa = 0, xb = 1.28, xw = 1.28 * p2;
    return {draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), up = ease(part(s(3), 0, .5)), lev = ease(part(s(3), .55, 1)), e4 = s(4), far = mix(Y1, Y2, e1);
      const slab = (x0, x1, y0, y1, h, col, o) => { if (x1 - x0 > .04 && y1 - y0 > .04) w.box([(x0 + x1) / 2, (y0 + y1) / 2, h / 2], [x1 - x0 - .03, y1 - y0 - .03, h], col, o); };
      const hL = mix(T0, .5 * HZ, up), h1 = mix(T0, mix(.4, gW, lev) * HZ, up), h2 = mix(T0, mix(p2, gW, lev) * HZ, up);
      slab(X0, xa, 0, Y1, hL, 'b', {tip: 'Câu $L$ dừng ngay ở bước một: xác suất $0{,}5$'});
      slab(xa, xb, 0, Y1, h1, 'o', {tip: 'Bước một của $W$: xác suất $0{,}4$'});
      slab(xb, 1.6, 0, Y1, T0, 'd', {o: .55, tip: 'Rẽ sang các câu khác: $0{,}1$'});
      if (e1) { slab(xa, xw, Y1, far, h2, 'o', {tip: `Bước hai của $W$: kết thúc câu với xác suất $${NM(p2)}$`}); slab(xw, xb, Y1, mix(Y1, Y1 + .8, e1), T0, 'd', {o: .45, tip: `Phần của nhánh $W$ đi tiếp sang câu khác: $${NM(.4 - pW)}$`}); }
      // Vạch dừng ở cuối mỗi câu. Bề rộng của vạch là xác suất cả câu.
      w.rod([X0 + .04, Y1, hL + .03], [xa - .04, Y1, hL + .03], .035 + .02 * e2, e4 > .5 ? 'g' : 't', {tip: 'Câu $L$ kết thúc ở đây. Vạch rộng bằng xác suất cả câu: $0{,}5$'}); if (e1 === 1) w.rod([xa + .04, Y2, h2 + .03], [Math.max(xa + .1, xw - .04), Y2, h2 + .03], .035 + .02 * e2, 't', {tip: `Câu $W$ kết thúc ở đây. Vạch còn rộng $0{,}4\\times${NM(p2)}=${NM(pW)}$`});
      w.text([X0 + .8, 0, 0], 'L', {c: 'b', w: 700, z: 16, dy: 20}); w.text([xa + .64, 0, 0], 'W', {c: 'o', w: 700, z: 16, dy: 20});
      w.text([X0, Y1 / 2, 0], 'bước 1', {c: 'd', a: 'end', dx: -8, z: 12}); if (e1) w.text([X0, (Y1 + Y2) / 2, 0], 'bước 2', {c: 'd', a: 'end', dx: 4, z: 12, o: e1 * (1 - up)});
      if (e2) { w.text([X0 + .8, Y1, hL], 'cả câu 0,5', {c: e4 > .5 ? 'g' : 'b', w: 700, dy: -10, dx: -10, o: e2}); w.text([xa + xw / 2, Y2, h2], 'cả câu ' + N(pW), {c: 'o', w: 700, dy: -10, o: e2}); }
      if (up > .6) { const o = part(up, .6, 1); w.text([X0 + .8, Y1 * .45, hL], N(.5), {w: 700, z: 15, dy: -8, c: e4 && !flip ? 'g' : 't', o}); w.text([xa + .64, Y1 * .45, h1], lev > .5 ? N(gW) : '0,4', {w: 700, z: 15, dy: -8, c: e4 && flip ? 'g' : 't', o}); if (lev < .5) w.text([xa + xw / 2, (Y1 + Y2) / 2, h2], N(p2), {w: 700, z: 15, dy: -8, o}); }
      if (s(3)) w.hud(200, 290, e4 > .5 ? `bề rộng: L thắng · độ cao: ${flip ? 'W' : 'L cũng'} thắng` : lev > .5 ? `san đều hai bước của W: độ cao ${N(gW)}` : 'độ cao: xác suất của riêng từng bước', e4 > .5 ? {c: 'g', w: 700} : {c: 'd', z: 12});
      if (k >= 1 && e1 === 1) w.grip('wide', [xw, Y2, h2 + .03], {r: .11, c: 'o', move: 'x', label: 'Bước hai của W chắc tới đâu', val: N(p2)});
    }};
  },
  say({k, v}) { const c = calc('sp2flip', v); return k < 2 ? 'Mỗi làn rộng bằng phần xác suất đi qua nó. Đi càng xa, làn của một câu càng hẹp lại.' : k < 3 ? `Cuối đường, làn của $W$ còn rộng $${NM(c.pW)}$, làn của $L$ rộng $0{,}5$.` : `Bước hai của $W$ là $${NM(c.p2)}$: theo bề rộng $L$ thắng, theo độ cao ${c.flip ? '$W$ thắng. Hai thước đo cãi nhau.' : '$L$ cũng thắng. Hai thước đo đồng ý.'}`; },
  grab: {wide(p, {set}) { set('p', p[0] / 1.28); }}
};

/* GR2. Hai chiều của sân là may rủi của hai câu trong nhóm. Diện tích là xác suất, độ cao là phần A nhận. */
SPACE.gr2pair = {
  view: {at: [.1, .05, -.16], span: 5.6, yaw: -29, pitch: 33},
  make(v) {
    const c = calc('gr2pair', v), {d, qA, qB, win, lose, mean, pts, n} = c, S = 3, O = -1.5, xs = O + S * qB, ys = O + S * qB, HZ = 2;
    /* Bốn ô: [x0, x1, y0, y1, phần A nhận, lời chú]. A trượt ở bên trái, B đúng ở phía gần. */
    const tiles = [[xs, 1.5, ys, 1.5, .5, `A đúng, B trượt: $${NM(win)}$ số nhóm, A nhận $+0{,}5$`], [O, xs, O, ys, -.5, `A trượt, B gặp may: $${NM(lose)}$ số nhóm, A nhận $-0{,}5$`], [O, xs, ys, 1.5, 0, `Cả hai cùng trượt: $${NM((1 - qA) * (1 - qB))}$ số nhóm, không ai được đẩy`], [xs, 1.5, O, ys, 0, `Cả hai cùng đúng: $${NM(qA * qB)}$ số nhóm, không ai được đẩy`]];
    const cell = ([x, y]) => { const px = O + S * (1 - x), py = O + S * (1 - y); return [px, py, tiles.findIndex(t => px >= t[0] && px <= t[1] && py >= t[2] && py <= t[3])]; };
    return {draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = s(4), e5 = ease(s(5)), top = cr => mix(cr * HZ * e3, mean * HZ, e5);
      if (e1 === 0) w.box([0, 0, -.03], [S, S, .06], 'l', {tip: 'Cả sân là mọi nhóm: mỗi nhóm một câu qua A, một câu qua B'});
      else tiles.forEach(([a0, a1, b0, b1, cr, tip]) => {
        // Sân tách đôi theo A rồi tách tiếp theo B: khe hở lớn dần.
        const g = .05, x0 = a0 + (a0 > O ? g * e1 : 0), x1 = a1 - (a1 < 1.5 ? g * e1 : 0), y0 = b0 + (b0 > O ? g * e2 : 0), y1 = b1 - (b1 < 1.5 ? g * e2 : 0);
        if (x1 - x0 < .02 || y1 - y0 < .02) return; const z = top(cr), col = e5 > .5 ? (mean > 0 ? 'g' : 'l') : e3 < .05 ? 'l' : cr > 0 ? 'g' : cr < 0 ? 'r' : 'l', mid = [(x0 + x1) / 2, (y0 + y1) / 2], size = [x1 - x0, y1 - y0];
        if (z > .06) w.box([...mid, z / 2], [...size, z], col, {tip}); else { w.box([...mid, z - .03], [...size, .06], col, {tip}); if (z < -.08) w.box([...mid, z / 2], [...size, -z], 'r', {o: .16, soft: 1}); }
      });
      if (e4) pts.forEach((p, i) => { const g = clamp(e4 * 62 - i, 0, 12) / 12; if (!g) return; const [x, y, j] = cell(p), cr = j < 0 ? 0 : tiles[j][4], z = top(cr) + .055; w.ball([x, y, mix(2, z, g * g)], .055, cr > 0 ? 'g' : cr < 0 ? 'r' : 'd', {o: Math.min(1, g * 3) * (1 - .7 * e5)}); });
      const zt = mean * HZ * e5, p1 = k < 3;
      if (!e1) w.text([0, 0, 0], 'mọi nhóm: một câu qua A, một câu qua B', {c: 'd', z: 13});
      if (qB > .04) w.text([(O + xs) / 2, 1.5, zt], p1 ? 'A trượt ' + N(1 - qA) : 'A trượt', {c: 'd', z: 12, dy: -9, dx: -12, o: e1}); w.text([(xs + 1.5) / 2, O, 0], p1 ? 'A đúng ' + N(qA) : 'A đúng', {c: 'd', z: 12, dy: 20, dx: 8, o: e1});
      if (qB > .04) w.text([1.5, (O + ys) / 2, 0], p1 ? 'B đúng ' + N(qB) : 'B đúng', {c: 'd', z: 12, a: 'start', dx: 10, dy: 10, o: e2}); w.text([1.5, ys + .5, 0], p1 ? 'B trượt ' + N(1 - qB) : 'B trượt', {c: 'd', z: 12, a: 'start', dx: 14, o: e2});
      if (e3 > .5 && e5 < .5) { const o = part(e3, .5, 1) * (1 - e5 * 2); if (qA > .3) w.text([(xs + 1.5) / 2, (ys + 1.5) / 2, .5 * HZ], '+0,5', {w: 700, z: 15, dy: -8, o}); if (qB > .08) w.text([(O + xs) / 2, (O + ys) / 2, -.5 * HZ], '−0,5', {w: 700, z: 15, c: 't', dy: qB > .25 ? 6 : 22, dx: -4, o}); }
      if (e5 > .5) w.text([0, 0, mean * HZ], (mean > 0 ? '+' : '') + N(mean), {w: 700, z: 17, c: mean > 0 ? 'g' : 't', dy: -10, o: part(e5, .5, 1)});
      if (k === 4) w.hud(200, 290, `nhóm nói ngược: ${n} trên 50 (minh họa)`, {c: 'r', w: 700}); if (k === 5) w.hud(200, 290, 'san đều mọi ô: phần A nhận về trung bình', {c: 'd', z: 12});
      if (k >= 2 && k < 5 && s(2) === 1) w.grip('mix', [xs, ys, .12], {r: .12, c: 'o', move: [1, 1, 0], label: 'A hơn B bao nhiêu', val: `${N(qA)} và ${N(qB)}`});
    }};
  },
  say({k, v}) { const c = calc('gr2pair', v); return k < 3 ? 'Chiều ngang là may rủi của câu qua A, chiều sâu là may rủi của câu qua B. Diện tích mỗi ô là phần nhóm rơi vào đó.' : `Với $${NM(c.qA)}$ và $${NM(c.qB)}$: ô nói ngược chiếm $${NM(c.lose)}$ số nhóm, và trung bình A nhận $${NM(c.mean)}$.`; },
  grab: {mix(p, {set}) { set('d', 1 - 2 * clamp(((p[0] + p[1]) / 2 + 1.5) / 3, 0, .5)); }}
};

/* KD5. Sàn là tam giác của mọi phân phối trên A, B, C. Độ cao là KL tới teacher. Student chỉ đi được trên một đường. */
SPACE.kd5floor = {
  view: {at: [.06, 1.4, .52], span: 5.5, yaw: -27, pitch: 33, floor: -.02},
  own: () => ({u: .6}),
  make(v, u) {
    const c = calc('kd5floor', v), {q, loss, us, best, floor, fw, klTo, Pu, gap} = c, H = 1.45, CAP = 1.15, pos = p => [-2 * p[0] + 2 * p[1], 3.464 * p[2]], hz = z => Math.min(z, CAP) * H, on = floor > 1e-6, me = clamp(u.u, .36, .97);
    const caps = [...c.caps]; caps[5] = `Tại chỗ bạn đặt, $u=${NM(me)}$, loss là $${NM(loss(me), 3)}=${NM(floor, 3)}+${NM(gap(me), 3)}$: sàn do không vẽ được, cộng thêm phần do chưa tối ưu xong.`;
    return {
      caps,
      draw(w, s, {k}) {
        const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = s(4), e5 = ease(s(5)), at = (p, z = 0) => [...pos(p), z], uu = mix(mix(me, us, e3), me, e5), Q = at(q, .05);
        w.skin((a, b) => { const p = [(1 - b) * (1 - a), (1 - b) * a, b].map(x => x * .964 + .012); return at(p, hz(klTo(p)) * e2); }, {n: [30, 30], c: 'b', c2: 'p', lo: 0, hi: CAP * H, o: mix(.5, .6, e2), wire: 5, tip: fw ? 'Độ cao là forward KL tới teacher' : 'Độ cao là reverse KL tới teacher'});
        w.line([[-2, 0, 0], [2, 0, 0], [0, 3.464, 0], [-2, 0, 0]], 'd', {r: .016});
        w.text([-2, 0, 0], 'A', {w: 700, z: 15, dy: 16, dx: -8}); w.text([2, 0, 0], 'B', {w: 700, z: 15, dy: 18, dx: 6}); w.text([0, 3.464, 0], 'C', {w: 700, z: 15, dy: -10, dx: 12});
        // Đoạn của student, và hàng rào dựng trên nó: loss dọc đoạn ấy.
        const L0 = at(Pu(.99), .03), L1 = at(Pu(.02), .03); if (e1) w.rod(L0, w.lerp(L0, L1, e1), .03, 't', {tip: 'Họ student: mọi $p(u)=[u/2;\\,u/2;\\,1-u]$'});
        if (e1 > .5 && k < 2) w.text(at(Pu(.4)), 'họ student', {c: 't', a: 'start', dx: 10, dy: 4, z: 12, o: part(e1, .5, 1)});
        if (e2) { const us2 = seq(41, i => mix(.36, .975, i / 40)); w.skin((a, b) => { const t = mix(.36, .975, a); return at(Pu(t), b * hz(loss(t)) * e2); }, {n: [40, 1], c: 'o', o: .22, wire: 0}); w.line(us2.map(t => at(Pu(t), hz(loss(t)) * e2)), 'o', {r: .028, tip: 'Loss của student khi vặn núm $u$'}); }
        w.grip('q', Q, {r: .11, c: 'o', move: 'x', label: 'Teacher cho A bao nhiêu', val: N(c.a)}); w.text(Q, 'teacher', {c: 'o', w: 700, z: 12, dy: 20, dx: -8});
        if (e4 && on) { const F = at(best, 0), T1 = at(best, hz(floor)); w.rod(F, w.lerp(F, T1, e4), .04, 'r', {tip: `Sàn: $${NM(floor, 3)}$ nat, không cách nào xuống thấp hơn`}); w.dash([Q[0], Q[1], .03], [F[0], F[1], .03], 'r', {r: .014, o: e4}); w.text(T1, 'sàn ' + N(floor, 3), {c: 'r', w: 700, a: 'start', dx: 12, dy: -2, o: e4}); const a0 = at(Pu(.36), hz(floor)), a1 = at(Pu(.975), hz(floor)); w.dash(a0, a1, 'r', {r: .012, o: e4 * .8}); }
        if (e4 && !on) w.text(at(best, .3), 'không có sàn', {c: 'g', w: 700, a: 'start', dx: 12, o: e4});
        const P = at(Pu(uu), hz(loss(uu)) * e2), held = k < 3 || k === 5;
        if (e5 && Math.abs(uu - us) > .01) { const b0 = at(Pu(uu), 0), b1 = at(Pu(uu), Math.min(hz(floor), P[2])); if (on) w.rod(b0, b1, .035, 'r'); w.rod(b1, P, .035, 'o', {tip: `Phần do chưa tối ưu xong: $${NM(gap(uu), 3)}$ nat`}); }
        if (e1 === 1 || k > 1) { if (held && (k !== 5 || s(5) === 1)) w.grip('u', w.add(P, [0, 0, .1]), {r: .12, c: 'r', move: 'y', label: 'Núm u của student', val: N(me)}); else w.ball(w.add(P, [0, 0, .1]), .12, 'r', {tip: `Student tại $u=${NM(uu, 3)}$`}); }
        if (k >= 2) w.hud(200, 291, `loss tại u = ${N(uu, 2)}: ${N(loss(uu), 3)} nat`, {c: 'd', z: 12});
      }
    };
  },
  say({k, v, u}) { const c = calc('kd5floor', v), me = clamp(u.u, .36, .97), p = c.Pu(me); return k < 2 ? `Chấm đỏ là student của bạn: $u=${NM(me)}$, tức $[${p.map(x => NM(x, 3)).join(';\\,')}]$. Nó chỉ trượt được dọc một đường.` : `Tại $u=${NM(me)}$ loss là $${NM(c.loss(me), 3)}$ nat. Chỗ thấp nhất trên đường này là $${NM(c.floor, 3)}$.`; },
  grab: {
    q(p, {set}) { set('a', (1.8 - p[0]) / 4); },
    u(p, {u}) { u.u = clamp(near(1 - p[1] / 3.464, .01), .36, .97); }
  }
};

/* OD1. Sàn là hai núm của student, độ cao là KL của cả câu. Hai cách tính gradient cho hai con đường xuống. */
SPACE.od1dodge = {
  view: {at: [.05, 1.5, .5], span: 5.5, yaw: -30, pitch: 43, floor: -.03},
  own: () => ({s: [.5, .5]}),
  make(v, u) {
    const c = calc('od1dodge', v, u.s), {full, D, way, other, g0, start} = c, X = a => (a - .5) / .16 * 1.8, Y = g => (g - .42) / .46 * 3.2, G = seq(13, i => seq(13, j => D(.34 + .32 * i / 12, .42 + .46 * j / 12))).flat(), lo = Math.min(...G), hi = Math.max(...G), HH = 1.5 / (hi - lo);
    const Z = (a, g) => (D(a, g) - lo) * HH, cl = p => [clamp(p[0], .34, .66), clamp(p[1], .42, .88)];
    return {
      caps: c.caps,
      draw(w, s, {k}) {
        const e1 = ease(s(1)), e2 = ease(s(2)), on = (p, d = 0) => { const q = cl(p); return [X(q[0]), Y(q[1]), Z(...q) * e1 + d]; };
        w.surf((x, y) => Z(.5 + x / 1.8 * .16, .42 + y / 3.2 * .46) * e1, {x: [-1.8, 1.8], y: [0, 3.2], n: [28, 28], c: 'b', c2: 'p', lo: 0, hi: 1.5, o: .86, wire: 4, tip: 'Độ cao là KL của cả câu'});
        w.axes({at: [-1.8, 0, 0], x: [-1.8, 2.05, 'α'], y: [0, 3.5, 'γ']});
        w.dash(on([.5, .42], .03), on([.5, .88], .03), 't', {r: .012, o: .6, gap: .14}); w.ball(on([.5, .8], .07), .09, 'g', {tip: 'Teacher muốn $\\alpha=0{,}5$ và $\\gamma=0{,}8$'}); if (k !== 2 || start[1] < .7) w.text(on([.5, .8], .07), 'teacher', {c: 'g', w: 700, z: 12, dy: -14});
        const n = mix(0, 8, s(3)) + mix(0, 72, s(4)), kk = Math.floor(n), q = way[kk + 1] ? way[kk].map((z, i) => mix(z, way[kk + 1][i], n - kk)) : way[kk], S0 = on(start, .1);
        if (s(4) === 1) w.line(other.filter((_, i) => i < 30 || i % 5 === 0).map(p => on(p, .04)), 'd', {r: .015, o: .8, tip: full ? 'Đường của cách giữ tiền tố cố định' : 'Đường của gradient cả câu'});
        if (n > 0) w.line([...way.slice(0, kk + 1), q].filter((_, i, l) => i < 30 || i % 4 === 0 || i === l.length - 1).map(p => on(p, .05)), 'o', {r: .03});
        if (e2 && !s(3)) { const A = w.add(S0, [0, 0, .16]), fy = -g0[1] * 5.2 * e2, fx = -g0[0] * 5.2 * 1.8 / .16 * .46 / 3.2 * e2;
          w.arrow(A, w.add(A, [0, fy, 0]), 'g', {r: .035, tip: `Phần sửa: đạo hàm theo núm của nhánh B là $${NM(g0[1], 4)}$`}); w.text(w.add(A, [0, fy, 0]), 'sửa', {c: 'g', w: 700, a: 'start', dx: 9, dy: 2, o: e2});
          if (Math.abs(g0[0]) > .002) { w.arrow(A, w.add(A, [fx, 0, 0]), 'r', {r: .035, tip: `Phần ở gốc: đạo hàm theo núm rẽ là $${NM(g0[0], 4)}$`}); w.text(w.add(A, [fx, 0, 0]), full && Math.abs(start[0] - .5) < .004 ? 'né' : 'về gốc', {c: 'r', w: 700, a: fx > 0 ? 'start' : 'end', dx: fx > 0 ? 8 : -8, dy: 4, o: e2}); } }
        if (k < 3) w.grip('s', S0, {r: .12, c: 'o', label: 'Chỗ student xuất phát', val: `α = ${N(start[0])}, γ = ${N(start[1])}`}); else w.ball(on(q, .1), .12, 'o', {tip: `$\\alpha=${NM(q[0], 3)}$, $\\gamma=${NM(q[1], 3)}$`});
        if (k >= 1) w.hud(200, 291, `KL cả câu: ${N(D(...q), 3)} · rẽ vào A: ${N(q[0], 3)}`, {c: 'd', z: 12});
      }
    };
  },
  say({k, v, u}) { const c = calc('od1dodge', v, u.s); return k < 3 ? `Thả student ở $\\alpha=${NM(u.s[0])}$, $\\gamma=${NM(u.s[1])}$: KL cả câu là $${NM(c.D(...u.s), 3)}$ nat. Đạo hàm theo núm ở gốc là $${NM(c.g0[0], 4)}$.` : `Xuất phát từ $\\alpha=${NM(u.s[0])}$: dọc đường $\\alpha$ đi xa nhất tới $${NM(c.far, 3)}$ và dừng ở $${NM(c.end[0], 3)}$.`; },
  grab: {s(p, {u}) { u.s = [clamp(near(.5 + p[0] / 1.8 * .16, .01), .38, .62), clamp(near(.42 + p[1] / 3.2 * .46, .01), .46, .84)]; }}
};

/* KL1. Sàn là cặp (b, a), độ cao là KL hai ngả. Nước dâng tới trần: phần ngập là những cặp còn được phép. */
SPACE.kl1bound = {
  view: {at: [.05, .1, .42], span: 5.9, yaw: -38, pitch: 40, floor: -.03},
  make(v) {
    const c = calc('kl1bound', v), {b, de, d2, top, bot, hi, lo, pin, ratio} = c, S = 3.4, HZ = 9, CAP = .14, X = x => (x - .5) * S, zw = de * HZ, G = seq(41, i => .004 + .992 * i / 40);
    return {draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = s(4), e5 = ease(s(5)), lv = zw * e2, P = (x, a, z) => [X(x), X(a), z];
      w.surf((x, y) => Math.min(d2(clamp(y / S + .5, .004, .996), clamp(x / S + .5, .004, .996)), CAP) * HZ * e1, {x: [-S / 2, S / 2], y: [-S / 2, S / 2], n: [44, 44], c: 's3', c2: 'r', lo: 0, hi: CAP * HZ, o: .96, wire: 4, tip: 'Độ cao là KL hai ngả $d(a\\Vert b)$, cắt ngang ở $0{,}14$ cho dễ nhìn'});
      w.rod(P(0, 0, .02), P(1, 1, .02), .016, 't', {tip: 'Đường chéo: $a=b$, KL hai ngả bằng $0$'});
      w.text(P(1, 0, 0), 'b = q(A)', {c: 'd', z: 12, dy: 18, dx: -18}); w.text(P(0, 1, 0), 'a = p(A)', {c: 'd', z: 12, dy: -8, dx: -22}); if (k < 3) w.text(P(0, 0, 0), '0', {c: 'd', z: 12, dy: 16, dx: -6});
      if (k < 3) { w.ball(P(b, b, .05), .08, 'g', {tip: `Sự kiện đang xét: dưới $q$ nó xảy ra với xác suất $${NM(b)}$`}); w.text(P(b, b, .05), 'sự kiện: b = ' + N(b), {c: 'g', w: 700, z: 12, a: b > .7 ? 'end' : 'start', dx: b > .7 ? -12 : 12, dy: 4}); }
      if (e2) { w.sheet([-S / 2, -S / 2, lv], [S, 0, 0], [0, S, 0], 'b', {o: .42, tip: `Mặt nước ở $\\delta=${NM(de, 3)}$ nat`}); w.line(G.map(x => P(x, top(x), lv + .01)), 'b', {r: .018}); w.line(G.map(x => P(x, bot(x), lv + .01)), 'b', {r: .018});
        w.grip('d', [S / 2 + .12, -S / 2, lv], {r: .11, c: 'b', move: 'z', label: 'Trần của KL', val: N(de, 3) + ' nat'}); w.text([S / 2 + .12, -S / 2, lv], 'δ = ' + N(de, 3), {c: 'b', w: 700, z: 12, a: 'start', dx: 12, dy: 4, o: e2}); }
      if (e4) { const o = {r: .016, o: e4, gap: .13}; w.dash(P(0, pin, lv + .02), P(1 - pin, 1, lv + .02), 'o', o); w.dash(P(pin, 0, lv + .02), P(1, 1 - pin, lv + .02), 'o', o); w.text(P(1 - pin, 1, lv), 'Pinsker', {c: 'o', w: 700, z: 12, dy: -10, o: e4}); }
      if (e5) { const m = Math.min(1, 1 / ratio); w.rod(P(0, 0, lv + .03), w.lerp(P(0, 0, lv + .03), P(m, Math.min(1, ratio), lv + .03), e5), .028, 'r', {tip: `Tia này dốc $${NM(ratio, 2)}$: $a$ gấp ngần ấy lần $b$`}); w.hud(200, 290, `a có thể gấp ${N(ratio, 2)} lần b`, {c: 'r', w: 700}); }
      if (e3) { const z = lv + .04; w.sheet(P(b, 0, 0), [0, S, 0], [0, 0, 1.3], 'd', {o: .13 * e3}); w.rod(P(b, lo, z), P(b, mix(lo, hi, e3), z), .05, 'g', {tip: `$a$ nằm từ $${NM(lo, 3)}$ tới $${NM(hi, 3)}$`}); w.ball(P(b, hi, z), .075, 'g', {tip: `Cao nhất: $a=${NM(hi, 3)}$`}); w.ball(P(b, lo, z), .075, 'g', {tip: `Thấp nhất: $a=${NM(lo, 3)}$`});
        w.grip('b', P(b, 0, 0).map((x, i) => i === 1 ? x - .16 : x), {r: .11, c: 'g', move: 'x', label: 'Xác suất của sự kiện dưới q', val: N(b)}); if (k < 5) w.hud(200, 290, `b = ${N(b)}: a từ ${N(lo, 3)} tới ${N(hi, 3)}`, {c: 'g', w: 700}); }
    }};
  },
  say({k, v}) { const c = calc('kl1bound', v); return k < 2 ? 'Thung lũng chạy dọc đường chéo: ở đó hai mô hình cho sự kiện cùng một xác suất.' : k < 3 ? `Nước dâng tới $\\delta=${NM(c.de, 3)}$ nat. Chỗ nào còn nhô lên khỏi mặt nước là cặp đã bị loại.` : `Với $b=${NM(c.b)}$ và trần $${NM(c.de, 3)}$ nat: $a$ lên được tới $${NM(c.hi, 3)}$, gấp $${NM(c.ratio, 2)}$ lần $b$.`; },
  grab: {b(p, {set}) { set('b', p[0] / 3.4 + .5); }, d(p, {set}) { set('d', p[2] / 9); }}
};

/* KL2. Sàn là mặt phẳng của ba xác suất quanh policy đang đứng, độ cao là reward tăng thêm. Vòng là mọi bước tốn cùng một lượng KL. */
SPACE.kl2step = {
  view: ({v}) => v.p === 'even' ? {at: [0, -.05, -.12], span: 5.9, yaw: -24, pitch: 31} : {at: [0, .05, .05], span: 5.2, yaw: -24, pitch: 31},
  own: () => ({th: 2.5}),
  make(v, u) {
    const c = calc('kl2step', v), {p, dE, dN, gE, gN, ring, same, dot, r} = c, Z3 = 5, HG = 11, flat = d => [(-2 * d[0] + 2 * d[1]) * Z3, 3.464 * d[2] * Z3], at = (d, t = 1, dz = 0) => { const f = flat(d); return [f[0] * t, f[1] * t, dot(d, r) * HG * t + dz]; };
    const R = 2.05, yb = Math.max(-R, -3.464 * p[2] * Z3), gain = d => dot(d, r), slope = flat(dE), sl = gE * HG / (slope[0] ** 2 + slope[1] ** 2), zp = (x, y) => (x * slope[0] + y * slope[1]) * sl, mine = ring(u.th);
    return {
      mine: gain(mine),
      draw(w, s, {k}) {
        const e1 = ease(s(1)), e2 = s(2), e3 = ease(s(3)), e4 = ease(s(4)), e5 = s(5);
        w.sheet([-R, yb, 0], [2 * R, 0, 0], [0, R - yb, 0], 's3', {o: .7, tip: 'Mặt phẳng của ba xác suất, nhìn gần quanh $p$'});
        w.skin((a, b) => { const x = mix(-R, R, a), y = mix(yb, R, b); return [x, y, zp(x, y)]; }, {n: [10, 10], c: 'b', c2: 'o', lo: -1, hi: 1, o: .34, wire: 2, tip: 'Độ cao là reward trung bình so với chỗ đang đứng'});
        if (yb > -R) { w.rod([-R, yb, .01], [R, yb, .01], .025, 'd', {tip: 'Cạnh AB của tam giác: ở đây C bằng $0$'}); w.text([-R, yb, 0], 'cạnh AB: C = 0', {c: 'd', z: 12, a: 'start', dy: 18}); }
        w.text([0, R, zp(0, R)], 'về C', {c: 'd', z: 12, dy: -8}); w.text([R, 0, zp(R, 0)], 'về B', {c: 'd', z: 12, a: 'start', dx: 8}); w.text([-R, 0, zp(-R, 0)], 'về A', {c: 'd', z: 12, a: 'end', dx: -8});
        w.ball([0, 0, 0], .09, 't', {tip: `Policy đang đứng: $[${p.map(x => NM(x)).join(';\\,')}]$`}); w.text([0, 0, 0], 'p', {w: 700, z: 15, dy: 20, dx: -10});
        if (e2) { const m = Math.max(2, Math.round(72 * e2)), loop = seq(m + 1, i => at(ring(i / 72 * 2 * Math.PI))); w.line(loop, 't', {r: .03, tip: `Mọi bước tốn $\\delta=${NM(c.de, 3)}$ nat theo công thức bậc hai`}); w.line(loop.map(q => [q[0], q[1], .012]), 'd', {r: .012, o: .7}); }
        const post = (d, col, t, tip) => { const q = at(d, t); w.rod([q[0], q[1], 0], q, .018, col, {o: .8}); w.ball(q, .08, col, {tip}); };
        if (e1) { const t = s(3) ? Math.max(.45, e3) : .45 * e1; w.arrow([0, 0, .02], at(dE, t, .02), 'o', {r: .035, tip: 'Gradient thường: rút từ A, dồn sang C'}); if (e3 > .9) { post(dE, 'o', 1, `Theo gradient thường: reward tăng $${NM(gE, 3)}$`); if (!same || k < 4) w.text(at(dE), '+' + N(gE, 3), {c: 'o', w: 700, dy: -14, o: part(e3, .9, 1)}); } }
        if (e4) { w.arrow([0, 0, .02], at(dN, e4, .02), 'g', {r: .035, tip: 'Natural gradient: $\\Delta_i\\propto p_i(r_i-\\bar r)$'}); if (e4 > .9) { post(dN, 'g', 1, `Natural gradient: reward tăng $${NM(gN, 3)}$`); w.text(at(dN), '+' + N(gN, 3), {c: 'g', w: 700, dy: -14, dx: same ? 0 : 14, o: part(e4, .9, 1)}); } }
        if (e2 === 1 && k < 4) { const q = at(mine); w.rod([q[0], q[1], 0], q, .016, 'r', {o: .7}); w.grip('th', q, {r: .11, c: 'r', label: 'Hướng bạn muốn thử', val: (gain(mine) >= 0 ? '+' : '') + N(gain(mine), 3)}); }
        if (k >= 2 && k < 4) w.hud(200, 291, `hướng của bạn: reward ${gain(mine) >= 0 ? '+' : ''}${N(gain(mine), 3)}`, {c: 'r', w: 700});
        if (k === 5) w.hud(200, 291, `KL thật: ${N(c.kl(c.add(dE)), 4)} và ${N(c.kl(c.add(dN)), 4)} · định tiêu ${N(c.de, 3)}`, {c: 'd', z: 12});
      }
    };
  },
  say({k, v, u}) { const c = calc('kl2step', v), g = c.dot(c.ring(u.th), c.r); return k < 2 ? 'Mặt nghiêng là reward trung bình: càng về phía C càng cao.' : `Chấm đỏ là một bước tiêu đúng $${NM(c.de, 3)}$ nat theo hướng bạn chọn: reward đổi $${NM(g, 3)}$. Chỗ cao nhất của vòng là $+${NM(c.gN, 3)}$.`; },
  grab: {th(p, {u}) { u.th = near(Math.atan2(p[1], p[0]), Math.PI / 60); }}
};

/* TM2. Ngang là tần suất trong dữ liệu, sâu là tỉ số k, cao là đóng góp f. Thể tích là tổng; đáy cốc là mẫu số. */
SPACE.tm2glass = {
  view: {at: [.05, 1.25, .8], span: 6.4, yaw: -24, pitch: 30, floor: -.01},
  make(v) {
    const c = calc('tm2glass', v), {f, k, M, steps, lo} = c, SY = 1.6, HZ = .8, x0 = [-2.75, -1.65], GX = [.75, 2.75];
    return {draw(w, s, {k: kk}) {
      const blend = g => steps.reduce((x, z, i) => i ? mix(x, g(z), ease(s(i))) : g(z), 0), dk = blend(z => z.k), dm = blend(z => z.m), base = blend(z => z.base), vol = blend(z => z.vol), level = vol / base, e2 = s(2);
      w.grid({x: [-3, -.4], y: [0, 3.2], step: .4, z: 0});
      seq(2, i => { const dep = mix(1, k[i], dk) * SY, gone = dm * (1 - M[i]), h = f[i] * HZ, z0 = 0;
        w.box([x0[i] + .5, dep / 2, z0 + h / 2], [.96, dep, h], i ? 'p' : 'b', {o: 1 - .86 * gone, tip: `Kết quả ${i + 1}: gặp $\\tfrac12$ số lần, $k=${NM(k[i])}$, đóng góp $f=${f[i]}$` + (M[i] ? '' : '. Dải hiện tại bỏ nó')});
        if (gone < .5) w.text([x0[i] + .5, dep / 2, h], 'f = ' + f[i], {w: 700, dy: -8}); else w.text([x0[i] + .5, dep / 2, .1], 'bị bỏ', {c: 'r', w: 700, dy: -4, o: part(gone, .5, 1)});
        if (dk > .5) w.text([x0[i] + .5, 0, 0], 'k = ' + N(k[i]), {c: 'd', z: 12, dy: 18, o: part(dk, .5, 1)}); });
      if (kk >= 2) { const y0 = lo * SY, y1 = 2 * SY, o = kk === 2 ? e2 : 1; w.sheet([-2.9, y0, .012], [2.5, 0, 0], [0, y1 - y0, 0], 'g', {o: .22 * o, tip: `Dải giữ lại: $k$ từ $${NM(lo)}$ tới $2$`}); w.rod([-2.9, y0, .03], [-.4, y0, .03], .03, 'g', {o}); w.rod([-2.9, y1, .03], [-.4, y1, .03], .03, 'g', {o}); w.text([-.4, y1, 0], 'dải giữ lại', {c: 'g', w: 700, z: 12, a: 'start', dx: 6, dy: -6, o});
        if (o === 1) w.grip('lo', [-.28, y0, .05], {r: .11, c: 'g', move: 'y', label: 'Mép dưới của dải', val: N(lo)}); }
      // Cốc: đáy là mẫu số, lượng nước là tổng, mực nước là con số báo ra.
      const gd = base * SY, gm = [(GX[0] + GX[1]) / 2, gd / 2], top = 2.15 * HZ;
      w.box([gm[0], gm[1], top / 2], [2, gd, top], 's3', {o: .16, soft: 1}); w.box([gm[0], gm[1], level * HZ / 2], [1.94, Math.max(.02, gd - .06), level * HZ], 'g', {o: .82, tip: `Tổng $${NM(vol)}$ chia cho đáy $${NM(base)}$: mực nước $${NM(level)}$`});
      const m = 1.4 * HZ, ring = [[GX[0], 0, m], [GX[1], 0, m], [GX[1], gd, m], [GX[0], gd, m], [GX[0], 0, m]]; w.line(ring, 't', {r: .014, tip: 'Mức $1{,}4$: trung bình đúng theo đích'}); w.text([GX[1], 0, m], '1,4', {c: 'd', z: 12, a: 'start', dx: 8, dy: 4});
      w.text([gm[0], gm[1], Math.max(level * HZ, .05)], N(level), {w: 700, z: 17, c: 'g', dy: -10}); w.text([gm[0], 0, 0], 'đáy ' + N(base), {c: 'd', z: 12, dy: 18});
      w.hud(200, 291, 'ngang: tần suất trong dữ liệu · sâu: k · cao: f', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const c = calc('tm2glass', v), z = c.steps[k]; return `Thể tích các khối còn lại là $${NM(z.vol)}$. Đổ vào cốc có đáy $${NM(z.base)}$ thì mực nước là $${NM(z.level)}$` + (Math.abs(z.level - 1.4) < 1e-9 ? ', đúng vạch $1{,}4$.' : ', lệch khỏi vạch $1{,}4$.'); },
  grab: {lo(p, {set}) { set('lo', p[1] / 1.6); }}
};

}

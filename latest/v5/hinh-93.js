{ const K = ANIM_V5.kit;
/* Mặt loss có một lối đi chéo, không gian ý kiến của ba teacher, hộp token, sống lưng của lãi ròng, thanh xà dữ liệu, tấm ván giá, cái bập bênh. */
const {N, NM, pc, mix, sum, seq, clamp} = K, FILM = ANIM_V5.scenes;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), neg = z => String(z).replace('-', '−');

/* Ngang: câu trả lời khi theo A. Sâu: câu trả lời khi theo B. Cao: loss. Không thấy nhãn thì hai số phải bằng nhau, tức chỉ được đi trên lối chéo. */
SPACE.mi3label = {
  view: {at: [0, 0, .62], span: 5.7, yaw: 38, pitch: 27, floor: -.02},
  own: () => ({p: null}),
  make(v, u) {
    const S = FILM.mi3label, f = S.calc(v.m), W = 3.5, X = z => (z - .5) * W, H = .74, at = (a, b, h = 1, up = 0) => [X(a), X(b), S.loss(a, b) * H * h + up], lo = .04, hi = .96;
    const tie = (q, on) => { if (!on) return q; const m = (q[0] + q[1]) / 2; return [m, m]; }, e1 = u.p ? tie(u.p, f.one) : f.e1, e2 = u.p ? tie(u.p, !f.one) : f.e2;
    return {draw(w, s) {
      const h = ease(s(1)), g3 = s(3), g4 = s(4), wall = f.one ? ease(s(2)) * (1 - ease(part(g4, 0, .35))) : ease(part(g4, 0, .4)), roll = f.one ? part(g4, .3, 1) : ease(part(g4, .15, 1));
      const now = g4 ? (u.p || !f.one ? e1.map((z, i) => mix(z, e2[i], ease(roll))) : S.at(f.p2, roll)) : u.p && g3 === 1 ? e1 : S.at(f.p1, g3), l = S.loss(...now), P = at(...now, h, .11);
      w.grid({x: [-W / 2, W / 2], y: [-W / 2, W / 2], step: W / 10});
      w.arrow([-W / 2, -W / 2 - .12, 0], [W / 2 + .1, -W / 2 - .12, 0], 'd', {r: .014, head: .13}); w.arrow([W / 2 + .12, -W / 2, 0], [W / 2 + .12, W / 2 + .1, 0], 'd', {r: .014, head: .13});
      w.text([-.5, -W / 2 - .12, 0], 'nói gì khi theo A', {c: 'd', a: 'end', dx: -4, dy: 14}); w.text([W / 2 + .12, .3, 0], 'khi theo B', {c: 'd', a: 'start', dx: 10, dy: 10});
      if (h) w.skin((a, b) => at(mix(lo, hi, a), mix(lo, hi, b), h), {n: [36, 36], c: 'b', c2: 'p', lo: 0, hi: 1.5, o: .82, wire: 4});
      w.rod([X(.9), X(.1), 0], [X(.9), X(.1), .55], .022, 'g'); w.ball([X(.9), X(.1), .55], .1, 'g', {tip: 'Đích của hai teacher: $0{,}9$ khi theo A, $0{,}1$ khi theo B. Ở đúng chỗ này loss bằng $0$'}); w.text([X(.9), X(.1), .55], 'đích: 0,9 và 0,1', {c: 'g', w: 700, dy: -14});
      if (wall > .01) {
        w.skin((a, b) => { const z = mix(lo, hi, a), q = at(z, z, h); return [q[0], q[1], q[2] + b * .42 * wall]; }, {n: [30, 1], wire: 0, c: 'o', o: .42 * wall}); w.line(seq(31, i => { const z = mix(lo, hi, i / 30); return at(z, z, h, .02); }), 'o', {r: .026, o: wall});
        w.text(at(.8, .8, h, .42), 'hai câu phải giống nhau', {c: 'o', w: 700, dy: -14, o: wall});
      }
      if (s(2) && !g3) (f.one ? [[1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1]]).forEach(([a, b]) => w.arrow(at(now[0] + a * .05, now[1] + b * .05, 1, .16), at(now[0] + a * .15, now[1] + b * .15, 1, .16), 't', {r: .022, o: s(2)}));
      if (g3 && !u.p) { w.line(seq(25, i => at(...S.at(f.p1, g3 * i / 24), 1, .03)), 't', {r: .02}); if (g4 && f.one) w.line(seq(25, i => at(...S.at(f.p2, roll * i / 24), 1, .03)), 't', {r: .02}); }
      if (g3 === 1 && (!g4 || g4 === 1)) w.grip('ans', P, {r: .13, c: 'r', move: 'floor', label: 'Câu trả lời của student khi theo A và khi theo B', val: `${N(now[0])} và ${N(now[1])}`, tip: `Student nói $${NM(now[0])}$ khi theo A, $${NM(now[1])}$ khi theo B: loss $${NM(l, 3)}$`});
      else w.ball(P, .13, 'r', {tip: `Student nói $${NM(now[0])}$ khi theo A, $${NM(now[1])}$ khi theo B`});
      w.hud(14, 290, `student nói ${N(now[0])} và ${N(now[1])}`, {a: 'start', c: 't', w: 700}); if (h) w.hud(386, 290, 'loss = ' + N(l, 3), {a: 'end', w: 700, z: 15, c: l < .01 ? 'g' : 'r', o: h});
    }};
  },
  say({k, v}) { const one = v.m === 'hid'; return k < 1 ? 'Mỗi điểm trên sàn là một student: sang phải là câu trả lời khi theo A, vào sâu là câu trả lời khi theo B.' : k < 2 ? 'Độ cao là loss. Cả mặt cong chỉ có một chỗ chạm sàn, ngay dưới đích của hai teacher.' : k < 3 ? (one ? 'Không thấy nhãn thì hai câu trả lời luôn bằng nhau. Student chỉ đi được trên lối chéo màu cam.' : 'Thấy nhãn thì đi hướng nào cũng được. Quả bóng đang đứng trên đường chéo chỉ vì chưa học.') : (one ? k < 4 : k >= 4) ? 'Nắm quả bóng kéo về phía đích: nó trượt dọc lối chéo chứ không rời ra được. Thử tìm chỗ nào trên lối này thấp hơn $0{,}368$.' : 'Lối chéo không còn giữ student nữa. Kéo quả bóng đi khắp mặt loss rồi thả nó xuống chỗ chạm sàn.'; },
  grab: {ans(p, {u}) { u.p = [0, 1].map(i => clamp(Math.round((p[i] / 3.5 + .5) * 50) / 50, .06, .94)); }}
};

/* Mỗi trục là ý kiến của một teacher. Khối xanh là vùng +1, khối hồng là vùng −1, phần còn lại là 0. */
SPACE.kd6veto = {
  view: {at: [0, -.05, -.14], span: 5.3, yaw: -37, pitch: 22},
  own: () => ({c: null}),
  make(v, u) {
    const S = FILM.kd6veto, f = S.calc(+v.e, u.c ?? .03), E = f.e, B = 1.5, col = ['b', 'o', 'p'];
    const frame = (lo, hi, c, o) => { const P = (i, j, l) => [i ? hi[0] : lo[0], j ? hi[1] : lo[1], l ? hi[2] : lo[2]]; [0, 1].forEach(i => [0, 1].forEach(j => { w0.rod(P(0, i, j), P(1, i, j), .01, c, {o}); w0.rod(P(i, 0, j), P(i, 1, j), .01, c, {o}); w0.rod(P(i, j, 0), P(i, j, 1), .01, c, {o}); })); }; let w0;
    return {f, caps: S.caps(f), draw(w, s, {k}) {
      w0 = w; const go = s(1), l = f.l0.map((z, i) => mix(z, f.l1[i], ease(s(3)))), a = part(go, 0, .34), b = part(go, .33, .67), c = part(go, .66, 1), zone = ease(s(2)), r = S.rule(l, E);
      [[B + .25, 0, 0], [0, B + .25, 0], [0, 0, B + .25]].forEach((q, i) => { w.arrow(q.map(x => -x * .86), q, 'd', {r: .014, head: .13}); });
      w.text([B + .25, 0, 0], 'toán', {c: 'b', w: 700, a: 'start', dx: 4, dy: -10}); w.text([0, B + .25, 0], 'code', {c: 'o', w: 700, dy: -10}); w.text([0, 0, B + .25], 'chỉ dẫn', {c: 'p', w: 700, dy: -10});
      if (zone) {
        w.box([B / 2, (B - E) / 2, (B - E) / 2], [B, B + E, B + E], 'g', {o: .17 * zone}); frame([0, -E, -E], [B, B, B], 'g', .7 * zone);
        w.box([-B / 2, (E - B) / 2, (E - B) / 2], [B, B + E, B + E], 'r', {o: .13 * zone * (1 - .6 * s(3))}); frame([-B, -B, -B], [0, E, E], 'r', .6 * zone * (1 - .6 * s(3)));
        w.sheet([0, -E, -E], [B, 0, 0], [0, 0, B + E], 'o', {o: .3 * zone});
        w.text([B, B * .55, B], 'vùng +1', {c: 'g', w: 700, a: 'start', dx: 8, dy: -6, o: zone}); w.text([-B * .5, -B, -B * .7], 'vùng −1', {c: 'r', w: 700, o: zone});
      }
      const P1 = [l[0] * a, 0, 0], P2 = [P1[0], l[1] * b, 0], P3 = [P2[0], P2[1], l[2] * c];
      if (a) w.rod([0, 0, 0], P1, .035, 'b', {tip: `Teacher toán: log tỉ số $${NM(l[0], 4)}$, muốn tăng`}); if (b) w.rod(P1, P2, .035, 'o', {tip: `Teacher code: log tỉ số $${NM(l[1], 4)}$, muốn ${l[1] < 0 ? 'giảm' : 'tăng'}`}); if (c) w.rod(P2, P3, .035, 'p', {tip: `Teacher chỉ dẫn: log tỉ số $${NM(l[2], 4)}$, muốn tăng`});
      const hue = !zone ? 't' : r > 0 ? 'g' : r < 0 ? 'r' : 'd', tip = zone ? `Token này: C-MOPD cho $${S.sign(r).replace('−', '-')}$` : 'Token student vừa viết';
      if (s(3) === 1) w.grip('code', P3, {r: .13, c: hue, move: 'y', label: 'Xác suất teacher code cho token', val: N(f.c), tip}); else w.ball(P3, .13, hue, {tip});
      if (zone) w.text(P3, S.sign(r), {c: hue === 'd' ? 't' : hue, w: 700, z: 17, dx: 15, dy: 14, a: 'start', o: zone});
      if (s(2) === 1) w.grip('eps', [B * .55, -E, B * .7], {r: .1, c: 'o', move: 'y', label: 'Ngưỡng phủ quyết', val: 'ε = ' + N(E), tip: 'Mặt phủ quyết của teacher code: lùi quá mặt này là reward về $0$'});
      w.hud(14, 290, k < 1 ? 'student 0,10 · toán 0,25 · code 0,08 · chỉ dẫn 0,12' : s(4) ? `định tuyến ${N(l[0])} · AvgBinary ${neg(S.third(f.bin[1]))} · AvgLogRatio ${neg(N(f.avg[1]))}` : 'theo chiều mũi tên: teacher muốn tăng', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const S = FILM.kd6veto, f = S.calc(+v.e, u.c ?? .03); return k < 1 ? 'Mỗi trục là ý kiến của một teacher về token này. Ở gốc, cả ba cho đúng bằng student.' : k < 2 ? 'Ba đoạn màu là ba log tỉ số. Đoạn cam chạy về phía bạn, vì teacher code muốn giảm.' : k < 3 ? `Khối xanh là vùng C-MOPD cho $+1$: teacher toán muốn tăng và không ai phản đối quá $\\epsilon=${NM(f.e)}$. Kéo chốt cam để đổi $\\epsilon$.` : `Teacher code cho $${NM(f.c, 3)}$: C-MOPD ra $${S.sign(f.r1).replace('−', '-')}$, AvgBinary $${S.third(f.bin[1])}$, AvgLogRatio $${NM(f.avg[1], 4)}$, OPD định tuyến vẫn $0{,}9163$. Kéo quả bóng dọc trục code để thử.`; },
  grab: {
    eps(p, {set}) { set('e', -p[1]); },
    code(p, {u}) { u.c = clamp(Math.round(.1 * Math.exp(clamp(p[1], -1.45, 1.45)) * 200) / 200, .025, .4); }
  }
};

/* Số bước là chiều ngang, số prompt mỗi bước là chiều sâu, token mỗi prompt là chiều cao. Thể tích là số token. */
SPACE.ne1box = {
  view: ({x}) => { const t = ease(clamp(x, 0, 1)); return {at: [mix(-.25, -.38, t), mix(.3, .95, t), mix(.3, .72, t)], span: mix(6, 6.5, t), yaw: mix(0, -33, t), pitch: mix(2, 29, t), floor: 0}; },
  make(v) {
    const S = FILM.ne1box, f = S.calc(+v.g), sx = .03, sy = .02, sz = .0013, runs = [[f.A, -2.55, 'b', 'A'], [f.B, -.95, 'o', 'B']];
    return {draw(w, s, {k}) {
      const deep = ease(s(1)), tall = s(2), vol = ease(s(3)), cut = ease(s(4));
      runs.forEach(([r, x0, c, n], q) => {
        const D = mix(.1, r.b * sy, deep), lay = r.l * sz, n10 = r.s / 10, gap = .012, wide = 10 * sx - gap, slab = q ? x0 + r.s * sx : x0, tok = `${n}: $${NM(r.s, 0)}\\times${NM(r.b, 0)}\\times${NM(r.per, 0)}=${NM(r.tok, 0)}$ token`;
        seq(r.g, j => { const h = j ? lay * ease(part(tall, j / r.g, (j + 1) / r.g)) : mix(.1, lay, ease(part(tall, 0, 1 / r.g))); if (h < .004) return;
          seq(n10, i => w.box([x0 + i * 10 * sx + wide / 2 + gap / 2, D / 2, j * lay + h / 2], [wide, D, h - (r.g > 1 ? .012 : 0)], c, {dim: j % 2 ? .86 : 1, tip: !deep ? `${n}: 10 trong ${r.s} bước cập nhật` : !tall ? `${n}: 10 bước, mỗi bước ${r.b} prompt` : tok})); });
        if (cut) { const d = (q ? 1 : -1) * .42 * cut, hh = r.per * sz; w.box([slab + d + (q ? 1 : -1) * sx / 2, D / 2, hh / 2], [sx, D, hh], 'r', {tip: `Một bước của ${n}: $${NM(r.b, 0)}\\times${NM(r.per, 0)}=${NM(r.step, 0)}$ token`}); w.text(q ? [slab + d, 0, hh] : [slab + d, D, hh], `1 bước: ${N(r.step, 0)}`, {c: 'r', w: 700, z: 12, a: q ? 'end' : 'start', dx: q ? 26 : -14, dy: q ? -26 : -10, o: cut}); }
        const mid = x0 + r.s * sx / 2, top = r.per * sz;
        w.text([mid, 0, 0], `${n}: ${r.s} bước`, {c, w: 700, dy: 16});
        if (deep && !vol) w.text(q ? [x0 + r.s * sx, D, 0] : [x0, D * .6, 0], `${r.b} prompt`, {c, a: q ? 'start' : 'end', dx: q ? 8 : -8, dy: q ? -4 : 14, o: deep});
        if (tall === 1 && !vol) w.text(q ? [x0 + r.s * sx * .35, 0, top] : [x0, D, top * .55], q ? `${r.g} × 200 token` : '1.000 token', {c, a: q ? 'middle' : 'end', dx: q ? 0 : -8, dy: q ? -30 : 0});
        if (vol && !cut) w.text([mid, D / 2, top], `${N(r.tok, 0)} token`, {c, w: 700, z: 14, dy: -12, o: vol});
      });
      if (s(2) === 1) w.grip('g', [-.95 + 3, 0, f.B.per * sz], {r: .11, c: 'o', move: 'z', label: 'Số câu mỗi prompt của B', val: f.g + ' câu'});
      if (cut) w.hud(200, 290, `cả lần chạy: A ${N(f.A.tok, 0)} · B ${N(f.B.tok, 0)}`, {c: 't', w: 700, o: cut});
      if (!k) w.hud(200, 290, 'nhìn thẳng từ phía trước: chỉ thấy số bước', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.ne1box.calc(+v.g), r = f.A.tok / f.B.tok; return k < 1 ? 'Nhìn thẳng từ phía trước, mỗi lần chạy chỉ là một thanh dài theo số bước.' : k < 2 ? 'Xoay ra mới thấy chiều sâu: số prompt trong mỗi bước.' : k < 3 ? 'Chiều cao là số token mỗi prompt. Nắm chốt trên nóc hộp B kéo lên để mỗi prompt sinh thêm câu.' : `Thể tích là số token sinh ra: A $3\\,840\\,000$, B $${NM(f.B.tok, 0)}$. ${Math.abs(r - 1) < 1e-9 ? 'Hai hộp khác hẳn hình dạng mà cùng thể tích.' : r > 1 ? `A gấp $${NM(r, 1)}$ lần. Kéo nóc hộp B lên cho tới khi bằng A.` : 'Giờ B đã vượt A, dù mỗi câu của nó chỉ dài 200 token.'}`; },
  grab: {g(p, {set}) { set('g', p[2] / .26); }}
};

/* Ngang là điểm dừng n, sâu là phần toán hẹn lấy lại, cao là lãi ròng. Sống lưng là điểm dừng tốt nhất cho từng lời hẹn. */
const stopAt = (u, v) => u.n[v.r] ?? undefined;
SPACE.ne3ridge = {
  view: {at: [.05, 1.15, .78], span: 6.5, yaw: -30, pitch: 31, floor: 0},
  own: () => ({n: {}}),
  make(v, u) {
    const S = FILM.ne3ridge, f = S.calc(+v.r, stopAt(u, v)), X = n => -2.3 + n / 260 * 4.6, Y = r => r / .9 * 2.7, Z = z => z * .085, at = (n, r, up = 0) => [X(n), Y(r), Z(S.net(n, r)) + up], ns = seq(41, i => i * 6.5);
    return {f, caps: S.caps(f), draw(w, s) {
      const one = ease(s(1)), back = ease(s(2)), run = ease(s(3)), bet = ease(s(4)), dim = 1 - back;
      w.grid({x: [-2.3, 2.3], y: [0, 2.7], step: .46}); w.text([0, 0, 0], 'n: đơn vị luyện code', {c: 'd', dy: 18}); w.text([-2.3, 0, 0], '0', {c: 'd', dy: 16}); w.text([2.3, 0, 0], '260', {c: 'd', dy: 16});
      if (dim > .02) { w.line(ns.map(n => [X(n), 0, Z(S.gain(n))]), 'b', {r: .022, o: dim}); w.line([[X(0), 0, 0], [X(260), 0, Z(.06 * 260)]], 'r', {r: .022, o: dim}); }
      if (dim > .3) { w.text([X(238), 0, Z(S.gain(238))], 'code tăng', {c: 'b', dy: -12, o: part(dim, .3, 1)}); w.text([X(238), 0, Z(.06 * 238)], 'toán mất', {c: 'r', dy: 20, o: part(dim, .3, 1)}); }
      if (one) w.line(ns.filter(n => n <= 260 * one + 1e-9).map(n => at(n, 0, .01)), 'g', {r: .028});
      if (back) { const R = .9 * back; w.skin((a, b) => at(a * 260, b * R), {n: [32, 16], c: 'b', c2: 'g', lo: 0, hi: 1.6, o: .7, wire: 4});
        w.text(at(260, 0), 'hẹn 0%', {c: 'd', a: 'start', dx: 10, dy: 4, z: 12, o: back}); w.text(at(260, .9), 'hẹn 90%', {c: 'd', a: 'start', dx: 12, dy: 2, z: 12, o: back});
        if (back === 1) w.line(ns.map(n => at(n, f.r, .012)), 'o', {r: .02}); }
      if (run && !f.own) w.line(seq(21, i => { const r = f.r * run * i / 20; return at(S.star(r), r, .02); }), 't', {r: .024});
      const n = run ? mix(f.n0, f.n1, run) : f.n0 * one, r = f.r * run, P = at(n, r, .12), top = [f.n0, 0];
      if (bet) { w.ball(at(...top, .1), .09, 'g', {tip: `Dừng ở 95, không cần phục hồi: lãi $${NM(f.top0, 1)}$`}); w.text(at(...top, .1), N(f.top0, 1), {c: 'g', w: 700, a: 'end', dx: -12, dy: -6, o: bet});
        w.ball(P, .1, 'o', {tip: `Dừng ở ${N(f.n1, 0)}, phục hồi đúng hẹn: lãi $${NM(f.plan, 1)}$`}); w.text(P, N(f.plan, 1), {c: 'o', w: 700, dy: -14, o: bet});
        const Q = at(f.n1, f.r * (1 - bet), .13); w.line(seq(13, i => at(f.n1, f.r * (1 - bet * i / 12), .03)), 'r', {r: .02});
        if (bet === 1) w.grip('stop', Q, {r: .13, c: 'r', move: 'x', label: 'Điểm dừng của công đoạn code', val: 'n = ' + N(f.n1, 0), tip: `Dừng ở ${N(f.n1, 0)} mà phục hồi hỏng: lãi còn $${NM(f.bust, 1)}$`}); else w.ball(Q, .13, 'r');
        w.text(Q, N(S.net(f.n1, f.r * (1 - bet)), 1), {c: 'r', w: 700, a: 'end', dx: -10, dy: 19, o: bet}); }
      else if (one) w.ball(P, .12, run ? 'o' : 'g', {tip: `Dừng ở ${N(n, 0)}: lãi $${NM(S.net(n, r), 1)}$`}), w.text(P, 'lãi ' + N(S.net(n, r), 1), {c: run ? 'o' : 'g', w: 700, dy: -15, o: one});
      if (back === 1) w.grip('r', at(260, f.r, .02), {r: .1, c: 'o', move: 'y', label: 'Phần toán hẹn lấy lại', val: pc(f.r)});
    }};
  },
  say({k, u, v}) { const S = FILM.ne3ridge, f = S.calc(+v.r, stopAt(u, v)); return k < 1 ? 'Ở mặt trước chưa có phục hồi: đường xanh là code tăng, đường hồng là toán mất.' : k < 2 ? 'Quả bóng leo đường lãi ròng tới chỗ cao nhất rồi dừng.' : k < 3 ? 'Đi vào sâu là hẹn lấy lại nhiều toán hơn. Mặt cong là lãi ròng cho từng lời hẹn, và đỉnh của nó cứ lùi dần sang phải.' : k < 4 ? 'Đường sẫm trên sống lưng nối các điểm dừng tốt nhất. Kéo chốt cam trên mép phải để đổi lời hẹn.' : `Dừng ở $n=${N(f.n1, 0)}$: phục hồi đúng hẹn ${pc(f.r)} thì lãi $${NM(f.plan, 1)}$, hỏng thì còn $${NM(f.bust, 1)}$. Kéo quả bóng hồng để chọn một điểm dừng ít rủi ro hơn.`; },
  grab: {
    r(p, {set}) { set('r', p[1] / 2.7 * .9); },
    stop(p, {u, v}) { u.n[v.r] = clamp(Math.round((p[0] + 2.3) / 4.6 * 260 / 5) * 5, 30, 245); }
  }
};

/* Một thanh xà dài: mặt trên là bảng logit (N × V), đầu xà là hidden state (N × d), sườn là head (d × V). Thể tích là công nhân lại. */
SPACE.ds1beam = {
  view: ({v}) => ({at: [.5 + (+v.n - 8) * .055, 3.3, .02], span: 4.4 + Math.max(0, +v.n - 8) * .13, yaw: -19, pitch: 17, floor: -.05}),
  make(v) {
    const S = FILM.ds1beam, f = S.calc(+v.n), U = .5, Wd = f.n / 4 * U, Hh = U, D = 32 * U;
    return {draw(w, s, {k}) {
      const cap = ease(s(1)), wall = ease(s(2)), fill = ease(s(3)), e = s(4);
      w.box([Wd / 2, D / 2, -.025], [Wd, D, .05], 'b', {tip: `Bảng logit: $N\\times V$ số, nặng ${S.size(f.logit)}`});
      seq(31, j => w.rod([0, (j + 1) * U, .004], [Wd, (j + 1) * U, .004], .008, 's2', {o: .7}));
      if (cap) w.box([Wd / 2, -.03, Hh * cap / 2], [Wd, .06, Hh * cap], 'g', {tip: `Hidden state: $N\\times d$ số, nặng ${S.size(f.hid)}`});
      if (wall) w.box([-.03, D * wall / 2, Hh / 2], [.06, D * wall, Hh], 'o', {o: f.n < 6 ? .5 : .8, tip: 'Head: $d\\times V$ số, nặng $1$ GiB dù chấm bao nhiêu vị trí'});
      if (fill) { const y = D * fill; w.box([Wd / 2, y / 2, Hh / 2], [Wd * .98, y, Hh * .98], 'p', {o: .28, tip: `Thể tích là công nhân lại: $NdV$ phép nhân, cùng chừng ấy phép cộng`}); if (fill < 1) w.box([Wd / 2, y, Hh / 2], [Wd, .1, Hh], 'p', {tip: 'Mảnh logit đang được dựng lại'}); }
      w.text([Wd, 2.2, 0], `logit ${S.word(f.logit)}`, {c: 'b', w: 700, a: 'start', dx: 10, dy: 6});
      if (cap) w.text([0, 0, 0], `hidden state ${S.word(f.hid)}`, {c: 'g', w: 700, a: 'end', dx: -12, dy: 8, o: cap});
      if (wall) w.text([0, 4, 0], `head ${S.word(f.head)}`, {c: 'o', w: 700, a: 'end', dx: -10, dy: 8, o: wall});
      w.grip('n', [Wd, 0, 0], {r: .075, c: 'g', move: 'x', label: 'Số vị trí cần chấm', val: N(f.N, 0), tip: `$N=${NM(f.N, 0)}$ vị trí`});
      w.hud(386, 290, e ? `cần có: ${S.word(f.keep)} · bảng logit: ${S.word(f.logit)}` : k < 1 ? 'vào sâu: V = 131.072 token' : k < 3 ? 'xà dài gấp 32 lần chiều cao, đúng bằng V/d' : `${N(f.man, 1)} × 10${String(f.ex).replace(/\d/g, x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x])} phép toán`, {a: 'end', c: e ? 't' : 'd', w: e ? 700 : 500, z: 12});
    }};
  },
  say({k, v}) { const S = FILM.ds1beam, f = S.calc(+v.n); return k < 1 ? 'Mặt xanh dương chạy hút vào trong là bảng logit: mỗi vị trí một dải dài 131.072 số. Nắm chốt xanh lá để đổi số vị trí.' : k < 2 ? 'Hidden state chỉ là đầu xà: cùng bề ngang $N$, nhưng chỉ cao $d$ thay vì dài $V$.' : k < 3 ? 'Head là sườn xà. Nó không rộng ra khi bạn chấm thêm vị trí, và cũng không hẹp lại khi chấm ít đi.' : k < 4 ? 'Dựng lại logit là lấp đầy cả thanh xà: mỗi ô trên mặt xanh cần một cột $d$ phép nhân bên dưới.' : f.ratio > 1 ? `Đầu xà cộng sườn xà nhỏ hơn mặt trên $${NM(f.ratio, 1)}$ lần. Kéo chốt cho xà hẹp lại xem lúc nào sườn xà to hơn cả mặt trên.` : 'Xà hẹp tới mức sườn xà đã to hơn mặt trên: cất thẳng logit còn nhẹ hơn.'; },
  grab: {n(p, {set}) { set('n', p[0] / .5 * 4); }}
};

/* Chi phí sang phải, chất lượng lên cao, mỗi làn sâu là một mức cho câu dễ. Tấm ván dốc λ hạ xuống và tựa lên điểm thắng. */
const railX = l => mix(-2.1, 2.1, Math.sqrt(clamp((l - .01) / .39, 0, 1)));
SPACE.kc1board = {
  view: {at: [-.05, -.1, .84], span: 5.5, yaw: -24, pitch: 21, floor: 0},
  make(v) {
    const S = FILM.kc1board, f = S.calc(+v.l), X = c => -2.45 + c * .8, Z = q => (q - .6) * 6.2, Y = e => (e - 1) * .85, at = p => [X(p.c), Y(p.e), Z(p.q)], yw = 1.3;
    const plank = (w, l, b, c0, c1, col, o) => { const lo = clamp(Math.max(c0, (.6 - b) / l), 0, 6.3), hi = clamp(Math.min(c1, (.985 - b) / l), 0, 6.3); if (hi - lo < .02) return; const A = [X(lo), -yw, Z(l * lo + b)], d = [X(hi) - X(lo), 0, Z(l * hi + b) - Z(l * lo + b)]; w.sheet(A, d, [0, 2 * yw, 0], col, {o}); [0, 2 * yw].forEach(y => w.rod(w.add(A, [0, y, 0]), w.add(w.add(A, [0, y, 0]), d), .014, col, {o: Math.min(1, o * 2.4)})); };
    return {draw(w, s, {k}) {
      const cull = ease(s(1)), on = s(2), down = ease(s(3)), hit = s(3) === 1, e = ease(s(4)), LM = f.pts[2];
      w.grid({x: [-2.45, 2.55], y: [-yw, yw], step: .8}); seq(3, i => { w.text([X(0), Y(i), 0], 'dễ: ' + S.lv[i], {c: 'd', a: 'end', dx: -8, dy: 4, z: 12}); const row = f.pts.filter(p => p.e === i); w.line(row.map(at), 'd', {r: .012, o: .7}); });
      f.pts.forEach((p, i) => { const win = hit && f.win.includes(i), lm = i === 2 && e > 0, c = p.out ? 'd' : win ? 'o' : lm ? 'r' : 'b', o = p.out ? 1 - .65 * cull : 1;
        w.rod([X(p.c), Y(p.e), 0], at(p), .016, c, {o: o * .8}); w.ball(at(p), win ? .13 : lm ? .12 : .1, c, {o, tip: `${p.name}: chi phí $${NM(p.c)}$, chất lượng $${NM(p.q, 4)}$${p.out ? ', thua hẳn' : ''}`}); });
      if (on) plank(w, f.l, f.best + .1 * (1 - down), 0, 6.3, 'o', .34 * on * (1 - .7 * e));
      if (hit) f.win.forEach((i, j) => w.text(at(f.pts[i]), f.pts[i].tag, {c: 'o', w: 700, a: j ? 'start' : 'end', dx: j ? 12 : -12, dy: j ? 16 : -10}));
      if (e) { plank(w, .05, .725, 1.5, 3, 'p', .3 * e); const up = [X(2.25), Y(0), Z(.8375)]; w.rod(at(LM), [X(2.25), Y(0), Z(.8125)], .012, 'r', {o: e}); w.rod([X(2.25), Y(0), Z(.8125)], up, .022, 'r', {o: e, tip: 'Khoảng hở: ván ở trên cách low/max $0{,}025$ chất lượng'}); w.ball(up, .07, 'p', {o: e, tip: 'Tung đồng xu giữa hai điểm bên cạnh: chi phí trung bình $2{,}25$, chất lượng $0{,}8375$'});
        w.text(at(LM), 'low/max', {c: 'r', w: 700, a: 'end', dx: -12, dy: 16, o: e}); w.text(up, '0,8375', {c: 'p', w: 700, a: 'start', dx: 10, dy: -8, o: e}); }
      if (on === 1) { w.rod([-2.1, -yw - .28, 0], [2.1, -yw - .28, 0], .016, 'd'); w.grip('l', [railX(f.l), -yw - .28, 0], {r: .11, c: 'o', move: 'x', label: 'Giá mỗi đơn vị chi phí', val: 'λ = ' + N(f.l)}); w.text([railX(f.l), -yw - .28, 0], 'giá λ = ' + N(f.l), {c: 'o', w: 700, dy: 20, z: 12}); }
      w.hud(14, 290, k < 2 ? 'sang phải: đắt hơn · lên cao: tốt hơn' : 'ván dốc hơn: mỗi đơn vị chi phí bị tính giá cao hơn', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.kc1board.calc(+v.l), w = f.win.map(i => f.pts[i].tag); return k < 1 ? 'Mỗi quả cầu là một cách chia sức. Ba làn từ gần ra xa là ba mức dành cho câu dễ, trong mỗi làn câu khó đi từ low sang max.' : k < 2 ? 'Hai quả xám ở làn low của câu khó bị loại: tiết kiệm ở câu khó là tiết kiệm sai chỗ.' : k < 3 ? 'Tấm ván có cùng $Q-\\lambda C$ ở mọi chỗ. Hạ nó xuống, quả cầu nào đỡ ván trước là quả thắng.' : w.length > 1 ? `Ở $\\lambda=${NM(f.l)}$ ván nằm lên cả ${w.join(' và ')}. Lệch giá một chút là nó ngả hẳn về một bên.` : `Với $\\lambda=${NM(f.l)}$ ván tựa lên ${w[0]}. Trượt chốt giá: ván chỉ dừng được ở năm quả cầu, không bao giờ ở low/max.`; },
  grab: {l(p, {set}) { const t = clamp((p[0] + 2.1) / 4.2, 0, 1); set('l', .01 + .39 * t * t); }}
};

/* Cái bập bênh: chỗ ngồi là điểm của token, bề sâu của mỗi làn là xác suất p, trục đỡ là trung bình.
   Dải màu từ trục tới chỗ ngồi có diện tích p × (điểm − trung bình), đúng bằng lực đẩy lên logit. */
SPACE.kc2seesaw = {
  view: {at: [0, 0, -.15], span: 5.5, yaw: 25, pitch: 32, floor: -.95},
  make(v) {
    const S = FILM.kc2seesaw, f = S.calc(+v.c), X = a => (a + .7) * 1.12, D = 2.5, col = ['b', 'o', 'p'], y0 = [0, .5, .8].map(z => (z - .5) * D), mid = f.p.map((p, i) => y0[i] + p * D / 2), L0 = X(-2.6), L1 = X(1.4), foot = -.95, top = -.12;
    return {draw(w, s, {k}) {
      const up = ease(s(1)), cut = ease(s(2)), mv = ease(s(3)), end = ease(s(4)), a = f.a.map((z, i) => mix(z, f.ac[i], cut)), m = mix(f.m0, f.m, mv), mean = sum(a.map((z, i) => f.p[i] * z)), th = .3 * (mean - m), xm = X(m);
      /* Ván nghiêng quanh trục: (x, y, cao so với mặt ván) thành một điểm trong không gian. */
      const on = (x, y, z) => { const d = x - xm, c = Math.cos(th), q = Math.sin(th); return [xm + d * c + z * q, y, top - d * q + z * c]; };
      const slab = (x1, x2, ya, yb, z, c, o) => w.skin((i, j) => on(mix(x1, x2, i), mix(ya, yb, j), z), {n: 1, wire: 0, c, ...o});
      slab(L1, L0, D / 2, -D / 2, 0, 's3', {tip: 'Mặt ván: ngồi càng xa về bên phải, teacher càng thích token hơn student'});
      [-D / 2, D / 2].forEach(y => w.rod(on(L0, y, 0), on(L1, y, 0), .025, 'd')); [L0, L1].forEach(x => w.rod(on(x, -D / 2, 0), on(x, D / 2, 0), .025, 'd')); [y0[1], y0[2]].forEach(y => w.rod(on(L0, y, .005), on(L1, y, .005), .008, 'd', {o: .6}));
      if (up) {
        const z = mix(foot, top - .03, up), tip = `Trục đỡ đặt ở trung bình điểm: $${NM(m, 3)}$`, side = d => w.skin((i, j) => [xm + d * .3 * (1 - j), mix(-D / 2, D / 2, i), mix(foot, z, j)], {n: 1, wire: 0, c: 'g', o: .6, tip});
        side(-1); side(1); w.rod([xm, -D / 2, z], [xm, D / 2, z], .02, 'g'); [-.3, .3].forEach(d => { w.rod([xm + d, -D / 2, foot], [xm + d, D / 2, foot], .02, 'g'); [-D / 2, D / 2].forEach(y => w.rod([xm + d, y, foot], [xm, y, z], .02, 'g')); }); w.skin((i, j) => [xm + (i * 2 - 1) * .3 * (1 - j), -D / 2, mix(foot, z, j)], {n: 1, wire: 0, c: 'g', tip}); w.text([xm, -D / 2, foot], 'trung bình ' + neg(N(m, 3)), {c: 'g', w: 700, dy: 17, o: up});
      }
      a.forEach((z, i) => {
        const x = X(z), g = f.p[i] * (z - m), d = f.p[i] * D, hh = .34, calm = !s(2) || s(4) > 0;
        if (end) slab(X(f.m0), X(f.a[i]), y0[i] + .03, y0[i] + d - .03, .012, 'd', {o: .22 * end, tip: `Trước khi chặn, lực lên token ${i + 1}: $${NM(f.g0[i], 3)}$`});
        if (up) slab(xm, mix(xm, x, up), y0[i] + .06, y0[i] + d - .06, .03, col[i], {o: .75, tip: `Token ${i + 1}: rộng $p=${NM(f.p[i])}$, dài $${NM(z - m, 3)}$, diện tích là lực đẩy $${NM(g, 3)}$`});
        w.box(on(x, mid[i], hh / 2), [.3, d - .1, hh], col[i], {tip: `Token ${i + 1}: student cho $${NM(f.p[i])}$, điểm $${NM(z, 3)}$${cut && Math.abs(f.a[i] - f.ac[i]) > 1e-6 ? ' sau khi chặn' : ''}`});
        w.text(on(x, mid[i], hh), up && calm ? neg(N(s(4) ? f.g[i] : f.g0[i], 3)) : 'token ' + (i + 1), {c: col[i], w: 700, z: up && calm ? 15 : 13, dy: -13, dx: [0, -9, 12][i]});
      });
      if (cut) [-1, 1].forEach(d => { const x = X(d * f.c); if (x > L1 + .3 || x < L0 - .3) return; const h = top + .75 * cut, y = D / 2; w.sheet([x, y, top], [0, -D, 0], [0, 0, .75 * cut], 'r', {o: .24 * cut}); [[-y, top, -y, h], [y, top, y, h], [-y, h, y, h]].forEach(([p, z, q, t]) => w.rod([x, p, z], [x, q, t], .014, 'r')); w.text([x, D / 2, top + .75 * cut], d < 0 ? '−c' : 'c', {c: 'r', w: 700, dy: -8, o: cut}); });
      if (s(2) === 1) w.rod([X(-f.c), -D / 2, top], [X(-f.c), -D / 2 - .4, top], .02, 'r'), w.grip('c', [X(-f.c), -D / 2 - .4, top], {r: .1, c: 'r', move: 'x', label: 'Ngưỡng chặn', val: 'c = ' + N(f.c)});
      w.hud(14, 290, k < 1 ? 'chỗ ngồi: điểm của token · bề rộng: p của student' : k === 2 ? 'bên phải nặng hơn, ván đổ' : 'diện tích dải màu = lực đẩy lên logit', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, v}) { const f = FILM.kc2seesaw.calc(+v.c); return k < 1 ? 'Ba token ngồi trên một tấm ván. Ngồi càng xa bên phải, teacher càng thích token ấy hơn student. Khối càng rộng, student càng hay viết nó.' : k < 2 ? 'Trục đỡ phải đặt đúng ở trung bình thì ván mới thăng bằng. Dải màu của token 1 bằng hai dải kia cộng lại.' : k < 3 ? 'Token 1 bị đẩy vào trong, trục vẫn ở chỗ cũ. Bên trái nhẹ đi nên ván đổ sang phải.' : k < 4 ? 'Muốn thăng bằng lại, trục phải chạy sang phải. Token 2 ngồi yên mà khoảng cách tới trục đã ngắn đi.' : `Lực lên token 2 còn $${NM(f.g[1], 3)}$, lên token 3 còn $${NM(f.g[2], 3)}$. Kéo tường chặn vào ra và rình lúc hai con số ấy đổi thứ tự.`; },
  grab: {c(p, {set}) { set('c', .7 - p[0] / 1.12); }}
};

}

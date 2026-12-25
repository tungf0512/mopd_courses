{ const K = ANIM_V5.kit;
/* KL và các loss sở thích, bản không gian: PG4, DP2, DP3, DP4, IP1, IP2, SP1. Số lấy từ `calc` của cảnh phẳng. */
const {N, NM, pc, mix, sum, seq, clamp, sig, stage} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), calc = (n, v) => ANIM_V5.scenes[n].calc(v), n4 = z => NM(z, 4), sn = (z, k = 3) => (z > 0 ? '+' : z < 0 ? '−' : '') + N(Math.abs(z), k);

/* PG4. Ngang: policy nằm trong công thức. Sâu: policy đã viết ra batch. Cao: trung bình của ước lượng.
   Đường chéo là KL thật. Batch đứng yên là một lát cắt ngang, chỉ thấy độ dốc theo một trong hai chiều. */
SPACE.pg4paths = {
  view: ({v}) => v.m === 'k1' ? {at: [.05, 0, -.3], span: 5.2, yaw: 24, pitch: 22, floor: -2} : {at: [.05, 0, .75], span: 5.2, yaw: 20, pitch: 21, floor: -.02},
  make(v) {
    const d = calc('pg4paths', v), XS = .9, lo = -1.5, hi = 2.4, mid = (lo + hi) / 2, W = x => (x - mid) * XS, ZS = d.k1 ? 1.5 : 1.25, at = (x, y, z, up = 0) => [W(x), W(y), z * ZS + up], h = .9;
    return {draw(w, s) {
      const e = ease(s(4)), F = (x, y) => mix(d.Lf(x, y), d.D(x), e), g = mix(d.gx, d.all, e), gy = d.gy * (1 - e), P0 = at(d.x0, d.x0, d.kl, .14), run = (f, a, b, n = 28) => seq(n + 1, i => f(mix(a, b, i / n)));
      w.skin((a, b) => { const x = mix(lo, hi, a), y = mix(lo, hi, b); return at(x, y, F(x, y)); }, {n: [30, 30], c: 'b', c2: 'p', lo: d.k1 ? -1.8 : 0, hi: d.k1 ? 1.35 : 2.2, o: .66, wire: 5});
      w.line([[W(lo), W(lo), 0], [W(hi), W(lo), 0], [W(hi), W(hi), 0], [W(lo), W(hi), 0], [W(lo), W(lo), 0]], 'd', {r: .012});
      const s1 = s(1), s2 = s(2), s3 = s(3), q = h * XS;
      // Mặt ngang mức của chấm cam: mỗi mũi tên tụt dưới mức này bao nhiêu là dốc bấy nhiêu.
      if (s1) w.sheet(P0, [q * s1, 0, 0], [0, q * s1, 0], 't', {o: .1});
      const drop = (x, y, g, c, a) => { const lv = w.add(P0, [x * q, y * q, 0]); if (a > .9) { w.dash(P0, lv, 'd', {r: .009}); if (Math.abs(g) > .02) w.rod(lv, w.add(lv, [0, 0, g * h * ZS]), .022, c, {tip: `Tụt so với mức ngang: độ dốc $${n4(g)}$`}); } };
      if (s1) { w.line(run(x => at(x, x, d.D(x), .04), mix(d.x0, lo, s1), mix(d.x0, hi, s1)), 'b', {r: .022}); w.arrow(P0, w.add(P0, [h * XS * s1, h * XS * s1, d.all * h * ZS * s1]), 'b', {r: .05, head: .26, tip: `Độ dốc của KL thật: $${n4(d.all)}$`}); drop(1, 1, d.all, 'b', s1); }
      if (s2) { w.line(run(x => at(x, d.x0, F(x, d.x0), .04), mix(d.x0, lo, s2), mix(d.x0, hi, s2)), 'r', {r: .022}); w.arrow(P0, w.add(P0, [h * XS * s2, 0, g * h * ZS * s2]), 'r', {r: .05, head: .26, tip: e > .5 ? `Batch đứng yên, có trọng số $p/\\mu$: độ dốc $${n4(d.all)}$` : `Batch đứng yên, chỉ công thức nhích: độ dốc $${n4(d.gx)}$`}); drop(1, 0, g, 'r', s2); }
      if (s3) {
        w.line(run(y => at(d.x0, y, F(d.x0, y), .04), mix(d.x0, lo, s3), mix(d.x0, hi, s3)), 'p', {r: .022}); const tip = w.add(P0, [0, h * XS * s3, gy * h * ZS * s3]); w.arrow(P0, tip, 'p', {r: .05, head: .26, tip: `Công thức đứng yên, chỉ batch đổi: độ dốc $${n4(d.gy)}$`});
        drop(0, 1, gy, 'p', s3);
      }
      w.grip('pol', P0, {r: .12, c: 'o', move: [1, 1, 0], label: 'Policy cho A', val: pc(d.p0), tip: `Trung bình của ước lượng tại đây: $${n4(d.kl)}$, đúng bằng KL`});
      w.text([-.55, W(lo), 0], 'policy trong công thức', {c: 'd', dy: 20}); w.text([W(hi), -.9, 0], 'policy viết batch', {c: 'd', dx: 16, dy: 22});
      if (s1 > .6) w.text(at(hi, hi, d.D(hi)), 'KL thật', {c: 'b', w: 700, dy: -12});
      if (s2 > .6) w.text(at(lo, d.x0, F(lo, d.x0)), e > .5 ? 'có trọng số' : 'batch đứng yên', {c: 'r', w: 700, dy: d.x0 < -.7 ? -27 : -13});
      if (s3 > .6 && e < .5 && Math.abs(d.gy) > .02) w.text(at(d.x0, d.x0 > .9 ? lo : hi, F(d.x0, d.x0 > .9 ? lo : hi)), 'bị bỏ quên', {c: 'p', w: 700, dy: -12, a: d.x0 > .9 ? 'end' : 'middle'});
      w.hud(200, 291, s2 ? `độ dốc: ${e > .5 ? 'có trọng số' : 'batch đứng yên'} ${sn(g, 4)} · KL thật ${sn(d.all, 4)}` : s1 ? `độ dốc của KL thật: ${sn(d.all, 4)}` : `chấm cam: policy cho A ${pc(d.p0)}, batch cũng lấy từ đó`, {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const d = calc('pg4paths', v); return k < 2 ? 'Kéo chấm cam dọc đường chéo để đổi policy. Trên đường chéo, batch luôn được lấy từ chính policy ấy.' : d.same ? 'Policy trùng tham chiếu: mặt đang ở đáy, nên đi theo chiều nào cũng phẳng.' : `Policy cho A $${NM(100 * d.p0, 0)}\\%$: đi theo công thức dốc $${n4(d.gx)}$, đi theo batch dốc $${n4(d.gy)}$. KL thật cần cả hai, $${n4(d.all)}$.`; },
  grab: {pol(p, {set}) { set('p', clamp(Math.round(sig((p[0] + p[1]) / 2 / .9 + .45) * 20) / 20, .2, .9)); }}
};

/* DP2. Ngang: β. Sâu: δ, cặp càng gần người xem càng xếp đúng rõ. Cao: hệ số đẩy c. Lát cắt đang chọn là một δ. */
SPACE.dp2ridge = {
  view: {at: [.05, -.1, .78], span: 5.5, yaw: -26, pitch: 30, floor: -.02},
  own: () => ({b: .5}),
  make(v, u) {
    const d = calc('dp2ridge', v), M0 = ANIM_V5.scenes.dp2ridge.M0, ZF = 4, TOP = 2.2, X = b => (b - 1.1) * 1.7, Y = z => 1.6 - z * 3.2 / 3, c = (b, z) => b * sig(-b * z), Z0 = 1.9 / d.own;
    const bmax = (z, cap) => { if (c(2.2, z) <= cap) return 2.2; let a = 0, b = 2.2; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (c(m, z) > cap) b = m; else a = m; } return a; }, yd = Y(d.d);
    return {draw(w, s) {
      // Riêng một lát thì phóng cao cho dễ nhìn; tới bước cuối thu lại để cả mặt nằm gọn trong khung.
      const r = ease(s(5)), s4 = s(4), ZS = Math.exp(mix(Math.log(Z0), Math.log(ZF), r)), CAP = TOP / ZS, bm = bmax(d.d, CAP);
      w.grid({x: [X(0), X(2.2)], y: [-1.6, 1.6], step: .4}); w.sheet([X(0), yd, 0], [X(2.2) - X(0), 0, 0], [0, 0, Math.min(CAP, d.own) * ZS + .15], 'b', {o: .08});
      if (r) {
        const a0 = Math.max(0, d.d - 3 * r), a1 = Math.min(3, d.d + 3 * r);
        w.skin((a, b) => { const z = mix(a0, a1, b), q = a * bmax(z, CAP); return [X(q), Y(z), c(q, z) * ZS]; }, {n: [26, 30], c: 'b', c2: 'p', lo: 0, hi: CAP * ZS, o: .8, wire: 5});
        const top = seq(31, i => mix(Math.max(a0, M0 / 2.2), a1, i / 30)).filter(z => z >= M0 / 2.2 && z <= a1); if (top.length > 1) w.line(top.map(z => [X(M0 / z), Y(z), M0 * sig(-M0) / z * ZS + .03]), 'g', {r: .028, tip: 'Đỉnh của mỗi lát: luôn ở chỗ $\\beta\\delta\\approx1{,}28$, cao $0{,}278/\\delta$'});
        if (r > .9) w.text([X(.55), 1.6, CAP * ZS], 'δ = 0: c = β/2', {c: 'd', dy: -12});
      }
      if (s4) w.line(seq(41, i => { const q = bm * s4 * i / 40; return [X(q), yd, c(q, d.d) * ZS + .02]; }), 'b', {r: .035});
      d.bs.forEach((b, i) => {
        const t = ease(s(i + 1)); if (!t) return; const over = d.three[i] > CAP, hgt = (over ? CAP + .07 : d.three[i]) * ZS * t, p = [X(b), yd, hgt];
        w.rod([X(b), yd, 0], p, .03, 'o'); if (over) w.cone(p, w.add(p, [0, 0, .22]), .08, 'o'); w.ball(p, .075, 'o', {tip: `$\\beta=${NM(b)}$: chưa tin $${NM(100 * sig(-b * d.d), 2)}\\%$, nhân $${NM(b)}$, được $c=${d.fmt(d.three[i])}$`});
        if (t > .7 && r < .5) w.text(w.add(p, [0, 0, over ? .22 : 0]), N(d.three[i], d.three[i] < .01 ? 5 : 4), {w: 700, dy: -13, dx: i > 1 ? -8 : 0, z: 12});
      });
      if (s4 > .9 && d.top <= 2.2) { const p = [X(d.top), yd, d.peak * ZS + .02]; w.ball(p, .07, 'g', {tip: `Đỉnh của lát này: $\\beta\\approx${NM(d.top)}$, $c\\approx${NM(d.peak, 3)}$`}); if (r < .5 && Math.min(...d.bs.map(b => Math.abs(b - d.top))) > .25) w.text(p, 'đỉnh ' + N(d.peak, 3), {c: 'g', w: 700, dy: -28, z: 12}); }
      if (s4 >= 1) { const q = Math.min(u.b, bm), p = [X(q), yd, c(q, d.d) * ZS + .02]; w.grip('b', p, {r: .1, c: 'r', move: 'x', label: 'Thử một β khác', val: `β = ${N(q)}, c = ${N(c(q, d.d), 3)}`}); }
      w.grip('d', [X(2.2) + .3, yd, 0], {r: .12, c: 'b', move: 'y', label: 'Khoảng cách δ của cặp', val: N(d.d)});
      w.text([X(2.2) + .3, yd, 0], 'δ = ' + N(d.d), {c: 'b', w: 700, a: 'start', dx: 11, dy: 4});
      [1, 2].forEach(b => w.text([X(b), -1.6, 0], 'β = ' + b, {c: 'd', dy: 20, z: 12})); w.text([X(0), -1.6, 0], 'β = 0', {c: 'd', dy: 20, z: 12});
      if (Math.abs(d.d) > .4) w.text([X(0), 1.6, 0], 'δ = 0', {c: 'd', a: 'end', dx: -9, dy: 4, z: 12}); if (Math.abs(d.d - 3) > .4) w.text([X(0), -1.6, 0], 'δ = 3', {c: 'd', a: 'end', dx: -9, dy: 4, z: 12});
    }};
  },
  say({k, u, v}) { const d = calc('dp2ridge', v), q = u.b, cc = q * sig(-q * d.d); return k < 4 ? 'Kéo núm xanh theo chiều sâu để đổi $\\delta$: cặp ở gần bạn là cặp đã xếp đúng rõ.' : `Tại $\\beta=${NM(q)}$, cặp có $\\delta=${NM(d.d)}$ bị đẩy với $c=${NM(cc, 3)}$.${d.d > 0 && d.top <= 2.2 ? ` Đỉnh của lát này là $${NM(d.peak, 3)}$, ở $\\beta\\approx${NM(d.top)}$.` : ' Lát này chưa có đỉnh trong khoảng đang xét.'}${k > 4 && d.own < .3 ? ' Trục cao vừa thu lại để thấy cả mặt.' : ''}`; },
  grab: {
    d(p, {set}) { set('d', clamp(Math.round((1.6 - p[1]) / (3.2 / 3) * 4) / 4, 0, 3)); },
    b(p, {u}) { u.b = clamp(Math.round((p[0] / 1.7 + 1.1) * 20) / 20, .05, 2.2); }
  }
};

/* DP3. Đi ra xa: các token của một câu. Cao: log-ratio của token. Thể tích là tổng, mực sau khi san đều là trung bình. */
SPACE.dp3pour = {
  view: {at: [.02, -.05, .62], span: 4.35, yaw: -32, pitch: 27, floor: -.075},
  make(v) {
    const d = calc('dp3pour', v), CL = .8, W = .66, y0 = -1.2, ZS = 1.15, xs = [-.85, .85], cs = ['b', 'o'], rows = [d.w, d.l], sums = [d.sw, d.sl], means = [d.mw, d.ml], cy = j => y0 + (j + .5) * CL, who = ['câu được chọn', 'câu bị loại'];
    return {draw(w, s) {
      const e1 = s(1), lv = [ease(s(2)), ease(s(3))];
      rows.forEach((r, q) => {
        const x = xs[q], n = r.length, end = y0 + n * CL;
        w.box([x, y0 + n * CL / 2, -.035], [W + .14, n * CL, .07], 's3'); w.box([x, end + .03, .16], [W + .14, .06, .32], 'd', {o: .55});
        [-1, 1].forEach(g => w.rod([x + g * (W / 2 + .07), y0, .03], [x + g * (W / 2 + .07), end, .03], .022, 'd'));
        if (q && n < 3) w.line([[x - W / 2, end, 0], [x - W / 2, y0 + 3 * CL, 0], [x + W / 2, y0 + 3 * CL, 0], [x + W / 2, end, 0]], 'l', {r: .01, da: 1});
        if (!lv[q]) { let base = 0; r.forEach((hh, i) => { const t = i ? ease(part(e1, (i - 1) * .3, (i - 1) * .3 + .55)) : 0, zb = mix(0, base * ZS, t) + (i ? Math.sin(Math.PI * t) * .4 : 0); w.box([x, mix(cy(i), cy(0), t), zb + hh * ZS / 2], [W * .92, CL * .9, hh * ZS], cs[q], {tip: `Token ${i + 1} của ${who[q]}: log-ratio $${NM(hh)}$ (minh họa)`}); base += hh; }); }
        else {
          const len = mix(1, n, lv[q]), hh = sums[q] / len * ZS; w.box([x, y0 + .04 + (len * CL - .08) / 2, hh / 2], [W * .92, len * CL - .08, hh], cs[q], {tip: `Cả ${who[q]}: tổng $${NM(sums[q])}$, san ra ${n} token còn $${NM(means[q], 3)}$ mỗi token`});
          if (n > 1) w.box([x, cy(0), sums[q] * ZS / 2], [W * .92, CL * .9, sums[q] * ZS], cs[q], {o: .13, soft: 1});
        }
        const top = lv[q] > .5 ? [x, end, means[q] * ZS] : [x, y0 + CL, sums[q] * ZS];
        if (lv[q] > .5) w.text(top, N(means[q], 3) + ' mỗi token', {w: 700, dy: -12, z: 12, c: cs[q], a: q ? 'start' : 'middle', dx: q ? -14 : 0}); else if (e1 > .9) w.text(top, 'tổng ' + N(sums[q]), {w: 700, dy: -12, z: 12, c: cs[q]});
        w.text([x, y0, 0], q ? 'bị loại' : 'được chọn', {c: cs[q], dy: 24, w: 700});
      });
      if (lv[1] > .9 || (lv[0] > .9 && d.n === 1)) w.dash([xs[0] - W / 2, y0, d.mw * ZS], [xs[1] + W / 2 + .1, y0, d.mw * ZS], 't', {r: .014});
      w.rod([.47, y0 + d.n * CL + .03, 0], [.47, y0 + d.n * CL + .03, .9], .025, 'd'); w.grip('len', [.47, y0 + d.n * CL + .03, .9], {r: .12, c: 'r', move: 'y', label: 'Độ dài câu bị loại', val: d.n + ' token', tip: 'Kéo ra xa để câu bị loại dài thêm. Tổng của nó vẫn là $1$.'});
      const k4 = s(4), a = `theo tổng: ${k4 ? 'm = ' + sn(.05) : 'hiệu ' + sn(d.ds)}`, b = `chia độ dài: ${k4 ? 'm = ' + sn(.1 * d.dm) : 'hiệu ' + (d.dm ? sn(d.dm) : '0')}`;
      w.hud(200, 291, e1 < .9 ? 'đi ra xa: token kế tiếp · cao: log-ratio của token' : lv[1] > .9 || s(3) >= 1 ? a + ' · ' + b : a, {c: lv[1] > .9 && d.dm < 0 ? 'r' : 'd', z: 12, w: lv[1] > .9 ? 700 : 500});
    }};
  },
  say({k, v}) { const d = calc('dp3pour', v); return k < 3 ? `Câu bị loại đang dài ${d.n} token. Kéo núm đỏ ra xa hay lại gần để đổi độ dài, tổng của nó vẫn là $1$.` : d.dm < 0 ? 'Câu ngắn san ra vẫn cao, nên theo trung bình nó lại thắng. Thử kéo dài câu bị loại.' : d.dm ? 'Hai câu dài bằng nhau: cả hai cùng bị chia 3, nên thứ hạng giữ nguyên.' : 'Hai mực nước bằng nhau: theo trung bình, cặp này không còn nói bên nào hơn.'; },
  grab: {len(p, {set}) { set('n', clamp(Math.round((p[1] + 1.2) / .8), 1, 3)); }}
};

/* DP4. Cao: điểm của câu. Sâu: loss tăng thêm so với chỗ thấp nhất. Mảnh D–E trượt trên một thanh ray:
   không cặp nào nối hai mảnh thì ray thẳng đứng, loss đứng yên. Thêm cặp C–D thì ray cong, dời lệch là bị đẩy lùi ra xa. */
SPACE.dp4float = {
  view: {at: [.12, .25, .36], span: 6.1, yaw: -34, pitch: 18, floor: -1.8},
  make(v) {
    const d = calc('dp4float', v), H = .42, pos = [[-1.9, .35], [-1.3, .05], [-.7, -.25], [.9, .3], [1.5, -.2]], names = 'ABCDE', up = .32, back = z => d.cd ? (d.lcd(z) - Math.LN2) * 2.2 : 0, xr = 1.98, rail = q => [xr, .03 + back(q), q * H - .16];
    return {draw(w, s) {
      const s2 = s(2), z = d.d * ease(s2), raw = d.raw(z), tot = mix(1, sum(raw) / 10, ease(s(3))), m = raw.map(x => x / 10 / tot), h = [2, 1, 0, 1 + z, z].map(q => q * H), r = m.map(x => .46 * Math.cbrt(x)), yb = back(z), ctr = pos.map((p, i) => [p[0], p[1] + (i > 2 ? yb : 0), h[i] + up]), pz = z * H - .16, lc = d.lcd(z), sh = sum(m.slice(3)) / sum(m), pi = d.pi(z);
      w.box([-1.3, .05, -.16], [1.95, 1.15, .12], 's3'); w.rod([-1.3, .05, -1.8], [-1.3, .05, -.22], .09, 's3');
      w.box([1.2, .03 + yb, pz], [1.35, 1.15, .12], 'p', {o: .75});
      if (s2) {
        w.line(seq(33, i => rail(mix(-3.2, 3.2, i / 32) * s2)), d.cd ? 'r' : 'g', {r: .035, tip: d.cd ? 'Ray cong: càng lệch khỏi chỗ tốt nhất, loss càng đẩy mảnh D–E lùi ra xa' : 'Ray thẳng đứng: loss như nhau ở mọi độ cao'});
        w.rod([1.87, .03 + yb, pz], rail(z), .06, 'd');
        if (d.cd) { w.dash([xr, .03, -3.2 * H - .16], [xr, .03, 3.2 * H - .16], 'd', {r: .012}); if (s(4) > .5) w.ball(rail(-1), .085, 'g', {tip: 'Chỗ loss thấp nhất: D ngang C, cặp C–D có loss $\\ln2\\approx0{,}693$'}); }
      }
      pos.forEach((p, i) => w.rod([ctr[i][0], ctr[i][1], (i < 3 ? -.1 : pz + .06)], ctr[i], .018, 'd'));
      [[0, 1], [1, 2], [3, 4]].forEach(([a, b]) => w.rod(ctr[a], ctr[b], .04, 't', {tip: `Cặp ${names[a]} thắng ${names[b]}: hiệu điểm $\\ln2$, loss $${NM(d.one, 4)}$`}));
      if (d.cd) w.dash(ctr[2], ctr[3], lc > .7 ? 'r' : 'g', {r: .032, gap: .2, tip: `Cặp C hòa D (minh họa): loss $${NM(lc, 3)}$, thấp nhất là $0{,}693$ khi hai câu ngang nhau`});
      ctr.forEach((p, i) => { w.ball(p, r[i], i < 3 ? 'b' : 'p', {tip: `Câu ${names[i]}: xác suất $${NM(100 * pi[i], 1)}\\%$`}); w.text(w.add(p, [0, 0, r[i]]), names[i], {w: 700, dy: -9, z: 13}); });
      if (s2 >= 1) w.grip('lift', [.6, -.6 + yb, pz], {r: .12, c: 'o', move: 'z', label: 'Độ cao của mảnh D–E', val: d.k >= 1 ? 'xác suất nhân ' + N(d.k) : 'xác suất chia ' + N(1 / d.k)});
      w.text([1.1, -.58 + yb, pz - .06], `D–E giữ ${pc(sh)}`, {c: 'p', w: 700, dy: 19, z: 12});
      if (s(1)) w.hud(205, 291, `loss mỗi cặp đã so: ${N(d.one, 4)}` + (d.cd ? ` · cặp C–D: ${N(lc, 3)}` : ''), {w: 700, z: 12, o: s(1), c: d.cd && lc > d.lcd(0) + 1e-6 ? 'r' : 't'});
    }};
  },
  say({k, v}) { const d = calc('dp4float', v); return k < 2 ? `Thanh nối hai câu là một cặp đã so. ${d.cd ? 'Cặp C–D nối hai mảnh, nhưng phiếu chia đôi.' : 'Hai mảnh không có thanh nào nối với nhau.'}` : d.cd ? `Mảnh D–E đang ở mức ${d.k >= 1 ? 'nhân' : 'chia'} $${NM(d.k >= 1 ? d.k : 1 / d.k)}$: cặp C–D có loss $${NM(d.lcd(d.d), 3)}$. Ray cong vì càng lệch thì loss càng đẩy mảnh ấy lùi ra xa. Kéo sàn nâng để tìm chỗ thấp nhất.` : `Ray thẳng đứng nghĩa là loss không đổi. Kéo sàn nâng lên xuống: mảnh D–E giữ từ $5\\%$ tới $77\\%$ mà loss vẫn $0{,}4055$ ở cả ba cặp.`; },
  grab: {lift(p, {set}) { set('d', clamp(Math.round((p[2] + .16) / .42 * 2) / 2, -3, 3)); }}
};

/* IP1. Ngang: phần người chấm thích A. Sâu: giá τ của KL. Cao: phần policy tối ưu dành cho A, sàn là 50%, trần là 100%. */
SPACE.ip1ceiling = {
  view: {at: [.1, 0, .92], span: 5.5, yaw: -30, pitch: 24, floor: -.02},
  make(v) {
    const d = calc('ip1ceiling', v), X = p => (p - .75) * 7.2, Y = t => 1.5 - Math.log2(t / .25), Z = z => (z - .5) * 4, yt = Y(d.tau), xp = X(d.p), b0 = Math.log2(d.tau / .25) / 3;
    return {draw(w, s, {k}) {
      w.grid({x: [-1.8, 1.8], y: [-1.5, 1.5], step: .6}); w.sheet([-1.8, -1.5, 2], [3.6, 0, 0], [0, 3, 0], 't', {o: .06}); w.line([[-1.8, -1.5, 2], [1.8, -1.5, 2], [1.8, 1.5, 2], [-1.8, 1.5, 2], [-1.8, -1.5, 2]], 'd', {r: .012});
      w.sheet([-1.8, yt, 0], [3.6, 0, 0], [0, 0, 2], 'b', {o: .07});
      const e2 = ease(s(2)), e3 = ease(s(3)), s4 = s(4), r = ease(s(5)), zi = Z(mix(.5, d.now, e2)), zd = Z(mix(.5, d.p, e3));
      if (r) {
        const a0 = Math.max(0, b0 - r), a1 = Math.min(1, b0 + r);
        w.skin((a, b) => { const p = mix(.5, 1, a), t = .25 * 2 ** (3 * mix(a0, a1, b)); return [X(p), Y(t), Z(sig((p - .5) / t))]; }, {n: [20, 28], c: 'b', c2: 'p', lo: 0, hi: 2, o: .78, wire: 4});
        w.line(seq(25, i => { const t = .25 * 2 ** (3 * mix(a0, a1, i / 24)); return [1.8, Y(t), Z(sig(.5 / t)) + .02]; }), 'g', {r: .03, tip: 'Cả làng chọn A: policy dừng ở $\\sigma(1/(2\\tau))$, không τ dương nào đưa nó tới $100\\%$'});
      }
      if (s4) {
        w.line(seq(31, i => { const p = mix(.5, mix(.5, 1, s4), i / 30); return [X(p), yt, Z(d.ipo(p)) + .02]; }), 'b', {r: .035});
        w.line([[X(.5), yt - .02, 0], [X(mix(.5, 1, s4)), yt - .02, Z(mix(.5, 1, s4))]], 'o', {r: .035, tip: 'DPO với $\\beta=1$: policy nói A đúng bằng phần người chấm thích A'});
        if (s4 > .9 && d.p < .93) { w.ball([1.8, yt, Z(d.edge)], .07, 'g', {tip: `Cả làng chọn A, $\\tau=${NM(d.tau)}$: IPO dừng ở $${NM(100 * d.edge, 1)}\\%$`}); if (r < .5) w.text([1.8, yt, Z(d.edge)], pc(d.edge), {c: 'g', w: 700, a: 'start', dx: 10, dy: 4, z: 12}); }
      }
      w.rod([xp, yt, 0], [xp, yt, Math.max(zi, zd, .02)], .016, 'd');
      if (e3) { w.ball([xp, yt, zd], .09, 'o', {tip: `DPO, $\\beta=1$: nói A $${NM(100 * d.p, 0)}\\%$`}); if (d.p > .55) w.text([xp, yt, zd], 'DPO ' + pc(d.p), {c: 'o', w: 700, a: 'end', dx: -11, dy: -2, z: 12, o: e3}); }
      if (e2) { w.ball([xp, yt, zi], .09, 'b', {tip: `IPO, $\\tau=${NM(d.tau)}$: nói A $${NM(100 * d.now, 1)}\\%$`}); w.text([xp, yt, zi], 'IPO ' + pc(d.now), {c: 'b', w: 700, a: d.p > .85 || d.p < .6 ? 'end' : 'start', dx: d.p > .85 || d.p < .6 ? -11 : 11, dy: d.p < .6 ? 2 : 15, z: 12, o: e2}); }
      w.grip('p', [xp, yt, 0], {r: .12, c: 'r', move: 'x', label: 'Phần người chấm thích A', val: pc(d.p), tip: `${pc(d.p)} người chấm thích A hơn B`});
      w.grip('tau', [2.2, yt, 0], {r: .12, c: 'b', move: 'y', label: 'Giá τ của KL', val: N(d.tau)}); w.text([2.2, yt, 0], 'τ = ' + N(d.tau), {c: 'b', w: 700, a: 'start', dx: 12, dy: 5, z: 12});
      w.text([0, -1.5, 0], 'người thích A: 50% tới 100%', {c: 'd', dy: 22, z: 12}); w.text([-1.8, 1.5, 2], 'trần 100%', {c: 'd', dy: -10, dx: 6, a: 'start', z: 12});
      if (k === 1) w.hud(200, 291, `tỉ lệ thắng trung bình: g(A) = ${N(d.ga, 3)} · g(B) = ${N(d.gb, 3)}`, {z: 12, w: 700, o: s(1)}); else if (!k) w.hud(200, 291, 'sàn: policy chia đôi 50% · trần: chỉ nói A', {z: 12, c: 'd'});
    }};
  },
  say({k, v}) { const d = calc('ip1ceiling', v); return k < 2 ? 'Kéo chấm đỏ để đổi phần người chấm thích A, kéo núm xanh theo chiều sâu để đổi $\\tau$.' : `Với $${NM(100 * d.p, 0)}\\%$ người thích A và $\\tau=${NM(d.tau)}$, IPO nói A $${NM(100 * d.now, 1)}\\%$. Dù cả làng chọn A, nó cũng chỉ tới $${NM(100 * d.edge, 1)}\\%$.`; },
  grab: {
    p(p, {set}) { set('p', clamp(Math.round((p[0] / 7.2 + .75) * 20) / 20, .5, 1)); },
    tau(p, {set}) { set('tau', clamp(Math.round(.25 * 2 ** (1.5 - p[1]) * 4) / 4, .25, 2)); }
  }
};

/* IP2. Ba trục là ba khoảng cách h_AB, h_BC, h_AC. Policy chỉ đi được trên mặt h_AC = h_AB + h_BC. Đích nằm ngoài mặt ấy. */
SPACE.ip2plane = {
  view: ({v}) => v.m === 'vong' ? {at: [.6, .6, .45], span: 5.7, yaw: 28, pitch: 16, floor: -1.1} : {at: [.6, .6, 1.05], span: 4.9, yaw: 28, pitch: 16, floor: 0},
  own: () => ({a: null, b: null}),
  make(v, u) {
    const d = calc('ip2plane', v), G = 2, at = (a, b) => [a * G, b * G, (a + b) * G], goal = d.goal.map(x => x * G), lo = -.2, hi = .75;
    const where = s => u.a !== null && s(3) >= 1 ? [u.a, u.b] : stage(d.stops, s);
    return {draw(w, s) {
      const [a, b] = where(s), P = at(a, b), res = w.sub(goal, P), n = w.len(res), ls = d.loss(a, b), home = Math.abs(a - d.best) + Math.abs(b - d.best) < .02;
      w.sheet(at(lo, lo), [(hi - lo) * G, 0, (hi - lo) * G], [0, (hi - lo) * G, (hi - lo) * G], 'b', {o: .16});
      [0, .25, .5].forEach(t => { w.rod(at(t, lo), at(t, hi), t ? .008 : .014, 'b', {o: .6}); w.rod(at(lo, t), at(hi, t), t ? .008 : .014, 'b', {o: .6}); });
      w.axes({x: [0, 1.85, 'A–B'], y: [0, 1.85, 'B–C'], z: [d.ring ? -1.15 : 0, 2.55, 'A–C']});
      w.dash(goal, [goal[0], goal[1], 0], 'd', {r: .01}); w.dash([goal[0], goal[1], 0], [goal[0], 0, 0], 'd', {r: .01}); w.dash([goal[0], goal[1], 0], [0, goal[1], 0], 'd', {r: .01});
      w.ball(goal, .1, 'g', {tip: `Đích của IPO: ba khoảng cách $(${d.goal.map(x => NM(x)).join(';\\,')})$`}); w.text(goal, 'đích', {c: 'g', w: 700, a: 'start', dx: 12, dy: d.ring ? 14 : 5});
      if (s(1) && n > .02) w.rod(P, w.lerp(P, goal, s(1) < 1 && s(2) === 0 ? s(1) : 1), .03, 'r', {tip: `Phần lệch: $(${d.at(a, b).map((x, i) => NM(x - d.goal[i], 3)).join(';\\,')})$, loss $${NM(ls, 3)}$`});
      if (s(3) >= 1) { const q = at(d.best, d.best); w.disc(q, .3 * ease(s(4)) + .001, [1, 1, -1], 'g', {o: .3}); if (!home) w.ball(q, .06, 'g', {tap: 'home', tip: 'Chỗ gần đích nhất. Chạm để đưa policy về đây.'}); }
      if (s(4) && home) w.ball(goal, n * ease(s(4)), 'g', {o: .16, soft: 1, tip: 'Mặt cầu gồm mọi điểm có loss bằng nhau quanh đích. Nó chạm mặt đi được tại đúng một điểm.'});
      if (s(4) > .5 && home && n > .1) { const nh = w.unit(res), th = w.unit([1, 1, 2]), k = .17; w.line([w.add(P, nh, k), w.add(w.add(P, nh, k), th, k), w.add(P, th, k)], 't', {r: .012}); }
      if (s(3) >= 1) w.grip('pol', P, {r: .12, c: 'o', move: 'floor', label: 'Policy trên mặt làm được', val: `A–B ${N(a)}, B–C ${N(b)}, A–C ${N(a + b)}`, tip: `Ba khoảng cách $(${d.at(a, b).map(x => NM(x, 3)).join(';\\,')})$`});
      else w.ball(P, .12, 'o', {tip: `Ba khoảng cách $(${d.at(a, b).map(x => NM(x, 3)).join(';\\,')})$`});
      w.text(at(hi, .4), 'mặt đi được', {c: 'b', a: 'start', dx: 10, dy: 4, z: 12});
      w.hud(200, 291, s(1) ? `loss trung bình: ${N(ls, 3)}` : 'mỗi điểm trên mặt xanh là một bộ ba khoảng cách có thật', {z: 12, w: s(1) ? 700 : 500, c: s(1) ? 't' : 'd'});
    }};
  },
  say({k, u, v}) { const d = calc('ip2plane', v), lb = d.loss(d.best, d.best); if (k >= 3 && u.a !== null) { const l = d.loss(u.a, u.b); return l < lb + 1e-4 ? `Bạn đang ở đúng chỗ gần đích nhất, loss $${NM(lb, 3)}$.` : `Ở đây loss là $${NM(l, 3)}$, cao hơn mức thấp nhất $${NM(lb, 3)}$. Chạm chấm xanh lá để về chỗ tốt nhất.`; } return k < 3 ? 'Policy chỉ trượt được trên mặt xanh, vì khoảng cách A–C luôn bằng tổng hai khoảng cách kia.' : 'Kéo chấm cam đi chỗ khác trên mặt xanh: phần lệch chỉ dài thêm, loss chỉ tăng.'; },
  grab: {pol(p, {u}) { u.a = clamp(Math.round(p[0] / 2 * 20) / 20, -.2, .75); u.b = clamp(Math.round(p[1] / 2 * 20) / 20, -.2, .75); }},
  press(id, {u}) { u.a = u.b = null; }
};

/* SP1. Ngang: βd của từng cặp. Sâu: biên γ được vặn dần lên. Cao: trọng số gradient. Mỗi cặp đi một làn thẳng ra xa. */
SPACE.sp1gamma = {
  view: {at: [.1, .05, .44], span: 5.1, yaw: -24, pitch: 28, floor: -.02},
  make(v) {
    const d = calc('sp1gamma', v), G = ANIM_V5.scenes.sp1gamma.G, X = z => z * .46, Y = g => -1.3 + g * 1.3, ZS = 1.7, P3 = (z, g, up = 0) => [X(z), Y(g), d.w(z, g) * ZS + up], row = (g, up = .02) => seq(41, i => P3(-4 + i * .2, g, up));
    return {draw(w, s) {
      const g = stage(G.map(z => [z]), s)[0], s3 = s(3), e = ease(s(4)), lane = (z, to, c, tip) => { w.dash([X(z), Y(0), 0], [X(z), Y(2), 0], c, {r: .01}); if (to > .01) w.line(seq(17, i => P3(z, to * i / 16, .03)), c, {r: .03}); G.forEach((q, i) => { if (q <= to + 1e-6 && q < to - .01) w.ball(P3(z, q, .03), .05, c, {tip: `$\\gamma=${NM(q)}$: trọng số $${NM(d.w(z, q), 3)}$`}); }); };
      w.grid({x: [X(-4), X(4)], y: [Y(0), Y(2)], step: .46});
      if (g > .01) w.skin((a, b) => P3(mix(-4, 4, a), b * g), {n: [36, 14], c: 'b', c2: 'p', lo: 0, hi: ZS, o: .8, wire: 4});
      w.line(row(0), 'b', {r: .032}); if (g > .01) w.line(row(g), g > 1 ? 'p' : 'o', {r: .032}); if (g > .62) w.line(row(.6), 'o', {r: .02});
      if (e) { w.skin((a, b) => { const z = mix(-4, 4, a); return [X(z), Y(0) - .02, mix(d.w(z, 0), d.w(z, 2), b * e) * ZS]; }, {n: [36, 1], c: 'g', o: .38, wire: 0}); w.line(seq(41, i => { const z = -4 + i * .2; return [X(z), Y(0) - .02, mix(d.w(z, 0), d.w(z, 2), e) * ZS]; }), 'p', {r: .016}); w.rod([X(1), Y(0) - .04, d.w(1, 0) * ZS], [X(1), Y(0) - .04, mix(d.w(1, 0), d.w(1, 2), e) * ZS], .03, 'g', {tip: 'Cặp $\\beta d=1$ được thêm nhiều nhất: $0{,}731-0{,}269=0{,}462$'}); if (e > .8) w.text([X(1), Y(0) - .04, .5 * ZS], '+0,462', {c: 'g', w: 700, a: 'start', dx: 9, dy: 4}); }
      if (s3) { lane(d.other, 2 * s3, 't'); w.ball(P3(d.other, 2 * s3, .05), .08, 't', {tip: `Cặp $\\beta d=${NM(d.other)}$: ${d.ref.map(q => '$' + NM(q, 3) + '$').join(', ')}`}); if (s3 > .9) w.text(P3(d.other, 2, .05), N(d.ref[2], 3), {w: 700, dy: -13, z: 12}); }
      lane(d.x, g, 'r'); const me = P3(d.x, g, .06);
      w.grip('x', me, {r: .11, c: 'r', move: 'x', label: 'Cặp đang theo dõi', val: `βd = ${N(d.x)}, trọng số ${N(d.w(d.x, g), 3)}`, tip: `Cặp $\\beta d=${NM(d.x)}$ tại $\\gamma=${NM(g)}$: trọng số $${NM(d.w(d.x, g), 3)}$`});
      w.text(me, N(d.w(d.x, g), 3), {c: 'r', w: 700, dy: -14, z: 12});
      w.text([X(-4), Y(0), 0], 'xếp sai', {c: 'd', dy: 20, z: 12, a: 'start'}); w.text([X(4), Y(0), 0], 'xếp đúng', {c: 'd', dy: 20, z: 12, a: 'end'});
      w.text([X(4), Y(g), 0], 'γ = ' + N(g, 1), {c: g > 1 ? 'p' : g > .01 ? 'o' : 'b', w: 700, a: 'start', dx: 9, dy: 4});
      w.hud(200, 291, `cặp βd = ${N(d.x)}: ` + d.mine.slice(0, 1 + (s(1) >= 1) + (s(2) >= 1)).map(q => N(q, 3)).join(' → '), {z: 12, c: 'd'});
    }};
  },
  say({k, v}) { const d = calc('sp1gamma', v); return k < 2 ? 'Kéo chấm đỏ sang trái hay phải để theo dõi một cặp khác. Đi ra xa là biên $\\gamma$ lớn dần.' : `Cặp $\\beta d=${NM(d.x)}$: đưa $\\gamma$ từ $0$ lên $2$ thì trọng số thêm $${NM(d.gain(d.x), 3)}$. Cặp $\\beta d=1$ thêm được nhiều nhất, $0{,}462$.`; },
  grab: {x(p, {set}) { set('x', clamp(Math.round(p[0] / .46 * 5) / 5, -3, 3)); }}
};

}

{ const K = ANIM_V5.kit;
/* Cảnh mẫu: mặt loss, phép chiếu, bảng số xếp lớp, địa hình giá trị. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;

/* Thung lũng hẹp: thả bóng ở đâu cũng được. */
SPACE.ravine = {
  view: {at: [-.1, .25, .68], span: 7, yaw: -58, pitch: 42, floor: -.02},
  own: () => ({x: -3, y: 1.2}),
  make(v, u) {
    const pre = v.m === 'pre', b = pre ? 0 : +v.m, f = (x, y) => .05 * x * x + .5 * y * y; let x = u.x, y = u.y, vx = 0, vy = 0; const p = [[x, y]];
    for (let i = 0; i < 9; i++) { vx = b * vx + (pre ? x : .1 * x); vy = b * vy + (pre ? y : y); const e = pre ? .45 : 1.7; x -= e * vx * (b ? .55 : 1); y -= e * vy * (b ? .55 : 1); p.push([x, y]); }
    const Z = (x, y) => f(x, y) * 1.7, q = p.map(([a, c]) => [a, c * 1.35, Z(a, c)]);
    return {
      caps: p.map(([a, c], i) => i ? `Bước ${i}: còn cách đáy $${NM(Math.hypot(a, c))}$, loss là $${NM(f(a, c), 3)}$.` : `Thả bóng tại $(${NM(a, 1)};\\,${NM(c, 1)})$. Thung lũng thoải theo chiều dài, dốc theo chiều ngang.`),
      draw(w, s, {x: t}) {
        w.surf((a, c) => Z(a, c / 1.35), {x: [-3.3, 3.3], y: [-1.9, 1.9], n: [48, 32], c: 'b', c2: 'p', lo: 0, hi: 1.9, o: .9, wire: 4});
        const r = trail(q, s), now = r.at(-1), k = Math.floor(t + 1e-6), up = z => w.add(z, [0, 0, .05]);
        const path = r.flatMap((z, i) => i ? seq(9, j => { const m = w.lerp(r[i - 1], z, j / 8); return [m[0], m[1], Z(m[0], m[1] / 1.35) + .05]; }).slice(1) : [up(z)]);
        w.line(path, 'o', {r: .03}); q.forEach((z, i) => { if (i <= k) w.ball(up(z), .055, 'o', {tip: `Bước ${i}: loss $${NM(f(p[i][0], p[i][1]), 3)}$`}); });
        const zz = [now[0], now[1], Z(now[0], now[1] / 1.35)], g = [-.1 * now[0], -now[1] / 1.35]; w.ball(w.add(zz, [0, 0, .13]), .13, 'r');
        const n = Math.hypot(...g); if (n > .03) w.arrow(w.add(zz, [0, 0, .3]), w.add(zz, [g[0] / n * .7, g[1] / n * .7 * 1.35, .3]), 'g', {r: .028});
        w.ball([0, 0, .06], .07, 'g', {tip: 'Đáy thung lũng, loss bằng 0'});
        if (t < .02) w.grip('start', w.add(q[0], [0, 0, .13]), {r: .14, c: 'r', label: 'Chỗ thả bóng'});
        w.hud(200, 288, 'mũi tên xanh lá: hướng dốc xuống nhất tại chỗ bóng đứng', {c: 'd', z: 12});
      }};
  },
  grab: {start(p, {u}) { u.x = clamp(Math.round(p[0] * 10) / 10, -3.2, 3.2); u.y = clamp(Math.round(p[1] / 1.35 * 10) / 10, -1.3, 1.3); }}
};

/* Chiếu: kéo đầu vector đi khắp không gian. */
SPACE.projection = {
  view: {at: [1.5, .8, .7], span: 4.6, yaw: -24, pitch: 22, floor: 0},
  own: () => ({b: [2.6, .3, 1.9]}),
  make(v, u) {
    const a = v.a * Math.PI / 180, d = [Math.cos(a), Math.sin(a), 0], b = u.b, t = sum(b.map((x, i) => x * d[i])), p = d.map(x => x * t), res = Math.hypot(...b.map((x, i) => x - p[i])), n = Math.hypot(...b);
    return {
      caps: [`Vector xanh dài $${NM(n)}$, nhưng ta chỉ được dùng các điểm trên đường thẳng dưới sàn.`, 'Từ đầu vector, hạ vuông góc xuống đường.', `Hình chiếu dài $${NM(Math.abs(t))}$, còn phần dư dài $${NM(res)}$.`, `Thử lại bằng định lý Pythagoras: $${NM(t * t)}+${NM(res * res)}=${NM(n * n)}$.`],
      draw(w, s) {
        w.grid({x: [-.5, 3.5], y: [-1, 2.5], step: .5}); w.rod([-.6 * d[0], -.6 * d[1], 0], [3.7 * d[0], 3.7 * d[1], 0], .02, 'd'); w.ball([0, 0, 0], .06, 't');
        w.arrow([0, 0, 0], b, 'b', {r: .04, tip: `Vector gốc, dài $${NM(n)}$`});
        if (s(1)) w.rod(b, w.lerp(b, p, s(1)), .035, 'r', {tip: `Phần dư, dài $${NM(res)}$`});
        if (s(1) > .95 && res > .3 && Math.abs(t) > .3) { const e = p.map((x, i) => (b[i] - x) / res * .2), g = d.map(x => -x * Math.sign(t) * .2), q = w.add(p, e), r = w.add(p, g); w.line([q, w.add(q, g), r], 't', {r: .012}); }
        if (s(2)) w.arrow([0, 0, .012], w.lerp([0, 0, .012], w.add(p, [0, 0, .012]), s(2)), 'g', {r: .05, tip: `Hình chiếu, dài $${NM(Math.abs(t))}$`});
        if (s(3)) w.skin((x, y) => w.lerp([0, 0, 0], w.lerp(p, b, y), x), {n: 1, wire: 0, c: 'g', o: .2 * s(3)});
        if (res > .35) w.text(w.lerp(p, b, .6), 'phần dư', {c: 'r', dx: 34, dy: -6, o: s(1)}); if (Math.abs(t) > .9) w.text(w.lerp([0, 0, 0], p, .55), 'hình chiếu', {c: 'g', dy: 22, o: s(2)});
        w.grip('tip', b, {r: .1, c: 'b', move: 'wall', label: 'Đầu vector'});
        w.grip('turn', [3.7 * d[0], 3.7 * d[1], 0], {r: .1, c: 'o', label: 'Xoay đường thẳng', val: v.a + ' độ'});
      }};
  },
  grab: {
    tip(p, {u}) { u.b = [clamp(p[0], -.4, 3.4), clamp(p[1], -.8, 2.3), clamp(p[2], .05, 2.4)].map(x => Math.round(x * 20) / 20); },
    turn(p, {set}) { set('a', Math.atan2(p[1], p[0]) * 180 / Math.PI); }
  }
};

/* SVD: ba lớp mỏng rơi xuống, cộng dồn thành bảng gốc. */
SPACE.svd = {
  view: {at: [0, 0, .6], span: 5.1, yaw: -20, pitch: 34, floor: -.52},
  make() {
    const U = [[.5, .5, .5, .5], [.5, .5, -.5, -.5], [.5, -.5, .5, -.5]], V = [[.6, .5, .4, .35, .33], [.4, .3, -.1, -.55, -.66], [.3, -.6, .6, -.3, .3]].reduce((o, r) => { let z = [...r]; o.forEach(b => { const d = sum(z.map((x, i) => x * b[i])); z = z.map((x, i) => x - d * b[i]); }); const n = Math.hypot(...z); o.push(z.map(x => x / n)); return o; }, []);
    const sg = [6, 3, 1], M = sg.map((z, r) => seq(4, i => seq(5, j => z * U[r][i] * V[r][j]))), F = seq(4, i => seq(5, j => sum(M.map(m => m[i][j])))), S = .45, X = j => (j - 2) * S, Y = i => (1.5 - i) * S;
    return {draw(w, s) {
      const slab = (G, cx, z, o, name) => G.forEach((r, i) => r.forEach((a, j) => { const h = a * .19; w.box([cx + X(j), Y(i), z + h / 2], [S * .88, S * .88, Math.max(.012, Math.abs(h))], a >= 0 ? 'b' : 'r', {o, tip: `${name}, hàng ${i + 1} cột ${j + 1}: $${NM(a)}$`}); }));
      slab(F, -1.5, 0, 1, 'Bảng gốc'); const done = seq(4, i => seq(5, j => sum(M.map((m, r) => s(r + 1) >= 1 ? m[i][j] : 0)))); if (s(1) >= 1) slab(done, 1.45, 0, 1, 'Đã dựng');
      M.forEach((m, r) => { const u = s(r + 1); if (u < 1) { const z = mix(1.35 + r * .5, 0, u * u); slab(m, 1.45, z, u ? 1 : .55, `Lớp ${r + 1}`); w.text([2.65, 0, z], `lớp ${r + 1}`, {c: 'd', a: 'start', dx: 2, z: 12}); } });
      w.text([-1.5, -1.2, -.1], 'bảng gốc', {dy: 8}); w.text([1.45, -1.2, -.1], 'dựng lại', {dy: 8, c: 'g'});
      const g = mix(mix(mix(0, 36, s(1)), 45, s(2)), 46, s(3)) / 46; w.hud(200, 292, `năng lượng đã giữ: ${pc(Math.round(g * 1000) / 1000)}`, {c: 'g', w: 700});
    }};
  }
};

/* Giá trị lan ra thành một ngọn đồi, chính sách là đi lên dốc. */
SPACE.valuegrid = {
  view: {at: [0, 0, .5], span: 4.4, yaw: -38, pitch: 36, floor: -.03},
  own: () => ({r: 3, c: 0}),
  make(v, u) {
    const g = +v.g, D = (i, j) => i + Math.abs(j - 4), H = seq(9, k => seq(4, i => seq(5, j => D(i, j) < k ? g ** D(i, j) : 0))), S = .66, X = j => (j - 2) * S, Y = i => (1.5 - i) * S;
    return {draw(w, s, {k}) {
      const val = (i, j) => mix(H[Math.max(0, k - 1)][i][j], H[k][i][j], s(k)), z = a => .06 + a * 1.35;
      seq(4, i => seq(5, j => { const a = val(i, j), goal = !i && j === 4; w.box([X(j), Y(i), z(a) / 2], [S * .92, S * .92, z(a)], goal ? 'o' : a > .001 ? 'g' : 's3', {tip: `Cách đích ${D(i, j)} bước, giá trị $${NM(a, 3)}$`}); w.text([X(j), Y(i), z(a)], N(a), {z: 12, w: 700, dy: -3}); }));
      // Robot đi theo ô cao hơn.
      let i = u.r, j = u.c; const way = [[i, j]];
      for (let n = 0; n < 8; n++) { const q = [[i - 1, j], [i, j + 1], [i + 1, j], [i, j - 1]].filter(([a, b]) => a >= 0 && a < 4 && b >= 0 && b < 5 && val(a, b) > val(i, j) + 1e-9); if (!q.length) break; [i, j] = q.reduce((a, b) => val(...b) > val(...a) ? b : a); way.push([i, j]); }
      const P = way.map(([a, b]) => [X(b), Y(a), z(val(a, b)) + .2]);
      if (P.length > 1) { w.line(P, 'r', {r: .025, o: .85}); const m = Math.min(P.length - 1.0001, (w.now * 1.1) % (P.length + .6)); w.ball(w.lerp(P[Math.floor(m)], P[Math.floor(m) + 1], m % 1), .07, 'o'); }
      w.text([X(4), Y(0), z(val(0, 4)) + .3], 'đích', {c: 'o', w: 700, dy: -4}); w.grip('bot', P[0], {r: .13, c: 'r', label: 'Chỗ xuất phát của robot', val: `hàng ${u.r + 1} cột ${u.c + 1}`});
    }};
  },
  alive: true,
  say({k, u}) { const d = u.r + Math.abs(u.c - 4); return k > d ? `Từ ô này robot cứ bước sang ô cao hơn là tới đích, sau ${d} bước.` : 'Ô này còn bằng 0, nên robot chưa biết đi đâu.'; },
  grab: {bot(p, {u}) { const S = .66; u.c = clamp(Math.round(p[0] / S + 2), 0, 4); u.r = clamp(Math.round(1.5 - p[1] / S), 0, 3); }}
};

}

{ const K = ANIM_V5.kit;
/* OV2: mặt điểm trên mặt phẳng (student tin, teacher tin), độ cao là điểm, tấm ngưỡng cắt ngang.
   OV3: không gian ba logit Melbourne, Sydney, Canberra; mỗi cách chọn hai token là một mặt phẳng. */
const {N, NM, mix, sum, seq, clamp} = K, FILM = ANIM_V5.scenes;
const ease = u => u * u * (3 - 2 * u);

/* Ngang: student tin bao nhiêu. Sâu: teacher tin bao nhiêu. Cao: điểm chọn token. */
SPACE.ov2dial = {
  view: {at: [-.12, -.05, .38], span: 5, yaw: -33, pitch: 40, floor: -.02},
  own: () => ({me: [-3.4, -1.4]}),
  X: l => (l + 3.25) * .52,
  make(v, u) {
    const G = SPACE.ov2dial, S = FILM.ov2dial, f = S.calc(+v.b), X = G.X, H = 1.05, top = 1.4;
    return {draw(w, s, {k}) {
      const up = ease(s(1)), b = f.b * ease(s(2)), g = S.calc(b), cutUp = s(3), z = (p, q) => Math.min(top, S.score(p, q, b) / g.max) * H * up, at = (lp, lq, add = 0) => [X(lp), X(lq), z(10 ** lp, 10 ** lq) + add];
      w.grid({x: [X(-6.5), X(0)], y: [X(-6.5), X(0)], step: (X(0) - X(-6.5)) / 13});
      w.sheet([X(-6.5), X(-6.5), .006], [X(-2) - X(-6.5), 0, 0], [0, X(-2) - X(-6.5), 0], 'd', {o: .22}); if (!up) w.text([X(-4.6), X(-5.3), 0], 'cả hai dưới 1%', {c: 'd', z: 12});
      w.arrow([X(-6.5), X(-6.5) - .14, 0], [X(0) + .1, X(-6.5) - .14, 0], 'd', {r: .014, head: .13}); w.arrow([X(-6.5) - .14, X(-6.5), 0], [X(-6.5) - .14, X(0) + .1, 0], 'd', {r: .014, head: .13});
      w.text([X(-3.6), X(-6.5) - .14, 0], 'student tin hơn', {c: 'd', dy: 20, z: 12}); w.text([X(-6.5) - .14, X(-4.4), 0], 'teacher tin hơn', {c: 'd', a: 'end', dx: -8, dy: 8, z: 12});
      if (up) w.skin((a, c) => at(...[a, c].map(z => -6.5 * (1 - z) ** 2 - .004)), {n: [46, 46], c: 'b', c2: 'p', lo: 0, hi: H * 1.1, o: .7, wire: 4});
      w.line(seq(14, i => { const l = -6.5 * (1 - i / 13); return [X(l), X(l), .015]; }), 't', {r: .012, o: .7});
      if (cutUp) { const h = mix(top * H, f.cut / f.max * H, ease(cutUp)); w.sheet([X(-6.5), X(-6.5), h], [X(0) - X(-6.5), 0, 0], [0, X(0) - X(-6.5), 0], 'o', {o: .3 * cutUp}); }
      f.id.forEach((n, i) => {
        const [a, c] = f.pts[i], p = at(a, c, .07), on = f.keep.includes(n), col = cutUp > .5 ? (on ? 'o' : 'd') : 't', [pp, qq] = S.TOK[n], sc = g.s[i];
        w.ball(p, on && cutUp > .5 ? .1 : .08, col, {tip: `Token ${n}: student $${NM(pp, 6)}$, teacher $${NM(qq, 6)}$, điểm $${NM(sc, sc < .01 ? 4 : 2)}$`});
        const [dx, dy] = {A: [-13, -4], B: [-12, -6], C: [-15, 12], D: [15, 2], E: [0, -13], F: [14, -8]}[n]; w.text(p, n, {w: 700, dx, dy, c: cutUp > .5 && on ? 'o' : 't'});
      });
      if (k >= 1 && up === 1) { const m = at(...u.me, .08), sc = S.score(10 ** u.me[0], 10 ** u.me[1], b); w.rod([m[0], m[1], 0], m, .012, 'g'); w.grip('me', m, {r: .11, c: 'g', move: 'floor', label: 'Token thử của bạn', val: `điểm ${N(sc, 3)}`, tip: `Token thử: student $${NM(10 ** u.me[0], 6)}$, teacher $${NM(10 ** u.me[1], 6)}$, điểm $${NM(sc, 3)}$`}); }
      w.hud(14, 290, cutUp ? `giữ ${f.keep.join(' và ')}` : up ? 'độ cao: điểm của token' : 'mỗi bóng là một token', {a: 'start', c: cutUp ? 'o' : 'd', w: cutUp ? 700 : 400}); if (up) w.hud(386, 290, 'β = ' + N(b, 1), {a: 'end', w: 700});
    }};
  },
  say({k, u, v}) {
    const S = FILM.ov2dial, b = k >= 2 ? +v.b : 0, f = S.calc(b), sc = S.score(10 ** u.me[0], 10 ** u.me[1], b);
    return k < 1 ? 'Sang phải là student tin hơn, vào sâu là teacher tin hơn. Vạch chéo là nơi hai bên đồng ý.' : k < 2 ? 'Rãnh chéo là chỗ hai bên đồng ý, điểm bằng $0$. Càng xa rãnh càng cao, dù ở góc hiếm hay góc thường. Kéo bóng xanh lá đi thử.'
      : `Bóng xanh lá: student $${NM(10 ** u.me[0], 5)}$, teacher $${NM(10 ** u.me[1], 5)}$, điểm $${NM(sc, sc < .01 ? 4 : 2)}$. ${sc > f.cut ? 'Nó sẽ chen được vào hai chỗ được giữ.' : `Nó chưa vượt mức của token đứng thứ hai, $${NM(f.cut, 2)}$.`}`;
  },
  grab: {me(p, {u}) { u.me = [0, 1].map(i => clamp(Math.round((p[i] / .52 - 3.25) * 10) / 10, -6.2, -.1)); }}
};

/* Trục: ngang là Melbourne, sâu là Sydney, cao là Canberra. Chiều dương là được kéo lên. */
SPACE.ov3aim = {
  view: {at: [-.2, .1, .15], span: 4.1, yaw: -30, pitch: 24},
  own: () => ({teacher: null, student: null, look: null}),
  AX: [1, 0, 3], U: 5, FREE: {teacher: [1, 2], student: [0, 1], look: [0, 2]},
  make(v, u) {
    const G = SPACE.ov3aim, S = FILM.ov3aim, f = S.calc(v.m), free = G.FREE[v.m], at = c => G.AX.map(i => -c[i] * G.U), full = at(f.full), base = at(f.out), mine = u[v.m] || base, len = Math.sqrt(sum(f.full.map(x => x * x))) * G.U;
    const cos = sum(mine.map((x, i) => x * full[i])) / (Math.hypot(...mine) * len || 1), nm = ['Melbourne', 'Sydney', 'Canberra'], col = {teacher: 'g', student: 'b', look: 'o'}[v.m];
    return {cos, draw(w, s, {k}) {
      const O = [0, 0, 0], g = ease(s(2)), h = ease(s(3)), E = 1.7;
      [[E, 0, 0], [0, E, 0], [0, 0, E]].forEach(d => { w.rod(d.map(x => -x), d, .012, 'd', {o: .8}); w.cone(d, d.map(x => x * 1.08), .05, 'd'); });
      w.text([E, 0, 0], 'Melbourne lên', {c: 'd', z: 12, dy: 18, dx: -8}); w.text([0, E, 0], 'Sydney lên', {c: 'd', z: 12, a: 'start', dy: -2, dx: 9}); w.text([0, 0, E], 'Canberra lên', {c: 'd', z: 12, dy: -14});
      w.ball(O, .07, 't', {tip: 'Student hiện tại, chưa sửa gì'});
      if (g) { const a = [0, 0, 0], b = [0, 0, 0]; a[free[0]] = 1; b[free[1]] = 1; const M = E * .94 * g; w.sheet(a.map((x, i) => -M * (x + b[i])), a.map(x => 2 * M * x), b.map(x => 2 * M * x), col, {o: .22}); }
      if (s(1)) { w.arrow(O, full.map(x => x * ease(s(1))), 'r', {r: .045, tip: `Phép sửa đầy đủ: Melbourne $${NM(-f.full[1], 3)}$, Sydney $${NM(-f.full[0], 3)}$, Canberra $${NM(-f.full[3], 3)}$`}); w.text(full, 'phép sửa đầy đủ', {c: 'r', w: 700, dy: v.m === 'look' ? 30 : -16, dx: v.m === 'look' ? -8 : -26, o: s(1)}); }
      if (h) {
        w.arrow(O, mine.map(x => x * h), col, {r: .045, tip: `Phép sửa chỉ đụng hai token: ${free.map(i => `${nm[i]} $${NM(mine[i] / G.U, 3)}$`).join(', ')}`});
        const a = w.unit(full), b = w.unit(mine); if (Math.hypot(...mine) > .2 && cos > -.98) w.line(seq(17, i => w.unit(w.lerp(a, b, i / 16)).map(x => x * .62)).slice(0, 2 + Math.round(15 * h)), 't', {r: .014});
        if (h === 1) free.forEach(i => { const p = [0, 0, 0]; p[i] = mine[i]; w.dash(p, mine, col, {r: .012, o: .7}); w.grip('k' + i, p, {r: .11, c: col, move: 'xyz'[i], label: 'Lực lên ' + nm[i], val: N(mine[i] / G.U, 2), tip: `${nm[i]}: $${NM(mine[i] / G.U, 3)}$, dương là được kéo lên`}); });
      }
      w.hud(14, 290, k < 1 ? 'mỗi trục là một thành phố' : s(2) ? 'mặt được đi: ' + {teacher: 'Sydney và Canberra', student: 'Sydney và Melbourne', look: 'Melbourne và Canberra'}[v.m] : 'mũi tên: hướng các logit cần đi', {a: 'start', c: 'd', z: 12}); if (h) w.hud(386, 290, 'cosine ' + N(cos, 3), {a: 'end', w: 700, z: 15, c: cos > .9 ? 'g' : 'r', o: h});
    }};
  },
  say({k, u, v}) {
    const S = FILM.ov3aim, f = S.calc(v.m), G = SPACE.ov3aim, best = Math.sqrt(sum(G.FREE[v.m].map(i => f.full[G.AX[i]] ** 2)) / sum(f.full.map(x => x * x))), mine = u[v.m] || G.AX.map(i => -f.out[i]), cos = -sum(mine.map((x, i) => x * f.full[G.AX[i]])) / Math.hypot(...mine) / Math.sqrt(sum(f.full.map(x => x * x)));
    return k < 1 ? 'Ba trục là ba thành phố có xác suất lớn ở ít nhất một bên. Đi theo chiều mũi nhọn là thành phố ấy được kéo lên.' : k < 2 ? 'Mũi tên hồng gần như nằm sát mặt Melbourne và Canberra, vì Sydney chỉ nhích một chút.' : k < 3 ? 'Chọn hai token là chọn một mặt phẳng. Từ giờ phép sửa chỉ đi được trong mặt ấy.' : `Kéo hai núm để tự đặt lực. Trong mặt này cosine cao nhất có thể là $${NM(best, 3)}$, bạn đang có $${NM(cos, 3)}$. Chọn sai mặt thì chỉnh lực thế nào cũng không bù được.`;
  },
  grab: Object.fromEntries([0, 1, 2].map(i => ['k' + i, (p, {u, v}) => { const G = SPACE.ov3aim, f = FILM.ov3aim.calc(v.m), z = [...(u[v.m] || G.AX.map(j => -f.out[j] * G.U))]; z[i] = clamp(Math.round(p[i] * 20) / 20, -1.6, 1.6); if (Math.hypot(...z) > .15) u[v.m] = z; }]))
};

}

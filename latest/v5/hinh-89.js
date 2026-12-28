{ const K = ANIM_V5.kit;
/* OV4. Ngang: ba token. Sâu: student bỏ sót B nặng tới đâu (thang log). Cao: lực đẩy logit, dưới sàn là bị hạ xuống. */
const {N, NM, mix, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u);

SPACE.ov4pull = {
  view: ({k}) => k < 4 ? {at: [.1, .1, .22], span: 5.2, yaw: -31, pitch: 24} : {at: [.7, .05, .5], span: 4.8, yaw: -38, pitch: 27},
  make(v) {
    const S = ANIM_V5.scenes.ov4pull, c = S.calc(v), {b, p, near, rev, fwd, ratio, wf, wr} = c, Q = S.Q, names = ['A', 'B', 'C'];
    const YA = -1.7, YB = 1.9, yOf = x => clamp(mix(YA, YB, (-Math.log10(x) - .4) / 3.8), YA, YB), bOf = u => 10 ** -(.7 + u * 3.5), HZ = 3.6, X = [-1.55, 0, 1.55], y0 = yOf(b), nf = wf.length - 1, nr = wr.length - 1, big = Math.max(...near.map(Math.abs));
    const at = x => S.pull([.9 - x, x, .1]), rails = seq(37, i => { const x = bOf(i / 36), f = at(x); return {y: yOf(x), f: f.fwd, r: f.rev}; });
    return {draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = ease(s(4)), e5 = s(5);
      w.grid({x: [-2.4, 2.4], y: [YA, YB], step: .6, z: 0, o: .55});
      const col = (x, z, c2, o) => { if (Math.abs(z) > .012) w.box([x, y0, z / 2], [.3, .3, Math.abs(z)], c2, o); else w.box([x, y0, 0], [.3, .3, .024], c2, o); };
      // Lát cắt đang xét: xác suất của student (cột) và teacher (thanh ngang).
      if (e1 < 1) p.forEach((x, i) => { const o = 1 - e1; w.box([X[i], y0, x * .8 + .006], [.42, .3, x * 1.6 + .012], 'b', {o: .9 * o, tip: `Student cho ${names[i]} $${NM(x, 4)}$`}); w.rod([X[i] - .34, y0 - .17, Q[i] * 1.6], [X[i] + .34, y0 - .17, Q[i] * 1.6], .03, 't', {o, tip: `Teacher cho ${names[i]} $${NM(Q[i])}$`}); });
      // Hai lực tại lát cắt.
      if (e1) fwd.forEach((f, i) => (i || k < 4) && col(X[i] - .2, f * HZ * e1, 'g', {o: e5 ? .22 : 1, tip: `Forward KL đẩy ${names[i]}: $${NM(f, 3)}$`}));
      if (e2) near.forEach((x, i) => { if (!i && k > 3) return; const z = mix(x / big * 1.35, rev[i] * HZ, e3) * e2; col(X[i] + .2, z, 'o', {o: e5 ? .22 : mix(.45, 1, e3), tip: e3 > .5 ? `Reverse KL đẩy ${names[i]}: $${NM(rev[i], 4)}$` : `Phần trong ngoặc của ${names[i]}: $${NM(x)}$, chưa nhân xác suất`}); });
      // Hai đường ray: cùng lực ấy, ở mọi mức bỏ sót.
      if (e4) [[-.2, 'f', 'g'], [.2, 'r', 'o']].forEach(([dx, key, cl]) => X.forEach((x, i) => { if (!i) return; const n = Math.max(2, Math.round(36 * e4)), a = rails.slice(0, n + 1); w.skin((u, q) => { const r = a[Math.round(q * n)]; return [x + dx + (u - .5) * .26, r.y, r[key][i] * HZ + .015]; }, {n: [1, n], c: cl, wire: 0, o: i === 1 ? .85 : .5, tip: `${key === 'f' ? 'Forward' : 'Reverse'} KL đẩy ${names[i]}, khi B bị bỏ sót ngày một nặng`}); }));
      if (e5) {
        const i = Math.round(e5 * nf), A = wf[i], B = wr[Math.min(i, nr)];
        w.ball([-.2, yOf(A), .14], .14, 'g', {tip: `Forward KL, sau ${i} bước`}); w.ball([.2, yOf(B), .14], .14, 'o', {tip: `Reverse KL, sau ${i} bước`});
        w.rod([-.5, yOf(.2), .02], [.5, yOf(.2), .02], .025, 't', {tip: 'Đích: B được $20\\%$'});
      }
      names.forEach((n, i) => { if (i || k < 4) w.text([X[i], YA, 0], n, {w: 700, z: 16, dy: 24}); });
      const ticks = k === 0 ? 1 - e1 : e4;
      if (ticks) [[.1, '10%'], [.01, '1%'], [.001, '0,1%'], [.0001, '0,01%']].forEach(([x, t]) => w.text([2.4, yOf(x), 0], t, {a: 'start', z: 12, c: 'd', dx: 8, dy: 4, o: ticks}));
      if (e4 > .6) { const z = rails.at(-1), o = (e4 - .6) / .4; w.text([-.2, z.y, z.f[1] * HZ], 'forward', {w: 700, c: 'g', dy: -9, dx: -6, o}); w.text([.2, z.y, z.r[1] * HZ], 'reverse', {w: 700, c: 'o', dy: -9, dx: 8, o}); }
      const tag = (x, z, t, c2, o, dx = 0) => w.text([x, y0, z], t, {w: 700, z: 14, c: c2, dy: z < 0 ? 20 : -9, dx, o});
      if (e1 && !e4) tag(-.2, fwd[1] * HZ * e1, '+' + N(fwd[1]), 'g', e1, -24 * e2);
      if (e2 && !e4) {
        const on = e3 > .5, y = on ? rev : near, z = i => on ? rev[i] * HZ : near[i] / big * 1.35 * e2;
        tag(.2, z(1), '+' + N(y[1], on ? (b < .0005 ? 4 : 3) : 2), 'o', e2, 24); tag(X[2] + .2, z(2), '+' + N(y[2], on ? 3 : 2), 'o', e2, 30);
      }
      w.hud(200, 290, k === 0 ? 'cột: student · thanh ngang: teacher' : k === 1 ? 'xanh lá: lực của forward KL' : k === 2 ? 'cam: độ lệch, chưa nhân xác suất' : k === 3 ? 'cam: lực thật của reverse KL' : k === 4 ? `ở B: forward gấp ${N(ratio, ratio < 20 ? 1 : 0)} lần reverse` : `B lên 20%: forward ${nf} bước, reverse ${N(nr, 0)} bước`, {z: 13, w: k > 3 ? 700 : 400, c: k > 3 ? 'g' : 'd'});
      if (!e5) w.rod([k < 4 ? -2.25 : -.95, y0, .008], [2.35, y0, .008], .014, 'p', {o: .7});
      if (!e5) w.grip('miss', [k < 4 ? -2.25 : -.95, y0, .1], {r: .13, c: 'p', move: 'y', label: 'Student cho B bao nhiêu', val: N(b * 100, 2) + '%'});
    }};
  },
  say({k, v}) { const c = ANIM_V5.scenes.ov4pull.calc(v); return k < 4 ? `Student đang cho B $${NM(c.b * 100, 2)}\\%$. Kéo núm tím ra xa để bỏ sót nặng hơn.` : 'Đi càng xa là bỏ sót càng nặng. Ở B, dải xanh lá vẫn cao còn dải cam hạ dần xuống sàn.'; },
  grab: {miss(p, {set}) { const m = .4 + (p[1] + 1.7) / 3.6 * 3.8; set('b', ['0.1', '0.01', '0.001', '0.0001'][clamp(Math.round(m), 1, 4) - 1]); }}
};

}

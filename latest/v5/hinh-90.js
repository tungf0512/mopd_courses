{ const K = ANIM_V5.kit;
/* OV10. Bên trái: ba hành động ở cuối câu. Chiều sâu: 40 bước học. Cao: xác suất. Bên phải, mỗi bước học là một hàng token viết thừa. */
const {N, NM, mix, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u);

SPACE.ov10eos = {
  view: ({x}) => { const t = ease(clamp(x - 2, 0, 1)); return {at: [mix(-.95, .1, t), 1.75, .42], span: mix(5, 5.8, t), yaw: mix(-24, -20, t), pitch: mix(27, 33, t), floor: 0}; },
  own: () => ({t: null}),
  make(v, u) {
    const S = ANIM_V5.scenes.ov10eos, c = S.calc(v), D = 3.2, H = 1.45, Y = t => t / 40 * D, back = D + .5, W = .4, sc = 2.2 / 60;
    return {caps: S.caps(v, c), draw(w, s, {k}) {
      const g = c.one ? ease(s(1)) : 0, xa = mix(-2.1, -1.65, g), xb = mix(-1.2, -1.65, g), xg = -.3, K1 = Math.floor(40 * s(2)), t = k >= 3 && u.t !== null ? u.t : K1, now = c.path[t];
      const tower = (x, y, z0, p, col, tip) => w.box([x, y, z0 + Math.max(p * H, .02) / 2], [W, .3, Math.max(p * H, .02)], col, {tip});
      w.grid({x: [-2.5, .1], y: [0, D], step: .4, r: .004});
      // Teacher đứng ở cuối đường.
      tower(xa, back, 0, c.a, 'b', `Teacher dành $${NM(c.a, 3)}$ cho token A`);
      if (c.b > .001) tower(xb, back, c.a * H * g, c.b, 'b', `Teacher dành $${NM(c.b, 3)}$ cho token B`);
      tower(xg, back, 0, .1, 'b', 'Teacher dành $0{,}1$ cho việc viết tiếp');
      // Student đi từ gần ra xa: mỗi hành động là một bức tường, cao bằng xác suất.
      const wall = (x, f, col) => { if (K1 < 1) return; w.skin((a, b) => [x, Y(a * K1), b * f(c.path[Math.round(a * K1)]) * H], {n: [K1, 1], wire: 0, c: col, o: .5}); w.line(seq(K1 + 1, i => [x, Y(i), f(c.path[i]) * H]), col, {r: .022}); };
      wall(xa, e => e.stop, 'o'); wall(xg, e => e.go, 'd');
      tower(xa, Y(t), 0, now.stop, 'o', `Student dừng${c.one ? '' : ' bằng A'} với xác suất $${NM(now.stop, 3)}$`);
      if (g < .99) tower(xb, Y(t), 0, 0, 'o', 'Student viết token B với xác suất khoảng $10^{-11}$');
      tower(xg, Y(t), 0, now.go, 'd', `Student viết tiếp với xác suất $${NM(now.go, 3)}$`);
      const lab = {w: 700, z: 13, dy: 16};
      if (k < 3) {
        if (g < .5) { w.text([xa, -.15, 0], 'dừng: A', lab); w.text([xb, -.15, 0], 'dừng: B', {...lab, c: v.m === 'list' && s(1) ? 'g' : 't'}); } else w.text([xa, -.15, 0], 'dừng', lab);
        w.text([xg, -.15, 0], 'viết tiếp', lab);
      }
      if (k < 2) w.text([xa, 0, .8 * H], 'student', {c: 'o', w: 700, dy: s(1) ? -26 : -8});
      w.text([c.a > c.b ? xa : mix(xb, xa, g), back, Math.max(c.one ? .9 : Math.max(c.a, c.b), .1) * H], 'teacher', {c: 'b', w: 700, dy: -8});
      if (s(1) && k < 2) w.text([xa, 0, .8 * H], (c.score < 0 ? '−' : '+') + N(Math.abs(c.score)), {c: c.score < 0 ? 'r' : 'g', w: 700, z: 17, dy: -6, o: s(1)});
      if (k === 2 && s(2) === 1) w.text([xa, D, now.stop * H], N(now.stop, now.stop < .1 ? 3 : 2), {c: 'o', w: 700, z: 15, a: 'end', dx: -16, dy: now.stop > .5 ? 22 : -4});
      if (s(3)) {
        seq(21, i => { const e = c.path[i * 2].extra, m = Math.max(.03, Math.min(e, 60) * sc) * ease(clamp(s(3) * 1.6 - i / 34, 0, 1)); if (m > .004) w.box([.45 + m / 2, Y(i * 2), .05], [m, .11, .1], e > 5 ? 'r' : 'g', {dim: Math.abs(i * 2 - t) < 2 ? 1 : .8, tip: `Bước học ${i * 2}: viết thừa trung bình $${NM(e, e < 1 ? 2 : 0)}$ token`}); });
        w.text([.5, -.15, 0], 'token viết thừa', {c: 'd', w: 700, a: 'start', dy: 14}); w.text([xa, -.15, 0], 'dừng', {c: 'o', w: 700, dy: 14}); w.text([xg, -.15, 0], 'viết tiếp', {c: 'd', w: 700, a: 'end', dx: 12, dy: 14});
        if (s(3) === 1) w.grip('t', [-2.55, Y(t), .06], {r: .13, c: 'o', move: 'y', label: 'Bước học đang xem', val: `bước ${t}`, tip: 'Kéo dọc theo thời gian học'});
      }
      if (k === 3) w.hud(200, 290, `bước ${t}: dừng ${N(now.stop, now.stop < .1 ? 3 : 2)} · viết thừa ${N(now.extra, now.extra < 1 ? 2 : 0)} token`, {w: 700, c: now.extra > 5 ? 'r' : 'g'});
      if (k < 3) w.grip('a', [xa + (g > .5 ? .34 : 0), back - .2, c.a * H + .06], {r: .1, c: 'b', move: 'z', label: 'Phần teacher dành cho token A', val: N(c.a, 3), tip: 'Kéo lên để teacher quen dùng token A hơn'});
    }};
  },
  say({k, u, v}) {
    const c = ANIM_V5.scenes.ov10eos.calc(v), t = u.t ?? 40, e = c.path[t], p = NM(e.stop, 3);
    return k < 1 ? 'Đi vào sâu là đi theo thời gian học. Student đứng ở đầu đường, teacher đứng ở cuối. Kéo chốt xanh để đổi thói quen của teacher.'
      : k < 2 ? (c.one ? 'Hai cột dừng của teacher chồng lên nhau, và student được so với cả chồng ấy.' : 'Con số trên cột cam là điểm student nhận khi nó dừng bằng A.')
      : k < 3 ? 'Mỗi bức tường là một hành động của student, cao bằng xác suất. Bức xám là viết tiếp.'
      : `Ở bước ${t}, student dừng với xác suất $${p}$, nên viết thừa trung bình $(1-${p})/${p}\\approx${NM(e.extra, e.extra < 1 ? 2 : 0)}$ token. Kéo chốt cam để tìm lúc câu bắt đầu dài ra.`;
  },
  grab: {
    t(p, {u}) { u.t = clamp(Math.round(p[1] / 3.2 * 40), 0, 40); },
    a(p, {set}) { set('a', clamp(Math.round((p[2] - .06) / 1.45 * 1000) / 1000, .001, .9)); }
  }
};

}

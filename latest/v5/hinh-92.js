{ const K = ANIM_V5.kit;
/* OV9. Sàn là mọi cặp xác suất: chiều ngang là student, chiều sâu là teacher. Độ cao là điểm token nhận.
   Mỗi cách ghép là một mặt: OPD có vách đứng ở mép teacher gần 0, OPDVR gập phẳng nửa sàn, RA thoai thoải quanh mức của bộ chấm. */
const {N, NM, mix, clamp} = K;
const ease = u => u * u * (3 - 2 * u);

SPACE.ov9verdict = {
  view: {at: [.02, 1.6, -.2], span: 5.35, yaw: -24, pitch: 29, floor: -1.75},
  own: () => ({two: [.8, .4]}),
  make(v, u) {
    const c = ANIM_V5.scenes.ov9verdict.calc(v, u.two), {p, q, sgn, ra, lr, gate, share, off, total} = c, W = 3.4, H = .32, CUT = 4.7, X = a => (a - .5) * W, Y = b => b * W, cut = z => clamp(z, -CUT, CUT), hz = z => cut(z) * H;
    const now = s => { const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)); return (a, b) => mix(ra ? mix(cut(lr(a, b)), sgn, e2) : cut(lr(a, b)), cut((ra ? share : gate)(a, b)), e3) * e1; };
    const S = x => Math.abs(x) < .005 ? '0' : (x > 0 ? '+' : '−') + N(Math.abs(x), 2), D = x => (x > 0 ? '+' : '') + NM(x);
    return {
      caps: ['Sàn gom mọi cặp xác suất: đi ngang là student cho token bao nhiêu, đi vào trong là teacher cho bao nhiêu.', ...c.caps.slice(1)],
      draw(w, s, {k}) {
        const f = now(s), e1 = s(1), ver = s(2), A = t => mix(.01, .99, t), B = t => mix(.0001, .99, t);
        w.sheet([X(0), Y(0), -.01], [W, 0, 0], [0, W, 0], 'l', {o: .3});
        w.line([[X(0), Y(0), 0], [X(1), Y(0), 0], [X(1), Y(1), 0], [X(0), Y(1), 0], [X(0), Y(0), 0]], 'd', {r: .012});
        w.dash([X(0), Y(0), .015], [X(1), Y(1), .015], 't', {r: .014, gap: .2});
        // Nửa sàn trái dấu với phán quyết.
        if (!ra && ver) w.skin((a, b) => { const x = sgn > 0 ? b : a * b, y = sgn > 0 ? a * b : b; return [X(x), Y(y), -.02]; }, {n: [2, 2], wire: 0, c: 'o', o: .4 * ver, tip: sgn > 0 ? 'Vùng teacher chê, trong khi câu đúng' : 'Vùng teacher khen, trong khi câu sai'});
        if (e1) w.skin((a, b) => [X(A(a)), Y(B(b)), hz(f(A(a), B(b)))], {n: [44, 44], c: 'r', c2: 'g', lo: -1.1, hi: 1.1, o: .5, wire: 4, tip: 'Độ cao là điểm mà một token ở chỗ ấy sẽ nhận'});
        p.forEach((a, i) => {
          const z = f(a, q[i]), P = [X(a), Y(q[i]), hz(z)], col = Math.abs(z) < .005 ? 't' : z > 0 ? 'g' : 'r';
          if (e1 && Math.abs(P[2]) > .03) w.rod([P[0], P[1], 0], P, .028, col);
          w.ball(P, .085, e1 ? col : 'b', {tip: `Token ${i + 1}: student $${NM(a, 2)}$, teacher $${NM(q[i], 4)}$, điểm $${D(z)}$`});
          w.text(P, e1 > .5 ? S(z) : 'token ' + (i + 1), {w: 700, z: 14, dy: i === 2 ? -4 : z < -.005 ? 20 : -13, dx: [-22, 4, -30, 26][i], c: !ra && off[i] && k === 2 ? 'o' : 't'});
        });
        w.grip('two', [X(p[1]), Y(q[1]), 0], {r: .1, c: 'o', label: 'Token 2 trên sàn xác suất', val: `student ${N(p[1])}, teacher ${N(q[1])}`});
        w.text([X(.5), Y(0), 0], 'student cho token', {c: 'd', z: 12, dy: 22, dx: 26}); w.text([X(1), Y(.2), 0], 'teacher', {c: 'd', z: 12, a: 'start', dx: 8, dy: 12});
        if (k === 0 && p[1] > .7) w.text([X(.42), Y(.42), 0], 'hai bên bằng nhau', {c: 'd', z: 12, a: 'start', dy: 18, dx: 0});
        if (ver && k < 4) w.hud(205, 24, `bộ chấm: ${c.word}`, {c: sgn > 0 ? 'g' : 'r', w: 700, o: ver}); if (k === 4) w.hud(205, 24, `tổng cả câu: ${S(total)}`, {c: total > 0 ? 'g' : 'r', w: 700, z: 15});
      }
    };
  },
  say({k, v, u}) {
    const c = ANIM_V5.scenes.ov9verdict.calc(v, u.two), D = z => '$' + (z > 0 ? '+' : '') + NM(z) + '$';
    return k === 0 ? 'Trên đường chéo, hai bên cho bằng nhau. Token 1 và 4 nằm ở nửa teacher thích hơn, token 2 ở nửa student thích hơn. Kéo núm cam để dời token 2.'
      : k < 3 ? `Token 2 đang ở student $${NM(c.p[1])}$, teacher $${NM(c.q[1])}$, log-tỉ số ${D(c.opd[1])}. Mép gần, nơi teacher cho gần $0$, là một cái vách.`
        : c.ra ? `Token 2 nhận ${D(c.label[1])}. Mặt này thoai thoải, không có vách. Dời token 2 thì ba token kia cũng đổi điểm, còn tổng giữ nguyên.` : `Token 2 nhận ${D(c.label[1])}. Một nửa sàn đã phẳng ở mức $0$. ${v.r === 'sai' ? 'Cái vách ở mép gần vẫn còn.' : 'Nửa kia giữ nguyên độ dốc của teacher.'}`;
  },
  grab: {two(p, {u}) { const r = x => Math.round(clamp(x, .05, .95) * 20) / 20; u.two = [r(p[0] / 3.4 + .5), r(p[1] / 3.4)]; }}
};

}

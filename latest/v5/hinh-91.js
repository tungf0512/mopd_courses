{ const K = ANIM_V5.kit;
/* OV1: sàn là mọi cách chia xác suất cho ba token, độ cao là loss của núm đang chọn. OV11: sáu lần học xếp theo chiều sâu. */
const {N, NM, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), calc = (n, ...a) => ANIM_V5.scenes[n].calc(...a);

SPACE.ov1knobs = {
  view: {at: [0, 1.4, .12], span: 5.5, yaw: -22, pitch: 40, floor: -.02},
  own: () => ({q: null, m: ''}),
  make(v, u) {
    const c = calc('ov1knobs', v, u.m === v.m ? u.q : null), {q, p0, loss, path, end, m} = c, CAP = 1.3, H = 1.3;
    const pos = p => [-2 * p[0] + 2 * p[1], 3.464 * p[2]], hz = p => Math.min(loss(p), CAP) * H, at = (p, z = 0) => [...pos(p), z];
    const walk = (a, b) => { const i = a + 395 * b * b, j = Math.min(399, Math.floor(i)), w = clamp(i - j, 0, 1); return path[j].map((x, k) => mix(x, path[j + 1][k], w)); };
    return {
      caps: c.caps,
      draw(w, s, {k}) {
        const up = ease(s(2)), now = walk(5 * s(3), ease(s(4))), on = (p, d = 0) => at(p, hz(p) * up + d);
        w.skin((a, b) => { const p = [(1 - b) * (1 - a), (1 - b) * a, b].map(x => x * .97 + .01); return at(p, hz(p) * up); }, {n: [34, 34], c: 'b', c2: 'p', lo: 0, hi: CAP * H, o: mix(.35, .62, up), wire: 5, tip: 'Độ cao là loss nếu student chia xác suất như chỗ này'});
        w.line([[-2, 0, 0], [2, 0, 0], [0, 3.464, 0], [-2, 0, 0]], 'd', {r: .016});
        w.text([-2, 0, 0], '“51”', {w: 700, z: 14, dy: 18, dx: -4}); w.text([2, 0, 0], '“41”', {w: 700, z: 14, dy: 18, dx: 4}); w.text([0, 3.464, 0], '“30”', {w: 700, z: 14, dy: -12});
        if (m === 'top2' && up > .5) { const z = q[0] / (q[0] + q[1]); w.line(seq(20, i => { const t = i / 19 * .96; return on([(1 - t) * z, (1 - t) * (1 - z), t], .03); }), 'g', {r: .022, o: part(up, .5, 1), tip: 'Đáy của phép so hai token: cả một đường, chỗ nào trên đó loss cũng bằng $0$'}); }
        if (k >= 1) { const Q = on(q, .06); w.rod(at(q, 0), w.lerp(at(q, 0), at(q, .5), s(1)), .018, 'g'); w.grip('q', Q, {r: .12, c: 'g', move: 'floor', label: 'Chỗ đứng của teacher, núm ④', val: q.map(x => N(x * 100, 0) + '%').join(', ')}); w.text(at(q, .5), 'teacher', {c: 'g', w: 700, dy: -8, o: s(1)}); }
        const n = 5 * s(3), trail = seq(Math.floor(n) + 1, i => path[i]).concat(s(4) ? seq(24, i => walk(5, ease(s(4)) * (i + 1) / 24)) : [walk(n, 0)]);
        if (n > .05) w.line(trail.map(p => on(p, .05)), 'o', {r: .026});
        if (s(3) && s(3) < 1 || k === 3) seq(6, i => i <= n ? w.ball(on(path[i], .05), .05, 'o', {tip: `Bước ${i}: “30” ở mức $${NM(path[i][2] * 100, 1)}\\%$`}) : 0);
        const S = on(now, .13); w.ball(S, .13, 'r', {tip: `Student: $${now.map(x => NM(x * 100, 1) + '\\%').join('$, $')}$`});
        if (k < 2) w.text(S, 'student', {c: 'r', w: 700, dy: 22, dx: 0});
        if (k === 2 && s(2) > .4) { const g = path[1], a = on(p0, .3), b = on(g, .3), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = .75 / L * part(s(2), .4, 1); w.arrow(a, [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2]], 'o', {r: .035, tip: 'Hướng của bước đầu tiên'}); }
        w.hud(200, 291, k < 2 ? 'mỗi điểm trong tam giác là một cách chia 100% cho ba token' : k < 3 ? 'độ cao: loss · bóng đỏ: student' : 'student cho “30”: ' + N(now[2] * 100, 1) + '%', k < 3 ? {c: 'd', z: 12} : {w: 700, z: 14});
      }
    };
  },
  say({k, v, u}) { const c = calc('ov1knobs', v, u.m === v.m ? u.q : null); return k < 1 ? 'Bóng đỏ nằm gần cạnh trước vì student cho “30” rất ít.' : k < 3 ? 'Kéo cọc xanh lá để đổi teacher. Lực và đích đến sẽ tính lại.' : v.m === 'top2' ? `Loss đã về đáy, nhưng “30” chỉ còn $${NM(c.end[2] * 100, 1)}\\%$. Teacher muốn $${NM(c.q[2] * 100, 0)}\\%$.` : `Đích của student là chỗ teacher đứng: “30” ở mức $${NM(c.q[2] * 100, 0)}\\%$.`; },
  grab: {
    q(p, {u, v}) {
      const lo = .04, c = clamp(p[1] / 3.464, lo, 1 - 2 * lo), b = clamp((1 - c + p[0] / 2) / 2, lo, 1 - c - lo), r = x => Math.round(x * 100) / 100;
      u.q = [r(1 - r(b) - r(c)), r(b), r(c)]; u.m = v.m;
    }
  }
};

SPACE.ov11prefix = {
  view: {at: [-.1, 1.35, .0], span: 5.1, yaw: -24, pitch: 40, floor: -.02},
  own: () => ({r: 2}),
  make(v, u) {
    const c = calc('ov11prefix', v), {own, e, keep} = c, tea = v.m === 'tea', cs = tea ? 'b' : 'p', src = tea ? 'teacher' : 'bài mẫu', X = j => (j - 2.5) * .68, Y = i => i * .56, HZ = 1.15, T0 = .07;
    return {
      draw(w, s, {k}) {
        const e1 = s(1), e2 = s(2), e3 = ease(s(3)), e4 = ease(s(4));
        seq(6, i => seq(6, j => {
          const z = c.cell(i, j), x = X(j), y = Y(i); w.box([x, y, -.01], [.58, .46, .02], 'l', {o: .7}); if (!z) return;
          const o = own ? clamp(e1 * 6 - j, 0, 1) : z.stu ? clamp(e2 * 6 - i, 0, 1) : clamp(e1 * 6 - j, 0, 1); if (!o) return;
          const full = own ? keep(j) : z.stu ? 1 : 0, h = Math.max(T0, mix(T0, full * HZ, z.stu ? (own ? ease(e2) : ease(o)) : 0)), bad = own && e2 > .5 && z.off, dim = e4 && j !== 5 ? 1 - .6 * e4 : 1, chosen = !own && i === u.r;
          w.box([x, y, h / 2 + (1 - ease(o)) * .7], [.54, .42, h], z.stu ? bad ? 'r' : 'g' : cs, {o: (z.stu ? 1 : .6) * Math.min(1, o * 2) * dim, tip: own ? `Lần ${i + 1}, lượt ${j + 1}: ${z.off ? 'đứng sau chỗ lạc ở lượt ' + (c.lost[i] + 1) : z.slip ? 'lạc ngay ở lượt này' : 'lịch sử còn nguyên'}. Độ cao là khả năng lịch sử còn nguyên, $${NM(keep(j))}$` : z.stu ? `Lần ${i + 1}: student tự viết lượt ${j + 1}, sau ${j} lượt mượn` : `Lượt ${j + 1} mượn từ ${src}, chỉ làm bối cảnh`});
          if (z.graded && e3) w.ball([x, y, h + .1 + .5 * (1 - e3)], .055, 'o', {o: e3 * dim, tip: 'Teacher chấm từng token của lượt này'});
          if (chosen && z.stu && e2 === 1) w.text([x + .3, y, h * .45], j ? `sau ${j} lượt mượn` : 'chưa mượn lượt nào', {w: 700, z: 13, a: 'start', dx: 8});
        }));
        seq(6, j => (j === 0 || j === 5) ? w.text([X(j), 0, 0], 'lượt ' + (j + 1), {c: 'd', z: 12, dy: 24}) : 0);
        w.text([X(0) - .75, Y(0), 0], 'lần 1', {c: 'd', z: 12, a: 'end'}); w.text([X(0) - .75, Y(5), 0], 'lần 6', {c: 'd', z: 12, a: 'end'});
        if (own && e2 === 1) w.grip('e', [X(5), Y(0) - .27, Math.max(T0, keep(5) * HZ)], {r: .11, c: 'o', move: 'z', label: 'Khả năng lịch sử còn nguyên trước lượt 6', val: N(keep(5))});
        if (own && e2 > .6) w.text([X(5), Y(0) - .27, keep(5) * HZ], N(keep(5)), {w: 700, z: 14, a: 'start', dx: 12, dy: -4, o: part(e2, .6, 1)});
        if (!own && e2 === 1) w.grip('r', [X(0) - .62, Y(u.r), .1], {r: .11, c: 'o', move: 'y', label: 'Chọn lần học', val: 'lần ' + (u.r + 1)});
        w.hud(200, 291, k < 1 ? 'chiều ngang: sáu lượt · chiều sâu: sáu lần học' : k < 2 ? (own ? 'xanh lá: student tự viết' : `${tea ? 'xanh dương' : 'tím'}: mượn từ ${src}`) : own ? 'độ cao: khả năng lịch sử còn nguyên · hồng: sau chỗ lạc' : 'khối cao xanh lá: lượt student tự viết', {c: 'd', z: 12});
      }
    };
  },
  say({k, v, u}) { const c = calc('ov11prefix', v); return k < 2 ? 'Mỗi hàng là một lần học. Chạy tiếp để xem ai viết lượt nào.' : c.own ? `Kéo núm cam lên xuống. Lạc $${NM(c.e)}$ mỗi lượt thì trước lượt 6 còn $${NM(c.keep(5))}$.` : `Kéo núm cam để chọn hàng. Ở lần ${u.r + 1}, student đọc ${u.r} lượt mượn rồi tự viết lượt ${u.r + 1}.`; },
  grab: {
    e(p, {set}) { set('e', 1 - clamp(p[2] / 1.15, .078, .59) ** .2); },
    r(p, {u}) { u.r = clamp(Math.round(p[1] / .56), 0, 5); }
  }
};

}

{ const K = ANIM_V5.kit;
/* Hai cảnh: ba tiền tố nối nhau theo chiều sâu, và bốn checkpoint xếp theo thời gian. */
const {N, NM, mix, seq, clamp} = K, FILM = ANIM_V5.scenes;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* OV5. Ngang: sáu token. Sâu: vị trí trong bài của student. Cao: xác suất. Phần chung được xếp thành tháp ở bên phải. */
SPACE.ov5fit = {
  view: {at: [.12, 1.4, .42], span: 5.9, yaw: -15, pitch: 36, floor: -.02},
  make(v) {
    const c = FILM.ov5fit.calc(v), {S, Q, rows, low} = c, HZ = 1.45, X = i => -2.05 + i * .62, Y = t => t * 1.5, TX = 2.05;
    return {caps: c.caps, draw(w, s, {k}) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = ease(s(4));
      rows.forEach((r, t) => {
        w.box([X(2.5), Y(t), -.015], [3.8, .62, .03], 's3', {soft: 1, tip: `Vị trí ${t + 1} trong bài student viết`});
        w.text([X(0) - .34, Y(t), 0], 'vị trí ' + (t + 1), {a: 'end', dx: -4, dy: 4, z: 13, w: 700});
        let a = 0, b = 0;
        seq(6, i => {
          const both = r.both.includes(i), p = S[t][i], q = Q[t][i], inP = r.a.includes(i), inQ = r.b.includes(i), dim = on => both ? 1 : mix(1, mix(on ? 1 : .3, .3, s(2)), s(1));
          if (both && e2) w.box([X(i), Y(t), .012], [.56, .58, .03], 'g', {o: .75 * e2, tip: `Token ${'ABCDEF'[i]} nằm trong ba token hàng đầu của cả hai bên`});
          const post = (x, h, col, on, tip) => w.box([x, Y(t), .03 + h * HZ / 2], [.2, .26, Math.max(.012, h * HZ)], col, {o: dim(on), tip});
          post(X(i) - .12, p, 'b', inP, `Student cho ${'ABCDEF'[i]} xác suất $${NM(p, 3)}$`); post(X(i) + .12, q, 'o', inQ, `Teacher cho ${'ABCDEF'[i]} xác suất $${NM(q, 3)}$`);
          if (both && e3) { // Phần chung bay sang phải rồi chồng lên nhau.
            const z0 = .03 + p * HZ / 2, z1 = .03 + q * HZ / 2, za = .03 + (a + p / 2) * HZ, zb = .03 + (b + q / 2) * HZ, arc = Math.sin(e3 * Math.PI) * .5;
            w.box([mix(X(i) - .12, TX - .17, e3), Y(t), mix(z0, za, e3) + arc], [.28, .28, Math.max(.012, p * HZ - .015)], 'b', {tip: `Phần chung của student ở vị trí ${t + 1}: $${NM(r.ps)}$`}); w.box([mix(X(i) + .12, TX + .17, e3), Y(t), mix(z1, zb, e3) + arc], [.28, .28, Math.max(.012, q * HZ - .015)], 'o', {tip: `Phần chung của teacher ở vị trí ${t + 1}: $${NM(r.pq)}$`});
            a += p; b += q;
          }
        });
        if (e2 && !s(3)) w.text([X(5) + .4, Y(t), 0], 'chung ' + r.both.length + '/3', {a: 'start', dx: 4, dy: 2, z: 14, w: 700, c: 'g', o: e2});
        if (e3 > .9 && !e4) w.text([TX, Y(t), .05 + Math.max(r.ps, r.pq) * HZ], N(r.ps) + ' · ' + N(r.pq), {dy: -11, dx: [6, -36, 0][t], z: 14, w: 700, c: low[t] ? 'r' : 't', o: part(e3, .9, 1)});
        if (e4) w.text([TX, Y(t), .05 + Math.max(r.ps, r.pq) * HZ], 'cách ' + N(r.gap), {dy: -11, dx: [6, -36, 0][t], z: 14, w: 700, c: t ? 'd' : 'p', o: e4});
      });
      'ABCDEF'.split('').forEach((a, i) => w.text([X(i), Y(0) - .33, 0], a, {z: 14, w: 700, dy: 12}));
      if (k < 2) w.hud(200, 290, k ? 'cột mờ: ngoài ba token hàng đầu' : 'xanh dương: student · cam: teacher', {c: 'd', z: 12}); else w.hud(200, 290, k === 2 ? 'nền xanh lá: ứng viên chung' : k === 3 ? 'tháp bên phải: xác suất trên phần chung' : 'cách: khoảng cách entropy của hai bên', {c: 'd', z: 12});
      w.grip('mass', [X(0) - .12, Y(2), .03 + S[2][0] * HZ + .1], {r: .1, c: 'b', move: 'z', label: 'Xác suất của A ở vị trí 3', val: N(c.x)});
    }};
  },
  say({k, v}) { const c = FILM.ov5fit.calc(v); return k < 3 ? `Ở vị trí 3 mỗi bên đang đặt $${NM(c.x)}$ vào token A. Kéo cột ấy để đổi.` : `Phần chung phía student: $${c.rows.map(r => NM(r.ps)).join('$, $')}$. Số ứng viên chung vẫn là 3, 2 và 1.`; },
  grab: {mass(p, {set}) { set('x', (p[2] - .13) / 1.45); }}
};

/* OV6. Ngang: mười hai bài. Sâu: thời gian huấn luyện. Gộp mọi thời điểm lên bức tường phía sau thì ra hợp. */
SPACE.ov6pool = {
  view: {at: [.1, 1.45, .3], span: 5.9, yaw: -15, pitch: 36, floor: -.02},
  own: () => ({n: 4}),
  make(v, u) {
    const c = FILM.ov6pool.calc(v), {Q, cov, P0, P1, g1, g2, first, second, got, w: wt} = c, X = x => (x - 6.5) * .37, Y = i => .75 + i * .72, WY = 3.6, WZ = .95, SY = -.15;
    const upTo = seq(12, i => i + 1).filter(x => Q.some((q, i) => i < u.n && q.includes(x)));
    return {
      caps: c.caps.map((t, i) => i === 1 && u.n < 4 ? `Gộp tới C${u.n}: ${upTo.length} trên 12 bài từng có checkpoint giải được. Kéo vạch về cuối để gộp cả bốn.` : t),
      draw(w, s, {k}) {
        const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), e4 = s(4), late = e4 > .5, now = late ? P1 : P0, called = late ? second : first, g = late ? g2 : g1, S = .31;
        if (e2) [9, 10, 11, 12].forEach(x => w.box([X(x), 1.45, .004], [.35, 3.5, .012], 'r', {o: e2 * (now.includes(x) ? .1 : .38), soft: 1, tip: `Bài ${x}: ${now.includes(x) ? 'student vừa học được' : 'student chưa giải được'}`}));
        Q.forEach((q, i) => {
          const me = i === 2, on = e3 && called === i;
          if (on) w.box([.02, Y(i), .012], [4.75, .5, .03], 'g', {o: .4 * e3});
          w.text([X(1) - .3, Y(i), 0], 'C' + (i + 1), {a: 'end', dx: -4, dy: 3, z: 14, w: 700, c: me ? 'b' : on ? 'g' : 't'});
          seq(12, j => {
            const x = j + 1, y = q.includes(x), help = y && !me && e3 > .3 && !now.includes(x), h = y ? help ? .3 * (late && cov ? wt[x] : 1) * mix(.8, 1.5, e3) : .24 : .03;
            w.box([X(x), Y(i), h / 2 + .02], [S, .3, h], y ? help ? 'g' : me ? 'b' : 'd' : 's3', {o: y ? help ? 1 : .8 : .9, tip: `C${i + 1} ${y ? 'giải được' : 'chưa giải được'} bài ${x}`});
            if (y && e1 > 0 && e1 < 1 && i < u.n) w.box([X(x), mix(Y(i), WY, e1), mix(.14, WZ, e1)], [S, mix(.3, .06, e1), S], 'p', {o: .75});
          });
          if (e3 && !me) w.text([X(12) + .28, Y(i), .1], '+' + N(g[i], 1), {a: 'start', dx: 4, z: 15, w: 700, c: g[i] ? 'g' : 'd', o: e3}); else if (!e3 && !e1) w.text([X(12) + .28, Y(i), .1], q.length + ' bài', {a: 'start', dx: 4, z: 13, c: me ? 'b' : 'd'});
        });
        if (e1) {
          w.box([0, WY + .06, WZ], [4.6, .03, .46], 's3', {o: .8 * e1});
          if (e1 === 1) upTo.forEach(x => w.box([X(x), WY, WZ], [S, .06, S], 'p', {tip: `Bài ${x}: ít nhất một checkpoint giải được`}));
          w.text([0, WY, WZ + .22], 'từng giải được: ' + upTo.length + ' bài', {c: 'p', w: 700, z: 14, dy: -22, o: e1});
        }
        if (e2) {
          seq(12, j => { const x = j + 1, add = got.includes(x), y = P0.includes(x); if (!(add && late)) w.box([X(x), SY, .06], [S, .3, .1], y ? 'b' : 's3', {o: e2, tip: `Student ${now.includes(x) ? 'giải được' : 'chưa giải được'} bài ${x}`}); if (add && e4) w.box([X(x), mix(Y(first), SY, ease(part(e4, 0, .5))), .07 + .5 * Math.sin(Math.PI * part(e4, 0, .5))], [S, .3, .13], 'g', {tip: `Bài ${x} vừa học được từ C${first + 1}`}); });
          w.text([X(1) - .3, SY, 0], 'student', {a: 'end', dx: -4, dy: 6, z: 13, c: 'b', w: 700, o: e2});
        }
        [1, 4, 8, 9, 10, 11, 12].forEach(x => { if (!(e2 && x < 8)) w.text([X(x), mix(Y(0), SY, e2) - .22, 0], x, {z: 12, c: x > 8 && e2 ? 'r' : 'd', w: x > 8 && e2 ? 700 : 400, dy: 10}); });
        if (k === 1 || k === 2) { const y = Y(u.n - 1) + .26; w.rod([X(1) - .25, y, .03], [X(12) + .3, y, .03], .018, 'p'); w.grip('time', [X(12) + .42, y, .05], {r: .11, c: 'p', move: 'y', label: 'Gộp tới checkpoint thứ', val: 'C' + u.n}); }
        w.hud(200, 290, k < 1 ? 'chiều sâu: thời gian huấn luyện · mỗi cột là một bài' : k < 3 ? 'kéo chấm tím: gộp tới checkpoint nào' : late && cov ? 'khối cao hơn: bài có trọng số lớn hơn' : 'khối xanh lá: bài bù được cho student', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const c = FILM.ov6pool.calc(v), n = seq(12, i => i + 1).filter(x => c.Q.some((q, i) => i < u.n && q.includes(x))).length; return k < 3 ? `Gộp tới C${u.n} được ${n} bài. Càng nhiều checkpoint thì hợp chỉ có thể lớn thêm.` : k < 4 || c.cov ? `Thầy đang được gọi: C${(k < 4 ? c.first : c.second) + 1}.` : 'C2 vẫn được gọi dù không còn bài nào để bù.'; },
  grab: {time(p, {u}) { u.n = clamp(Math.round((p[1] - .26 - .75) / .72) + 1, 1, 4); }}
};

}

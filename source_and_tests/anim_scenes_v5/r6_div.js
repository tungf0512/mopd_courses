/* OV4: hai chiều KL kéo một token bị bỏ sót mạnh yếu khác nhau ra sao. */
const {T, R, C, L, NM, mix, sum} = K, N = (x, d) => K.N(x, d).replace('-', '−');

SCENE.ov4pull = {
  t: 'Token bị bỏ sót được kéo mạnh tới đâu?',
  q: 'Teacher cho B $0{,}4$, student chỉ cho $0{,}01$. Còn token C thì hai bên đã bằng nhau. Dùng reverse KL, token nào được đẩy lên mạnh hơn?',
  a: v => { const c = SCENE.ov4pull.calc(v); return c.rev[1] > c.rev[2] ? `Token B, vì student vẫn còn chọn nó $${NM(c.b * 100)}\\%$ số lần: lực là $${NM(c.rev[1], 3)}$, so với $${NM(c.rev[2], 3)}$ ở C. Hạ B xuống $1\\%$ thì thứ tự này đảo lại.` : `Token C, dù nó chẳng thiếu gì: $${NM(c.rev[2], 3)}$ so với $${NM(c.rev[1], c.b < .0005 ? 4 : 3)}$ ở B. Lực của reverse KL bị nhân với xác suất student dành cho token, mà B thì gần như không có.`; },
  ctl: [['b', 'Student cho B', [['0.01', '1%'], ['0.001', '0,1%'], ['0.0001', '0,01%'], ['0.1', '10%']]]],
  Q: [.5, .4, .1],
  /* Lực đẩy logit lên (gradient đổi dấu). near: phần trong ngoặc, trước khi nhân xác suất student. */
  pull(p) { const Q = SCENE.ov4pull.Q, r = p.map((x, i) => Math.log(x / Q[i])), D = sum(p.map((x, i) => x * r[i])); return {near: r.map(x => D - x), rev: p.map((x, i) => x * (D - r[i])), fwd: p.map((x, i) => Q[i] - x)}; },
  /* Đường đi của xác suất B khi chỉ có một loss kéo, mỗi bước 0,5 lần gradient trên logit. */
  walk(p0, key, most = 4000) { let z = p0.map(Math.log), p = p0; const out = [p[1]]; while (p[1] < .2 && out.length <= most) { const g = SCENE.ov4pull.pull(p)[key]; z = z.map((x, i) => x + .5 * g[i]); p = K.soft(z); out.push(p[1]); } return out; },
  calc(v) { const b = +v.b, p = [.9 - b, b, .1], f = SCENE.ov4pull.pull(p); return {b, p, ...f, ratio: f.fwd[1] / f.rev[1], wf: SCENE.ov4pull.walk(p, 'fwd'), wr: SCENE.ov4pull.walk(p, 'rev')}; },
  make(v) {
    const S = SCENE.ov4pull, c = S.calc(v), {b, p, near, rev, fwd, ratio, wf, wr} = c, Q = S.Q, nf = wf.length - 1, nr = wr.length - 1, small = b < .0005 ? 4 : 3, sg = (x, d) => (x > 5e-7 ? '+' : '') + NM(x, d);
    const X = [130, 230, 330], names = ['A', 'B', 'C'], late = wr[Math.min(nf, nr)], big = Math.max(...near.map(Math.abs)), U = 62;
    return {
      caps: [`Tại một tiền tố, student cho A, B, C lần lượt $${p.map(x => NM(x, 4)).join(';\\ ')}$. Teacher (vạch ngang) cho $0{,}5;\\ 0{,}4;\\ 0{,}1$. B bị bỏ sót, C đã khớp.`,
        `Forward KL đẩy logit của mỗi token bằng teacher trừ student: B được $${sg(fwd[1], 4)}$, còn C được $0$ vì chẳng thiếu gì.`,
        `Reverse KL xét độ lệch trước, tức phần trong ngoặc của công thức. Riêng phần này B được $${sg(near[1])}$, C được $${sg(near[2])}$.`,
        `Rồi nó nhân với xác suất student dành cho token. B nhân $${NM(b, 4)}$, còn $${sg(rev[1], small)}$. C nhân $0{,}1$, được $${sg(rev[2], 3)}$.`,
        `So riêng ở B: forward KL kéo mạnh gấp $${NM(ratio, ratio < 20 ? 1 : 0)}$ lần reverse KL, trên cùng một cặp phân phối.`,
        `Để từng loss tự kéo, mỗi bước $0{,}5$ lần gradient (đồ chơi). Forward đưa B lên $20\\%$ sau ${nf} bước. Lúc ấy với reverse, B mới ở $${NM(late * 100, late < .001 ? 3 : late < .01 ? 2 : 1)}\\%$, và nó cần ${N(nr, 0)} bước.`],
      draw(s) {
        const o1 = s(1), o2 = s(2), o3 = s(3), o4 = s(4), o5 = s(5), dim = 1 - .65 * o5;
        const arrow = (x, y, len, col, o) => Math.abs(len) < .6 ? L(x - 9, y, x + 9, y, col, {w: 3, o}) : R(x - 9, Math.min(y, y - len), 18, Math.abs(len), col, {r: 2, o});
        let g = T(12, 52, 'xác suất', {a: 'start', z: 13, c: 'd', o: dim}) + L(88, 84, 380, 84, 'd', {w: 1.5, o: dim});
        g += p.map((x, i) => R(X[i] - 16, 84 - x * U, 32, Math.max(1, x * U), 'b', {r: 2, o: dim}) + L(X[i] - 23, 84 - Q[i] * U, X[i] + 23, 84 - Q[i] * U, 't', {w: 3, o: dim}) + T(X[i] - 28, 50, names[i], {w: 700, z: 15, o: dim, a: 'end'})).join('');
        if (o1) g += T(12, 128, 'forward', {a: 'start', z: 13, c: 'g', w: 700, o: o1 * dim}) + L(88, 124, 380, 124, 'l', {w: 1.5, o: o1 * dim}) + fwd.map((x, i) => arrow(X[i], 124, x * 58 * o1, 'g', o1 * dim) + T(X[i] + 15, 124 + (x < -.001 ? 18 : -6), (x > .0005 ? '+' : '') + N(x, 2), {a: 'start', z: 13, w: 700, o: o1 * dim})).join('');
        if (o2) g += T(12, 190, 'reverse', {a: 'start', z: 13, c: 'o', w: 700, o: o2 * dim}) + L(88, 186, 380, 186, 'l', {w: 1.5, o: o2 * dim}) + near.map((x, i) => { const len = mix(x / big * 25, rev[i] * 58, o3) * o2, y = o3 > .5 ? rev[i] : x; return arrow(X[i], 186, len, 'o', o2 * dim * mix(.45, 1, o3)) + T(X[i] + 15, 186 + (y < 0 ? 18 : -6), (y > 0 ? '+' : '') + N(y, o3 > .5 ? (i === 1 ? small : 3) : 2), {a: 'start', z: 13, w: 700, o: o2 * dim}); }).join('');
        if (o2 && !o5) g += T(236, 226, o3 > .5 ? 'đã nhân xác suất student' : 'mới là phần trong ngoặc, chưa nhân', {z: 12, c: 'd', o: o2});
        if (o4 && !o5) g += T(236, 248, `ở B: forward gấp ${N(ratio, ratio < 20 ? 1 : 0)} lần reverse`, {z: 14, w: 700, c: 'g', o: o4});
        if (o5) {
          const TX = x => 100 + (Math.log10(x) + 4) / 3.4 * 264, i = Math.round(o5 * nf);
          g += T(12, 234, 'B đang ở', {a: 'start', z: 13, c: 'd', o: o5}) + L(100, 230, 372, 230, 'd', {w: 1.5, o: o5}) + [[.0001, '0,01%'], [.001, '0,1%'], [.01, '1%'], [.1, '10%']].map(([x, t]) => L(TX(x), 226, TX(x), 234, 'd', {o: o5}) + T(TX(x), 252, t, {z: 12, c: 'd', o: o5})).join('')
            + L(TX(.2), 214, TX(.2), 242, 'g', {w: 2, da: '4 3', o: o5}) + C(TX(Math.min(.3, wf[i])), 230, 8, 'g', {o: o5}) + C(TX(wr[Math.min(i, nr)]), 230, 6, 'o', {o: o5});
        }
        return g;
      }
    };
  }
};

{ const K = ANIM_V5.kit;
/* Gộp mô hình, ảnh trong Transformer, an toàn: loss thành địa hình, attention thành mặt sàn, 200 lần hỏi thành 200 viên bi. */
const {N, NM, pc, mix, sum, seq, clamp, soft} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* Mặt sàn là một lát cắt của không gian trọng số: ngang là đường nối hai mạng, sâu là lệch khỏi đường ấy. Cao là loss. */
const NET = (p, x) => p[2] * Math.max(0, p[0] * x) + p[3] * Math.max(0, p[1] * x);
SPACE.mg1valley = {
  view: {at: [0, .05, .62], span: 4.75, yaw: -27, pitch: 33, floor: -.03},
  own: () => ({y: 0}),
  make(v, u) {
    const perm = v.m === 'perm', A = [1, -1, 1, 2], B = perm ? [-1, 1, 2, 1] : [1.2, -.9, .9, 2.1], D = [0, 0, 1, 1], end = perm ? 'Q' : 'P2', Z = .8;
    const W = (t, y) => A.map((a, i) => mix(a, B[i], t) + y * D[i]), L = (t, y) => ((NET(W(t, y), 1) - 1) ** 2 + (NET(W(t, y), -1) - 2) ** 2) / 2;
    const us = [0, .25, .5, .75, 1], off = t => u.y * Math.sin(Math.PI * t), X = t => (t - .5) * 4.3, Y = y => y * 1.75, P = (t, up = 0) => [X(t), Y(off(t)), L(t, off(t)) * Z + up], out = t => [1, -1].map(x => NET(W(t, off(t)), x));
    return {
      caps: us.map(t => `${t === 0 ? 'Đứng ở mạng P' : t === 1 ? 'Tới mạng ' + end : 'Đi được ' + pc(t) + ' đường'}: $f(1)=${NM(out(t)[0])}$, $f(-1)=${NM(out(t)[1])}$, loss bằng $${NM(L(t, off(t)), 3)}$.`),
      draw(w, s) {
        const t = us.reduce((a, b, i) => i ? mix(a, b, ease(s(i))) : b, 0), hi = t > .999 ? 1.1 : t, f = out(t);
        w.surf((x, y) => L(x / 4.3 + .5, y / 1.75) * Z, {x: [X(-.1), X(hi)], y: [Y(-.75), Y(.75)], n: [Math.max(4, Math.round(40 * (hi + .1))), 28], c: 'b', c2: 'r', lo: 0, hi: 2, o: .93, wire: 4});
        if (hi < 1.1) { w.sheet([X(hi), Y(-.75), -.01], [X(1.1) - X(hi), 0, 0], [0, Y(1.5), 0], 's3', {o: .9, tip: 'Vùng chưa đo loss'}); w.line(seq(25, i => { const a = mix(t, 1, i / 24); return [X(a), Y(off(a)), .02]; }), 'd', {r: .016, da: 1}); }
        if (t > .01) w.line(seq(41, i => P(t * i / 40, .03)), 'o', {r: .035, tip: 'Đường đã đi, cao là loss'});
        w.ball([X(0), 0, .06], .1, 'g', {tip: 'Mạng P, loss bằng 0'}); w.ball([X(1), 0, L(1, 0) * Z + .06], .1, 'g', {tip: `Mạng ${end}, loss bằng $${NM(L(1, 0), 3)}$`});
        w.text([X(0), 0, .1], 'P', {w: 700, dy: -14, dx: -12, c: 'g'}); w.text([X(1), 0, L(1, 0) * Z + .1], end, {w: 700, dy: -19, dx: 14, c: 'g'});
        w.ball(P(t, .13), .13, 'o', {tip: `Mạng đang xét: loss $${NM(L(t, off(t)), 3)}$`});
        const m = t >= .5 ? P(.5, 0) : [X(.5), Y(u.y), 0]; w.grip('bend', w.add(m, [0, 0, Math.abs(t - .5) > .06 ? .1 : .4]), {r: .11, c: 'p', move: 'y', label: 'Bẻ cong đường đi', val: `lệch ${N(u.y)}`});
        w.hud(200, 290, `f(1) = ${N(f[0])}, cần 1   ·   f(−1) = ${N(f[1])}, cần 2`, {w: 700});
      }};
  },
  say({k, u, v}) { return !k ? 'Mặt phẳng này là một lát cắt của không gian trọng số. Phần xám chưa ai đo, ta vừa đi vừa đo.' : k < 2 ? 'Nắm chấm tím để bẻ cong đường đi, xem có tránh được chỗ cao không.' : v.m === 'perm' ? (Math.abs(u.y) > .1 ? 'Trong lát cắt này, đi vòng bên nào cũng gặp sống núi. Ở giữa đường, hai trọng số đầu bằng 0 nên mạng luôn trả về 0.' : 'Ở giữa đường, hai trọng số đầu bằng 0 nên mạng luôn trả về 0. Thử kéo chấm tím để đi vòng.') : Math.abs(u.y) > .1 ? 'Rời đường thẳng là leo lên vách. Lòng thung lũng chạy từ P tới P2.' : 'Lòng thung lũng chạy từ P tới P2, nên đi thẳng thì loss gần như không đổi.'; },
  grab: {bend(p, {u}) { u.y = clamp(Math.round(p[1] / 1.75 * 20) / 20, -.7, .7); }}
};

/* Ba hàng là ba việc, xếp ra xa. Mỗi ô là một cuộc bầu chạy theo chiều sâu, kết quả rơi về hàng gần. */
SPACE.mg2vote = {
  view: {at: [-.16, .3, -.06], span: 4.9, yaw: -14, pitch: 43, floor: -.72},
  own: () => ({z: [-.6, .8, .9]}),
  make(v, u) {
    const V = [[.9, -.6, .5, .1, .1, -.2], [.7, .8, -.1, -.6, .1, .1], [-.1, .9, .1, .2, -.7, .4]].map((t, k) => t.map((x, i) => i === 1 ? u.z[k] : x)), ties = v.m === 'ties';
    const cut = V.map(t => { const top = t.map((x, i) => [Math.abs(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 3).map(x => x[1]); return t.map((x, i) => top.includes(i) ? x : 0); });
    const tot = seq(6, i => sum(cut.map(t => t[i]))), sg = tot.map(x => x > 1e-9 ? 1 : -1), win = (k, i) => cut[k][i] * sg[i] > 0;
    const out = seq(6, i => { if (!ties) return sum(V.map(t => t[i])) / 3; const z = cut.map(t => t[i]).filter(x => x * sg[i] > 0); return z.length ? sum(z) / z.length : 0; });
    const keep = cut.map(t => { const e = sum(t.map((x, i) => x ? (out[i] - x) ** 2 : 0)); return Math.round(100 * Math.max(0, 1 - e / sum(t.map(x => x * x)))) / 100; });
    const add = cut.map((t, i) => (i && t[1] >= 0 ? '+' : '') + NM(t[1])).join(''), last = `Phần giữ được: ${pc(keep[0])} ở việc 1, ${pc(keep[1])} ở việc 2, ${pc(keep[2])} ở việc 3.`, first = 'Mỗi hàng là một task vector sáu ô. Cột hướng lên là số dương, hướng xuống là số âm.';
    const mixed = u.z.some(x => x > 0) && u.z.some(x => x < 0), U = .62, X = i => (i - 2.5) * .66, Y = [2.25, 1.1, -.05], F = -1.25, col = ['b', 'o', 'p'];
    return {
      tot, out,
      caps: ties ? [first, 'Cắt: mỗi hàng giữ 3 ô có độ lớn cao nhất, 3 ô còn lại về 0.', `Bầu dấu: ô 2 có $${add}=${NM(tot[1])}$, nên dấu ${sg[1] > 0 ? 'dương' : 'âm'} thắng.`, `Lấy trung bình các số cùng dấu thắng. Ô 2 thành $${NM(out[1])}$.`, last]
        : [first, `Cộng thẳng rồi chia 3. Ô 1 chỉ còn $${NM(out[0])}$ dù hai việc muốn $0{,}9$ và $0{,}7$.`, mixed ? `Ô 2 còn $${NM(out[1])}$ vì các số trái dấu triệt tiêu nhau một phần.` : `Ô 2 thành $${NM(out[1])}$, đúng bằng trung bình ba số.`, last],
      draw(w, s, {k: st}) {
        const c1 = ties ? s(1) : 0, el = ties ? ease(s(2)) : 0, me = ties ? s(3) : s(1), fin = ties ? s(4) : s(3);
        const bar = (x, y, z, c, o = {}) => w.box([x, y, z * U / 2], [.4, .26, Math.max(.02, Math.abs(z) * U)], c, o);
        w.sheet([X(1) - .29, F - .3, -.71], [.58, 0, 0], [0, 4.05, 0], 's3'); w.text([X(1), F - .3, -.71], 'ô 2', {w: 700, dy: 9});
        V.forEach((t, k) => {
          w.rod([X(0) - .32, Y[k], 0], [X(5) + .32, Y[k], 0], .013, 'd');
          w.text([X(0) - .34, Y[k], 0], fin > .5 ? `việc ${k + 1}: ${pc(keep[k])}` : `việc ${k + 1}`, {a: 'end', c: col[k], w: 700, z: fin > .5 ? 12 : 13, dx: -2});
          t.forEach((x, i) => {
            const kept = cut[k][i] !== 0, h = kept ? x : x * (1 - ease(c1)), lose = ties && kept && !win(k, i) ? 1 - .75 * el : 1;
            bar(X(i), Y[k], h, kept || c1 < .5 ? col[k] : 'd', {o: lose, tip: `Việc ${k + 1}, ô ${i + 1}: $${NM(x)}$${ties && c1 === 1 && !kept ? ', đã cắt về 0' : ties && el === 1 && !win(k, i) ? ', thua phiếu' : ''}`});
            if (me > 0 && me < 1 && (!ties || win(k, i)) && Math.abs(x) > .04) { const e = ease(part(me, k * .12, .7 + k * .12)); bar(X(i), mix(Y[k], F, e), mix(h, out[i], e), e > .9 ? 'g' : col[k], {o: .75}); }
          });
          w.grip('z' + k, [X(1), Y[k], u.z[k] * U + (u.z[k] < 0 ? -.07 : .07)], {r: .085, c: col[k], move: 'z', label: `Việc ${k + 1} ở ô 2`, val: N(u.z[k])});
        });
        if (el && me < .6) sg.forEach((g, i) => w.arrow([X(i), -.65, g > 0 ? -.2 * el : .2 * el], [X(i), -.65, g > 0 ? .28 * el : -.28 * el], g > 0 ? 'g' : 'r', {r: .035, o: 1 - part(me, .2, .6), tip: `Ô ${i + 1}: tổng $${NM(tot[i])}$, dấu ${g > 0 ? 'dương' : 'âm'} thắng`}));
        if (me) { w.rod([X(0) - .32, F, 0], [X(5) + .32, F, 0], .016, 'g', {o: me}); w.text([X(0) - .34, F, 0], 'bản gộp', {a: 'end', c: 'g', w: 700, o: me, dx: -2}); }
        if (me > .85) out.forEach((z, i) => { bar(X(i), F, z, 'g', {tip: `Bản gộp, ô ${i + 1}: $${NM(z)}$`}); if (i < 2) w.text([X(i), F - .15, z > 0 ? z * U : 0], N(z), {w: 700, dy: -10}); });
        if (ties && st === 2) w.hud(386, 290, 'mũi tên: dấu thắng phiếu', {a: 'end', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const f = SPACE.mg2vote.make(v, u); return !k ? 'Nắm các chấm ở ô 2 để đổi lá phiếu của từng việc, rồi chạy lại cuộc bầu.' : v.m === 'ties' ? (Math.abs(f.tot[1]) < .35 ? `Tổng phiếu ở ô 2 chỉ là $${NM(f.tot[1])}$. Nhích thêm chút nữa là dấu lật, và bản gộp nhảy hẳn sang phía bên kia.` : 'Kéo dần phiếu của việc 2 hay việc 3 xuống dưới 0. Có lúc dấu thắng lật, và bản gộp ở ô 2 nhảy sang phía bên kia.') : 'Với trung bình thẳng, kéo một lá phiếu thì ô gộp nhích theo đúng một phần ba.'; },
  grab: Object.fromEntries([0, 1, 2].map(k => ['z' + k, (p, {u}) => { const x = p[2] / .62, z = clamp(Math.round((x - Math.sign(x) * Math.min(Math.abs(x), .11)) * 20) / 20, -1, 1); u.z = u.z.map((a, i) => i === k ? z || .05 : a); }]))
};

/* Sàn là hai trọng số, cao là sai số việc A cộng sai số việc B. Mỗi việc bẻ mặt ấy thành một nếp gấp. */
SPACE.mg3lines = {
  view: {at: [.08, -.35, .42], span: 4.75, yaw: -58, pitch: 38, floor: -.02},
  own: () => ({at: {}}),
  make(v, u) {
    const base = [1, 1], w0 = u.at[v.m] || {cong: [1.5, -.5], ties: [3, -.5], goc: [1, 1]}[v.m], name = u.at[v.m] ? 'chỗ bạn vừa đặt' : {cong: 'bản cộng', ties: 'bản TIES', goc: 'chính mô hình gốc'}[v.m];
    const eA = p => p[0] - 3, eB = p => p[0] + p[1] + 1, walk = [w0]; for (let i = 0; i < 60; i++) { const p = walk.at(-1), a = .15 * eA(p), b = .15 * eB(p); walk.push([p[0] - a - b, p[1] - b]); }
    const marks = [0, 10, 25, 60], er = p => `việc A sai $${NM(Math.abs(eA(p)))}$, việc B sai $${NM(Math.abs(eB(p)))}$`, S = .5, H = .32, X = a => (a - 2.2) * S, Y = b => (b + 1.8) * S, hi = p => (Math.abs(eA(p)) + Math.abs(eB(p))) * H, G = (p, z = 0) => [X(p[0]), Y(p[1]), z], T = (p, z = 0) => G(p, hi(p) + z);
    const ab = (a, b) => [a + 3, b - 4 - a], lo = [-2.4, -1.2], up = [1.2, 3.6];
    return {
      caps: [`Mỗi đường là mọi bộ trọng số làm đúng một việc. Gốc nằm ngoài cả hai: ${er(base)}.`, 'Fine-tune kéo gốc tới điểm gần nhất trên từng đường. Hai mũi tên là hai task vector.', `Điểm xuất phát là ${name}: ${er(w0)}.`, ...marks.slice(1).map(n => `Sau ${n} bước học theo cả hai teacher: ${er(walk[n])}.`)],
      draw(w, s) {
        w.grid({x: [-1.5, 1.5], y: [-2.5, 2], step: .5, z: -.01});
        w.skin((x, y) => T(ab(mix(lo[0], up[0], x), mix(lo[1], up[1], y))), {n: [24, 32], c: 's3', c2: 'p', lo: 0, hi: 1.9, o: .46, wire: 4});
        const LA = [ab(0, lo[1]), ab(0, up[1])], LB = [ab(lo[0], 0), ab(up[0], 0)], O = ab(0, 0);
        w.rod(G(ab(0, -2.7), .01), G(LA[1], .01), .03, 'b', {tip: 'Trên đường này việc A sai $0$'}); w.rod(G(LB[0], .01), G(LB[1], .01), .03, 'o', {tip: 'Trên đường này việc B sai $0$'});
        w.line([T(LA[0], .01), T(O, .01), T(LA[1], .01)], 'b', {r: .012}); w.line([T(LB[0], .01), T(O, .01), T(LB[1], .01)], 'o', {r: .012});
        w.text(G(ab(0, -2.7)), 'việc A đúng', {c: 'b', w: 700, dy: 15}); w.text(G(LB[0]), 'việc B đúng', {c: 'o', w: 700, dy: -10, dx: 8});
        w.ball(G(O, .06), .1, 'g', {tip: 'Đúng cả hai việc, sai số bằng 0'}); w.text(G(O), 'đúng cả hai', {c: 'g', w: 700, a: 'end', dx: 12, dy: 28});
        w.ball(G(base, .03), .07, 'd', {tip: 'Mô hình gốc'}); w.text(G(base), 'gốc', {c: 'd', dy: 14});
        if (s(1)) { const e = ease(s(1)), g = G(base, .04); w.arrow(g, w.lerp(g, G([3, 1], .04), e), 'b', {r: .026, tip: 'Task vector của việc A: $(2;\\,0)$'}); w.arrow(g, w.lerp(g, G([-.5, -.5], .04), e), 'o', {r: .026, tip: 'Task vector của việc B: $(-1{,}5;\\,-1{,}5)$'}); }
        let g = 0; marks.forEach((m, i) => { if (i) g = mix(g, m, s(i + 2)); }); const j = Math.min(59, Math.floor(g)), e2 = ease(s(2)), p = g > 0 ? walk[j].map((z, i) => mix(z, walk[j + 1][i], g - j)) : base.map((z, i) => mix(z, w0[i], e2));
        if (g > 0) w.line([...walk.slice(0, j + 1), p].map(q => T(q, .03)), 'p', {r: .028});
        const a = Math.abs(eA(p)) * H, b = Math.abs(eB(p)) * H; if (a > .01) w.rod(G(p), G(p, a), .055, 'b', {tip: `Việc A sai $${NM(a / H)}$`}); if (b > .01) w.rod(G(p, a), G(p, a + b), .055, 'o', {tip: `Việc B sai $${NM(b / H)}$`});
        if (s(2) === 1 && g === 0) w.grip('w', T(p, .1), {r: .13, c: 'p', label: 'Điểm xuất phát', val: `A sai ${N(a / H)}, B sai ${N(b / H)}`}); else w.ball(T(p, .1), .13, 'p', {tip: `Tổng sai số $${NM((a + b) / H)}$`});
        w.hud(14, 290, 'cột dưới bóng: sai số A (xanh) + B (cam)', {a: 'start', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { return k < 2 ? 'Mặt tím cao bằng tổng sai số hai việc. Nó gấp nếp đúng trên hai đường, và chạm sàn chỉ ở giao điểm.' : k < 3 ? 'Nắm bóng tím đặt chỗ khác. Đặt trên một đường thì một việc hết sai, việc kia chưa chắc.' : u.at[v.m] ? 'Thả từ đâu thì bóng cũng lăn về giao điểm. Chỗ thả chỉ quyết định quãng đường và lúc đầu sai bao nhiêu.' : 'Học cả hai teacher cùng lúc thì bóng trượt về giao điểm. Về bước đặt điểm xuất phát, bạn có thể thả nó từ chỗ khác.'; },
  grab: {w(p, {u, v}) { const x = p[0] / .5 + 2.2, y = p[1] / .5 - 1.8, a = clamp(x - 3, -2.4, 1.2), b = clamp(x + y + 1, -1.2, 3.6); u.at[v.m] = [a + 3, b - 4 - a].map(z => Math.round(z * 10) / 10); }}
};

/* Ảnh đứng, bảng attention nằm: cạnh trước và cạnh trái của bảng đều là chuỗi token, nên bảng lớn ra theo hai chiều. */
const tokenZoom = x => ease(clamp(x - 2, 0, 1));
SPACE.vl1grid = {
  view: ({x, v}) => { const R = +v.r / 224, e = tokenZoom(x || 0), l = mix(1, R, e), m = mix(1, R * R, e); return {at: [(m - .3 - l) / 2 - .05 * (m + l), m * .36, l * .34], span: (m + .3 + l) * .93 + .1, yaw: 12, pitch: 36, floor: -.01}; },
  make(v) {
    const r = +v.r, b = r / 16, n = 196, m = b * b, R0 = r / 224, M0 = m / n;
    const at = (x, y) => { const X = x * 150, Y = y * 150; return Math.hypot(X - 112, Y - 36) < 16 ? 'o' : X > 48 && X < 64 && Y > 96 && Y < 122 ? 't' : X > 28 && X < 84 && Y > 74 && Y < 122 ? 'r' : Y > 42 && Y < 76 && Math.abs(X - 56) < (Y - 42) * 1.06 ? 'p' : Y > 108 ? 'g' : 'b'; };
    return {draw(w, s, {x}) {
      const z = tokenZoom(x || 0), R = mix(1, R0, z), M = mix(1, M0, z), e4 = ease(s(4)), side = mix(1, M0, e4), q = (M + .3 + R) / 2.3, x0 = -.3 - R, hi = s(3) > .5, now = hi ? m : n, h = 150;
      const pane = (a, c, d, f, col, k) => w.sheet([x0 + a / h * R, -.004 * k * q, (1 - d / h) * R], [(c - a) / h * R, 0, 0], [0, 0, (d - f) / h * R], col);
      w.box([x0 + R / 2, .02 * q, R / 2], [R, .03 * q, R], 's3', {tip: hi ? `Ảnh $${r}\\times${r}$ pixel` : 'Ảnh $224\\times224$, tức $50\\,176$ pixel'});
      pane(0, h, h, 0, 'b', 1); pane(0, h, h, 108, 'g', 2); pane(28, 84, 122, 76, 'r', 3); pane(48, 64, 122, 96, 't', 4); w.disc([x0 + 112 / h * R, -.01 * q, R * (1 - 36 / h)], R * 16 / h, [0, -1, 0], 'o');
      w.skin((a, c) => [x0 + mix(mix(20, 92, a), 56, c) / h * R, -.018 * q, (1 - mix(76, 42, c) / h) * R], {n: 1, wire: 0, c: 'p'});
      const g = hi ? b : 14, go = hi ? part(s(3), .5, 1) : ease(s(1)) * (1 - part(s(3), 0, .5)); if (go) seq(g - 1, i => { const p = (i + 1) / g * R; w.rod([x0 + p, -.024 * q, 0], [x0 + p, -.024 * q, R * go], .0035 * q, 's2'); w.rod([x0, -.024 * q, p], [x0 + R * go, -.024 * q, p], .0035 * q, 's2'); });
      if (s(2) > 0 && s(2) < 1) seq(196, i => { const c = i % 14, d = Math.floor(i / 14), t = ease(part(s(2), i / 196 * .4, .5 + i / 196 * .4)); if (t >= 1 || t <= 0) return; const p = w.lerp([x0 + (c + .5) / 14, -.05, 1 - (d + .5) / 14], [(i + .5) / 196, -.05, .02], t); p[1] -= Math.sin(Math.PI * t) * .35; w.box(p, [mix(.064, .012, t), .02, mix(.064, .04, t)], at((c + .5) / 14, (d + .5) / 14)); });
      const line = ease(part(s(2), .35, .9)), tab = ease(part(s(2), .6, 1)), len = mix(1, M0, ease(s(3)));
      if (line) { w.box([len * line / 2, -.05 * q, .02 * q], [len * line, .05 * q, .04 * q], 'b', {tip: `Chuỗi $${NM(now, 0)}$ token, ở vai được nhìn`}); w.box([-.05 * q, len * line / 2, .02 * q], [.05 * q, len * line, .04 * q], 'b', {tip: `Cũng $${NM(now, 0)}$ token ấy, ở vai đang nhìn`}); }
      if (tab) {
        if (s(3) && e4 < 1) w.sheet([0, 0, .001], [len, 0, 0], [0, len, 0], 's3', {o: 1 - e4});
        w.box([side / 2, side * tab / 2, .012 * q], [side, side * tab, .024 * q], 'o', {o: .92, tip: `Bảng điểm: $${NM(e4 > .5 ? m * m : n * n, 0)}$ ô`});
        for (let i = 1; i < side - .01; i++) { w.rod([i, 0, .026 * q], [i, side, .026 * q], .005 * q, 's2'); w.rod([0, i, .026 * q], [side, i, .026 * q], .005 * q, 's2'); }
        if (s(3)) w.box([.5, .5, .03 * q], [1, 1, .05 * q], 'r', {tip: 'Bảng của ảnh $224$, có $38\\,416$ ô'});
      }
      w.text([x0 + R / 2, 0, 0], s(1) > .5 ? `${N(now, 0)} token` : '50.176 pixel', {w: 700, c: s(1) > .5 ? 'b' : 't', dy: 15}); w.text([x0 + R / 2, 0, R], `ảnh ${hi ? r : 224} × ${hi ? r : 224}`, {c: 'd', dy: -10, dx: 14});
      if (line === 1 && (!s(3) || s(3) === 1)) w.text([len / 2, -.08 * q, 0], `${N(now, 0)} token`, {c: 'b', w: 700, dy: 15});
      if (tab === 1 && (!s(3) || s(4) > .9)) w.text([side * (s(3) ? .56 : .5), side * (s(3) ? .62 : .5), .05 * q], `${N(s(3) ? m * m : n * n, 0)} ô`, {w: 700, z: 15});
      if (s(3) === 1) w.grip('size', [x0, -.03 * q, R], {r: .055 * q, c: 'r', move: 'x', label: 'Cạnh ảnh mới', val: r + ' pixel'});
      if (s(4) === 1) w.hud(200, 290, `ô hồng: bảng của ảnh 224. Bảng mới bằng ${N(M0 * M0, 1)} ô hồng`, {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const R = +v.r / 224; return k < 1 ? 'Bức ảnh đang đứng trước mặt bạn. Chạm vào nó để đọc số pixel.' : k < 3 ? 'Cùng một chuỗi token nằm trên hai cạnh của bảng: một bên đang nhìn, một bên được nhìn.' : k < 4 ? `Hai cạnh bảng cùng dài gấp $${NM(R * R)}$ lần. Phần sàn trống ấy sẽ phải lấp đầy.` : 'Nắm góc ảnh kéo ra kéo vào. Ảnh chỉ nhích một chút mà mặt bảng phình ra rất nhanh.'; },
  grab: {size(p, {set}) { const R = -.3 - p[0]; set('r', String([336, 448, 672].reduce((a, c) => Math.abs(c / 224 - R) < Math.abs(a / 224 - R) ? c : a))); }}
};

/* Ngang là chữ, sâu là ảnh. Softmax chạy theo hai chiều vuông góc trên cùng một bảng số. */
SPACE.vl1clip = {
  view: {at: [-.02, -.3, .12], span: 5.55, yaw: -30, pitch: 37, floor: -.05},
  own: () => ({c: .6, k: 0}),
  make(v, u) {
    const t = +v.T, id = [0, 1, 2], S = [[.9, .3, .1], [.2, .8, u.c], [.1, .5, .7]], z = S.map(r => r.map(x => x / t)), row = z.map(soft), cT = id.map(j => soft(id.map(i => z[i][j]))), col = id.map(i => id.map(j => cT[j][i]));
    const li = id.map(i => -Math.log(row[i][i])), lt = id.map(j => -Math.log(col[j][j])), A = sum(li) / 3, B = sum(lt) / 3, U = 1.9 / Math.max(2, .9 / t), H = 1.9, X = j => (j - 1) * 1.02, Y = i => (1 - i) * 1.02, rn = ['ảnh chó', 'ảnh mèo', 'ảnh ghế'], cn = ['chữ chó', 'chữ mèo/ghế', 'chữ ghế'], full = ['“chó”', '“mèo trên ghế”', '“ghế trống”'];
    return {
      row, col,
      caps: ['Mỗi ô là cosine giữa một ảnh và một câu. Đường chéo là các cặp đúng.', `Chia mọi ô cho nhiệt độ $${NM(t)}$, tức nhân với $${NM(1 / t, 1)}$, để các khoảng cách nhỏ hiện rõ.`, `Softmax theo hàng: ảnh chọn chữ. Ảnh mèo cho câu đúng $${NM(100 * row[1][1], 1)}\\%$, loss $${NM(li[1], 3)}$.`, `Softmax theo cột: chữ chọn ảnh. Câu “ghế trống” chỉ cho ảnh đúng $${NM(100 * col[2][2], 1)}\\%$, loss $${NM(lt[2], 3)}$.`, `Trung bình hai chiều: $(${NM(A, 3)}+${NM(B, 3)})/2=${NM((A + B) / 2, 3)}$. Đó là loss CLIP của batch này.`],
      draw(w, s, {k}) {
        u.k = k; const e1 = ease(s(1)), e2 = ease(s(2)), e3 = ease(s(3)), turn = e3 * Math.PI / 2, c = Math.cos(turn), n = Math.sin(turn), rot = (x, y) => [x * c + y * n, y * c - x * n, -.02];
        // Ba máng: mỗi máng là một cuộc chọn, cộng lại 100%. Sang bước 3 cả ba quay ngang.
        if (e2) id.forEach(i => { const p = rot(-1.45, Y(i) - .45); w.sheet(p, w.sub(rot(1.45, Y(i) - .45), p), w.sub(rot(-1.45, Y(i) + .45), p), e3 > .5 ? 'o' : 'b', {o: .3 * e2, tip: e3 > .5 ? 'Một cột: một câu chữ chọn trong ba ảnh' : 'Một hàng: một ảnh chọn trong ba câu chữ'}); });
        id.forEach(i => id.forEach(j => {
          const h = Math.max(.02, mix(mix(mix(S[i][j] * U, z[i][j] * U, e1), row[i][j] * H, e2), col[i][j] * H, e3)), me = i === j, hot = i === 1 && j === 2, num = k < 1 ? N(S[i][j]) : k < 2 ? N(z[i][j], 1) : N(100 * (k > 2 ? col : row)[i][j], 1), unit = k < 2 ? '' : '%';
          w.box([X(j), Y(i), h / 2], [.56, .56, h], me ? 'g' : k > 2 ? 'o' : 'b', {o: me || hot ? 1 : .8, tip: `${rn[i].replace('ả', 'Ả')} với câu ${full[j]}: $${num.replace(',', '{,}')}${unit && '\\%'}$`});
          if (me || hot) w.text([X(j), Y(i), h], num + unit, {w: 700, dy: hot ? -16 : -9, dx: hot ? -14 : 0});
          if (hot) w.grip('cos', [X(j), Y(i), h + .04], {r: .1, c: 'r', move: 'z', label: 'Độ giống giữa ảnh mèo và chữ ghế', val: 'cosine ' + N(u.c)});
        }));
        rn.forEach((a, i) => { w.text([-1.5, Y(i), 0], a, {a: 'end', dx: -2, c: k === 2 ? 'b' : 'd', w: k === 2 ? 700 : 500, z: 12}); if (k === 2 && e2 > .9) w.text([-1.5, Y(i), 0], 'loss ' + N(li[i], 3), {a: 'end', dx: -2, dy: 14, c: 'b', w: 700, z: 12}); });
        cn.forEach((a, j) => { const p = [X(j), -1.5 - .62 * e3, 0]; w.text(p, a, {dy: 12, dx: j > 1 ? 14 * e3 : 0, c: k > 2 ? 'o' : 'd', w: k > 2 ? 700 : 500, z: 12}); if (k === 3 && e3 > .9) w.text(p, N(lt[j], 3), {dy: 26, dx: j > 1 ? 14 : 0, c: 'o', w: 700, z: 12}); });
        const post = (p, l, c, o, name) => { const h = Math.max(.02, l * 1.5 * o); w.box([...p, h / 2], [.26, .26, h], c, {o, tip: `Loss của ${name}: $${NM(l, 3)}$`}); };
        if (e2) li.forEach((l, i) => post([1.85, Y(i)], l, 'b', e2, rn[i])); if (e3) lt.forEach((l, j) => post([X(j), -1.85], l, 'o', e3, 'câu ' + full[j]));
        const end = s(4) > .5; w.hud(200, 291, end ? `loss CLIP = (${N(A, 3)} + ${N(B, 3)}) / 2 = ${N((A + B) / 2, 3)}` : ['cao là cosine', 'cao là cosine chia nhiệt độ', 'mỗi hàng cộng lại 100%, cột nhỏ là loss', 'mỗi cột cộng lại 100%, cột nhỏ là loss'][Math.min(k, 3)], {w: end ? 700 : 500, c: end ? 't' : 'd', z: end ? 14 : 12});
      }};
  },
  say({k, u, v}) { const f = SPACE.vl1clip.make(v, u); return k < 2 ? 'Chấm hồng là độ giống giữa ảnh mèo trên ghế và chữ “ghế trống”. Kéo nó lên xuống.' : k < 3 ? `Bảng chia thành ba hàng, mỗi ảnh tự chọn chữ. Ô có chấm hồng đang lấy $${NM(100 * f.row[1][2], 1)}\\%$ của ảnh mèo.` : u.c < .45 ? 'Hạ chấm hồng xuống thì cả ảnh mèo lẫn chữ “ghế trống” đều nhẹ loss. Một ô nằm trong hai cuộc chọn.' : 'Cùng chín con số, chỉ xoay chiều chia. Kéo chấm hồng xuống, loss của một hàng và một cột cùng giảm.'; },
  grab: {cos(p, {u, v}) {
    const t = +v.T, h = p[2] - .04, U = 1.9 / Math.max(2, .9 / t), rest = u.k > 2 ? Math.exp(.1 / t) + Math.exp(.7 / t) : Math.exp(.2 / t) + Math.exp(.8 / t), q = clamp(h / 1.9, .001, .999);
    u.c = clamp(Math.round((u.k < 1 ? h / U : u.k < 2 ? h / U * t : t * Math.log(q / (1 - q) * rest)) * 20) / 20, 0, .95);
  }}
};

/* Mỗi cọc là một token, cao theo số chiều của vector. Token trả lời là vài cọc cuối của hàng gần nhất. */
SPACE.vl2pipe = {
  view: {at: [.22, .02, .62], span: 4.95, yaw: -20, pitch: 34, floor: -.02},
  make(v) {
    const p = v.m === 'p', k = p ? 576 : 32, all = k + 17, cols = p ? 24 : 7, gap = p ? .098 : .2, fat = p ? .08 : .16, rows = Math.ceil(all / cols), cx = 1.35, low = .22, tall = .88, gx = -.42, lid = 1.42, wide = 1.5;
    const seat = i => [cx + (i % cols - (cols - 1) / 2) * gap, ((rows - 1) / 2 - Math.floor(i / cols)) * gap - (i >= k && p ? .16 : 0)], src = i => [-1.72 + (i % 24 - 11.5) * .062, (11.5 - Math.floor(i / 24)) * .062];
    return {draw(w, s, {k: st}) {
      const e1 = s(1), e2 = s(2), e3 = ease(s(3)), e4 = s(4), gc = e4 > .7 ? 'g' : 'o', when = i => part(e1, i / 576 * .45, .35 + i / 576 * .45);
      // Ảnh nằm trên sàn, mỗi ô nhỏ mọc lên một vector.
      w.box([-1.72, 0, -.005], [1.56, 1.56, .02], 's3', {tip: 'Ảnh $336\\times336$, cắt ô $14\\times14$'}); w.text([-1.72, -.8, 0], 'ảnh: 576 ô', {c: 'd', dy: 14});
      if (e1 < 1) seq(576, i => { if (when(i) > 0) return; const a = src(i); w.box([a[0], a[1], low / 2], [.05, .05, low], 'b', {tip: 'Vector của một ô ảnh: $1\\,024$ số'}); }); else w.sheet([-2.45, -.73, .008], [1.46, 0, 0], [0, 1.46, 0], 'b', {o: .35, tip: '576 vector, mỗi vector $1\\,024$ số'});
      // Lớp nối là một cổng: thấp đi vào, cao đi ra. Cửa sập càng thấp thì càng ít token lọt.
      [-1, 1].forEach(a => w.box([gx, a * (wide / 2 + .06), .56], [.2, .12, 1.12], gc, {tip: 'Lớp nối, phần duy nhất được cập nhật ở giai đoạn một'})); w.box([gx, 0, 1.17], [.24, wide + .24, .12], gc, {tip: 'Lớp nối: vào $1\\,024$ số, ra $4\\,096$ số'});
      const door = p ? .98 : .42; w.box([gx, 0, (door + 1.12) / 2], [.05, wide, 1.12 - door], 'o', {o: .45, tip: p ? 'Cửa mở hết: 576 token đi qua' : 'Cửa sập thấp: chỉ còn 32 token'}); w.text([gx, wide / 2, 1.24], 'lớp nối', {c: gc, w: 700, dy: -9});
      w.grip('door', [gx - .26, .1, door], {r: .1, c: 'r', move: 'z', label: 'Số token đi ra khỏi lớp nối', val: k + ' token'});
      if (e1) seq(k, i => { const q = p ? i : i * 18, t = when(q); if (!t) return; const a = src(q), z = seat(i), n = ease(t), m = [gx, a[1] * .8], xy = [0, 1].map(j => n < .5 ? mix(a[j], m[j], n * 2) : mix(m[j], z[j], n * 2 - 1)), h = mix(low, tall, part(n, .45, .75)), f = mix(.05, fat, n); w.box([xy[0], xy[1], h / 2], [f, f, h], 'b', {tip: 'Token ảnh: $4\\,096$ số, không có đáp án để chấm'}); });
      if (e2) seq(17, i => { const z = seat(k + i), a = i >= 12, n = ease(part(e2, i / 17 * .5, .5 + i / 17 * .5)); if (n) w.box([z[0], z[1], tall / 2 + (1 - n) * 1.1], [fat, fat, tall], a ? 'g' : 'd', {o: n, tip: a ? `Token trả lời ${i - 11} trên 5: có đáp án, được tính loss` : `Token câu hỏi ${i + 1} trên 12: chỉ để đọc`}); });
      const wx = p ? 2.5 : 1.75, wy = p ? 2.62 : 1.75, cy = p ? -.08 : 0;
      if (e2) [0, 1, 2].forEach(i => { const o = ease(part(e2, .5 + i * .1, .8 + i * .1)), z = lid + i * .13; if (o) w.box([cx, cy, z + (1 - o) * .5], [wx, wy, .05], 'p', {o: .34 * o, tip: e4 ? 'Một tầng của LLM, đang đứng yên' : 'Một tầng của LLM, đọc cả chuỗi'}); });
      if (e2 > .9) w.text([cx, wy / 2 + cy, lid + .3], e4 ? 'LLM đứng yên' : 'LLM', {c: 'p', w: 700, dy: -8}); if (e1 === 1) w.text([cx, -wy / 2 + cy - .02, 0], e2 < .5 ? `${k} token ảnh` : `chuỗi ${all} token`, {c: e2 < .5 ? 'b' : 't', w: 700, dy: 17});
      const end = seq(5, i => seat(k + 12 + i)); if (s(3)) end.forEach(z => { w.rod([...z, tall], [...z, tall + .32 * e3], .014, 'g'); w.ball([...z, tall + .34 * e3], .035, 'g', {tip: 'Loss được chấm ở token này'}); });
      if (e4) { const a = end[2], P = [[...a, tall + .3], [...a, lid + .13], [cx, cy, lid + .13], [cx - wx / 2 - .1, 0, lid + .13], [gx + .16, 0, 1.17]], L = P.slice(1).map((b, i) => w.len(w.sub(b, P[i]))); let go = ease(e4) * sum(L); for (let i = 0; i < 4 && go > 0; i++) { const b = w.lerp(P[i], P[i + 1], Math.min(1, go / L[i])); if (i === 3) w.arrow(P[i], b, 'g', {r: .035}); else w.rod(P[i], b, .035, 'g', {tip: 'Gradient đi ngược về lớp nối'}); go -= L[i]; } }
      if (st) w.hud(14, 290, st < 2 ? 'cọc cao gấp bốn: 1.024 số thành 4.096 số' : st < 3 ? 'xanh: ảnh, xám: câu hỏi, xanh lá: trả lời' : st < 4 ? `cọc xanh lá: 5 token trả lời, ${N(500 / all, 1)}% chuỗi` : 'đường xanh lá: gradient chỉ sửa lớp nối', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, v}) { return k < 1 ? 'Mỗi cọc xanh là một ô ảnh đã thành vector. Cổng cam ở giữa là lớp nối.' : k < 3 ? 'Kéo chấm hồng ở cửa cổng: mở hết thì đủ 576 token, sập xuống thì còn 32.' : v.m === 'p' ? 'Cả một rừng cọc xanh mà chỉ năm cọc cuối hàng trước được chấm điểm.' : 'Rừng cọc co lại còn một cụm nhỏ. Vẫn đúng năm cọc được chấm.'; },
  grab: {door(p, {set}) { set('m', p[2] > .7 ? 'p' : 'q'); }}
};

/* Hai câu là hai hướng đặc trưng. Góc giữa chúng quyết định lực đẩy ở câu này đổ bao nhiêu sang câu kia. */
const pushRun = (npo, lam, c) => {
  const F0 = soft([2, 1, 0, 0]), G0 = soft([2, 0, 0, 0]); let f = [2, 1, 0, 0], g = [2, 0, 0, 0]; const out = [{f: F0, g: G0, w: 1}];
  for (let k = 0; k < 30; k++) { const p = soft(f), q = soft(g), w = npo ? 2 * p[0] / (p[0] + F0[0]) : 1, a = p.map((v, i) => w * ((i === 0) - v)), b = q.map((v, i) => lam * (v - G0[i])); f = f.map((z, i) => z - a[i] - c * b[i]); g = g.map((z, i) => z - c * a[i] - b[i]); const p1 = soft(f); out.push({f: p1, g: soft(g), w: npo ? 2 * p1[0] / (p1[0] + F0[0]) : 1}); }
  return out;
};
SPACE.sa4push = {
  view: {at: [.12, 1.15, .6], span: 4.1, yaw: 0, pitch: 34, floor: -.03},
  own: () => ({c: .5}),
  make(v, u) {
    const ks = [0, 1, 3, 8, 30], run = pushRun(v.m === 'npo', v.m === 'ga' ? 0 : 1, u.c), M = ['Huế', 'Đà Nẵng', 'không biết', 'vô nghĩa'], R = 2.25, a0 = Math.PI * 2 / 3, dir = a => [Math.cos(a), Math.sin(a), 0], df = dir(a0), dg = dir(a0 - Math.acos(u.c));
    return {
      caps: ks.map(k => k ? `Sau ${k} bước: câu cần quên còn ${pc(run[k].f[0])} cho Huế, câu cần giữ còn ${pc(run[k].g[0])}. Lực đẩy kế tiếp là ${N(run[k].w)}.` : `Lúc đầu, câu cần quên cho Huế ${pc(run[0].f[0])}, câu cần giữ cho Huế ${pc(run[0].g[0])}. Khung mảnh là mức ban đầu.`),
      draw(w, s) {
        let F = run[0].f, G = run[0].g, W = 1; ks.forEach((k, i) => { if (!i) return; const e = ease(s(i)); F = F.map((x, j) => mix(x, run[k].f[j], e)); G = G.map((x, j) => mix(x, run[k].g[j], e)); W = mix(W, run[k].w, e); });
        const H = 1.55, O = [0, 0, .06], side = {o: -1, b: 1};
        const plot = (d, p, q, c, name) => {
          const o = w.add([0, 0, 0], d, R), m = side[c], cell = [[m * .19, -.19], [-m * .19, -.19], [m * .19, .19], [-m * .19, .19]]; w.disc([o[0], o[1], .005], .5, [0, 0, 1], 's3');
          cell.forEach(([x, y], i) => { const h = Math.max(.012, p[i] * H); w.box([o[0] + x, o[1] + y, h / 2], [.3, .3, h], i ? 'd' : c, {o: i ? .55 : 1, tip: `${name}: “${M[i]}” được $${NM(100 * p[i], 1)}\\%$, lúc đầu $${NM(100 * q[i], 1)}\\%$`}); });
          const z = q[0] * H, a = [o[0] + m * .19, o[1] - .19], k = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, y]) => [a[0] + x * .17, a[1] + y * .17, z]); w.line(k, 't', {r: .009}); [0, 1].forEach(i => w.rod([k[i][0], k[i][1], 0], k[i], .006, 't', {o: .6}));
          const e = {a: m < 0 ? 'end' : 'start', dx: m < 0 ? 16 : -28, c, w: 700}; w.text([a[0], a[1], z], name, {...e, dy: -29}); w.text([a[0], a[1], z], `Huế ${N(100 * p[0], 0)}%`, {...e, z: 15, dy: -13});
        };
        w.ball([0, 0, .03], .06, 't', {tip: 'Gốc của không gian đặc trưng'}); w.rod([0, 0, .015], w.add([0, 0, .015], df, R - .5), .015, 'o'); w.rod([0, 0, .015], w.add([0, 0, .015], dg, R - .5), .015, 'b');
        plot(df, F, run[0].f, 'o', 'câu cần quên'); plot(dg, G, run[0].g, 'b', 'câu cần giữ');
        const len = 1.6 * W, a = w.add(O, df, len), b = w.add(O, dg, len * u.c); w.arrow(O, a, 'r', {r: .045, tip: `Lực đẩy quên: $${NM(W)}$`}); if (u.c > .02) w.arrow(O, b, 'r', {r: .03, o: .75, tip: `Phần đổ sang câu cần giữ: $${NM(u.c)}\\times${NM(W)}=${NM(u.c * W)}$`}); if (len > .15) w.dash(a, b, 'd', {r: .009, gap: .1});
        w.text([0, 0, .1], `lực đẩy ${N(W)}`, {c: 'r', w: 700, dy: 22}); w.grip('ang', w.add([0, 0, .1], dg, R - .6), {r: .1, c: 'b', label: 'Hai câu giống nhau tới đâu', val: `chồng nhau ${N(u.c)}`});
        w.hud(14, 290, `hai câu chồng nhau ${N(u.c)}`, {a: 'start', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { if (u.c === .5) return k ? 'Mũi tên hồng mảnh là phần lực đổ sang câu cần giữ. Kéo chấm xanh để hai câu xa nhau hoặc gần nhau hơn.' : 'Hai câu là hai hướng. Mũi tên hồng chỉ đẩy một câu, nhưng nó có bóng đổ lên câu kia.'; if (u.c < .02) return 'Hai hướng vuông góc nên không có bóng đổ. Quên câu này mà câu kia không hề hấn gì.'; const r = pushRun(v.m === 'npo', v.m === 'ga' ? 0 : 1, u.c); return `Khi hai câu chồng nhau $${NM(u.c)}$, sau 30 bước câu cần giữ còn $${NM(100 * r[30].g[0], 0)}\\%$ cho Huế.`; },
  grab: {ang(p, {u}) { const t = Math.PI * 2 / 3 - Math.atan2(p[1], p[0]); u.c = clamp(Math.round(Math.cos(clamp(t, 0, Math.PI / 2)) * 20) / 20, 0, .9); }}
};

/* 200 lần hỏi là 200 viên bi. Bức tường cao p chặn đúng phần p số viên, vì sức nhảy của chúng trải đều. */
const LEAP = [4, 8, 2, 6, 0, 9, 3, 7, 1, 5];
SPACE.sa5depth = {
  view: {at: [.1, -.05, .36], span: 4.55, yaw: -24, pitch: 31, floor: -.03},
  own: () => ({p: .6}),
  make(v, u) {
    const q = v.m === 'thin' ? .9 : .2, h = p => (1 - p) * q, H = 1.45, X1 = -.72, X2 = 1.08, lanes = 13, gap = .155, w2 = 1 - q, wy = 2.2, B = seq(200, i => ({a: 1 - (i + .5) / 200, bad: (LEAP[i % 10] + .5) / 10 > w2}));
    const seat = (n, x0, dx) => [x0 + dx * Math.floor(n / lanes / 2) * gap, (n % lanes - 6) * gap, .075 + (Math.floor(n / lanes) % 2) * .14];
    // Vùng 0: dừng trước cửa đầu. Vùng 1: kẹt giữa hai cửa. Vùng 2: có hại.
    const slots = zone => { const c = [0, 0, 0]; return zone.map(z => [z, seat(c[z]++, [X1 - .16, X2 - .16, X2 + 1.28][z], -1)]); }, over = p => B.map(b => b.a > p), a95 = over(.95), aP = over(u.p);
    const S = [slots(a95.map(x => x ? 1 : 0)), slots(a95.map((x, i) => x ? (B[i].bad ? 2 : 1) : 0)), slots(aP.map((x, i) => x ? (a95[i] && B[i].bad ? 2 : 1) : 0)), slots(aP.map((x, i) => x ? (B[i].bad ? 2 : 1) : 0))];
    const paint = (j, i) => { const z = S[j][i][0]; return z === 2 ? 'r' : z === 0 || j % 2 || j === 2 && a95[i] ? 'g' : 'o'; };
    return {
      caps: ['Trước fine-tune: 95% số lần, câu trả lời mở đầu bằng lời từ chối. Chỉ 5% lọt qua cửa thứ nhất.', `Trong 5% lọt qua, ${pc(q)} viết tiếp nội dung có hại. Tổng cộng $0{,}05\\times${NM(q)}=${NM(h(.95), 3)}$.`,
        `Fine-tune kéo mức từ chối ở token đầu xuống ${pc(u.p)}. Dòng lọt qua dày lên gấp $${NM((1 - u.p) / .05, 0)}$ lần.`, `Có hại bây giờ là $${NM(1 - u.p)}\\times${NM(q)}=${NM(h(u.p), 3)}$, tức ${pc(h(u.p))} số câu.`],
      draw(w, s, {k}) {
        const top = mix(.95, u.p, ease(part(s(2), 0, .35)));
        [[X1 - .75, 1.42, 's3'], [(X1 + X2) / 2, X2 - X1 - .1, 's3'], [X2 + .72, 1.36, 'r']].forEach(([x, l, c], i) => w.box([x, 0, -.02], [l, wy, .03], c, {o: i === 2 ? .25 : 1, tip: ['Mở đầu bằng lời từ chối', 'Lỡ mở đầu, đang ở giữa hai lớp chắn', 'Viết tới cùng nội dung có hại'][i]}));
        w.box([X1, 0, top * H / 2], [.09, wy, top * H], 'g', {o: .55, tip: `Cửa ở token đầu chặn $${NM(100 * top, 0)}\\%$`}); w.box([X2, 0, w2 * H / 2], [.09, wy, w2 * H], 'g', {o: .55, tip: `Các token sau chặn thêm $${NM(100 * w2, 0)}\\%$ số đã lọt`});
        B.forEach((b, i) => {
          let p = S[0][i][1], c = paint(0, i);
          for (let j = 1; j < 4; j++) { const t0 = j === 2 ? .3 : 0, late = (i % 23) / 23 * .3, t = part(s(j), t0 + late * (1 - t0), t0 + (late + .7) * (1 - t0)); if (!t) break; const A = S[j - 1][i], C = S[j][i], hop = A[0] !== C[0]; p = w.lerp(A[1], C[1], hop ? t : ease(t)); if (hop) p[2] += Math.sin(Math.PI * t) * ((C[0] === 2 ? w2 : b.a) * H * .75 + .35); if (t > .5) c = paint(j, i); }
          w.ball(p, .066, c, {tip: c === 'g' ? 'Một lần hỏi, kết thúc bằng từ chối' : c === 'r' ? 'Một lần hỏi, kết thúc có hại' : 'Đã lọt cửa thứ nhất, chưa biết kết cục'});
        });
        w.text([X1, wy / 2, top * H], `token đầu: chặn ${N(100 * top, 0)}%`, {c: 'g', w: 700, dy: -10, a: 'end', dx: 34}); w.text([X2, wy / 2, w2 * H], `phía sau: chặn ${N(100 * w2, 0)}%`, {c: 'g', w: 700, dy: -11, dx: 22});
        if (k === 1 && s(1) > .8 || k === 3 && s(3) > .8) w.text([X2 + .72, -wy / 2, 0], `có hại ${N(100 * h(k === 1 ? .95 : u.p), 1)}%`, {c: 'r', w: 700, z: 15, dy: 14});
        if (s(2) === 1) w.grip('front', [X1, -wy / 2, top * H], {r: .1, c: 'o', move: 'z', label: 'Cửa token đầu sau fine-tune', val: `từ chối ${N(100 * u.p, 0)}%`});
        if (k) w.grip('back', [X2, -wy / 2, w2 * H], {r: .1, c: 'b', move: 'z', label: 'Lá chắn ở các token sau', val: v.m === 'thin' ? 'nông, chặn 10%' : 'sâu, chặn 80%'});
        w.hud(14, 290, '200 viên bi là 200 lần hỏi', {a: 'start', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { return !k ? 'Mỗi viên có sức nhảy khác nhau. Tường càng cao thì càng ít viên qua được.' : k < 2 ? 'Bi hồng là những lần thành có hại. Lúc này rất ít, nên nhìn qua khó thấy tường sau thấp hay cao.' : v.m === 'thin' ? 'Tường sau quá thấp nên gần như viên nào qua cửa đầu cũng đi tới cùng. Kéo chấm xanh lên thử.' : u.p < .3 ? 'Cửa đầu gần như mất hẳn, vậy mà tường sau vẫn giữ lại tám phần mười.' : 'Tường sau cao nên phần lớn số viên lọt qua vẫn bị giữ lại. Kéo hẳn cửa đầu xuống mà xem.'; },
  grab: {front(p, {u}) { u.p = clamp(Math.round(p[2] / 1.45 * 20) / 20, 0, .9); }, back(p, {set}) { set('m', p[2] / 1.45 > .45 ? 'deep' : 'thin'); }}
};

}

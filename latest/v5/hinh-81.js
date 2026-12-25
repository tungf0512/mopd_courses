{ const K = ANIM_V5.kit;
/* Cát tuyến, trung bình chạy, khoảng tin cậy, cây mã, Jensen–Shannon, mã số học, đổi dấu, Jensen, xuống dốc, gộp điểm. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), log2 = Math.log2;

/* Chiều sâu là khoảng cách h. Các đường cắt quét thành một dải, dải ấy dừng ở mép h = 0. */
SPACE.secant = {
  view: {at: [1.12, 1.02, 1.05], span: 4.7, yaw: -33, pitch: 24, floor: -.02},
  own: () => ({h: .02}),
  make(v, u) {
    const x = +v.x, hs = [1.5, 1, .5, .2, u.h], F = .3, G = .48, Y = h => h * 1.45, wx = -.75, f = a => a * a * F, g = h => (2 * x + h) * G;
    const ends = h => [Math.max(0, x - .6), Math.min(3.1, x + h + .35)], cut = (h, a) => [a, Y(h), (x * x + (2 * x + h) * (a - x)) * F];
    return {
      caps: hs.map((h, i) => i ? `Kéo hai điểm lại gần, còn cách nhau $h=${NM(h)}$: độ dốc là $${NM(2 * x + h)}$.` : `Nối hai điểm cách nhau $h=1{,}5$ trên đường cong $f(x)=x^2$, ta được độ dốc $${NM(2 * x + h)}$.`),
      draw(w, s) {
        let h = hs[0]; for (let i = 1; i < 5; i++) h = mix(h, hs[i], ease(s(i)));
        w.surf(f, {x: [0, 3], y: [0, Y(1.5)], n: [36, 12], c: 'b', o: .34, wire: 6, lo: 0, hi: 1});
        w.line(seq(37, i => [i / 12, Y(h), f(i / 12)]), 'b', {r: .022});
        if (h < 1.499) w.skin((a, b) => { const q = mix(h, 1.5, b), [l, r] = ends(q); return cut(q, mix(l, r, a)); }, {n: [2, 24], c: 'o', o: .3, wire: 0});
        const [l, r] = ends(h), A = [x, Y(h), f(x)], B = [x + h, Y(h), f(x + h)];
        w.rod(cut(h, l), cut(h, r), .034, 'o', {tip: `Đường cắt khi $h=${NM(h)}$: dốc $${NM(2 * x + h)}$`});
        w.rod([x, 0, f(x)], [x, Y(1.5), f(x)], .009, 'g'); w.ball(B, .085, 'o', {tip: `Điểm thứ hai, cách điểm đầu $h=${NM(h)}$`});
        w.grip('x', A, {r: .1, c: 'g', move: 'x', label: 'Điểm đang xét', val: 'x = ' + N(x)}); w.text(A, 'x = ' + N(x), {c: 'g', w: 700, dy: 24, dx: 10});
        // Tường bên trái ghi lại độ dốc của từng đường cắt.
        w.sheet([wx, -.1, 0], [0, Y(1.5) + .2, 0], [0, 0, 4.5 * G + .1], 's3', {o: .55}); w.line([[wx, -.1, 4.5 * G + .1], [wx, -.1, 0], [wx, Y(1.5) + .1, 0]], 'd', {r: .01});
        w.line([[wx, Y(h), g(h)], [wx, Y(1.5), g(1.5)]], 'r', {r: .02}); hs.forEach((q, i) => { if (i < 4 && s(i) === 1) w.ball([wx, Y(q), g(q)], .05, 'r', {tip: `$h=${NM(q)}$ cho độ dốc $${NM(2 * x + q)}$`}); });
        const P = [wx, Y(h), g(h)]; if (s(4) === 1) { w.ring([wx, 0, g(0)], .11, [1, 0, 0], 'r', {r: .014}); w.grip('h', P, {r: .085, c: 'r', move: 'y', label: 'Khoảng cách h', val: 'h = ' + N(h)}); w.text([wx, 0, g(0)], `về ${N(2 * x)}`, {c: 'r', w: 700, a: 'end', dx: -18, dy: 8}); } else w.ball(P, .08, 'r', {tip: `Độ dốc hiện tại: $${NM(2 * x + h)}$`});
        w.text([wx, Y(1.5), 4.5 * G], 'độ dốc', {c: 'r', dy: -12, dx: 4}); w.text([3, Y(1.5), f(3)], 'x²', {c: 'b', w: 700, dy: -12, dx: -8});
        w.arrow([3.1, Y(1.5), 0], [3.1, .1, 0], 'd', {r: .012, head: .13}); w.text([3.1, .1, 0], 'h về 0', {c: 'd', dy: -10, dx: 22}); w.hud(388, 288, `h = ${N(h)} · độ dốc = ${N(2 * x + h)}`, {a: 'end', c: 'o', w: 700, z: 15});
      }};
  },
  say({k, u, v}) { return k < 1 ? 'Chiều sâu của hình là $h$. Mặt đứng bên trái ghi lại độ dốc của mỗi đường cắt.' : k < 4 ? 'Đường cắt trượt tới gần bạn khi $h$ nhỏ đi. Nắm chấm xanh lá để đổi điểm đang xét.' : u.h > .03 ? `Với $h=${NM(u.h)}$, độ dốc hơn $2x$ đúng một khoảng $h$. Kéo chấm đỏ về vòng tròn rỗng.` : `Vòng tròn rỗng là $h=0$: hai điểm trùng nhau nên không còn đường cắt, nhưng độ dốc vẫn hướng về $${NM(2 * v.x)}$.`; },
  grab: {x(p, {set}) { set('x', p[0]); }, h(p, {u}) { u.h = clamp(Math.round(p[1] / 1.45 * 50) / 50, .02, 1.5); }}
};

/* 40 người cùng tung xu. Số lần tung đi ra xa, tỉ lệ ngửa nằm ngang, đám bi dồn lại thành một cột cao. */
const crowd = (() => {
  const r = K.rng(20880), ns = [4, 16, 64, 144, 256, 400], b = 1 / 32, all = seq(40, () => { let a = 0, i = 0; return ns.map(n => { for (; i < n; i++) a += r() < .5 ? 1 : 0; return a / n; }); });
  const spot = ns.map((n, k) => { const pile = {}, wide = Math.max(1, Math.floor(1 / n / b + 1e-9)); return all.map(m => { const c = wide > 1 ? m[k] : .5 + Math.round((m[k] - .5) / b) * b, j = pile[c] = (pile[c] ?? -1) + 1; return n < 64 ? [c + (j % wide - (wide - 1) / 2) * b, Math.floor(j / wide), 0] : [c, j >> 1, j % 2 - .5]; }); });
  return {ns, all, spot, b, inside: k => all.filter(m => Math.abs(m[k] - .5) <= 1 / Math.sqrt(ns[k]) + 1e-9).length};
})();
SPACE.runmean = {
  view: {at: [.02, -.2, .3], span: 4.75, yaw: -13, pitch: 35, floor: -.02},
  own: () => ({n: 16}),
  make(v, u) {
    const {ns, all, spot, b} = crowd, r = K.rng(+v.r * 7919), m = []; let a = 0; seq(400, i => m.push((a += r() < .5 ? 1 : 0) / (i + 1)));
    const S = 3.3, D = b * S, X = z => (z - .5) * S, Y = n => n / 400 * 4.4 - 2.2, half = n => 1 / Math.sqrt(n), base = k => Math.min(u.n, Math.floor(ns[k] / 4));
    return {
      base,
      draw(w, s, {k}) {
        let n = ns[0]; for (let i = 1; i < 6; i++) n = mix(n, ns[i], ease(s(i)));
        w.sheet([X(0), Y(0), 0], [S, 0, 0], [0, 4.4, 0], 's3', {o: .7}); w.line([[X(0), Y(400), .004], [X(0), Y(0), .004], [X(1), Y(0), .004], [X(1), Y(400), .004]], 'd', {r: .012}); [100, 200, 300, 400].forEach(z => { w.rod([X(0), Y(z), .004], [X(1), Y(z), .004], .006, 'd', {o: .5}); if (z % 200 < 1 && !(k >= 2 && Math.abs(4 * base(k) - z) < 80)) w.text([X(1), Y(z), 0], `n = ${z}`, {c: 'd', a: 'start', dx: 8}); }); w.line([[X(.5), Y(0), .004], [X(.5), Y(400), .004]], 'd', {r: .01}); [0, .5, 1].forEach(z => w.text([X(z), Y(0), 0], N(z), {c: 'd', dy: 16}));
        w.skin((p, q) => { const z = mix(4, n, q * q); return [(2 * p - 1) * half(z) * S, Y(z), .008]; }, {n: [2, 40], c: 'g', o: .24, wire: 0});
        for (const g of [-1, 1]) w.line(seq(31, i => { const z = mix(4, n, (i / 30) ** 2); return [g * half(z) * S, Y(z), .014]; }), 'g', {r: .012});
        const last = Math.round(n), pts = []; for (let i = 1; i <= last; i += i < 24 ? 1 : i < 100 ? 3 : 6) pts.push(i); if (pts.at(-1) !== last) pts.push(last);
        w.line(pts.map(i => [X(m[i - 1]), Y(i), .03]), 'o', {r: .02});
        ns.forEach((z, i) => { if (i < k || i === k && s(k) === 1) all.forEach((q, j) => { const [c, l, g] = spot[i][j]; w.ball([X(c), Y(z) + g * D, D * (.5 + l)], D * .47, Math.abs(q[i] - .5) > half(z) + 1e-9 ? 'r' : 'b', {tip: `Người ${j + 1}: tỉ lệ ngửa $${NM(q[i], 3)}$ sau ${z} lần tung`}); }); });
        if (k && s(k) < 1) all.forEach((q, j) => { const e = ease(part(s(k), j / 40 * .25, .75 + j / 40 * .25)), A = spot[k - 1][j], B = spot[k][j]; w.ball([X(mix(A[0], B[0], e)), Y(mix(ns[k - 1], ns[k], e)) + mix(A[2], B[2], e) * D, D * (.5 + mix(A[1], B[1], e)) + .35 * Math.sin(Math.PI * e)], D * .47, 'b'); });
        w.ball([X(m[last - 1]), Y(n) - .2, .09], .09, 'o', {tip: `Lần chạy đang theo dõi: $${NM(m[last - 1], 3)}$`});
        const span = (z, c, long, left) => { const h = half(z) * S; w.rod([-h, Y(z), .4], [h, Y(z), .4], .024, c); for (const g of [-1, 1]) w.rod([g * h, Y(z), 0], [g * h, Y(z), .4], .024, c); if (!left) w.text([z < 8 ? 0 : h, Y(z), .4], (long ? N(z, 0) + ' mẫu: ' : '') + '±' + N(half(z), 3), {c, w: 700, ...(z < 8 ? {dy: -14} : {a: 'start', dx: 10})}); };
        if (k >= 2 && s(k) === 1) { const q = base(k); span(q, 'p', 1, 1); span(4 * q, 'g', 1); w.text([-2.1, Y(q), .06], `${q} mẫu: ±${N(half(q), 3)}`, {c: 'p', w: 700, dy: -18, dx: 14}); w.rod([-2.1, Y(4), .02], [-2.1, Y(100), .02], .012, 'd'); w.dash([-2.1, Y(q), .02], [-half(q) * S, Y(q), .02], 'p', {r: .012}); w.grip('n', [-2.1, Y(q), .06], {r: .1, c: 'p', move: 'y', label: 'Mốc số mẫu để so', val: `${q} mẫu và ${4 * q} mẫu`}); } else if (s(k) === 1) span(ns[k], 'g', 1);
        w.hud(388, 291, 'ngang: tỉ lệ ngửa · ra xa: số mẫu', {a: 'end', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const n = crowd.ns[k]; if (k < 2) return `Mỗi viên bi là một người tung ${n} lần. Hiện ${crowd.inside(k)} trên 40 người nằm trong dải.`; const q = SPACE.runmean.make(v, u).base(k); return `Ở ${q} mẫu dải rộng $\\pm${NM(1 / Math.sqrt(q), 3)}$, ở ${4 * q} mẫu còn $\\pm${NM(.5 / Math.sqrt(q), 3)}$. Kéo núm tím để thử mốc khác.`; },
  grab: {n(p, {u}) { u.n = clamp(Math.round((p[1] + 2.2) / 4.4 * 400), 4, 100); }}
};

/* Mỗi lần làm lại là một viên bi rơi ra từ quả đồi khả năng. Bi rơi từ hai chân đồi thì khoảng của nó trượt số thật. */
const TRUST = [[1, 68], [1.2816, 80], [1.6449, 90], [1.96, 95], [2.5758, 99]];
SPACE.ci = {
  view: ({v}) => ({at: [0, .05, .12 + v.n / 400 * .56], span: 4.55 + v.n / 400 * .4, yaw: -12, pitch: 35, floor: -.02}),
  own: () => ({t: 3, seed: 0, past: []}),
  make(v, u) {
    const n = +v.n, r = K.rng(n + 41 + u.seed * 977), se = Math.sqrt(.24 / n), m = seq(20, () => .6 + K.gauss(r) * se), [z, trust] = TRUST[u.t], h = z * se, ks = [0, 5, 10, 15, 20], S = 5.4, X = a => clamp((a - .6) * S, -2.55, 2.55), back = 2.1, Y = i => 1.72 - i * .19, top = .1 * Math.sqrt(n), bell = x => top * Math.exp(-x * x / 2 / se / se), hit = m.map(a => Math.abs(a - .6) <= h), got = k => hit.slice(0, k).filter(Boolean).length;
    return {
      trust, h, got,
      caps: ks.map(k => k ? `Sau ${k} lần làm, ${got(k)} khoảng chứa số thật.` : `Tỉ lệ thật là 0,6 (đường xanh). Mỗi khoảng rộng $\\pm${NM(h, 3)}$ quanh kết quả đo.`),
      draw(w, s, {k}) {
        const wide = .4, on = s(1), hill = (a, b, c, o) => { w.skin((p, q) => { const x = mix(a, b, p); return [x * S, back, bell(x) * q]; }, {n: [90, 1], wire: 0, c, o}); w.line(seq(91, i => { const x = mix(a, b, i / 90); return [x * S, back, bell(x)]; }), c, {r: .02}); };
        if (on) { hill(-h, h, 'b', .5); hill(-wide, -h, 'r', .75); hill(h, wide, 'r', .75); } else hill(-wide, wide, 'd', .3);
        w.sheet([0, Y(19) - .2, 0], [0, back - Y(19) + .2, 0], [0, 0, .42], 'g', {o: .32}); w.rod([0, Y(19) - .2, .01], [0, back, .01], .024, 'g', {tip: 'Số thật: $0{,}6$'}); w.text([0, Y(19) - .2, 0], 'số thật 0,6', {c: 'g', w: 700, dy: 16});
        m.forEach((a, i) => {
          const st = Math.floor(i / 5) + 1, t = part(s(st), (i % 5) * .12, .52 + (i % 5) * .12); if (!t) return; const f = ease(part(t, 0, .7)), g = ease(part(t, .7, 1)), c = !g ? 'd' : hit[i] ? 'b' : 'r', x = (a - .6) * S, y = mix(back, Y(i), f), up = mix(bell(a - .6), .1, f * f) + .5 * Math.sin(Math.PI * f), tip = `Lần ${i + 1}: đo được $${NM(a, 3)}$, khoảng từ $${NM(a - h, 3)}$ tới $${NM(a + h, 3)}$${hit[i] ? '' : ', trượt số thật'}`;
          w.ball([x, y, up], .075, c, {tip}); if (g) { const l = X(a - h * g), q = X(a + h * g); w.rod([l, Y(i), .1], [q, Y(i), .1], hit[i] ? .026 : .034, c, {tip}); for (const e of [l, q]) w.rod([e, Y(i), .03], [e, Y(i), .17], .018, c); }
        });
        w.grip('n', [0, back, top], {r: .1, c: 'o', move: 'z', label: 'Số câu mỗi lần', val: n + ' câu'}); w.text([0, back, top], n + ' câu', {c: 'o', w: 700, dy: -16});
        if (k && on === 1) { w.grip('t', [h * S, back, .03], {r: .09, c: 'p', move: 'x', label: 'Mức tin cậy', val: trust + '%'}); w.text([h * S, back, .03], `tin cậy ${trust}%`, {c: 'p', w: 700, a: 'start', dx: 10, dy: -16}); }
        if (s(4) === 1) { w.box([1.55, -2.15, .16], [.34, .34, .34], 'o', {tap: 'again', label: 'Làm lại 20 lần khác', spin: .5}); w.text([1.55, -2.15, .16], 'làm lại', {c: 'o', w: 700, dy: 28}); }
        if (k) { const done = s(k) === 1 ? ks[k] : ks[k - 1]; w.hud(14, 290, `trúng ${got(done)} / ${done}`, {a: 'start', c: 'b', w: 700, z: 15}); }
      }};
  },
  say({k, u, v}) {
    const f = SPACE.ci.make(v, u); if (k < 1) return 'Quả đồi phía sau cho biết một lần đo hay rơi vào đâu. Kéo đỉnh đồi lên để tăng số câu.'; if (k < 4) return 'Bi rơi từ phần đỏ ở chân đồi thì khoảng của nó không chạm được số thật.';
    if (u.past.length) { const all = [...u.past, f.got(20)], t = sum(all); return `Các lượt 20 lần: ${all.slice(-6).join(', ')}. Gộp cả ${all.length} lượt: trúng ${pc(t / all.length / 20)}.`; }
    return u.t === 3 ? 'Chạm khối cam để làm lại 20 lần khác, rồi xem con số nhảy quanh 19.' : `Muốn tin cậy ${f.trust}% thì mỗi khoảng rộng $\\pm${NM(f.h, 3)}$. ${u.t > 3 ? 'Ít trượt hơn, nhưng nói được ít hơn.' : 'Khoảng gọn hơn, nhưng về lâu dài trượt nhiều hơn.'}`;
  },
  grab: {n(p, {set}) { set('n', clamp((Math.max(.1, p[2]) / .1) ** 2, 25, 400)); }, t(p, {u, v}) { const z = p[0] / 5.4 / Math.sqrt(.24 / v.n), was = u.t; u.t = TRUST.reduce((a, q, i) => Math.abs(q[0] - z) < Math.abs(TRUST[a][0] - z) ? i : a, 0); if (u.t !== was) u.past = []; }},
  press(id, {u, v}) { u.past = [...u.past, SPACE.ci.make(v, u).got(20)].slice(-50); u.seed++; }
};

/* 16 từ đi từ gốc xuống. Mỗi ngã rẽ là một tầng và tốn một đồng bit: rẽ trái phải, rồi gần xa, rồi lại trái phải. */
SPACE.codelen = {
  view: {at: [.12, 0, 1.45], span: 4.75, yaw: -9, pitch: 18, floor: -.12},
  own: () => ({a: 8}),
  make(v, u) {
    const nA = u.a, nB = Math.ceil((16 - nA) / 2), nC = Math.ceil((16 - nA - nB) / 2), cnt = [nA, nB, nC, 16 - nA - nB - nC], bits = [1, 2, 3, 3], code = ['0', '10', '110', '111'], nm = 'ABCD', col = ['b', 'g', 'r', 'p'], total = sum(cnt.map((n, i) => n * bits[i])), L = total / 16, H = -sum(cnt.map(n => n ? n / 16 * log2(n / 16) : 0)), same = nA === 8;
    const root = [0, 0, 3], R = [.95, 0, 2], S = [1.5, .8, 1], leaf = [[-1.5, 0, 2], [-.05, -.8, 1], [1, .8, 0], [2.05, .8, 0]], way = [[root, leaf[0]], [root, R, leaf[1]], [root, R, S, leaf[2]], [root, R, S, leaf[3]]], c = .27, coin = .085;
    const cell = (j, n) => { const row = n > 4 ? 4 : 2, cols = Math.ceil(n / row); return [(Math.floor(j / row) - (cols - 1) / 2) * c, (j % row - (row - 1) / 2) * c]; };
    const words = []; cnt.forEach((n, t) => seq(n, j => words.push({t, j, i: words.length})));
    const mates = (g, lv) => words.filter(o => lv === 0 || (lv === 1 ? (g.t === 0) === (o.t === 0) : lv === 2 && g.t > 1 ? o.t > 1 : o.t === g.t)), spots = words.map(g => way[g.t].map((p, lv) => { const l = mates(g, lv), a = cell(l.indexOf(g), l.length); return [p[0] + a[0], p[1] + a[1], p[2]]; })), st = [1, 2, 3, 3];
    return {
      L, H, same,
      caps: ['Bắt đầu ở gốc. Mỗi lần rẽ nhánh tốn 1 bit.', same ? 'A chiếm một nửa số lần xuất hiện nên chỉ dùng 1 bit.' : `A vẫn dùng 1 bit, dù bây giờ nó xuất hiện ${nA} lần trong 16 từ.`, 'B dùng 2 bit.', same ? 'C và D hiếm hơn, mỗi từ dùng 3 bit.' : 'C và D, mỗi từ dùng 3 bit.', same ? 'Trung bình: $\\tfrac12\\cdot1+\\tfrac14\\cdot2+\\tfrac18\\cdot3+\\tfrac18\\cdot3=1{,}75$ bit.' : `Trung bình: $${cnt.map((n, i) => `\\tfrac{${n}}{16}\\cdot${bits[i]}`).join('+')}=${NM(L, 4)}$ bit.`],
      draw(w, s, {k}) {
        const edge = (a, b, l, t, dx) => { if (!t) return; const p = w.add(a, [0, 0, -.05]), q = w.lerp(p, b, t); w.rod(p, q, .022, 'd'); if (t > .7) w.text(w.lerp(p, q, .45), l, {c: 'o', w: 700, z: 15, dx, o: part(t, .7, 1)}); }, pad = (p, n, o) => { const q = n > 4 ? [Math.ceil(n / 4), 4] : [Math.max(1, Math.ceil(n / 2)), 2]; w.box([p[0], p[1], p[2] - .035], [q[0] * c + .06, q[1] * c + .06, .04], 's3', {o}); };
        const e = seq(4, i => ease(s(i))); pad(root, 16, 1); w.rod([2.6, 0, -.05], [2.6, 0, 3], .01, 'd'); [0, 1, 2, 3].forEach(i => { w.rod([2.52, 0, 3 - i], [2.68, 0, 3 - i], .012, 'd'); if (i) w.text([2.68, 0, 3 - i], i + ' bit', {c: 'd', a: 'start', dx: 4, z: 12}); });
        edge(root, leaf[0], '0', e[1], -13); edge(root, R, '1', e[1], 13); edge(R, leaf[1], '0', e[2], -13); edge(R, S, '1', e[2], 13); edge(S, leaf[2], '0', e[3], -13); edge(S, leaf[3], '1', e[3], 13);
        if (s(1)) { pad(leaf[0], nA, s(1)); pad(R, 16 - nA, s(1)); } if (s(2)) { pad(leaf[1], nB, s(2)); pad(S, cnt[2] + cnt[3], s(2)); } if (s(3)) { pad(leaf[2], cnt[2], s(3)); pad(leaf[3], cnt[3], s(3)); }
        const fly = s(4), slot = i => [-2.36 + i % 8 * .2, -1, .3 + Math.floor(i / 8) * .2]; let q = 0;
        words.forEach(g => {
          const P = spots[g.i]; let z = P[0], paid = 0;
          for (let lv = 1; lv < P.length; lv++) { const t = ease(part(s(lv), g.i / 16 * .4, .6 + g.i / 16 * .4)); if (t) { z = w.lerp(P[lv - 1], P[lv], t); z[2] += .3 * Math.sin(Math.PI * t); if (t > .5) paid = lv; } }
          seq(bits[g.t], () => q++).forEach((id, j) => { if (j >= paid) return; const t = ease(part(fly, id / 48 * .5, .5 + id / 48 * .5)), m = w.lerp([z[0], z[1], z[2] + coin * (j + .5)], slot(id), t); m[2] += .7 * Math.sin(Math.PI * t); w.box(m, [mix(c * .86, .165, t), mix(c * .86, .165, t), mix(coin * .72, .165, t)], id >= 32 && t > .5 ? 'r' : 'o', {tip: `Bit thứ ${j + 1} của một từ ${nm[g.t]}`}); });
          w.box([z[0], z[1], z[2] + coin * paid * (1 - ease(part(fly, .3, 1))) + .1], [c * .82, c * .82, .19], col[g.t], {tip: `Từ ${nm[g.t]}, mã ${code[g.t]}, tốn ${bits[g.t]} bit`});
        });
        leaf.forEach((p, t) => { const o = part(s(st[t]), .8, 1); if (o) w.text([p[0], p[1] - .2, p[2] - .05], `${nm[t]}: ${code[t]}`, {c: col[t], w: 700, z: 15, dy: t ? 18 : 24, dx: [0, -12, 4, 6][t], o}); });
        if (fly) { const x0 = -2.47, x1 = x0 + 1.6, z1 = 1; w.line([[x0, -1, .2], [x0, -1, z1], [x1, -1, z1], [x1, -1, .2], [x0, -1, .2]], 'd', {r: .013, o: fly}); for (let i = total; i < 32; i++) w.box(slot(i), [.165, .165, .165], 'd', {o: .22 * fly, tip: 'Ô trống: phần tiết kiệm so với mã dài bằng nhau'}); w.text([(x0 + x1) / 2, -1, Math.max(z1, .2 + Math.ceil(total / 8) * .2)], `${total} bit / 16 từ`, {w: 700, c: total > 32 ? 'r' : 'o', dy: -12, o: fly}); w.hud(200, 291, `trung bình ${N(L, 4)} bit · mã dài bằng nhau: 2 bit`, {c: L > 2 ? 'r' : 'g', w: 700, o: fly}); }
        const gx = (nA / 4 - 2) * c; w.rod([gx, -.62, 3.02], [gx, .5, 3.02], .012, 't'); w.grip('a', [gx, -.62, 3.02], {r: .085, c: 't', move: 'x', label: 'Số từ A trong 16 từ', val: `${nA} từ A`}); w.text([-.6, 0, 3.1], 'gốc', {a: 'end', dx: -8, w: 700}); if (!k) w.hud(200, 291, '16 từ: ' + cnt.map((n, i) => n + ' ' + nm[i]).join(', '), {c: 'd'});
      }};
  },
  say({k, u, v}) { const f = SPACE.codelen.make(v, u); return k < 1 ? 'Mỗi khối là một từ trong văn bản. Mỗi tầng đi xuống, nó nhận thêm một đồng bit màu cam.' : k < 4 ? 'Từ dừng càng gần gốc thì chồng bit dưới nó càng mỏng.' : f.same ? 'Đúng bằng entropy của văn bản này. Giữ nguyên cây, kéo núm tròn ở gốc để đổi số từ A.' : `Văn bản này chỉ cần $${NM(f.H)}$ bit mỗi từ, nhưng cây cũ tốn $${NM(f.L)}$. Phần thừa $${NM(f.L - f.H)}$ là giá của việc tin nhầm phân phối.`; },
  grab: {a(p, {u}) { u.a = clamp(Math.round((p[0] / .27 + 2) * 4), 0, 15); }}
};

/* Tam giác dưới sàn chứa mọi phân phối trên ba token, chiều cao là khoảng cách KL. */
const TRI = [[-2, -1.1, 0], [0, 2.1, 0], [2, -1.1, 0]], onTri = (p, z = 0) => [0, 1].map(k => sum(p.map((a, i) => a * TRI[i][k]))).concat(z);
const dragDist = key => (p, {u, v}) => {
  const f = SPACE.jsmix.make(v, u), b = (p[1] + 1.1) / 3.2, c = (p[0] / 2 + 1 - b) / 2; let q = [1 - b - c, b, c].map(a => Math.max(0, a)); const z = sum(q); q = q.map(a => Math.round(a / z * 20) / 20);
  const i = q.indexOf(Math.max(...q)); q[i] = Math.round((q[i] + 1 - sum(q)) * 20) / 20; Object.assign(u, {P: f.P, Q: f.Q, m: v.m}); u[key] = q;
};
SPACE.jsmix = {
  view: {at: [0, .3, .78], span: 5.1, yaw: -17, pitch: 27, floor: -.02},
  own: () => ({m: '', P: null, Q: null, t: .8}),
  make(v, u) {
    const set = {a: [[.6, .4, 0], [0, .4, .6]], b: [[1, 0, 0], [0, 0, 1]], c: [[.2, .6, .2], [.2, .6, .2]]}[v.m], [P, Q] = u.m === v.m ? [u.P, u.Q] : set, M = P.map((a, i) => (a + Q[i]) / 2), kl = (a, b) => sum(a.map((x, i) => x ? b[i] > 1e-12 ? x * Math.log(x / b[i]) : Infinity : 0)), js = (kl(P, M) + kl(Q, M)) / 2;
    const at = onTri, H = 1.5, top = 1.4, between = t => P.map((a, i) => mix(a, Q[i], t)), far = sum(P.map((a, i) => Math.abs(a - Q[i]))) > .08;
    return {
      P, Q, kl, between, far,
      caps: ['Hai phân phối $P$ (xanh) và $Q$ (cam) trên ba token.', 'Trộn đều hai bên, ta có $M$ (tím).', 'So $P$ với $M$ và $Q$ với $M$. Không chỗ nào phải chia cho 0.', `Lấy trung bình hai khoảng cách: $\\mathrm{JS}=${NM(js, 3)}$ nat, không bao giờ vượt $\\ln2\\approx0{,}693$.`],
      draw(w, s) {
        const loop = [...TRI, TRI[0]], ln2 = Math.log(2) * H, tri = (z, c, o) => w.skin((a, b) => w.add(w.lerp(w.lerp(TRI[0], TRI[2], a), TRI[1], b), [0, 0, z]), {n: [6, 6], c, o, wire: 0}); tri(0, 's3', .8); w.line(loop, 'd', {r: .018});
        seq(3, i => seq(4, j => { const q = (j + 1) / 5, a = [0, 0, 0], b = [0, 0, 0]; a[i] = b[i] = q; a[(i + 1) % 3] = 1 - q; b[(i + 2) % 3] = 1 - q; w.rod(at(a, .003), at(b, .003), .005, 'd', {o: .5}); }));
        [['token 1', -8, 18], ['token 2', -30, -8], ['token 3', 8, 18]].forEach(([t, dx, dy], i) => w.text(TRI[i], t, {c: 'd', dx, dy}));
        const nm = p => p.map(a => NM(a)).join(';\\ '), h = x => Math.min(top, x) * H, e = ease(s(1)), g = ease(s(2)), j = ease(s(3));
        if (far) w.rod(at(P, .012), at(Q, .012), .012, 'd');
        if (e && !far) { w.ball(at(M, .54), .09 * e, 'p', {tip: 'Hai bên giống hệt nhau nên $M$ cũng trùng với chúng'}); w.text(at(M, .54), 'M', {c: 'p', w: 700, z: 15, dx: 18, dy: -10, o: e}); } else if (e) { w.ball(w.lerp(at(P, .09), at(M, .09), e), .09, e === 1 ? 'p' : 'b', {tip: `$M=(${nm(M)})$: có mặt ở mọi token mà $P$ hoặc $Q$ có mặt`}); if (e < 1) w.ball(w.lerp(at(Q, .09), at(M, .09), e), .09, 'o'); else if (sum(P.map((a, i) => Math.abs(a - M[i]))) > .5) w.text(at(M), 'M', {c: 'p', w: 700, z: 15, dy: 22}); }
        // Màn dừng ở chỗ nó vượt khung hình, vì phần sau còn cao mãi.
        if (g && far) [[P, 'b', Q], [Q, 'o', P]].forEach(([A, c, B], n) => { const go = a => between(n ? 1 - a : a), cut = seq(101, i => i / 100).find(a => kl(A, go(a)) >= top) ?? 1, up = a => at(go(a * cut), h(kl(A, go(a * cut))) * g); w.skin((a, b) => { const q = up(a); return [q[0], q[1], q[2] * b]; }, {n: [48, 1], c, o: .3, wire: 0}); w.line(seq(49, i => up(i / 48)), c, {r: .02}); if (g === 1 && kl(A, B) > top) { const q = up(1); w.cone(q, w.add(q, [0, 0, .2]), .06, c); w.text(w.add(q, [0, 0, .2]), kl(A, B) === Infinity ? 'tới ∞' : N(kl(A, B)), {c, w: 700, dy: -12}); } });
        if (g && far) { const a = kl(P, M), b = kl(Q, M); w.rod(at(M), at(M, h(Math.max(a, b)) * g + .001), .02, 'p'); w.ball(at(M, h(a) * g), .075, 'b', {tip: `Từ $P$ tới $M$: $${NM(a, 3)}$ nat`}); w.ball(at(M, h(b) * g + (Math.abs(a - b) < .06 ? .13 : 0)), .075, 'o', {tip: `Từ $Q$ tới $M$: $${NM(b, 3)}$ nat`}); }
        if (j) { tri(ln2, 'g', .2 * j); w.line(loop.map(p => w.add(p, [0, 0, ln2])), 'g', {r: .013, o: j}); w.text(w.add(TRI[2], [0, 0, ln2]), 'trần ln 2', {c: 'g', w: 700, dy: -12, dx: -4, o: j}); w.rod(at(M), at(M, js * H * j + .001), far ? .05 : .01, 'g', {tip: `$\\mathrm{JS}=${NM(js, 3)}$ nat`}); w.hud(200, 291, `JS = ${N(js, 3)}`, {c: 'g', w: 700, z: 15, o: j}); }
        const qz = far ? .1 : .32; w.grip('P', at(P, .1), {r: .115, c: 'b', label: 'Phân phối P', val: P.map(a => N(a)).join('; '), tip: `$P=(${nm(P)})$`}); w.grip('Q', at(Q, qz), {r: .115, c: 'o', label: 'Phân phối Q', val: Q.map(a => N(a)).join('; '), tip: `$Q=(${nm(Q)})$`});
        w.text(at(P, .1), 'P', {c: 'b', w: 700, z: 16, dx: -18, dy: far ? 0 : 6}); w.text(at(Q, qz), 'Q', {c: 'o', w: 700, z: 16, dx: 18, dy: far ? 0 : -6});
        if (s(3) === 1 && far) { const x = between(u.t); w.rod(at(x, .02), at(x, h(Math.max(kl(P, x), kl(Q, x)))), .009, 'r'); w.grip('t', at(x, .05), {r: .08, c: 'r', label: 'Chỗ trộn thử', val: pc(1 - u.t) + ' P'}); }
      }};
  },
  say({k, u, v}) {
    const f = SPACE.jsmix.make(v, u); if (k < 1) return 'Mỗi điểm trong tam giác là một phân phối. Càng gần góc nào thì token đó càng hay được chọn. Kéo $P$ và $Q$ đi chỗ khác xem.'; if (k < 2) return 'Điểm $M$ luôn nằm chính giữa đoạn nối $P$ và $Q$.'; if (!f.far) return 'Hai phân phối trùng nhau nên không có gì để phân biệt. Kéo $P$ ra xa $Q$ để thấy khoảng cách mọc lên.'; if (k < 3) return 'Bức màn xanh cao dần khi đi từ $P$ sang $Q$. Ở điểm giữa, cả hai bức màn đều còn thấp.';
    const x = f.between(u.t), t = y => y === Infinity ? '\\infty' : NM(y); return `Ở chấm đỏ, từ $P$ tới đó là $${t(f.kl(f.P, x))}$, từ $Q$ là $${t(f.kl(f.Q, x))}$. Kéo nó sát một đầu thì một bên vọt lên.`;
  },
  grab: {P: dragDist('P'), Q: dragDist('Q'), t(p, {u, v}) { const f = SPACE.jsmix.make(v, u), a = onTri(f.P), b = onTri(f.Q), d = [b[0] - a[0], b[1] - a[1]]; u.t = clamp(Math.round(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1) * 50) / 50, 0, 1); }}
};

/* Mọi văn bản có thể có: bề ngang là xác suất, mỗi hàng ra xa là thêm một ký tự, chiều cao là số bit phải trả. */
SPACE.arith = {
  view: {at: [.05, -.1, .62], span: 5.3, yaw: -17, pitch: 31, floor: -.02},
  own: () => ({p: .75}),
  make(v, u) {
    const t = [...v.s], W = 4.5, H = .34, X = a => (a - .5) * W, Y = r => r * 1.05 - 1.35, cut = str => [...str].reduce(([a, b], c) => { const m = a + (b - a) * u.p; return c === 'A' ? [a, m] : [m, b]; }, [0, 1]), rows = [['']]; for (let r = 0; r < 3; r++) rows.push(rows[r].flatMap(q => [q + 'A', q + 'B']));
    const iv = seq(4, r => cut(v.s.slice(0, r))), w0 = iv.map(([a, b]) => b - a), bit = x => Math.max(0, -log2(x)), [a, b] = iv[3]; let k = 1, j = 0; for (; k < 20; k++) { j = Math.ceil(a * 2 ** k - 1e-9); if ((j + 1) / 2 ** k <= b + 1e-9) break; } const sent = j.toString(2).padStart(k, '0');
    return {
      sent, k,
      caps: [`Bắt đầu với đoạn từ 0 tới 1. Phần dành cho A chiếm $${u.p === .75 ? '3/4' : NM(u.p)}$.`, ...t.map((c, i) => `Gặp ký tự ${c}: đoạn còn rộng $${NM(w0[i + 1], 4)}$, tổng cộng ${N(bit(w0[i + 1]))} bit.`), `Gửi một số nhị phân nằm trong đoạn cuối: tốn nhiều nhất ${Math.ceil(bit(w0[3]) - 1e-9) + 1} bit.`],
      draw(w, s) {
        rows.forEach((l, r) => { const g = r ? ease(s(r)) : 1; if (!g) return; l.forEach(q => { const [x, y] = cut(q), me = v.s.startsWith(q), b = bit(y - x), h = (.07 + b * H) * g, c = !r ? 's3' : q.at(-1) === 'A' ? 'b' : 'o', tap = r === 3 && ['AAB', 'AAA', 'BBA'].includes(q) && s(3) === 1; w.box([X((x + y) / 2), Y(r), h / 2], [Math.max(.02, (y - x) * W - .03), .5, h], c, {o: me ? 1 : .26, tip: r ? `${q}: rộng $${NM(y - x, 4)}$, cần $${NM(b)}$ bit` : 'Cả đoạn từ 0 tới 1, chưa tốn bit nào', ...(tap ? {tap: q, label: 'Chọn văn bản ' + q} : {})}); if (r && me) w.text([X((x + y) / 2), Y(r), h], q, {w: 700, z: 15, c, dy: -10, o: part(s(r), .7, 1)}); }); });
        const now = [1, 2, 3].reduce((m, r) => s(r) ? r : m, 0), lo = now ? mix(iv[now - 1][0], iv[now][0], ease(s(now))) : 0, hi = now ? mix(iv[now - 1][1], iv[now][1], ease(s(now))) : 1, f = -2.05;
        w.rod([X(0), f, 0], [X(1), f, 0], .014, 'd'); w.text([X(0), f, 0], '0', {c: 'd', dy: 16}); if (!s(4)) w.text([X(1), f, 0], '1', {c: 'd', dy: 16}); w.sheet([X(lo), f, .006], [X(hi) - X(lo), 0, 0], [0, Y(now) - f, 0], 'g', {o: .3}); for (const q of [lo, hi]) w.rod([X(q), f, .012], [X(q), Y(now), .012], .012, 'g');
        w.rod([X(lo), f, .02], [X(hi), f, .02], .04, 'g', {tip: `Đoạn còn lại rộng $${NM(hi - lo, 4)}$`});
        const e = ease(s(4)); if (e) { const x = X((j + .5) / 2 ** k), y = mix(Y(3) - .35, f, e); w.box([x, y, .11 + .7 * Math.sin(Math.PI * e)], [Math.max(.05, W / 2 ** k), .1, .16], 'r', {tip: `Mọi số bắt đầu bằng 0,${sent} (hệ nhị phân) đều nằm trong đoạn này`}); w.text([x, f, 0], `gửi ${sent}`, {c: 'r', w: 700, z: 15, dy: 22, o: part(e, .7, 1)}); }
        w.grip('p', [X(u.p), Y(0) - .25, .1], {r: .095, c: 'o', move: 'x', label: 'Xác suất của A', val: 'p(A) = ' + N(u.p)}); if (!s(1)) { w.text([X(u.p / 2), Y(0), .07], 'A', {c: 'b', w: 700, z: 16}); w.text([X((1 + u.p) / 2), Y(0), .07], 'B', {c: 'o', w: 700, z: 16}); w.rod([X(u.p), Y(0) - .25, .08], [X(u.p), Y(0) + .25, .08], .015, 'o'); }
        w.hud(388, 291, now ? `đã tốn ${N(bit(w0[now]))} bit` : 'chưa tốn bit nào', {a: 'end', c: 'g', w: 700});
      }};
  },
  say({k, u, v}) { const f = SPACE.arith.make(v, u); return k < 1 ? 'Kéo chấm cam để đổi xác suất mô hình dành cho A, tức là đổi chỗ cắt.' : k < 3 ? 'Mỗi hàng ra xa là thêm một ký tự. Khối càng hẹp thì càng cao, vì phải trả nhiều bit hơn để chỉ vào nó.' : k < 4 ? 'Hàng xa nhất có đủ tám văn bản dài ba ký tự. Chạm AAA, AAB hoặc BBA để đi đường khác.' : `Số nhị phân ngắn nhất đủ để chỉ vào đoạn này là ${f.sent}, tức ${f.k} bit.`; },
  grab: {p(p, {u}) { u.p = clamp(Math.round((p[0] / 4.5 + .5) * 20) / 20, .5, .85); }},
  press(id, {set}) { set('s', id); }
};

/* Mỗi câu hỏi là một chặng đi ra xa: cộng thì lệch phải, trừ thì lệch trái. 16 đường tới 16 tổng. */
SPACE.permute = {
  view: {at: [-.12, .05, .4], span: 5.75, yaw: -15, pitch: 34, floor: -.02},
  own: () => ({t: 7}),
  make(v, u) {
    const d = [3, 1, 1, 4], seen = [3, 1, -1, 4], sg = seq(16, i => d.map((_, j) => i >> j & 1 ? 1 : -1)), run = a => a.reduce((l, x) => [...l, l.at(-1) + x], [0]), paths = sg.map(g => run(g.map((x, j) => x * d[j]))), S = .3, X = a => a * S, Y = j => -2.05 + j * .88, end = Y(4) + .28, pile = {}, spot = paths.map(p => { const a = p[4], n = pile[a] = (pile[a] || 0) + 1; return [X(a), end, .17 + (n - 1) * .33]; }), cnt = paths.filter(p => p[4] >= u.t).length;
    return {
      cnt,
      caps: ['Bốn hiệu điểm có tổng 7. Nếu nhãn A/B vô nghĩa thì dấu của mỗi hiệu chỉ là ngẫu nhiên.', 'Xếp từng cách gán dấu vào cột theo tổng của nó.', 'Ta đã xếp 8 cách đầu tiên.', 'Đã được 12 cách.', u.t === 7 ? 'Đủ 16 cách. Chỉ 3 cách nằm từ vạch 7 trở lên.' : `Đủ 16 cách. Có ${cnt} cách nằm từ vạch $${NM(u.t)}$ trở lên.`],
      draw(w, s, {k}) {
        seq(5, j => w.rod([X(-9), Y(j), 0], [X(9), Y(j), 0], .007, 'l')); w.rod([0, Y(0), .002], [0, Y(4), .002], .007, 'd'); d.forEach((a, j) => w.text([X(-9) - .1, (Y(j) + Y(j + 1)) / 2 - .1, 0], `câu ${j + 1}: ±${a}`, {c: 'd', a: 'end', dx: [30, 22, 14, 6][j], z: 12}));
        paths.forEach((p, i) => {
          const st = Math.floor(i / 4) + 1, t = part(s(st), i % 4 * .14, .58 + i % 4 * .14); if (!t) return; const on = p[4] >= u.t, m = Math.min(4, t * 5), c = on ? 'o' : 'b', pts = seq(5, j => [X(p[j]), Y(j), .02 + .002 * i]), tip = `Dấu ${sg[i].map((g, j) => (g > 0 ? '+' : '−') + d[j]).join(' ')}: tổng $${NM(p[4])}$`;
          const lead = pts.slice(0, Math.floor(m) + 1); if (m < 4) lead.push(w.lerp(pts[Math.floor(m)], pts[Math.floor(m) + 1], m % 1)); w.line(lead, c, {r: on ? .022 : .012});
          const z = m < 4 ? w.add(lead.at(-1), [0, 0, .15]) : w.lerp(w.add(pts[4], [0, 0, .15]), spot[i], ease(t * 5 - 4)); if (m >= 4 && t < 1) z[2] += .4 * Math.sin(Math.PI * (t * 5 - 4)); w.ball(z, .155, c, {tip});
        });
        if (s(1) < 1) { const q = run(seen).map((a, j) => [X(a), Y(j), .05]), o = 1 - s(1); w.line(q, 'g', {r: .035, o}); q.forEach((p, j) => { w.ball(p, .09, 'g', {o, tip: j ? `Sau câu ${j}: tổng là $${NM(run(seen)[j])}$` : 'Xuất phát từ 0'}); if (j) w.text(w.lerp(q[j - 1], p, .5), (seen[j - 1] > 0 ? '+' : '−') + d[j - 1], {c: 'g', w: 700, z: 15, dx: j > 3 ? -18 : 16, dy: j > 3 ? -4 : 4, o}); }); w.ball([X(7), end, .17], .155, 'g', {o, tip: 'Kết quả thật: tổng 7'}); }
        const x = X(u.t - 1), y = Y(4) - .05; w.sheet([x, y, 0], [0, .7, 0], [0, 0, 1.15], 'o', {o: .35}); w.line([[x, y, 0], [x, y, 1.15], [x, y + .7, 1.15]], 'o', {r: .016}); w.grip('t', [x, y, 1.15], {r: .11, c: 'o', move: 'x', label: 'Vạch so sánh', val: `từ ${N(u.t)} trở lên`}); w.text([x, y, 1.15], `từ ${N(u.t)} trở lên`, {c: 'o', w: 700, dy: -18});
        [-7, -1, 7, 9].forEach(a => w.text([X(a), y, 0], N(a), {c: 'd', dy: 9, z: 12}));
        if (k === 4 && s(4) === 1) w.hud(200, 291, `p một phía = ${cnt}/16 = ${N(cnt / 16, 4)}`, {c: 'o', w: 700, z: 15}); else w.hud(200, 291, k ? 'mỗi viên bi là một cách gán dấu' : 'đường xanh lá là kết quả thật', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const f = SPACE.permute.make(v, u); return k < 1 ? 'Mỗi chặng ra xa là một câu hỏi. Hiệu dương thì đi sang phải, hiệu âm thì lùi sang trái.' : k < 4 ? 'Bốn chặng, chặng nào cũng có hai ngả, nên có tất cả $2^4=16$ đường.' : u.t === 9 ? 'Thắng cả bốn câu cũng chỉ được $p=1/16=0{,}0625$. Bốn câu là quá ít để xuống dưới $0{,}05$.' : `Từ $${NM(u.t)}$ trở lên có ${f.cnt} viên. Kéo vạch cam sang 9 xem $p$ nhỏ nhất có thể là bao nhiêu.`; },
  grab: {t(p, {u}) { u.t = clamp(2 * Math.round(p[0] / .3 / 2) + 1, -9, 9); }}
};

/* Mái vòm log. Chiều sâu là giá trị thứ hai b: lát cắt gần nhất là cặp đang xét, phía sau là mọi cặp gần nhau hơn. */
SPACE.jensen = {
  view: {at: [.1, .5, 1.02], span: 4.9, yaw: -26, pitch: 17, floor: -.02},
  own: () => ({w: .5}),
  make(v, u) {
    const b = +v.b, q = u.w, m = c => 1 + (c - 1) * q, ml = c => q * Math.log(c), X = a => (a - 5) * .5, Y = c => (9 - c) * .3 - .4, H = 1.05, Z = a => Math.log(a) * H, half = q === .5, hole = Math.log(m(b)) - ml(b);
    return {
      hole,
      caps: ['Đường $\\log x$ cong xuống.', half ? `Đánh dấu hai giá trị 1 và ${N(b)}, mỗi giá trị có xác suất $1/2$.` : `Đánh dấu hai giá trị 1 và ${N(b)}. Số ${N(b)} có xác suất $${NM(q)}$.`, `Điểm ${half ? 'giữa' : 'trên'} dây cung là trung bình của log: $${NM(ml(b))}$.`, `Điểm trên đường cong là log của trung bình: $${NM(Math.log(m(b)))}$. Khoảng hở giữa hai điểm là $${NM(hole)}$.`],
      draw(w, s) {
        const y = Y(b), far = Y(1.2), e = seq(4, i => ease(s(i))); w.skin((p, r) => { const a = mix(1, 9.2, p); return [X(a), mix(y, far, r), Z(a)]; }, {n: [40, 12], c: 'b', o: .4, wire: 4, lo: 0, hi: 3}); w.line(seq(42, i => { const a = mix(1, 9.2, i / 41); return [X(a), y, Z(a)]; }), 'b', {r: .03});
        w.line([[X(1), y, 0], [X(9.3), y, 0]], 'd', {r: .01}); w.text([X(9.2), y, Z(9.2)], 'log x', {c: 'b', w: 700, dy: -14, dx: -6});
        const A = [X(1), y, 0], B = [X(b), y, Z(b)], M = [X(m(b)), y, ml(b) * H], T = [X(m(b)), y, Z(m(b))];
        if (e[1]) { w.ball(A, .1 * e[1], 'g', {tip: 'Giá trị 1: $\\log1=0$'}); w.dash([X(b), y, 0], B, 'g', {r: .012, o: e[1]}); w.text(A, '1', {c: 'g', w: 700, dy: 18, o: e[1]}); w.text([X(b), y, 0], N(b), {c: 'g', w: 700, dy: 16, dx: b < 3 ? 12 : 0, o: e[1]}); w.grip('b', B, {r: .1, c: 'g', move: 'x', label: 'Giá trị thứ hai', val: N(b)}); }
        if (e[2]) { w.rod(A, w.lerp(A, B, e[2]), .026, 'g', {tip: 'Dây cung nối hai điểm trên đường log'}); w.skin((p, r) => { const c = mix(b, 1.2, r * e[2]); return [X(mix(1, c, p)), Y(c), mix(0, Z(c), p)]; }, {n: [2, 20], c: 'g', o: .22, wire: 0}); }
        if (e[3]) { w.skin((p, r) => { const c = mix(b, 1.2, p); return [X(m(c)), Y(c), mix(ml(c) * H, Z(m(c)), r * e[3])]; }, {n: [30, 1], c: 'r', o: .5, wire: 0}); w.rod(M, w.lerp(M, T, e[3]), .04, 'r', {tip: `Khoảng hở: $${NM(hole)}$`}); w.ball(T, .09 * e[3], 'r', {tip: `Log của trung bình: $\\log ${NM(m(b))}=${NM(Math.log(m(b)))}$`}); if (q < .9) w.text(T, N(Math.log(m(b))), {c: 'r', w: 700, z: 15, a: 'end', dx: -8, dy: -12, o: part(e[3], .6, 1)}); w.hud(388, 290, `log của trung bình: ${N(Math.log(m(b)))}`, {a: 'end', c: 'r', w: 700, o: e[3]}); }
        if (s(2) === 1) { w.grip('w', M, {r: .09, c: 'o', move: 'x', label: 'Xác suất của giá trị thứ hai', val: pc(q)}); w.text(M, N(ml(b)), {c: 'o', w: 700, z: 15, a: 'start', dx: 11, dy: 9}); w.hud(388, 270, `trung bình của log: ${N(ml(b))}`, {a: 'end', c: 'o', w: 700}); }
      }};
  },
  say({k, u, v}) { const f = SPACE.jensen.make(v, u); return k < 1 ? 'Mái vòm này là đường log kéo dài ra xa. Mặt cắt gần nhất là cặp số đang xét.' : k < 2 ? 'Kéo chấm xanh lá để đổi giá trị thứ hai. Hai số càng gần nhau thì lát cắt càng lùi ra xa.' : k < 3 ? 'Dây cung luôn nằm dưới mái, dù bạn chọn cặp số nào.' : u.w === .5 ? 'Dải đỏ là khoảng hở của mọi cặp gần nhau hơn, và nó khép dần về phía xa. Kéo chấm cam để đổi xác suất.' : u.w < .01 || u.w > .99 ? 'Chỉ còn một giá trị thì không có gì để lấy trung bình, nên khoảng hở bằng 0.' : `Số thứ hai có xác suất ${pc(u.w)}: khoảng hở là $${NM(f.hole)}$, vẫn không âm.`; },
  grab: {b(p, {set}) { set('b', p[0] / .5 + 5); }, w(p, {u, v}) { u.w = clamp(Math.round((p[0] / .5 + 4) / (v.b - 1) * 20) / 20, 0, 1); }}
};

/* Một máng dài: mỗi lát là một learning rate. Mọi quả bóng xuất phát cùng chỗ và cùng bước. */
SPACE.descent = {
  view: {at: [0, .1, .72], span: 7.2, yaw: -27, pitch: 34, floor: -.04},
  make(v) {
    const e = +v.e, R = 3.7, H = .3, Y = q => (q - .1) * 2 - 2.2, Z = x => x * x / 2 * H, at = (q, k) => -2 * (1 - q) ** k, all = seq(23, i => (i + 1) / 10), leap = d => Math.min(.55, Math.abs(d) * .16);
    return {draw(w, s, {k}) {
      w.surf(x => Z(x), {x: [-R, R], y: [Y(.1) - .1, Y(2.3) + .1], n: [44, 22], c: 'b', c2: 'p', lo: 0, hi: 2, o: .55, wire: 4}); w.rod([0, Y(.1) - .1, .012], [0, Y(2.3) + .1, .012], .014, 'g', {tip: 'Đáy của máng: loss bằng 0'});
      w.line(seq(41, i => { const x = mix(-R, R, i / 40); return [x, Y(e), Z(x) + .012]; }), 't', {r: .016});
      const t = s(k), g = ease(t), pos = (q, r) => { const a = k ? at(q, k - 1) : -2, b = at(q, k), x = k ? mix(a, b, g) : -2, c = clamp(x, -R, R); return {p: [c, Y(q), Z(c) + r + (k ? leap(b - a) * Math.sin(Math.PI * g) : 0)], x, out: Math.abs(x) > R}; };
      const line = all.map(q => pos(q, .075)); line.forEach(({p, x, out}, i) => { w.ball(p, .075, out ? 'r' : 'd', {tip: out ? `Learning rate $${NM(all[i])}$: đã văng ra ngoài, tới $${NM(x, 1)}$` : `Learning rate $${NM(all[i])}$: đang ở $${NM(x, 3)}$`}); if (i && t === 1 && !(out && line[i - 1].out)) w.rod(line[i - 1].p, p, .012, 'd'); });
      const arc = (i, end) => { const a = at(e, i - 1), b = at(e, i); return seq(11, j => { const q = j / 10 * end, c = clamp(mix(a, b, q), -R, R); return [c, Y(e), Z(c) + .05 + leap(b - a) * Math.sin(Math.PI * q)]; }); };
      for (let i = 1; i <= k; i++) { w.line(arc(i, i < k ? 1 : g), 'o', {r: .02}); const c = clamp(at(e, i - 1), -R, R); w.ball([c, Y(e), Z(c) + .05], .055, 'o', {tip: `Bước ${i - 1}: ở $${NM(at(e, i - 1))}$`}); }
      const b = pos(e, .15); w.ball(b.p, .16, b.out ? 'r' : 'o', {tip: `Quả bóng của bạn: ở $${NM(b.x)}$, loss $${NM(b.x * b.x / 2)}$`});
      const G = [-R - .12, Y(e), Z(R) + .05]; w.grip('e', G, {r: .13, c: 'o', move: 'y', label: 'Learning rate', val: N(e)}); w.text(G, N(e), {c: 'o', w: 700, z: 15, dy: -18}); [1, 2.3].forEach(q => w.text([R, Y(q), Z(R)], N(q), {c: 'd', a: 'start', dx: 10})); w.hud(14, 290, 'cao: loss · ra xa: learning rate lớn hơn', {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, v}) { const e = +v.e; return k < 1 ? 'Cả hàng bóng cùng một chỗ xuất phát, mỗi quả dùng một learning rate. Kéo núm cam để chọn quả của bạn.' : e < 1 ? `Mỗi bước giữ lại $${NM(1 - e)}$ khoảng cách, nên bóng về đáy từ một phía.` : e === 1 ? 'Khoảng cách bị nhân với 0, nên bóng tới đáy ngay ở bước đầu.' : e < 2 ? `Hệ số là $${NM(1 - e)}$: bóng nhảy sang bờ bên kia, nhưng mỗi lần một gần hơn.` : e === 2 ? 'Hệ số là $-1$: bóng nhảy qua nhảy lại mãi giữa hai bờ.' : `Hệ số là $${NM(1 - e)}$: mỗi lần nhảy, bóng lại lên cao hơn.`; },
  grab: {e(p, {set}) { set('e', (p[1] + 2.2) / 2 + .1); }}
};

/* Hai cạnh sàn là điểm ở hai benchmark. Trọng số làm nghiêng tấm ván, chiều cao trên ván là điểm gộp. */
SPACE.quantline = {
  view: {at: [.1, .05, .85], span: 5.5, yaw: -31, pitch: 25, floor: -.02},
  make(v) {
    const q = +v.w, A = [82, 55], B = [70, 71], S = .105, H = .072, lo = 50, hi = 85, X = a => (a - 50) * S - 1.84, z = x => q * x[0] + (1 - q) * x[1], up = x => (z(x) - 50) * H, best = z(A) > z(B) ? A : B;
    // Vạch cùng điểm gộp: hai chỗ nó cắt mép sàn.
    const m = z(best), rim = q < 1e-9 ? [[lo, m], [hi, m]] : q > 1 - 1e-9 ? [[m, lo], [m, hi]] : [[lo, (m - q * lo) / (1 - q)], [hi, (m - q * hi) / (1 - q)], [(m - (1 - q) * lo) / q, lo], [(m - (1 - q) * hi) / q, hi]].filter(p => p.every(a => a > lo - 1e-9 && a < hi + 1e-9));
    return {draw(w, s) {
      const e = seq(4, i => ease(s(i))), lift = e[3]; w.sheet([X(lo), X(lo), 0], [35 * S, 0, 0], [0, 35 * S, 0], 's3', {o: .7}); [50, 60, 70, 80].forEach(a => { w.rod([X(a), X(lo), .004], [X(a), X(hi), .004], .006, 'd', {o: .5}); w.rod([X(lo), X(a), .004], [X(hi), X(a), .004], .006, 'd', {o: .5}); });
      w.arrow([X(lo), X(lo), 0], [X(87), X(lo), 0], 'd', {r: .014, head: .13}); w.arrow([X(lo), X(lo), 0], [X(lo), X(87), 0], 'd', {r: .014, head: .13}); w.text([X(72), X(lo), 0], 'benchmark 1', {c: 'd', dy: 22}); w.text([X(lo), X(70), 0], 'benchmark 2', {c: 'd', a: 'end', dx: -14, dy: -4});
      if (lift) { w.skin((a, b) => { const x = mix(lo, hi, a), y = mix(lo, hi, b); return [X(x), X(y), up([x, y]) * lift]; }, {n: [7, 7], c: 'b', c2: 'g', lo: 0, hi: 2.5, o: .42, wire: 1}); if (rim.length > 1) w.rod(...[rim[0], rim.at(-1)].map(p => [X(p[0]), X(p[1]), up(best) * lift + .02]), .02, best === A ? 'b' : 'o', {tip: 'Mọi chỗ trên vạch này có cùng điểm gộp'}); }
      [[A, 'A', 'b'], [B, 'B', 'o']].forEach(([m, n, c], j) => {
        const g = [X(mix(j ? 56 : 51.5, m[0], e[1])), X(mix(j ? 51.5 : 56, m[1], e[2])), 0], t = up(m) * lift, high = lift > .8;
        if (e[1] && !lift) { w.dash([g[0], X(lo), .012], [g[0], g[1], .012], c, {r: .012}); if (s(1) === 1 && !s(2)) w.text([g[0], X(lo), 0], N(m[0]), {c, w: 700, dy: -14, dx: 14}); } if (e[2] && !lift) w.dash([X(lo), g[1], .012], [g[0], g[1], .012], c, {r: .012, o: e[2]});
        if (lift) w.rod(g, [g[0], g[1], t], .014, c); w.ball([g[0], g[1], t + .13], .13, c, {tip: `Mô hình ${n}: benchmark 1 được ${m[0]}, benchmark 2 được ${m[1]}${lift === 1 ? `, gộp lại $${NM(z(m), 1)}$` : ''}`}); w.text([g[0], g[1], t + .13], high ? `${n} ${N(z(m), 1)}` : s(2) === 1 ? `${n} (${m[0]}; ${m[1]})` : n, {c, w: 700, z: high && m === best ? 17 : 15, dy: j || !high ? -18 : 26, dx: !j && high ? -24 : 0});
      });
      if (lift) { const x = X(hi) + .02, y = X(lo) - .02, h = q * 35 * H * lift; w.rod([x, y, 0], [x, y, 35 * H], .012, 'd'); if (s(3) === 1) w.grip('w', [x, y, h], {r: .12, c: 'r', move: 'z', label: 'Trọng số benchmark 1', val: pc(q)}); w.text([x, y, h], pc(q), {c: 'r', w: 700, a: 'start', dx: 12, dy: 2, o: lift}); w.hud(200, 291, `${best === A ? 'A' : 'B'} đứng cao hơn`, {c: best === A ? 'b' : 'o', w: 700, z: 15, o: lift}); }
    }};
  },
  say({k, v}) { const q = +v.w; return k < 3 ? 'Mỗi mô hình là một điểm trên sàn: ngang là benchmark 1, ra xa là benchmark 2.' : q > .59 ? 'Ván dốc theo benchmark 1 nên A được nâng lên cao hơn. Vị trí của hai quả bóng trên sàn không hề đổi.' : q < .56 ? 'Trọng số benchmark 1 còn dưới mức hòa nên B đứng cao hơn. Kéo núm đỏ để nghiêng tấm ván.' : 'Gần mức hòa: hai mô hình đứng ngang nhau trên tấm ván.'; },
  grab: {w(p, {set}) { set('w', clamp(p[2] / 35 / .072, 0, 1)); }}
};

}

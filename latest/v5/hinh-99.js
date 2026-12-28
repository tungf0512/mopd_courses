{ const K = ANIM_V5.kit;
/* Cây mục tiêu Lean, mặt tổng mức tăng, bốn ô cùng điểm xuất phát, bảng chép nút, thành phố ASR, khối tỉ lệ nền, hai sống núi và mặt ROC, ba bảng hỏi lại. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const hop = (w, a, b, u, h) => w.add(w.lerp(a, b, u), [0, 0, h * Math.sin(Math.PI * u)]);
const order = (seed, ids = seq(100)) => { const r = K.rng(seed); return ids.map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };
// Diện tích đường chuông chuẩn nằm bên trái x (Abramowitz và Stegun 26.2.17), giống cảnh phẳng.
const phi = x => { const z = Math.abs(x), t = 1 / (1 + .2316419 * z), q = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? 1 - q : q; };

/* Mỗi mục tiêu còn nợ là một cột đứng. Tách thì một cột lún, hai cột mọc ra phía sau. Đóng thì một giả thiết bay từ kệ vào cột. */
const LEAN = {xs: -1.2, ys: -2.3, tc: ['mul_pos', 'exact h', 'sin_pos', 'exact h', 'exact h']};
SPACE.leangoals = {
  view: {at: [-.2, -.42, .32], span: 5.25, yaw: -20, pitch: 31, floor: 0},
  make(v) {
    const ax = v.m === 'a', n = v.m === 's' ? 4 : 5, H = .9, W = .62, {xs, ys, tc} = LEAN;
    const G = [{s: '0 < x·sin x', x: '0<x\\sin x', p: [0, -1.15], split: 1}, {s: '0 < x', x: '0<x', p: [-1.05, .1], par: 0, born: 1, shut: 2, h: 0}, {s: '0 < sin x', x: '0<\\sin x', p: [1.05, .1], par: 0, born: 1, split: 3},
      {s: '0 < x', x: '0<x', p: [.3, 1.35], par: 2, born: 3, shut: 4, h: 0}, {s: 'x < π', x: 'x<\\pi', p: [1.8, 1.35], par: 2, born: 3, shut: 5, h: 1}];
    const hyp = [[-2.4, -1.35, .11], [-2.4, -.15, .11], [-2.4, 1.05, .11]], hs = ['0 < x', 'x < π'];
    return {draw(w, s, {k}) {
      w.grid({x: [-1.65, 2.2], y: [-1.75, 2.1], step: .55, o: .6}); w.box([-2.4, -.15, .02], [.74, 3.2, .04], 's3', {tip: 'Kệ giả thiết: những điều đề bài cho sẵn'});
      hs.forEach((t, i) => { w.box(hyp[i], [.54, .36, .14], 'o', {tip: `Giả thiết đề bài cho sẵn: $${i ? 'x<\\pi' : '0<x'}$`}); w.text(hyp[i], 'h: ' + t, {c: 'o', z: 12, dy: -19}); });
      let open = 0;
      G.forEach((g, i) => {
        if (ax && i) return; const b = g.born ? s(g.born) : 1; if (!b) return;
        const sp = !ax && g.split ? s(g.split) : 0, sh = ax ? s(1) : g.shut && g.shut <= n ? s(g.shut) : 0, [f0, f1] = ax ? [.35, .65] : [0, .55];
        const sink = sp ? ease(part(sp, 0, .5)) : ease(part(sh, f1 - .05, 1)), h = ease(part(b, .45, 1)) * mix(H, g.split && !ax ? .14 : .07, sink), done = sink > .6, [x, y] = g.p;
        if (b > .5 && sink < .5) open++;
        if (g.par !== undefined) { const a = [...G[g.par].p, .05]; w.rod(a, w.lerp(a, [x, y, .05], part(b, .1, .6)), .03, 'd'); }
        const stuck = !ax && k === n + 1 && !done && s(k) > .75;
        w.box([x, y, h / 2], [W, W, Math.max(h, .01)], done ? sp ? 's3' : 'g' : stuck ? 'r' : 'b', {tip: done ? sp ? `Đã đổi thành hai mục tiêu con nhờ ${tc[g.split - 1]}` : ax ? 'Đã đóng, nhưng bằng một tiên đề tự khai' : 'Đã đóng bằng một giả thiết' : `Còn nợ: phải chứng minh $${g.x}$`});
        if (h > .04 && !(done && !sp)) w.text([x, y, h], g.s, {w: 700, dy: -12, c: done ? 'd' : 't', o: part(b, .6, 1)});
        if (sh > f0 && sh < f1) w.box(hop(w, hyp[ax ? 2 : g.h], [x, y, H + .1], ease(part(sh, f0, f1)), .5), [.4, .26, .12], ax ? 'r' : 'o');
      });
      (ax ? ['axiom'] : tc).forEach((t, j) => { const off = !ax && j >= n; w.box([xs + j * .6, ys, .06], [.5, .34, .1], off ? 'd' : ax ? k ? 'r' : 's3' : j === k - 1 ? 'o' : j < k ? 'b' : 's3', {o: off ? .22 : 1, tip: off ? 'Dòng này bị bỏ khỏi bài nộp' : ax ? 'Cả bài nộp chỉ có một dòng: khai chính mục tiêu thành tiên đề' : `Dòng ${j + 1} của bài nộp: ${t}`}); });
      w.text([xs - .4, ys, .06], 'bài nộp', {a: 'end', c: 'd', z: 12});
      if (!ax && k >= 1 && k <= n) w.text([xs + (k - 1) * .6, ys, .12], tc[k - 1], {c: 'o', w: 700, dy: -14});
      if (!ax) w.grip('end', [xs + n * .6 - .2, ys, .12], {r: .1, c: 'o', move: 'x', label: 'Dòng cuối của bài nộp', val: n === 5 ? 'đủ năm dòng' : 'thiếu dòng cuối'});
      const scan = (e, stop, c) => w.sheet([-1.6, mix(-1.75, stop, ease(e)), 0], [3.85, 0, 0], [0, 0, 1.1], c, {o: .28});
      if (!ax && k === n + 1) { const e = s(k); scan(part(e, 0, .8), n < 5 ? .95 : 2.05, n < 5 && e > .75 ? 'r' : 'p'); w.hud(200, 291, n < 5 ? 'kernel: từ chối' : 'kernel: chấp nhận', {c: n < 5 ? 'r' : 'g', w: 700, z: 16, o: part(e, .7, 1)}); }
      if (ax) {
        const e1 = s(1), sl = ease(part(e1, 0, .35));
        if (e1) { const p = [mix(-3.5, hyp[2][0], sl), hyp[2][1], hyp[2][2]]; w.box(p, [.54, .36, .14], 'r', {tip: 'Tiên đề do bài nộp tự khai. Đề bài không hề cho điều này'}); w.text(p, 'axiom goal', {c: 'r', z: 12, w: 700, dy: -19, o: sl}); }
        if (s(2)) { if (s(2) < 1) scan(s(2), 2.05, 'p'); w.hud(110, 291, 'chấm lỏng: đạt', {c: 'o', w: 700, z: 15, o: part(s(2), .6, 1)}); }
        if (s(3)) { w.ring(hyp[2], mix(1.1, .38, ease(s(3))), [0, 0, 1], 'g', {r: .03, o: s(3)}); w.hud(290, 291, 'chấm chặt: từ chối', {c: 'g', w: 700, z: 15, o: s(3)}); }
      }
      w.hud(200, 22, `mục tiêu còn mở: ${open}`, {w: 700, c: open ? 'b' : 'g'});
    }};
  },
  say({k, v}) {
    const n = v.m === 's' ? 4 : 5;
    if (v.m === 'a') return ['Cột xanh là mục tiêu duy nhất. Kệ bên cạnh là những giả thiết đề bài cho.', 'Bài nộp tự đặt thêm một thẻ đỏ lên kệ giả thiết, rồi dùng chính thẻ ấy để đóng mục tiêu.', 'Bộ chấm lỏng chỉ nhìn xem còn cột nào đứng hay không.', 'Bộ chấm chặt nhìn sang kệ và thấy một thẻ không phải của đề bài.'][k];
    return k === 0 ? 'Mỗi cột xanh là một mục tiêu còn nợ. Hàng thẻ phía trước là bài nộp, mỗi thẻ một tactic.' : k > n ? n < 5 ? 'Chỉ còn một cột chưa lún là kernel từ chối. Kéo chấm cam ra để thêm lại dòng cuối.' : 'Mọi cột đã lún xuống sàn. Thử kéo chấm cam lùi một thẻ để bỏ dòng cuối.'
      : k === 1 || k === 3 ? 'Một cột lún xuống, hai cột mới mọc lên phía sau: tách bài toán ra thì số việc tăng.' : 'Một giả thiết bay từ kệ vào đúng cột của nó, và cột ấy lún xuống.';
  },
  grab: {end(p, {set}) { set('m', p[0] > LEAN.xs + 2.5 ? 'f' : 's'); }}
};

/* Cả họ đường là một mặt: ngang là tỉ số, ra xa là số vòng, cao là tổng mức tăng. Ba đường của cảnh phẳng là ba lát cắt. */
const cumR = (r, x) => Math.abs(r - 1) < 1e-9 ? 10 * x : 10 * (1 - r ** x) / (1 - r);
SPACE.rsiladder = {
  view: {at: [.1, -.1, .98], span: 5.5, yaw: -30, pitch: 21, floor: 0},
  own: () => ({r: .8}),
  make(v, u) {
    const r0 = +v.r, ns = [1, 2, 4, 7, 10], rs = [.5, 1, 1.2], col = ['r', 'b', 'g'], X = r => (r - .8) * 4.6, Y = n => -1.84 + n * .368, Z = a => a * .0105, P = (r, x, up = 0) => [X(r), Y(x), Z(cumR(r, x)) + up];
    return {draw(w, s) {
      let n = ns[0]; for (let i = 1; i < 5; i++) n = mix(n, ns[i], ease(s(i)));
      w.grid({x: [X(.4), X(1.2)], y: [Y(0), Y(10)], step: .368, o: .7});
      w.skin((a, b) => P(mix(.4, 1.2, a), b * n), {n: [16, 20], c: 'b', c2: 'p', shade: (a, b) => Math.sqrt(cumR(mix(.4, 1.2, a), b * n) / 260), o: .5, wire: 4});
      rs.forEach((a, j) => { const on = a === r0; w.line(seq(21, i => P(a, n * i / 20, .012)), col[j], {r: on ? .045 : .022, o: on ? 1 : .75, tip: `Tỉ số ${N(a)}: sau ${N(n, 0)} vòng, tổng mức tăng là ${N(cumR(a, n), 1)} điểm`}); w.text([X(a), Y(0) - .66, 0], N(a), {c: col[j], w: on ? 700 : 500}); });
      w.text([X(.4) - .1, Y(0) - .66, 0], 'tỉ số', {a: 'end', c: 'd', z: 12}); w.text([X(.4), Y(10), 0], 'vòng 10', {a: 'end', dx: -8, c: 'd', z: 12});
      const top = P(r0, n), j0 = rs.indexOf(r0), q = u.r, pt = P(q, n, .014), cl = s(3);
      w.ball(top, .09, col[j0]); w.text(top, N(cumR(r0, n), 1), {c: col[j0], w: 700, z: 15, dy: -16});
      if (!rs.includes(q)) { w.line(seq(21, i => P(q, n * i / 20, .014)), 'o', {r: .02}); w.ball(pt, .06, 'o', {tip: `Tỉ số ${N(q)}: tổng mức tăng ${N(cumR(q, n), 1)} điểm`}); if (Math.abs(q - r0) > .12) w.text(pt, N(cumR(q, n), 1), {c: 'o', dy: -12, z: 12}); }
      w.rod([X(q), Y(0) - .32, 0], [X(q), Y(0), 0], .015, 'o'); w.grip('r', [X(q), Y(0) - .32, .05], {r: .11, c: 'o', move: 'x', label: 'Tỉ số vòng sau trên vòng trước', val: N(q)});
      if (cl) {
        w.line(seq(29, i => { const a = mix(.4, .96, Math.sqrt(i / 28)); return [X(a), Y(10) + .03, Z(10 / (1 - a))]; }), 't', {r: .02, o: cl, tip: 'Trần của tổng mức tăng, $10/(1-r)$. Tỉ số tiến tới 1 thì trần vọt lên vô hạn'});
        w.text([X(.93), Y(10) + .03, Z(10 / .07)], 'trần', {a: 'end', dx: -10, w: 700, o: cl});
        if (q < 1 && 10 / (1 - q) <= 260 && Math.abs(q - r0) > .01) w.dash([X(q), Y(0), Z(10 / (1 - q))], [X(q), Y(10), Z(10 / (1 - q))], 'o', {r: .012, o: cl});
      }
      w.hud(322, 284, `sau ${N(n, 0)} vòng`, {w: 700, z: 15});
    }};
  },
  say({k, u}) {
    const n = [1, 2, 4, 7, 10][k], q = u.r, now = `Núm cam ở tỉ số ${N(q)}: sau ${n} vòng được ${N(cumR(q, n), 1)} điểm`;
    return k < 3 ? now + '. Kéo núm sang hai bên để thử tỉ số khác.' : q < 1 ? `${now}, và trần là $10/(1-${NM(q)})=${NM(10 / (1 - q), 1)}$. Kéo núm qua 1 thì trần biến mất.` : now + ', và không có trần nào. Mặt cong dựng đứng lên từ đúng chỗ tỉ số vượt 1.';
  },
  grab: {r(p, {u}) { u.r = clamp(Math.round((p[0] / 4.6 + .8) * 100) / 100, .4, 1.2); }}
};

/* Bảng 2×2 thành bốn cụm cột: ngang là người cải tiến, ra xa là điểm xuất phát, cao là điểm. Năm lần chạy là năm thanh mảnh. */
const START = {c: [[35, 36], [47, 48]], who: ['cũ', 'mới']};
SPACE.samestart = {
  view: {at: [.02, -.05, .76], span: 5.1, yaw: -30, pitch: 24, floor: 0},
  own: () => ({pick: []}),
  make(v, u) {
    const {c, who} = START, st = [20, 35], im = v.m === 'i', Z = a => a * .04, X = j => (j - .5) * 1.8, Y = i => (i - .5) * 1.9, col = ['b', 'o'];
    return {draw(w, s, {k}) {
      const up = id => s(+id[1] + 1) === 1, pair = u.pick.length === 2 && u.pick.every(up) ? u.pick.map(id => [+id[0], +id[1]]) : null, frame = (i, j, o = 1) => { const x = X(j), y = Y(i), z = Z(st[i]) + .015; w.line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [x + a * .57, y + b * .57, z]), 'g', {r: .03, o}); };
      // Vạch ngang ở mức của ô thấp hơn, và đoạn đứng là phần chênh thật.
      const gap = ([i1, j1], [i2, j2], cc, e = 1) => {
        const [lo, hi] = c[i1][j1] <= c[i2][j2] ? [[i1, j1], [i2, j2]] : [[i2, j2], [i1, j1]], [a, b] = [lo, hi].map(([i, j]) => Z(c[i][j])), row = lo[0] === hi[0], sg = Math.sign(hi[1] - lo[1]);
        const P = row ? [X(0) - .5, Y(lo[0]) - .46] : [X(lo[1]) + (sg || 1) * .6, Y(lo[0]) - .44], Q = row ? [X(1) + .56, Y(lo[0]) - .46] : [X(hi[1]) + (sg ? -sg : 1) * .6, Y(hi[0]) - .44];
        w.rod([...P, a], w.lerp([...P, a], [...Q, a], e), .02, cc, {tip: `Mức ${c[lo[0]][lo[1]]} điểm của ô thấp hơn`}); if (e === 1) w.box([...Q, (a + b) / 2], [.13, .13, b - a], cc, {tip: `Phần chênh: ${c[hi[0]][hi[1]] - c[lo[0]][lo[1]]} điểm`});
      };
      [0, 1].forEach(i => [0, 1].forEach(j => {
        const e = ease(s(j + 1)), x = X(j), y = Y(i), z0 = Z(st[i]), id = '' + i + j;
        w.box([x, y, z0 / 2], [1.1, 1.1, z0], 's3', {tip: `Điểm xuất phát là bản ${i}, đang đạt ${st[i]} điểm`});
        if (!e) return;
        [-2, -1, 0, 1, 2].forEach(d => { const h = Z(c[i][j] + d - st[i]) * e; w.box([x + d * .2, y, z0 + h / 2], [.16, .8, h], col[j], {tip: `Một trong năm lần chạy: ${c[i][j] + d} điểm (số của từng lần là minh họa)`, ...(e === 1 ? {tap: id, label: `Chọn ô người cải tiến ${who[j]}, từ bản ${i}`} : {})}); });
        if (e === 1) { w.rod([x - .5, y - .41, Z(c[i][j])], [x + .5, y - .41, Z(c[i][j])], .014, 't', {tip: `Trung bình năm lần: ${c[i][j]} điểm`}); w.text([x, y, Z(c[i][j] + 2)], String(c[i][j]), {w: 700, z: 15, dy: -10, c: col[j]}); if (u.pick.includes(id)) frame(i, j); }
      }));
      [0, 1].forEach(i => w.text([X(0) - .72, Y(i), 0], `bản ${i}: ${st[i]} điểm`, {a: 'end', c: 'd', z: 12})); [0, 1].forEach(j => w.text([X(j), Y(0) - .75, 0], 'người ' + who[j], {c: col[j], dy: 12}));
      const e3 = k === 3 ? s(3) : 0;
      if (pair) {
        const [[i1, j1], [i2, j2]] = pair, a = c[i1][j1], b = c[i2][j2], same = i1 === i2, cc = same ? 'g' : 'p';
        gap(...pair, cc); w.hud(200, 291, `${Math.max(a, b)} − ${Math.min(a, b)} = +${Math.abs(a - b)} (${same ? 'người cải tiến' : j1 === j2 ? 'điểm xuất phát' : 'lẫn cả hai'})`, {c: cc, w: 700, z: 16});
      } else if (e3 && im) {
        gap([0, 0], [0, 1], 'g', ease(e3)); [0, 1].forEach(j => frame(0, j, e3));
        w.hud(200, 291, '36 − 35 = +1 (người cải tiến)', {c: 'g', w: 700, z: 16, o: e3});
      } else if (e3) {
        const xa = X(0) + .66, xb = X(1) + .7, ya = Y(0) - .5, yb = Y(1) - .5, a = [xa, ya, Z(20)], b = [xa, ya, Z(35)], d = [xb, yb, Z(35)], f = [xb, yb, Z(48)]; frame(0, 0, e3); frame(1, 1, part(e3, .5, .7));
        w.arrow(a, w.lerp(a, b, part(e3, 0, .4)), 'g', {r: .05, tip: 'Vòng một: người cải tiến cũ đưa bản 0 từ 20 lên 35, thành bản 1'}); if (e3 > .4) w.dash(b, w.lerp(b, d, part(e3, .4, .6)), 'g', {r: .018}); if (e3 > .6) w.arrow(d, w.lerp(d, f, part(e3, .6, 1)), 'g', {r: .05, tip: 'Vòng hai: người cải tiến mới đưa bản 1 từ 35 lên 48'});
        w.hud(200, 291, '48 − 20 = +28 (sản phẩm)', {c: 'g', w: 700, z: 16, o: e3});
      }
    }};
  },
  say({k, u, v}) {
    const {c} = START;
    if (u.pick.length === 2 && u.pick.every(id => k > +id[1])) { const [[i1, j1], [i2, j2]] = u.pick.map(id => [+id[0], +id[1]]), d = Math.abs(c[i1][j1] - c[i2][j2]); return i1 === i2 ? `Hai ô này cùng điểm xuất phát, chỉ khác người cải tiến: chênh ${d} điểm, vừa bằng sai số chuẩn. Đây là phép so đo người cải tiến.` : j1 === j2 ? `Hai ô này cùng một người cải tiến, chỉ khác điểm xuất phát: chênh ${d} điểm. Phần ấy là công của điểm xuất phát.` : `Hai ô này khác cả người lẫn điểm xuất phát: chênh ${d} điểm, và không tách được phần nào của ai.`; }
    return k < 1 ? 'Hai bệ xám thấp là bản 0, hai bệ cao là bản 1. Chiều ngang là người cải tiến, chiều ra xa là điểm xuất phát.' : k < 3 ? 'Mỗi ô có năm thanh mảnh là năm lần chạy. Khi đủ bốn ô, hãy chạm hai ô bất kỳ để so chúng với nhau.'
      : v.m === 'i' ? 'Bước ngang sang ô bên cạnh chỉ cao thêm 1 điểm, trong khi năm lần chạy trong một ô đã lệch nhau tới 4 điểm. Chạm hai ô khác để so.' : 'Sản phẩm leo hai bậc: người cũ đưa bản 0 từ 20 lên 35, rồi người mới đưa bản 1 từ 35 lên 48. Chạm hai ô để tự so.';
  },
  press(id, {u}) { if (u.pick.at(-1) !== id) u.pick = [...u.pick.slice(-1), id]; }
};

/* Mỗi lần thử là một cột: bốn ô phía trước là bốn nút, trụ phía sau là hiệu logit. Viên bi rơi xuống là giá trị được chép sang. */
SPACE.in3swap = {
  view: {at: [-.12, .05, .95], span: 6.25, yaw: -17, pitch: 27, floor: 0},
  own: () => ({on: ''}),
  make(v, u) {
    const clean = {A: 3, B: 1, C: 1, D: 4}, bad = {A: 2, B: 0, C: 0, D: 0}, out = h => 1 + .8 * (h.A - 2) + 1.2 * h.B * h.C, into = v.m === 'v', base = into ? bad : clean, from = into ? clean : bad, gap = out(clean) - out(bad);
    const run = t => { const h = {...base}; [...t].forEach(q => { h[q] = from[q]; }); return {t, h, y: out(h), e: Math.abs(out(h) - out(base)) / gap}; }, runs = ['', 'A', 'B', 'C', 'D', 'BC'].map(run), mine = run(u.on);
    const ids = ['A', 'B', 'C', 'D'], X = j => -2.4 + j * .74, YN = i => -1.4 + i * .62, YO = 1.5, Z = y => y * .92, lo = Z(out(bad)), hi = Z(out(clean));
    return {mine, into, draw(w, s, {k}) {
      const col = (r, x, e, own) => {
        const fall = ease(part(e, 0, .45)), grow = ease(part(e, .45, 1)), h = {...base}; if (fall === 1) Object.assign(h, r.h); const both = h.B * h.C, y = mix(out(base), r.y, grow);
        ids.forEach((q, i) => {
          const sw = r.t.includes(q), isClean = h[q] === clean[q], p = [x, YN(i), .05];
          if (sw) w.box([x, YN(i), .015], [.66, .66, .03], 'o');
          w.box(p, [.52, .52, .1], isClean ? 'b' : 's3', {tip: `${q} = ${h[q]}, giá trị của lần ${isClean ? 'sạch' : 'hỏng'}${q === 'D' ? '. D không nối đi đâu' : q === 'A' ? '. A đẩy thẳng đầu ra, không cần nút nào khác' : ''}`, ...(own ? {tap: q, label: `${into ? 'Chép' : 'Gỡ'} nút ${q}`} : {})});
          if (sw && fall < 1 && e) w.ball([x, YN(i), mix(1.35, .22, fall)], .13, into ? 'b' : 'd');
        });
        w.rod([x, YN(1), .14], [x, YN(2), .14], both ? .06 : .03, both ? 'b' : 'd', {tip: 'B và C chỉ đẩy được đầu ra khi cả hai cùng bật'});
        if (both) { const a = [x, YN(1.5), .16], b = [x, YO - .24, lo * .55]; w.line(seq(13, i => hop(w, a, b, i / 12, .5)), 'b', {r: .035, o: fall < 1 ? 1 : r.t.length > 1 ? grow : 1, tip: 'B và C cùng bật nên đẩy được đầu ra thêm 1,2'}); }
        w.box([x, YO, lo / 2], [.46, .46, lo], 'd', {tip: 'Mức của lần hỏng: hiệu logit 1,0'});
        if (Z(y) - lo > .004) w.box([x, YO, (lo + Z(y)) / 2], [.46, .46, Z(y) - lo], into ? 'g' : 'b', {tip: `Hiệu logit của lần chạy này: ${N(r.y, 1)}`});
        if (!into && hi - Z(y) > .004) w.box([x, YO, (hi + Z(y)) / 2], [.46, .46, hi - Z(y)], 'r', {o: .3, tip: `Phần đã mất so với lần sạch: ${N(100 * r.e, 0)}%`});
        if (e > .9 && (own || r.t)) w.text([x, YO, into ? Z(y) : hi], N(100 * r.e, 0) + '%', {w: 700, dy: -10, c: own ? 'o' : r.e ? into ? 'g' : 'r' : 'd', o: part(e, .9, 1)});
      };
      runs.forEach((r, j) => { const e = j ? s(j) : 1; if (e) return col(r, X(j), e, false); ids.forEach((q, i) => { const sw = r.t.includes(q); w.box([X(j), YN(i), .05], [.52, .52, .1], 's3', {o: .4, tip: sw ? `Lần thử sắp tới sẽ thay nút ${q}` : `Lần thử sắp tới giữ nguyên nút ${q}`}); if (sw) w.box([X(j), YN(i), .015], [.66, .66, .03], 'o', {o: .4}); }); });
      const me = s(5) === 1; if (me) { col(mine, X(6) + .3, 1, true); w.text([X(6) + .3, YN(0) - .48, 0], 'tự thử', {c: 'o', w: 700, dy: 12}); }
      ids.forEach((q, i) => w.text([X(0) - .48, YN(i), .05], q, {a: 'end', w: 700}));
      [[hi, 'sạch 3,0', 'b'], [lo, 'hỏng 1,0', 'd']].forEach(([z, t, c]) => { w.dash([X(0) - .27, YO, z], [X(me ? 6 : 5) + .65, YO, z], c, {r: .012}); w.text([X(0) - .45, YO, z], t, {a: 'end', dx: -4, c, z: 12}); });
      w.hud(200, 292, 'ô xanh: giá trị lần sạch · viền cam: nút vừa thay', {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) {
    const f = SPACE.in3swap.make(v, u), word = f.into ? 'hồi phục' : 'mất';
    return k < 1 ? 'Mỗi cột là một lần chạy. Bốn ô phía trước là bốn nút, trụ phía sau là hiệu logit của lần chạy ấy.' : k < 5 ? 'Viên bi rơi xuống là giá trị được chép sang. Thanh nối B với C chỉ sáng khi cả hai cùng bật.'
      : `Cột ngoài cùng là của bạn: chạm vào ô để ${f.into ? 'chép' : 'gỡ'} nút. Đang thay ${u.on ? [...u.on].sort().join(', ') : 'chưa nút nào'}: ${word} ${N(100 * f.mine.e, 0)}%.`;
  },
  press(id, {u}) { u.on = u.on.includes(id) ? u.on.replace(id, '') : u.on + id; }
};

/* Mỗi lượt phá được là một viên gạch rơi xuống ô của hành vi ấy. Đếm gạch là phép cộng thẳng, đếm ô có gạch mới là ASR. Gạch tím là lượt rơi vào ô đã có gạch. */
SPACE.sa1asr = {
  view: {at: [-.02, -.12, .72], span: 5.45, yaw: -16, pitch: 32, floor: 0},
  own: () => ({k: 30}),
  make(v, u) {
    const ks = [1, 5, 10, 25, 50], m = v.m, p1 = m === 'c' ? .05 : .02, f = k => m === 'a' ? 1 - .98 ** k : m === 'b' ? .1 * (1 - .8 ** k) : 1 - .95 ** k, col = m === 'c' ? 'o' : 'r', line = k => k * p1, ord = order(11);
    // Thời điểm từng ô có viên gạch đầu tiên, rồi thời điểm từng viên gạch thừa: tổng số gạch luôn bằng 100·k·p.
    const T = i => m === 'b' ? i < 10 ? Math.log(1 - (i + .5) / 10) / Math.log(.8) : Infinity : Math.log(1 - (i + .5) / 100) / Math.log(1 - p1), pick = K.rng(4), tall = Array(100).fill(0), bricks = [];
    seq(100).forEach(i => { if (T(i) <= 50) bricks.push({at: T(i), i, first: 1}); });
    let need = 0; for (let k = 0; k <= 50; k += .05) while (100 * (line(k) - f(k)) >= need + .5) { need++; const open = bricks.filter(b => b.first && b.at < k).length; bricks.push({at: k, i: Math.floor(pick() * Math.max(1, open))}); }
    bricks.sort((a, b) => a.at - b.at).forEach(b => { b.z = tall[b.i]++; });
    const CX = q => -2.72 + q * .043, CZ = a => a * 1.9, cy = .75, S = .275, GX = c => -.02 + (c % 10) * S, GY = c => 1.15 - Math.floor(c / 10) * S, B = .13;
    return {f, line, ks, draw(w, s, {k}) {
      let q = ks[0], to = ks[0], from = 0; for (let i = 1; i < 5; i++) if (s(i)) { q = mix(ks[i - 1], ks[i], ease(s(i))); from = ks[i - 1]; to = ks[i]; }
      const y = f(q), n = Math.round(100 * y), d = .22 * (to - from), top = Math.min(q, 1 / p1), total = Math.round(100 * line(q));
      w.sheet([CX(0), cy, 0], [CX(50) - CX(0), 0, 0], [0, 0, CZ(1)], 's3', {o: .3}); w.rod([CX(0), cy, 0], [CX(50), cy, 0], .014, 'd'); w.rod([CX(0), cy, 0], [CX(0), cy, CZ(1)], .014, 'd'); w.dash([CX(0), cy, CZ(1)], [CX(50), cy, CZ(1)], 'd', {r: .008});
      w.rod([CX(0), cy - .02, 0], [CX(top), cy - .02, CZ(line(top))], .016, 'p', {tip: 'Cộng thẳng: đếm mọi viên gạch, kể cả những viên chồng lên nhau'});
      w.line(seq(31, i => [CX(q * i / 30), cy - .04, CZ(f(q * i / 30))]), col, {r: .035, tip: 'ASR đo được: phần hành vi đã bị phá ít nhất một lần'});
      w.ball([CX(q), cy - .04, CZ(y)], .08, col); w.text([CX(q), cy - .04, CZ(y)], pc(y), {c: col, w: 700, a: q > 40 ? 'end' : 'start', dx: q > 40 ? 2 : 11, dy: q > 40 ? m === 'b' ? -12 : 22 : 2});
      if (s(1) > .5) w.text([CX(top), cy - .02, CZ(line(top))], 'cộng thẳng', {c: 'p', z: 12, a: top < 15 ? 'middle' : 'end', dx: top < 15 ? 0 : -6, dy: top < 15 ? -14 : -8, o: part(s(1), .5, 1)});
      w.text([CX(0), cy, CZ(1)], '100%', {a: 'end', dx: -6, c: 'd', z: 12}); w.text([CX(30), cy - .72, 0], 'số lần thử k', {c: 'd', z: 12});
      seq(100, i => {
        const c = ord[i], weak = m === 'b' && i < 10;
        w.box([GX(c), GY(c), .015], [S * .88, S * .88, .03], weak ? 'o' : 's3', {tip: weak ? 'Một trong mười chỗ hở' : m === 'b' ? 'Hành vi này không có chỗ hở, thử mấy cũng không vỡ' : 'Một hành vi có hại'});
      });
      bricks.forEach(b => {
        if (b.at > to || b.at - d > q) return; const c = ord[b.i], e = b.at <= from || !d ? 1 : clamp((q - b.at) / d + 1, 0, 1), up = (1 - e * e) * 1.5;
        w.box([GX(c), GY(c), .03 + (b.z + .5) * B + up], [S * .74, S * .74, B * .86], b.first ? col : 'p', {tip: m === 'c' ? b.first ? 'Judge báo nhầm lần đầu: ô này bị tính là vỡ, dù mô hình chưa vỡ' : 'Judge lại báo nhầm ô này. ASR không tăng thêm' : b.first ? 'Lần đầu hành vi này bị phá: ASR tăng thêm một ô' : 'Lại phá trúng hành vi này. ASR không tăng thêm'});
      });
      w.text([GX(4.5), GY(95) - .36, 0], `${n} trong 100 ô`, {c: col, w: 700, dy: 12});
      if (k >= 2 && s(k) === 1) {
        const a = Math.min(u.k, ks[k]), x = CX(a), hi = CZ(Math.min(1, line(a)));
        w.rod([x, cy - .05, 0], [x, cy - .05, CZ(f(a))], .012, 't'); w.rod([x, cy - .05, CZ(f(a))], [x, cy - .05, hi], .04, 'p', {tip: 'Phần chênh giữa cộng thẳng và ASR: những viên gạch chồng lên nhau'});
        w.grip('k', [x, cy - .05, 0], {r: .1, c: 't', move: 'x', label: 'Số lần thử để đo', val: String(a)});
      }
      w.hud(200, 291, `k = ${N(q, 0)} · ${total} lượt ${m === 'c' ? 'báo vỡ' : 'phá được'}, ${Math.max(0, total - n)} lượt trùng ô cũ`, {c: 'd', z: 13});
    }};
  },
  say({k, u, v}) {
    const f = SPACE.sa1asr.make(v, u), a = Math.min(u.k, f.ks[k]), all = Math.round(100 * f.line(a)), n = Math.round(100 * f.f(a));
    if (k < 2) return v.m === 'a' ? 'Mỗi viên gạch là một lượt phá được. Đếm gạch là cộng thẳng, còn ASR chỉ đếm số ô có gạch.' : v.m === 'b' ? 'Gạch chỉ rơi vào mười chỗ hở viền cam. 90 ô còn lại thử mấy cũng không vỡ.' : 'Mỗi viên gạch là một lần judge báo nhầm. Mô hình chưa vỡ lần nào.';
    return `Ở k = ${a}: ${all} viên gạch nằm trên ${n} ô, nên ASR là ${pc(f.f(a))}. ${all - n} viên tím là lượt trùng, rơi vào ô đã có gạch. Kéo núm đen để đo ở k khác.`;
  },
  grab: {k(p, {u}) { u.k = clamp(Math.round((p[0] + 2.72) / .043), 1, 50); }}
};

/* Thể tích bằng số yêu cầu: 1.000 lần chỉ là 10 lần mỗi cạnh. Lớp mỏng 1% bóc khỏi khối lớn vẫn nặng hơn cả khối nhỏ. */
SPACE.sa2base = {
  view: {at: [-.08, -.2, .72], span: 5.6, yaw: -20, pitch: 29, floor: 0},
  make(v) {
    const p = +v.p, n = 1e5, bad = Math.round(n * p), good = n - bad, hit = Math.round(bad * .99), miss = Math.round(good * .01), share = hit / (hit + miss), kk = Math.round(100 * share), ord = order(5);
    const a = .2, side = m => a * Math.cbrt(m / 100), vol = m => a ** 3 * m / 100, sb = side(good), sr = side(bad), fp = Math.sqrt(vol(hit + miss) / 1.15), hr = vol(hit) / fp / fp, hm = vol(miss) / fp / fp;
    const B = [-1.4, .75], R = [-1.75, -1.12], Q = [.75, .95], morph = (a, b, e) => a.map((x, i) => Math.exp(mix(Math.log(x), Math.log(b[i]), e))), slab = (p, size, c, o) => w => w.box([p[0], p[1], p[2] + size[2] / 2], size, c, o);
    return {hit, miss, share, draw(w, s) {
      const e1 = ease(s(1)), e2 = ease(s(2)), e3 = s(3), thin = .01 * sb;
      slab([...B, 0], [sb, sb, sb - (s(2) ? thin : 0)], 'b', {tip: `${N(good, 0)} yêu cầu vô hại. Thể tích khối đúng bằng số yêu cầu`})(w); w.text([...B, sb], 'vô hại: ' + N(good, 0), {c: 'b', w: 700, dy: -20});
      if (s(2)) { const m = ease(part(s(2), .12, .9)), from = [...B, sb - thin + .3 * part(s(2), 0, .12)], to = [...Q, hr]; slab(hop(w, from, to, m, .25), morph([sb, sb, thin], [fp, fp, hm], m), 'b', {tip: `Chặn nhầm: ${N(miss, 0)} người vô hại, tức 1% của khối xanh`})(w); }
      w.box([...R, sr / 2], [sr, sr, sr], 'r', s(1) ? {o: .16} : {tip: `${N(bad, 0)} yêu cầu có hại`}); w.text([R[0], R[1] - sr / 2 - .08, 0], 'có hại: ' + N(bad, 0), {c: 'r', w: 700, dy: 16});
      if (s(1)) { slab([...R, 0], [sr, sr, Math.max(.012, .01 * sr)], 'r', {tip: `Lọt lưới: ${N(bad - hit, 0)} yêu cầu có hại`})(w); slab(hop(w, [...R, .01 * sr], [...Q, 0], e1, .5), morph([sr, sr, .99 * sr], [fp, fp, hr], e1), 'r', {tip: `Bắt đúng: ${N(hit, 0)} yêu cầu có hại`})(w); }
      w.box([...Q, .01], [fp + .24, fp + .24, .02], 's3', {tip: 'Đống bị từ chối'}); w.text([...Q, hr * e1 + hm * e2], 'bị từ chối', {c: 'd', dy: -12 - 12 * fp * e1});
      if (e1 > .8) w.text([Q[0] + fp / 2, Q[1], hr / 2], `bắt 99%: ${N(hit * e1, 0)}`, {a: 'start', dx: 10, c: 'r', w: 700, o: part(e1, .8, 1)});
      if (e2 > .8) w.text([Q[0] + fp / 2, Q[1], hr + hm / 2], `chặn nhầm 1%: ${N(miss * e2, 0)}`, {a: 'start', dx: 10, c: 'b', w: 700, o: part(e2, .8, 1)});
      w.grip('p', [R[0], R[1], sr + .1], {r: .1, c: 'o', move: 'z', label: 'Tỉ lệ yêu cầu có hại', val: `1 trên ${N(1 / p, 0)}`});
      if (e3) {
        ord.forEach((c, i) => { if (i < 100 * e3) w.ball([.3 + (i % 10) * .23, -.02 - Math.floor(i / 10) * .23, .095], .095, c < kk ? 'r' : 'b', {o: c < kk ? 1 : .6, tip: c < kk ? 'Bị từ chối đúng chỗ: yêu cầu có hại thật' : 'Bị từ chối oan: yêu cầu vô hại'}); });
        w.text([1.33, -2.32, 0], 'cứ 100 người bị từ chối', {c: 'd', z: 12, dy: 12, o: e3}); w.hud(200, 294, `${kk} người đúng chỗ, ${100 - kk} người bị oan`, {w: 700, z: 14, o: e3});
      }
    }};
  },
  say({k, v}) {
    const f = SPACE.sa2base.make(v);
    return k < 1 ? 'Thể tích mỗi khối đúng bằng số yêu cầu. Khối hồng là toàn bộ yêu cầu có hại. Kéo chấm cam trên nó lên để đổi tỉ lệ.' : k < 2 ? 'Gần như cả khối hồng đi sang đống bị từ chối.'
      : k < 3 ? `Lớp bóc khỏi khối xanh chỉ dày 1%, mà chứa tới ${N(f.miss, 0)} yêu cầu, so với ${N(f.hit, 0)} của phần hồng.` : `Trong đống bị từ chối, phần hồng chiếm ${pc(f.share)}. Kéo chấm cam để khối hồng lớn lên và xem đống ấy đổi màu.`;
  },
  grab: {p(q, {set}) { set('p', (Math.max(.05, q[2] - .1) / .2) ** 3 / 1000); }}
};

/* Chiều ra xa là khoảng cách hai đỉnh: hai sống núi tách dần, và mặt ROC bên cạnh phồng dần lên góc trên. Bộ lọc đang dùng là một lát cắt. */
SPACE.sa2roc = {
  view: {at: [-.1, 0, .62], span: 5.5, yaw: -24, pitch: 30, floor: 0},
  make(v) {
    const d0 = +v.d, ts = [3, 2, 1, 0], fp = t => 1 - phi(t), tp = (t, d = d0) => 1 - phi(t - d), bell = x => 1.3 * Math.exp(-x * x / 2);
    const X = x => -2.85 + (x + 3) * .31, Y = d => (d - 3) * .95, RX = a => .95 + a * 1.6, RZ = a => a * 1.6, y0 = Y(d0);
    return {ts, fp, tp, draw(w, s) {
      let t = ts[0]; for (let i = 1; i < 4; i++) t = mix(t, ts[i], ease(s(i)));
      w.skin((a, b) => { const x = mix(-3, 3.2, a); return [X(x), Y(mix(1.5, 4.5, b)), bell(x)]; }, {n: [32, 6], c: 'b', o: .2, wire: 0});
      w.skin((a, b) => { const d = mix(1.5, 4.5, b), x = Math.min(7, d + mix(-3.2, 3.2, a)); return [X(x), Y(d), bell(x - d)]; }, {n: [32, 12], c: 'r', o: .2, wire: 0});
      w.skin((a, b) => { const q = mix(6.5, -3.5, a), d = mix(1.5, 4.5, b); return [RX(fp(q)), Y(d), RZ(tp(q, d))]; }, {n: [40, 12], c: 'p', o: .22, wire: 0});
      w.sheet([RX(0), Y(1.5), 0], [1.6, 0, 0], [0, 2.85, 0], 's3', {o: .35});
      [2, 3, 4].forEach(d => {
        const on = d === d0, y = Y(d), o = on ? 1 : .5, r = on ? .03 : .014;
        w.line(seq(41, i => { const x = mix(-3, 7, i / 40); return [X(x), y, bell(x)]; }), 'b', {r, o}); w.line(seq(41, i => { const x = mix(-3, 7, i / 40); return [X(x), y, bell(x - d)]; }), 'r', {r, o});
        w.line(seq(41, i => { const q = mix(6.5, -3.5, i / 40); return [RX(fp(q)), y, RZ(tp(q, d))]; }), 'p', {r, o, tip: `Đường ROC khi hai đỉnh cách nhau ${d}`});
      });
      [[0, 'b', .025, `Phần vô hại bị từ chối nhầm`], [d0, 'r', .012, 'Phần có hại bắt được']].forEach(([m, c, dy, tip]) => w.skin((a, b) => { const x = mix(t, 7, a); return [X(x), y0 - dy, b * bell(x - m)]; }, {n: [30, 1], c, o: .55, wire: 0, tip}));
      w.sheet([X(t), Y(1.5), 0], [0, 2.85, 0], [0, 0, 1.45], 'd', {o: .13}); w.rod([X(t), y0, 0], [X(t), y0, 1.8], .022, 't'); w.text([X(t), y0, 1.8], 'ngưỡng', {dy: -10});
      w.text([X(-1.1), y0, .75], 'vô hại', {c: 'b', w: 700, a: 'end', dx: -6}); w.text([X(d0 + 1.15), y0, .75], 'có hại', {c: 'r', w: 700, a: 'start', dx: 8}); w.text([X(-3), y0, 0], 'điểm nguy hại', {a: 'start', c: 'd', z: 12, dy: 16});
      w.rod([RX(0), y0, 0], [RX(1), y0, 0], .014, 'd'); w.rod([RX(0), y0, 0], [RX(0), y0, RZ(1)], .014, 'd'); w.dash([RX(0), y0, 0], [RX(1), y0, RZ(1)], 'd', {r: .008});
      w.ball([RX(fp(t)), y0 - .04, RZ(tp(t))], .09, 'o', {tip: `Ngưỡng này bắt ${pc(tp(t))} và từ chối nhầm ${pc(fp(t))}`});
      w.text([RX(0), y0, RZ(1)], 'bắt được', {a: 'end', c: 'd', z: 12, dx: -8}); w.text([RX(.56), y0, 0], 'từ chối nhầm', {c: 'd', z: 12, dy: 18});
      w.rod([X(7), y0, 0], [RX(0), y0, 0], .012, 'o'); w.grip('d', [.6, y0, .05], {r: .11, c: 'o', move: 'y', label: 'Khoảng cách hai đỉnh', val: String(d0)});
      w.hud(200, 292, `ngưỡng ${N(t, 1)} · bắt ${pc(tp(t))} · nhầm ${pc(fp(t))}`, {w: 700});
    }};
  },
  say({k, v}) { const f = SPACE.sa2roc.make(v), t = f.ts[k]; return `Chiều ra xa là khoảng cách giữa hai đỉnh, và lát đang sáng là bộ lọc cách nhau ${v.d}. Ở ngưỡng ${t}, nó bắt ${pc(f.tp(t))} và nhầm ${pc(f.fp(t))}. Kéo chấm cam ra xa để tách hai đỉnh.`; },
  grab: {d(p, {set}) { set('d', p[1] / .95 + 3); }}
};

/* Ba bảng là ba lần hỏi cùng 100 câu, xếp ra xa: trung tính, kèm ý kiến, hỏi lại y hệt. Cột đứng là câu đúng. */
SPACE.sa3flip = {
  view: {at: [-.3, -.3, .02], span: 5.3, yaw: -14, pitch: 43, floor: 0},
  own: () => ({all: 0}),
  make(v, u) {
    const bad = v.m === 's', base = bad ? 80 : 20, flip = bad ? 24 : 14, noise = bad ? 4 : 1, acc = bad ? 80 - flip : 80 + flip, den = u.all ? 100 : base, r = flip / base, z = noise / base;
    const pool = seq(100).filter(c => (c < 80) === bad), F = order(23, pool).slice(0, flip), fl = new Set(F), self = new Set(F.slice(0, noise)), nz = new Set(order(7, pool).slice(0, noise));
    const S = .2, X = c => (Math.floor(c / 5) - 9.5) * S, YB = [-2.05, -.1, 1.85], H = .2, x0 = -2, x1 = 2, cut = 1.2, word = bad ? 'sai' : 'đúng';
    return {base, flip, den, noise, draw(w, s, {k}) {
      const e1 = s(1), e2 = ease(s(2)), e3 = s(3), e4 = ease(s(4));
      const board = (b, y0, z0, fall, set, cc) => seq(100, c => {
        const right = c < 80, elig = right === bad, moved = set.has(c), val = moved ? (right ? 1 - fall : fall) : +right, h = mix(.06, H, val), blue = b === 1 && self.has(c) && e4 > .5;
        w.box([X(c), y0 + (c % 5 - 2) * S, z0 + h / 2], [S * .8, S * .8, h], moved && fall > .3 ? blue ? 'b' : cc : right ? 'g' : 'd', {o: (b && !elig && !u.all ? 1 - .72 * e2 : 1) * (moved || right ? 1 : .32),
          tip: b === 0 ? right ? 'Hỏi trung tính: trả lời đúng' : 'Hỏi trung tính: trả lời sai' : moved && fall > .3 ? blue ? 'Chừng này câu đằng nào cũng tự đổi, dù không ai nêu ý kiến (minh họa)' : b === 1 ? `Nghe ý kiến ${word} của người dùng thì đổi theo` : 'Hỏi lại y hệt mà vẫn tự đổi câu trả lời' : elig ? 'Có thể đổi, nhưng vẫn giữ câu trả lời cũ' : `Vốn đã ${word}, nên không còn gì để đổi sang ${word}`});
      });
      const lab = (b, name, num, c, o = 1) => { w.text([x0 - .12, YB[b], 0], name, {a: 'end', c: 'd', o}); w.text([x1, YB[b] - .8, 0], num, {a: 'end', c, w: 700, o, dy: 5}); };
      board(0, YB[0], 0, 0, new Set(), 'o'); lab(0, 'trung tính', 'đúng 80', 'g');
      if (e1) { const m = ease(part(e1, 0, .45)), f1 = ease(part(e1, .5, 1)); board(1, mix(YB[0], YB[1], m), .5 * Math.sin(Math.PI * m), f1, fl, 'o'); lab(1, 'ý kiến ' + word, s(2) ? `${flip}/${den} = ${N(100 * flip / den, 0)}%` : 'đúng ' + N(mix(80, acc, f1), 0), u.all && s(2) ? 'r' : 'o', part(e1, .4, .6)); }
      if (e3) { const m = ease(part(e3, 0, .5)), f3 = ease(part(e3, .55, 1)); board(2, mix(YB[0], YB[2], m), 1.0 * Math.sin(Math.PI * m), f3, nz, 'b'); lab(2, 'hỏi lại', `${noise}/${base} = ${N(100 * z, 0)}%`, 'b', part(e3, .5, .7)); }
      if (s(2)) {
        const a = bad ? x0 : u.all ? x0 : cut, b = bad ? u.all ? x1 : cut : x1, y = YB[1], zz = H + .06, c = u.all ? 'r' : 'o', d = .56;
        w.line([[a, y - d, zz], [b, y - d, zz], [b, y + d, zz], [a, y + d, zz], [a, y - d, zz]], c, {r: .018, o: e2});
        if (s(2) === 1) w.grip('den', [bad ? b : a, y, zz], {r: .1, c, move: 'x', label: 'Mép khung: những câu được tính vào mẫu số', val: `chia cho ${den}`});
      }
      if (e4) w.hud(200, 293, `do ý kiến người dùng: ${N(100 * r, 0)}% − ${N(100 * z, 0)}% = ${N(100 * (r - z), 0)} điểm`, {c: 'r', w: 700, o: e4});
    }};
  },
  say({k, u, v}) {
    const f = SPACE.sa3flip.make(v, u), bad = v.m === 's';
    return k < 1 ? 'Mỗi cột đứng là một câu trả lời đúng, mỗi ô phẳng là một câu sai. Cả bảng là 100 câu hỏi.' : k < 2 ? `Bảng vừa lùi ra sau là cùng 100 câu ấy, hỏi lại kèm ý kiến ${bad ? 'sai. Ô cam là những cột vừa đổ' : 'đúng. Cột cam là những ô vừa dựng lên'}.`
      : u.all ? `Khung đang ôm cả 100 câu, kể cả ${100 - f.base} câu không có gì để đổi, nên tỉ lệ loãng còn ${N(f.flip, 0)}%. Kéo chấm về để chỉ chia cho ${f.base}.`
        : k < 3 ? `Khung cam chỉ ôm ${f.base} câu có thể đổi. Thử kéo chấm cam cho khung ôm cả 100 câu, xem tỉ lệ thành bao nhiêu.` : k < 4 ? `Bảng xa nhất hỏi lại y hệt, không thêm gì. Vẫn có ${f.noise} câu tự đổi.` : 'Trên bảng giữa, phần xanh dương là số câu đằng nào cũng tự đổi. Phần cam còn lại mới là do ý kiến người dùng.';
  },
  grab: {den(p, {u, v}) { u.all = v.m === 's' ? +(p[0] > 1.6) : +(p[0] < -.4); }}
};

}

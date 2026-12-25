{ const K = ANIM_V5.kit;
/* Quyết định, dòng họ mô hình, kho lưu trữ, bản sao của bản sao, địa hình phần thưởng, ngân sách đếm được. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* 100 khả năng đứng thành sân: tốt ở phía sau nhô lên 10, xấu ở phía trước tụt xuống 12. Thí nghiệm tách sân làm hai. */
SPACE.evtree = {
  view: {at: [.42, 0, -.24], span: 5.2, yaw: -13, pitch: 26},
  own: () => ({s: 8, f: 1}),
  make(v, u) {
    const S = .34, H = .105, pg = 6 * u.s, pb = 4 * u.f, P = pg + pb, eP = 10 * pg - 12 * pb, eF = 10 * (60 - pg) - 12 * (40 - pb), dP = eP > 0, dF = eF > 0, V = (Math.max(0, eP) + Math.max(0, eF)) / 100, gain = V - 1.2, act = d => d ? 'triển khai' : 'giữ bản cũ', same = dP && dF;
    return {
      same, gain,
      caps: ['Ta tin 60% là mô hình mới tốt. Nếu đúng thì lợi 10, nếu sai thì thiệt 12.', 'Quyết định ngay: kỳ vọng là $0{,}6\\times10-0{,}4\\times12=1{,}2$.', `Nếu chạy thí nghiệm, ${P}% khả năng nó báo đạt và ${100 - P}% báo không đạt.`,
        `Báo đạt thì ta tin ${N(100 * pg / P, 0)}% và ${act(dP)}. Báo không đạt thì ta ${dF ? 'vẫn' : 'chỉ còn'} tin ${N(100 * (60 - pg) / (100 - P), 0)}% và ${dF && dP ? 'cũng ' : ''}${act(dF)}.`,
        gain > 1e-9 ? `Có thí nghiệm, kỳ vọng là ${N(V)}. Trừ đi 1,2 còn $${NM(gain)}$: đó là giá tối đa nên trả.` : 'Có thí nghiệm, kỳ vọng vẫn là 1,2, vì báo gì ta cũng triển khai. Thí nghiệm này đáng $0$.'],
      draw(w, s) {
        const a = ease(s(1)), g = .62 * ease(s(2)), c = ease(s(3)), d = ease(s(4)), yb = r => (r - 4.5) * S + (r > 3 ? .1 : -.1), gx = 2.72;
        seq(10, r => seq(10, j => {
          const good = r > 3, pass = j < (good ? u.s : u.f), go = pass ? dP : dF, x = (j - 4.5) * S + (s(2) ? (pass ? -g : g) / 2 : 0), h = (good ? 10 : -12) * H * (go ? 1 : 1 - c), flat = !go && c > .5;
          w.box([x, yb(r), 0], [S * .92, S * .92, .035], s(2) ? pass ? 'b' : 'd' : 's3', {o: s(2) ? mix(.4, .8, s(2)) : 1});
          if (Math.abs(h) > .02) w.box([x, yb(r), h / 2], [S * .74, S * .74, Math.abs(h)], good ? 'g' : 'r', {tip: `${good ? 'Mô hình tốt thật: lợi 10' : 'Mô hình tệ: thiệt 12'}${s(2) === 1 ? `, thí nghiệm báo ${pass ? 'đạt' : 'không đạt'}` : ''}`});
          else if (flat) w.box([x, yb(r), .035], [S * .74, S * .74, .04], good ? 'g' : 'r', {o: .55, tip: `Giữ bản cũ nên ${good ? 'lỡ mất phần lợi 10' : 'tránh được phần thiệt 12'}`});
        }));
        if (!s(1)) { w.text([-1.7, yb(9), 10 * H], '60 khả năng tốt', {c: 'g', w: 700, a: 'start', dy: -14}); w.text([-1.7, yb(0), -12 * H], '40 khả năng xấu', {c: 'r', w: 700, a: 'start', dy: 14}); }
        if (a) {
          const z = 1.2 * H; w.box([gx, 0, 0], [.7, .7, .02], 's3', {o: a}); w.box([gx, 0, z * a / 2], [.44, .44, z * a], 'o', {tip: 'Làm ngay: trung bình của 100 khả năng là $1{,}2$'}); w.text([gx, 0, 0], 'làm ngay 1,2', {c: 'o', w: 700, dy: 22, o: a});
          if (d && gain > 1e-9) w.box([gx, 0, z + gain * H * d / 2], [.44, .44, gain * H * d], 'g', {tip: `Phần lợi thêm nhờ có thí nghiệm: $${NM(gain)}$`});
          if (d) w.text([gx, 0, z + gain * H * d], gain > 1e-9 ? '+' + N(gain) : '+0', {c: gain > 1e-9 ? 'g' : 'r', w: 700, z: 16, dy: -14, o: d});
        }
        if (s(2) > .6) { const o = part(s(2), .6, 1); w.text([-1.7 - g / 2, yb(4), 10 * H], `báo đạt: ${P}`, {c: 'b', w: 700, a: 'start', dy: -34, dx: -8, o: s(3) ? 0 : o}); w.text([1.7 + g / 2, yb(0), -12 * H], `báo không đạt: ${100 - P}`, {c: 'd', w: 700, a: 'end', dy: 16, o: s(3) ? 0 : o}); }
        if (c > .5) { const o = part(c, .5, 1); w.text([-1.7 - g / 2, yb(4), 10 * H], `đạt: ${act(dP)}`, {c: 'b', w: 700, a: 'start', dy: -34, dx: -8, o}); w.text([1.7 + g / 2, yb(0), dF ? -12 * H : 0], `không đạt: ${act(dF)}`, {c: 'd', w: 700, a: 'end', dy: 18, o}); }
        if (s(2) === 1) { const x1 = (u.s - 5) * S, x2 = (u.f - 5) * S; w.line([[x1, yb(4) - .1, .03], [x1, yb(9) + .1, .03], [x1, yb(9) + .1, 10 * H + .12]], 'o', {r: .016}); w.rod([x2, yb(0) - .28, .03], [x2, yb(3) + .1, .03], .016, 'o'); w.grip('s', [x1, yb(9) + .1, 10 * H + .12], {r: .1, c: 'o', move: 'x', label: 'Chỗ cắt trong nhóm tốt', val: `${pg} trên 60 báo đạt`}); w.grip('f', [x2, yb(0) - .28, .06], {r: .1, c: 'o', move: 'x', label: 'Chỗ cắt trong nhóm xấu', val: `${pb} trên 40 báo đạt`}); }
      }};
  },
  say({k, u, v}) { const f = SPACE.evtree.make(v, u); return k < 2 ? 'Mỗi cột là một trong 100 khả năng. Cột xanh lá là phần lợi, cột đỏ là phần thiệt.' : k < 3 ? 'Hai chấm cam là chỗ thí nghiệm cắt từng nhóm. Cắt càng khéo thì hai bên càng thuần một màu.' : f.same ? 'Bên nào cũng triển khai, nên thí nghiệm không đổi được gì. Giá trị của nó là 0.' : 'Thử kéo hai chấm cam về gần nhau, cho tới khi báo gì ta cũng làm như nhau.'; },
  grab: {s(p, {u}) { u.s = clamp(Math.round(p[0] / .34 + 5), 1, 10); }, f(p, {u}) { u.f = clamp(Math.round(p[0] / .34 + 5), 0, 9); }}
};

/* Ba thành phần là ba chiều. Mỗi mô hình là một đỉnh, nên "khác nhau một thành phần" đúng là một cạnh của khối. */
SPACE.depgraph = {
  view: {at: [.08, 0, -.2], span: 4.3, yaw: -31, pitch: 23, floor: -1.2},
  own: () => ({pick: ['4', '1']}),
  make(v, u) {
    const nm = ['gốc', 'SFT', 'RL toán', 'RL code', 'cuối'], full = ['mô hình gốc', 'bản SFT', 'teacher RL toán', 'teacher RL code', 'mô hình cuối'], C = [[0, 0, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], part3 = ['toán', 'code', 'SFT'], at = c => [(c[0] - .5) * 2.5, (c[1] - .5) * 2.2, (c[2] - .5) * 1.7];
    const E = [[3, 4, 1], [2, 4, 1], [1, 3, 2], [1, 2, 2], [0, 1, 3]], add = ['phần toán', 'phần code', 'phần code', 'phần toán', 'phần SFT'], born = [3, 2, 1, 1, 0];
    const [A, B] = u.pick.map(Number), diff = [0, 1, 2].filter(i => C[A][i] !== C[B][i]), n = diff.length;
    const way = () => { const lo = sum(C[A]) < sum(C[B]) ? A : B, hi = lo === A ? B : A; if (lo > 1 && hi < 4) return [C[lo], C[1], C[hi]]; const r = [C[lo]]; [2, 0, 1].filter(i => diff.includes(i)).forEach(i => { const q = [...r.at(-1)]; q[i] = C[hi][i]; r.push(q); }); return r; };
    return {
      n, diff, part3, A, B, full,
      draw(w, s, {k}) {
        const g = s(4), live = i => i === 4 || s(born[i]) === 1, both = live(A) && live(B);
        if (g) { [[1, 0, 0], [0, 1, 0], [1, 1, 0]].forEach(c => w.ball(at(c), .1, 'd', {o: .5 * g, tip: 'Mô hình này chưa ai huấn luyện, nên không có gì để so'})); [[[0, 0, 0], [1, 0, 0]], [[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], [[0, 1, 0], [1, 1, 0]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]]].forEach(([a, b]) => w.dash(at(a), at(b), 'd', {r: .012, o: .5 * g})); }
        E.forEach(([a, b, st], i) => { const t = ease(s(st)); if (t) w.rod(at(C[b]), w.lerp(at(C[b]), at(C[a]), t), g && i === 1 ? mix(.035, .06, g) : .035, g && i === 1 ? 'r' : 'd', {tip: i === 1 && g ? 'Báo cáo không ghi ngân sách huấn luyện của cạnh này' : `Cạnh này thêm ${add[i]}`}); });
        if (k > 1 && both && n) { const q = way().map(at); w.line(q.map(p => w.add(p, [0, 0, .1])), n === 1 ? 'g' : 'o', {r: .03}); }
        C.forEach((c, i) => {
          const o = i === 4 ? 1 : s(born[i]); if (!o) return; const p = at(c), me = k > 1 && both && (i === A || i === B);
          w.ball(p, .2 * mix(.4, 1, ease(o)), i === 4 ? 'g' : 'b', o === 1 ? {o, tap: String(i), label: `Chọn ${full[i]}`, tip: `${full[i][0].toUpperCase() + full[i].slice(1)}${sum(c) ? ': có ' + part3.filter((_, j) => c[j]).join(', ') : ': chưa có thành phần nào'}`} : {o});
          if (me) w.ring(p, .3, [0, 0, 1], n === 1 ? 'g' : 'o', {r: .025}); w.text(p, nm[i], {w: 700, dy: [0, -22, 24, -22, -22][i], dx: [22, -10, 4, 0, 0][i], a: i ? 'middle' : 'start', o});
        });
        if (g) w.text(w.lerp(at(C[2]), at(C[4]), .5), 'thiếu số liệu', {c: 'r', w: 700, a: 'start', dx: 8, dy: -12, o: g});
        if (!k) w.text(at(C[4]), '?', {c: 'd', w: 700, z: 22, dy: 46}); if (k > 1 && both && n) w.hud(200, 292, n === 1 ? 'khác 1 cạnh: biết công của ai' : `khác ${n} cạnh: chưa chia được công`, {c: n === 1 ? 'g' : 'o', w: 700});
      }};
  },
  say({k, u, v}) { const f = SPACE.depgraph.make(v, u); return k < 2 ? 'Ba chiều của khối là ba thứ được thêm vào: SFT, toán và code.' : k < 3 && u.pick.includes('0') ? 'Còn một tầng nữa ở phía dưới. Bấm bước tiếp để thấy mô hình gốc.' : f.n === 1 ? `Giữa ${f.full[f.A]} và ${f.full[f.B]} chỉ khác phần ${f.part3[f.diff[0]]}. Điểm chênh bao nhiêu là của phần đó.` : `Giữa ${f.full[f.A]} và ${f.full[f.B]} khác tới ${f.n} phần: ${f.diff.map(i => f.part3[i]).join(', ')}. Chạm hai quả cầu để chọn cặp khác.`; },
  press(id, {u}) { if (u.pick[1] !== id) u.pick = [u.pick[1], id]; }
};

/* Mỗi thế hệ lùi ra xa một hàng, chiều cao là điểm. Vạch cam quyết định bản nào còn được giữ. */
SPACE.archive = {
  view: ({v}) => v.m === 'g' ? {at: [.05, -.3, .6], span: 4.6, yaw: -20, pitch: 31, floor: 0} : {at: [.05, 0, .85], span: 5.1, yaw: -20, pitch: 30, floor: 0},
  make(v) {
    const g = v.m === 'g', H = .045, n = {o: [0, 0, 20], A: [-1.2, 1, 32], B: [1.2, 1, 26], a1: [-1.75, 2, 33], a2: [-.7, 2, 31], b1: [.7, 2, 38], b2: [1.75, 2, 30], c: [.7, 3, 50]}, par = {A: 'o', B: 'o', a1: 'A', a2: 'A', b1: 'B', b2: 'B', c: 'b1'};
    const st = g ? [['o'], ['A', 'B'], ['a1', 'a2'], []] : [['o'], ['A', 'B'], ['a1', 'a2'], ['b1', 'b2'], ['c']], kk = Object.fromEntries(st.flatMap((a, i) => a.map(x => [x, i]))), nm = {o: 'Bản gốc', A: 'Bản A', B: 'Bản B', a1: 'Con thứ nhất của A', a2: 'Con thứ hai của A', b1: 'Bản B1', b2: 'Bản B2', c: 'Con của B1'};
    const top = (x, z = n[x][2]) => [n[x][0], (n[x][1] - 1.5) * 1.12, z * H], hop = g ? ['o', 'A', 'a1', 'a1'] : ['o', 'A', 'a1', 'b1', 'c'];
    return {draw(w, s, {k}) {
      const best = Math.max(...Object.keys(kk).filter(x => !kk[x] || kk[x] < k || kk[x] === k && s(k) === 1).map(x => n[x][2]));
      Object.entries(n).forEach(([x, a]) => {
        const i = kk[x], p = top(x);
        if (i === undefined) { if (k === 3 && par[x] === 'B') { w.box([p[0], p[1], .2], [.54, .54, .4], 'd', {o: .3 * s(3), tip: 'Chưa ai mở nhánh này, nên không biết nó cao tới đâu'}); w.text([p[0], p[1], .4], '?', {c: 'd', w: 700, z: 16, dy: -10, o: s(3)}); w.dash(top('B'), [p[0], p[1], .4], 'd', {r: .012, o: .7 * s(3)}); } return; }
        const t = i ? s(i) : 1; if (!t) return; const h = a[2] * H * ease(part(t, .35, 1)), gone = g && x === 'B' ? ease(s(2)) : 0, up = a[2] === best && t === 1;
        if (par[x]) w.rod(top(par[x]), w.lerp(top(par[x]), [p[0], p[1], h], part(t, 0, .5)), .026, gone ? 'd' : 'b', {o: 1 - .5 * gone});
        if (h) { w.box([p[0], p[1], h / 2], [.54, .54, h], up ? 'g' : gone ? 'd' : 'b', {o: 1 - .55 * gone, tip: `${nm[x]}: ${a[2]} điểm${gone ? ', đã bị bỏ qua' : ''}`}); w.text([p[0], p[1] - .27, h], (x === 'A' || x === 'B' ? x + ' ' : '') + a[2], {w: 700, dy: 14, o: part(t, .7, 1)}); }
      });
      const P = trail(hop.map(x => w.add(top(x), [0, 0, .15])), s), q = P.at(-1), t = s(k); w.ball(w.add(q, [0, 0, k && hop[k] !== hop[k - 1] ? .55 * Math.sin(Math.PI * t) : 0]), .15, 'r', {tip: `Bản tốt nhất hiện có: ${best} điểm`});
      if (s(1)) { const z = (g ? 29 : 22) * H, y = top('A')[1], x0 = -2.15, o = k > 1 ? .14 : .4; w.sheet([x0, y - .42, z], [4.3, 0, 0], [0, .84, 0], 'o', {o: o * s(1)}); w.line([[x0, y - .42, z], [-x0, y - .42, z]], 'o', {r: .014, o: s(1)}); if (s(1) === 1) w.grip('cut', [-x0 + .06, y - .42, z], {r: .11, c: 'o', move: 'z', label: 'Vạch giữ lại', val: g ? 'chỉ giữ bản cao nhất' : 'giữ cả B'}); }
      w.hud(200, 290, `tốt nhất hiện có: ${best}`, {c: 'g', w: 700, z: 15});
    }};
  },
  say({k, v}) { return k < 1 ? 'Chấm đỏ đứng trên bản đang cao điểm nhất. Mỗi hàng lùi ra xa là một đời con.' : v.m === 'g' ? 'Vạch cam nằm trên đỉnh cột B nên B bị bỏ. Kéo vạch xuống thấp hơn 26 rồi xem tiếp.' : k < 3 ? 'Cột B thấp hơn A mà vẫn nằm trên vạch, nên còn được mở sau này.' : 'Đường lên đỉnh đi qua một chỗ từng thấp hơn. Giữ B lại thì mới đi được đường ấy.'; },
  grab: {cut(p, {set}) { set('m', p[2] > 26 * .045 ? 'g' : 'a'); }}
};

/* Thế hệ mới nhất đứng sát người xem, các thế hệ cũ trôi dần ra xa. Dãy đồi hẹp lại là đa dạng đang mất. */
SPACE.collapse = {
  view: {at: [.02, .9, .72], span: 5.75, yaw: -17, pitch: 29, floor: -.02},
  own: () => ({n: 20, seed: 9173}),
  make(v, u) {
    const r = K.rng(u.seed), gen = [0, 1, 5, 10, 20], n = u.n, m = [0], s2 = [1], smp = []; let pool = seq(n, () => K.gauss(r)); smp.push(pool);
    for (let g = 1; g <= 20; g++) { const mu = sum(pool) / pool.length, va = sum(pool.map(x => (x - mu) ** 2)) / pool.length; m.push(mu); s2.push(va); const nx = seq(n, () => mu + Math.sqrt(va) * K.gauss(r)); smp.push(nx); pool = v.m === 'r' ? nx : pool.concat(nx); }
    const at = (a, g) => { const i = Math.min(19, Math.floor(g)); return mix(a[i], a[i + 1], g - i); }, pdf = (x, a, b) => Math.exp(-((x - a) ** 2) / 2 / b) / Math.sqrt(2 * Math.PI * b), Z = (x, g) => Math.min(1.05, pdf(x, at(m, g), at(s2, g))) * 2.6, D = .17;
    return {
      s2,
      caps: gen.map(g => g ? `Thế hệ ${g} trong một lần chạy: trung bình $${NM(m[g])}$, phương sai $${NM(s2[g])}$.` : 'Dữ liệu thật có trung bình 0 và phương sai 1.'),
      draw(w, s, {k}) {
        const G = K.stage(gen.map(g => [g]), s)[0], xs = seq(61, i => -3 + i * .1), va = at(s2, G), mu = at(m, G), t = s(k);
        if (G > .02) w.surf((x, y) => Z(x, Math.max(0, G - y / D)), {x: [-3, 3], y: [0, G * D], n: [48, Math.max(2, Math.round(G * 1.6))], c: 'b', c2: 'p', lo: 0, hi: 2, o: .92, wire: 4});
        w.skin((a, b) => [mix(-3, 3, a), -.012, b * Z(mix(-3, 3, a), G)], {n: [48, 1], c: 'b', o: .45, wire: 0}); w.line(xs.map(x => [x, -.02, Z(x, G)]), 'b', {r: .03});
        w.line(xs.map(x => [x, -.05, pdf(x, 0, 1) * 2.6]), 't', {r: .014, da: 1});
        const sd = Math.sqrt(va); w.rod([mu - sd, -.2, .02], [mu + sd, -.2, .02], .035, 'o', {tip: `Bề rộng của thế hệ này: độ lệch chuẩn $${NM(sd)}$`});
        smp[gen[k]].forEach((x, i) => { if (Math.abs(x) > 3.2) return; const f = ease(part(t, .45 + .3 * i / n, .7 + .3 * i / n)), z = mix(Z(x, G) + .1, .05, f * f); if (k && t < .4) return; w.ball([x, mix(-.05, -.42, f), z], .05, 'o', {tip: `Một mẫu do ${gen[k] ? `thế hệ ${gen[k]} viết` : 'dữ liệu thật cho'}: $${NM(x)}$`}); });
        if (G > 6) w.text([-3, G * D, 0], 'đời đầu', {c: 'd', z: 12, a: 'start', dy: -8}); w.text([3, 0, 0], k ? `thế hệ ${N(G, 0)}` : 'dữ liệu thật', {c: 'b', w: 700, a: 'end', dx: 2, dy: 18});
        const X = q => -2 + (q - 8) / 52 * 3; w.rod([X(8), -.95, 0], [X(60), -.95, 0], .016, 'd'); w.grip('n', [X(n), -.95, .02], {r: .1, c: 'o', move: 'x', label: 'Số mẫu mỗi thế hệ', val: N(n)}); w.text([X(n), -.95, 0], `${n} mẫu mỗi đời`, {c: 'o', w: 700, dy: 18, z: 12});
        w.text([2.5, -1.2, 0], 'chạy lại', {c: 'p', w: 700, z: 12, dy: 18}); w.box([2.5, -1.2, .16], [.32, .32, .32], 'p', {spin: .5, tap: 'again', label: 'Chạy lại với may rủi khác', tip: 'Chạm để chạy lại với may rủi khác'}); w.hud(200, 24, 'nét đứt: dữ liệu thật', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const f = SPACE.collapse.make(v, u); return k < 1 ? 'Mỗi chấm cam là một mẫu. Thế hệ sau chỉ được học từ các chấm này.' : k < 4 ? 'Chạm khối tím để chạy lại với may rủi khác, hoặc kéo chấm cam để đổi số mẫu.' : v.m === 'r' ? `Lần này còn $${NM(f.s2[20])}$. Lấy trung bình rất nhiều lần chạy thì còn $(1-1/${u.n})^{20}\\approx${NM((1 - 1 / u.n) ** 20)}$.` : `Lần này còn $${NM(f.s2[20])}$. Dữ liệu cũ ở lại trong kho nên mỗi đời mới chỉ kéo lệch một chút.`; },
  press(id, {u}) { u.seed += 101; },
  grab: {n(p, {u}) { u.n = clamp(Math.round((p[0] + 2) / 3 * 13) * 4 + 8, 8, 60); }}
};

/* Mặt đất là độ khó của đề và số lần thử, chiều cao là phần thưởng của người ra đề. */
SPACE.propose = {
  view: {at: [.05, 0, .72], span: 5.35, yaw: -25, pitch: 30, floor: -.02},
  make(v) {
    const g = +v.g, f = (p, G) => (1 - p) - (1 - p) ** G, best = G => 1 - G ** (-1 / (G - 1)), b = best(g), X = p => (p - .5) * 4.4, Y = G => (Math.log2(G) - 3.5) * .62, H = 2;
    return {draw(w, s, {k}) {
      const p = K.stage([.9, .5, b, .02].map(a => [a]), s)[0], left = k === 3 ? mix(b, 0, s(3)) : p, z = (q, G) => f(q, G) * H, P = [X(p), Y(g), z(p, g)];
      w.grid({x: [X(0), X(1)], y: [Y(2), Y(64)], step: .4425, z: -.01});
      w.surf((x, y) => z(clamp(x / 4.4 + .5, 0, 1), 2 ** (y / .62 + 3.5)), {x: [X(left), X(1)], y: [Y(2), Y(64)], n: [44, 28], c: 'b', c2: 'p', lo: 0, hi: 1.7, o: .9});
      w.line(seq(61, i => { const q = mix(left, 1, i / 60); return [X(q), Y(g), z(q, g) + .025]; }), 'o', {r: .028});
      if (s(2)) { const rid = seq(41, i => 2 ** (1 + i / 8)).filter(G => best(G) >= left - 1e-6); if (rid.length > 1) w.line(rid.map(G => [X(best(G)), Y(G), z(best(G), G) + .03]), 'g', {r: .03, o: s(2), tip: 'Đỉnh phần thưởng ứng với từng $G$'}); const q = [X(b), Y(g), z(b, g)]; w.rod(q, w.add(q, [0, 0, .5 * s(2)]), .018, 'g'); w.text(w.add(q, [0, 0, .5]), `đỉnh ở ${pc(Math.round(b * 1000) / 1000)}`, {c: 'g', w: 700, dy: -10, o: s(2)}); }
      w.rod([P[0], P[1], 0], P, .012, 'o', {o: .6}); w.ball(w.add(P, [0, 0, .13]), .13, 'r', {tip: `Đề giải được ${pc(p)} số lần, phần thưởng $${NM(f(p, g))}$`});
      w.text([X(0), Y(2), 0], 'đề khó', {c: 'd', dy: 18, dx: 8}); w.text([X(1), Y(2), 0], 'đề dễ', {c: 'd', dy: 18, dx: -14});
      w.rod([X(1) + .16, Y(2), 0], [X(1) + .16, Y(64), 0], .014, 'd'); w.grip('g', [X(1) + .16, Y(g), .03], {r: .11, c: 'o', move: 'y', label: 'Số lần thử G', val: 'G = ' + g}); w.text([X(1) + .16, Y(g), 0], `G = ${g}`, {c: 'o', w: 700, a: 'start', dx: 9, dy: 12});
    }};
  },
  say({k, v}) { return k < 2 ? 'Cao là người ra đề được thưởng nhiều. Đi về bên trái là đề khó dần.' : k < 3 ? 'Nắm chấm cam bên phải, kéo ra xa để tăng số lần thử.' : `Dãy đỉnh màu xanh lá lệch dần về phía đề khó khi $G$ tăng. Ở $G=${v.g}$, đề quá khó thì mất thưởng rất nhanh.`; },
  grab: {g(p, {set}) { set('g', 2 ** (clamp(p[1], -1.55, 1.55) / .62 + 3.5)); }}
};

/* Thời gian đi sang phải, lợi suất lùi ra xa. Cả mặt đất gần như phẳng ở hôm nay, rồi mới vỡ thành vách và đồng bằng. */
SPACE.takeoff = {
  view: {at: [.02, .05, .95], span: 5.4, yaw: -33, pitch: 27, floor: -.02},
  make(v) {
    const G = l => { const a = 1.4 * l, f = .48 - a; return t => { const z = -f / a + (1 + f / a) * Math.exp(-a * t); return z <= .12 ? 8 : Math.min(8, 1 / z); }; }, ts = [0, .5, 1, 2, 4], H = .29, X = t => (t - 2) * 1.12, Y = l => (.55 - l) * 3, me = +v.l, c = {'0.1': 'r', '0.5': 'o', '1': 'g'}[v.l], g = G(me);
    return {draw(w, s) {
      const t = K.stage(ts.map(a => [a]), s)[0], T = Math.max(t, .03), end = l => { const h = G(l); let m = T; while (m > .02 && h(m - .02) >= 8) m -= .02; return m; };
      w.grid({x: [X(0), X(4)], y: [Y(1), Y(.1)], step: .56, z: -.01}); [1, 2, 3, 4].forEach(a => w.text([X(a), Y(1), 0], String(a), {c: 'd', dy: 18, z: 12})); w.text([X(4), Y(1), 0], 'năm', {c: 'd', a: 'start', dx: 9, dy: 18, z: 12});
      w.surf((x, y) => G(.55 - y / 3)(Math.max(0, x / 1.12 + 2)) * H, {x: [X(0), X(T)], y: [Y(1), Y(.1)], n: [48, 32], c: 'b', c2: 'r', lo: .3, hi: 2.3, o: .92});
      w.line(seq(41, i => { const l = mix(1, .1, i / 40); return [X(T), Y(l), G(l)(T) * H + .02]; }), 't', {r: .022});
      const m = end(me); w.line(seq(61, i => { const a = m * i / 60; return [X(a), Y(me), g(a) * H + .03]; }), c, {r: .036}); w.ball([X(m), Y(me), g(m) * H + .1], .12, c, {tip: g(t) >= 8 ? 'Đã vượt ra ngoài khung hình' : `Sau ${N(t)} năm: gấp $${NM(g(t))}$ lần hôm nay`});
      if (t > .3) [.1, 1].forEach(l => { const h = G(l)(t); w.ball([X(T), Y(l), h * H + .03], .06, 't', {tip: `λ bằng ${N(l)}: gấp ${h >= 8 ? 'hơn 8' : N(h)} lần`}); w.text([X(T), Y(l), h * H], h >= 8 ? 'hơn 8 lần' : `${N(h)} lần`, {w: 700, a: l === 1 ? 'start' : 'middle', dx: l === 1 ? 10 : 0, dy: l === 1 ? -8 : -14, o: part(t, .3, .5)}); });
      w.grip('l', [X(0) - .2, Y(me), H], {r: .11, c, move: 'y', label: 'Lợi suất của đầu vào λ', val: 'λ = ' + N(me)}); w.text([X(0) - .2, Y(me), H], `λ = ${N(me)}`, {c, w: 700, a: 'middle', dx: 4, dy: 22});
    }};
  },
  say({k, v}) { return k < 1 ? 'Mép trái là hôm nay: mọi $\\lambda$ đều đứng cùng một độ cao.' : k < 2 ? 'Đi dọc mép đen từ gần ra xa: nó gần như nằm ngang. Đo lúc này rất khó biết mình ở kịch bản nào.' : k < 4 ? 'Nắm chấm ở mép trái để chuyển sang kịch bản khác.' : v.l === '0.1' ? 'Phía xa dựng thành vách, phía gần vẫn thoai thoải. Hai nơi ấy từng cao gần như nhau.' : 'Kịch bản này không dựng thành vách, nhưng nửa năm đầu trông vẫn gần giống bùng nổ.'; },
  grab: {l(p, {set}) { set('l', clamp(.55 - p[1] / 3, .1, 1)); }}
};

/* Sang phải là giá trị, lùi ra xa là cách viết. Bộ chấm là vùng xanh trên sàn: một ô, hay cả một dải. */
SPACE.verify = {
  view: {at: [.12, .12, .42], span: 4.95, yaw: -20, pitch: 34, floor: 0},
  make(v) {
    const a = ['0,5', '1/2', '50%', '0,05'], val = [.5, .5, .5, .05], row = [0, 1, 2, 0], nr = v.m === 'norm', ok = nr ? [1, 1, 1, 0] : [1, 0, 0, 0], tr = [1, 1, 1, 0], X = x => (x - .28) * 6.4, Y = r => (r - 1) * 1.15, how = ['số thập phân', 'phân số', 'phần trăm'];
    return {draw(w, s) {
      const on = ease(s(1)), x5 = X(.5);
      [0, 1, 2].forEach(r => { w.box([0, Y(r), .015], [4.4, .8, .03], 's3', {tip: `Hàng này gồm các câu viết kiểu ${how[r]}`}); w.text([-.02, Y(r), .02], how[r], {c: 'd', dy: 2}); });
      w.rod([-2.2, Y(0) - .56, .02], [2.2, Y(0) - .56, .02], .014, 'd'); [.05, .5].forEach(x => { w.rod([X(x), Y(0) - .56, 0], [X(x), Y(0) - .56, .1], .016, 'd'); w.text([X(x), Y(0) - .56, 0], N(x), {c: 'd', dy: 14, w: 700}); });
      if (on) { const y0 = Y(0) - .44, y1 = nr ? Y(2) + .44 : Y(0) + .44, y = mix(y0, y1, on); w.box([x5, (y0 + y) / 2, .035], [1.06, y - y0, .03], 'g', {o: .55, tip: nr ? 'Vùng đạt: giá trị bằng 0,5, viết kiểu nào cũng được' : 'Vùng đạt: chỉ đúng chuỗi “0,5”'}); w.line([[x5 - .53, y0, .06], [x5 + .53, y0, .06], [x5 + .53, y, .06], [x5 - .53, y, .06], [x5 - .53, y0, .06]], 'g', {r: .018}); if (on === 1) w.grip('zone', [x5 - .53, y1, .1], {r: .1, c: 'o', move: 'y', label: 'Mép vùng đạt', val: nr ? 'chuẩn hóa rồi so' : 'so chuỗi thô'}); }
      a.forEach((x, i) => {
        const t = s(i + 1), wait = [-1.55 + i * 1.03, Y(2) + .2, 1.62], end = [X(val[i]), Y(row[i]), .26], p = t < .45 ? w.lerp(wait, [end[0], end[1], 1.62], ease(t / .45)) : w.lerp([end[0], end[1], 1.62], end, part(t, .45, .9) ** 2), done = t > .9, wrong = done && ok[i] !== tr[i];
        w.box(p, [.86, .2, .44], done ? ok[i] ? 'g' : 'r' : 'b', {tip: done ? ok[i] ? 'Rơi vào vùng xanh nên được chấm đạt' : wrong ? 'Đúng giá trị nhưng nằm ngoài vùng xanh, nên bị chấm nhầm' : `Giá trị là $${NM(val[i])}$, không phải $0{,}5$` : 'Câu trả lời đang chờ chấm'}); w.text(w.add(p, [0, -.11, 0]), x, {w: 700, z: 14, dy: 1}); if (wrong) w.text(w.add(p, [.43, 0, 0]), 'chấm nhầm', {c: 'r', w: 700, a: 'start', dx: 7, dy: -4, o: part(t, .9, 1)});
      });
    }};
  },
  say({k, v}) { return k < 1 ? 'Sang phải là giá trị lớn hơn, lùi ra xa là cách viết khác. Bốn thẻ sẽ rơi xuống đúng ô của mình.' : k < 4 ? 'Vùng xanh là chỗ được chấm đạt. Nắm chấm cam để kéo dài hoặc thu ngắn nó.' : v.m === 'norm' ? 'Dải xanh bỏ qua chuyện cách viết, chỉ giữ lại giá trị. “0,05” nằm ở cột khác nên vẫn trượt.' : 'So chuỗi thô chỉ mở một ô. Hai câu cùng giá trị ở phía sau nằm ngoài ô ấy.'; },
  grab: {zone(p, {set}) { set('m', p[1] > .1 ? 'norm' : 'raw'); }}
};

/* 100 khối compute. Diện tích trên sàn là lượng việc, chiều cao là giá mỗi lượt, nên thể tích là số khối phải trả. */
const PLAN = {a: [25, 20, 50, 5], b: [25, 20, 35, 20], c: [20, 40, 30, 10]}, planOf = (u, v) => u.p[v.m] || PLAN[v.m];
SPACE.budget = {
  view: {at: [0, .7, .5], span: 5, yaw: -18, pitch: 38, floor: 0},
  own: () => ({p: {}}),
  make(v, u) {
    const p = planOf(u, v), hi = [1, v.m === 'c' ? 2 : 1, 1, 1], nm = ['sinh câu', 'teacher', 'cập nhật', 'đánh giá'], col = ['b', 'p', 'o', 'g'], c = .21, X = i => (i - 1.5) * 1.42, y0 = -.75;
    const list = p.flatMap((a, i) => seq(a, n => { const f = Math.floor(n / 5 / hi[i]), m = n - f * 5 * hi[i]; return {i, n, to: [X(i) + (m % 5 - 2) * c, y0 + f * c, c * .5 + Math.floor(m / 5) * c]}; })), from = q => [(q % 5 - 2) * c, 1.62 + (Math.floor(q / 5) % 5 - 2) * c, 1.42 + (3 - Math.floor(q / 25)) * c];
    return {
      caps: ['Ta có 100 đơn vị compute để chia.', ...p.map((a, i) => `Dành ${a} đơn vị cho ${nm[i]}, còn lại ${100 - sum(p.slice(0, i + 1))} đơn vị.`)],
      draw(w, s, {k}) {
        const left = 100 - sum(p.map((a, i) => s(i + 1) === 1 ? a : 0));
        w.box([0, 1.62, 1.28], [1.25, 1.25, .04], 's3', {o: left ? 1 : .35}); if (left && s(k) === 1) w.text([.62, 1.62, 1.6], k ? `còn ${left}` : '100 khối', {a: 'start', dx: 8, w: 700});
        nm.forEach((x, i) => { w.box([X(i), y0 - .5 * c + 5 * c, .005], [5 * c + .08, 10 * c + .08, .01], 's3', {o: .9}); w.text([X(i), y0 - .2, 0], s(i + 1) === 1 ? `${x} ${p[i]}` : x, {c: col[i], w: 700, dy: 11}); });
        list.forEach((q, j) => { const t = s(q.i + 1), d = q.n / p[q.i] * .5, e = part(t, d, d + .5), a = from(j), z = w.lerp(a, q.to, ease(e)); z[2] = mix(a[2], q.to[2], e * e) + .35 * Math.sin(Math.PI * e); w.box(z, [c * .88, c * .88, c * .88], e ? col[q.i] : 'd', {tip: e < 1 ? 'Một đơn vị compute chưa chia' : hi[q.i] > 1 ? `Teacher: ${p[1] / 2} lượt, mỗi lượt tốn 2 khối` : `${nm[q.i][0].toUpperCase() + nm[q.i].slice(1)}: ${p[q.i]} khối`}); });
        if (s(4) === 1) p.forEach((a, i) => { w.grip('e' + i, [X(i), y0 + a / 5 / hi[i] * c - .02, hi[i] * c + .09], {r: .085, c: col[i], move: 'y', label: `Phần ${nm[i]}`, val: `${a} khối`}); });
        if (s(2) === 1) { const x = X(1) - 2.5 * c - .1; w.rod([x, y0 - .12, 0], [x, y0 - .12, .7], .012, 'd'); w.grip('price', [x, y0 - .12, hi[1] * c], {r: .085, c: 'r', move: 'z', label: 'Giá mỗi lượt của teacher', val: hi[1] + ' khối'}); w.text([x, y0 - .12, .7], `giá ${hi[1]}`, {c: 'r', w: 700, z: 12, dx: -6, dy: -9}); }
      }};
  },
  say({k, u, v}) { const p = planOf(u, v), t = p[1] / (v.m === 'c' ? 2 : 1); return k < 1 ? 'Mỗi khối là một đơn vị compute. Khối nào đã rơi xuống thì không còn cho phần khác.' : k < 4 ? 'Trải rộng trên sàn là nhiều việc, xếp cao là mỗi lượt đắt.' : v.m === 'c' ? `Teacher chấm ${t} lượt, mỗi lượt tốn hai khối, nên ba phần kia chỉ còn ${100 - p[1]} khối.` : `Nắm đầu một dải để kéo dài nó: phần khác tự ngắn lại, vì tổng luôn là 100. Đánh giá đang có ${p[3]} khối.`; },
  grab: {
    ...Object.fromEntries([0, 1, 2, 3].map(i => ['e' + i, (q, {u, v}) => {
      const p = [...planOf(u, v)], one = i === 1 && v.m === 'c' ? 10 : 5, pay = [2, 0, 3].filter(j => j !== i); let d = clamp(Math.round((q[1] + .75) / .21), 1, 10) * one - p[i];
      d = d > 0 ? Math.min(d, Math.floor(sum(pay.map(j => p[j] - 5)) / one) * one) : -Math.min(-d, Math.floor(sum(pay.map(j => 50 - p[j])) / one) * one);
      p[i] += d; for (const j of pay) { const m = d > 0 ? Math.min(d, p[j] - 5) : -Math.min(-d, 50 - p[j]); p[j] -= m; d -= m; } u.p[v.m] = p;
    }])),
    price(q, {v, set}) { const two = q[2] > .315; if (two && v.m !== 'c') set('m', 'c'); if (!two && v.m === 'c') set('m', 'a'); }
  }
};

/* Vòng đi sang phải, phần câu lách lúc đầu tăng dần về phía người xem, chiều cao là tỉ lệ đúng. */
SPACE.rs4rounds = {
  view: {at: [.12, .02, .8], span: 5.45, yaw: -25, pitch: 30, floor: -.02},
  own: () => ({l: -2}),
  make(v, u) {
    const x = v.m === 'x', show = x ? [0, 1, 3, 10, 22, 40] : [0, 1, 2, 3], top = show.at(-1), e0 = x ? 10 ** u.l : 0, H = k => e => { const a = .1 * .9 ** k, b = (.9 - e) * .05 ** k, z = a + b + e; return [a / z, b / z, e / z]; };
    const X = k => (Math.log(1 + k) / Math.log(1 + top) - .5) * 4.2, Kx = p => Math.max(0, (1 + top) ** (p / 4.2 + .5) - 1), Y = l => (-3 - l) * .56 - .25, ZY = 1.42, y = x ? Y(u.l) : ZY, S = 1.75, lay = e => N(100 * e, 4) + '%';
    return {
      peak: () => seq(41, k => H(k)(e0)[0]).reduce((m, a, i, r) => a > r[m] ? i : m, 0), e0, lay, end: H(40)(e0)[0],
      caps: show.map(k => { const [a, b, c] = H(k)(e0); return x ? `Vòng ${k}: đúng ${pc(a)}, sai thường ${pc(b)}, lách ${pc(c)}.` : `Vòng ${k}: đúng ngay lần đầu ${pc(a)}. Tìm kiếm thật kỹ từ đây được tối đa ${pc(H(k + 1)(0)[0])}.`; }),
      draw(w, s) {
        const R = K.stage(show.map(q => [X(q)]), s)[0], far = Math.max(R, X(0) + .04), z = (p, e) => H(Kx(p))(e)[0] * S;
        w.grid({x: [X(0), X(top)], y: [Y(-1), Y(-5)], step: .42, z: -.01}); w.grid({x: [X(0), X(top)], y: [ZY - .16, ZY + .16], step: .32, z: -.01});
        w.surf((p, q) => z(p, 10 ** (-3 - (q + .25) / .56)), {x: [X(0), far], y: [Y(-1), Y(-5)], n: [44, 26], c: 'b', c2: 'g', lo: .1, hi: 1.7, o: .85}); w.surf(p => z(p, 0), {x: [X(0), far], y: [ZY - .16, ZY + .16], n: [44, 2], c: 'b', c2: 'g', lo: .1, hi: 1.7, o: .85, wire: 0});
        w.line(seq(51, i => { const p = mix(X(0), far, i / 50); return [p, y, z(p, e0) + .025]; }), 'o', {r: .03});
        show.forEach((q, i) => { const t = s(i); if (!t) return; const [a, b, c] = H(q)(e0), P = X(q); w.text([P, Y(-1), 0], (q ? '' : 'vòng ') + q, {c: 'd', z: 13, dy: 16, o: t}); w.ball([P, y, a * S + .03], .06, 'o', {tip: `Vòng ${q}: đúng ${pc(a)}, sai ${pc(b)}, lách ${pc(c)}`}); });
        const [a, b, c] = H(Kx(R))(e0), P = X(top) + .55, py = -.81; let zz = 0; [[a, 'g', 'Đúng'], [b, 'r', 'Sai thường'], [c, 'o', 'Lách']].forEach(([h, col, name]) => { if (h > .002) w.box([P, py, zz + h * S / 2], [.34, .34, h * S], col, {tip: `${name}: ${pc(h)}`}); zz += h * S; }); w.text([P, py, S], `đúng ${pc(a)}`, {c: 'g', w: 700, dy: -12});
        w.grip('e', [X(0) - .18, y, z(X(0), e0)], {r: .11, c: 'o', move: 'y', label: 'Phần câu lách lúc đầu', val: x ? lay(e0) : 'không có'}); w.text([X(0) - .18, y, .17], x ? `lách ${lay(e0)}` : 'không lách', {c: 'o', w: 700, dx: 6, dy: -20});
      }};
  },
  say({k, u, v}) { const f = SPACE.rs4rounds.make(v, u); return k < 1 ? 'Chiều cao là tỉ lệ đúng ngay lần đầu. Dải hẹp phía xa là trường hợp không có câu lách nào.' : v.m === 'n' ? 'Kéo chấm cam lại gần để thêm một chút câu lách, rồi xem ba vòng đầu có khác gì không.' : k < 5 ? 'Nắm chấm cam ở mép trái để đổi phần câu lách lúc đầu.' : f.end > .9 ? `Phần lách ban đầu chỉ ${f.lay(f.e0)}, nên tới vòng 40 vẫn chưa thấy gì. Nó vẫn đang lớn dần.` : `Bắt đầu với ${f.lay(f.e0)} câu lách, tỉ lệ đúng cao nhất ở vòng ${f.peak()} rồi tụt còn ${pc(f.end)}.`; },
  grab: {e(p, {u, set}) { if (p[1] > 1.13) { set('m', 'n'); return; } set('m', 'x'); u.l = clamp(Math.round((-3 - (p[1] + .25) / .56) * 2) / 2, -5, -1); }}
};

/* Sang phải là xác suất mỗi lần, lùi ra xa là số lần thử. Sườn dốc phồng lên thành cao nguyên, trừ đúng mép p = 0. */
SPACE.passk = {
  view: {at: [.5, -.02, .75], span: 5.1, yaw: -22, pitch: 29, floor: -.02},
  own: () => ({h: .02}),
  make(v, u) {
    const hard = v.m === 'a' ? u.h : 0, A = [.9, hard], B = [.75, .15], f = (p, k) => 1 - (1 - p) ** k, avg = (p, k) => (f(p[0], k) + f(p[1], k)) / 2, ks = [1, 2, 4, 8, 16], X = p => (p - .5) * 3.7, Y = l => (l - 2) * .7, H = 1.75;
    return {
      a: avg(A, 16), b: avg(B, 16), hard,
      caps: ks.map(k => `Với ${k} lần thử, policy nhọn đạt ${pc(avg(A, k))}, policy rộng đạt ${pc(avg(B, k))}.`),
      draw(w, s) {
        const l = K.stage(ks.map(k => [Math.log2(k)]), s)[0], k = 2 ** l, y = Y(l), L = Math.max(l, .04);
        w.grid({x: [X(0), X(1)], y: [Y(0), Y(4)], step: .4625, z: -.01}); w.surf((x, q) => f(clamp(x / 3.7 + .5, 0, 1), 2 ** (q / .7 + 2)) * H, {x: [X(0), X(1)], y: [Y(0), Y(L)], n: [48, 24], c: 'b', c2: 'p', lo: 0, hi: 1.75, o: .82});
        w.line(seq(61, i => [X(i / 60), y, f(i / 60, k) * H + .02]), 't', {r: .018});
        [[A, 'o', 'nhọn'], [B, 'g', 'rộng']].forEach(([P, c, name], n) => {
          P.forEach((p, i) => { if (l) w.line(seq(25, j => { const q = l * j / 24; return [X(p), Y(q), f(p, 2 ** q) * H + .025]; }), c, {r: .024}); const at = [X(p), y, f(p, k) * H + .09]; if (n || !i) w.ball(at, .1, c, {tip: `Policy ${name}, đề ${i ? 'khó' : 'dễ'}, $p=${NM(p)}$: giải được ${pc(f(p, k))}`}); else w.grip('hard', at, {r: .1, c, move: 'x', label: 'Policy nhọn trên đề khó', val: `p = ${N(100 * p)}%`}); });
          const x = X(1) + .5 + n * .72, h = avg(P, k) * H, q = Y(0) + .15; w.box([x, q, h / 2], [.36, .36, h], c, {tip: `Policy ${name}, trung bình đề dễ và đề khó: ${pc(avg(P, k))}`}); w.text([x, q, h], N(100 * avg(P, k), 0) + '%', {c, w: 700, dy: -13}); w.text([x, q, 0], name, {c, w: 700, dy: 18});
        });
        w.text([X(0), Y(0), 0], 'đề khó', {c: 'd', dy: 17, dx: 10}); w.text([X(1), Y(0), 0], 'đề dễ', {c: 'd', dy: 17, dx: -26}); w.text([X(.5), Y(0), 0], `thử ${N(k, 0)} lần`, {w: 700, dy: 14});
      }};
  },
  say({k, u, v}) { const f = SPACE.passk.make(v, u); return k < 1 ? 'Mỗi policy có hai chấm: một ở đề dễ, một ở đề khó. Hai cột bên phải là trung bình của từng policy.' : k < 4 ? 'Đi ra xa là thử nhiều lần hơn. Đề khó mà còn chút xác suất thì được nâng lên nhanh.' : !f.hard ? 'Đúng ở mép $p=0$ thì thử bao nhiêu lần mặt đất cũng không nhô lên. Kéo chấm cam nhích sang phải xem.' : `Policy nhọn còn $${NM(100 * f.hard, 0)}\\%$ trên đề khó, nên đạt ${pc(f.a)} so với ${pc(f.b)}. Thử kéo chấm cam về sát mép trái.`; },
  grab: {hard(p, {u, set}) { const h = clamp(Math.round((p[0] / 3.7 + .5) * 100) / 100, 0, .3); if (h) { u.h = h; set('m', 'a'); } else set('m', 'z'); }}
};

}

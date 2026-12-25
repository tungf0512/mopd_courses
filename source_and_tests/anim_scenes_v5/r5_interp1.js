/* IN1 và IN2: probe theo lớp, logit lens, ba feature trong hai chiều, từ điển lớn dần. Cùng số với hai lab in_probes.py và in_sae.py. */
const N = (x, d) => K.N(x, d).replace('-', '−');
const {T, R, C, L, P, pc, mix, sum, seq, sig, clamp, soft, rng, gauss, bars, at, trail, stage} = K;
const deg = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];

/* Hai mươi loại từ, activation 6 chiều, khái niệm đậm dần qua sáu lớp. */
const probeTable = (() => {
  let memo = null;
  return () => {
    if (memo) return memo;
    const V = 20, D = 6, PER = 8, STR = [0, .3, .8, 1.5, 2.2, 2.4], r = rng(22), dot = (a, b) => { let s = 0; for (let i = 0; i < D; i++) s += a[i] * b[i]; return s; };
    const E = seq(V, () => seq(D, () => gauss(r))), real = seq(V, t => t % 2), ctrl = seq(3, () => { const k = seq(V, () => r()), top = new Set(seq(V).sort((a, b) => k[a] - k[b] || a - b).slice(0, V / 2)); return seq(V, t => +top.has(t)); });
    const tokens = (l, seed) => { const q = rng(seed), out = []; for (let t = 0; t < V; t++) for (let i = 0; i < PER; i++) out.push([t, seq(D, j => E[t][j] + STR[l] * (2 * real[t] - 1) / Math.sqrt(D) + .3 * gauss(q))]); return out; };
    const lin = (X, y) => { let w = Array(D).fill(0), b = 0; for (let s = 0; s < 300; s++) { const g = Array(D).fill(0); let gb = 0; X.forEach((x, i) => { const e = sig(dot(w, x) + b) - y[i]; gb += e; for (let j = 0; j < D; j++) g[j] += e * x[j]; }); w = w.map((a, j) => a - .5 * g[j] / X.length); b -= .5 * gb / X.length; } return x => +(dot(w, x) + b > 0); };
    const mem = (X, y) => x => { let best = 1e9, k = 0; X.forEach((z, i) => { let d = 0; for (let j = 0; j < D; j++) d += (z[j] - x[j]) ** 2; if (d < best) { best = d; k = i; } }); return y[k]; };
    const run = fit => seq(6, l => { const tr = tokens(l, 100 + l), te = tokens(l, 200 + l), acc = [real, ...ctrl].map(lab => { const f = fit(tr.map(z => z[1]), tr.map(z => lab[z[0]])); return sum(te.map(([t, x]) => +(f(x) === lab[t]))) / te.length; }); return [acc[0], (acc[1] + acc[2] + acc[3]) / 3]; });
    return memo = {lin: run(lin), mem: run(mem)};
  };
})();

SCENE.in1layers = {
  t: 'Điểm cao, nhưng cao hơn bài đối chứng bao nhiêu?',
  q: 'Ở lớp cuối, probe đúng 100% với nhãn thật. Với nhãn bốc thăm ngẫu nhiên cho từng loại từ, nó đúng khoảng bao nhiêu?',
  a: v => { const [r, c] = probeTable()[v.m][5]; return `Khoảng ${pc(c)}. ${v.m === 'lin' ? `Phần hơn ${N(100 * (r - c), 1)} điểm mới là phần nói về mô hình.` : 'Probe này nhớ từng từ, nên điểm 100% của nó không nói gì về mô hình.'}`; },
  ctl: [['m', 'Loại probe', [['lin', 'tuyến tính'], ['mem', 'nhớ từng từ']]]],
  make(v) {
    const tab = probeTable()[v.m], X = i => 62 + i * 58, Y = a => 212 - (a - .4) / .6 * 160, real = tab.map((t, i) => [X(i), Y(t[0])]), ctl = tab.map((t, i) => [X(i), Y(t[1])]);
    return {
      caps: tab.map(([r, c], i) => `Lớp ${i}: nhãn thật ${pc(r)}, nhãn đối chứng ${pc(c)}, selectivity ${N(100 * (r - c), 1)} điểm.`),
      draw(s) {
        const p = at(real, s), q = at(ctl, s), k = Math.max(0, ...seq(6).filter(i => s(i) > .5)), [r, c] = tab[k];
        return T(20, 22, 'độ chính xác trên token mới', {a: 'start', z: 13, c: 'd'}) + [.4, .6, .8, 1].map(a => L(48, Y(a), 372, Y(a), 'l', {w: 1}) + T(42, Y(a) + 4, N(100 * a, 0) + '%', {a: 'end', z: 12, c: 'd'})).join('')
          + seq(6, i => T(X(i), 230, 'lớp ' + i, {z: 12, c: i === k ? 't' : 'd', w: i === k ? 700 : 400}) + (s(i) > 0 ? L(X(i), Y(tab[i][0]), X(i), Y(tab[i][1]), 'g', {w: 9, o: .35 * s(i)}) : '')).join('')
          + P(trail(ctl, s), 'o', {w: 3, da: '6 4'}) + P(trail(real, s), 'b', {w: 3.5}) + C(q[0], q[1], 6, 'o') + C(p[0], p[1], 7, 'b')
          + T(20, 252, 'xanh: nhãn thật', {a: 'start', z: 13, c: 'b', w: 700}) + T(196, 252, 'cam: đối chứng', {z: 13, c: 'o', w: 700}) + T(384, 252, 'khoảng cách ' + N(100 * (r - c), 1), {a: 'end', z: 13, c: 'g', w: 700});
      }
    };
  }
};

SCENE.in1lens = {
  t: 'Dự đoán thành hình qua ba lớp',
  q: 'Đi được hai lớp, đem activation chiếu ra từ vựng. Token nào đang dẫn đầu?',
  a: v => v.w === 'on' ? 'Huế, với 67,7%. Lớp 3 mới lật sang Hà Nội.' : 'Huế, với 67,7%. Lớp 3 bị tắt nên không ai lật lại.',
  ctl: [['w', 'Lớp 3', [['on', 'ghi bình thường'], ['off', 'bị tắt']]]],
  make(v) {
    const U = [[2, 0], [0, 2], [-1, -1]], W = ['Hà Nội', 'Huế', 'là'], wr = [[.2, .4], [.4, .6], v.w === 'on' ? [1.2, 0] : [0, 0]], hs = [[0, 0]];
    wr.forEach(d => hs.push([hs.at(-1)[0] + d[0], hs.at(-1)[1] + d[1]]));
    const prob = h => soft(U.map(u => dot2(u, h))), X = a => 76 + a * 62, Y = a => 178 - a * 62, pts = hs.map(h => [X(h[0]), Y(h[1])]);
    return {
      caps: hs.map((h, i) => { const p = prob(h); return i === 0 ? 'Chưa lớp nào ghi gì: activation ở gốc, ba token ngang nhau.' : `Lớp ${i} ghi (${N(wr[i - 1][0])}; ${N(wr[i - 1][1])}), activation tới (${N(h[0])}; ${N(h[1])}). Hà Nội ${pc(p[0])}, Huế ${pc(p[1])}.`; }),
      draw(s) {
        const h = stage(hs, s), p = prob(h), z = [X(h[0]), Y(h[1])];
        return T(20, 22, 'activation của token cuối', {a: 'start', z: 13, c: 'd'}) + L(14, Y(0), 220, Y(0), 'l', {w: 1.5}) + L(X(0), 34, X(0), 246, 'l', {w: 1.5})
          + U.map((u, i) => L(X(0), Y(0), X(u[0]), Y(u[1]), ['g', 'o', 'd'][i], {ar: 1, w: 2, o: .55})).join('') + T(190, 198, 'Hà Nội', {z: 13, c: 'g'}) + T(98, 52, 'Huế', {z: 13, c: 'o'}) + T(34, 244, 'là', {z: 13, c: 'd'})
          + P(trail(pts, s), 'b', {w: 3}) + pts.map((q, i) => i && s(i) === 1 ? C(q[0], q[1], 3.5, 'b') : '').join('') + C(z[0], z[1], 8, 'b')
          + bars(p, W, {x: 238, y: 214, w: 150, h: 150, m: 1, c: ['g', 'o', 'd'], f: x => pc(Math.round(x * 1000) / 1000)}) + T(313, 22, 'nếu dừng ở đây', {z: 13, c: 'd'});
      }
    };
  }
};

SCENE.in2pack = {
  t: 'Ba feature trong hai chiều',
  q: 'Bật feature 1 và 2, mỗi cái độ lớn 1. Đọc lại từ activation thì được gì?',
  a: 'Biết đúng hai cái nào đang bật, nhưng mỗi cái chỉ còn 0,5. Hướng của hai feature lệch 120 độ nên cái này ăn bớt cái kia.',
  ctl: [['f', 'Feature được bật', [['100', 'chỉ 1'], ['110', '1 và 2'], ['111', 'cả ba']]]],
  make(v) {
    const D = [deg(0), deg(120), deg(240)], f = [...v.f].map(Number), x = [0, 1].map(j => sum(f.map((a, i) => a * D[i][j]))), raw = D.map(d => dot2(d, x)), out = raw.map(a => Math.max(0, a)), err = sum(out.map((a, i) => (a - f[i]) ** 2));
    const cx = 100, cy = 128, z = 76, X = p => cx + p[0] * z, Y = p => cy - p[1] * z, col = ['b', 'o', 'g'], x0 = 288, u = 56, on = seq(3).filter(i => f[i]);
    const steps = [[0, 0]]; on.forEach(i => steps.push([steps.at(-1)[0] + D[i][0], steps.at(-1)[1] + D[i][1]]));
    return {
      caps: ['Ba hướng lệch nhau 120 độ. Tích vô hướng của hai hướng bất kỳ là −0,5.', `Cộng các hướng được bật, activation là (${N(x[0], 3)}; ${N(x[1], 3)}).`, `Lấy tích vô hướng với từng hướng, đọc thô ra ${raw.map(a => N(a, 2)).join('; ')}.`, `ReLU bỏ phần âm, còn ${out.map(a => N(a, 2)).join('; ')}. Tổng bình phương sai số là ${N(err, 2)}.`],
      draw(s) {
        const w = s(1) * on.length, k = Math.floor(w), path = steps.slice(0, k + 1); if (w % 1 > 0) path.push([mix(steps[k][0], steps[k + 1][0], w - k), mix(steps[k][1], steps[k + 1][1], w - k)]);
        const tip = path.at(-1), val = raw.map((a, i) => mix(a * s(2), out[i], s(3)));
        return C(cx, cy, z, 'n', {s: 'l', sw: 1.5}) + D.map((d, i) => L(cx, cy, X(d), Y(d), col[i], {ar: 1, w: f[i] ? 3.5 : 2, o: f[i] ? 1 : .4}) + T(cx + d[0] * (z + 14), cy - d[1] * (z + 14) + 5, i + 1, {w: 700, c: col[i], z: 15})).join('')
          + (s(1) > 0 ? P(path.map(p => [X(p), Y(p)]), 't', {w: 2, da: '4 4'}) + C(X(tip), Y(tip), 7, 'p') : '') + T(cx, 246, 'chấm tím: activation', {z: 13, c: s(1) > 0 ? 'p' : 'd'})
          + T(300, 24, 'viền: thật · đặc: đọc ra', {z: 13, c: 'd'}) + L(x0, 42, x0, 214, 'd', {w: 1.5})
          + seq(3, i => { const y = 54 + i * 56, a = val[i], W = Math.abs(a) * u; return T(214, y + 21, i + 1, {w: 700, c: col[i], z: 15}) + R(x0, y, f[i] * u, 30, 'n', {s: f[i] ? col[i] : 0, sw: 2, r: 2}) + R(a < 0 ? x0 - W : x0, y + 6, W, 18, a < 0 ? 'r' : col[i], {r: 2}) + (s(2) > .5 ? T(392, y + 21, N(a, 2), {a: 'end', w: 700, z: 14}) : ''); }).join('')
          + (s(3) > .5 ? T(300, 246, 'sai số ' + N(err, 2), {w: 700, c: err > .01 ? 'r' : 'g'}) : '');
      }
    };
  }
};

/* 400 activation đồ chơi: ba feature, feature đầu có hai sắc thái 76 và 104 độ. */
const cloud = (() => { const r = rng(5), D = []; while (D.length < 400) { const f = seq(3, () => r() < .15 ? .5 + .5 * r() : 0), d = deg([76, 104][+(r() < .5)]); if (f.some(a => a)) D.push([0, 1].map(j => f[0] * d[j] + f[1] * deg(210)[j] + f[2] * deg(330)[j])); } return D; })();
const energy = sum(cloud.map(x => dot2(x, x)));
const assign = A => cloud.map(x => { let k = -1, b = 0; A.forEach((a, i) => { const c = dot2(a, x); if (c > b) { b = c; k = i; } }); return [k, b]; });
const learnt = {};
const learn = m => learnt[m] || (learnt[m] = (() => {
  let A = seq(m, i => deg(20 + 360 * i / m)); const keep = [A];
  for (let t = 1; t <= 40; t++) { const S = A.map(() => [0, 0]); assign(A).forEach(([k, c], n) => { if (k >= 0) { S[k][0] += c * cloud[n][0]; S[k][1] += c * cloud[n][1]; } }); A = S.map((s, i) => { const n = Math.hypot(...s); return n > 0 ? [s[0] / n, s[1] / n] : A[i]; }); if (t <= 3 || t === 40) keep.push(A); }
  return keep.map(B => { const z = assign(B), used = new Set(z.map(q => q[0])); return {ang: B.map(a => (Math.atan2(a[1], a[0]) * 180 / Math.PI + 360) % 360), err: 1 - sum(z.map(q => q[1] ** 2)) / energy, dead: B.map((_, i) => !used.has(i))}; });
})());

SCENE.in2dict = {
  t: 'Từ điển lớn thêm thì tìm ra gì?',
  q: 'Dữ liệu chỉ có ba feature. Cho từ điển hướng thứ tư, thuật toán này đặt nó vào đâu?',
  a: 'Vào giữa hai feature đôi khi cùng bật, ở 29 độ. Mỗi activation chỉ được dùng một hướng, nên có sẵn một hướng ghép thì đỡ sai.',
  ctl: [['m', 'Cỡ từ điển', [['3', '3 hướng'], ['4', '4 hướng'], ['8', '8 hướng'], ['16', '16 hướng']]]],
  make(v) {
    const S = learn(+v.m), cx = 128, cy = 130, z = 88, last = S.at(-1), dead = last.dead.filter(Boolean).length, far = (a, b) => Math.abs((a - b + 540) % 360 - 180), kind = last.ang.map((a, i) => last.dead[i] ? 'd' : [76, 90, 104, 210, 330].some(b => far(a, b) < 6) ? 'b' : 'o'), n = c => kind.filter(k => k === c).length;
    const turn = S.reduce((l, q) => { l.push(q.ang.map((a, i) => l.length ? l.at(-1)[i] + ((a - l.at(-1)[i] + 900) % 360 - 180) : a)); return l; }, []);
    return {
      dead,
      caps: S.map((q, i) => i === 0 ? `Đặt ${v.m} hướng cách đều nhau. Sai số dựng lại là ${pc(q.err)}.` : i < 4 ? `Vòng ${i}: mỗi hướng xoay về phía các điểm đã chọn nó. Sai số còn ${pc(q.err)}.` : `Sau 40 vòng, sai số ${pc(q.err)}: ${n('b')} hướng trúng feature, ${n('o')} hướng nằm chỗ khác, ${n('d')} hướng không ai chọn.`),
      draw(s) {
        const A = stage(turn, s), e = stage(S.map(q => [q.err]), s)[0], end = s(4) > .5, H = 150, Y = 206, y = Y - H * clamp(e / .5, 0, 1);
        return [76, 104, 210, 330].map(a => { const d = deg(a); return L(cx + d[0] * 106, cy - d[1] * 106, cx + d[0] * 119, cy - d[1] * 119, 'g', {w: 5}); }).join('')
          + cloud.filter((_, i) => i % 3 === 0).map(p => C(cx + p[0] * z, cy - p[1] * z, 2, 'd', {o: .55})).join('')
          + A.map((a, i) => { const d = deg(a), gone = end && kind[i] === 'd'; return L(cx, cy, cx + d[0] * 101, cy - d[1] * 101, end ? kind[i] : 'b', {ar: 1, w: gone ? 1.5 : 2.5, da: gone ? '4 4' : ''}); }).join('')
          + R(276, Y - H, 34, H, 's3', {r: 3}) + R(276, y, 34, Y - y, 'r', {r: 3}) + T(293, 40, 'sai số', {z: 13, c: 'd'}) + T(320, Math.max(72, Math.min(y + 4, Y)), pc(e), {a: 'start', w: 700, z: 16, c: 'r'})
          + T(240, 230, 'vạch xanh lá: feature thật', {a: 'start', z: 12, c: 'g'}) + (end ? T(240, 249, 'cam: hướng nằm chỗ khác', {a: 'start', z: 12, c: 'o'}) : '');
      }
    };
  }
};

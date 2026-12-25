{ const K = ANIM_V5.kit;
/* Xác suất trong không gian: KL thành địa hình, bảng chung mở ra theo chiều sâu, bộ hành MCMC, niềm tin, k-means, trọng số, lấy mẫu. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => ease(clamp((u - a) / (b - a), 0, 1));

/* KL theo tâm và độ rộng của student. Bức tường phía sau vẽ hai quả đồi, thẳng hàng với trục tâm của địa hình. */
const dens = (x, m, z) => Math.exp(-((x - m) ** 2) / 2 / z / z) / z / Math.sqrt(2 * Math.PI), teacher = x => .5 * dens(x, -2, .6) + .5 * dens(x, 2, .6);
const logTeacher = x => { const a = -((x + 2) ** 2) / .72, b = -((x - 2) ** 2) / .72, m = Math.max(a, b); return m + Math.log(Math.exp(a - m) + Math.exp(b - m)) + Math.log(.5 / .6 / Math.sqrt(2 * Math.PI)); };
const nodes = seq(121, i => { const t = -4.2 + i * .07; return [t, Math.exp(-t * t / 2) / Math.sqrt(2 * Math.PI) * .07]; }), entropy = -sum(seq(401, i => { const x = -5 + i / 40; return teacher(x) * logTeacher(x) / 40; }));
const KL = {f: (m, z) => -entropy + Math.log(z * Math.sqrt(2 * Math.PI)) + (4.36 + m * m) / 2 / z / z, r: (m, z) => -Math.log(z * Math.sqrt(2 * Math.PI * Math.E)) - sum(nodes.map(([t, p]) => p * logTeacher(m + z * t)))};
const low = {f: KL.f(0, Math.sqrt(4.36)), r: KL.r(2, .6)}, relief = {}, rolls = new Map();
const wide = [.4, 2.9], Yw = z => 1.4 - 2.9 * Math.log(z / wide[0]) / Math.log(wide[1] / wide[0]), Wy = y => wide[0] * (wide[1] / wide[0]) ** ((1.4 - y) / 2.9);
const klZ = (q, m, z) => { const d = Math.max(0, KL[q](m, z) - low[q]); return 1.55 * d / (d + 2.2); };
const klMap = q => relief[q] = relief[q] || seq(33, j => seq(49, i => klZ(q, -3.4 + i * 6.8 / 48, Wy(-1.5 + j * 2.9 / 32))));
const klRoll = (q, m, z) => { // thả bóng, lăn theo hướng dốc xuống của KL
  const key = [q, m, z].join(); if (rolls.has(key)) return rolls.get(key); if (rolls.size > 60) rolls.clear();
  let l = Math.log(z); const f = (a, b) => KL[q](a, Math.exp(b)), p = [[m, l]], e = 1e-3;
  for (let i = 0; i < 500; i++) { const a = (f(m + e, l) - f(m - e, l)) / 2 / e, b = .3 * (f(m, l + e) - f(m, l - e)) / 2 / e, n = Math.hypot(a, b); if (n < 2e-3) break; const h = Math.min(.12, .06 / n); m = clamp(m - h * a, -3.4, 3.4); l = clamp(l - h * b, Math.log(wide[0]), Math.log(wide[1])); p.push([m, l]); }
  const d = [0]; p.forEach((x, i) => { if (i) d.push(d[i - 1] + Math.hypot(x[0] - p[i - 1][0], x[1] - p[i - 1][1])); });
  const go = u => { const t = u * d.at(-1), i = d.findIndex(x => x >= t); if (i < 1) return [p[0][0], Math.exp(p[0][1])]; const k = (t - d[i - 1]) / (d[i] - d[i - 1] || 1); return [mix(p[i - 1][0], p[i][0], k), Math.exp(mix(p[i - 1][1], p[i][1], k))]; };
  rolls.set(key, go); return go;
};
SPACE.klfit = {
  view: {at: [0, .15, 1.45], span: 6, yaw: -12, pitch: 33},
  own: () => ({m: .8, z: .9}),
  make(v, u) {
    const q = v.m, f = q === 'f', go = klRoll(q, u.m, u.z), end = go(1), map = klMap(q), side = Math.abs(end[0]) < .6 ? 0 : Math.sign(end[0]);
    return {
      caps: f ? ['Teacher có hai đỉnh, còn student chỉ có một quả đồi.', 'Forward KL phạt chỗ teacher có mà student bỏ trống, nên quả đồi giãn ra.', 'Quả đồi tiếp tục giãn để phủ cả hai đỉnh.', 'Kết quả: phủ được hết, nhưng đặt nhiều xác suất vào khoảng trống ở giữa.']
        : ['Teacher có hai đỉnh, còn student chỉ có một quả đồi.', 'Reverse KL phạt chỗ student đứng mà teacher không có gì.', side ? 'Quả đồi rút khỏi khoảng trống ở giữa.' : 'Hai đỉnh kéo gần ngang nhau, quả đồi đứng lưng chừng ở giữa.', side ? `Kết quả: khớp gọn đỉnh ${side < 0 ? 1 : 2} và bỏ quên đỉnh kia.` : 'Kết quả: kẹt trong một chỗ trũng nông ở giữa. Hai đáy sâu nằm ở hai đỉnh, thả lệch hẳn sang một bên mới tới.'],
      draw(w, s, {x: t}) {
        const rise = part(s(1), 0, .45), way = .5 * part(s(1), .4, 1) + .35 * ease(s(2)) + .15 * ease(s(3)), [m, z] = go(way), P = (a, b, up = .05) => [a, Yw(b), klZ(q, a, b) * rise + up], base = 2.15, back = 1.75, tall = 1.55;
        w.skin((a, b) => [mix(-3.4, 3.4, a), mix(-1.5, 1.4, b), map[Math.round(b * 32)][Math.round(a * 48)] * rise], {n: [48, 32], c: 'g', c2: 'p', lo: 0, hi: 1.35, o: mix(.3, .93, rise)});
        // Tường phía sau: hai đỉnh của teacher và quả đồi của student.
        w.skin((a, b) => { const x = mix(-3.6, 3.6, a); return [x, back + .02, base + b * teacher(x) * tall]; }, {n: [72, 1], wire: 0, c: 'd', o: .4}); w.line(seq(73, i => { const x = -3.6 + i / 10; return [x, back, base + teacher(x) * tall]; }), 'd', {r: .018});
        w.line(seq(73, i => { const x = -3.6 + i / 10; return [x, back - .04, base + dens(x, m, z) * tall]; }), 'o', {r: .032}); w.skin((a, b) => { const x = mix(-3.6, 3.6, a); return [x, back - .03, base + b * dens(x, m, z) * tall]; }, {n: [72, 1], wire: 0, c: 'o', o: .22});
        w.rod([-3.6, back, base], [3.6, back, base], .014, 'd'); w.text([-2, back, base], 'đỉnh 1', {c: 'd', dy: 12}); w.text([2, back, base], 'đỉnh 2', {c: 'd', dy: 12});
        const now = P(m, z, .16); w.dash([m, back - .04, base], now, 'o', {r: .014});
        if (way > .002) w.line(seq(25, i => { const [a, b] = go(way * i / 24); return P(a, b); }), 'o', {r: .028});
        w.ball(now, .15, 'o', {tip: `Student: tâm $${NM(m)}$, độ rộng $${NM(z)}$, KL là $${NM(KL[q](m, z))}$`});
        w.grip('drop', t < .02 ? now : P(u.m, u.z, .1), {r: t < .02 ? .15 : .09, c: t < .02 ? 'o' : 'r', label: 'Chỗ thả student', val: `tâm ${N(u.m, 1)}, rộng ${N(u.z)}`});
        const edge = y => [3.4, y, klZ(q, 3.4, Wy(y)) * rise]; w.text(edge(1.15), 'hẹp', {c: 'd', a: 'start', dx: 5}); w.text(edge(-1.3), 'rộng', {c: 'd', a: 'end', dx: -8, dy: -2}); w.hud(200, 291, rise > .5 ? 'chỗ cao: KL lớn · chỗ trũng: KL nhỏ' : 'sang ngang: tâm · ra vào: độ rộng', {c: 'd'});
      }};
  },
  say({k, u, v}) { const q = v.m, end = klRoll(q, u.m, u.z)(1); return k < 1 ? `Kéo quả bóng: sang ngang để dời quả đồi, ra vào để đổi độ rộng. Giờ tâm ở $${NM(u.m, 1)}$, rộng $${NM(u.z)}$.` : k < 3 ? 'Bóng luôn lăn xuống chỗ KL thấp hơn. Quả đồi trên tường đổi theo.' : `Bóng dừng ở tâm $${NM(end[0])}$, rộng $${NM(end[1])}$, KL còn $${NM(KL[q](...end))}$. Kéo chấm đỏ sang chỗ thả khác xem nó có về cùng một nơi không.`; },
  grab: {drop(p, {u}) { u.m = Math.round(clamp(p[0], -3.2, 3.2) * 10) / 10; u.z = Math.round(clamp(Wy(p[1]), .45, 2.7) * 20) / 20; }}
};

/* Bảng chung: biết X là mở thêm một chiều sâu. */
SPACE.mutual = {
  view: {at: [.02, -.1, .86], span: 3.45, yaw: -24, pitch: 27, floor: 0},
  own: () => ({k: 1}),
  make(v, u) {
    const p = +v.p, h = p === 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)), H = 1.9, X = j => -1.35 + j * .88, S = .62;
    return {draw(w, s) {
      const o = ease(s(1)), z = ease(s(2)), e = ease(s(3)), left = mix(1, h, e); u.k = 1 + z;
      [0, 1].forEach(j => {
        const near = (j ? p : 1 - p) / 2, far = .5 - near, yn = mix(0, -.5, o), yf = mix(0, .6, o), a = near * H * (1 + z), b = far * H, zf = mix(near * H, 0, o);
        if (!o) { w.box([X(j), 0, H / 4], [S, S, H / 2], 'b', {tip: `$P(Y=${j})=0{,}5$, chưa biết gì về $X$`}); w.text([X(j), 0, H / 2], '0,5', {w: 700, dy: -9}); }
        else {
          w.box([X(j), yn, Math.max(.012, a) / 2], [S, S, Math.max(.012, a)], 'b', {tip: z > .5 ? `Khi $X=1$, $Y=${j}$ có xác suất $${NM(near * 2)}$` : `$X=1$ và $Y=${j}$: $${NM(near)}$`});
          w.box([X(j), yf, zf + Math.max(.012, b) / 2], [S, S, Math.max(.012, b)], 'b', {o: mix(1, .16, z), tip: `$X=0$ và $Y=${j}$: $${NM(far)}$`});
          if (o > .9) { w.text([X(j), yn, a], N(near * (1 + z)), {w: 700, dy: -9}); w.text([X(j), yf, b], N(far), {dy: -9, o: 1 - z, w: 700}); }
        }
        w.text([X(j), yn - S / 2, 0], 'Y=' + j, {c: 'd', dy: 12});
      });
      if (o > .5) { w.text([X(0) - S / 2, -.5, 0], 'X=1', {c: 'd', a: 'end', dx: -8, o, w: z > .5 ? 700 : 500}); w.text([X(0) - S / 2, .6, 0], 'X=0', {c: 'd', a: 'end', dx: -4, o: o * (1 - .6 * z)}); }
      // Bình đựng phần chưa biết: đầy là 1 bit.
      const T = [1.2, 0], R = .34; w.box([...T, H / 2], [R * 2 + .04, R * 2 + .04, H + .02], 's3', {o: .25}); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) w.rod([T[0] + a * (R + .02), T[1] + b * (R + .02), 0], [T[0] + a * (R + .02), T[1] + b * (R + .02), H], .012, 'd');
      if (left > .002) w.box([...T, left * H / 2], [R * 2, R * 2, left * H], 'o', {tip: `Còn $${NM(left)}$ bit chưa biết về $Y$`}); if (left < .998) w.box([...T, (1 + left) * H / 2], [R * 2, R * 2, (1 - left) * H], 'g', {o: .75, tip: `$X$ đã cho $${NM(1 - left)}$ bit`});
      w.text([...T, H], N(left) + ' bit', {w: 700, dy: -12}); w.text([T[0] + R, T[1], left * H / 2], 'chưa biết', {c: 'o', a: 'start', dx: 12, o: left > .1 ? 1 : 0}); if (e) w.text([T[0] + R, T[1], (1 + left) * H / 2], 'X đã cho', {c: 'g', a: 'start', dx: 12, o: 1 - left > .1 ? e : 0});
      if (o > .98) w.grip('same', [X(1) + S / 2, -.5 - S / 2, p / 2 * H * (1 + z)], {r: .075, move: 'z', c: 'o', label: 'Mức Y giống X', val: pc(p)});
    }};
  },
  say({k, v}) { return k < 1 ? 'Chưa hỏi gì tới $X$, ta chỉ thấy hai cột bằng nhau.' : k < 2 ? 'Hỏi thêm $X$ là mở bảng ra theo chiều sâu: mỗi cột tách thành hai ngăn, tổng vẫn là 1.' : k < 3 ? 'Chỉ giữ hàng $X=1$ rồi phóng lên cho tổng bằng 1. Hai cột càng lệch nhau, ta càng ít phân vân.' : +v.p === .5 ? 'Hai cột vẫn bằng nhau, nên biết $X$ cũng như không.' : 'Kéo chấm cam lên xuống để đổi mức giống nhau, nhìn bình vơi đi nhanh hay chậm.'; },
  grab: {same(p, {u, set}) { set('p', p[2] / (.95 * u.k)); }}
};

/* MCMC: cột cao là trọng số lớn. Mỗi bước thả một thẻ vào chồng của chỗ đang đứng. */
SPACE.mcmc = {
  view: {at: [.02, -.05, .77], span: 4.6, yaw: -14, pitch: 30, floor: 0},
  own: () => ({w: [1, 4, 5]}),
  make(v, u) {
    const W = u.w, all = sum(W), r = K.rng(+v.r * 131), st = [0], pr = [null], nm = ['A', 'B', 'C'];
    for (let i = 0; i < 11; i++) { const c = st.at(-1), o = [0, 1, 2].filter(a => a !== c)[r() < .5 ? 0 : 1], acc = Math.min(1, W[o] / W[c]), ok = r() < acc; pr.push([o, ok, acc]); st.push(ok ? o : c); }
    const XY = [[-1.65, .25], [.05, 1.35], [1.65, .25]], CT = [[-1.65, -.85], [.05, .25], [1.65, -.85]], tall = i => .12 + W[i] * .24, top = i => [...XY[i], tall(i) + .17], D = .115;
    return {
      caps: st.map((a, i) => i ? `Bước ${i}: đề xuất sang ${nm[pr[i][0]]}, ${pr[i][1] ? 'được chấp nhận.' : 'bị từ chối. Ta đứng yên và đếm ' + nm[a] + ' thêm một lần.'}` : `Trọng số của A, B, C là ${W.join(', ')}. Ta bắt đầu ở A.`),
      draw(w, s, {k}) {
        const a = k ? st[k - 1] : 0, go = part(s(k), 0, .6), fall = part(s(k), .6, 1);
        seq(3, i => { w.box([...XY[i], tall(i) / 2], [.78, .78, tall(i)], 'b', {tip: `Trọng số của ${nm[i]} là ${W[i]}, tức ${pc(W[i] / all)} thời gian về lâu dài`}); w.text([XY[i][0], XY[i][1] - .4, tall(i) / 2], nm[i], {w: 700, z: 15}); w.rod([XY[i][0], XY[i][1] - .4, .01], [CT[i][0], CT[i][1] + .27, .01], .012, 'd'); w.box([...CT[i], .015], [.62, .62, .03], 's3'); });
        let me = top(a);
        if (k) {
          const [o, ok, acc] = pr[k], A = top(a), B = top(o), arc = t => { const p = w.lerp(A, B, t); p[2] += .75 * 4 * t * (1 - t); return p; }; me = ok ? arc(go) : arc(.42 * Math.sin(Math.PI * go));
          seq(12, j => { if (ok || j < 11) w.rod(arc((j + .15) / 12), arc((j + .65) / 12), .02, ok ? 'g' : 'r', {o: ok ? .8 : j < 5 ? .95 : .3}); }); w.text(arc(.5), ok ? 'nhận' : 'từ chối', {c: ok ? 'g' : 'r', w: 700, dy: -12, o: go});
          w.ball(arc(ok ? .5 : .42), .05, ok ? 'g' : 'r', {tip: `Xác suất nhận bước này: $${NM(acc)}$`});
        }
        w.ball(me, .17, 'o', {tip: `Đang ở ${nm[st[k]]}`});
        const c = [0, 0, 0]; st.slice(0, k + 1).forEach((i, n) => { const z = .03 + (c[i] + .5) * D, f = n === k && k ? fall : 1, stay = n && !pr[n][1]; c[i]++; if (f > 0) w.box([...CT[i], mix(z + 1.1, z, f * f)], [.5, .5, D * .84], stay ? 'r' : 'g', {tip: n ? `Bước ${n}: ${stay ? 'đứng yên, vẫn đếm ' : 'đi tới '}${nm[i]}` : 'Điểm xuất phát'}); });
        seq(3, i => { const done = c[i] - (k && st[k] === i && fall < 1 ? 1 : 0); w.text([CT[i][0], CT[i][1] - .3, 0], done + ' lần', {c: done ? 'g' : 'd', w: 700, dy: 9}); w.grip('w' + i, [XY[i][0] + .39, XY[i][1] - .39, tall(i)], {r: .085, move: 'z', c: 'p', label: 'Trọng số của ' + nm[i], val: String(W[i])}); });
        w.hud(200, 293, 'thẻ đỏ: bị từ chối, đứng yên mà vẫn đếm', {c: 'r', z: 12, o: k && pr.slice(1, k + 1).some(q => !q[1]) ? 1 : 0});
      }};
  },
  say({k, u}) { const a = sum(u.w); return k < 11 ? 'Đi lên cột cao hơn thì luôn được. Đi xuống thì chỉ được theo tỉ lệ hai chiều cao.' : `Về lâu dài phải là ${u.w.map((x, i) => 'ABC'[i] + ' ' + pc(x / a)).join(', ')}. Mới 12 lần đếm nên còn lệch nhiều. Kéo một cột cao lên rồi xem bộ hành ở lại đó bao lâu.`; },
  grab: Object.fromEntries([0, 1, 2].map(i => ['w' + i, (p, {u}) => { u.w = u.w.map((x, j) => j === i ? clamp(Math.round((p[2] - .12) / .24), 1, 6) : x); }]))
};

/* Niềm tin theo số lần nghe báo, và theo độ chuẩn của tín hiệu. */
const believe = (o, a) => { const b = [.5]; o.forEach(c => { const p = b.at(-1), l = c === 'L' ? a : 1 - a; b.push(p * l / (p * l + (1 - p) * (1 - l))); }); return b; };
SPACE.belief = {
  view: {at: [-.08, -.2, .72], span: 4.5, yaw: -22, pitch: 27, floor: 0},
  own: () => ({a: .8, from: '', o: null}),
  make(v, u) {
    const o = u.from === v.o && u.o ? u.o : [...v.o], b = believe(o, u.a), X = t => (t - 2) * .95, Y = a => (a - .5) / .45 * 2.1 - .75, Z = p => .02 + p * 1.55, C = i => [X(i + .5), -1.35, .17];
    return {
      caps: b.map((p, i) => i ? `Nghe báo “${o[i - 1] === 'L' ? 'trái' : 'phải'}”: niềm tin vào cửa trái thành ${pc(p)}.` : `Chưa biết cửa nào đúng nên ta chia 50/50. Mỗi tín hiệu đúng ${pc(u.a)}.`),
      draw(w, s, {k}) {
        const t = k ? k - 1 + ease(s(k)) : 0, rows = seq(25, j => believe(o, mix(.5, .95, j / 24))), f = (r, x) => { const i = Math.min(3, Math.floor(x)); return mix(r[i], r[i + 1], x - i); };
        w.grid({x: [X(0), X(4)], y: [Y(.5), Y(.95)], step: .475});
        if (t > .01) w.skin((a, c) => [X(a * t), mix(Y(.5), Y(.95), c), Z(f(rows[Math.round(c * 24)], a * t))], {n: [32, 24], c: 'o', c2: 'b', lo: Z(0), hi: Z(1), o: .5}); w.line([[X(0), Y(.5), Z(.5)], [X(0), Y(.95), Z(.5)]], 'd', {r: .014});
        seq(5, i => { const q = i <= k ? (i === k && k ? s(k) : 1) : 0; if (q < .5) return; const p = b[i], y = Y(u.a), g = part(q, .5, 1); w.box([X(i), y, Z(p) / 2], [.15, .15, Z(p)], 'b', {o: g, tip: `Sau ${i} lần nghe: tin cửa trái ${pc(p)}`}); w.box([X(i), y, (Z(p) + Z(1)) / 2], [.15, .15, Math.max(.004, Z(1) - Z(p))], 'o', {o: g, tip: `Sau ${i} lần nghe: tin cửa phải ${pc(1 - p)}`}); });
        const p = f(b, t), at = [X(t), Y(u.a), Z(p)]; if (t > .01) w.line(seq(33, i => [X(t * i / 32), Y(u.a), Z(f(b, t * i / 32))]), 'g', {r: .028});
        w.text([X(0), Y(u.a), Z(.2)], 'trái', {c: 'b', a: 'end', dx: -9, w: 700}); w.text([X(0), Y(u.a), Z(.8)], 'phải', {c: 'o', a: 'end', dx: -9, w: 700});
        w.grip('acc', at, {r: .11, c: 'g', move: 'y', label: 'Độ chuẩn của tín hiệu', val: pc(u.a)}); w.text(k ? [X(t), Y(u.a), Z(1)] : at, pc(p), {w: 700, z: 15, a: k ? 'middle' : 'start', dx: k ? 0 : 12, dy: k ? -12 : -10});
        o.forEach((c, i) => { w.ball(C(i), .17, i < k ? (c === 'L' ? 'b' : 'o') : 's3', {tap: 'o' + i, label: `Tín hiệu ${i + 1}: ${c === 'L' ? 'trái' : 'phải'}, chạm để đổi`}); w.text(C(i), c === 'L' ? 'T' : 'P', {w: 700, o: i < k ? 1 : .45}); });
        w.text([X(4), Y(.5), 0], 'đúng 50%', {c: 'd', z: 12, a: 'start', dx: 5}); w.text([X(4), Y(.95), 0], 'đúng 95%', {c: 'd', z: 12, a: 'start', dx: 5, dy: 4});
      }};
  },
  say({k, u}) { return k < 1 ? `Tín hiệu đang đúng ${pc(u.a)}. Nắm chấm xanh lá kéo ra xa hay lại gần để đổi độ chuẩn.` : u.a < .52 ? 'Tín hiệu đúng 50% thì cũng như tung đồng xu: nghe bao nhiêu lần niềm tin vẫn nằm yên.' : k < 4 ? 'Mặt cong là niềm tin ở mọi độ chuẩn. Càng ra xa, tín hiệu càng chuẩn, mặt càng dốc.' : 'Chạm một viên T hoặc P để đổi lời báo. Đổi chỗ hai lời báo thì điểm cuối vẫn vậy.'; },
  grab: {acc(p, {u}) { u.a = Math.round(clamp((p[1] + .75) / 2.1 * .45 + .5, .5, .95) * 100) / 100; }},
  press(id, {u, v}) { const o = u.from === v.o && u.o ? [...u.o] : [...v.o], i = +id.slice(1); o[i] = o[i] === 'L' ? 'R' : 'L'; u.o = o; u.from = v.o; }
};

/* K-means: chiều cao là khoảng cách bình phương tới tâm, nên mỗi tâm là đáy một cái chảo. */
const cloud = (() => { const r = K.rng(9), g = K.gauss; return [...seq(9, () => [90 + g(r) * 24, 80 + g(r) * 22]), ...seq(9, () => [300 + g(r) * 26, 95 + g(r) * 24]), ...seq(9, () => [200 + g(r) * 28, 200 + g(r) * 16])]; })();
const first = {a: [[60, 190], [210, 40], [350, 190]], b: [[50, 60], [80, 110], [120, 60]]}, d2 = (p, z) => (p[0] - z[0]) ** 2 + (p[1] - z[1]) ** 2, bowl = d => 1.75 * (1 - Math.exp(-d / 12000));
SPACE.kmeans = {
  view: {at: [-.02, 0, .5], span: 5.5, yaw: -14, pitch: 48, floor: -.03},
  own: () => ({from: '', c: null}),
  make(v, u) {
    let c = u.from === v.i && u.c ? u.c : first[v.i]; const c0 = c, hist = [[c, null]];
    for (let i = 0; i < 4; i++) { const as = cloud.map(p => c.map(z => Math.hypot(z[0] - p[0], z[1] - p[1])).reduce((b, d, j, a) => d < a[b] ? j : b, 0)); hist.push([c, as]); c = c.map((z, j) => { const g = cloud.filter((_, i) => as[i] === j); return g.length ? [sum(g.map(a => a[0])) / g.length, sum(g.map(a => a[1])) / g.length] : z; }); hist.push([c, as]); }
    const X = x => (x - 200) / 62, Y = y => (130 - y) / 62, cc = ['b', 'o', 'g'];
    return {hist, draw(w, s, {k}) {
      const [cn, as] = hist[k], [cp, ap] = hist[Math.max(0, k - 1)], t = ease(s(k)), now = cn.map((z, j) => [mix(cp[j][0], z[0], t), mix(cp[j][1], z[1], t)]), turn = k % 2 === 1;
      w.surf((x, y) => bowl(Math.min(...now.map(z => d2([x * 62 + 200, 130 - y * 62], z)))), {x: [-2.95, 2.85], y: [-1.85, 1.9], n: [48, 32], c: 's3', c2: 'p', lo: 0, hi: 2.1, o: .8});
      cloud.forEach((p, i) => { const own = as ? as[i] : -1, was = ap ? ap[i] : -1, near = Math.min(...now.map(z => d2(p, z))), a = own < 0 ? near : d2(p, now[own]), b = was < 0 ? near : d2(p, now[was]), z = bowl(turn ? mix(b, a, t * t) : a), shown = turn && t < .5 ? was : own;
        if (as && was !== own && was >= 0 && turn && t < 1) w.rod([X(p[0]), Y(p[1]), bowl(b)], [X(p[0]), Y(p[1]), bowl(a)], .012, 'r', {o: .8});
        else if (own >= 0 && z - bowl(near) > .04) w.rod([X(p[0]), Y(p[1]), bowl(near)], [X(p[0]), Y(p[1]), z], .01, cc[own], {o: .8}); // lơ lửng: tâm khác đã gần hơn
        w.ball([X(p[0]), Y(p[1]), z + .07], .075, shown < 0 ? 'd' : cc[shown], {tip: own < 0 ? 'Chưa thuộc cụm nào' : `Cách tâm của mình $${NM(Math.sqrt(a) / 62)}$, bình phương là $${NM(a / 3844)}$`}); });
      now.forEach((z, j) => { const q = [X(z[0]), Y(z[1])]; w.ring([...q, .05], .17, [0, 0, 1], cc[j], {r: .035, m: 28}); w.rod([...q, .03], [...q, .42], .025, cc[j]); w.cone([...q, .56], [...q, .38], .1, cc[j], {tip: `Tâm ${j + 1}`}); });
      c0.forEach((z, j) => { const q = [X(z[0]), Y(z[1])], on = a => [X(a[0]), Y(a[1]), bowl(Math.min(...now.map(y => d2(a, y)))) + .05];
        if (k) { const way = [...hist.slice(0, k).filter((_, i) => i % 2 === 0).map(h => h[0][j]), now[j]]; w.line(way.flatMap((a, i) => i ? seq(6, m => on([0, 1].map(x => mix(way[i - 1][x], a[x], (m + 1) / 6)))) : [on(a)]), cc[j], {r: .018}); }
        w.grip('c' + j, [...q, k ? bowl(Math.min(...now.map(y => d2(z, y)))) + .08 : .1], {r: k ? .06 : .12, c: k ? 't' : cc[j], label: `Chỗ đặt tâm ${j + 1}`, val: `${N(q[0], 1)}; ${N(q[1], 1)}`}); });
      w.hud(200, 292, 'càng cao là càng xa tâm gần nhất', {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) {
    const h = this.make(v, u).hist, [c, as] = h[k]; if (!as) return 'Mỗi tâm là đáy một cái chảo. Nắm chấm ở đáy chảo để đặt tâm ban đầu chỗ khác.';
    const J = NM(sum(cloud.map((p, i) => d2(p, c[as[i]]))) / 3844, 1), old = k > 1 ? h[k - 1][1] : null, n = old ? as.filter((a, i) => a !== old[i]).length : 27;
    return k % 2 ? `${old ? n ? `Có ${n} điểm đổi cụm và rơi xuống chảo gần hơn.` : 'Không điểm nào đổi cụm nữa.' : 'Mỗi điểm nhận màu của chảo nó đang nằm.'} Tổng bình phương khoảng cách: $${J}$.` : `Tâm về giữa nhóm nên cả nhóm hạ thấp xuống. Tổng bình phương khoảng cách: $${J}$.`;
  },
  grab: Object.fromEntries([0, 1, 2].map(j => ['c' + j, (p, {u, v}) => { const c = u.from === v.i && u.c ? u.c : first[v.i]; u.from = v.i; u.c = c.map((z, i) => i === j ? [clamp(Math.round(p[0] * 62 + 200), 30, 365), clamp(Math.round(130 - p[1] * 62), 25, 230)] : z); }]))
};

/* Trọng số: chiều sâu là độ lệch d giữa hai phân phối. Càng vào sâu, một mẫu càng nuốt hết phần. */
const drawn = (() => { const r = K.rng(17); return seq(14, () => K.gauss(r)); })();
const shares = d => { const a = drawn.map(x => Math.exp(d * x - d * d / 2)), t = sum(a); return a.map(x => x / t); }, essOf = d => 1 / sum(shares(d).map(a => a * a));
SPACE.importance = {
  view: {at: [.95, -.15, .5], span: 4.95, yaw: -24, pitch: 30, floor: 0},
  make(v) {
    const d = +v.d, S = shares(d), ess = essOf(d), X = x => x * .88, Y = a => -1.1 + a * .95, F = -1.75, H = 3.8, raw = drawn.map(x => Math.exp(d * x - d * d / 2)), range = seq(16, i => shares(i * .2)), by = seq(14).sort((i, j) => drawn[i] - drawn[j]);
    return {draw(w, s) {
      const a = ease(s(1)), b = ease(s(2)), y = Y(d), hill = (m, c) => { w.line(seq(61, i => { const x = -2.3 + i * 6.6 / 60; return [X(x), F, .02 + Math.exp(-((x - m) ** 2) / 2) * .75]; }), c, {r: .026}); w.skin((p, q) => { const x = -2.3 + p * 6.6; return [X(x), F, .02 + q * Math.exp(-((x - m) ** 2) / 2) * .75]; }, {n: [60, 1], wire: 0, c, o: .16}); };
      w.grid({x: [X(-2.3), X(4.1)], y: [Y(0), Y(3)], step: .575}); hill(0, 'b'); hill(d, 'o');
      if (b > 0) w.skin((p, q) => { const i = by[Math.round(p * 13)], j = Math.round(q * 15); return [X(drawn[i]), Y(j * .2), .01 + range[j][i] * H * b]; }, {n: [13, 15], wire: 1, c: 'p', o: .42});
      drawn.forEach((x, i) => { const z = S[i] * H, tip = `Mẫu $x=${NM(x)}$: trọng số $${NM(raw[i])}$, chiếm ${pc(S[i])} tổng`; w.ball([X(x), F, .06], .06, 'b', {tip}); w.rod([X(x), F, .02], [X(x), y, .02], .007, 'd', {o: .7}); w.box([X(x), y, Math.max(.01, z * a) / 2 + .01], [.11, .11, Math.max(.01, z * a)], 'p', {tip}); w.ball([X(x), y, z * a + .07], .06, 'p', {tip}); });
      w.rod([X(-2.3), y, .02], [X(4.1), y, .02], .016, 'o'); w.grip('gap', [X(4.1), y, .05], {r: .11, c: 'o', move: 'y', label: 'Độ lệch giữa hai phân phối', val: N(d, 1)});
      w.text([X(-1.1), F, .42], 'ta rút', {c: 'b', a: 'end', dx: -4, dy: -4}); w.text([X(d), F, .77], 'ta cần', {c: 'o', dy: -9}); w.text([X(4.1), y, .05], `lệch ${N(d, 1)}`, {c: 'o', dy: -15}); w.hud(200, 292, s(2) > .5 ? `ESS ≈ ${N(ess, 1)} / 14` : 'mỗi chấm là một mẫu', {c: s(2) > .5 ? 'r' : 'd', w: s(2) > .5 ? 700 : 500, z: 15});
    }};
  },
  say({k, v}) { const S = shares(+v.d), m = Math.max(...S); return k < 1 ? 'Kéo thanh cam ra xa: quả đồi cam trượt khỏi quả đồi xanh.' : k < 2 ? `Chiều cao cột là phần của mẫu ấy trong tổng trọng số. Cột cao nhất chiếm ${pc(m)}.` : `Dãy núi mờ là trọng số ở mọi độ lệch. Ở chỗ đang đứng, một mẫu chiếm ${pc(m)}.`; },
  grab: {gap(p, {set}) { set('d', (p[1] + 1.1) / .95); }}
};

/* Lấy mẫu: thanh xác suất là một lát cắt của tấm bản đồ theo temperature. */
SPACE.cdfsample = {
  view: {at: [.2, .1, .36], span: 4.3, yaw: -13, pitch: 38, floor: -.02},
  make(v) {
    const T = +v.T, nm = ['mèo', 'chó', 'cá', 'xe'], c = ['b', 'g', 'o', 'p'], us = [.31, .72, .08, .93, .55, .84], soft = t => { const p = K.soft([2, 1.2, .4, -.6].map(a => a / t)), q = [0]; p.forEach(a => q.push(q.at(-1) + a)); q[4] = 1; return [p, q]; };
    const [p, cum] = soft(T), pick = u => p.findIndex((_, i) => u < cum[i + 1]), X = u => (u - .5) * 4.5, Y = t => (t - .2) / 2.8 * 2.6 - 1.05, map = seq(29, j => soft(.2 + j * .1)[1]);
    return {draw(w, s, {k}) {
      const y = Y(T), h = .26, open = ease(s(1));
      if (open) p.forEach((_, i) => w.skin((a, b) => { const j = Math.round(b * 28), t = mix(T, .2 + j * .1, open), q = map[j]; return [X(mix(q[i], q[i + 1], a)), Y(t), .005]; }, {n: [1, 28], wire: 0, c: c[i], o: .42}));
      w.line([[X(0), Y(.2), .01], [X(1), Y(.2), .01], [X(1), Y(3), .01], [X(0), Y(3), .01], [X(0), Y(.2), .01]], 'l', {r: .012});
      p.forEach((a, i) => { w.box([X((cum[i] + cum[i + 1]) / 2), y, h / 2], [Math.max(.004, a * 4.5 - .025), .36, h], c[i], {tip: `“${nm[i]}” chiếm đoạn dài ${pc(a)}`}); if (a > .085) w.text([X((cum[i] + cum[i + 1]) / 2), y - .19, h / 2], nm[i], {w: 700}); });
      const cnt = [0, 0, 0, 0]; us.slice(0, k).forEach((u, n) => { const q = s(n + 1), f = part(q, 0, .75), z = mix(1.75, h + .1, f * f), i = pick(u), last = n === k - 1; if (q === 1) cnt[i]++; const hop = q > .75 ? .12 * Math.sin((q - .75) * 4 * Math.PI) : 0;
        if (open === 1) w.rod([X(u), Y(.2), .02], [X(u), Y(3), .02], .009, 't', {o: last ? .8 : .28}); w.ball([X(u), y, z + hop], .1, last ? 'r' : 't', {tip: `Số ${N(u)} rơi vào đoạn “${nm[i]}”`});
        if (last) { w.dash([X(u), y, h], [X(u), y, 1.75], 'r', {r: .008}); w.text([X(u), y, z + hop], N(u), {c: 'r', w: 700, dy: -16}); } });
      w.grip('heat', [X(1) + .2, y, h / 2], {r: .1, c: 'o', move: 'y', label: 'Temperature', val: N(T, 1)}); w.text([X(1) + .2, y, h / 2], 'T = ' + N(T, 1), {c: 'o', w: 700, dy: 28, dx: -4});
      nm.forEach((n, i) => w.hud(74 + i * 84, 290, `${n} ${cnt[i]} lần`, {c: c[i], w: 700}));
    }};
  },
  say({k, v}) { return k < 1 ? 'Thanh dài đúng bằng 1, chia cho bốn token. Bấm chạy để ném số vào.' : k < 6 ? 'Tấm bản đồ dưới sàn là thanh xác suất ở mọi temperature, thanh đang dùng là một lát của nó.' : +v.T < .5 ? 'Thanh đang nằm ở vùng lạnh, đoạn “mèo” gần như chiếm hết.' : 'Kéo thanh ra xa hay lại gần. Sáu con số vẫn đứng yên, nhưng màu dưới chân chúng đổi.'; },
  grab: {heat(p, {set}) { set('T', (p[1] + 1.05) / 2.6 * 2.8 + .2); }}
};

}

{ const K = ANIM_V5.kit;
/* Bảng broadcast, LayerNorm, diện tích của backprop, chiếc loa residual, nấc số, 100 người, bản cập nhật trực giao. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = x => x * x * (3 - 2 * x), late = (x, i, n) => ease(clamp(x * (1 + (n - 1) * .25) - i * .25, 0, 1)); // vật thứ i khởi hành trễ hơn một chút
const post = (w, x, y, h, a, c, o = {}) => w.box([x, y, Math.max(.03, h) / 2], [a, a, Math.max(.03, h)], c, o);

/* Dự đoán đứng ở phía sau, nhãn đứng bên trái. Sai shape thì cả hai nhân bản thành bảng 3 x 3, chiều cao là độ lệch. */
SPACE.broadcast = {
  view: ({v}) => v.m === 'bad' ? {at: [-.2, .32, .4], span: 4.2, yaw: 22, pitch: 46, floor: 0} : {at: [0, .1, .4], span: 3.7, yaw: 22, pitch: 34, floor: 0},
  own: () => ({p: [1, 2, 3]}),
  make(v, u) {
    const bad = v.m === 'bad', p = u.p, y = [1, 2, 3], D = seq(3, i => seq(3, j => p[j] - y[i])), one = sum(p.map((a, j) => (a - y[j]) ** 2)) / 3, all = sum(D.flat().map(d => d * d)) / 9, right = one === 0, S = .8, H = .3, X = j => (j - 1) * S, Y = i => (1 - i) * S, say = a => a.map(x => NM(x)).join(';\\ ');
    return {
      caps: [right ? 'Dự đoán là 1, 2, 3 và nhãn cũng là 1, 2, 3. Mô hình đoán đúng hết.' : `Dự đoán của bạn là $${say(p)}$, còn nhãn là $1;\\ 2;\\ 3$.`,
        bad ? 'Nhãn lại đứng dọc, nên thư viện kéo cả hai ra thành bảng $3\\times3$.' : 'Hai vector nằm cùng chiều nên được ghép từng cặp.',
        bad ? 'Mỗi ô là một dự đoán trừ một nhãn. Chỉ đường chéo mới là cặp đúng.' : right ? 'Hiệu của từng cặp đều bằng 0.' : `Hiệu của ba cặp là $${say(p.map((a, j) => a - y[j]))}$.`,
        bad ? right ? 'Trung bình bình phương là $12/9\\approx1{,}33$, dù mô hình đoán đúng hết.' : `Trung bình bình phương của cả chín ô là $${NM(all)}$, trong khi ba cặp đúng chỉ cho $${NM(one)}$.` : right ? 'Loss bằng 0, đúng như ta mong đợi.' : `Loss là trung bình bình phương của ba cặp: $${NM(one)}$.`],
      draw(w, s) {
        const a = s(1), b = ease(s(2)), c = ease(s(3)), back = bad ? 1.75 : .95;
        p.forEach((q, j) => { post(w, X(j), back, q * H, .4, 'b', {tip: `Dự đoán ${j + 1}: $${NM(q)}$`}); w.text([X(j), back, q * H], N(q), {dy: -14, w: 700, c: 'b'}); w.grip('p' + j, [X(j), back, q * H], {r: .09, c: 'b', move: 'z', label: `Dự đoán thứ ${j + 1}`, val: N(q)}); });
        if (bad) {
          y.forEach((q, i) => { post(w, -1.78, Y(i), q * H, .4, 'g', {tip: `Nhãn ${i + 1}: $${q}$`}); w.text([-1.78, Y(i), q * H], q, {dy: -8, w: 700, c: 'g'}); });
          D.forEach((r, i) => r.forEach((d, j) => {
            const e = late(a, i, 3), f = late(a, j, 3), h = mix(Math.abs(d), d * d, c) * H * b, tip = `$${NM(p[j])}-${y[i]}=${NM(d)}$, ${i === j ? 'đúng cặp' : 'sai cặp'}`;
            if (a) w.box([X(j), Y(i), .008], [S * .94, S * .94, .016], i === j ? 'g' : 's3', {o: i === j ? .35 * a : a});
            if (a && b < 1) { post(w, mix(X(j), X(j) - .15, e), mix(back, Y(i), e), p[j] * H, .26, 'b', {o: (1 - b) * .96}); post(w, mix(-1.78, X(j) + .15, f), Y(i), y[i] * H, .26, 'g', {o: (1 - b) * .96}); }
            if (b) { post(w, X(j), Y(i), h, .5, i === j ? 'g' : 'o', {tip}); w.text([X(j), Y(i), Math.max(.03, h)], N(c > .5 ? d * d : d), {dy: -7, w: 700, o: b}); }
          }));
          if (c) { const z = all * H * c; w.sheet([X(0) - S / 2, Y(2) - S / 2, z], [3 * S, 0, 0], [0, 3 * S, 0], 'r', {o: .3 * c}); w.text([X(2) + S / 2, Y(2) - S / 2, z], 'mức trung bình', {c: 'r', dx: 8, dy: 2, a: 'start', o: c, z: 12}); }
          w.text([X(0) - .38, back, 0], 'dự đoán', {c: 'b', a: 'end', dy: -6}); w.text([-1.78, Y(2) - .35, 0], 'nhãn', {c: 'g', dy: 8});
        } else {
          const g = ease(a);
          y.forEach((q, j) => { const x = mix(X(j), X(j) + .2, g), z = mix(-1.05, back - .26, g); post(w, x, z, q * H, mix(.4, .26, g), 'g', {tip: `Nhãn ${j + 1}: $${q}$`}); if (g < .5) w.text([x, z, q * H], q, {dy: -8, w: 700, c: 'g', o: 1 - 2 * g});
            if (b) { const d = p[j] - q, h = mix(Math.abs(d), d * d, c) * H * b; w.arrow([X(j), back - .5, .03], [X(j), mix(back - .5, -.15, b), .03], 'd', {r: .018}); post(w, X(j), -.5, h, .56, d ? 'o' : 'g', {o: b, tip: `$${NM(p[j])}-${q}=${NM(d)}$`}); w.text([X(j), -.5, h], N(c > .5 ? d * d : d), {dy: -7, w: 700, o: b}); } });
          w.text([X(0) - .45, back, 0], 'dự đoán', {c: 'b', a: 'end'}); w.text([X(0) - .45, mix(-1.05, back - .5, g), 0], 'nhãn', {c: 'g', a: 'end', o: 1 - g});
        }
        if (c) w.hud(200, 290, `loss ${bad && right ? '≈ ' : '= '}${N(bad ? all : one)}`, {c: bad ? 'r' : one ? 'o' : 'g', w: 700, z: 16, o: c});
      }};
  },
  say({k, u, v}) {
    const one = sum(u.p.map((a, j) => (a - j - 1) ** 2)) / 3, all = sum(u.p.map(a => (a - 2) ** 2 + 2 / 3)) / 3;
    if (k < 3) return 'Nắm đỉnh một cột xanh dương để đổi dự đoán của mô hình.';
    if (v.m !== 'bad') return one ? `Loss là $${NM(one)}$. Kéo mỗi cột xanh dương về đúng nhãn của nó thì loss về 0.` : 'Mỗi dự đoán chỉ so với nhãn của chính nó.';
    return u.p.every(a => a === 2) ? 'Cả ba dự đoán bằng 2 thì loss xuống thấp nhất, $0{,}67$. Lỗi shape này đang dạy mô hình chỉ đoán số trung bình.' : `Bảng chín ô cho $${NM(all)}$, ba cặp đúng cho $${NM(one)}$. Thử kéo cả ba dự đoán về 2 xem loss sai này tăng hay giảm.`;
  },
  grab: Object.fromEntries([0, 1, 2].map(j => ['p' + j, (p, {u}) => { u.p = u.p.map((a, i) => i === j ? clamp(Math.round(p[2] / .3 * 2) / 2, 1, 3) : a); }]))
};

/* Ba hàng là cùng bốn số ở ba độ lớn khác nhau. Chuẩn hóa xong thì ba hàng giống hệt nhau. */
SPACE.norm = {
  view: {at: [-.3, .1, .33], span: 4.85, yaw: -27, pitch: 30, floor: -.72},
  own: () => ({b: [2, 4, 6, 12]}),
  make(v, u) {
    const rows = [['10', 'gấp 10', a => a * 10], ['s', 'cộng 20', a => a + 20], ['1', 'gốc', a => a]].map(([id, name, f], r) => { const x = u.b.map(f), mu = sum(x) / 4, sd = Math.sqrt(sum(x.map(a => (a - mu) ** 2)) / 4), c = x.map(a => a - mu); return {id, name, x, mu, sd, c, z: c.map(a => sd > 1e-9 ? a / sd : 0), y: (1 - r) * 1.3}; }), me = rows.find(r => r.id === v.m), X = i => (i - 1.5) * .82, H = .0165;
    return {
      caps: [`Bốn đặc trưng là ${me.x.map(a => N(a)).join(', ')}, có trung bình $\\mu=${NM(me.mu)}$.`, 'Trừ trung bình: các cột giờ cân quanh 0.', me.sd > 1e-9 ? `Chia cho độ lệch chuẩn $\\sigma=${NM(me.sd)}$: chỉ còn lại hình dạng tương đối.` : 'Bốn số bằng nhau nên $\\sigma=0$. Không còn khác biệt nào để giữ lại.'],
      draw(w, s, {x: t}) {
        const a = ease(s(1)), b = ease(s(2));
        rows.forEach(r => {
          const on = r === me, lab = b > .5 ? r.z : a > .5 ? r.c : r.x;
          r.x.forEach((q, i) => { const h = mix(mix(q * H, r.c[i] * H, a), r.z[i] * .52, b); w.box([X(i), r.y, h / 2], [.46, .46, Math.max(.02, Math.abs(h))], h >= 0 ? 'b' : 'r', {o: on ? 1 : .42, tip: `Hàng ${r.name}, số thứ ${i + 1}: $${NM(lab[i])}$`}); if (on) w.text([X(i), r.y - .23, h], N(lab[i]), {w: 700, dy: h >= 0 ? -8 : 11}); });
          w.rod([X(0) - .4, r.y, 0], [X(3) + .4, r.y, 0], .012, on ? 't' : 'l');
          if (b < .5) w.dash([X(0) - .4, r.y, r.mu * H * (1 - a)], [X(3) + .4, r.y, r.mu * H * (1 - a)], 'o', {r: .014, o: (on ? 1 : .4) * (1 - b * 2)});
          w.box([X(0) - .6, r.y, 0], [.2, .3, .05], on ? 'o' : 'd', {tap: r.id, label: `Chọn hàng ${r.name}`, o: on ? 1 : .6, tip: `Hàng ${r.name}: $\\mu=${NM(r.mu)}$, $\\sigma=${NM(r.sd)}$`}); w.text([X(0) - .78, r.y, 0], r.name, {a: 'end', c: on ? 'o' : 'd', w: on ? 700 : 500});
        });
        if (t < .02) rows[0].x.forEach((q, i) => w.grip('f' + i, [X(i), rows[0].y, q * H], {r: .09, c: 'b', move: 'z', label: `Đặc trưng thứ ${i + 1}`, val: N(u.b[i])}));
        w.hud(200, b > .5 ? 22 : 291, b > .5 ? 'cả ba hàng cho cùng một đầu ra' : a > .5 ? 'hàng nào cũng cân quanh 0, nhưng độ lớn còn khác' : 'gạch cam: trung bình của từng hàng', {c: b > .5 ? 'g' : 'd', z: 13, w: b > .5 ? 700 : 500});
      }};
  },
  say({k, u}) { return k ? 'Chạm vào tên một hàng để xem số của hàng đó.' : `Bốn số gốc: ${u.b.join(', ')}. Kéo đỉnh các cột ở hàng sau cùng để đổi chúng.`; },
  press(id, {set}) { set('m', id); },
  grab: Object.fromEntries([0, 1, 2, 3].map(i => ['f' + i, (p, {u}) => { u.b = u.b.map((a, j) => j === i ? clamp(Math.round(p[2] / .165), 0, 13) : a); }]))
};

/* Phép nhân là một mảnh sàn x nhân w. Đẩy w thêm 1 thì sàn rộng ra x ô, mỗi ô làm loss đổi z - y. */
SPACE.backprop = {
  view: ({u, v}) => { const g = Math.max(0, u.x - 2) * .3 + Math.max(0, u.w - 3) * .5 + Math.max(0, Math.max(u.x * u.w, +v.y) - 7) * .09; return {at: [-.12 + g * .12 + Math.max(0, u.x - 2) * .45, .85 + g * .2, .5 + g * .22], span: 3.7 + g, yaw: -24, pitch: 38, floor: 0}; },
  own: () => ({x: 2, w: 3}),
  make(v, u) {
    const y = +v.y, x = u.x, m = u.w, z = x * m, e = z - y, l = e * e / 2, A = .52, B = .19, n = Math.abs(e), he = Math.min(.3, 1.7 / Math.max(1, n)), bx = -1.62;
    return {
      caps: ['Đây là mạng nhỏ nhất có thể: nhân hai số rồi so kết quả với nhãn.', `Đi tới: $z=${x}\\times${m}=${z}$.`, `So với nhãn: loss là $\\tfrac12(${z}-${y})^2=${NM(l)}$.`, `Bắt đầu đi về: loss đổi theo $z$ với tốc độ $z-y=${NM(e)}$.`, `Qua phép nhân, gradient tới $x$ là $${NM(e)}\\times${m}=${NM(m * e)}$, tới $w$ là $${NM(e)}\\times${x}=${NM(x * e)}$.`],
      draw(w, s) {
        const a = s(1), b = ease(s(2)), c = ease(s(3)), d = ease(s(4)), at = (i, j) => [A * (i + .5), A * (j + .5), 0];
        seq(x, i => w.box([at(i, 0)[0], -.3, .07], [A * .9, .2, .14], 'b', {tip: `$x=${x}$: chiều rộng của mảnh sàn`})); seq(m, j => w.box([-.3, at(0, j)[1], .07], [.2, A * .9, .14], 'b', {tip: `$w=${m}$: chiều sâu của mảnh sàn`}));
        w.text([x * A / 2, -.45, 0], `x = ${x}`, {dy: 10, w: 700}); w.text([-.45, m * A / 2, .1], `w = ${m}`, {a: 'end', dx: -4, w: 700});
        seq(x, i => seq(m, j => { const f = ease(clamp(a * (1 + z * .12) - (i + j * x) * .12, 0, 1)), p = at(i, j); if (f) w.box([p[0], p[1], .03 + (1 - f) * .7], [A * .92, A * .92, .06], 'b', {o: f, tip: `Mảnh sàn có ${x} × ${m} = ${z} ô, đó là $z$`}); }));
        w.line([[0, 0, .01], [x * A, 0, .01], [x * A, m * A, .01], [0, m * A, .01], [0, 0, .01]], 'd', {r: .01});
        // Hai cột đo: z và nhãn y.
        const up = clamp(a * 1.6 - .6, 0, 1), hz = z * B * ease(up);
        w.box([bx + .24, .9, y * B / 2], [.36, .36, y * B], 'g', {tip: `Nhãn $y=${y}$`}); w.text([bx + .24, .9, 0], `y = ${y}`, {c: 'g', dy: 22, dx: 6, w: 700}); w.grip('y', [bx + .24, .9, y * B], {r: .1, c: 'g', move: 'z', label: 'Nhãn y', val: String(y)});
        if (up) { const cut = e > 0 ? n * B * b : 0; w.box([bx - .24, .9, (hz - cut) / 2], [.36, .36, hz - cut], 'b', {tip: `$z=${z}$`}); w.text([bx - .24, .9, 0], `z = ${z}`, {c: 'b', dy: 22, dx: -14, w: 700, o: up}); }
        const lo = Math.min(z, y) * B, block = (p, k, o = 1, tip = '') => seq(n, q => w.box([p[0], p[1], p[2] + he * (q + .5)], [A * k, A * k, he * .9], 'r', {o, tip}));
        if (b && n) { const g = n * B * b; w.box([bx - .24, .9, e > 0 ? z * B - g / 2 : lo + g / 2], [.36, .36, g], 'r', {o: e > 0 ? 1 : .4, tip: e > 0 ? `$z$ thừa ${n}` : `$z$ còn thiếu ${n}`}); }
        if (b) w.text([bx, .9, Math.max(z, y) * B], `loss ${N(l)}`, {c: 'r', w: 700, dy: -22, o: b});
        // Đi về: chồng khối cao |z - y| bay tới góc sàn, rồi nhân ra dọc hai mép.
        if (c && d < 1) { const q = w.lerp([bx, .9, lo], [A * (x + .55), A * (m + .55), 0], c); q[2] += Math.sin(c * Math.PI) * .45; block(q, .84, 1 - d); if (c > .9 && !d) w.text([q[0], q[1], n * he], `${e > 0 ? '+' : ''}${N(e)} mỗi ô`, {c: 'r', w: 700, dy: -12}); }
        if (d) {
          seq(x, i => { const p = at(i, m); p[1] += .06; block(w.lerp([A * (x + .55), A * (m + .55), 0], p, d), .84, d, `Tăng $w$ thêm 1 thì thêm ${x} ô: $${NM(e)}\\times${x}=${NM(x * e)}$`); });
          seq(m, j => { const p = at(x, j); p[0] += .06; block(w.lerp([A * (x + .55), A * (m + .55), 0], p, d), .84, d, `Tăng $x$ thêm 1 thì thêm ${m} ô: $${NM(e)}\\times${m}=${NM(m * e)}$`); });
          w.text([x * A / 2, A * (m + 1), n * he], `tới w: ${N(x * e)}`, {c: 'r', w: 700, dy: -10, o: d}); w.text([A * (x + 1.15), A * m / 2, n * he / 2], `tới x: ${N(m * e)}`, {c: 'r', w: 700, a: 'start', dx: 14, dy: 4, o: d});
        }
        w.grip('size', [x * A, m * A, .08], {r: .09, c: 'o', label: 'Góc mảnh sàn: đổi x và w', val: `x ${x}, w ${m}`});
      }};
  },
  say({k, u, v}) { const e = u.x * u.w - v.y; return k < 3 ? 'Kéo chấm cam để đổi $x$ và $w$, kéo đỉnh cột xanh lá để đổi nhãn.' : k < 4 ? `Mỗi ô sàn thêm vào làm loss ${e > 0 ? 'tăng' : e < 0 ? 'giảm' : 'đứng yên'}${e ? ` khoảng $${NM(Math.abs(e))}$` : ''}.` : e ? `Nới $w$ thêm 1 là thêm một dải ${u.x} ô, nên gradient tới $w$ phải nhân với $x=${u.x}$.${e < 0 ? ' Dấu âm: nới ra thì loss giảm.' : ''}` : 'Dự đoán trùng nhãn, chồng khối cao 0, nên không có gradient nào đi về.'; },
  grab: {size(p, {u}) { u.x = clamp(Math.round(p[0] / .52), 1, 3); u.w = clamp(Math.round(p[1] / .52), 1, 4); }, y(p, {set}) { set('y', p[2] / .19); }}
};

/* Mỗi chấm là một tín hiệu. Qua từng nhánh, đám chấm nhận thêm một cú đẩy ngẫu nhiên và loe ra như chiếc loa. */
const walks = seed => {
  const r = K.rng(seed), out = []; for (let t = 0; out.length < 70 && t < 900; t++) { const z = [K.gauss(r), K.gauss(r)], c = [[0, 0]]; for (let k = 0; k < 48; k++) c.push([c[k][0] + K.gauss(r), c[k][1] + K.gauss(r)]); if (c.every(q => Math.hypot(...q) < 11.5) && Math.hypot(...z) < 2.2) out.push({z, c}); }
  const rms = f => Math.sqrt(sum(out.map(p => { const q = f(p); return q[0] ** 2 + q[1] ** 2; })) / out.length), a = rms(p => p.z), b = rms(p => p.c[48]) / Math.sqrt(48);
  return out.map(p => ({z: p.z.map(q => q / a), c: p.c.map(q => q.map(h => h / b))}));
};
const WALK = {}; // mỗi lần lấy mẫu chỉ tính một lần
SPACE.residual = {
  view: {at: [.05, 0, -.1], span: 4.4, yaw: 36, pitch: 17, floor: -1.9},
  own: () => ({seed: 5}),
  make(v, u) {
    const a = v.m === '1' ? 1 : v.m === 's' ? 1 / 48 : 0, sd = k => Math.sqrt(1 + k * a), R = .16, X = k => -2.05 + k * .087, P = WALK[u.seed] = WALK[u.seed] || walks(u.seed), at = (p, k) => { const i = Math.min(47, Math.floor(k)), f = k - i, g = Math.sqrt(a); return [X(k), ...[0, 1].map(d => R * (p.z[d] + g * mix(p.c[i][d], p.c[i + 1][d], f)))]; };
    return {draw(w, s, {x: t}) {
      const k = t * 8;
      w.rod([X(-2), 0, 0], [X(50), 0, 0], .012, 'd', {o: .7});
      if (k > .05) w.skin((p, q) => { const h = k * q, r = R * sd(h); return [X(h), r * Math.cos(p * 2 * Math.PI), r * Math.sin(p * 2 * Math.PI)]; }, {n: [40, 24], c: 'b', o: .28, wire: 0});
      seq(7, i => i * 8).forEach(h => { if (h <= k + .01) w.ring([X(h), 0, 0], R * sd(h), [1, 0, 0], 'b', {r: .012, m: 36}); });
      P.slice(0, 12).forEach(p => { const n = Math.floor(k / 2); if (k > .1) w.line([...seq(n + 1, i => at(p, i * 2)), at(p, k)], 'o', {r: .008, o: .5}); });
      P.forEach((p, i) => { const q = at(p, k); w.ball(q, i < 12 ? .05 : .04, i < 12 ? 'o' : 'b', {tap: 'again', label: 'Lấy mẫu khác', tip: `Một tín hiệu, đang cách tâm $${NM(Math.hypot(q[1], q[2]) / R)}$. Chạm để lấy mẫu khác.`}); });
      w.ring([X(k), 0, 0], R * sd(k), [1, 0, 0], 'g', {r: .025}); w.arrow([X(k), 0, 0], [X(k), 0, -R * sd(k)], 'g', {r: .022, tip: `Độ lệch chuẩn sau ${N(k, 0)} nhánh: $${NM(sd(k))}$`});
      w.text([X(k), 0, -R * sd(k) * .6], N(sd(k)), {c: 'g', w: 700, z: 16, a: 'start', dx: 7 + 9 * clamp(3 - sd(k), 0, 1), dy: 16 * clamp(3 - sd(k), 0, 1)});
      if (t > 5.98) w.grip('mouth', [X(48), 0, R * sd(48)], {r: .1, c: 'o', move: 'z', label: 'Độ loe ở miệng loa', val: N(sd(48))});
      w.hud(14, 290, `đã cộng ${N(k, 0)} nhánh`, {a: 'start', w: 700}); w.hud(105, 18, 'vòng xanh lá: độ lệch chuẩn', {a: 'start', c: 'g', z: 13});
    }};
  },
  say({k, v}) { return k < 6 ? 'Mỗi chấm là một tín hiệu đi từ trái sang phải. Chạm một chấm để lấy mẫu khác.' : v.m === '1' ? 'Các cú đẩy ngẫu nhiên triệt tiêu nhau một phần, nên đám chấm chỉ rộng ra theo $\\sqrt{49}$. Bóp miệng loa bằng chấm cam.' : v.m === 's' ? 'Cả 48 nhánh gộp lại chỉ thêm phương sai 1, bằng đúng phương sai lúc vào.' : 'Nhánh nào cũng ra 0 nên các chấm đi thẳng, chưa học được gì.'; },
  press(id, {u}) { u.seed = u.seed % 40 + 7; },
  grab: {mouth(p, {set}) { const r = p[2] / .16; set('m', r < 1.2 ? '0' : r < 3.6 ? 's' : '1'); }}
};

/* Ba thanh thước, thanh xa hơn có thêm một bit lẻ và nấc dày gấp đôi. Giá trị thật rơi xuống nấc gần nhất của từng thanh. */
SPACE.numerics = {
  view: {at: [.05, .95, .3], span: 4.1, yaw: -16, pitch: 42, floor: 0},
  own: () => ({lo: 6}),
  make(v, u) {
    const p = +v.p; u.lo = clamp(u.lo, Math.max(3, p - 2), p); const lo = u.lo, wide = 2 ** -lo, W = 3.8, X = a => -2 + a / wide * W, Y = r => r * 1.1, g = 2 ** -p, up = [0, .2, .45, .55, .8, 1].map(a => a * g);
    return {draw(w, s, {x: t}) {
      const i = Math.min(4, Math.floor(t)), a = mix(up[i], up[i + 1], t - i), me = p - lo, drop = z => Math.round(z / g) * g;
      seq(3, r => {
        const q = lo + r, h = 2 ** -q, n = 2 ** r, on = q === p, z = Math.round(a / h + 1e-9) * h;
        w.box([-.1, Y(r), .06], [W + .34, .34, .12], on ? 'b' : 's3', {o: on ? .32 : 1, tip: `${q} bit lẻ: quanh số 1, hai nấc cách nhau $${NM(h, 6)}$`});
        seq(n + 1, j => { w.box([X(j * h), Y(r), .17], [.045, .34, .3], on ? 't' : 'd', {tip: j ? `Nấc $1+${NM(j * h, 6)}$` : 'Nấc 1'}); if (on && j < n) w.dash([X((j + .5) * h), Y(r) - .17, .13], [X((j + .5) * h), Y(r) + .17, .13], 'd', {r: .01, gap: .09}); });
        w.text([2.02, Y(r), .1], `${q} bit`, {a: 'start', c: on ? 'b' : 'd', w: on ? 700 : 500}); w.ball([X(z), Y(r), .42], on ? .12 : .08, 'b', {o: on ? 1 : .55, tip: `Thanh ${q} bit lưu thành $${NM(1 + z, 6)}$`});
      });
      const top = [X(a), Y(me), 1.15]; w.dash([X(a), Y(me), 1.1], [X(a), Y(me), .13], 'o', {r: .013}); if (Math.abs(X(drop(a)) - X(a)) > .08) w.arrow([X(a), Y(me), .42], [mix(X(a), X(drop(a)), .8), Y(me), .42], 'o', {r: .02});
      if (t > .9 && 1e-4 <= wide) { w.ball([X(1e-4), Y(me) - .17, .16], .05, 'p', {tip: `$1{,}0001$ nằm ở đây, nên được lưu thành $${NM(1 + drop(1e-4), 6)}$`}); w.text([X(1e-4), Y(me) - .17, .1], '1,0001', {c: 'p', dy: 13, dx: 6, a: 'start', z: 12}); }
      w.text(top, 'giá trị thật', {c: 'o', a: X(a) > .6 ? 'end' : 'start', dx: X(a) > .6 ? 24 : -12, dy: -14, w: 700}); w.grip('bits', top, {r: .11, c: 'o', move: 'y', label: 'Số bit lẻ', val: p + ' bit'});
      w.text([X(0), Y(0) - .2, 0], '1', {dy: 10, dx: -10}); w.text([X(wide), Y(0) - .2, 0], `1 + ${N(wide, 6)}`, {dy: 10});
    }};
  },
  say({k, v}) { return k ? `Nấc gần nhất cách không quá nửa nấc, tức $${NM(2 ** -v.p / 2, 6)}$. Đẩy chấm cam ra xa để thêm bit.` : 'Mỗi thanh thước là một định dạng. Kéo chấm cam sang thanh khác để đổi số bit lẻ.'; },
  grab: {bits(p, {u, set}) { set('p', u.lo + clamp(Math.round(p[1] / 1.1), -1, 3)); }}
};

/* Một trăm người đứng trên sàn. Ai bị báo dương tính thì được nhấc lên tầng kính, rồi xếp thành hai đội. */
SPACE.bayesgrid = {
  view: {at: [0, .05, .5], span: 4.75, yaw: -22, pitch: 35, floor: 0},
  make(v) {
    const p = +v.p, tp = Math.round(p * .9), fp = Math.round((100 - p) * .1), S = .36, Z = 1.25, X = i => (i % 10 - 4.5) * S, Y = i => (Math.floor(i / 10) - 4.5) * S, wt = Math.max(1, Math.ceil(Math.sqrt(tp))), wf = Math.max(1, Math.ceil(Math.sqrt(fp))), gap = .75, whole = (wt + wf - 2) * .3 + gap, spot = (i, n, x0) => [x0 + i % n * .3, (Math.floor(i / n) - (n - 1) / 2) * .3];
    return {draw(w, s) {
      const c = ease(s(3)), lift = Math.max(s(1), s(2)); w.box([0, 0, -.02], [3.8, 3.8, .04], 's3', {o: .8});
      if (lift) { w.sheet([-1.85, -1.85, Z - .01], [3.7, 0, 0], [0, 3.7, 0], 'o', {o: .16 * lift}); w.line([[-1.85, -1.85, Z], [1.85, -1.85, Z], [1.85, 1.85, Z], [-1.85, 1.85, Z], [-1.85, -1.85, Z]], 'o', {r: .012, o: lift}); }
      for (let i = 0; i < 100; i++) {
        const real = i < p, n = real ? i : i - p, pos = real ? n < tp : n < fp, up = pos ? late(real ? s(1) : s(2), n % 6, 6) : 0, q = pos ? spot(n, real ? wt : wf, real ? -whole / 2 : -whole / 2 + (wt - 1) * .3 + gap) : 0, x = pos ? mix(X(i), q[0], c) : X(i), y = pos ? mix(Y(i), q[1], c) : Y(i), z = Z * up, o = pos ? 1 : 1 - .8 * c, col = real ? 'g' : [158, 168, 196], tip = real ? pos ? 'Trường hợp thật, phép thử bắt đúng' : 'Trường hợp thật nhưng bị bỏ sót' : pos ? 'Không phải trường hợp thật, bị báo nhầm' : 'Không phải trường hợp thật, báo đúng là âm tính';
        w.cone([x, y, z], [x, y, z + .27], .1, col, {o, tip}); w.ball([x, y, z + .27], .062, col, {o});
      }
      if (c > .5) { const o = 2 * c - 1; w.text([-whole / 2 + (wt - 1) * .15, -.15 * wt - .1, Z], `${tp} thật`, {c: 'g', w: 700, z: 15, dy: 14, o}); w.text([-whole / 2 + (wt - 1) * .3 + gap + (wf - 1) * .15, -.15 * wf - .1, Z], `${fp} nhầm`, {c: 'd', w: 700, z: 15, dy: 14, o}); }
      if (lift) w.text([-1.85, 1.85, Z], 'tầng báo dương tính', {c: 'o', a: 'start', dy: -12, o: lift});
      const e = Math.max(0, p - 1); w.grip('edge', [X(e) + S * .5, Y(e), .1], {r: .085, c: 'o', label: 'Số trường hợp thật', val: `${p} trên 100`}); w.hud(200, 291, c > .5 ? `${tp} trên ${tp + fp} người ở tầng kính là thật` : `xanh lá: ${p} trường hợp thật`, {c: 'g', w: 700});
    }};
  },
  say({k, v}) { const p = +v.p, tp = Math.round(p * .9), fp = Math.round((100 - p) * .1); return k < 3 ? 'Kéo chấm cam qua đám đông để đổi số trường hợp thật.' : tp < fp ? 'Nhóm còn lại đông hơn hẳn, nên chỉ nhầm 10% cũng đủ lấn át số bắt đúng.' : tp === fp ? 'Bắt đúng và báo nhầm bằng nhau: thấy dương tính thì khả năng là thật chỉ như tung đồng xu.' : 'Trường hợp thật càng nhiều, một kết quả dương tính càng đáng tin. Phép thử vẫn y nguyên.'; },
  grab: {edge(p, {set}) { const S = .36, r = clamp(Math.round(p[1] / S + 4.5), 0, 9), c = clamp(Math.round((p[0] - S * .5) / S + 4.5), 0, 9); set('p', clamp(r * 10 + c + 1, 1, 99)); }}
};

/* Vòng tròn hướng vào ở dưới, hình đi ra ở trên. Tấm màng nối từng hướng vào với hướng ra của nó. */
SPACE.op4spec = {
  view: ({x}) => { const u = ease(Math.min(1, x)); return {at: [mix(0, .2, u), .05, mix(.12, .92, u)], span: mix(2.3, 4.15, u), yaw: 28, pitch: mix(38, 24, u), floor: 0}; },
  own: () => ({a: 100}),
  make(v, u) {
    const A = {g: [[1.55, 1.45], [1.45, 1.55]], s: [[1, 1], [1, 1]], o: [[1, 0], [0, 1]]}[v.m], q = Math.SQRT1_2, ap = p => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]], s1 = Math.hypot(...ap([q, q])), s2 = Math.hypot(...ap([q, -q])), share = s2 * s2 / (s1 * s1 + s2 * s2), U = .72, Z = 1.75, dir = a => [Math.cos(a), Math.sin(a)], mid = (p, h) => { const z = ap(p), e = ease(h); return [U * mix(p[0], z[0], e), U * mix(p[1], z[1], e), .02 + Z * h]; };
    return {draw(w, s) {
      const h = s(1), c = ease(s(2)), me = dir(u.a * Math.PI / 180), O = [0, 0, .02], T = [0, 0, .02 + Z * h], S = [q, q], G = [q, -q], loop = z => seq(61, i => mid(dir(i * Math.PI / 30), z));
      w.disc([0, 0, .008], U, [0, 0, 1], 'b', {o: .18}); w.line(loop(0), 'd', {r: .014});
      if (h) { w.skin((a, b) => mid(dir(a * 2 * Math.PI), b * h), {n: [60, 14], c: 'b', o: .2, wire: 0}); seq(24, i => w.line(seq(9, j => mid(dir(i * Math.PI / 12), h * j / 8)), 'b', {r: .006, o: .5})); w.dash(O, T, 'l', {r: .01}); }
      w.line(loop(h), 'b', {r: .028});
      const ray = (p, col, name, n) => { const f = h ? .35 : 1; w.arrow(O, mid(p, 0), col, {r: .03, o: f}); if (h) { const e = mid(p, h); if (Math.hypot(e[0], e[1]) > .12) w.arrow(T, e, col, {r: .035, tip: `${name} đi ra dài $${NM(mix(1, n, ease(h)), 1)}$`}); else w.ball(e, .05, col, {tip: `${name} đi ra chỉ còn dài $${NM(n, 1)}$`}); } };
      ray(S, 'o', 'Hướng mạnh', s1); ray(G, 'g', 'Hướng yếu', s2);
      if (h > .97) { const e = mid(S, 1), f = mid(G, 1); w.text(e, N(s1, 1), {c: 'o', w: 700, z: 16, dy: -12, dx: 8}); w.text(f, N(s2, 1), {c: 'g', w: 700, z: 16, dy: 14, dx: 2}); }
      const m0 = mid(me, 0), m1 = mid(me, h); if (h) w.line(seq(17, j => mid(me, h * j / 16)), 'p', {r: .022}); if (h) w.ball(m1, .07, 'p', {tip: `Hướng bạn chọn đi ra dài $${NM(Math.hypot(...ap(me)))}$`});
      w.grip('dir', m0, {r: .085, c: 'p', label: 'Hướng đi vào', val: `${u.a} độ`}); w.text([-U, -.1, 0], 'đi vào', {a: 'end', dx: -14, dy: 4, c: 'd'}); if (h > .5) w.text([-U * q * 1.1, -U * q * 1.1, .02 + Z], 'đi ra', {a: 'end', dx: v.m === 'o' ? -22 : -48, dy: -14, c: 'd', o: 2 * h - 1});
      if (c) { const P = [1.9, -.75], H = 1.1, g = share * H; w.box([P[0], P[1], (H - g) / 2 * c], [.36, .36, Math.max(.001, (H - g) * c)], 'o', {tip: `Hướng mạnh chiếm $${NM(100 - share * 100)}\\%$ tổng bình phương`}); if (g > 0) w.box([P[0], P[1], (H - g / 2) * c], [.36, .36, Math.max(.012, g * c)], 'g', {tip: `Hướng yếu chiếm $${NM(share * 100)}\\%$ tổng bình phương`}); w.text([P[0], P[1], H * c], `${N(share * 100)}%`, {c: 'g', w: 700, z: 16, dy: -12, o: c}); w.text([P[0], P[1], 0], 'phần hướng yếu', {c: 'd', z: 12, dy: 20, o: c}); }
    }};
  },
  say({k, u, v}) { const A = {g: [[1.55, 1.45], [1.45, 1.55]], s: [[1, 1], [1, 1]], o: [[1, 0], [0, 1]]}[v.m], c = Math.cos(u.a * Math.PI / 180), d = Math.sin(u.a * Math.PI / 180), n = Math.hypot(A[0][0] * c + A[0][1] * d, A[1][0] * c + A[1][1] * d); return k ? `Hướng tím đi vào dài 1, đi ra dài $${NM(n)}$. Xoay nó quanh vòng để tìm chỗ bị bóp mạnh nhất.` : 'Nắm chấm tím và xoay để chọn một hướng đi vào.'; },
  grab: {dir(p, {u}) { u.a = (Math.round(Math.atan2(p[1], p[0]) * 36 / Math.PI) * 5 + 360) % 360; }}
};

/* Ba trục của khối là ba giá trị kỳ dị. Mỗi vòng lặp thổi khối dẹt phồng dần về quả cầu bán kính 1. */
SPACE.op4ns = {
  view: {at: [.05, 0, -.04], span: 3.35, yaw: -30, pitch: 20, floor: -1.3},
  own: () => ({m: .2}),
  make(v, u) {
    const f = v.f === 'c' ? x => 1.5 * x - .5 * x ** 3 : x => 3.4445 * x - 4.775 * x ** 3 + 2.0315 * x ** 5, F = Math.hypot(3, .1), run = x => { const o = [x]; for (let i = 0; i < 5; i++) o.push(f(o[i])); return o; }, all = [3 / F, u.m, .1 / F].map(run), R = 1.12;
    return {draw(w, s, {k, x: t}) {
      const [a, m, b] = all.map(o => k ? mix(o[k - 1], o[k], ease(s(k))) : o[0]), near = r => clamp(1 - Math.abs(r - 1) * 2.2, 0, 1), tau = 2 * Math.PI;
      w.skin((p, q) => { const y = Math.PI * q; return [a * R * Math.sin(y) * Math.cos(p * tau), m * R * Math.sin(y) * Math.sin(p * tau), b * R * Math.cos(y)]; }, {n: [44, 26], c: 'b', c2: 'g', o: .5, wire: 0, shade: (p, q) => { const y = Math.PI * q; return near(Math.hypot(a * Math.sin(y) * Math.cos(p * tau), m * Math.sin(y) * Math.sin(p * tau), b * Math.cos(y))); }});
      [[0, 0, 1], [0, 1, 0], [1, 0, 0]].forEach(n => w.ring([0, 0, 0], R, n, 'd', {r: .008, o: .75, m: 60}));
      const axis = (d, r, c, name, o = {}) => { const e = d.map(q => q * r * R), z = d.map(q => q * R); w.dash([0, 0, 0], z, 'l', {r: .008}); w.rod([0, 0, 0], e, .028, c); w.ball(e, .06, c, {tip: `${name}: $${NM(r, 3)}$${t < .02 ? '' : `, sau ${N(t, 0)} vòng`}`}); w.text(e, N(r, 3), {c, w: 700, z: 15, ...o}); };
      axis([1, 0, 0], a, 'o', 'Số lớn', {a: 'start', dx: 10, dy: 2}); axis([0, 0, 1], b, 'b', 'Số nhỏ', {dy: -13}); axis([0, -1, 0], m, 'p', 'Số bạn chọn', {dy: 17});
      if (t < .02) w.grip('mine', [0, -m * R, 0], {r: .085, c: 'p', move: 'y', label: 'Giá trị kỳ dị của bạn', val: N(u.m)});
      w.hud(14, 290, `vòng ${N(t, 0)}`, {a: 'start', w: 700}); w.hud(388, 290, 'vòng mảnh: quả cầu bán kính 1', {a: 'end', c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const f = v.f === 'c' ? x => 1.5 * x - .5 * x ** 3 : x => 3.4445 * x - 4.775 * x ** 3 + 2.0315 * x ** 5; let x = u.m; for (let i = 0; i < k; i++) x = f(x); return k ? `Số bạn chọn đi từ $${NM(u.m)}$ tới $${NM(x, 3)}$.${k > 4 ? ' Tua về đầu, chọn số khác rồi xem nó có kịp tới 1 không.' : ''}` : 'Kéo chấm tím để chọn thêm một giá trị kỳ dị của riêng bạn.'; },
  grab: {mine(p, {u}) { u.m = clamp(Math.round(-p[1] / 1.12 * 50) / 50, .02, 1); }}
};

}

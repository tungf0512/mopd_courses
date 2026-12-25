{ const K = ANIM_V5.kit;
/* Pack p5: router và các expert, quên kỹ năng, ba mươi công tắc. */
const {N, NM, pc, mix, sum, seq, clamp, trail, stage, soft, rng, gauss} = K;
const ease = u => u * u * (3 - 2 * u);

/* Router: cần gạt nghiêng về đâu, token lăn về đó. Chiều cao là hàng chờ. */
const ROUTE_AT = [[-1.2, -1.1], [-1.2, 1.1], [1.2, -1.1], [1.2, 1.1]], ROUTE_DIR = ROUTE_AT.map(p => { const n = Math.hypot(...p); return p.map(x => x / n); });
const ROUTE_REST = {b: [0, 0], s: ROUTE_DIR[1].map(x => x * .55)}, ROUTE_EVEN = [0, 2, 1, 3, 0, 1, 2, 3, 1, 0, 3, 2];
SPACE.route = {
  view: {at: [-.1, -.1, 1.45], span: 5.1, yaw: 25, pitch: 20, floor: 0},
  own: () => ({m: '', t: null}),
  make(v, u) {
    const base = v.m === 'b' ? ROUTE_EVEN : [1, 1, 1, 0, 1, 1, 3, 1, 1, 1, 2, 1], rest = ROUTE_REST[v.m], mine = u.t && u.m === v.m, t = mine ? u.t : rest, r = rng(11);
    const like = seq(12, i => seq(4, e => r() * .35 + (e === ROUTE_EVEN[i] ? .5 : 0))), moved = mine && Math.hypot(t[0] - rest[0], t[1] - rest[1]) > .1;
    const to = moved ? like.map(a => { const s = a.map((x, e) => x + 1.3 * (t[0] * ROUTE_DIR[e][0] + t[1] * ROUTE_DIR[e][1])); return s.indexOf(Math.max(...s)); }) : base;
    const count = n => seq(4, e => to.slice(0, n).filter(x => x === e).length), all = count(12), col = ['b', 'o', 'g', 'p'], top = n => .5 + n * .235;
    return {
      all,
      caps: ['12 token đang chờ được chia cho 4 chuyên gia.', ...[3, 6, 9, 12].map(k => `Đã chia ${k} token. Bốn chuyên gia lần lượt nhận ${count(k).join(', ')}.`)],
      draw(w, s, {k}) {
        const now = count(3 * k);
        ROUTE_AT.forEach(([x, y], e) => {
          w.box([x, y, .17], [.62, .62, .34], col[e], {tip: `Chuyên gia ${e + 1}: đã nhận ${now[e]} token, tức được học từ ${now[e]} ví dụ`});
          w.box([x, y, 1.45], [.4, .4, 2.2], 'd', {o: .1}); w.text([x, y, 0], 'CG ' + (e + 1), {dy: 16, w: 700, c: col[e]});
        });
        const n = w.unit([t[0] * .34, t[1] * .34, 1]), hub = [0, 0, 2.85];
        w.disc(hub, .55, n, 's3', {o: 1}); w.ring(hub, .55, n, 'b', {r: .03}); w.rod(hub, [t[0] * .5, t[1] * .5, 3.38], .03, 'd');
        const seen = [0, 0, 0, 0];
        to.forEach((e, i) => {
          const g = Math.floor(i / 3) + 1, a = clamp(s(g) * 1.5 - (i % 3) * .25, 0, 1), m = seen[e]++, [x, y] = ROUTE_AT[e], q = Math.floor(i / 2);
          const from = [-.82 - q * .26, (i % 2 ? -1 : 1) * .13, 3.02 + q * .05], rim = [ROUTE_DIR[e][0] * .5, ROUTE_DIR[e][1] * .5, 2.98], over = [x, y, 2.72], end = [x, y, top(m)];
          const p = a < .3 ? w.lerp(from, rim, a / .3) : a < .6 ? w.lerp(rim, over, (a - .3) / .3) : w.lerp(over, end, ((a - .6) / .4) ** 2);
          w.ball(p, .112, a > .2 ? col[e] : 'd', {tip: a >= 1 ? `Token ${i + 1}, đứng thứ ${m + 1} trong hàng của chuyên gia ${e + 1}` : `Token ${i + 1}, chưa được chia`});
        });
        if (k === 4) { const h = Math.max(...all), z = top(h - 1) + .125; w.sheet([-1.65, -1.55, z], [3.3, 0, 0], [0, 3.1, 0], 'r', {o: .16 * s(4)}); w.text([-1.65, -1.55, z], `chờ ${h} lượt`, {c: 'r', w: 700, a: 'end', dx: 26, dy: -12, o: s(4)}); }
        w.grip('lever', [t[0] * .5, t[1] * .5, 3.42], {r: .1, c: 'r', label: 'Cần gạt của router'}); w.text([.12 + Math.max(0, t[0]) * .5, 0, 3.5], 'cần gạt', {c: 'r', a: 'start', dx: 8, dy: -4});
      }};
  },
  say({k, v, u}) {
    const n = SPACE.route.make(v, u).all, h = Math.max(...n), e = n.indexOf(h) + 1, low = Math.min(...n);
    return k < 4 ? 'Mỗi ống là hàng chờ trước một chuyên gia. Gạt cần đỏ để router nghiêng về phía khác.' : h === low ? 'Bốn hàng cao bằng nhau. Sau 3 lượt là xong, và ai cũng có ví dụ để học.' : `Chuyên gia ${e} phải làm ${h} lượt, cả lớp đứng chờ. Người ít việc nhất ${low ? `chỉ được học từ ${low} token` : 'không được học từ token nào'}.`;
  },
  grab: {lever(p, {u, v}) { let a = p[0] / .5, b = p[1] / .5; const n = Math.hypot(a, b); if (n > 1) { a /= n; b /= n; } u.m = v.m; u.t = [a, b]; }}
};

/* Hai chuyên gia: mỗi chỗ trên mặt đất là một cặp (A, B), độ cao là lỗi. */
SPACE.experts = {
  view: {at: [-.15, -.35, .15], span: 5.1, yaw: -32, pitch: 40, floor: -.05},
  own: () => ({a: .8, b: 0}),
  make(v, u) {
    const c = v.m === 'c', L = (a, b) => sum([1, -1].map(y => c ? -.25 * Math.log((Math.exp(-((y - a) ** 2) * 2) + Math.exp(-((y - b) ** 2) * 2)) / 2) : .5 * (y - (a + b) / 2) ** 2)) - (c ? .3465 : 1);
    let a = u.a, b = u.b; const p = [[a, b]];
    for (let i = 0; i < 5; i++) { let da = 0, db = 0; [1, -1].forEach(y => { if (c) { const e = Math.exp(-((y - a) ** 2) * 2), f = Math.exp(-((y - b) ** 2) * 2), r = e / (e + f); da += r * (y - a); db += (1 - r) * (y - b); } else { const e = y - (a + b) / 2; da += e / 2; db += e / 2; } }); a += .6 * da; b += .6 * db; p.push([a, b]); }
    const R = 1.5, E = -1.95, Z = (x, y) => Math.min(1.75, Math.max(0, L(x, y)) * .8);
    return {
      caps: p.map((z, i) => i ? `Vòng ${i}: A đứng ở $${NM(z[0])}$, B đứng ở $${NM(z[1])}$.` : `Chuyên gia A bắt đầu ở $${NM(z[0])}$, chuyên gia B ở $${NM(z[1])}$. Hai đáp án cần đoán là $+1$ và $-1$.`),
      draw(w, s, {k}) {
        const g = ease(clamp(s(1) * 1.6, 0, 1)), z = (x, y) => .02 + g * Z(x, y), r = trail(p, s), q = r.at(-1), on = (x, y, h = .03) => [x, y, z(x, y) + h];
        w.surf(z, {x: [-R, R], y: [-R, R], n: [40, 40], c: 'g', c2: 'p', lo: 0, hi: g > .02 ? 1.5 * g : 9, o: .92, wire: 5});
        // Hai thanh ray: hình bóng của điểm trên mặt đất.
        w.rod([-1.6, E, 0], [1.6, E, 0], .02, 'd'); w.rod([E, -1.6, 0], [E, 1.6, 0], .02, 'd');
        [-1, 1].forEach(y => { w.ring([y, E, 0], .15, [0, 0, 1], 'g', {r: .025}); w.ring([E, y, 0], .15, [0, 0, 1], 'g', {r: .025}); w.text([y, E, 0], y > 0 ? '+1' : N(y), {c: 'g', dy: 21, w: 700}); w.text([E, y, 0], y > 0 ? '+1' : N(y), {c: 'g', dx: -21, dy: 6, w: 700}); });
        w.line(seq(15, i => on(q[0], mix(q[1], -R, i / 14), .02)).concat([[q[0], E, .05]]), 'b', {r: .012}); w.line(seq(15, i => on(mix(q[0], -R, i / 14), q[1], .02)).concat([[E, q[1], .05]]), 'o', {r: .012});
        w.ball([q[0], E, .06], .12, 'b', {tip: `Chuyên gia A đứng ở $${NM(q[0])}$`}); w.ball([E, q[1], .06], .12, 'o', {tip: `Chuyên gia B đứng ở $${NM(q[1])}$`});
        w.text([q[0], E, .06], 'A', {c: 'b', w: 700, dy: -15, z: 15}); w.text([E, q[1], .06], 'B', {c: 'o', w: 700, dy: -15, z: 15});
        const path = r.flatMap((e, i) => i ? seq(7, j => { const m = w.lerp([...r[i - 1], 0], [...e, 0], j / 6); return on(m[0], m[1]); }).slice(1) : [on(e[0], e[1])]); if (path.length > 1) w.line(path, 't', {r: .022});
        p.forEach((e, i) => { if (i && i <= k && s(i) >= 1) w.ball(on(e[0], e[1]), .045, 't', {tip: `Vòng ${i}: A ở $${NM(e[0])}$, B ở $${NM(e[1])}$`}); });
        w.grip('start', on(p[0][0], p[0][1], .1), {r: k ? .08 : .13, c: 'r', label: 'Chỗ xuất phát của hai chuyên gia', val: `A ${N(u.a, 1)}, B ${N(u.b, 1)}`}); if (k) w.ball(on(q[0], q[1], .12), .13, 'r', {tip: `Trung bình hai người: $${NM((q[0] + q[1]) / 2)}$`});
        w.hud(200, 291, k ? 'độ cao là lỗi, chỗ thấp là lỗi nhỏ' : 'bóng đỏ: chỗ đứng của cả A và B', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) {
    if (!k) return 'Bóng đỏ gom hai con số làm một: ngang là chỗ của A, dọc là chỗ của B. Kéo nó để đổi chỗ xuất phát.';
    if (v.m === 'h') return `Đáy là cả một lòng máng: chỗ nào có trung bình bằng 0 cũng tốt như nhau. Bóng xuống thẳng, nên khoảng cách $${NM(Math.abs(u.a - u.b), 1)}$ còn nguyên.`;
    return Math.abs(u.a - u.b) < .01 ? 'Hai người đứng cùng chỗ thì nhận lực y hệt nhau. Bóng nằm trên yên ngựa, không ai chuyên được. Nhích một chút xem.' : `Có hai thung lũng. Bóng đang lăn về phía ${u.a > u.b ? 'A giữ $+1$, B giữ $-1$' : 'A giữ $-1$, B giữ $+1$'}, chỉ vì lúc đầu số của ${u.a > u.b ? 'A' : 'B'} lớn hơn.`;
  },
  grab: {start(p, {u}) { u.a = clamp(Math.round(p[0] * 10) / 10, -1.4, 1.4); u.b = clamp(Math.round(p[1] * 10) / 10, -1.4, 1.4); }}
};

/* Router, expert, đầu ra: đường tính đi ra xa, gradient đi ngược về. */
SPACE.routergrad = {
  view: {at: [-.05, -.1, .75], span: 4.5, yaw: -20, pitch: 25, floor: 0},
  own: () => ({f: [2, 0, 3, -1]}),
  make(v, u) {
    const p = soft([2, 1.5, .2, -1]), k = v.m === 'k', w0 = k ? [p[0] / (p[0] + p[1]), p[1] / (p[0] + p[1]), 0, 0] : [p[0], p[1], 0, 0], f = u.f, y = w0[0] * f[0] + w0[1] * f[1], g = k ? f.map((q, i) => i < 2 ? w0[i] * (q - y) : 0) : p.map((q, i) => q * ((i < 2 ? f[i] : 0) - y));
    const say = i => g[i] > 1e-6 ? 'được đẩy lên' : g[i] < -1e-6 ? 'bị đẩy xuống' : 'đứng yên', X = i => (i - 1.5) * 1.15, F = q => 1.05 + q * .42, others = g[2] < -1e-6 ? 'chỉ bị hạ xuống' : g[2] > 1e-6 ? 'chỉ được nâng lên' : 'đứng yên';
    return {
      caps: ['Router chấm điểm bốn expert. Mỗi cột là một xác suất softmax.', 'Chỉ hai expert đầu được chạy.', `Đầu ra là trung bình có trọng số của chúng: $${NM(y)}$.`, `Nếu muốn đầu ra lớn hơn thì expert 1 ${say(0)}, còn expert 2 ${say(1)}.`,
        k ? 'Expert 3 và 4 nhận gradient đúng bằng 0. Không ai hỏi chúng làm được gì.' : `Expert 3 và 4 ${others} theo mẫu số chung, bất kể chúng giỏi hay dở.`],
      draw(w, s, {k: step}) {
        const Yr = -1.25, Ye = .25, out = [0, 1.75, F(y)];
        w.rod([-2.2, Ye, F(0)], [2.2, Ye, F(0)], .008, 'd', {o: .7});
        seq(4, i => {
          const on = i < 2, x = X(i), h = p[i] * 1.7, dim = on ? 1 : 1 - .6 * s(1), top = [x, Yr, h], e = [x, Ye, F(f[i])];
          w.box([x, Yr, h / 2], [.5, .5, h], on ? 'b' : 'd', {o: dim, tip: `Router cho expert ${i + 1} xác suất $${NM(p[i], 3)}$`});
          w.rod([x, Ye, 0], [x, Ye, F(3.3)], .014, 'l');
          if (on) { w.line([w.add(top, [0, 0, .02]), e], 'b', {r: .012 + .03 * w0[i], o: .35 + .65 * s(1)}); if (s(2)) w.rod(e, w.lerp(e, out, s(2)), .015 + .06 * w0[i], 'p', {tip: `Đóng góp vào đầu ra với trọng số $${NM(w0[i])}$`}); }
          else if (s(1)) { const a = w.add(top, [0, 0, .02]), m = w.lerp(a, e, .3); w.dash(a, m, 'd', {o: s(1), r: .014}); w.ball(m, .05, 'r', {o: s(1), tip: `Expert ${i + 1} không được gọi, đường tính đứt ở đây`}); }
          w.grip('f' + i, e, {r: .13, c: on || step < 1 ? 'g' : 'o', move: 'z', label: `Đầu ra của expert ${i + 1}`, val: N(f[i], 1), tip: `Expert ${i + 1} trả lời $${NM(f[i], 1)}$${on ? '' : ', nhưng không ai gọi nó'}`});
          w.text([x, Yr, 0], 'expert ' + (i + 1), {dy: 17, z: 12, c: on ? 't' : 'd'});
          const t = s(on ? 3 : 4); if (t) {
            const u1 = clamp(t * 2, 0, 1); if (on && u1 < 1) w.ball(u1 < .5 ? w.lerp(out, e, u1 * 2) : w.lerp(e, top, u1 * 2 - 1), .08, g[i] > 0 ? 'g' : 'r');
            const q = clamp(t * 2 - 1, 0, 1), up = g[i] > 1e-6, len = clamp(Math.abs(g[i]) * 1.3, .32, .9);
            if (Math.abs(g[i]) > 1e-6 && q > .05) { const a = [x - .42, Yr - .2, up ? .08 : .08 + len], b = [a[0], a[1], up ? .08 + len : .08]; const e2 = w.lerp(a, b, q), m = w.lerp(a, e2, .5); w.rod(a, m, .045, up ? 'g' : 'r'); w.cone(m, e2, .115, up ? 'g' : 'r'); }
            w.text(top, (up ? '+' : '') + N(g[i], 3), {dy: -9, w: 700, c: up ? 'g' : g[i] < -1e-6 ? 'r' : 'd', o: q});
          }
        });
        if (!k && s(4)) w.rod([X(0), Yr - .3, .04], w.lerp([X(0), Yr - .3, .04], [X(3), Yr - .3, .04], s(4)), .04, 'r', {tip: 'Mẫu số chung của softmax: bốn điểm số dính vào nhau'});
        if (s(2)) { w.rod([0, 1.75, 0], out, .02, 'l', {o: s(2)}); w.ball(out, .17, 'p', {o: s(2), tip: `Đầu ra $${NM(y)}$, nằm theo chiều cao của hai expert đã chạy`}); w.text(out, 'đầu ra ' + N(y), {c: 'p', w: 700, dy: -18, o: s(2)}); }
        w.hud(200, 291, step > 2 ? 'số trên cột: gradient theo điểm số' : 'cột: xác suất · bóng: câu trả lời của expert', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { return k < 4 ? 'Mỗi bóng trên cọc là câu trả lời của một expert, càng cao càng lớn. Nắm bóng để đổi.' : `Expert 3 đang trả lời $${NM(u.f[2], 1)}$. Kéo bóng cam ấy lên xuống: ${v.m === 'k' ? 'gradient của nó vẫn bằng 0.' : 'con số trên cột 3 không nhúc nhích.'}`; },
  grab: Object.fromEntries(seq(4, i => ['f' + i, (p, {u}) => { u.f[i] = clamp(Math.round((p[2] - 1.05) / .42 * 10) / 10, -2, 3); }]))
};

/* Sức chứa: một cái nắp chung cho bốn ngăn. Token đi từ trước ra sau lớp. */
SPACE.capacity = {
  view: {at: [-.08, -.08, .5], span: 4.6, yaw: -22, pitch: 36, floor: 0},
  make(v) {
    const c = Math.ceil(2 * +v.c), ld = [5, 2, 1, 0], tk = [], H = .42; ld.forEach((n, e) => seq(n, i => tk.push([e, i, i >= c]))); const dr = tk.filter(t => t[2]).length, X = e => (e - 1.5) * 1.12, Z = i => (i + .5) * H; let lost = 0;
    const T = tk.map(([e, i, d]) => [e, i, d, d ? lost++ : 0]);
    return {draw(w, s, {k}) {
      ld.forEach((n, e) => {
        seq(c, i => { const empty = i >= n, u = empty ? s(3) : 0; w.box([X(e), 0, Z(i)], [.74, .62, H * .9], u > 0 ? 'o' : 'b', {o: .2 + .25 * u, tip: empty ? `Chỗ ${i + 1} của expert ${e + 1}: trống, vẫn tốn bộ nhớ và phép tính` : `Chỗ ${i + 1} của expert ${e + 1}: có token`}); });
        w.box([X(e), 0, .01], [.8, .7, .03], 'd'); w.text([X(e), -.36, 0], 'expert ' + (e + 1), {dy: 15, z: 12, c: 'd'});
      });
      const top = c * H + .02; w.sheet([-2.35, -.42, top], [4.5, 0, 0], [0, .84, 0], 'p', {o: .2}); w.line([[-2.35, -.42, top], [2.15, -.42, top], [2.15, .42, top], [-2.35, .42, top], [-2.35, -.42, top]], 'p', {r: .014});
      T.forEach(([e, i, d, m], j) => {
        const u = clamp(s(1) * 1.7 - j * .1, 0, 1), a = [(j - 3.5) * .46, -1.6, .17], slot = [X(e), 0, d ? Z(i) + .1 : Z(i)], p = w.lerp(a, slot, ease(u)); p[2] = mix(a[2], slot[2], ease(clamp(u * 1.6, 0, 1)));
        const q = d ? ease(clamp(s(2) * 1.4 - m * .13, 0, 1)) : 0, end = [X(0) + m * .46, 1.95, .17], z = q ? w.lerp(slot, end, q) : p; if (q) z[2] = mix(slot[2], .17, q * q);
        w.ball(z, .165, q > 0 ? 'r' : 'b', {tip: d && k >= 1 ? 'Không có chỗ, token đi qua lớp mà không được expert nào xử lý' : `Router gửi token này tới expert ${e + 1}`});
      });
      if (dr && s(2) > .6) w.text([X(0) + (dr - 1) * .23, 1.95, .4], `rơi ${dr}`, {c: 'r', w: 700, dy: -10, z: 15, o: s(2)});
      w.grip('lid', [-2.35, -.42, top], {r: .13, c: 'p', move: 'z', label: 'Nắp sức chứa', val: `${c} chỗ mỗi expert`}); w.text([-2.35, -.42, top], `${c} chỗ`, {c: 'p', w: 700, dy: -16, dx: 2});
      w.hud(200, 291, s(3) ? `${4 * c} chỗ, dùng ${8 - dr}, bỏ trống ${4 * c - 8 + dr}` : 'nắp tím: sức chứa chung cho cả bốn expert', {c: s(3) ? 'o' : 'd', z: s(3) ? 14 : 12, w: s(3) ? 700 : 500});
    }};
  },
  say({k, v}) { const c = Math.ceil(2 * +v.c), d = sum([5, 2, 1, 0].map(x => Math.max(0, x - c))); return k < 2 ? 'Bốn ngăn dùng chung một cái nắp. Muốn nới cho expert 1 thì phải nới cả bốn.' : `Nắp cao ${c} chỗ: ${d ? `rơi ${d} token` : 'không rơi token nào'}, trống ${4 * c - 8 + d} chỗ. Kéo nắp lên xuống, một bên bớt thì bên kia lại tăng.`; },
  grab: {lid(p, {set}) { set('c', (p[2] - .02) / .42 / 2); }}
};

/* 256 expert là một sàn đèn, batch là bức tường token. Độ cao của ô: bao nhiêu token cùng gọi nó. */
SPACE.wakeup = {
  view: {at: [-.1, .1, .5], span: 5, yaw: -24, pitch: 36, floor: -.02},
  make(v) {
    const k = +v.k, B = [1, 8, 32, 128, 512], on = B.map(b => 256 * (1 - (1 - k / 256) ** b)), r = rng(7), o = seq(256); for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } const rk = []; o.forEach((x, i) => rk[x] = i);
    // Số lượt gọi của expert hạng q: phân vị của phân phối nhị thức, nên số ô sáng khớp với công thức.
    const calls = B.map(b => { const a = k / 256, out = []; let n = 0, pr = (1 - a) ** b, cdf = pr; for (let q = 255; q >= 0; q--) { const want = 1 - (q + .5) / 256; while (cdf < want && n < b) { pr *= (b - n) / (n + 1) * a / (1 - a); n++; cdf += pr; } out[q] = n; } return out; });
    const S = .2, P = i => [((i % 16) - 7.5) * S, (7.5 - Math.floor(i / 16)) * S], hi = n => n > 0 ? .06 + 1.15 * n / (n + 14) : .03, tz = 1.5 + k / 32 * .9;
    return {draw(w, s, {k: step}) {
      const n = stage(on.map(x => [x]), s)[0], lg = stage(B.map((b, i) => [on[i] / b]), s)[0], u = s(step), last = Math.max(0, step - 1);
      seq(256, i => { const q = rk[i], a = calls[last][q], b = calls[step][q], h = mix(hi(a), hi(b), u), [x, y] = P(i), lit = b > 0 && h > .05; w.box([x, y, h / 2], [S * .86, S * .86, h], lit ? 'b' : 's3', {tip: b ? `Expert này được ${b} token trong batch gọi, nhưng chỉ phải đọc một lần` : 'Expert này đang ngủ, không phải đọc'}); });
      const m = Math.round(step ? mix(B[last], B[step], u) : 1); seq(m, i => { w.ball([((i % 40) - 19.5) * .082, 2.05, .08 + Math.floor(i / 40) * .085], .032, 'o', i ? {} : {tip: `Batch đang có ${m} token`}); });
      const tok = [0, 0, tz]; seq(k, q => { const [x, y] = P(o[q]); w.rod(tok, [x, y, mix(hi(calls[last][q]), hi(calls[step][q]), u)], .009, 'o', {o: .75}); });
      w.grip('tok', tok, {r: .1, c: 'o', move: 'z', label: 'Số expert mỗi token gọi', val: `${k} expert`}); w.text(tok, `1 token gọi ${k}`, {c: 'o', w: 700, dy: -15});
      w.text([-1.6, 2.05, .1], `batch ${m}`, {c: 'o', a: 'end', dx: -6});
      w.hud(105, 290, `đang thức ${N(n, 0)}`, {c: 'b', w: 700, z: 16}); w.hud(290, 290, `đọc mỗi token ${N(lg, 1)}`, {c: 'g', w: 700, z: 16});
    }};
  },
  say({k, v}) { return k < 2 ? 'Sàn là 256 expert, ô nhô lên là đang thức. Kéo token cam lên để nó gọi nhiều expert hơn.' : `Ô càng cao thì càng nhiều token dùng chung một lần đọc. Riêng một token vẫn chỉ cần ${v.k} expert.`; },
  grab: {tok(p, {set}) { set('k', (p[2] - 1.5) / .9 * 32); }}
};

/* Sáu lớp, bốn expert, độ cao là điểm router chấm. */
SPACE.replay = {
  view: ({v}) => ({at: v.m === 'r' ? [-.05, -.8, .25] : [.1, -.3, .35], span: v.m === 'r' ? 5.4 : 5.1, yaw: -20, pitch: 40, floor: 0}),
  own: () => ({e: .03}),
  make(v, u) {
    const S = [[.45, .9, .3, .5], [.95, .4, .55, .25], [.3, .86, .88, .45], [.5, .92, .4, .8], [.35, .3, .8, .84], [.4, .35, .9, .55]], a = [1, 0, 2, 1, 3, 2], alt = [3, 2, 1, 3, 2, 3], rep = v.m === 'r', gap = S.map((r, i) => r[a[i]] - r[alt[i]]);
    const b = a.map((e, i) => !rep && 2 * u.e > gap[i] + 1e-9 ? alt[i] : e), off = seq(6).filter(i => a[i] !== b[i]), has = i => off.includes(i), X = i => (i - 2.5) * .88, Y = e => (1.5 - e) * .66, H = q => q * 1.25;
    return {
      caps: ['Mỗi cột là một lớp, mỗi ô là một expert. Máy sinh đi theo đường xanh.', 'Ở lớp 1 và 2, trainer chọn giống hệt.',
        rep ? 'Ở lớp 3, trainer đọc danh sách và chọn đúng expert cũ.' : has(2) ? 'Ở lớp 3, hai điểm số sát nhau và trainer chọn expert khác.' : 'Ở lớp 3, sai số còn nhỏ hơn khoảng cách giữa hai điểm số, nên trainer vẫn chọn expert cũ.',
        rep ? 'Ở lớp 4, nó tiếp tục theo danh sách, không chọn lại.' : has(3) ? 'Ở lớp 4, sai số đã lớn tới mức đảo cả hai điểm số cách nhau khá xa.' : has(2) ? 'Ở lớp 4, đầu vào có thể đã khác, dù chọn cùng một expert.' : 'Ở lớp 4, trainer vẫn đi cùng đường.',
        rep ? 'Cả sáu lớp đi cùng đường. Trọng số trộn vẫn được tính lại.' : off.length ? 'Xác suất của token cuối bị lệch đi, dù hai máy có trọng số giống nhau.' : 'Cả sáu lớp đi cùng đường, vì sai số nhỏ hơn mọi khoảng cách. Sai số lớn hơn chút nữa là lệch.'],
      draw(w, s, {k}) {
        const x = stage([[0], [1], [2], [3], [5]], s)[0], top = (i, e) => H(S[i][e]);
        S.forEach((r, i) => { r.forEach((q, e) => { const win = e === a[i]; w.box([X(i), Y(e), H(q) / 2], [.5, .44, H(q)], win ? 'b' : 's3', {tip: `Lớp ${i + 1}, expert ${e + 1}: điểm $${NM(q)}$${win ? ', cao nhất' : e === alt[i] ? `, kém điểm cao nhất $${NM(gap[i])}$` : ''}`}); }); w.text([X(i), rep ? -2.15 : Y(3) - .3, 0], 'lớp ' + (i + 1), {dy: 15, z: 12, c: 'd'}); });
        // Vùng sai số quanh hai điểm dẫn đầu của lớp đang xét.
        if (k >= 2 && !rep) (k === 4 ? [2, 4] : [k]).forEach(i => [a[i], alt[i]].forEach(e => w.box([X(i), Y(e), top(i, e)], [.56, .5, Math.max(.01, 2 * H(u.e))], 'r', {o: .3 * s(k), tip: `Điểm tính lại có thể lệch tới $${NM(u.e, 3)}$ mỗi phía (đã phóng to cho dễ thấy)`})));
        const way = (z, dy, up) => z.flatMap((e, i) => i ? seq(10, j => { const t = (j + 1) / 10, m = w.lerp([X(i - 1), Y(z[i - 1]) + dy, top(i - 1, z[i - 1]) + up], [X(i), Y(e) + dy, top(i, e) + up], t); m[2] += t * (1 - t); return m; }) : [[X(0), Y(e) + dy, top(0, e) + up]]);
        const ga = way(a, .06, .07), gb = way(b, -.1, .1); w.line(ga, 'b', {r: .03}); a.forEach((e, i) => w.ball(ga[i * 10], .075, 'b', {tip: `Máy sinh chọn expert ${e + 1} ở lớp ${i + 1}`}));
        const f = Math.floor(x * 10 + 1e-6), z = f < gb.length - 1 ? w.lerp(gb[f], gb[f + 1], x * 10 - f) : gb.at(-1);
        if (k) { w.line([...gb.slice(0, f + 1), z], 'o', {r: .03}); b.forEach((e, i) => { if (i <= x - 1e-6) w.ball(gb[i * 10], .06, has(i) ? 'r' : 'o', {tip: `Trainer chọn expert ${e + 1} ở lớp ${i + 1}${has(i) ? ', lệch với máy sinh' : ''}`}); }); w.ball(z, .11, 'o'); }
        if (rep) a.forEach((e, i) => { w.box([X(i), -1.95, .05], [.5, .4, .08], i <= x + .01 && k ? 'o' : 's3', {tip: `Danh sách ghi: lớp ${i + 1} dùng expert ${e + 1}`}); w.text([X(i), -1.95, .1], 'E' + (e + 1), {z: 12, w: 700}); });
        if (!rep && k >= 2) { const q = [2.95, -.99, .12 + u.e / .08 * 1.1]; w.rod([2.95, -.99, 0], [2.95, -.99, 1.3], .018, 'd'); w.grip('err', q, {r: .11, c: 'r', move: 'z', label: 'Sai số làm tròn', val: N(u.e, 3)}); w.text(q, 'sai số', {c: 'r', dy: -15}); }
        w.hud(14, 291, 'xanh: máy sinh', {c: 'b', a: 'start', w: 700}); w.hud(130, 291, 'cam: trainer', {c: 'o', a: 'start', w: 700});
        if (k >= 2) { const seen = off.filter(i => i <= x + .01); w.hud(386, 291, seen.length ? 'lệch ở lớp ' + seen.map(i => i + 1).join(', ') : 'trùng khớp', {c: seen.length ? 'r' : 'g', a: 'end', w: 700, o: s(2)}); }
      }};
  },
  say({k, u, v}) { return k < 2 ? 'Ô càng cao thì điểm càng lớn. Cả hai máy đều bước lên ô cao nhất của mỗi lớp. Các điểm số là số minh họa.' : v.m === 'r' ? 'Trainer không so chiều cao nữa, nó đọc tên expert trong danh sách ở hàng trước.' : u.e < .0101 ? 'Sai số bé hơn mọi khoảng cách, nên chưa lớp nào đảo.' : 'Chỉ những lớp có hai ô cao gần bằng nhau mới bị đảo. Kéo cọc đỏ để đổi cỡ sai số.'; },
  grab: {err(p, {u}) { u.e = clamp(Math.round((p[2] - .12) / 1.1 * .08 * 200) / 200, 0, .08); }}
};

/* Một bộ trọng số, ba ngọn đồi. Độ cao là điểm trung bình, ba cột là từng kỹ năng. */
const HILL = {c: [[-.5027, -.4221], [.714, -.9928], [.3297, .6991]], B: [42.0261, 49.8338, 44.2882], A: [36.8093, 23.015, 42.9917], s: [1.5936, .9627, 1.0409], p: [[-1.294, 1.3136], [-1.2208, -.208], [.1799, -1.386], [.9304, -.0695], [.4277, -.3121]]};
const hill = (x, y) => HILL.c.map((c, j) => HILL.B[j] + HILL.A[j] * Math.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / 2 / HILL.s[j] ** 2));
SPACE.forget = {
  view: {at: [1.02, -.2, .7], span: 5, yaw: -20, pitch: 34, floor: -.02},
  own: () => ({p: [-1, -1.25]}),
  make(v, u) {
    const D = [[60, 75, 70, 66], [50, 52, 68, 64], [55, 54, 50, 72]].map((a, i) => v.m === 'y' ? [...a, [73, 67, 71][i]] : a), nm = ['toán', 'code', 'chỉ dẫn'], c = ['b', 'o', 'g'], st = ['ban đầu', 'học toán', 'học code', 'học chỉ dẫn', 'phục hồi'], Z = (x, y) => (sum(hill(x, y)) / 3 - 46) * .072, on = (x, y, h = .03) => [x, y, Z(x, y) + h], H = a => (a - 40) * .05;
    return {draw(w, s, {k}) {
      w.surf(Z, {x: [-1.65, 1.65], y: [-1.65, 1.65], n: [44, 44], c: 's3', c2: 'p', lo: .1, hi: 1.75, o: .95, wire: 4});
      const P = HILL.p.slice(0, D[0].length), r = trail(P, s), q = r.at(-1), path = r.flatMap((z, i) => i ? seq(13, j => on(mix(r[i - 1][0], z[0], j / 12), mix(r[i - 1][1], z[1], j / 12))).slice(1) : [on(...z)]);
      if (path.length > 1) w.line(path, 't', {r: .025}); P.forEach((z, i) => { if (i < k || i === k && s(k) >= 1) w.ball(on(...z), .055, 't', {tip: `${st[i]}: toán ${D[0][i]}, code ${D[1][i]}, chỉ dẫn ${D[2][i]}`}); }); w.ball(on(q[0], q[1], .13), .13, 'r', {tip: 'Bộ trọng số hiện tại. Cả ba kỹ năng dùng chung nó.'});
      HILL.c.forEach((z, j) => { const a = on(z[0], z[1], 0), b = w.add(a, [0, 0, .5]); w.rod(a, b, .014, c[j]); w.ball(b, .05, c[j], {tip: `Chỗ này điểm ${nm[j]} cao nhất`}); w.text(b, nm[j], {c: c[j], w: 700, dy: -10}); });
      nm.forEach((name, j) => {
        const x = 2.35 + j * .66, y = -1, now = stage(D[j].map(a => [a]), s)[0], best = Math.max(now, ...D[j].slice(0, k)), h = H(now);
        w.box([x, y, h / 2], [.34, .34, h], c[j], {tip: `Điểm ${name}: $${NM(now, 0)}$`}); if (best - now > .5) { w.box([x, y, (h + H(best)) / 2], [.34, .34, H(best) - h], 'r', {o: .28, tip: `Từng đạt $${NM(best, 0)}$, giờ mất $${NM(best - now, 0)}$ điểm`}); w.text([x, y, H(best)], '−' + N(best - now, 0), {c: 'r', w: 700, dy: -9}); } w.box([x, y, H(best)], [.42, .42, .025], 't'); w.text([x, y - .17, h], N(now, 0), {w: 700, dy: 14, z: 13});
        w.text([x, y, 0], name, {c: c[j], dy: 17, z: 12});
      });
      const t = hill(...u.p); w.grip('pin', on(u.p[0], u.p[1], .1), {r: .1, c: 't', label: 'Ghim thăm dò', val: t.map((a, j) => `${nm[j]} ${N(a, 0)}`).join(', ')});
      w.text(on(u.p[0], u.p[1], .1), 'ghim', {dy: -13, z: 12, w: 700}); w.hud(200, 291, `chỗ cắm ghim: toán ${N(t[0], 0)} · code ${N(t[1], 0)} · chỉ dẫn ${N(t[2], 0)}`, {z: 12, w: 700});
    }};
  },
  say({k, film}) { return !k ? 'Mỗi chỗ trên mặt đất là một bộ trọng số, độ cao là điểm trung bình ba kỹ năng. Địa hình này là mô hình minh họa. Kéo cây ghim đi dò.' : k < 3 ? 'Bóng đỏ đi về phía đồi của kỹ năng đang học. Vạch ngang trên mỗi cột là mức cao nhất từng đạt.' : k === 3 ? 'Điểm trung bình lên cao nhất từ trước tới giờ, vậy mà cột toán tụt dưới vạch của nó 9 điểm.' : 'Phục hồi kéo bóng về giữa ba ngọn đồi. Dò thử xem có chỗ nào cả ba cùng chạm vạch không nhé.'; },
  grab: {pin(p, {u}) { u.p = [clamp(p[0], -1.55, 1.55), clamp(p[1], -1.55, 1.55)]; }}
};

/* Ba mươi đề xếp thành hàng từ khó tới dễ. */
SPACE.switches = {
  view: {at: [.05, -.35, .3], span: 5, yaw: -26, pitch: 36, floor: -.02},
  make(v) {
    const w0 = +v.w, r = rng(3), g = seq(21, () => gauss(r)).sort((a, b) => b - a), mid = [...seq(9, () => Infinity), ...g.map(x => Math.exp(w0 * x))], f = (c, m) => m === Infinity ? 0 : 1 / (1 + (m / c) ** 6), cs = [.1, .4, 1, 2.5, 20], lg = Math.log10, avg = c => sum(mid.map(m => f(c, m))) / 30;
    const X = l => -2 + (l + 1) / 2.36 * 4, Y = i => -1.35 + i * .105, H = 1.35, F = -1.75, row = 9 + g.findIndex(x => x < 1.4);
    return {draw(w, s, {k}) {
      const l = stage(cs.map(c => [lg(c)]), s)[0], c = 10 ** l, n = Math.max(1, Math.round((l + 1) / 2.36 * 26)), L = i => mix(-1, l, i / n);
      w.axes({at: [-2, F, 0], x: [-2, 2.25, ''], z: [0, 1.5, '']}); w.text([1.5, F, 0], 'compute (thang log)', {c: 'd', dy: 17, z: 12});
      if (l > -.99) mid.forEach((m, i) => {
        if (m === Infinity) { w.rod([X(-1), Y(i), .01], [X(l), Y(i), .01], .01, 'd'); return; }
        w.skin((a, b) => { const q = mix(-1, l, a); return [X(q), Y(i), b * H * f(10 ** q, m)]; }, {n: [n, 1], wire: 0, c: 's3', c2: 'b', lo: 0, hi: H, o: .55}); w.line(seq(n + 1, j => [X(L(j)), Y(i), H * f(10 ** L(j), m)]), 'b', {r: .012});
      });
      mid.forEach((m, i) => { const q = f(c, m); w.ball([X(l), Y(i), H * q + .03], .05, q > .9 ? 'g' : q >= .1 ? 'o' : 'd', {tip: m === Infinity ? 'Đề này chưa giải được ở mức compute nào trong hình' : `Đề này bật quanh compute $${NM(m)}$, giờ đúng $${NM(100 * q, 0)}\\%$`}); });
      if (l > -.99) w.line(seq(n + 1, j => [X(L(j)), F, H * avg(10 ** L(j))]), 'o', {r: .035}); w.ball([X(l), F, H * avg(c)], .085, 'o', {tip: `Trung bình 30 đề: $${NM(100 * avg(c), 1)}\\%$`});
      w.dash([X(-1), F, H * .7], [X(1.36), F, H * .7], 'd', {r: .009}); w.text([X(-1), F, H * .7], '21/30', {c: 'd', a: 'end', dx: -6, z: 12});
      w.text([X(l), F, H * avg(c)], pc(avg(c)), {c: 'o', w: 700, dy: -14, z: 14});
      const m = mid[row], up = lg(m) <= l; w.grip('hard', [X(lg(m)), Y(row), up ? H / 2 : .06], {r: .085, c: 'r', move: 'x', label: 'Mức compute mà đề khó này bật', val: N(m)}); if (!k) w.text([X(lg(m)), Y(row), .06], 'một đề khó', {c: 'r', dy: -12});
      w.hud(200, 291, 'đường cam: trung bình · mỗi hàng là một đề', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { return !k ? 'Ba mươi chấm là ba mươi đề, gần như chưa đề nào bật. Chấm đỏ là chỗ một đề khó sẽ bật, kéo nó để đổi cả bộ đề.' : k < 4 ? 'Mỗi hàng dựng lên như một bậc thềm. Chấm xanh lá: đã bật, cam: đang chuyển, xám: chưa bật.' : `Mép vách ${+v.w < .5 ? 'gần thẳng, các đề bật gần cùng lúc, nên đường cam dốc' : 'chạy chéo, các đề bật lệch giờ, nên đường cam thoải'}. Kéo chấm đỏ để nắn mép vách.`; },
  grab: {hard(p, {set}) { const r = rng(3), g = seq(21, () => gauss(r)).sort((a, b) => b - a).find(x => x < 1.4); set('w', ((p[0] + 2) / 4 * 2.36 - 1) * Math.LN10 / g); }}
};

}

{ const K = ANIM_V5.kit;
/* Máng dốc theo thời gian, tam giác xác suất, khối value, bảng attention quét từng khối, mâm cân, đường vòng của token, nhánh beam, vòng xoắn cache. */
const {N, NM, pc, mix, sum, seq, clamp} = K, FILM = ANIM_V5.scenes;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const along = (list, s) => { let z = list[0]; for (let i = 1; i < list.length; i++) z = mix(z, list[i], ease(s(i))); return z; };

/* Cái máng parabol kéo dài theo số bước. Hai quả bóng lăn dọc máng, bên phải là số nằm trong .grad ở mỗi bước. */
SPACE.bp3bucket = {
  view: {at: [-.5, 1.42, .56], span: 5, yaw: -27, pitch: 33, floor: -.02},
  own: () => ({x: 2}),
  make(v, u) {
    const S = FILM.bp3bucket, f = S.calc(+v.e, u.x), A = .66, B = .62, C = .6, Y = i => i * B, at = (th, i, up = .1) => [th * A, Y(i), th * th / 2 * C + up], hs = Math.min(.42, 1.7 / Math.max(...f.acc.map(Math.abs), .1));
    return {
      caps: S.caps(f),
      draw(w, s, {k}) {
        const t = k ? k - 1 + ease(s(k)) : 0, i0 = Math.min(5, Math.floor(t + 1e-6)), go = list => { const j = Math.min(4, i0), a = clamp(t - j, 0, 1); return [mix(list[j], list[j + 1], a), t]; };
        w.surf((x, y) => (x / A) ** 2 / 2 * C, {x: [-2.55 * A, 2.55 * A], y: [-.25, Y(5) + .25], n: [40, 20], c: 'b', c2: 'p', lo: 0, hi: 1.9, o: .72, wire: 4});
        w.line(seq(33, i => { const th = mix(-2.55, 2.55, i / 32); return [th * A, Y(t), th * th / 2 * C + .02]; }), 't', {r: .014}); w.rod([0, -.25, .015], [0, Y(5) + .25, .015], .014, 'd', {tip: 'Đáy của $L=\\tfrac12\\theta^2$, chạy dọc theo thời gian'});
        const path = (list, c, up, r, name) => { const [x, y] = go(list); for (let i = 0; i < Math.ceil(t - 1e-6); i++) { const e = Math.min(1, t - i); w.line(seq(9, j => { const a = e * j / 8, z = mix(list[i], list[i + 1], a); return at(z, i + a, up); }), c, {r: .02}); w.ball(at(list[i], i, up), .055, c, {tip: `${name}, sau bước ${i}: $\\theta=${NM(list[i])}$`}); } w.ball(at(x, y, up), r, c, {tip: `${name}: $\\theta=${NM(x)}$`}); return at(x, y, up); };
        const g = path(f.ok, 'g', .1, .1, 'Xóa đúng lúc'), b = path(f.bad, 'r', .14, .14, 'Quên xóa');
        const apart = Math.abs(b[0] - g[0]); if (t > 1.6 && apart > .2) { const d = b[0] < g[0] ? -1 : 1; w.text(b, 'quên xóa', {c: 'r', w: 700, dy: -18, dx: d * 30}); w.text(g, 'làm đúng', {c: 'g', w: 700, dy: -18, dx: -d * 34}); }
        w.box([-2.52, Y(3), -.01], [1, B * 5.7, .02], 's3');
        for (let i = 1; i <= 5; i++) { const e = ease(s(i)); if (!e) continue; const old = f.acc[i - 1], neu = f.bad[i - 1], tot = f.acc[i], gr = f.ok[i - 1], same = old * neu >= 0;
          if (same && Math.abs(old) > 1e-9) { w.box([-2.74, Y(i), old * hs / 2], [.3, .34, Math.abs(old * hs)], 'd', {tip: `Bước ${i}: $${NM(old)}$ còn sót từ các bước trước`}); w.box([-2.74, Y(i), (old + neu * e / 2) * hs], [.3, .34, Math.max(.01, Math.abs(neu * hs * e))], 'r', {tip: `Bước ${i}: gradient mới $${NM(neu)}$, cộng dồn thành $${NM(tot)}$`}); }
          else w.box([-2.74, Y(i), tot * hs * e / 2], [.3, .34, Math.max(.01, Math.abs(tot * hs * e))], old ? 'd' : 'r', {tip: `Bước ${i}: ${old ? `$${NM(old)}$ còn sót cộng $${NM(neu)}$, còn $${NM(tot)}$` : `gradient $${NM(tot)}$`}`});
          w.box([-2.3, Y(i), gr * hs * e / 2], [.3, .34, Math.max(.01, Math.abs(gr * hs * e))], 'g', {tip: `Bước ${i}, có xóa: .grad chỉ là $${NM(gr)}$`});
          if (i === k) { w.text([-2.74, Y(i), Math.max(0, tot) * hs], N(tot * e), {c: 'r', w: 700, z: 15, dy: -12, dx: -6}); w.text([-2.3, Y(i), Math.max(0, gr) * hs], N(gr * e), {c: 'g', w: 700, z: 13, dy: -9, dx: 15}); } }
        w.text([-2.52, .3, 0], '.grad mỗi bước', {c: 'd', dy: 22, dx: 6}); w.text([0, -.25, 0], 'bước 0', {c: 'd', dy: 18}); w.text([-2.55 * A, Y(5), 1.95], 'bước 5', {c: 'd', dy: -10, dx: 6});
        if (!k) w.grip('start', at(u.x, 0, .14), {r: .15, c: 'r', move: 'x', label: 'Chỗ xuất phát của tham số', val: N(u.x)});
      }};
  },
  say({k, u, v}) { const f = FILM.bp3bucket.calc(+v.e, u.x); return !k ? 'Kéo quả bóng để đổi chỗ xuất phát. Càng đi vào sâu là càng nhiều bước đã trôi qua.' : k === 1 ? 'Phần xám là số cũ còn sót trong .grad. Ở bước đầu chưa có gì sót lại.' : `Sau bước ${k}, bên quên xóa cách đáy $${NM(Math.abs(f.bad[k]))}$, bên làm đúng cách $${NM(Math.abs(f.ok[k]))}$.`; },
  grab: {start(p, {u}) { const z = Math.round(p[0] / .66 * 10) / 10; u.x = clamp(Math.abs(z) < .3 ? (z < 0 ? -.3 : .3) : z, -2.3, 2.3); }}
};

/* Mọi bộ (q_a, q_b, q_ab) là một điểm trong tam giác; độ cao là xác suất của kho chữ. */
SPACE.tk3em = {
  view: {at: [-.05, .22, .56], span: 4.2, yaw: -24, pitch: 31, floor: -.03},
  own: () => ({q: [.45, .45, .1]}),
  make(v, u) {
    const S = FILM.tk3em, f = S.calc(v.c, u.q), E = [[-1.75, -1], [1.75, -1], [0, 1.75]], flat = q => [0, 1].map(d => sum(q.map((z, i) => z * E[i][d])));
    const top = Math.max(...seq(31, i => seq(31, j => { const x = i / 30, y = j / 30 * (1 - x); return f.H([x, y, 1 - x - y]); })).flat()), hz = q => f.H(q) / top * 1.45, at = (q, up = 0) => { const [x, y] = flat(q); return [x, y, hz(q) + up]; }, bary = (x, y) => [(1 - x) * y, x * y, 1 - y];
    return {
      f, caps: S.caps(f),
      draw(w, s, {k}) {
        const T = along(S.stops, s), i0 = Math.min(29, Math.floor(T + 1e-6)), a = clamp(T - i0, 0, 1), now = f.q[i0].map((z, i) => mix(z, f.q[i0 + 1][i], a)), P = at(now, .1);
        w.skin((x, y) => [...flat(bary(x, y)), 0], {n: 1, wire: 0, c: 's3', o: .9}); w.skin((x, y) => at(bary(x, y)), {n: 36, wire: 4, c: 'b', c2: 'p', lo: 0, hi: 1.5, o: .74});
        w.line(seq(41, i => { const x = mix(.004, .996, i / 40), c = x * (1 - x), z = (Math.sqrt(1 + 4 * c) - 1) / (2 * c); return at(bary(x, z), .02); }), 't', {r: .016, tip: 'Trên đường này, một mảnh và hai mảnh nặng bằng nhau'});
        const trail = []; for (let i = 0; i < Math.ceil(T - 1e-6); i++) { const e = Math.min(1, T - i), far = Math.hypot(...f.q[i].map((z, j) => z - f.q[i + 1][j])), m = far > .05 ? 8 : 1; for (let j = trail.length ? 1 : 0; j <= m; j++) trail.push(at(f.q[i].map((z, d) => mix(z, f.q[i + 1][d], e * j / m)), .06)); if (far > .02 || !i) w.ball(at(f.q[i], .06), .05, 'o', {tip: `Sau ${i} vòng: $q(\\text{ab})=${NM(f.q[i][2], 3)}$`}); }
        if (trail.length > 1) w.line(trail, 'o', {r: .024}); w.dash([P[0], P[1], 0], P, 'd', {r: .012}); w.ball(P, .12, 'o', {tip: `$q(\\text{a})=${NM(now[0])}$, $q(\\text{b})=${NM(now[1])}$, $q(\\text{ab})=${NM(now[2])}$`});
        if (s(1)) { const j = Math.min(29, Math.max(0, Math.ceil(T - 1e-6) - 1)), n = f.cnt[j], tot = sum(n), up = ease(s(1)); [[-.26, .2], [.3, -.1], [-.42, .1]].forEach((d, i) => { const h = n[i] / tot * 1.2 * up, x = E[i][0] + d[0], y = E[i][1] + d[1]; w.box([x, y, h / 2], [.24, .24, Math.max(.01, h)], i < 2 ? 'g' : 'o', {tip: `Mảnh ${['"a"', '"b"', '"ab"'][i]} được đếm $${NM(n[i], 3)}$ lần trong kho chữ`}); if (k < 3) w.text([x, y, h], N(n[i] * up), {c: i < 2 ? 'g' : 'o', w: 700, dy: -10}); else if (i === 2) w.text([x, y, h], 'chỉ có ab', {c: 'd', dy: -12, dx: -12}); }); }
        w.text([...E[0], 0], 'chỉ có a', {c: 'd', dy: 18, dx: 14}); w.text([...E[1], 0], 'chỉ có b', {c: 'd', dy: 18}); if (!k) w.text(at([.0005, .0005, .999]), 'chỉ có ab', {c: 'd', dy: -14, dx: -8});
        if (!k) { w.text(at([.86, .1, .04]), 'hai mảnh thắng', {c: 'g', w: 700, dy: -22, dx: 14}); w.text(at([.02, .3, .68]), 'một mảnh thắng', {c: 'o', w: 700, a: 'start', dx: 14, dy: 0}); w.grip('q', P, {r: .13, c: 'o', label: 'Bộ xác suất xuất phát', val: `a ${N(now[0])}, b ${N(now[1])}, ab ${N(now[2])}`}); }
      }};
  },
  say({k, u, v}) { const f = FILM.tk3em.calc(v.c, u.q), q = u.q, two = q[0] * q[1] > q[2]; return !k ? `Tại đây ${two ? 'cách cắt hai mảnh' : 'cách giữ một mảnh'} đang thắng. Độ cao là xác suất của kho chữ, mỗi chỗ đứng là một bộ $q$.` : k === 1 ? 'Ba cột ở ba góc là số lần đếm. Cột nào cao thì kéo điểm cam về phía góc ấy.' : k === 2 ? 'Điểm cam dời tới đúng trọng tâm của ba cột. Đó là $q$ mới.' : `Vòng nào cũng đi lên dốc. Bây giờ $q(\\text{ab})=${NM(f.q[FILM.tk3em.stops[k]][2], 3)}$.`; },
  grab: {q(p, {u}) { const ab = clamp((p[1] + 1) / 2.75, .02, .94), b = clamp((p[0] / 1.75 + 1 - ab) / 2, .02, 1 - ab - .02), q = [1 - ab - b, b, ab].map(z => Math.round(z * 100) / 100); u.q = [Math.round((1 - q[1] - q[2]) * 100) / 100, q[1], q[2]]; }}
};

/* Bốn value là bốn đỉnh trong không gian. Đầu ra là trung bình có trọng số nên không ra khỏi khối. */
SPACE.at1hull = {
  view: ({x, v}) => { const t = ease(part(x, 4, 5)); return {at: [mix(1, v.m === 'wo' ? .5 : 1.15, t), .6, mix(.68, v.m === 'res' ? .8 : .62, t)], span: mix(3, v.m === 'wo' ? 3.9 : 3.3, t), yaw: -22, pitch: 21, floor: -.32}; },
  own: () => ({w: null, up: 1.5}),
  make(v, u) {
    const S = FILM.at1hull, V = S.V, f = S.calc(v.m, u.w, u.up);
    return {
      f, caps: S.caps(f, v.m),
      draw(w, s, {k}) {
        const j = Math.max(1, k), a = ease(s(k)), o = k ? w.lerp(f.O[j - 1], f.O[j], a) : f.O[0], W = k ? f.W[j - 1].map((z, i) => mix(z, f.W[j][i], a)) : f.W[0], out = ease(s(5)), tri = (A, B, C, op) => w.skin((x, y) => w.lerp(A, w.lerp(B, C, x), y), {n: 1, wire: 0, c: 'b', o: op});
        if (s(2)) tri(V[0], V[1], V[2], .22 * s(2)); if (s(3)) [[0, 1, 3], [1, 2, 3], [0, 2, 3]].forEach(([A, B, C]) => tri(V[A], V[B], V[C], .13 * s(3)));
        [[0, 1, 1], [0, 2, 2], [1, 2, 2], [0, 3, 3], [1, 3, 3], [2, 3, 3]].forEach(([A, B, n]) => { const e = ease(s(n)); if (e) w.rod(V[B], w.lerp(V[B], V[A], e), .014, 'b'); });
        const hub = k === 5 ? f.O[4] : o; V.forEach((z, i) => { const e = i ? ease(s(i)) : 1; if (e < 1) w.ball(z, .06, 'd', {o: .3 * (1 - e), tip: `Value của key ${i + 1}, chưa vào hàng`}); if (!e) return; const drop = v.m === 'drop' && !i && out; w.ball(z, .085 * e, drop > .5 ? 'd' : 'b', {tip: `Value của key ${i + 1}, trọng số $${NM(W[i], 3)}$`}); if (!k || w.len(w.sub(o, z)) > .75 || i === 3) w.text(z, `value ${i + 1}`, {c: 'b', w: 700, dy: [20, 20, -16, -16][i], dx: [-8, 12, -14, 0][i], o: e}); if (W[i] > .004 && w.len(w.sub(hub, z)) > .02) w.rod(z, hub, .008 + .05 * W[i], 'o', {o: (drop ? 1 - out : 1) * .75, tip: `Key ${i + 1} kéo đầu ra với sức $${NM(W[i], 3)}$`}); });
        if (out) { w.arrow(f.O[4], o, 'r', {r: .022}); w.ball(f.O[4], .07, 'o', {tip: 'Đầu ra của softmax, vẫn nằm trong khối'}); }
        w.ball(o, .115, out > .5 ? 'r' : 'o', {tip: out ? 'Sau bước này, kết quả nằm ngoài khối value' : `Đầu ra: trung bình có trọng số của ${k ? 'các value' : 'một value'}`});
        if (k) w.text(o, out > .5 ? 'ra ngoài' : 'đầu ra', {c: out > .5 ? 'r' : 'o', w: 700, a: k === 5 && (v.m === 'wo' || o[0] > 1.6) ? 'end' : 'middle', dy: k === 5 && v.m === 'wo' ? 2 : k === 1 || k === 5 ? -18 : 24, dx: k === 5 && v.m === 'wo' ? -14 : k === 5 && o[0] > 1.6 ? 12 : k === 1 || k === 5 ? 0 : 4});
        if (k === 3 && a === 1) w.grip('o', o, {r: .13, c: 'o', move: 'wall', label: 'Đầu ra của attention', val: W.map(z => N(z)).join('; ')});
        if (k === 4 && a === 1) w.grip('up', o, {r: .13, c: 'o', move: w.sub(V[1], f.O[3]), label: 'Điểm cộng thêm cho key 2', val: N(f.up, 1)});
        w.hud(200, 291, `tổng trọng số: ${N(sum(W))}`, {w: 700, c: Math.abs(sum(W) - 1) > .01 ? 'r' : 'd'});
      }};
  },
  say({k, u, v}) { const f = FILM.at1hull.calc(v.m, u.w, u.up), w = f.W[3]; return k < 3 ? 'Thanh cam càng dày thì value ấy kéo đầu ra càng mạnh.' : k === 3 ? w.some(z => z < .012) ? 'Chạm vách rồi. Muốn ra thêm nữa thì phải có một trọng số âm, mà softmax không cho.' : 'Thử kéo đầu ra ra khỏi khối. Trọng số cần có sẽ tính lại theo tay bạn.' : k === 4 ? `Kéo đầu ra về phía value 2. Cộng tới $${NM(f.up, 1)}$ điểm mà vẫn còn cách $${NM(f.gap, 4)}$.` : 'Khối value chỉ nhốt được đầu ra của một head, ngay sau softmax và khi không có dropout.'; },
  grab: {
    o(p, {u}) { const c = p[2] / 1.6, b = (p[1] - .6 * c) / 1.7, a = (p[0] - .8 * b - .9 * c) / 2, w = [1 - a - b - c, a, b, c].map(z => Math.max(.01, z)), t = sum(w); u.w = w.map(z => z / t); },
    up(p, {u}) { const S = FILM.at1hull, f = S.calc('wo', u.w), o = f.O[3], d = S.V[1].map((z, i) => z - o[i]), t = clamp(sum(d.map((z, i) => z * (p[i] - o[i]))) / (sum(d.map(z => z * z)) || 1), 0, .9999), w = f.W[3][1], z = w + t * (1 - w); u.up = clamp(Math.round(10 * Math.log(z * (1 - w) / (w * (1 - z)))) / 10, 0, 8); }
  }
};

/* Cả bảng nằm trên sàn: ngang là key, sâu là query, cao là điểm số. Điểm chỉ nhô lên trong khối đang tính. */
SPACE.at3tile = {
  view: {at: [-.2, .05, .16], span: 4.8, yaw: -24, pitch: 40, floor: -.05},
  make(v) {
    const f = FILM.at3tile.calc(v), {q, k: nk} = f, L = 3.2, x0 = -1.5, y0 = -1.6, dx = L / nk, dy = L / q, n = 32, c = L / n, H = (i, j) => .12 + .3 * (1 + Math.sin(i * .9 + j * 1.7) * Math.cos(i * .37 - j * .6)) + .28 * Math.exp(-((i - j) ** 2) / 14), gx = -2.35, gh = 1.9;
    return {draw(w, s, {k}) {
      const p = along(f.marks, s), live = Math.max(0, Math.ceil(p - 1e-6) - 1), r = Math.floor(live / nk), cc = live % nk, g = p > 1e-6 ? p - live : 0, m = f.mib * g, full = p >= nk * (r + 1) - 1e-6;
      w.box([x0 + L / 2, 0, -.02], [L, L, .03], 's3', {tip: 'Bảng $8192\\times8192$ điểm số của một head'});
      if (r) w.box([x0 + L / 2, y0 + r * dy / 2, .005], [L, r * dy, .02], 'b', {o: .42, tip: 'Đã tính, đã dùng, đã bỏ. Không còn nằm trong bộ nhớ'}); if (cc) w.box([x0 + cc * dx / 2, y0 + (r + .5) * dy, .005], [cc * dx, dy, .02], 'b', {o: .42, tip: 'Đã tính, đã bỏ, chỉ còn lại bộ ba $(m,l,u)$'});
      seq(q + 1, i => w.rod([x0, y0 + i * dy, .02], [x0 + L, y0 + i * dy, .02], .006, 'd', {o: .5})); seq(nk + 1, i => w.rod([x0 + i * dx, y0, .02], [x0 + i * dx, y0 + L, .02], .006, 'd', {o: .5}));
      const ni = n / nk, nj = n / q; if (g) seq(ni, i => { const e = ease(part(g, i / ni * .6, i / ni * .6 + .4)); if (e > .01) seq(nj, j => { const I = cc * ni + i, J = r * nj + j, h = H(I, J) * e; w.box([x0 + (I + .5) * c, y0 + (J + .5) * c, h / 2 + .02], [c * .86, c * .86, h], 'o', {tip: `Khối đang tính: ${f.hq} query với ${f.hk} key, ${N(f.mib)} MiB`}); }); });
      if (nk > 1 && cc) seq(Math.min(nj, 4), j => ['r', 'g', 'p'].forEach((a, i) => w.ball([x0 + cc * dx - .09, y0 + r * dy + (j + .5) * dy / Math.min(nj, 4), .1 + i * .15], .06, a, {tip: ['$m$: điểm cao nhất tới giờ, làm mốc', '$l$: mẫu số cộng dồn', '$u$: tử số cộng dồn'][i]})));
      if (nk > 1 && cc && k === 2) w.text([x0 + cc * dx - .09, y0 + dy, .55], '(m, l, u)', {w: 700, dy: -14, dx: -24});
      const rows = r + (full ? ease(k > 3 ? 1 : s(3)) : 0); w.box([x0 + L + .32, 0, -.02], [.3, L, .03], 's3'); if (rows > .01) w.box([x0 + L + .32, y0 + rows * dy / 2, .09], [.26, rows * dy, .18], 'g', {tip: 'Đầu ra: mỗi query một vector, giữ lại mãi'});
      w.box([gx, .6, gh / 2], [.42, .42, gh], 'd', {o: .16, tip: 'Giữ cả bảng: 128 MiB'}); if (m > .01) w.box([gx, .6, gh * m / 256], [.43, .43, gh * m / 128], 'o', {tip: `Đang giữ ${N(f.mib)} MiB`});
      w.text([gx, .6, gh], 'cả bảng 128 MiB', {c: 'd', dy: -12, dx: 14}); w.text([gx, .6, 0], `đang giữ ${N(Math.round(m * 10) / 10)} MiB`, {c: 'o', w: 700, dy: 26, dx: 8});
      w.text([x0 + L / 2, y0, 0], 'key', {c: 'd', dy: 20}); w.text([x0 + L + .5, 0, 0], 'query', {c: 'd', dy: 8, dx: 36}); if (rows > .01) w.text([x0 + L + .32, y0, 0], 'đầu ra', {c: 'g', w: 700, dy: 20, dx: 0});
      if (k < 2) w.grip('cut', [x0 + dx, y0 + dy, k ? .5 : .1], {r: .12, c: 'r', label: 'Góc của khối', val: `${f.hq} query, ${f.hk} key`});
    }};
  },
  say({k, v}) { const f = FILM.at3tile.calc(v); return k < 2 ? `Kéo góc khối để đổi cỡ: ${f.hq} query, ${f.hk} key, tức $${NM(f.mib)}$ MiB.` : k === 2 && f.k > 1 ? 'Ba viên nhỏ là mốc, mẫu số và tử số. Chừng ấy thay được cả khối điểm vừa bỏ.' : k < 5 ? 'Phần xanh dương đã tính xong và không còn trong bộ nhớ. Chỉ phần cam là đang được giữ.' : `Quét ${f.q * f.k} khối, không bỏ sót ô nào. Tiết kiệm ở chỗ chứa, còn phép tính vẫn đủ.`; },
  grab: {cut(p, {set}) { const near = (z, l) => String(l.reduce((a, b) => Math.abs(3.2 / b - z) < Math.abs(3.2 / a - z) ? b : a)); set('k', near(p[0] + 1.5, [1, 2, 4])); set('q', near(p[1] + 1.6, [4, 8, 16])); }}
};

/* Mặt mâm là không gian value hai chiều. Kê ở trung bình thì mâm thăng bằng, vì sức nặng nhân độ lệch cộng lại bằng 0. */
SPACE.tf2tray = {
  view: {at: [.2, .05, .02], span: 5.1, yaw: -20, pitch: 33, floor: -.85},
  own: () => ({ang: 0, V: {ba: [[1, 1.2], [0, -1], [3, -.6]], hai: [[0, 0], [2, 0]]}}),
  make(v, u) {
    const S = FILM.tf2tray, f = S.calc(v.m, u.V[v.m] || S.base[v.m], u.ang * Math.PI / 180), cx = 1.4, cy = .1, col = ['b', 'p', 'o'], same = v.m === 'giong';
    return {
      f, caps: S.caps(f, v.m),
      draw(w, s, {k}) {
        const lev = ease(s(1)), mv = ease(s(4)), y = f.y.map((z, d) => mix(z, f.y2[d], mv)), P = f.p.map((z, j) => mix(z, f.p2[j], mv)), px = mix(cx, y[0], lev), py = mix(cy, y[1], lev), tx = (f.y[0] - cx) * .3 * (1 - lev), ty = (f.y[1] - cy) * .3 * (1 - lev), z = (a, b) => -(tx * (a - px) + ty * (b - py)), at = (a, b, up = 0) => [a - cx, b - cy, z(a, b) + up];
        w.disc(at(cx, cy), 2.1, [tx, ty, 1], 'b', {o: .42}); w.ring(at(cx, cy), 2.1, [tx, ty, 1], 'b', {r: .03}); w.cone([px - cx, py - cy, -.84], [px - cx, py - cy, -.02], .3, 'g', {tip: lev === 1 ? 'Chỗ kê thăng bằng: trung bình có trọng số, cũng là đầu ra' : 'Kê ở giữa mâm thì mâm nghiêng'}); w.ball(at(px, py, .02), .07, 'g');
        const laid = [], tag = (p, t, wide, o) => { if (same) return w.text(p, t, {...o, dy: 6, dx: o.side}); const x = .94 * p[0] - .34 * p[1]; let y = .84 * p[2] + .19 * p[0] + .51 * p[1], up = 0; while (laid.some(l => Math.abs(l[0] - x) < wide && Math.abs(l[1] - y - up) < .36)) up += .06; laid.push([x, y + up]); w.text(p, t, {...o, dy: -13 - up * 60}); };
        let h = 0; f.V.forEach((q, j) => {
          if (!f.vis[j]) { w.ball(at(q[0], q[1], .05), .09, 'd', {o: .4, tip: `Key ${j + 1} bị mask che, trọng số bằng 0`}); return; }
          const b = same ? h : 0, t = P[j] * 1.25, foot = at(q[0], q[1], b), head = at(q[0], q[1], b + t), D = f.D[j] * 1.7 * ease(s(3)); h += t;
          w.rod(foot, head, .19, col[j], {tip: `Key ${j + 1}: trọng số $${NM(P[j])}$${s(2) ? `, lệch $${NM(f.arm[j])}$ theo $G$` : ''}`});
          if (k < 3) tag(head, `key ${j + 1}: ${N(P[j])}`, 1.45, {c: col[j], w: 700, side: 52});
          if (s(2) && mv < 1 && Math.abs(f.arm[j]) > .02) w.rod(at(q[0], q[1], .05), at(q[0] - f.arm[j] * f.g[0] * ease(s(2)), q[1] - f.arm[j] * f.g[1] * ease(s(2)), .05), .028, col[j], {o: 1 - mv, tip: `Độ lệch so với trung bình: $${NM(f.arm[j])}$`});
          if ((k === 3 || k === 4) && Math.abs(D) > .03) { const a = w.add(head, [0, 0, .06]), c = w.add(a, [0, 0, Math.abs(D)]); D > 0 ? w.arrow(a, c, 'r', {r: .04, tip: `Tăng điểm key ${j + 1} thì loss tăng`}) : w.arrow(c, a, 'g', {r: .04, tip: `Tăng điểm key ${j + 1} thì loss giảm`}); }
          if (k === 3 || k === 4) tag(w.add(head, [0, 0, .06 + Math.abs(D)]), k === 3 ? (f.D[j] > 0 ? '+' : '') + N(f.D[j], 3) : N(P[j]), .95, {c: k === 4 ? col[j] : f.D[j] > 0 ? 'r' : f.D[j] < 0 ? 'g' : 'd', w: 700, z: 15, side: 44});
          if (k === 5) { const e = ease(s(5)), a = at(q[0], q[1], b + t + .1); w.arrow(a, w.add(a, [f.g[0] * f.p[j] * 1.3 * e, f.g[1] * f.p[j] * 1.3 * e, 0]), 'r', {r: .04, tip: `Value ${j + 1} nhận $${NM(f.p[j])}\\,G$`}); tag(a, N(f.p[j]) + '·G', .95, {c: 'r', w: 700, side: 66}); }
        });
        if (s(2) && k < 5) { const n = [-f.g[1], f.g[0]], L = 1.5, e = ease(s(2)); w.rod(at(y[0] - n[0] * L * e, y[1] - n[1] * L * e, .03), at(y[0] + n[0] * L * e, y[1] + n[1] * L * e, .03), .014, 't', {tip: 'Đường trung bình: ai đứng trên đường này thì lệch bằng 0'}); }
        if (s(2)) { const R = 2.9, a = at(cx + f.g[0] * 2.2, cy + f.g[1] * 2.2, .06), b = at(cx + f.g[0] * R, cy + f.g[1] * R, .06); w.arrow(a, b, 'r', {r: .045, tip: 'Hướng của $G$: đầu ra đi theo hướng này thì loss tăng'}); w.text(b, 'G', {c: 'r', w: 700, z: 16, dx: f.g[0] * 12, dy: -14}); if (k < 5) w.grip('g', b, {r: .11, c: 'r', label: 'Hướng của gradient G', val: u.ang + ' độ'}); }
        if (lev) w.text([px - cx, py - cy, -.84], 'đầu ra', {c: 'g', w: 700, dy: 12, o: lev});
        if (k === 1 && s(1) === 1 && u.V[v.m]) f.V.forEach((q, j) => w.grip('v' + j, at(q[0], q[1] - .3, .06), {r: .1, c: col[j], label: `Chỗ đặt value ${j + 1}`}));
        if (k === 3) w.hud(200, 291, `tổng gradient: ${N(Math.abs(sum(f.D)))}`, {c: 'd', w: 700});
      }};
  },
  say({k, u, v}) { const f = FILM.tf2tray.calc(v.m, u.V[v.m] || FILM.tf2tray.base[v.m], u.ang * Math.PI / 180); return !k ? 'Mặt mâm là không gian của value. Kê ở giữa mâm thì nó nghiêng về phía nặng.' : k === 1 ? u.V[v.m] ? 'Kéo từng quả cân đi chỗ khác. Chỗ kê chạy theo, vì đầu ra luôn là trung bình.' : 'Chỗ kê nằm đúng dưới các quả cân.' : k < 5 ? f.flat ? 'Quay $G$ hướng nào cũng vậy: không ai lệch khỏi trung bình nên gradient bằng 0.' : 'Quay mũi tên $G$ thử. Gradient từng key đổi, có key đổi dấu, nhưng tổng vẫn bằng 0.' : 'Mũi tên trên quả cân dài đúng theo trọng số của nó.'; },
  grab: Object.fromEntries([['g', (p, {u}) => { u.ang = Math.round(Math.atan2(p[1], p[0]) * 36 / Math.PI) * 5; }], ...[0, 1, 2].map(j => ['v' + j, (p, {u, v}) => { const V = u.V[v.m]; if (!V || !V[j]) return; let x = p[0], y = p[1] + .3; const r = Math.hypot(x, y), m = Math.min(1, 1.75 / (r || 1)); V[j] = [Math.round((x * m + 1.4) * 10) / 10, Math.round((y * m + .1) * 10) / 10]; }])])
};

/* Token đi sâu vào mô hình qua bốn lớp, ra ở đầu kia, rồi token vừa chọn bay vòng về cửa. */
SPACE.kv1loop = {
  view: ({v}) => ({at: [-.12, .75, +v.p > 3 ? .1 : .16], span: +v.p > 3 ? 5.1 : 4.3, yaw: -26, pitch: 34, floor: -.03}),
  make(v) {
    const p = +v.p, eos = v.y === 'eos', D = .64, X = i => (i - (p + 1) / 2) * D, Y = l => l * .72, IN = -.85, OUT = Y(3) + .75, name = i => i < p ? 'x' + '₀₁₂₃₄'[i] : i === p ? eos ? 'EOS' : 'y₀' : 'y₁';
    return {draw(w, s, {k}) {
      const feed = eos ? 0 : s(3), y1 = eos ? 0 : s(4), wide = (p + 2) * D + .1;
      seq(4, l => w.box([0, Y(l), -.01], [wide, .5, .03], 's3', {tip: `Lớp ${l + 1}, có chỗ cất key và value riêng`})); [0, 3].forEach(l => w.text([-wide / 2, Y(l), 0], 'lớp ' + (l + 1), {c: 'd', a: 'end', dx: -8, dy: 4}));
      const run = t => mix(IN, OUT, t), hit = l => (Y(l) - IN) / (OUT - IN), lay = (i, t) => seq(4, l => { const e = ease(part(t, hit(l) - .02, hit(l) + .1)); if (e) { w.box([X(i), Y(l), .12], [.4, .34, .2 * e], 'b', {tip: `Key của ${name(i)} ở lớp ${l + 1}`}); w.box([X(i), Y(l), .34], [.4, .34, .2 * e], 'g', {tip: `Value của ${name(i)} ở lớp ${l + 1}`}); } });
      seq(p, i => { const t = s(1); lay(i, t); if (t && t < 1) w.ball([X(i), run(ease(t)), .66], .14, 't'); w.box([X(i), IN, .08], [.44, .3, .16], 'd', {tip: `Token ${name(i)} của prompt, ở vị trí ${i}`}); w.text([X(i), IN, .16], name(i), {w: 700, dy: 22}); });
      const hop = (i, t, l) => { const e = ease(t), last = [X(i - 1), OUT, .3], to = [X(i), IN, .1], q = w.lerp(last, to, e); q[2] += 1.15 * Math.sin(Math.PI * e); if (t < 1) { const arc = seq(17, j => { const a = e * j / 16, z = w.lerp(last, to, a); z[2] += 1.15 * Math.sin(Math.PI * a); return z; }); w.line(arc, 'o', {r: .014, o: .6}); w.ball(q, .15, 'o'); } else { w.box([X(i), IN, .08], [.44, .3, .16], 'o', {tip: `${l} mới được chọn${i === p && feed === 1 ? ', nay đã đi qua mô hình' : ', chưa có key và value'}`}); w.text([X(i), IN, .16], name(i), {c: 'o', w: 700, dy: 22}); } };
      if (s(1) === 1 && k < 3) w.disc([X(p - 1), OUT, .02], .2, [0, 0, 1], 'o', {o: .8}); if (s(1) === 1 && k < 3) w.text([X(p - 1), OUT, .1], 'logit', {c: 'o', w: 700, dy: -16, dx: 6});
      if (s(2)) hop(p, s(2), 'Token');
      if (feed) { const e = ease(feed), y = run(e); lay(p, e); if (feed < 1) { w.ball([X(p), y, .66], .15, 'o'); } seq(4, l => { const near = Math.max(0, 1 - Math.abs(y - Y(l)) / .34), stay = feed === 1 && k === 3 && l === 3 ? .8 : 0, o = Math.max(near, stay); if (o > .05) seq(p + 1, i => i < p && w.rod([X(p), Y(l), .62], [X(i), Y(l), .24], .014, 'r', {o, tip: 'Query của token mới đọc một key cũ. Xong việc thì query bị bỏ'})); }); }
      if (y1) { w.disc([X(p), OUT, .02], .2, [0, 0, 1], 'o', {o: .8}); hop(p + 1, y1, 'Token'); }
      if (eos && s(3)) { const z = .5 * ease(s(3)); w.box([X(p), IN + .3, z / 2], [.6, .06, z], 'r', {tip: 'Câu đã kết thúc, token này không cần đi qua mô hình'}); w.text([X(p), IN + .3, z], 'dừng', {c: 'r', w: 700, dy: -12, dx: 4}); }
      const chosen = p + (s(2) === 1 ? 1 : 0) + (y1 === 1 ? 1 : 0), done = (s(1) === 1 ? p : 0) + (feed === 1 ? 1 : 0); w.hud(122, 291, `câu có ${chosen} token`, {c: 'o', w: 700, z: 14}); w.hud(284, 291, `cache dài ${done}`, {c: 'b', w: 700, z: 14});
      if (!k) w.grip('p', [X(p) - D / 2, IN, .1], {r: .12, c: 'r', move: 'x', label: 'Độ dài prompt', val: p + ' token'});
    }};
  },
  say({k, v}) { const p = +v.p, eos = v.y === 'eos'; return !k ? 'Kéo núm đỏ để đổi độ dài prompt. Càng vào sâu là càng qua nhiều lớp.' : k === 1 ? 'Mỗi token đi qua lớp nào thì để lại ở đó một viên key và một viên value.' : k === 2 ? `Nhìn cột ở vị trí ${p}: token mới đã có mặt ở cửa, nhưng sau lưng nó chưa lớp nào có gì.` : eos ? 'EOS đứng lại ở cửa. Không có viên key hay value nào mang tên nó.' : k === 3 ? 'Các tia đỏ là query của token mới đang đọc key cũ. Đọc xong thì query không được giữ.' : 'Cứ thế lặp lại: chọn thì câu dài thêm, đi qua mô hình thì cache mới dài thêm.'; },
  grab: {p(p, {set}) { set('p', clamp(Math.round(2 * p[0] / .64 + 2), 2, 5)); }}
};

/* Hàng là nhánh, chiều sâu là lớp. Câu chữ ở mặt trước, ký ức nằm phía sau nó ở từng lớp. */
SPACE.kv2beam = {
  view: {at: [.12, .75, .5], span: 5.2, yaw: -27, pitch: 27, floor: -.25},
  own: () => ({par: [2, 0, 2]}),
  make(v, u) {
    const S = FILM.kv2beam, f = S.calc(v.m, u.par), col = ['b', 'o', 'p'], ZZ = i => (2 - i) * .56, Y = l => .15 + l * .72, F = -.85, xo = -1.72, xn = 1.12, c = .32;
    return {
      f, caps: S.caps(f, v.m),
      draw(w, s, {k}) {
        const row = (x, y, z, cc, o, tip, n = 3) => seq(n, j => w.box([x + (j - 1) * c, y, z], [c * .88, .26, .36], cc, {o, tip}));
        const e1 = ease(s(1)), e2 = s(2);
        seq(4, l => { w.box([xo, Y(l), -.22], [1.15, .4, .03], 's3'); w.box([xn + .16, Y(l), -.22], [1.5, .4, .03], 's3'); }); if (k !== 0) { const x = xn + (s(3) ? .86 : .52); w.text([x, Y(0), ZZ(0)], 'lớp 1', {c: 'd', a: 'start', dx: 5, dy: -4, o: k === 1 ? 0 : 1}); w.text([x, Y(3), ZZ(0)], 'lớp 4', {c: 'd', a: 'start', dx: 5, dy: -4, o: k === 1 ? 0 : 1}); }
        seq(3, i => { row(xo, F, ZZ(i), col[i], 1, `Câu chữ của nhánh cũ ${i}`); w.text([xo - .5, F, ZZ(i)], `cũ ${i}`, {c: col[i], w: 700, a: 'end', dx: -6, dy: 4}); });
        seq(4, l => seq(3, i => { row(xo, Y(l), ZZ(i), col[i], k > 2 ? .16 : e2 ? mix(.9, .16, e2) : .9, `Lớp ${l + 1}: key và value của nhánh cũ ${i}`); const p = f.src(l, i), t = ease(part(e2, l * .12, l * .12 + .6)); if (t) { const q = w.lerp([xo, Y(l), ZZ(p)], [xn, Y(l), ZZ(i)], t); row(q[0], q[1], q[2] + .5 * Math.sin(Math.PI * t), col[p], 1, `Lớp ${l + 1}: nhánh mới ${i} đang đọc ký ức của nhánh cũ ${p}${p === f.par[i] ? '' : `, đáng lẽ phải là nhánh ${f.par[i]}`}`); } }));
        f.par.forEach((p, i) => {
          if (e1) { const gx = xo + .62 + i * .24, a = [gx, F, ZZ(p)], b = [xn - .58, F, ZZ(i)], q = w.lerp([xo, F, ZZ(p)], [xn, F, ZZ(i)], e1); w.arrow(a, w.lerp(a, b, Math.max(.02, e1)), col[p], {r: .024, head: .14, tip: `Nhánh mới ${i} có cha là nhánh cũ ${p}`}); row(q[0], q[1], q[2], col[p], 1, `Câu chữ của nhánh mới ${i}, chép từ nhánh cũ ${p}`); if (e1 === 1) { w.text([xn + (s(3) ? .84 : .5), F, ZZ(i)], `mới ${i}`, {c: col[p], w: 700, a: 'start', dx: 8, dy: 4}); if (k < 3) w.grip('p' + i, a, {r: .095, c: col[p], move: 'z', label: `Cha của nhánh mới ${i}`, val: `nhánh cũ ${p}`}); } }
          if (s(3)) { const t = ease(s(3)), up = (1 - t) * .8; [F, ...seq(4, Y)].forEach((y, l) => w.box([xn + 2 * c, y, ZZ(i) + up], [c * .88, .26, .36], 'g', {o: t, tip: l ? `Lớp ${l}: key và value của token mới, chỉ nhánh ${i} dùng` : `Token vừa viết thêm của nhánh ${i}`})); }
          if (s(4)) seq(4, l => f.bad[l][i] && w.line([[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [xn + a * .53, Y(l) - .17, ZZ(i) + b * .23]), 'r', {r: .026, o: s(4), tip: `Lớp ${l + 1}: ký ức của nhánh cũ ${f.src(l, i)}, còn câu là của nhánh cũ ${p}`}));
        });
        if (!k) w.text([xo, F, ZZ(0)], 'câu chữ', {c: 'd', dy: -22}); if (!k) w.text([xo, Y(3), ZZ(0)], 'cache của 4 lớp', {c: 'd', dy: -22, dx: 26});
        if (k === 4) w.hud(236, 293, f.n ? `${f.n} trên 12 hàng cache đọc nhầm` : 'cả 12 hàng cache đều khớp', {c: f.n ? 'r' : 'g', w: 700, z: 14, o: s(4)});
      }};
  },
  say({k, u, v}) { const f = FILM.kv2beam.calc(v.m, u.par); return !k ? 'Hàng phía trước là câu chữ. Bốn lớp phía sau là ký ức của đúng câu ấy.' : k < 3 ? 'Kéo gốc mũi tên lên xuống để đổi cha của từng nhánh. Cùng màu là cùng một lịch sử.' : k === 3 ? 'Viên xanh lá là token mới. Hai nhánh cùng cha vẫn ghi vào hai chỗ riêng.' : f.n ? 'Nhìn từ trước ra sau: câu chữ một màu, ký ức một màu khác. Đó là chỗ đọc nhầm.' : 'Từ trước ra sau, mỗi hàng chỉ còn một màu lịch sử.'; },
  grab: Object.fromEntries([0, 1, 2].map(i => ['p' + i, (p, {u}) => { u.par[i] = clamp(Math.round(2 - p[2] / .56), 0, 2); }]))
};

/* Câu là đường xoắn đi lên mãi, bộ nhớ là vòng ô dưới sàn. Mỗi ô chỉ giữ dây tới một token. */
SPACE.kv3ring = {
  view: {at: [0, 0, 1.08], span: 4.5, yaw: -24, pitch: 24, floor: -.16},
  make(v) {
    const f = FILM.kv3ring.calc(v), {d, r} = f, R = 1.28, Hh = .27, A = p => -Math.PI / 2 - .35 + p / r * 2 * Math.PI, at = (p, z = .35 + p * Hh, q = R) => [q * Math.cos(A(p)), q * Math.sin(A(p)), z];
    return {
      draw(w, s, {k}) {
        const t = s(1) * d, inn = i => ease(clamp(t - i, 0, 1)), gone = ease(s(2)), look = ease(s(3)), hold = seq(r, () => -1); for (let p = 0; p < 6 + d; p++) if (p < 6 || inn(p - 6) > .75) hold[p % r] = p;
        w.ring([0, 0, -.13], R, [0, 0, 1], 'l', {r: .03});
        hold.forEach((p, i) => { const nap = p > 5, q = at(i, 0), c = p < 0 ? 's3' : nap ? 'r' : 'b'; w.box([q[0], q[1], -.02], [.44, .44, .22], c, {spin: A(i), tip: p < 0 ? `Ô ${i} còn trống` : `Ô ${i} đang giữ key của vị trí ${p}${nap && gone ? ', một token nháp đã bị từ chối' : ''}`}); if (p >= 0) w.rod([q[0], q[1], .08], at(p), .022, c, {o: nap ? 1 - .5 * gone : 1}); });
        const end = 5 + (gone === 1 ? 0 : t); w.line(seq(Math.round((5 + t) * 8) + 1, i => at(i / 8)), 'd', {r: .012, o: .7});
        for (let p = 0; p < 6 + d; p++) {
          const nap = p > 5, e = nap ? inn(p - 6) : 1; if (!e || nap && p === 6 && look > .5) continue; const alive = hold[p % r] === p, lost = !nap && !alive && f.lost.includes(p), q = at(p); if (nap) q[2] += (1 - e) * .9;
          if (alive || nap) w.ball(q, .14, nap ? 'r' : 'b', {o: nap ? 1 - .7 * gone : 1, tip: nap ? `Token nháp ở vị trí ${p}${gone ? ', đã bị từ chối' : ''}, ghi vào ô ${p % r}` : `Vị trí ${p}, key còn nằm ở ô ${p % r}`}); else w.ball(q, .09, 'd', {o: .45, tip: `Vị trí ${p}: ô ${p % r} của nó đã bị ghi đè`});
          if (lost && look) w.ring(q, .19, [0, 0, 1], 'r', {r: .025, o: look});
          if (alive || nap || lost) w.text(q, p, {c: nap ? 'r' : alive ? 'b' : 'r', w: 700, z: 15, dx: Math.cos(A(p) + .42) >= 0 ? 17 : -17, dy: 0, o: nap ? 1 - .75 * gone : 1});
        }
        if (look) { const q = at(6); w.ball(q, .16, 'o', {tip: 'Token đúng ở vị trí 6, vừa thay cho token nháp'}); w.text(q, '6', {c: 'o', w: 700, z: 16, dx: Math.cos(A(6) + .42) >= 0 ? 18 : -18}); [3, 4, 5].forEach(p => { const no = f.lost.includes(p), b = w.lerp(q, at(p), look); no ? w.dash(q, b, 'r', {r: .02, tip: `Cần key ${p} nhưng nó đã mất`}) : w.rod(q, b, .026, 'g', {tip: `Đọc được key ${p}`}); }); }
        w.hud(116, 291, `độ dài: ${gone > .5 ? 6 : 6 + Math.floor(t + 1e-6)}`, {w: 700, z: 14}); w.hud(284, 291, k < 3 ? `vòng ${r} ô` : f.lost.length ? `mất key ${f.lost.join(', ')}` : 'không mất key nào', {w: 700, z: 14, c: k < 3 ? 'd' : f.lost.length ? 'r' : 'g'});
        if (k === 1 && s(1) === 1) w.grip('d', at(5 + d), {r: .15, c: 'r', move: 'z', label: 'Số token nháp', val: d + ' token'});
        if (!k || k === 4) { const q = at(1, -.02, R + .42); w.rod(at(1, -.02, R + .2), q, .02, 'o'); w.grip('r', q, {r: .1, c: 'o', label: 'Số ô của vòng', val: r + ' ô'}); }
      }};
  },
  say({k, v}) { const f = FILM.kv3ring.calc(v), {r} = f; return !k ? 'Câu xoắn lên mãi, còn bộ nhớ chỉ là vòng ô dưới sàn. Kéo núm cam lại gần ô bên cạnh để vòng có nhiều ô hơn.' : k === 1 ? 'Token nháp thả dây xuống ô nào thì token cũ của ô ấy đứt dây. Kéo token nháp trên cùng để đổi số token.' : k === 2 ? 'Token nháp mờ đi, nhưng các ô dưới sàn vẫn giữ key của chúng.' : f.lost.length ? `Key ${f.lost.join(' và ')} đã đứt dây, nên token ở vị trí 6 không đọc được.` : 'Các key bị đè đều đã ra khỏi cửa sổ, nên không ai cần tới nữa.'; },
  grab: {
    d(p, {set}) { set('d', clamp(Math.round((p[2] - .35) / .27 - 5), 1, 4)); },
    r(p, {set}) { let a = Math.atan2(p[1], p[0]) + Math.PI / 2 + .35; while (a <= 0) a += 2 * Math.PI; while (a > 2 * Math.PI) a -= 2 * Math.PI; set('r', clamp(Math.round(2 * Math.PI / a), 4, 8)); }
  }
};

}

{ const K = ANIM_V5.kit;
/* Token, câu, dữ liệu: xác suất thành khối đếm được, câu thành gạch xếp, câu hỏi thành cực của một quả cầu. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* 100 khối nhỏ là 100% xác suất. Mỗi token cắt khối theo một chiều, nên phần còn lại đúng bằng tích. */
SPACE.tokentree = {
  view: {at: [0, 0, 1.48], span: 5.35, yaw: -10, pitch: 23, floor: -.14},
  own: () => ({p: 6, q: 9}),
  make(v, u) {
    const p = u.p / 10, q = u.q / 10, P = [p / 2, p / 2, (1 - p) * q, (1 - p) * (1 - q)], top = Math.max(...P), win = P.map(x => Math.abs(x - top) < 1e-9), first = p > .5 ? 0 : p < .5 ? 1 : -1, same = first < 0 || win[first * 2] || win[first * 2 + 1];
    const c = .24, X = [0, 0, 0], Z = [3.3, 1.7, 0], g1 = .7, g2 = .9, gy = .4, nm = ['cái nhà', 'cái xe', 'một ngày', 'một giờ'], last = ['nhà', 'xe', 'ngày', 'giờ'], pr = [.5, .5, q, 1 - q];
    const leaf = (i, j) => i < u.p ? (j < 5 ? 0 : 1) : (j < u.q ? 2 : 3);
    const at = (st, i, j) => { const a = (i - 4.5) * c, b = (j - 4.5) * c, l = leaf(i, j); return st === 0 ? [X[0] + a, b, Z[0]] : st === 1 ? [X[1] + a + (l < 2 ? -g1 : g1) / 2, b, Z[1]] : [X[2] + a + (l < 2 ? -g2 : g2) / 2, b + (l % 2 ? gy : -gy) / 2, Z[2]]; };
    const mid = (st, ok) => { const l = []; seq(10, i => seq(10, j => { if (ok(i, j)) l.push(at(st, i, j)); })); const lo = [0, 1].map(k => Math.min(...l.map(z => z[k]))), hi = [0, 1].map(k => Math.max(...l.map(z => z[k]))); return {p: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, Z[st] - .12], size: [hi[0] - lo[0] + c, hi[1] - lo[1] + c, .05], lo, hi}; };
    return {
      caps: ['Ta bắt đầu từ prompt.', `Bước một: “cái” có xác suất $${NM(p)}$, “một” có $${NM(1 - p)}$.`, 'Bước hai: sau “cái”, hai nhánh chia đều, mỗi nhánh $0{,}5$.', u.q === 9 ? 'Sau “một” thì gần như chắc chắn là “ngày”, với xác suất $0{,}9$.' : `Sau “một”, “ngày” có xác suất $${NM(q)}$.`,
        `Nhân dọc đường: ${P.map(x => `$${NM(x)}$`).join('; ')}. ${same ? 'Lần này câu mạnh nhất có mở đầu mạnh nhất.' : 'Câu mạnh nhất lại không bắt đầu bằng token mạnh nhất.'}`],
      draw(w, s) {
        const e = s(4), pad = (m, col, o) => w.box(m.p, m.size, col, {o}), low = (m, st) => [m.p[0], m.p[1], Z[st] - .16];
        pad(mid(0, () => true), 's3', 1); if (s(1)) { pad(mid(1, i => i < u.p), 's3', s(1) * (1 - .4 * s(2))); pad(mid(1, i => i >= u.p), 's3', s(1) * (1 - .4 * s(3))); }
        [0, 1, 2, 3].forEach(l => { const t = s(l < 2 ? 2 : 3); if (t) pad(mid(2, (i, j) => leaf(i, j) === l), 's3', t); });
        seq(10, i => seq(10, j => {
          const l = leaf(i, j), late = (i * 3 + j) / 36, a = ease(part(s(1), late * .5, .5 + late * .5)), b = ease(part(s(l < 2 ? 2 : 3), late * .5, .5 + late * .5)), k = b ? 1 : 0, t = b || a;
          const z = w.lerp(at(k, i, j), at(k + 1, i, j), t); z[2] += Math.sin(Math.PI * t) * .55 + (win[l] ? .1 * Math.sin(Math.PI * e) : 0);
          w.box(z, [c * .84, c * .84, c * .84], !s(1) ? 'b' : e > .5 && win[l] ? 'g' : l < 2 ? 'b' : 'o', {o: e && !win[l] ? 1 - .55 * e : 1, tip: s(l < 2 ? 2 : 3) === 1 ? `Một trong $${NM(100 * P[l], 0)}$ khối của câu “${nm[l]}”` : 'Một khối nhỏ là $1\\%$ xác suất'});
        }));
        w.text([-1.3, 0, Z[0]], 'prompt', {a: 'end', dx: -8, w: 700});
        [0, 1].forEach(l => { const m = mid(1, i => l ? i >= u.p : i < u.p); const o = part(s(1), .7, 1); w.text([l ? m.hi[0] + .12 : m.lo[0] - .12, 0, Z[1]], `${l ? 'một' : 'cái'} ${N(l ? 1 - p : p)}`, {a: l ? 'start' : 'end', dx: l ? 8 : -8, c: l ? 'o' : 'b', w: 700, o}); if (o) w.rod([m.p[0], 0, Z[0] - .16], [m.p[0], 0, Z[1] + .3], .012, 'd', {o: .5 * o}); });
        [0, 1, 2, 3].forEach(l => { const t = s(l < 2 ? 2 : 3); if (t < .7) return; const m = mid(2, (i, j) => leaf(i, j) === l), up = low(m, 1); w.rod(up, [m.p[0], m.p[1], .3], .012, 'd', {o: .5 * part(t, .7, 1)}); w.text([l < 2 ? m.lo[0] - .12 : m.hi[0] + .12, m.p[1], Z[2]], e > .5 ? `${last[l]} = ${N(P[l])}` : `${last[l]} ${N(pr[l])}`, {a: l < 2 ? 'end' : 'start', dx: l < 2 ? -8 : 8, w: e > .5 && win[l] ? 700 : 500, c: e > .5 ? (win[l] ? 'g' : 'd') : l < 2 ? 'b' : 'o', o: part(t, .7, 1)}); });
        if (s(1) === 1) w.grip('p', [(u.p - 5) * c, -1.2, Z[1]], {r: .11, c: 'r', move: 'x', label: 'Chỗ cắt giữa cái và một', val: N(p)});
        if (s(3) === 1) w.grip('q', [(u.p - 5) * c, (u.q - 5) * c, Z[2]], {r: .11, c: 'r', move: 'y', label: 'Chỗ cắt giữa ngày và giờ', val: N(q)});
        w.hud(14, 290, 'mỗi khối nhỏ là 1% xác suất', {a: 'start', c: 'd', z: 12});
      }};
  },
  say({k, u}) {
    const cai = u.p * 5, mot = (10 - u.p) * Math.max(u.q, 10 - u.q);
    return k < 1 ? 'Cả khối là $100\\%$ xác suất, sẽ được cắt dần theo từng token.' : k < 4 ? 'Nắm chốt đỏ để dời chỗ cắt. Cắt lần một theo chiều ngang, lần hai theo chiều sâu.' : mot > cai ? (u.p > 5 ? '“một” yếu hơn ở bước đầu mà vẫn thắng, vì khối của nó gần như không bị cắt nữa.' : 'Ở đây một câu bắt đầu bằng “một” có khối to nhất.') : 'Khối của “cái” bị cắt đôi mà vẫn to nhất. Thử dời chốt để đổi người thắng.';
  },
  grab: {p(p, {u}) { u.p = clamp(Math.round(p[0] / .24 + 5), 1, 9); }, q(p, {u}) { u.q = clamp(Math.round(p[1] / .24 + 5), 1, 9); }}
};

/* Cùng một quy tắc cắt, áp lên nhiều phân phối: từ phân vân (gần) tới chắc chắn (xa). */
SPACE.truncate = {
  view: {at: [.02, .08, .72], span: 4.95, yaw: 22, pitch: 30, floor: -.02},
  own: () => ({row: 3, k: 3, p: .8, m: .2}),
  make(v, u) {
    const base = [.42, .24, .16, .09, .06, .03], G = [.25, .5, .75, 1, 1.5, 2.2, 3.2], H = 2.1, S = .52, X = i => -2.05 + i * S, Y = r => (r - 3) * .52, nm = 'ABCDEF';
    const rows = G.map(g => { const a = base.map(x => x ** g), z = sum(a), p = a.map(x => x / z); let c = 0; const keep = p.map((x, i) => { if (v.m === 'k') return i < u.k; if (v.m === 'm') return x >= u.m * p[0] - 1e-12; const ok = c < u.p - 1e-12; c += x; return ok; }), t = sum(p.filter((_, i) => keep[i])); return {p, keep, t, e: p.map((x, i) => keep[i] ? x / t : 0), n: keep.filter(Boolean).length}; }), R = rows[u.row];
    return {
      rows,
      caps: ['Sáu token được xếp từ mạnh tới yếu.', `Quy tắc này giữ lại ${R.n} token, có tổng xác suất $${NM(R.t)}$.`, `Chia mỗi xác suất cho $${NM(R.t)}$ để tổng trở lại bằng 1.`],
      draw(w, s) {
        const f = ease(s(1)), g = ease(s(2)), cx = 2.2, cy = Y(u.row);
        rows.forEach((q, r) => q.p.forEach((x, i) => { const me = r === u.row, h = q.keep[i] ? mix(x, q.e[i], g) : x * (1 - f), cut = !q.keep[i] && f > .02;
          w.box([X(i), Y(r), Math.max(.03, h * H) / 2], [S * .74, .36, Math.max(.03, h * H)], cut ? 'r' : me ? 'b' : 'l', {o: cut && !me ? .5 : 1, tip: f > .5 && !q.keep[i] ? `${nm[i]} bị cắt, trước đó có $${NM(x, 3)}$` : `${nm[i]}: $${NM(q.keep[i] ? mix(x, q.e[i], g) : x, 3)}$`}); }));
        seq(6, i => w.text([X(i), Y(0) - .3, 0], nm[i], {dy: 8, c: 'd'}));
        // Cột tổng của hàng đang chọn.
        const top = z => [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [cx + a * .23, cy + b * .23, z]); w.line(top(H), 'd', {r: .012}); top(0).slice(0, 4).forEach((q, i) => w.rod(q, top(H)[i], .008, 'd', {o: .7}));
        let z = 0; R.p.forEach((x, i) => { const h = (R.keep[i] ? mix(x, R.e[i], g) : x) * H, out = R.keep[i] ? 0 : f; if (out < 1) w.box([cx + out * .9, cy, z + h / 2 - out * out * z * .6], [.38, .38, Math.max(.01, h - .015)], R.keep[i] ? 'b' : out > .02 ? 'r' : 'b', {o: 1 - out, tip: `Phần của ${nm[i]} trong tổng`}); z += h; });
        const now = f ? mix(1, R.t, f) : 1, sh = mix(now, 1, g); w.text([cx, cy, H], `tổng ${N(sh)}`, {dy: -16, w: 700, c: sh > .999 ? 'g' : 'r'});
        // Tay nắm nằm đúng chỗ của ngưỡng.
        if (v.m === 'k') { const x = X(u.k - .5); w.sheet([x, Y(0) - .25, 0], [0, Y(6) - Y(0) + .5, 0], [0, 0, .5], 'o', {o: .28}); w.grip('cut', [x, Y(0) - .3, .3], {r: .1, c: 'o', move: 'x', label: 'Số token giữ lại', val: 'k = ' + u.k}); }
        else if (v.m === 'p') { const y = u.p * H; w.sheet([cx - .36, cy - .36, y], [.72, 0, 0], [0, .72, 0], 'o', {o: .5}); w.grip('cut', [cx + .42, cy - .3, y], {r: .1, c: 'o', move: 'z', label: 'Ngưỡng tổng p', val: 'p = ' + N(u.p)}); }
        else { const y = u.m * R.p[0] * H; w.sheet([X(0) - .3, cy - .24, y], [S * 5 + .6, 0, 0], [0, .48, 0], 'o', {o: .4}); w.grip('cut', [X(5) + .4, cy - .2, y], {r: .1, c: 'o', move: 'z', label: 'Ngưỡng so với token mạnh nhất', val: 'min-p = ' + N(u.m)}); }
        w.grip('row', [X(5) + .84, cy, .1], {r: .1, c: 'b', move: 'y', label: 'Mô hình phân vân hay chắc chắn', val: `hàng ${u.row + 1} trên 7`});
        w.rod([X(5) + .84, Y(0), .02], [X(5) + .84, Y(6), .02], .014, 'd'); w.text([X(5) + .84, Y(0), 0], 'phân vân', {c: 'd', z: 12, dy: 16, dx: 6}); w.text([X(5) + .84, Y(6), 0], 'chắc chắn', {c: 'd', z: 12, a: 'end', dy: -8, dx: 2, o: u.row > 4 ? 0 : 1});
      }};
  },
  say({k, u, v}) { const r = SPACE.truncate.make(v, u).rows, what = {k: `top-k với $k=${u.k}$`, p: `top-p với $p=${NM(u.p)}$`, m: `min-p bằng $${NM(u.m)}$`}[v.m]; return k < 1 ? 'Mỗi hàng là một lúc khác nhau của mô hình. Hàng gần thì phân vân, hàng xa thì gần như đã chắc.' : `Cùng ${what}: hàng phân vân nhất giữ ${r[0].n} token, hàng chắc chắn nhất giữ ${r[6].n}.`; },
  grab: {
    row(p, {u}) { u.row = clamp(Math.round(p[1] / .52 + 3), 0, 6); },
    cut(p, {u, v}) { if (v.m === 'k') u.k = clamp(Math.round((p[0] + 2.05) / .52 + .5), 1, 6); else if (v.m === 'p') u.p = clamp(Math.round(p[2] / 2.1 * 20) / 20, .1, 1); else { const top = SPACE.truncate.make(v, u).rows[u.row].p[0]; u.m = clamp(Math.round(p[2] / 2.1 / top * 20) / 20, .05, .95); } }
  }
};

/* Cao là xác suất của cả đường đã đi. Vạch cắt quyết định ai được đi tiếp. */
SPACE.beam = {
  view: {at: [.08, 0, .76], span: 4.7, yaw: -33, pitch: 30, floor: 0},
  make(v) {
    const B = +v.b, pr = [1, .6, .4, .3, .3, .36, .04], par = [0, 0, 0, 1, 1, 2, 2], H = 2.3, X = [-2.1, 0, 0, 2.25, 2.25, 2.25, 2.25], Y = [0, .85, -.85, 1.35, .45, -.45, -1.35], top = (i, z = pr[i]) => [X[i], Y[i], z * H];
    return {draw(w, s, {x: t}) {
      const seen = i => i < 3 || B === 2 || par[i] === 1, up = i => i === 0 ? 1 : ease(s(i < 3 ? 1 : 3)), wins = B === 1 ? [0, 1, 3] : [0, 2, 5], e = s(4), wide = [.52, .52];
      seq(7, i => {
        const win = e && wins.includes(i), dead = B === 1 && i === 2 ? s(2) : 0;
        if (!seen(i) && s(2)) { const h = Math.max(.06, pr[i] * H * ease(e)); w.box([X[i], Y[i], h / 2], [...wide, h], 'd', {o: e ? .28 : .16, tip: e === 1 ? `Chưa từng được mở, vốn có xác suất $${NM(pr[i])}$` : 'Greedy không mở nhánh này'}); w.dash(top(2), [X[i], Y[i], h], 'd', {r: .012, o: .55 * s(2)}); if (e) w.text([X[i], Y[i], h], '? ' + N(pr[i]), {c: 'd', dy: -12, o: e}); return; }
        const u = up(i); if (!u) { w.box([X[i], Y[i], .02], [...wide, .04], 's3'); return; } const h = pr[i] * H * u;
        w.box([X[i], Y[i], h / 2], [...wide, h], win ? 'g' : dead > .5 ? 'd' : 'b', {o: 1 - .62 * dead, tip: i ? `Xác suất cả đường tới đây: $${NM(pr[i])}$` : 'Prompt, xác suất $1$'});
        if (i) { const a = top(par[i]), b = [X[i], Y[i], h]; w.rod(a, w.lerp(a, b, u), win ? .045 : .026, win ? 'g' : dead > .5 ? 'd' : 'b', {o: 1 - .6 * dead}); if (u > .8) w.text(b, N(pr[i]), {w: 700, dy: win ? -12 - 12 * e : -12, dx: 4, c: win ? 'g' : dead > .5 ? 'd' : 't', o: part(u, .8, 1)}); }
        else w.text(top(0), 'prompt', {dy: -12, w: 700});
      });
      if (s(2)) { const z = mix(1, B === 1 ? .5 : .2, ease(s(2))) * H; w.sheet([-.55, -1.45, z], [1.1, 0, 0], [0, 2.9, 0], 'o', {o: .34 * s(2)}); w.line([[-.55, -1.45, z], [.55, -1.45, z], [.55, 1.45, z], [-.55, 1.45, z], [-.55, -1.45, z]], 'o', {r: .012, o: s(2)}); if (s(2) === 1) w.grip('cut', [.15, -1.45, z], {r: .11, c: 'o', move: 'z', label: 'Vạch cắt', val: B === 1 ? 'giữ một đường' : 'giữ hai đường'}); }
      if (e) { const P = wins.map(i => w.add(top(i), [0, 0, .13])), m = ease(e) * 1.999; w.ball(w.add(w.lerp(P[Math.floor(m)], P[Math.floor(m) + 1], m % 1), [0, 0, .25 * Math.sin(Math.PI * (m % 1))]), .12, 'r', {tip: `Câu được chọn, xác suất $${NM(pr[wins[2]])}$`}); }
      if (t > 1.2) w.hud(14, 290, t < 3 ? 'vạch cam: thấp hơn vạch thì bị bỏ' : `đã chấm ${B === 1 ? 4 : 6} nhánh`, {a: 'start', c: 'd', z: 12});
    }};
  },
  say({k, v}) { return k < 2 ? 'Cột càng cao thì đường đi tới đó càng có xác suất lớn.' : k < 4 ? 'Nắm vạch cam kéo lên xuống để đổi số đường được giữ.' : v.b === '1' ? 'Các cột mờ là phần greedy không hề mở ra. Kéo vạch cam xuống thấp để giữ cả hai đường.' : 'Cột $0{,}36$ mọc lên từ cột thấp hơn. Nó chỉ xuất hiện vì cột ấy chưa bị cắt.'; },
  grab: {cut(p, {set}) { set('b', p[2] > .4 * 2.3 ? 1 : 2); }}
};

/* Mô hình lớn là khối nhiều tầng phía sau: một lượt sáng lên là đọc xong mọi vị trí. */
SPACE.spec = {
  view: {at: [.02, .05, .5], span: 4.6, yaw: -13, pitch: 27, floor: -.85},
  make(v) {
    const m = +v.m, d = ['trời', 'hôm', 'nay', 'rất'], fix = m === 4 ? 'đẹp' : ['Trời', '', 'qua'][m] || 'qua', X = i => (i - 2) * 1.02, L = 6, zz = l => .3 + l * .28, yb = 1.3, yr = -1.35;
    return {draw(w, s, {k}) {
      const a = s(1), b = s(2), e = s(3), front = a < 1 ? a * (L + .6) : 0;
      seq(L, l => w.box([0, yb, zz(l)], [5.1, .8, .19], a && a < 1 && Math.abs(front - l) < .8 ? 'g' : 'b', {o: k === 0 ? .35 : 1, tip: 'Một tầng của mô hình lớn, chạy cho mọi vị trí cùng lúc'}));
      w.text([0, yb, zz(L - 1) + .12], a ? 'mô hình lớn: một lượt' : 'mô hình lớn', {c: 'b', dy: -12, w: 700});
      d.forEach((word, i) => {
        const ok = i < m, f = ok ? 0 : ease(part(b, clamp((i - m) * .16, 0, .5), clamp((i - m) * .16, 0, .5) + .5)), z = .16 - f * .75;
        w.box([X(i), .52, .1], [.5, .16, .12], 'o', {tip: 'Mô hình nhỏ, chạy riêng một lượt cho token này'}); w.box([X(i), .52, .26], [.5, .16, .12], 'o', {tip: 'Mô hình nhỏ chỉ có ít tầng'}); w.rod([X(i), .44, .16], [X(i), .2, .16], .02, 'o');
        w.box([X(i), 0, z], [.84, .3, .4], b < .3 ? 'o' : ok ? 'g' : 'r', {o: (1 - .6 * f) * (ok ? 1 : 1 - e), tip: b < 1 ? 'Token nháp' : ok ? 'Được nhận' : i === m ? 'Bị từ chối' : 'Bị bỏ theo, vì viết tiếp một token đã hỏng'});
        w.text([X(i), -.16, z], word, {w: 700, o: (1 - .5 * f) * (ok ? 1 : 1 - e), dy: 1});
        if (a) w.line(trail([[X(i), .15, .36], [X(i), yb - .46, .3], [X(i), yb - .46, zz(L - 1) + .1]], j => part(a, j ? (j - 1) * .3 : 0, j ? .3 + (j - 1) * .7 : 1)), 's3', {r: .03, o: 1 - e});
      });
      if (e) [...d.slice(0, m), fix].forEach((word, i) => { const mine = i === m, u = ease(part(e, mine ? .35 : 0, mine ? 1 : .6)); if (!u && mine) return; const p = mine ? w.add(w.lerp([X(i), yb - .1, zz(L - 1) + .3], [X(i), yr, .05], u), [0, 0, .35 * Math.sin(Math.PI * u)]) : w.lerp([X(i), 0, .16], [X(i), yr, .05], u);
        w.box(p, [.88, .32, .42], mine ? 'b' : 'g', {tip: mine ? 'Token do chính mô hình lớn viết' : 'Token nháp đã được nhận'}); w.text(w.add(p, [0, -.18, 0]), word, {w: 700, dy: 1}); });
      if (e === 1) w.text([X(m) + .48, yr, .05], `${m + 1} token`, {a: 'start', dx: 8, c: 'g', w: 700, o: m === 4 ? 0 : 1});
      if (!a) w.text([X(0) - .4, 0, 0], 'nháp', {c: 'o', dy: 24, dx: 14});
      if (b === 1) w.grip('cut', [X(m) - .51, -.32, .5], {r: .1, c: 'r', move: 'x', label: 'Chỗ bắt đầu bị từ chối', val: `nhận ${m} token`});
    }};
  },
  say({k, v}) { const m = +v.m; return k < 1 ? 'Khối cam là mô hình nhỏ, chạy bốn lượt rất nhẹ. Khối xanh phía sau là mô hình lớn, chạy một lượt là nặng.' : k < 2 ? 'Cả bốn token đi qua các tầng cùng lúc, nên chỉ tốn một lượt.' : k < 3 ? 'Kéo chốt đỏ để đổi chỗ bắt đầu bị từ chối.' : m ? `Nếu tự viết, mô hình lớn cần ${m + 1} lượt cho ${m + 1} token này. Ở đây nó chỉ chạy một.` : 'Một lượt được một token, ngang với tự viết. Công viết nháp thì mất.'; },
  grab: {cut(p, {set}) { set('m', p[0] / 1.02 + 2.5); }}
};

/* Batch là khay, câu là thanh gạch. Tự xếp lấy. */
const LEN = [7, 5, 9, 3, 8], rowsOf = (u, v) => u.at[v.m] || (v.m === 'pack' ? [0, 0, 1, 1, 2] : [0, 1, 2, 3, 4]);
SPACE.packing = {
  view: {at: [.28, .42, .6], span: 5.45, yaw: -15, pitch: 41, floor: -.05},
  own: () => ({at: {}}),
  make(v, u) {
    const row = rowsOf(u, v), off = row.map((r, i) => sum(LEN.filter((_, j) => j < i && row[j] === r))), nr = new Set(row).size, tot = nr * 12, col = ['b', 'o', 'g', 'p', 'r'];
    const c = .4, X = j => (j - 5.5) * c, Y = r => 1.05 - r * .62, rack = i => [1.95, .22 + (4 - i) * .4], fill = seq(5, r => sum(LEN.filter((_, i) => row[i] === r)));
    return {
      caps: ['Năm câu dài 7, 5, 9, 3 và 8 token. Mỗi hàng có 12 ô.', ...LEN.map((l, i) => `Đặt câu ${i + 1} (${l} token) vào hàng ${row[i] + 1}${off[i] ? ', ngay sau câu trước' : ''}.`), `Đã dùng $32/${tot}$ ô, tức $${NM(3200 / tot, 1)}\\%$. ${nr < 5 ? 'Nhớ chặn attention giữa hai câu trong cùng một hàng.' : 'Các ô trống vẫn tốn bộ nhớ.'}`],
      draw(w, s, {k}) {
        const e = s(6);
        seq(5, r => { const live = fill[r] > 0; seq(12, j => { const idle = live && j >= fill[r] && e > .3; w.box([X(j), Y(r), .02], [c * .9, .46, .04], idle ? 'd' : 's3', {o: idle ? .55 : live ? 1 : .3, tip: live ? (idle ? 'Ô trống, vẫn phải tính' : 'Một ô trong khay') : 'Hàng này không cần tới'}); }); if (e && live) w.text([X(11) + .3, Y(r), 0], `trống ${12 - fill[r]}`, {a: 'start', z: 12, dx: 2, c: fill[r] === 12 ? 'g' : 't', o: e}); });
        LEN.forEach((l, i) => { const u1 = ease(s(i + 1)), [yy, zr] = rack(i), y = mix(yy, Y(row[i]), part(u1, 0, .75)), z = mix(zr, .22, u1 * u1) + Math.sin(Math.PI * u1) * .5, x0 = off[i] * part(u1, 0, .75);
          seq(l, j => w.box([X(x0 + j), y, z], [c * .88, .34, .3], col[i], {tip: `Câu ${i + 1}, token ${j + 1} trên ${l}`}));
          if (u1 < .02) w.text([X(l - 1) + .3, yy, zr], String(l), {a: 'start', w: 700, c: col[i]});
          if (s(i + 1) === 1) w.grip('c' + i, [X(off[i] + (l - 1) / 2), Y(row[i]), .47], {r: .1, c: 't', label: `Câu ${i + 1}`, val: `hàng ${row[i] + 1}`});
          if (e) { const a = X(off[i]), b = X(off[i] + l - 1); w.line(seq(15, q => { const f = q / 14 * e; return [mix(b, a, f), Y(row[i]) - .06, .38 + .34 * Math.sin(Math.PI * f)]; }), col[i], {r: .014}); if (off[i]) w.box([X(off[i] - .5), Y(row[i]), .42 * e], [.035, .5, .84 * e], 't', {o: .75, tip: 'Tường mặt nạ: hai câu không được nhìn sang nhau'}); }
        });
        if (e) w.hud(14, 290, 'cung nối: token cuối chỉ nhìn lại trong câu của nó', {a: 'start', c: 'd', z: 12}); else if (!k) w.hud(14, 290, 'kệ phía sau: năm câu đang chờ', {a: 'start', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const n = new Set(rowsOf(u, v)).size; return k < 1 ? 'Mỗi thanh trên kệ là một câu. Khay phía trước là batch sắp đưa vào mô hình.' : k < 6 ? 'Câu nào đã vào khay thì nắm được. Thử kéo nó sang hàng khác.' : n <= 3 ? '32 token không thể nằm gọn trong 2 hàng, nên 3 hàng là ít nhất rồi.' : `Đang tốn ${n} hàng, trống ${n * 12 - 32} ô. Kéo các câu để bớt hàng.`; },
  grab: Object.fromEntries(LEN.map((l, i) => ['c' + i, (p, {u, v}) => { const row = [...rowsOf(u, v)], r = clamp(Math.round((1.05 - p[1]) / .62), 0, 4); if (r === row[i] || sum(LEN.filter((_, j) => j !== i && row[j] === r)) + l > 12) return; row[i] = r; u.at[v.m] = row; }]))
};

/* Mọi câu nằm trên một quả cầu, query là cực trên. Màu hồng là chỗ lực đẩy mạnh. */
const RAD = Math.PI / 180, on = (a, f, r = 1) => [r * Math.sin(a * RAD) * Math.cos(f * RAD), r * Math.sin(a * RAD) * Math.sin(f * RAD), r * Math.cos(a * RAD)];
const back = p => { const n = Math.hypot(...p) || 1; return [Math.acos(clamp(p[2] / n, -1, 1)) / RAD, Math.atan2(p[1], p[0]) / RAD]; };
SPACE.contrast = {
  view: {at: [0, 0, .22], span: 4.35, yaw: 0, pitch: 20, floor: -1.62},
  own: () => ({a: [75, 30, 110, 170, 110], f: [-38, -128, -148, -80, -62]}),
  make(v, u) {
    const T0 = +v.T, A = [u.a], F = [];
    for (let k = 0; k < 6; k++) { const a = A.at(-1), p = K.soft(a.map(t => Math.cos(t * RAD) / T0)); F.push(p); if (k < 5) A.push(a.map((t, i) => i ? clamp(t + 42 * p[i], 0, 180) : t - 14 * (1 - p[0]) - 2)); }
    const R = 1.5;
    return {A, F, draw(w, s, {k, x: t}) { const q = s(k);
      const a = A[k].map((z, i) => k ? mix(A[k - 1][i], z, q) : z), heat = s(1), ring = Math.acos(clamp(1 + T0 * Math.log(.5), -1, 1)) / RAD;
      w.skin((x, y) => on(y * 180, x * 360, R), {n: [40, 28], c: 's3', c2: 'r', o: .42, wire: 4, shade: (x, y) => heat * Math.exp((Math.cos(y * Math.PI) - 1) / T0)});
      w.arrow([0, 0, 0], [0, 0, R + .42], 'b', {r: .045, tip: 'Query'}); w.text([0, 0, R + .42], 'query', {c: 'b', w: 700, dx: 12, a: 'start'}); w.ball([0, 0, 0], .05, 't');
      a.forEach((z, i) => {
        const c = i ? 'r' : 'g', P = on(z, u.f[i], R), neg = sum(F[k].slice(1)), sh = F[k][i] / neg; w.rod([0, 0, 0], P, .011, c, {o: .6});
        if (k) w.line(seq(13, j => on(mix(A[0][i], z, j / 12), u.f[i], R + .01)), c, {r: .022, o: .75});
        if (t < .02) w.grip(i ? 'n' + i : 'pos', P, {r: .12, c, move: 'wall', label: i ? `Câu sai ${i}` : 'Câu đúng', val: `lệch query ${N(z, 0)} độ`, tip: i ? `Câu sai, lệch query $${NM(z, 0)}$ độ` : `Câu đúng, lệch query $${NM(z, 0)}$ độ`});
        else w.ball(P, .12, c, {tip: i ? `Câu sai, chịu $${NM(100 * sh, 0)}\\%$ lực đẩy` : `Câu đúng, còn lệch query $${NM(Math.abs(z), 0)}$ độ`});
        const l = 42 * F[k][i] * RAD * R; if (i && k && q === 1 && l > .1) { const n = on(z + 90, u.f[i]), st = w.add(P, on(z, u.f[i]), .1); w.arrow(w.add(st, n, .1), w.add(st, n, .3 + l * 1.2), 'r', {r: .03}); }
      });
      w.text(on(a[0], u.f[0], R), 'câu đúng', {c: 'g', w: 700, a: 'start', dx: 12, dy: -2});
      if (heat === 1) { w.line(seq(49, j => on(ring, j * 7.5, R + .01)), 'o', {r: .013}); w.grip('heat', on(ring, -90, R + .02), {r: .09, c: 'o', move: 'z', label: 'Vùng bị đẩy mạnh, tức temperature', val: N(T0)}); }
      w.hud(14, 290, k ? `temperature ${N(T0)}` : 'bốn chấm hồng: câu sai', {a: 'start', c: 'd', z: 12}); if (k) w.hud(386, 290, 'nền hồng: chỗ bị đẩy mạnh', {a: 'end', c: 'r', z: 12});
    }};
  },
  say({k, u, v}) { if (!k) return 'Xoay quả cầu, rồi kéo các câu tới chỗ bạn muốn trước khi bấm bước tiếp.'; const f = SPACE.contrast.make(v, u).F[k - 1].slice(1), m = Math.max(...f) / sum(f); return `Trong bước này, câu sai gần query nhất chịu $${NM(100 * m, 0)}\\%$ lực đẩy. Kéo vòng cam để đổi temperature.`; },
  grab: {
    pos(p, {u}) { const [a, f] = back(p); u.a = u.a.map((x, i) => i ? x : a); u.f = u.f.map((x, i) => i ? x : f); },
    ...Object.fromEntries([1, 2, 3, 4].map(n => ['n' + n, (p, {u}) => { const [a, f] = back(p); u.a = u.a.map((x, i) => i === n ? a : x); u.f = u.f.map((x, i) => i === n ? f : x); }])),
    heat(p, {set}) { set('T', (1 - p[2] / 1.52) / Math.LN2); }
  }
};

/* 100 viên bi rơi qua bốn tấm rây. Viên bị loại dồn sang bên phải thành đống đếm được. */
SPACE.textpipe = {
  view: {at: [-.12, 0, 1.78], span: 5.5, yaw: -12, pitch: 22},
  own: () => ({ord: [0, 1, 2, 3]}),
  make(v, u) {
    const nm = ['đúng ngôn ngữ', 'bỏ trùng', 'lọc chất lượng', 'bỏ câu đề thi'], cut = [15, 40, 15, 2], note = ['Bỏ phần viết bằng ngôn ngữ khác', 'Bỏ phần giống hệt hoặc gần giống phần khác', 'Bỏ phần rác, chữ lặp, văn bản vỡ', 'Bỏ phần chứa câu của đề kiểm tra'], n = [100]; u.ord.forEach(f => n.push(n.at(-1) - cut[f]));
    const r = K.rng(5), mixd = seq(100).map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(z => z[1]), why = Array(100).fill(4); let q = 0; cut.forEach((c, f) => { for (let i = 0; i < c; i++) why[mixd[q++]] = f; }); const nth = why.map((f, i) => why.slice(0, i).filter(g => g === f).length);
    const g = .2, Z = l => (4 - l) * .92, home = (i, l) => [-.75 + (i % 10 - 4.5) * g, (Math.floor(i / 10) - 4.5) * g, Z(l) + .1], heap = (i, l) => [.72 + Math.floor(nth[i] / 5) * .23, (nth[i] % 5 - 2) * .3, Z(l) + .1];
    return {n,
      caps: n.map((a, i) => i ? `Qua tầng “${nm[u.ord[i - 1]]}”: còn ${a} phần, đã bỏ ${n[i - 1] - a} phần.` : 'Bắt đầu với 100 phần dữ liệu thô.'),
      draw(w, s, {k}) {
        const lv = u.ord; w.box([-.75, 0, Z(0) - .02], [2.1, 2.1, .03], 's3', {o: s(1) ? .5 : 1});
        lv.forEach((f, j) => { const z = Z(j + 1) - .02, x0 = -1.8, x1 = .3, y = 1.05; w.box([-.75, 0, z], [2.1, 2.1, .02], 'd', {o: .2, tip: note[f]}); w.line([[x0, -y, z], [x1, -y, z], [x1, y, z], [x0, y, z], [x0, -y, z]], 'd', {r: .018});
          w.text([x0, -y, z], nm[f], {a: 'end', dx: -12, z: 12, c: k > j ? 't' : 'd', w: k === j + 1 ? 700 : 500}); w.grip('f' + f, [x0, -y, z], {r: .085, c: 'o', move: 'z', label: 'Tầng ' + nm[f], val: `thứ ${j + 1}`, tip: note[f]});
          const u1 = s(j + 1); if (u1 > .7) w.text([.72 + Math.ceil(cut[f] / 5) * .23, 0, z + .1], 'bỏ ' + cut[f], {a: 'start', dx: 2, w: 700, c: 'r', o: part(u1, .7, 1)}); });
        seq(100, i => {
          const l = why[i] < 4 ? lv.indexOf(why[i]) + 1 : 5; let p = home(i, 0), c = 'b';
          for (let j = 1; j <= Math.min(4, l); j++) { const u1 = s(j); if (!u1) break; const fall = part(u1, (i % 7) * .025, .45 + (i % 7) * .025); p = w.lerp(home(i, j - 1), home(i, j), fall * fall); if (j === l) { const o = ease(part(u1, .6, 1)); if (o) { p = w.add(w.lerp(home(i, j), heap(i, j), o), [0, 0, .22 * Math.sin(Math.PI * o)]); c = 'r'; } } }
          if (why[i] === 4 && s(4) === 1) c = 'g'; w.ball(p, .082, c, {tip: c === 'r' ? `Bị loại ở tầng “${nm[why[i]]}”` : c === 'g' ? 'Qua được cả bốn tầng' : 'Một phần dữ liệu'});
        });
        w.text([-.75, -1.05, Z(k) - .02], `còn ${N(n[k])}`, {w: 700, dy: 15, c: k === 4 ? 'g' : 'b', o: k && s(k) < .7 ? 0 : 1});
      }};
  },
  say({k, u, v}) { const n = SPACE.textpipe.make(v, u).n, at = u.ord.indexOf(2); return k < 4 ? 'Mỗi viên bi là một phần dữ liệu. Nắm chốt cam để đổi thứ tự các tầng.' : `Đổi thứ tự thì vẫn còn 28 phần. Nhưng tầng lọc chất lượng, thường là tầng đắt nhất, ở đây phải đọc ${n[at]} phần${at > 1 ? '' : ', thử đưa nó xuống thấp hơn'}.`; },
  grab: Object.fromEntries([0, 1, 2, 3].map(f => ['f' + f, (p, {u}) => { const j = clamp(Math.round(3 - p[2] / .92), 0, 3), o = u.ord.filter(x => x !== f); o.splice(j, 0, f); u.ord = o; }]))
};

/* Ngày đi sang phải, hai trạng thái là hai làn, cao là điểm của đường tốt nhất tới đó. */
const seenOn = (u, v) => u.o[v.o] || [...v.o].map(Number);
SPACE.hmm = {
  view: {at: [0, -.1, .4], span: 4.95, yaw: -18, pitch: 40, floor: 0},
  own: () => ({o: {}}),
  make(v, u) {
    const ob = seenOn(u, v), E = [[.8, .2], [.3, .7]], A = [[.7, .3], [.3, .7]], nm = ['mưa', 'nắng'], d = [[.5 * E[0][ob[0]], .5 * E[1][ob[0]]]], C = [null], bk = [null];
    for (let t = 1; t < 3; t++) { const c = [0, 1].map(j => [0, 1].map(i => d[t - 1][i] * A[i][j] * E[j][ob[t]])), b = c.map(z => z[0] >= z[1] ? 0 : 1); C.push(c); bk.push(b); d.push(c.map((z, j) => z[b[j]])); }
    const path = [d[2][0] >= d[2][1] ? 0 : 1]; for (let t = 2; t > 0; t--) path.unshift(bk[t][path[0]]);
    const X = t => (t - 1) * 2.05, Y = j => j ? -.55 : 1.2, H = t => 1.25 / Math.max(...d[t]);
    return {
      caps: ['Ngày đầu: điểm của mỗi trạng thái bằng xác suất ban đầu nhân khả năng thấy đồ vật đó.', 'Ngày hai: mỗi trạng thái chỉ giữ lại đường tới tốt nhất (nét đậm).', 'Ngày ba: ta làm tiếp như vậy.', `Lần ngược từ điểm cao nhất, ta được đường ${path.map(j => nm[j]).join(' → ')}.`],
      draw(w, s) {
        const e = s(3);
        seq(3, t => {
          const o = ob[t], x = X(t), y = -1.75, u1 = t ? s(t) : 1, n = `Ngày ${t + 1}: thấy ${o ? 'kính râm' : 'ô'}`;
          w.box([x, y, .04], [1, .7, .08], 's3', {tap: 'd' + t, label: n + '. Chạm để đổi', tip: n + '. Chạm để đổi'});
          if (o) { [-1, 1].forEach(a => { w.disc([x + a * .19, y, .36], .16, [0, -1, .25], 't'); w.ring([x + a * .19, y - .01, .36], .16, [0, -1, .25], 'o', {r: .018, m: 20}); w.rod([x + a * .35, y, .4], [x + a * .35, y + .3, .4], .016, 'o'); }); w.rod([x - .05, y, .4], [x + .05, y, .4], .018, 'o'); }
          else { w.rod([x, y, .08], [x, y, .62], .02, 't'); w.cone([x, y, .42], [x, y, .72], .33, 'o'); }
          [0, 1].forEach(j => {
            const grow = t ? ease(part(u1, .55, 1)) : 1, h = Math.max(.03, d[t][j] * H(t) * grow), win = e && path[t] === j;
            w.box([x, Y(j), h / 2], [.66, .66, h], win && e > .5 ? 'g' : grow < .05 ? 's3' : 'b', {tip: grow === 1 ? `Đường tốt nhất tới “${nm[j]}” ngày ${t + 1} có điểm $${NM(d[t][j], 3)}$` : 'Chưa tính tới ngày này'});
            if (grow > .8) w.text([x, Y(j), h], N(d[t][j], 3), {w: 700, dy: -9, c: win && e > .5 ? 'g' : 't'});
            if (t && u1) [0, 1].forEach(i => { const keep = bk[t][j] === i, go = ease(part(u1, 0, .5)), fall = keep ? 0 : part(u1, .5, 1), top = C[t][j][i] * H(t), a = [X(t - 1) + .33, Y(i), d[t - 1][i] * H(t - 1)], b = [x - .33, Y(j), mix(top, .03, fall * fall)], fin = e > .5 && path[t] === j && path[t - 1] === i;
              if (fall) a[2] = mix(a[2], .03, fall * fall); w.rod(a, w.lerp(a, b, go), fin ? .06 : keep ? .036 : .016, fin ? 'g' : keep ? 'b' : 'r', {o: keep ? 1 : 1 - .6 * fall, tip: `Từ “${nm[i]}” sang “${nm[j]}”: điểm $${NM(C[t][j][i], 3)}$${keep ? ', được giữ' : ', bị bỏ'}`}); if (go < 1 || (!keep && fall < 1)) w.ball(w.lerp(a, b, go), .075, keep ? 'b' : 'r'); });
          });
        });
        [0, 1].forEach(j => w.text([X(0) - .42, Y(j), 0], nm[j], {a: 'end', c: 'd', dx: -4, dy: -4}));
      }};
  },
  say({k}) { return k < 1 ? 'Chạm vào chiếc ô hoặc cặp kính để đổi thứ nhìn thấy mỗi ngày.' : k < 3 ? 'Mỗi cột có hai đường tới. Đường thấp hơn rơi xuống và không bao giờ cần xét lại.' : 'Ba ngày có 8 đường, còn ta chỉ giữ một đường cho mỗi cột. Chạm vào ô hoặc kính để thử chuỗi khác.'; },
  press(id, {u, v}) { const t = +id.slice(1); u.o[v.o] = seenOn(u, v).map((x, i) => i === t ? 1 - x : x); }
};

}

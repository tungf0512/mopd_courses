{ const K = ANIM_V5.kit;
/* RL mở rộng trong không gian: option, khóa tám vòng, IRL, dueling, chiếu phân phối, V-trace, búa bao kéo, chia công theo bước. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), plus = (x, d = 2) => (x > 0 ? '+' : '') + N(x, d).replace('-', '−'), plusM = (x, d = 2) => (x > 0 ? '+' : '') + NM(x, d);

/* Hành lang gấp khúc lên núi: độ cao là giá trị, mỗi lượt quét tin nhảy lùi một hay mười ô. */
SPACE.options = {
  view: {at: [-.16, .06, .42], span: 5.75, yaw: -14, pitch: 42, floor: -.02},
  own: () => ({d: 37}),
  make(v, u) {
    const n = v.m === 'o' ? 10 : 1, S = .42, at = d => { const i = 60 - d, r = Math.min(3, Math.floor(i / 15)), c = d === 0 ? 15 : i % 15; return [((r % 2 ? 14 - c : c) - 7) * S, (r - 1.5) * .84]; }, z = d => .1 + 1.55 * .965 ** d;
    const hop = d => { const q = [d]; while (d > 0) { d -= d >= n ? n : 1; q.push(d); } return q; }, arc = (a, b, h, m = 10) => seq(m + 1, i => { const t = i / m; return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t) + 4 * h * t * (1 - t)]; });
    return {n, hop, draw(w, s, {k}) {
      const q = s(k), fly = k ? ease(clamp(q / .72, 0, 1)) : 1, rise = k ? ease(clamp((q - .6) / .4, 0, 1)) : 1, old = (k - 1) * n, lit = d => d <= old ? 1 : k && d <= k * n ? rise : 0, H = d => mix(.1, z(d), lit(d));
      for (let d = 1; d <= 60; d++) { const [x, y] = at(d), a = lit(d), h = H(d); w.box([x, y, h / 2], [S * .9, .52, h], a > .3 ? 'g' : 's3', {tip: a > .5 ? `Còn ${d} bước tới đích, giá trị $0{,}965^{${d}}\\approx${NM(.965 ** d)}$` : `Còn ${d} bước tới đích, ô này chưa nghe tin gì`}); }
      const g = at(0); w.box([g[0], g[1], z(0) / 2], [S * .9, .52, z(0)], 'o', {tip: 'Đích, giá trị 1'}); w.text([g[0], g[1], z(0)], 'đích', {c: 'o', w: 700, dy: -11});
      if (k && q < 1) for (let d = old + 1; d <= Math.min(60, k * n); d++) { const f = d - n, a = [...at(f), z(f) + .08], b = [...at(d), z(d) * rise + .1], p = arc(a, b, n > 1 ? .5 : .3), m = Math.max(1, Math.round(10 * fly)); w.line(p.slice(0, m + 1), 'b', {r: .015, o: 1 - rise * .8}); w.ball(p[m], .06, 'b', {o: 1 - rise * .8}); }
      const me = [...at(u.d), H(u.d) + .13], on = lit(u.d) > .5;
      if (on) { const way = hop(u.d).map(d => [...at(d), z(d) + .13]), P = way.slice(1).flatMap((p, i) => arc(way[i], p, n > 1 && Math.hypot(p[0] - way[i][0], p[1] - way[i][1]) > S * 1.5 ? .42 : .1, 8)); w.line(P, 'r', {r: .022}); const m = (w.now * 7) % (P.length + 8); if (m < P.length - 1) w.ball(w.lerp(P[Math.floor(m)], P[Math.floor(m) + 1], m % 1), .085, 'o'); }
      w.grip('bot', me, {r: .13, c: 'r', label: 'Chỗ robot đứng', val: `còn ${u.d} bước`});
      w.text([...at(60), .1], 'ô xa nhất', {c: 'd', dy: 22, dx: 16, z: 12}); w.hud(200, 291, `${Math.round(k ? mix(old, k * n, q) : 0)} / 60 ô`, {c: 'g', w: 700, z: 17});
    }};
  },
  alive: true,
  say({k, u, v}) { const f = SPACE.options.make(v, u), c = k * f.n; return u.d <= c ? `Ô của robot còn ${u.d} bước tới đích, nghe tin ở lượt ${Math.ceil(u.d / f.n)}. Từ đây nó chỉ cần ${f.hop(u.d).length - 1} lần quyết định.` : k ? `Robot còn cách đích ${u.d} bước. Tin mới đi được ${c} bước, nên robot chưa biết đi đâu.` : 'Kéo robot tới ô khác. Khi tin về tới ô ấy, nó sẽ tìm được đường.'; },
  grab: {bot(p, {u}) { const r = clamp(Math.round(p[1] / .84 + 1.5), 0, 3), c = clamp(Math.round(p[0] / .42 + 7), 0, 14); u.d = 60 - (r * 15 + (r % 2 ? 14 - c : c)); }}
};

/* Cầu treo tám chặng: mỗi chặng hai tấm ván, một tấm giả. Mỗi lần sai để lại đúng một quả bóng dưới hố. */
SPACE.lock = {
  view: {at: [.1, -.05, .82], span: 5.5, yaw: -16, pitch: 32, floor: -.02},
  own: () => ({code: null}),
  code: (v, u) => v.m === 'w' && u.code ? u.code : {w: [1, 1, 1, 1, 1, 1, 1, 1], t: [1, 0, 1, 1, 0, 0, 1, 0], e: [0, 0, 1, 0, 0, 0, 0, 0]}[v.m],
  tries(code) { const known = seq(8, () => -1), out = []; for (;;) { const a = []; let i = 0; for (; i < 8; i++) { const c = Math.max(0, known[i]); known[i] = code[i]; a.push([c, c === code[i]]); if (c !== code[i]) break; } out.push(a); if (i === 8) return out; } },
  make(v, u) {
    const code = SPACE.lock.code(v, u), T = SPACE.lock.tries(code), len = {w: 9, t: 5, e: 2}[v.m], X = i => (i - 3.5) * .7, Y = b => b ? .55 : -.55, top = 1.75, up = .12;
    const way = a => { const p = [[X(0) - .42, 0, top + up]]; a.forEach(([c, ok], i) => { p.push([X(i) - .1, Y(c), top + up], [X(i) + .1, Y(c), top + up]); if (ok) p.push([X(i) + .35, 0, top + up]); }); if (a.length === 8 && a[7][1]) p.push([X(8) - .05, 0, top + up]); return p; };
    return {
      T, caps: seq(len, i => i >= T.length ? `Khóa đã mở từ lần ${T.length}, không cần thử nữa.` : i === T.length - 1 ? `Lần ${i + 1}: đi trọn tám vòng, khóa mở.` : `Lần ${i + 1}: sai ở vòng ${T[i].length}. Ta nhớ nút đúng cho lần sau.`),
      draw(w, s, {k}) {
        const n = Math.min(k, T.length - 1), a = T[n], q = k && k === n ? s(k) : 1, win = n === T.length - 1, walk = clamp(q / (win ? .95 : .72), 0, 1), drop = win ? 0 : clamp((q - .72) / .28, 0, 1), done = win && walk === 1;
        const P = way(a), m = walk * (P.length - 1), j = Math.min(P.length - 2, Math.floor(m)), b = w.lerp(P[j], P[j + 1], m - j);
        const known = i => T.slice(0, n).some(t => t.length > i) || (a.length > i && b[0] > X(i) - .12 && (a[i][1] || drop > 0)), gone = i => known(i) && T.slice(0, n + 1).some(t => t.length === i + 1 && !t[i][1]), falls = T.slice(0, n).map(t => t.length - 1);
        seq(8, i => [0, 1].forEach(c => {
          const x = X(i), bad = gone(i) && c !== code[i], good = known(i) && c === code[i], o = {tap: `${i}-${c}`, label: `Đặt nút ${c + 1} làm nút đúng của vòng ${i + 1}`, tip: bad ? `Vòng ${i + 1}, nút ${c + 1}: sai, đã loại` : good ? `Vòng ${i + 1}, nút ${c + 1}: đúng, lần sau bấm lại` : `Vòng ${i + 1}, nút ${c + 1}: chưa thử`};
          if (bad) { const f = i === a.length - 1 && !win ? ease(drop) : 1; w.box([x, Y(c), mix(top, .03, f)], [.54, .8, .05], 'r', {...o, o: mix(1, .55, f)}); } else w.box([x, Y(c), top], [.54, .8, .1], good ? 'g' : 's3', o);
        }));
        seq(9, i => w.box([X(i) - .35, 0, top - .01], [.13, .4, .08], 'l')); seq(8, i => w.text([X(i), Y(0) - .4, top], i + 1, {c: 'd', dy: 13, z: 12}));
        [-1, 1].forEach(y => { w.rod([X(0) - .4, y, top - .08], [X(7) + .4, y, top - .08], .018, 'd'); [X(0) - .4, X(7) + .4].forEach(x => w.rod([x, y, 0], [x, y, top - .06], .03, 'd')); });
        falls.forEach((i, r) => w.ball([X(i), Y(1 - code[i]) - .02, .19], .13, 'r', {tip: `Lần ${r + 1} rơi ở vòng ${i + 1}, và loại được nút ${2 - code[i]}`}));
        w.line([...P.slice(0, j + 1), b], 'o', {r: .022}); [...falls.map(i => [X(i), Y(1 - code[i])]), ...(drop ? [[b[0], b[1]]] : [])].forEach(p => w.dash([...p, top + .1], [...p, .3], 'r', {r: .01, o: .6}));
        w.ball(drop ? [b[0], b[1] - .02 * drop, mix(b[2], .19, drop * drop)] : b, .13, drop === 1 ? 'r' : 'b', {tip: `Lần ${n + 1}`});
        const gate = X(8) + .02, o = done ? .26 : 0; w.box([gate, -.3 - o, top + .38], [.09, .58, .86], done ? 'g' : 'o', {tip: done ? 'Khóa đã mở' : 'Cửa còn khóa'}); w.box([gate, .3 + o, top + .38], [.09, .58, .86], done ? 'g' : 'o');
        [0, 1].forEach(c => w.text([X(0) - .35, Y(c), top], `nút ${c + 1}`, {c: 'd', a: 'end', z: 12}));
        const c = falls.length + (!win && drop === 1 ? 1 : 0); w.hud(200, 291, `lần ${n + 1} · dưới hố có ${c} bóng`, {w: 700, c: c ? 'r' : 't'});
      }};
  },
  say({k, u, v}) { const code = SPACE.lock.code(v, u), t = SPACE.lock.tries(code), bad = sum(code); return k >= t.length - 1 ? `Mã này có ${bad} vòng cần nút 2, nên mất $${bad}+1=${t.length}$ lần. Chạm một tấm ván để tự đặt mã khác.` : 'Mỗi lần rơi làm mất một tấm ván giả, và không ai rơi hai lần ở cùng một vòng.'; },
  press(id, {u, v, set}) { const [i, b] = id.split('-').map(Number), c = [...SPACE.lock.code(v, u)]; c[i] = b; u.code = c; set('m', 'w'); }
};

/* Hai trọng số là mặt sàn, độ khớp là độ cao. Thiếu một đặc trưng thì chỉ được đi trên một vạch. */
const ROADS = {F: [[10, 0], [12, 1], [20, 1], [18, 0]], h: [.3, .6, .1, 0], name: ['đường lớn', 'công viên', 'vòng xa', 'kẹt xe'], memo: {}};
ROADS.p = t => K.soft(ROADS.F.map(f => t[0] * f[0] + t[1] * f[1])); ROADS.fit = t => { const p = ROADS.p(t); return sum(ROADS.h.map((h, i) => h ? h * Math.log(p[i] + 1e-300) : 0)); };
ROADS.run = two => ROADS.memo[two] || (ROADS.memo[two] = (() => { const t = [0, 0], q = [], at = {0: 0, 20: 1, 200: 2, 2000: 3, 20000: 4}, cut = []; for (let i = 0; i <= 20000; i++) { if (i in at) cut[at[i]] = q.length; if (i in at || i < 30 || (i < 3000 && i % 40 === 0)) q.push([...t]); const p = ROADS.p(t); [0, 1].slice(0, two ? 2 : 1).forEach(j => { t[j] += .02 * sum(ROADS.F.map((f, a) => (ROADS.h[a] - p[a]) * f[j])); }); } return {q, cut}; })());
SPACE.irl = {
  view: {at: [.32, 0, .5], span: 4.95, yaw: 14, pitch: 34, floor: -.02},
  own: () => ({t: [-.05, 1.9]}),
  make(v, u) {
    const two = v.f === '2', {q, cut} = ROADS.run(two), best = ROADS.fit(ROADS.run(true).q.at(-1)), X = a => (a + .62) * 4 - 2.35, Y = b => (b + .5) * .98 - 1.5, Z = (a, b) => 1.75 * Math.exp(-1.6 * (best - ROADS.fit([a, b]))), P = (t, up = .04) => [X(t[0]), Y(t[1]), Z(...t) + up], me = [u.t[0], two ? u.t[1] : 0];
    return {me, draw(w, s, {k}) {
      const m = k ? mix(cut[k - 1], cut[k], ease(s(k))) : 0, j = Math.min(q.length - 2, Math.floor(m)), now = seq(2, i => mix(q[j][i], q[j + 1][i], m - j)), p = ROADS.p(now), mine = ROADS.p(me);
      w.skin((a, b) => { const x = mix(-.62, .1, a), y = mix(-.5, 2.5, b); return [X(x), Y(y), Z(x, y)]; }, {n: [40, 40], c: 's3', c2: 'g', lo: .6, hi: 1.8, o: two ? .95 : .5, wire: 4});
      if (!two) { w.skin((a, b) => { const x = mix(-.62, .1, a); return [X(x), Y(0), Z(x, 0) * b]; }, {n: [40, 1], c: 'p', o: .3, wire: 0}); w.line(seq(41, i => P([mix(-.62, .1, i / 40), 0], .015)), 'p', {r: .03}); }
      const path = [...q.slice(0, j + 1), now].map(t => P(t)); if (k) w.line(path, 'o', {r: .026}); w.ball(w.add(path.at(-1), [0, 0, .07]), .1, 'b', {tip: `Model: mỗi phút $${NM(now[0], 3)}$, công viên $${NM(now[1], 3)}$`});
      if (two && s(4)) { const e = q.at(-1), f = mix(0, 1.55, ease(s(4))); w.line(seq(25, i => P([e[0] * f * i / 24, e[1] * f * i / 24], .03)), 'r', {r: .016, tip: `Trên vạch này công viên luôn đáng $${NM(-e[1] / e[0], 1)}$ phút`}); }
      w.grip('me', P(me, .1), {r: .1, c: 'r', move: two ? 'floor' : 'x', label: 'Hai trọng số bạn tự đoán', val: `phút ${N(me[0])}, công viên ${N(me[1])}`});
      [3, 2, 0, 1].forEach((r, i) => { const y = -1.35 + i * .8, x = 1.62 + i * .3, H = 1.35; w.box([x, y, ROADS.h[r] * H / 2 + .01], [.23, .3, ROADS.h[r] * H + .02], 'g', {tip: `Người thật đi ${ROADS.name[r]} $${NM(ROADS.h[r] * 100, 0)}\\%$ số ngày`}); w.box([x + .27, y, p[r] * H / 2 + .01], [.23, .3, p[r] * H + .02], 'b', {tip: `Model đoán ${ROADS.name[r]}: $${NM(p[r] * 100, 0)}\\%$`}); w.box([x + .54, y, mine[r] * H / 2 + .01], [.23, .3, mine[r] * H + .02], 'r', {tip: `Trọng số của bạn đoán ${ROADS.name[r]}: $${NM(mine[r] * 100, 0)}\\%$`}); w.text([x - .2, y, .02], ROADS.name[r], {a: 'end', z: 12}); });
      w.text([X(-.26), Y(-.5), 0], '← ghét đi lâu', {c: 'd', dy: 15, z: 12}); w.text(P([-.34, 2.5]), '↑ mê công viên', {c: 'd', dy: -14, z: 12});
      w.hud(62, 291, '■ người thật', {c: 'g', z: 12}); w.hud(170, 291, '■ model', {c: 'b', z: 12}); w.hud(290, 291, '■ trọng số bạn thử', {c: 'r', z: 12});
    }};
  },
  say({k, u, v}) { const {me} = SPACE.irl.make(v, u), p = ROADS.p(me)[1], a = `Với chấm đỏ của bạn, công viên được chọn $${NM(p * 100, 0)}\\%$ số ngày`; return v.f === '1' ? `${a}. Không thấy công viên thì chỉ được đi trên vạch tím, và vạch này không qua đỉnh.` : k === 4 && me[0] < -.02 ? `${a}, và công viên đáng $${NM(-me[1] / me[0], 1)}$ phút. Kéo chấm đỏ dọc vạch đỏ: số phút không đổi.` : `${a}. Đứng càng cao thì model càng giống người thật.`; },
  grab: {me(p, {u}) { u.t = [clamp((p[0] + 2.35) / 4 - .62, -.6, .08), clamp((p[1] + 1.5) / .98 - .5, -.45, 2.45)].map(x => Math.round(x * 100) / 100); }}
};

/* Ba hành động ở ba góc một chiếc mâm: V nâng cả mâm, A nghiêng mâm quanh tâm. */
SPACE.dueling = {
  view: {at: [.08, .1, .98], span: 4.7, yaw: -18, pitch: 24, floor: -.02},
  own: () => ({y: 14, a: 0}),
  make(v, u) {
    const d = v.m === 'd', e = u.y - 10, V = d ? .1 * e : 0, A = seq(3, i => d ? (i === u.a ? .2 / 3 : -.1 / 3) * e : i === u.a ? .1 * e : 0), at = [[-1.45, -.75], [1.45, -.75], [0, 1.35]], Z = q => 1 + q * 1.6;
    return {V, A, d, caps: ['Ba hành động đều có $Q=10$. Cột chỉ vẽ phần tăng thêm so với 10.', `Thử hành động ${u.a + 1} và nhận được đích ${N(u.y, 1)}.`,
      !e ? 'Đích bằng đúng $Q$ cũ nên chẳng có gì để sửa.' : d ? `$V$ ${e > 0 ? 'tăng' : 'giảm'} $${NM(Math.abs(V))}$, và cả ba hành động cùng ${e > 0 ? 'được hưởng' : 'bị kéo xuống'}.` : `Chỉ ô của hành động ${u.a + 1} ${e > 0 ? 'tăng' : 'giảm'} $${NM(.1 * Math.abs(e))}$.`,
      !e ? 'Ba $Q$ vẫn bằng 10.' : d ? `$A$ chỉnh lại: $${plusM(A[u.a], 3)}$ cho hành động đã thử, $${plusM(A[(u.a + 1) % 3], 3)}$ cho hai hành động kia.` : 'Hai hành động kia không học được gì.'],
      draw(w, s, {k}) {
        const p = ease(s(2)), r = ease(s(3)), q = seq(3, i => d ? V * p + A[i] * r : A[i] * p), P = at.map((c, i) => [...c, Z(q[i])]);
        w.line([...at, at[0]].map(c => [...c, Z(0)]), 'd', {r: .009}); at.forEach((c, i) => { w.rod([...c, 0], [...c, Z(Math.min(0, q[i]))], .13, 's3'); if (q[i] > .001) w.rod([...c, Z(0)], P[i], .13, i === u.a ? 'g' : 'b', {tip: `Phần tăng thêm của hành động ${i + 1}: $${plusM(q[i], 3)}$`}); });
        if (d) { const c = [0, -.05, Z(V * p)]; w.skin((a, b) => w.lerp(P[0], w.lerp(P[1], P[2], b), a), {n: [12, 12], wire: 4, c: 'p', o: .4}); w.line([...P, P[0]], 'p', {r: .035}); w.rod([0, -.05, 0], c, .07, 'p', {tip: `$V$, độ cao tâm mâm: $${NM(10 + V * p)}$`}); w.ball(c, .11, 'p', {tip: `$V=${NM(10 + V * p)}$, trung bình của ba góc`}); if (k) w.text([c[0], c[1], .5], 'V', {c: 'p', w: 700, dx: 13}); }
        P.forEach((c, i) => { w.ball(c, .17, i === u.a && k ? 'g' : 'b', {tap: 'a' + i, label: `Thử hành động ${i + 1}`, tip: `Hành động ${i + 1}: $Q=${NM(10 + q[i], 3)}$`}); w.text(c, N(10 + q[i], 3), {w: 700, z: 15, a: i ? 'start' : 'end', dx: i ? 15 : -15, dy: i === 2 ? -5 : 0}); if (i < 2) w.text([...at[i], 0], `hành động ${i + 1}`, {c: 'd', z: 12, dy: 15}); else w.text(c, 'hành động 3', {c: 'd', z: 12, a: 'start', dx: 15, dy: 11}); });
        if (k) { const c = at[u.a], y = [...c, 1 + .42 * e], g = y[2] - P[u.a][2]; if (Math.abs(g) > .32) w.dash([...c, P[u.a][2] + Math.sign(g) * .18], y, 'o', {r: .02}); w.grip('goal', y, {r: .13, c: 'o', move: 'z', label: 'Đích nhận được', val: N(u.y, 1), tip: `Đích $${NM(u.y, 1)}$, vẽ gần lại cho vừa khung`}); w.text(y, `đích ${N(u.y, 1)}`, {c: 'o', w: 700, a: u.a ? 'start' : 'end', dx: u.a ? 13 : -13, dy: -4}); }
        w.hud(200, 291, d ? 'mâm tím nối ba hành động qua tâm V' : 'ba cột đứng riêng, không nối gì với nhau', {c: d ? 'p' : 'd', z: 12});
      }};
  },
  say({k, u, v}) { const f = SPACE.dueling.make(v, u), i = (u.a + 1) % 3, q = f.V + f.A[i]; return k < 3 ? k ? 'Kéo đích lên xuống, hoặc chạm một góc để thử hành động khác.' : 'Chạm một góc để chọn hành động sẽ thử.' : f.d ? `Hai góc chưa thử đổi $${plusM(f.V)}$ do mâm nâng và $${plusM(f.A[i], 3)}$ do mâm nghiêng, còn lại $${plusM(q, 3)}$. Thử kéo đích xuống dưới 10.` : 'Không có mâm nối, nên kéo đích đi đâu thì hai cột kia vẫn đứng yên ở 10.'; },
  grab: {goal(p, {u}) { u.y = clamp(Math.round(((p[2] - 1) / .42 + 10) * 2) / 2, 8, 15); }},
  press(id, {u}) { u.a = +id.slice(1); }
};

/* Bốn hàng là bốn việc làm lần lượt. Khối lượng chảy về phía người đọc: co, dời, rồi tách đôi. */
SPACE.distproj = {
  view: {at: [.05, -.12, .24], span: 5.5, yaw: -15, pitch: 42, floor: -.02},
  own: () => ({p: .5}),
  make(v, u) {
    const r = +v.r, m = [1 - u.p, u.p], X = z => (z - 2) * 1.12, Y = j => 1.75 - j * 1.17, H = p => p * 1.5, rows = [[0, 4], [0, 2], [r, r + 2]], mean = a => sum(a.map((z, i) => z * m[i]));
    const parts = rows[2].flatMap((z, i) => { const l = Math.floor(z + 1e-9), f = z - l; return f < 1e-6 ? [[z, l, 1, i]] : [[z, l, 1 - f, i], [z, l + 1, f, i]]; });
    return {
      caps: [u.p === .5 ? 'Return ở trạng thái sau là 0 hoặc 4, mỗi giá trị có xác suất 50%.' : `Return ở trạng thái sau là 0 hoặc 4, với xác suất ${pc(m[0])} và ${pc(m[1])}.`, 'Nhân với $\\gamma=0{,}5$: các điểm co về phía 0.', r ? `Cộng $r=${NM(r)}$: cả phân phối dời sang phải.` : 'Cộng $r=0$: phân phối đứng yên tại chỗ.', 'Mỗi điểm chia khối lượng của mình cho hai mắt lưới kề nó.'],
      mean: mean(rows[2]), draw(w, s, {k}) {
        seq(5, i => { w.rod([X(i), Y(0) + .3, 0], [X(i), Y(3) - .3, 0], .012, 'l'); w.text([X(i), Y(3) - .36, 0], i, {c: 'd', dy: 14}); }); seq(4, j => w.rod([X(0) - .3, Y(j), 0], [X(4) + .3, Y(j), 0], .009, 'l'));
        const flow = (a, b, p, q, c) => { const e = w.lerp(a, b, q), h = .3 * p + .015; w.sheet([a[0] - h / 2, a[1], .012], [h, 0, 0], [e[0] - a[0], e[1] - a[1], 0], c, {o: .5}); }, post = (x, y, p, c, tip) => w.box([x, y, H(p) / 2], [.3, .26, H(p)], c, {tip});
        [0, 1, 2].forEach(j => rows[j].forEach((z, i) => { if (j && !s(j)) return; const q = j ? ease(s(j)) : 1, a = j ? [X(rows[j - 1][i]), Y(j - 1), 0] : null, e = [X(z), Y(j), 0], c = a ? w.lerp(a, e, q) : e; if (a) flow(a, e, m[i], q, 'b'); post(c[0], c[1], m[i], 'b', `${['Lúc đầu', 'Sau khi nhân 0,5', 'Sau khi cộng $r$'][j]}: ở $${NM(z)}$, xác suất $${NM(m[i])}$`); }));
        if (s(3)) { const q = ease(s(3)); parts.forEach(([z, l, f, i]) => { const a = [X(z), Y(2), 0], e = [X(l), Y(3), 0], c = w.lerp(a, e, q), g = f * m[i]; flow(a, e, g, q, 'g'); post(c[0], c[1], g, 'g', `Mắt lưới ${l} nhận $${NM(f)}\\times${NM(m[i])}=${NM(g, 3)}$`); if (q > .9) w.text([c[0], c[1], H(g)], N(g, 3), {w: 700, dy: -8, c: 'g'}); }); }
        const ms = [mean(rows[0]), mean(rows[1]), mean(rows[2]), mean(rows[2])], M = K.trail(ms.map((x, j) => [X(x), Y(j), .03]), s), e = M.at(-1); if (M.length > 1) w.line(M, 'o', {r: .025}); M.forEach((p, j) => { if (j < M.length - 1) w.ball(p, .05, 'o', {tip: `Trung bình $${NM(ms[j])}$`}); }); w.ball(e, .08, 'o', {tip: 'Trung bình của hàng này'}); w.rod(e, w.add(e, [0, 0, 1.05]), .013, 'o'); w.text(w.add(e, [0, 0, 1.05]), `trung bình ${N(e[0] / 1.12 + 2)}`, {c: 'o', w: 700, dy: -8});
        if (k < 2) w.grip('mass', [X(4), Y(0), H(m[1]) + .08], {r: .1, c: 'o', move: 'z', label: 'Xác suất của return 4', val: pc(m[1])});
        else if (s(2) === 1) { const g = [X(r + 2) + .36, Y(2), .1]; w.grip('shift', g, {r: .11, c: 'o', move: 'x', label: 'Phần thưởng r', val: N(r)}); w.text(g, `r = ${N(r)}`, {c: 'o', w: 700, a: 'start', dx: 9, dy: -11}); }
      }};
  },
  say({k, u, v}) { const f = SPACE.distproj.make(v, u); return k < 2 ? 'Mỗi hàng là một việc, làm dần về phía bạn. Kéo chấm cam để đổi xác suất của return 4.' : k < 3 ? 'Kéo chấm cam để đổi $r$. Cả hai cột cùng dời một quãng bằng nhau.' : `Ở đoạn cuối, vạch cam chạy dọc theo lưới, không lệch sang bên nào: trung bình trước và sau khi tách đều là $${NM(f.mean)}$. Kéo $r$ tới đâu hai số ấy cũng bằng nhau.`; },
  grab: {
    mass(p, {u}) { u.p = clamp(Math.round((p[2] - .08) / 1.5 * 20) / 20, .1, .9); },
    shift(p, {set}) { set('r', (p[0] - .36) / 1.12); }
  }
};

/* Tin là dòng chảy từ phần thưởng về bước 1. Cửa mở rộng bao nhiêu thì bấy nhiêu tin lọt qua. */
SPACE.vtrace = {
  view: {at: [.12, .05, .62], span: 4.6, yaw: -15, pitch: 32, floor: -.02},
  own: () => ({c: 1}),
  make(v, u) {
    const x = +v.x, c1 = u.c, share = [1, x, x * c1], y = [.5 + .5 * share[2], .5 + .5 * share[1], 1], X = i => (i - 1) * 1.7 - .35, W = 1.05, front = -1.25, back = front + W, door = [null, X(1) + .85, X(0) + .85], TX = X(2) + 1.1, Z = 1.55;
    return {
      y, caps: ['Có ba bước, và value đang đoán 0,5 ở mọi chỗ. Phần thưởng 1 nằm ở cuối.', 'Bước 3 thấy ngay phần thưởng, nên đích của nó là 1.', `Tin đi ngược qua bước 2 và bị nhân với ${N(x)}: đích là ${N(y[1])}.`, c1 === 1 ? `Bước 1 nhận phần còn lại: đích là ${N(y[0])}.` : `Bước 1 lại nhân thêm với ${N(c1)}: đích là ${N(y[0])}.`],
      draw(w, s) {
        const val = y.map((a, i) => mix(.5, a, ease(clamp((s(3 - i) - .45) / .55, 0, 1)))), go = [1, 2, 3].map(j => clamp(s(j) / .6, 0, 1)), a = [TX - .15, X(2) - .3, X(1) - .3], b = [X(2) - .3, X(1) - .3, X(0) - .35];
        w.sheet([b[2], front, .005], [a[0] - b[2], 0, 0], [0, W, 0], 's3', {o: .9}); [front - .03, back + .03].forEach(q => w.box([(a[0] + b[2]) / 2, q, .06], [a[0] - b[2], .05, .12], 'l'));
        const fill = (p, q, h) => { if (p - q > .01 && h > .001) w.box([(p + q) / 2, (front + back) / 2, h * .11 + .01], [p - q, W - .02, h * .22], 'g', {o: .2 + .35 * h, soft: 1, tip: `Ở đoạn này còn $${NM(h * 100, 0)}\\%$ tin`}); };
        go.forEach((g, j) => { if (!g) return; const e = mix(a[j], b[j], g), d = door[j]; if (d === null) fill(a[j], e, 1); else { fill(a[j], Math.max(d, e), share[j - 1]); if (e < d) fill(d, e, share[j]); } });
        // Hạt tin: hạt nào nằm ngoài phần cửa mở thì dừng lại ở cửa.
        const reach = go[2] ? mix(a[2], b[2], go[2]) : go[1] ? mix(a[1], b[1], go[1]) : mix(a[0], b[0], go[0]);
        if (go[0]) seq(46, i => { const h = q => (i * q + 2.59 * q) % 1, p = TX - .2 - ((h(.61803) + w.now * .13) % 1) * (TX - .2 - b[2]), l1 = h(.7548), l2 = h(.5698); if (p < reach || (p < door[1] && l1 > x) || (p < door[2] && l2 > c1)) return; const lane = p > door[1] ? l1 : mix(l1, l2, clamp((door[1] - p) / .8, 0, 1)); w.ball([p, back - .06 - lane * (W - .12), .24], .042, 'o'); });
        [[1, x, 'gate', 'Tỉ số bước giữa'], [2, c1, 'first', 'Tỉ số bước 1']].forEach(([j, c, id, name]) => { const d = door[j], e = back - c * W; if (c < 1) w.box([d, (front + e) / 2, .26], [.09, e - front, .52], 'r', {tip: `Cửa chặn $${NM((1 - c) * 100, 0)}\\%$ tin`}); [front - .03, back + .03].forEach(q => w.rod([d, q, 0], [d, q, .56], .025, 'd')); w.grip(id, [d, e, .56], {r: .1, c: j === 1 ? 'o' : 'd', move: 'y', label: name, val: N(c)}); w.text([d, front, 0], `tỉ số ${N(c)}`, {c: c < 1 ? 'r' : 'd', dy: 15, w: j === 1 ? 700 : 500}); });
        seq(3, i => { const p = X(i), h = val[i] * Z, e = .375, o = .5 * Z; w.box([p, .62, h / 2], [.72, .72, h], 'b', {tip: `Bước ${i + 1}: value cũ $0{,}5$, đích $${NM(val[i])}$`}); w.text([p, .62, h], N(val[i]), {w: 700, z: 17, dy: -13}); w.text([p, .26, .1], `bước ${i + 1}`, {z: 12, dy: -5}); w.line([[p - e, .62 - e, o], [p + e, .62 - e, o], [p + e, .62 + e, o], [p - e, .62 + e, o], [p - e, .62 - e, o]], 't', {r: .012}); });
        w.box([TX + .1, (front + back) / 2, .3], [.42, .7, .6], 'g', {tip: 'Phần thưởng 1, chỉ có ở cuối đường'}); w.text([TX + .1, (front + back) / 2, .6], 'r = 1', {w: 700, c: 'g', dy: -11}); w.text([X(2) + .4, .3, .5 * Z], 'V cũ', {c: 'd', a: 'start', dx: 7, z: 12});
      }};
  },
  alive: true,
  say({k, u, v}) { return k < 3 ? 'Kéo mép cửa để đổi tỉ số. Cửa hẹp thì ít tin lọt qua hơn.' : `Đích của bước 1 là $0{,}5+0{,}5\\times${NM(+v.x)}\\times${NM(u.c)}=${NM(.5 + .5 * v.x * u.c)}$. ${u.c < 1 ? 'Cửa thứ hai chỉ hại bước 1, bước 2 vẫn như cũ.' : 'Khép cửa thứ hai xem bước nào mất tin.'}`; },
  grab: {
    gate(p, {set}) { set('x', (-.2 - p[1]) / 1.05); },
    first(p, {u}) { u.c = clamp(Math.round((-.2 - p[1]) / 1.05 * 20) / 20, 0, 1); }
  }
};

/* Sàn là tam giác búa bao kéo, độ cao là điểm mà đối thủ giỏi nhất ăn được. Đáy phễu là chỗ hết bị bắt bài. */
const RPS = {q: [[0, -1, 1], [1, 0, -1], [-1, 1, 0]], name: ['búa', 'bao', 'kéo'], at: [[0, 1.75], [-1.95, -1.3], [1.95, -1.3]]};
RPS.pay = p => RPS.q.map(r => sum(r.map((a, j) => a * p[j]))); RPS.ex = p => Math.max(...RPS.pay(p));
RPS.keep = (() => { const c = [1, 0, 0], out = [[1, 0, 0]]; for (let t = 1; t < 1000; t++) { const u = RPS.pay(c.map(x => x / t)); c[u.indexOf(Math.max(...u))]++; out.push(c.map(x => x / (t + 1))); } return out; })();
SPACE.rpscycle = {
  view: {at: [0, .02, .3], span: 4.8, yaw: -12, pitch: 46, floor: -.02},
  own: () => ({p: [.15, .3, .55]}),
  make(v, u) {
    const flat = p => [0, 1].map(j => sum(p.map((a, i) => a * RPS.at[i][j]))), P = (p, up = .04) => [...flat(p), RPS.ex(p) * 1.3 + .02 + up], h = v.m === 'h', ns = [1, 5, 20, 100, 1000], one = i => [0, 1, 2].map(j => +(i % 3 === j)), mid = [1 / 3, 1 / 3, 1 / 3];
    return {draw(w, s, {k}) {
      w.skin((a, b) => P([1 - a, a * (1 - b), a * b], 0), {n: [36, 48], c: 'g', c2: 'r', lo: 0, hi: 1.32, o: .82, wire: 6});
      RPS.name.forEach((n, i) => w.text(P(one(i)), `luôn ra ${n}`, {w: 700, dy: i ? 23 : -20, dx: [0, 8, -8][i], z: 12}));
      w.ball(P(mid, .01), .065, 'g', {tip: 'Mỗi thứ $1/3$: không ai ăn được điểm nào'}); w.text(P(mid), '1/3 mỗi thứ', {c: 'g', z: 12, dy: 17});
      if (h) {
        const T = k ? Math.exp(mix(Math.log(ns[k - 1]), Math.log(ns[k]), s(k))) : 1, n = Math.min(1000, Math.floor(T + 1e-6)), pick = []; for (let t = 1; t <= n; t = t < 40 ? t + 1 : Math.ceil(t * 1.035)) pick.push(RPS.keep[t - 1]); const now = n < 1000 ? RPS.keep[n - 1].map((a, i) => mix(a, RPS.keep[n][i], T - n)) : RPS.keep[999];
        const path = [...pick, now].flatMap((p, i, l) => i && Math.hypot(...p.map((a, j) => a - l[i - 1][j])) > .08 ? seq(6, j => p.map((a, q) => mix(l[i - 1][q], a, (j + 1) / 6))) : [p]); w.line(path.map(p => P(p, .03)), 'o', {r: .02}); w.ball(P(now, .1), .12, 'b', {tip: `Trung bình sau $${NM(n)}$ lượt: chỗ hở $${NM(RPS.ex(now), 3)}$ điểm`});
      } else {
        const hop = i => seq(17, t => { const a = P(one(i - 1), .12), b = P(one(i), .12), z = t / 16, o = Math.sin(Math.PI * z); return [mix(a[0], b[0], z) * (1 + .1 * o), mix(a[1], b[1], z) * (1 + .1 * o), mix(a[2], b[2], z) + (i > 3 ? .62 : .4) * o]; }); let end = P(one(0), .12);
        for (let i = 1; i <= k; i++) { const q = ease(s(i)); if (q < .02) continue; const l = hop(i), m = Math.max(1, Math.round(16 * q)); w.line(l.slice(0, m + 1), i > 3 ? 'p' : 'o', {r: .028, tip: `Bản ${i + 1} thắng bản ${i} trong $100\\%$ số ván`}); end = l[m]; if (q === 1) w.cone(l[13], l[15], .09, i > 3 ? 'p' : 'o'); }
        w.ball(end, .14, 'b', {tip: `Bản ${k + 1}, ra ${RPS.name[k % 3]}, chỗ hở 1 điểm`}); if (!k || s(k) > .9) w.text(end, `bản ${k + 1}`, {c: 'b', w: 700, dy: k % 3 ? -17 : 2, dx: k % 3 ? 0 : 14, a: k % 3 ? 'middle' : 'start'});
      }
      w.grip('mine', P(u.p, .1), {r: .12, c: 't', label: 'Chiến lược của bạn', val: u.p.map((a, i) => `${RPS.name[i]} ${pc(Math.round(a * 100) / 100)}`).join(', ')});
      w.hud(200, 291, 'độ cao: điểm đối thủ giỏi nhất ăn được mỗi ván', {c: 'd', z: 12});
    }};
  },
  say({u}) { const a = RPS.pay(u.p), m = Math.max(...a), p = u.p.map((x, i) => `${RPS.name[i]} $${NM(x * 100, 0)}\\%$`).join(', '); return `Chiến lược bạn đặt: ${p}. ${m < .015 ? 'Bạn đang ở đáy, không ai bắt bài được nữa.' : `Đối thủ giỏi nhất cứ ra ${RPS.name[a.indexOf(m)]} là ăn $${NM(m)}$ điểm mỗi ván. Kéo xuống đáy phễu xem.`}`; },
  grab: {mine(p, {u}) { const [a, b, c] = RPS.at, d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]), x = ((b[1] - c[1]) * (p[0] - c[0]) + (c[0] - b[0]) * (p[1] - c[1])) / d, y = ((c[1] - a[1]) * (p[0] - c[0]) + (a[0] - c[0]) * (p[1] - c[1])) / d, q = [x, y, 1 - x - y].map(z => Math.max(0, z)), n = sum(q), r = q.map(z => Math.round(z / n * 100) / 100); u.p = Math.max(...r.map(z => Math.abs(z - 1 / 3))) < .035 ? [1 / 3, 1 / 3, 1 / 3] : [r[0], r[1], Math.max(0, 1 - r[0] - r[1])]; }}
};

/* Bốn quỹ đạo là bốn làn đi ra xa, công là cột mọc lên hay thụt xuống dưới từng bước. */
SPACE.steptree = {
  view: {at: [.1, .1, .16], span: 5, yaw: -18, pitch: 33, floor: -1.02},
  own: () => ({sel: null}),
  make(v) {
    const V = {g: [[1.73, 1.73], [-.58, -.58], [-.58, -.58], [-.58, -.58]], s: [[1.73, 1], [-.58, -1], [-.58, 0], [-.58, 0]], c: [[.225, .5], [.225, -.5], [-.225, 0], [-.225, 0]]}[v.m], X = [-2.35, -.8, 1, 2.2], Y = i => (1.5 - i) * .92, what = [['mở đúng file', 'sửa đúng'], ['mở đúng file', 'sửa sai'], ['mở nhầm file', 'sửa vô ích'], ['mở nhầm file', 'sửa vô ích']];
    return {V, what, draw(w, s, {k, u}) {
      const a = ease(s(1)), b = ease(s(2)), c = ease(s(3)), root = [X[0], 0, 0], S = .95; w.ball(root, .16, 't', {tip: 'Đề bài, chỗ xuất phát chung'}); w.text(root, 'đề', {dy: 24});
      seq(4, i => {
        const good = i < 2, y = Y(i), n1 = [X[1], y, 0], n2 = [X[2], y, 0], col = good ? 'b' : 'd';
        w.line([root, n1, n2, [X[3], y, 0]], 'l', {r: .014}); if (b < 1) w.text([X[3], y, 0], `quỹ đạo ${i + 1}`, {c: 'd', z: 12, a: 'end', dy: -9}); if (a) w.rod(root, w.lerp(root, n1, a), .028, col); if (b) w.rod(n1, w.lerp(n1, n2, b), .028, i ? 'd' : 'g');
        const tile = (p, q, j, tc) => {
          if (q < .95) return; const z = V[i][j], h = z * S * c;
          w.box(p, [.86, .5, .09], c > .5 && h < 0 ? 'l' : tc, {tap: `c${i}${j}`, label: `Quỹ đạo ${i + 1}, ${what[i][j]}: xem công tính từ đâu`, tip: `Quỹ đạo ${i + 1}: ${what[i][j]}${c === 1 ? `, công $${plusM(z, 3)}$` : ''}`}); if (Math.abs(h) > .01) w.box([p[0], p[1], h / 2 + Math.sign(h) * .045], [.44, .4, Math.abs(h)], h > 0 ? 'g' : 'r', {tip: `Công của bước này: $${plusM(z, 3)}$`});
          if (c < .5) w.text([p[0], p[1] - .25, 0], what[i][j].replace('mở ', '').replace('sửa vô', 'vô'), {z: 12, dy: 11, c: tc}); else w.text([p[0], p[1], h > 0 ? h + .05 : .05], plus(z), {w: 700, z: 15, c: z > 0 ? 'g' : z < 0 ? 'r' : 'd', dy: h > 0 ? -9 : -7});
          if (u.sel === `c${i}${j}`) w.line([[-.47, -.29], [.47, -.29], [.47, .29], [-.47, .29], [-.47, -.29]].map(([x, t]) => [p[0] + x, p[1] + t, .05]), 'o', {r: .026});
        };
        tile(n1, a, 0, col); tile(n2, b, 1, i === 0 ? 'g' : i === 1 ? 'r' : 'd');
        if (b === 1) { const e = [X[3], y, 0]; w.ball(e, i ? .1 : .16, i ? 'r' : 'g', {tip: i ? `Quỹ đạo ${i + 1}: 0 điểm` : 'Quỹ đạo 1: được 1 điểm'}); w.text(e, i ? '0 điểm' : '1 điểm', {c: i ? 'r' : 'g', w: 700, a: 'start', dx: 9, z: 12}); }
      });
      // Bước đang chọn được đem so với ai: nối tới từng vật đó.
      if (u.sel && s(3) === 1) { const i = +u.sel[1], j = +u.sel[2], from = [X[j + 1], Y(i), .1], link = p => { w.line(seq(13, t => { const q = w.lerp(from, p, t / 12); q[2] += .55 * Math.sin(Math.PI * t / 12); return q; }), 'o', {r: .018}); w.ball(p, .06, 'o'); };
        if (v.m === 'g') seq(4, q => link([X[3], Y(q), .16])); else if (v.m === 's') seq(4).filter(q => q !== i && (!j || (q < 2) === (i < 2))).forEach(q => link([X[j + 1], Y(q), .1])); else link(j ? [X[1], Y(i), .1] : [X[0], 0, .17]); }
      if (c < .5) [1, 2].forEach(j => { if (s(j) === 1) w.text([X[j], Y(0) + .3, 0], `bước ${j}`, {c: 'd', z: 12, dy: -8}); }); w.hud(200, 291, k < 3 ? 'mỗi làn là một quỹ đạo, quỹ đạo 1 ở xa nhất' : 'cột lên là được cộng, cột xuống là bị trừ', {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) {
    if (k < 3) return 'Bốn làn là bốn quỹ đạo. Chạm vào từng ô để xem ở đó đã làm gì.'; if (!u.sel) return 'Chạm một bước để xem công của nó được tính bằng cách so với ai.';
    const i = +u.sel[1], j = +u.sel[2], f = SPACE.steptree.make(v), z = `$${plusM(f.V[i][j], 3)}$`, R = +(i === 0), head = `Quỹ đạo ${i + 1}, ${f.what[i][j]}: `;
    if (v.m === 'g') return `${head}so điểm cuối của cả bốn quỹ đạo. $(${R}-0{,}25)/0{,}433\\approx${NM(f.V[i][j])}$, bước nào trong quỹ đạo này cũng nhận số đó.`;
    if (v.m === 's') return j ? i < 2 ? `${head}so với quỹ đạo cũng đang ở đúng file. $(${R}-0{,}5)/0{,}5=${NM(f.V[i][j])}$.` : `${head}hai quỹ đạo nhầm file đều được 0 điểm, không ai hơn ai nên công là 0.` : `${head}so với cả bốn quỹ đạo cùng đứng ở đề, dựa trên điểm nhận về sau đó. Công là ${z}.`;
    return j ? `${head}$${R}-${i < 2 ? '0{,}5' : '0'}=${NM(f.V[i][j])}$. Điểm nhận được trừ giá trị chỗ vừa đứng.` : `${head}$0{,}9\\times${i < 2 ? '0{,}5' : '0'}-0{,}225=${NM(f.V[i][j], 3)}$. Giá trị chỗ mới trừ giá trị của đề.`;
  },
  press(id, {u}) { u.sel = u.sel === id ? null : id; }
};

}

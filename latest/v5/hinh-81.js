{ const K = ANIM_V5.kit;
/* Attention, head, RoPE, khối Transformer, KV cache, nhãn SFT và context dài. */
const {N, NM, pc, mix, sum, seq, clamp, trail} = K;
const ease = x => { const a = clamp(x, 0, 1); return a * a * (3 - 2 * a); };
const part = (x, a, b) => ease((x - a) / (b - a)); // phần việc nằm giữa a và b của một bước
const hop = (w, a, b, x, up) => { const p = w.lerp(a, b, x); return [p[0], p[1], p[2] + up * 4 * x * (1 - x)]; };

/* Hàng trước hỏi, cột mảnh là điểm, cột xanh là trọng số, phía sau là value. */
SPACE.attn = {
  view: ({x}) => { const t = ease(x / 3); return {at: [mix(-.5, .08, t), mix(-.45, .35, t), mix(.3, .25, t)], span: mix(3.7, 4.75, t), yaw: -11, pitch: mix(33, 40, t), floor: 0}; },
  own: () => ({sc: [.5, 2, 1, 1.5]}),
  make(v, u) {
    const W = ['con', 'mèo', 'nhỏ', 'ngủ'], ok = W.map((_, i) => v.m === 'f' || i <= 2), e = K.soft(u.sc.map((a, i) => ok[i] ? a : -1e3)), V = [[.9, .2, .4], [.3, 1, .6], [.5, .5, .2], [.2, .4, 1]], X = i => -2 + i * .98, D = d => 1.36 + d * .46, Z = a => .16 + a * .42;
    return {draw(w, s, {k}) {
      W.forEach((a, i) => { w.box([X(i), -.75, .08], [.78, .44, .16], i === 2 ? 'o' : 's3', {tip: i === 2 ? 'Từ đang hỏi: nó phát ra query' : `Từ “${a}” chìa ra một key để được hỏi`}); w.text([X(i), -.98, .06], a, {w: 700, dy: 9, c: i === 2 ? 'o' : 't'}); });
      if (s(1)) W.forEach((a, i) => {
        const cut = ok[i] ? 0 : s(2), h = Z(u.sc[i]), top = [X(i), -.12, h], from = [X(2), -.75, .2], gone = 1 - .82 * cut;
        w.line(seq(15, j => hop(w, from, top, j / 14 * s(1), .22 + .14 * Math.abs(i - 2))), 'o', {r: .012, o: gone * (1 - .55 * s(3))});
        w.rod([X(i), -.12, 0], [X(i), -.12, Math.max(.01, h * s(1))], .035, cut ? 'r' : 'd', {o: gone});
        if (s(1) > .9) { w.grip('s' + i, top, {r: .085, c: cut > .5 ? 'r' : 'o', move: 'z', label: `Điểm của từ ${a}`, val: N(u.sc[i], 1), tip: cut > .5 ? 'Bị che: điểm nào cũng thành $-\\infty$' : `Điểm query và key: $${NM(u.sc[i], 1)}$`}); if (s(3) < .5) w.text(top, cut > .5 ? '−∞' : N(u.sc[i], 1), {w: 700, dy: -15, c: cut > .5 ? 'r' : 't'}); }
      });
      if (v.m !== 'f' && s(2)) w.box([X(2.5), -.42, mix(2.4, .62, s(2))], [.035, 1.05, 1.24], 'r', {o: .3 * s(2), tip: 'Mặt nạ: từ “nhỏ” không được nhìn sang bên phải'});
      if (s(3)) W.forEach((a, i) => { const h = Math.max(.012, e[i] * 1.35 * s(3)); w.box([X(i), .5, h / 2], [.5, .4, h], 'b', {tip: `Trọng số của “${a}”: $${NM(e[i])}$`}); w.text([X(i), .5, h], N(e[i]), {w: 700, c: 'b', dy: -8, o: s(3)}); });
      if (s(3) > .5) { const base = seq(3, () => 0); W.forEach((a, i) => V[i].forEach((x, d) => {
        const h = x * .85, g = Math.max(.004, h * e[i]), a0 = part(s(4), .1 * i, .55 + .14 * i); w.box([X(i), D(d), h / 2], [.46, .36, h], 's3', {o: .75 * part(s(3), .5, 1), tip: `Value của “${a}”, tọa độ ${d + 1}: $${NM(x, 1)}$ (số minh họa)`});
        if (s(4) && e[i] > .001) { const to = [2.25, D(d), base[d] + g / 2]; w.box(hop(w, [X(i), D(d), g / 2], to, a0, .55), [.47, .37, g], 'g', {tip: `“${a}” góp $${NM(e[i])}\\times${NM(x, 1)}=${NM(e[i] * x)}$`}); base[d] += g; }
      })); }
      if (s(4)) w.text([2.25, D(1), .85], 'ngữ cảnh', {w: 700, c: 'g', dy: -12, o: s(4)});
      w.hud(200, 293, ['chữ cam đang hỏi, ba chữ còn lại chờ được hỏi', 'chấm cam: điểm số, kéo lên xuống được', 'chấm cam: điểm số, kéo lên xuống được', 'cột xanh: trọng số, cộng lại luôn bằng 1', 'mỗi value co lại theo trọng số rồi chồng lên nhau'][k], {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) {
    if (k < 1) return 'Phía trước là bốn từ. Query sắp đi từ “nhỏ” tới từng từ.'; if (k < 3) return 'Nắm một chấm cam để cho từ đó thêm điểm hay bớt điểm.';
    const W = ['con', 'mèo', 'nhỏ', 'ngủ'], e = K.soft(u.sc.map((a, i) => v.m === 'f' || i < 3 ? a : -1e3)), j = e.indexOf(Math.max(...e)); return `“${W[j]}” đang nặng nhất, $${NM(e[j])}$. ${v.m === 'f' ? 'Nâng điểm một từ thì ba từ kia phải nhường bớt.' : 'Thử nâng điểm của “ngủ”: đã bị che thì nâng bao nhiêu cũng vẫn là 0.'}`;
  },
  grab: Object.fromEntries(seq(4, i => ['s' + i, (p, {u}) => { u.sc[i] = clamp(Math.round((p[2] - .16) / .42 * 10) / 10, 0, 3); }]))
};

/* Bốn chiều theo chiều ngang, hai key xếp trước sau, độ cao là phần góp vào điểm. */
SPACE.heads = {
  view: ({x}) => { const t = ease((x - 1) / 2); return {at: [mix(.55, .02, t), 0, .25], span: mix(4.9, 5.85, t), yaw: -9, pitch: 38, floor: 0}; },
  own: () => ({q: [1, 0, 0, 2]}),
  make(v, u) {
    const q = u.q, ks = [[2, 1, 3, 1], [0, 0, 0, 3]], nm = ['k', 'k′'], A = ks.map(k => k.map((x, i) => x * q[i])), h1 = A.map(r => r[0] + r[1]), h2 = A.map(r => r[2] + r[3]), all = A.map(sum), U = Math.min(.2, 1.3 / Math.max(...all, 1)), tex = ['$k$', '$k^{\\prime}$'];
    const pick = r => r[0] === r[1] ? 'hòa' : `chọn ${tex[r[1] > r[0] ? 1 : 0]}`, Y = [0, 1.15], TX = (m, j) => m ? 2.35 + .8 * j : -2.45 - .65 * j;
    return {
      caps: [`Query là $(${q.join(',')})$, đi cùng hai key bốn chiều.`, `Một head lớn cộng tất cả lại: ${all[0]} và ${all[1]}, nên ${all[0] === all[1] ? 'không nghiêng về bên nào' : `nghiêng về ${tex[all[1] > all[0] ? 1 : 0]}`}.`, 'Giờ cắt đôi: head 1 dùng hai số đầu, head 2 dùng hai số sau.', `Head 1 thấy ${h1[0]} so với ${h1[1]} nên ${pick(h1)}. Head 2 thấy ${h2[0]} so với ${h2[1]} nên ${pick(h2)}.`],
      draw(w, s) {
        const g = .55 * s(2), X = i => (i - 1.5) * .72 + (i < 2 ? -g : g), c = i => s(2) > .5 ? i < 2 ? 'b' : 'o' : 'p', S = .2, cell = (x, y, a, col, tip) => w.box([x, y, .03 + a * S / 2], [.6, .56, .06 + a * S], col, {tip});
        q.forEach((a, i) => { cell(X(i), -1.2, a, s(2) > .5 ? c(i) : 'g', `Query, chiều ${i + 1}: ${a}`); w.text([X(i), -1.48, .03], a, {w: 700, dy: 9}); w.grip('q' + i, [X(i), -1.2, .12 + a * S], {r: .09, c: 'g', move: 'z', label: `Số thứ ${i + 1} của query`, val: a}); });
        ks.forEach((r, j) => r.forEach((a, i) => { cell(X(i), Y[j], a, 's3', `Key ${tex[j]}, chiều ${i + 1}: ${a}`); if (!(s(2) > .5 && s(3) < .5 && A[j][i])) w.text([X(i), Y[j], .06 + a * S], a, {w: 700, dy: -4, z: 13}); }));
        ['q', 'k', 'k′'].forEach((n, j) => w.text([X(0) - .55, [-1.2, ...Y][j], .05], n, {w: 700, z: 16, c: j ? 't' : 'g', o: j ? 1 - s(3) : 1}));
        if (s(2)) w.sheet([0, -1.6, 0], [0, 3.2, 0], [0, 0, .95 * s(2)], 'd', {o: .16});
        // Các khối tích bay ra chồng thành tháp, quay về khi cắt đôi, rồi bay về hai phía.
        if (s(1)) A.forEach((r, j) => { let z1 = 0; const zz = [0, 0]; r.forEach((a, i) => {
          if (!a) return; const h = a * U, hd = i < 2 ? 0 : 1, home = [X(i), Y[j], .08 + ks[j][i] * S + h / 2], one = [TX(1, j), Y[j], z1 + h / 2], two = [TX(hd, j), Y[j], zz[hd] + h / 2]; z1 += h; zz[hd] += h;
          const p = s(3) ? hop(w, home, two, s(3), .5) : s(2) ? hop(w, one, home, s(2), .5) : hop(w, home, one, s(1), .5); w.box(p, [.52, .52, h * .96], c(i), {tip: `Chiều ${i + 1}: $${q[i]}\\times${ks[j][i]}=${a}$`}); }); });
        if (s(1) && s(2) < .5) { const o = clamp(s(1) * 2 - 1, 0, 1) * (1 - 2 * s(2)); all.forEach((a, j) => w.text([TX(1, j), Y[j], a * U], a, {w: 700, z: 17, dy: -9, dx: j ? 8 : -8, o, c: a > all[1 - j] ? 'g' : 't'})); w.text([2.55, -.62, 0], 'một head', {c: 'd', o}); }
        if (s(2) > .5) { const o = 2 * s(2) - 1; w.text([-2.65, -.62, 0], 'head 1', {c: 'b', w: 700, o}); w.text([2.55, -.62, 0], 'head 2', {c: 'o', w: 700, dx: 12, o}); }
        if (s(3)) [h1, h2].forEach((r, m) => r.forEach((a, j) => { const x = TX(m, j), win = a > r[1 - j]; w.text([x, Y[j], a * U], `${nm[j]}: ${a}`, {w: 700, z: 15, dy: -9, dx: (m ? 1 : -1) * (j ? 8 : -12), o: clamp(s(3) * 2 - 1, 0, 1), c: win ? 'g' : 't'}); if (win && s(3) > .8) w.ring([x, Y[j], .02], .46, [0, 0, 1], 'g', {r: .03}); }));
      }};
  },
  say({k, u}) {
    if (k < 3) return 'Kéo các cột của q lên xuống: đổi câu hỏi thì điểm cũng đổi.';
    const [a, b, c, d] = u.q, h1 = Math.sign(2 * a + b), h2 = Math.sign(3 * c - 2 * d), one = 2 * a + b + 3 * c - 2 * d;
    return h1 * h2 < 0 && one ? `Head lớn chỉ giữ lại ${one > 0 ? '$k$' : '$k^{\\prime}$'}. Tách đôi thì key kia vẫn có head chọn nó.` : 'Lúc này hai head không cãi nhau. Thử tìm một query để mỗi head chọn một key.';
  },
  grab: Object.fromEntries(seq(4, i => ['q' + i, (p, {u}) => { u.q[i] = clamp(Math.round((p[2] - .12) / .2), 0, 3); }]))
};

/* Vị trí trong câu là chiều sâu, nên mỗi kim vẽ ra một lò xo. */
SPACE.rope = {
  view: {at: [.05, 1.1, -.3], span: 5, yaw: -24, pitch: 33, floor: -.98},
  own: () => ({at: 0}),
  make(v, u) {
    const d = +v.d, W = [.5, .1], sh = [0, 2, 4, 6, 8], R = .74, Y = p => p * .185, C = [-1.22, 1.22], P = (i, p, y = Y(p)) => [C[i] + R * Math.sin(W[i] * p), y, R * Math.cos(W[i] * p)];
    return {draw(w, s) {
      const k = K.stage(sh.map(z => [z]), s)[0], F = -.32; u.at = k;
      w.rod([0, Y(0), -.95], [0, Y(22.4), -.95], .014, 'd'); seq(12, i => w.rod([-.06, Y(i * 2), -.95], [.06, Y(i * 2), -.95], .009, 'd')); w.text([0, Y(22.4), -.95], 'vị trí', {c: 'd', dx: 22, dy: -4});
      [0, 1].forEach(i => {
        w.rod([C[i], F, 0], [C[i], Y(22), 0], .012, 'd', {o: .6}); w.line(seq(89, j => P(i, j / 4)), 'l', {r: .02}); seq(23, p => w.ball(P(i, p), .032, 'd', {tip: `Token ở vị trí ${p}: kim ${i ? 'chậm' : 'nhanh'} đã quay $${NM(W[i] * p, 1)}$ rad`}));
        w.disc([C[i], F, 0], R + .07, [0, -1, 0], 's3', {o: .5}); w.ring([C[i], F, 0], R + .07, [0, -1, 0], 'd', {r: .012});
        w.skin((a, r) => { const t = W[i] * (k + d * a); return [C[i] + r * .46 * Math.sin(t), F - .02, r * .46 * Math.cos(t)]; }, {n: [Math.max(8, Math.ceil(W[i] * d * 8)), 1], wire: 0, c: 'p', o: .55});
        [[k, 'b', 'trước'], [k + d, 'o', 'sau']].forEach(([p, c, n], j) => { const y = F - .035 - j * .015, q = P(i, p), f = P(i, p, y); w.arrow([C[i], y, 0], f, c, {r: .032, tip: `Kim của token ${n}: $${NM(W[i] * p)}$ rad`}); w.rod([C[i], Y(p), 0], q, .022, c); w.ball(q, .075, c, {tip: `Token ${n}, vị trí $${NM(p, 1)}$`}); w.dash(f, q, c, {r: .007, o: .6, gap: .12}); w.rod([0, Y(p), -.95], [C[i], Y(p), 0], .006, c, {o: .5}); });
        w.text([C[i], F, -R - .1], i ? 'kim chậm' : 'kim nhanh', {w: 700, dy: 12});
      });
      w.ball([0, Y(k), -.95], .085, 'b', {tip: 'Token trước'}); w.grip('far', [0, Y(k + d), -.95], {r: .1, c: 'o', move: 'y', label: 'Token sau', val: `cách ${d} vị trí`, tip: `Token sau, cách ${d} vị trí`});
      w.hud(200, 292, 'xanh: token trước · cam: token sau · tím: góc giữa hai kim', {c: 'd', z: 12});
    }};
  },
  grab: {far(p, {u, set}) { set('d', p[1] / .185 - u.at); }}
};

/* Mỗi kim đi dọc văn bản và để lại vết. Vạch xanh là chỗ huấn luyện dừng lại. */
SPACE.clocks = {
  view: {at: [.04, 1.12, -.25], span: 4.8, yaw: -13, pitch: 38, floor: -.6},
  own: () => ({L: 1000}),
  make(v, u) {
    const f = [1, .1, .01, .001], m = {0: [1, 1, 1, 1], p: [.25, .25, .25, .25], n: [1, .63, .397, .25], y: [1, .611, .264, .25]}[v.m], L0 = [0, 500, 1000, 2000, 3000, 4000], T = 2 * Math.PI, L = u.L, X = i => -1.83 + i * 1.18, Y = l => l / 4000 * 3.3, R = .44, seen = f.map(a => Math.min(a * L, T)), out = (i, a) => a > f[i] * L + .001 && a % T > seen[i] + .001;
    return {
      caps: L0.map(l => { const a = f[3] * l * m[3]; return l ? `Ở token ${l}, kim chậm nhất đã quay được $${NM(a)}$ rad${out(3, a) ? ', đã ra ngoài vùng từng học.' : '.'}` : `Vùng xanh là những góc đã gặp khi huấn luyện ở ${L} token.`; }),
      draw(w, s) {
        const l = K.stage(L0.map(z => [z]), s)[0];
        w.sheet([-2.4, -.1, -.57], [4.75, 0, 0], [0, Y(L) + .1, 0], 'g', {o: .22}); w.sheet([-2.4, Y(L), -.57], [4.75, 0, 0], [0, Y(4000) - Y(L) + .05, 0], 's3', {o: .5});
        w.rod([-2.4, Y(L), -.56], [2.35, Y(L), -.56], .02, 'g'); w.grip('train', [2.35, Y(L), -.56], {r: .1, c: 'g', move: 'y', label: 'Độ dài văn bản khi huấn luyện', val: `${L} token`, tip: `Huấn luyện dừng ở ${L} token`}); w.text([2.35, Y(L), -.56], `học tới ${L}`, {c: 'g', w: 700, dy: L > 3200 ? 18 : -17, dx: -8, z: 12});
        f.forEach((a, i) => {
          const t = a * m[i], ang = t * l, bad = out(i, ang), p = z => [X(i) + R * Math.sin(t * z), Y(z), R * Math.cos(t * z)], turns = t * 4000 / T, c = [X(i), Y(l), 0];
          w.rod([X(i), 0, 0], [X(i), Y(4000), 0], .01, 'd', {o: .6});
          if (l > 1) { if (turns > 12) w.skin((q, r) => [X(i) + R * Math.sin(q * T), Y(l * r), R * Math.cos(q * T)], {n: [36, 6], wire: 0, c: 'g', o: .32}); else { const n = Math.max(4, Math.ceil(t * l / .22), Math.ceil(l / 160)); seq(n, j => { const z0 = l * j / n, z1 = l * (j + 1) / n; w.rod(p(z0), p(z1), .024, out(i, t * (z0 + z1) / 2) ? 'r' : 'g'); }); } }
          w.disc(c, R, [0, -1, 0], 's3', {o: .8}); w.ring(c, R, [0, -1, 0], 'd', {r: .01, m: 32});
          w.skin((q, r) => [X(i) + r * R * Math.sin(q * seen[i]), Y(l) - .03, r * R * Math.cos(q * seen[i])], {n: [32, 1], wire: 0, c: 'g', o: .7});
          w.arrow([X(i), Y(l) - .07, 0], [X(i) + (R - .02) * Math.sin(ang), Y(l) - .07, (R - .02) * Math.cos(ang)], bad ? 'r' : 'o', {r: .03, tip: `Kim ${i + 1} đã quay $${NM(ang, 1)}$ rad${bad ? ', góc này chưa từng gặp' : ''}`});
          w.text([X(i), -.12, -.57], 'kim ' + (i + 1), {w: 700, dy: 10}); if (v.m !== '0') w.text([X(i), -.12, -.57], '× ' + N(m[i]), {c: 'd', dy: 25});
        });
        w.hud(215, 20, v.m === '0' ? 'càng xa bạn là càng sâu vào văn bản' : '× là tốc độ còn lại sau khi chỉnh', {c: 'd', z: 12});
      }};
  },
  say({u, x}) { const L0 = [0, 500, 1000, 2000, 3000, 4000], i = Math.min(4, Math.floor(x)), l = mix(L0[i], L0[i + 1], clamp(x - i, 0, 1)); return l <= u.L ? 'Kéo vạch xanh trên sàn để đổi độ dài văn bản lúc huấn luyện.' : 'Đã đi quá vạch huấn luyện. Vết đỏ, nếu có, là góc kim chưa gặp bao giờ.'; },
  grab: {train(p, {u}) { u.L = clamp(Math.round(p[1] / 3.3 * 16) * 250, 250, 4000); }}
};

/* Bốn token chạy song song. Attention là cây cầu bắc ngang, FFN là buồng riêng của từng token. */
SPACE.block = {
  view: {at: [0, .05, .45], span: 5.3, yaw: -17, pitch: 32, floor: -.2},
  own: () => ({a: 1, f: 1}),
  make(v, u) {
    const Y = [-1.2, -.4, .4, 1.2], X1 = -1.75, P1 = -.55, X2 = .85, P2 = 1.95, B = .3, ha = .3 * u.a, hf = .3 * u.f, up = 1.02, sz = [.36, .36], top = .04 + B;
    return {draw(w, s) {
      const x = s(4) ? s(4) < .6 ? P2 : mix(P2, 2.65, part(s(4), .6, 1)) : mix(mix(mix(-2.75, X1 + .5, s(1)), P1, part(s(2), 0, .8)), P2, s(3)), on2 = s(2) > .92, on4 = s(4) > .55;
      Y.forEach((y, j) => {
        const o = j ? .5 : 1; w.rod([-3, y, 0], [3, y, 0], .03, 'b', {o: j ? .45 : 1, tip: 'Dòng chính: không ai được xóa, chỉ được cộng thêm'});
        w.box([X1, y, .58], [.5, .5, .12], 's3', {o: j ? .8 : 1, tip: 'Norm: đưa các số về cùng cỡ trước khi vào nhánh'}); w.box([X2, y, .58], [.5, .5, .12], 's3', {o: j ? .8 : 1, tip: 'Norm thứ hai, nằm trước FFN'});
        w.box([X2, y, up + .03 + .25 * u.f], [.62, .5, .06 + .5 * u.f], 'g', {o: j ? .72 : .95, tip: 'FFN: mỗi token một buồng, không nhìn sang nhau'});
        [[X1, P1, 'o', 1, 2], [X2, P2, 'g', 3, 4]].forEach(([a, b, c, p, q]) => {
          if (s(p)) w.rod([a, y, .03], [a, y, mix(.03, up, s(p))], .022, c, {o});
          if (s(q)) { const r = part(s(q), 0, .45), t = part(s(q), .4, .9); w.rod([a + .3, y, 1.2], [mix(a + .3, b, r), y, 1.2], .022, c, {o}); if (t) w.rod([b, y, 1.2], [b, y, mix(1.2, .55, t)], .022, c, {o}); }
          w.ring([b, y, 0], .2, [1, 0, 0], c, {r: .02, m: 24, o});
        });
        // Vector là chồng gạch: xanh là đầu vào, cam và xanh lá là phần được cộng.
        const drop = (a, b, u0, h, c, z) => { const r = part(u0, 0, .45), t = part(u0, .4, .9); w.box([mix(a + .3, b, r), y, mix(1.2, z + h / 2, t * t)], [...sz, h], c); };
        w.box([x, y, .04 + B / 2], [...sz, B], 'b', {tip: 'Đầu vào, vẫn còn nguyên'});
        if (s(1) && s(1) < .98) w.box([X1, y, mix(.2, up + .2, s(1))], [.26, .26, .2], 'b', {o: .8});
        if (s(3) && s(3) < .98) w.box([X2, y, mix(.2, up + .2, s(3))], [.26, .26, .2 + .1 * u.a], 'b', {o: .8});
        if (ha > .004) { if (on2) w.box([x, y, top + ha / 2], [...sz, ha], 'o', {tip: 'Phần attention cộng thêm'}); else if (s(2)) drop(X1, P1, s(2), ha, 'o', top); }
        if (hf > .004) { if (on4) w.box([x, y, top + ha + hf / 2], [...sz, hf], 'g', {tip: 'Phần FFN cộng thêm'}); else if (s(4)) drop(X2, P2, s(4) / .6, hf, 'g', top + ha); }
      });
      w.box([X1, 0, up + .03 + .25 * u.a], [.62, 2.95, .06 + .5 * u.a], 'o', {o: .9, tip: 'Attention: chỗ duy nhất các token đọc được của nhau'});
      const t0 = up + .06 + .5 * u.a; if (s(1) > .6 && u.a > .05) Y.slice(1).forEach(y => { const e = part(s(1), .6, 1); w.line(seq(11, i => hop(w, [X1, y, t0], [X1, Y[0], t0], i / 10 * e, .1 + .16 * (y - Y[0]))), 's3', {r: .024}); });
      w.grip('att', [X1, Y[0] - .12, t0], {r: .1, c: 'o', move: 'z', label: 'Độ mạnh nhánh attention', val: pc(u.a), tip: `Nhánh attention đang mở $${NM(100 * u.a, 0)}\\%$`}); w.grip('ffn', [X2, Y[0] - .12, up + .06 + .5 * u.f], {r: .1, c: 'g', move: 'z', label: 'Độ mạnh nhánh FFN', val: pc(u.f), tip: `Nhánh FFN đang mở $${NM(100 * u.f, 0)}\\%$`});
      w.text([X1, Y[0] - .3, .58], 'attention', {w: 700, c: 'o', dy: 34}); w.text([X2, Y[0] - .3, .58], 'FFN', {w: 700, c: 'g', dy: 34}); w.text([-2.9, Y[0], 0], 'vào', {c: 'd', dy: 18}); w.text([2.9, Y[0], 0], 'ra', {c: 'd', dy: 18});
    }};
  },
  say({k, u}) { const add = [u.a > .02 && 'gạch cam của attention', u.f > .02 && 'gạch xanh lá của FFN'].filter(Boolean); return k < 4 ? 'Bốn đường là bốn token. Kéo chấm trên mỗi nhánh để vặn nhánh đó mạnh hay yếu.' : `Đầu ra gồm gạch xanh dương của đầu vào${add.length ? ', cộng ' + add.join(' và ') : ', và không có gì thêm'}.`; },
  grab: {att(p, {u}) { u.a = clamp(Math.round((p[2] - 1.08) / .5 * 10) / 10, 0, 1); }, ffn(p, {u}) { u.f = clamp(Math.round((p[2] - 1.08) / .5 * 10) / 10, 0, 1); }}
};

/* Thời gian đi xa dần. Mỗi viên cam là một lần tính, chép sang chồng gạch bên phải. */
SPACE.kvcache = {
  view: ({k, u}) => { const n = k === 5 ? u.n : 6, z = (n - 6) / 4; return {at: [mix(1.58, 2.4, z), mix(.95, 1.55, z), mix(.1, .45, z)], span: mix(4.3, 6.4, z), yaw: -15, pitch: 43, floor: 0}; },
  own: () => ({n: 6}),
  make(v, u) {
    const on = v.m === 'on', S = .47, X = j => j * S, Y = i => i * S;
    return {draw(w, s, {k}) {
      const end = k === 5 && s(5) >= 1, n = k === 5 ? u.n : 6, x0 = X(n) + .25, slot = c => [x0 + (c % 3) * .3, Y(1) + (Math.floor(c / 3) % 2) * .3, .1 + Math.floor(c / 6) * .2]; let c = 0;
      seq(n, i => w.box([X(i), -.5, .02], [.4, .3, .04], 's3', {tip: `Vị trí ${i + 1} trong câu`}));
      for (let i = 0; i <= (end ? n - 1 : k); i++) {
        w.text([-.5, Y(i), 0], i + 1, {c: i === k ? 't' : 'd', w: i === k ? 700 : 500, z: 12});
        for (let j = 0; j <= i; j++) {
          const nw = !on || j === i, a = i === k ? part(s(k) * (i + 1.6), j * .8, j * .8 + 1.2) : 1; if (a <= 0) continue;
          const h = nw ? .3 : .09; w.box([X(j), Y(i), h * a / 2], [.4, .38, h * a], nw ? 'o' : 'g', {o: i > 5 ? .8 : 1, tip: nw ? `Bước ${i + 1}: tính vị trí ${j + 1}` : `Bước ${i + 1}: đọc lại vị trí ${j + 1} từ cache`});
          if (nw) { const q = slot(c++); w.box(a < 1 ? hop(w, [X(j), Y(i), .3], q, a, .8) : q, [.27, .27, .18], 'o', {tip: 'Một lần tính một vị trí'}); }
        }
        if (on && i === k && i && s(k) > .4) seq(i, j => w.line(seq(9, q => hop(w, [X(j), Y(i), .1], [X(i), Y(i), .3], q / 8 * part(s(k), .4, 1), .12 + .05 * (i - j))), 'g', {r: .011, o: .75}));
      }
      w.text([-.5, -.5, 0], 'bước', {c: 'd', z: 12}); w.text([X((n - 1) / 2), -.72, 0], 'vị trí trong câu', {c: 'd', dy: 9, z: 12}); w.text([x0 + .3, Y(1) - .2, 0], `đã tính ${c}`, {w: 700, c: 'o', dy: 16});
      if (end) w.grip('n', [X(n - 1), Y(n - 1), .42], {r: .11, c: 'b', move: 'y', label: 'Kéo để câu dài thêm', val: `${n} token`, tip: `Câu dài ${n} token`});
      w.hud(217, 20, on ? 'cam: tính mới · xanh: đọc lại từ cache' : 'cam: phải tính lại từ đầu', {c: 'd', z: 12});
    }};
  },
  say({k, u, v}) { const n = u.n; return k < 5 ? 'Mỗi viên cam rơi sang chồng gạch bên phải là một lần phải tính.' : `Câu dài ${n} token: ${v.m === 'on' ? `có cache chỉ tính ${n} lần` : `không cache phải tính ${n * (n + 1) / 2} lần`}. Kéo chấm xanh ra xa để câu dài thêm.`; },
  grab: {n(p, {u}) { u.n = clamp(Math.round(p[1] / .47) + 1, 6, 10); }}
};

/* Hàng trước là chữ mô hình đọc, hàng sau là chữ nó phải đoán, cột là loss. */
SPACE.shift = {
  view: ({x}) => { const t = ease(x / 2); return {at: [.12, mix(-.45, .06, t), mix(.1, .32, t)], span: 4.7, yaw: -9, pitch: 36, floor: 0}; },
  own: () => ({l: [1.6, 1, .5, .8, 1.3]}),
  make(v, u) {
    const W = ['Hỏi:', '2+2', 'Đáp:', 'bằng', '4', '<hết>'], X = i => (i - 2.5) * .88, A = -.75, B = .55, C = 1.12;
    return {draw(w, s, {k}) {
      W.forEach((a, i) => { w.box([X(i), A, .1], [.82, .5, .2], i > 2 ? 'b' : 's3', {tip: `Mô hình đọc “${a}”, thuộc ${i > 2 ? 'câu trả lời' : 'prompt'}`}); w.text([X(i), A - .02, .2], a, {w: 700, z: 13}); });
      const rise = part(s(2), 0, .45), lid = part(s(2), .5, 1);
      if (s(1)) W.slice(1).forEach((a, i) => {
        const pr = i < 2, q = hop(w, [X(i + 1), A, .3], [X(i), B, .1], part(s(1), .05 * i, .75 + .05 * i), .75), gray = pr && lid > .5, h = Math.max(.03, u.l[i] * .62);
        w.box(q, [.82, .5, .2], gray ? 's3' : pr ? 'd' : 'g', {o: pr ? 1 - .45 * lid : 1, tip: `Sau “${W[i]}”, nhãn là “${a}”${gray ? '. Thuộc prompt nên không tính loss' : ''}`}); w.text([q[0], q[1] - .02, q[2] + .1], a, {w: 700, z: 13, o: pr ? 1 - .5 * lid : 1});
        if (s(1) > .9) w.arrow([X(i), A + .28, .06], [X(i), B - .3, .06], 'd', {r: .016, o: pr ? 1 - .6 * lid : 1});
        if (rise) {
          w.box([X(i), C, h * rise / 2], [.42, .3, h * rise], gray ? 'd' : 'o', {o: pr ? mix(1, .22, lid) : 1, tip: gray ? 'Loss ở đây bị nhân với 0' : `Loss tại đây: $${NM(u.l[i], 1)}$`});
          if (pr && lid) w.box([X(i), (B + C) / 2, mix(2, h + .12, lid)], [.86, 1.15, .05], 'd', {o: .5 * lid, tip: 'Mặt nạ loss'});
          if (s(2) > .95) w.grip('l' + i, [X(i), C, h + (pr ? .2 : .06)], {r: .085, c: pr ? 'd' : 'o', move: 'z', label: `Loss khi đoán ${a}`, val: N(u.l[i], 1), tip: `Loss khi đoán “${a}”: $${NM(u.l[i], 1)}$`});
        }
      });
      w.text([X(5) + .45, A, .1], 'đọc', {c: 'd', a: 'start', dx: 2, z: 12}); if (s(1)) w.text([X(4) + .45, B, .1], 'đoán', {c: 'd', a: 'start', dx: 4, z: 12, o: s(1)});
      if (s(3)) w.hud(200, 290, `loss = trung bình 3 cột cam = ${N(sum(u.l.slice(2)) / 3)}`, {w: 700, c: 'o', o: s(3)}); else if (k === 2 && rise) w.hud(200, 290, 'cột càng cao là đoán càng sai', {c: 'd', z: 12, o: rise});
    }};
  },
  say({k, u}) { const m = NM(sum(u.l.slice(2)) / 3); return k < 1 ? 'Mô hình đọc từ trái sang phải, mỗi ô phải đoán ô kế tiếp.' : k < 2 ? 'Hàng sau là chính câu ấy, nhích sang trái một ô.' : k < 3 ? 'Kéo thử các cột: cao là đoán sai nhiều, thấp là đoán đúng. Độ cao lúc đầu là số minh họa.' : `Loss là $${m}$. Kéo cột xám thì số này đứng yên, kéo cột cam thì nó đổi ngay.`; },
  grab: Object.fromEntries(seq(5, i => ['l' + i, (p, {u}) => { u.l[i] = clamp(Math.round((p[2] - (i < 2 ? .2 : .06)) / .62 * 10) / 10, 0, 2.4); }]))
};

/* Ngang là chỗ giấu câu, sâu là độ dài văn bản, cao là tỉ lệ tìm đúng. */
SPACE.sepctx = {
  view: {at: [.12, 1, .5], span: 4.7, yaw: -19, pitch: 34, floor: -.03},
  own: () => ({L: 3}),
  make(v, u) {
    const acc = [.92, .8, .66, .6, .63, .76, .9], L = u.L, name = ['ngắn', 'vừa', 'dài', 'rất dài'], A = (i, l = L) => 1 - (1 - acc[i]) * l / 3, r2 = a => Math.round(a * 100) / 100, X = i => (i - 3) * .62, Y = l => (l - 1) * .78, H = 1.5, y = Y(L), S = (x, z) => { const a = clamp(x / .62 + 3, 0, 6), i = Math.min(5, Math.floor(a)), l = z / .78 + 1; return H * mix(A(i, l), A(i + 1, l), ease(a - i)); };
    return {
      caps: ['Ta giấu một câu cần tìm vào một văn bản dài.', ...acc.map((a, i) => `Câu nằm ở vị trí $${NM(i / 6 * 100, 0)}\\%$ của văn bản: mô hình tìm đúng $${NM(100 * r2(A(i)), 0)}\\%$ số lần.`)],
      draw(w, s, {k}) {
        seq(4, j => { if (j + 1 !== L) w.box([0, Y(j + 1), 0], [4.3, .3, .03], 'l', {o: .7, tip: `Một văn bản ${name[j]}`}); });
        w.box([0, y, .02], [4.35, .56, .05], 's3', {tip: 'Văn bản đang đọc'}); seq(3, r => seq(14, c => w.rod([-2.08 + c * .3, y - .16 + r * .16, .05], [-1.86 + c * .3 + .05 * ((c * 7 + r * 3) % 2), y - .16 + r * .16, .05], .013, 'd', {o: .55})));
        acc.forEach((a, i) => { const q = s(i + 1); if (!q) return; const h = A(i) * H * q, now = i === k - 1; w.box([X(i), y + .12, h / 2], [.34, .22, h], now ? 'o' : 'b', {tip: `Câu ở $${NM(i / 6 * 100, 0)}\\%$ văn bản: tìm đúng $${NM(100 * r2(A(i)), 0)}\\%$`}); if (now || k === 7 && i === 3) w.text([X(i), y + .12, h], pc(r2(A(i))), {w: 700, dy: -9, c: now ? 'o' : 'b'}); });
        const nx = k ? mix(X(Math.max(0, k - 2)), X(k - 1), s(k)) : X(0), nz = k ? k === 1 ? mix(.75, .14, s(1)) : .14 : .75; w.box([nx, y - .2, nz], [.32, .12, .17], 'o', {tip: 'Câu cần tìm'}); if (!k) w.text([nx, y - .2, .84], 'câu cần tìm', {c: 'o', w: 700, dy: -9});
        if (k === 7 && s(7) > .3) w.surf(S, {x: [-1.86, 1.86], y: [0, Y(4)], n: [36, 18], c: 'r', c2: 'g', lo: .65, hi: 1.45, o: .42 * part(s(7), .3, 1)});
        w.grip('len', [-2.42, y, .06], {r: .1, c: 'b', move: 'y', label: 'Độ dài văn bản', val: name[L - 1], tip: 'Kéo để đổi độ dài văn bản'});
        w.text([X(0), y - .34, 0], 'đầu văn bản', {c: 'd', dy: 9, z: 12}); w.text([X(6), y - .34, 0], 'cuối', {c: 'd', dy: 9, z: 12}); w.text([2.3, Y(1), 0], 'ngắn', {c: 'd', a: 'start', z: 12}); w.text([2.3, Y(4), 0], 'rất dài', {c: 'd', a: 'start', z: 12});
        w.hud(217, 20, 'số liệu minh họa, không phải kết quả đo', {c: 'd', z: 12});
      }};
  },
  say({k, u}) { return k < 7 ? 'Kéo chấm xanh ra xa để thử cùng câu ấy trong một văn bản dài hơn.' : u.L < 2 ? 'Văn bản ngắn thì giấu ở đâu cũng khá dễ tìm.' : 'Mặt cong là mọi vị trí và mọi độ dài. Đi càng xa, chỗ giữa càng lõm.'; },
  grab: {len(p, {u}) { u.L = clamp(Math.round(p[1] / .78) + 1, 1, 4); }}
};

}

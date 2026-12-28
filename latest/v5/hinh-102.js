{ const K = ANIM_V5.kit;
/* Đoàn câu đi vào chiều sâu, hàng nghìn token thành ruộng bậc thang, đồi entropy, cầu hẹp, điểm thành thể tích, trọng số trải sàn. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1), calc = (n, ...a) => ANIM_V5.scenes[n].calc(...a);

/* 100 câu là một tường bi đi ra xa. Mỗi lần chọn, các hàng trên cùng tách sang trái. Tường đỏ là giới hạn. */
SPACE.sd1limit = {
  view: ({v}) => ({at: [-.2, -.32 + (+v.L - 2) * .2, .4], span: 3.9 + (+v.L - 2) * .27, yaw: 22, pitch: 28, floor: -.09}),
  make(v) {
    const d = calc('sd1limit', v), c = .15, G = .66, xw = .88, xs = -.98, Y = n => n < 0 ? -1.75 : -1.05 + n * G, wall = Y(d.n - 1) + .5, from = seq(d.n + 1, i => 100 - d.many[i]), grp = i => { let g = 0; while (g < d.n && i >= from[g + 1]) g++; return g; };
    return {draw(w, s) {
      const t = s(1) + s(2) * (d.n - 1), k = Math.min(d.n - 1, Math.floor(t)), f = t - k, py = mix(mix(Y(k - 1), Y(k), ease(part(f, 0, .55))), wall - .12, ease(s(3))), slid = g => ease(part(t - g, .5, 1)), e = s(4), len = wall - Y(-1) + .9;
      w.box([0, Y(-1) - .35 + len / 2, -.12], [3.7, len, .06], 's3');
      seq(d.n, n => { if (t > n + .55) { const h = d.many[n] / 10 * c; w.box([xw, Y(n), h / 2 - .07], [10 * c, .015, h], 'o', {o: .13}); } });
      seq(100, i => {
        const g = grp(i), cut = g === d.n, m = 99 - i, a = [xw + (4.5 - m % 10) * c, py, Math.floor(m / 10) * c]; let p = a, o = 1, col = 'o';
        if (cut) { const q = e * e; p = [a[0], a[1], a[2] - q * 1.2]; o = clamp(1 - e * 1.3, 0, 1); if (s(3) > .5) col = 'r'; }
        else if (t > g + .5) {
          const j = i - from[g], u = slid(g), b = [xs + (j % 10 - 4.5) * c, Y(g), Math.floor(j / 10) * c], y0 = [a[0], Y(g), a[2]]; p = w.lerp(y0, b, u); col = g ? 'g' : 'b';
          if (g && e) { const z = ease(part(e, .1 + .4 * (i - 40) / 60, .6 + .4 * (i - 40) / 60)), q = [xs + (i % 10 - 4.5) * c, Y(0), Math.floor(i / 10) * c]; p = w.lerp(b, q, z); p[2] += Math.sin(Math.PI * z) * .5; }
        }
        if (o > .02) w.ball(p, .068, col, {o, tip: cut ? `Bị cắt sau ${d.n} lần chọn, xác suất $${NM(100 * d.cut, 1)}\\%$` : t > g + .5 ? g ? `Viết ${g} chữ $A$ rồi dừng, xác suất $${NM(100 * d.stop[g], 1)}\\%$` : 'Câu rỗng: dừng ngay ở lần chọn đầu, $40\\%$' : 'Một câu đang viết dở'});
      });
      w.box([xw, wall, .72], [10 * c + .2, .05, 1.62], 'r', {o: .22 + .2 * s(3)}); w.grip('L', [xw + 5 * c + .24, wall, 0], {r: .1, c: 'r', move: 'y', label: 'Giới hạn số token', val: d.n + ' token'});
      seq(d.n, n => { if (n < 3 && (!e || !n)) w.text([xs - (e > .5 ? 6.4 : 5.2) * c, Y(n), n ? d.group[n] / 20 * c : 1.5 * c], e > .5 ? N(100 * d.share, 1) + '%' : pc(d.stop[n]), {a: 'end', dx: -4, c: n ? 'g' : 'b', w: 700, z: e > .5 ? 16 : 13, o: part(slid(n), .6, 1) * (e ? Math.abs(1 - 2 * e) : 1)}); });
      if (s(3) && e < .5) w.text([xw, wall, d.many[d.n] / 10 * c], 'bị cắt ' + pc(d.cut), {dy: -14, c: 'r', w: 700, o: s(3) * (1 - 2 * e)});
      if (e > .6) { const x = xs - .86, o = part(e, .6, 1), top = d.many[d.n] ? (100 - d.many[d.n]) / 10 * c : 10 * c; w.line([[x + .1, Y(0), -.07], [x, Y(0), -.07], [x, Y(0), 4 * c - .07], [x + .1, Y(0), 4 * c - .07]], 'b', {r: .014, o}); w.text([xs, Y(0), top], 'nhóm tự dừng', {dy: -20, c: 'd', o}); }
      w.hud(200, 290, 'mỗi viên bi là một câu, càng xa càng viết dài', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const d = calc('sd1limit', v); return k < 3 ? 'Kéo tường đỏ ra xa hay lại gần để đổi giới hạn.' : k < 4 ? `Giới hạn ${d.n} token cắt mất $${NM(100 * d.cut, 1)}\\%$ số câu, và đó toàn là câu dài.` : `Chỉ đếm câu tự dừng: câu rỗng từ $40\\%$ lên $${NM(100 * d.share, 1)}\\%$. Kéo tường đỏ ra xa xem phần lệch teo lại.`; },
  grab: {L(p, {set}) { set('L', clamp(Math.round((p[1] + .55) / .66) + 1, 1, 6)); }}
};

/* Mỗi câu là một luống chạy sang phải theo từng token, 100 luống xếp ra xa. Độ cao là số lần gặp. */
SPACE.sd2rare = {
  view: {at: [.66, -.2, .1], span: 5.45, yaw: -24, pitch: 33, floor: -.06},
  make(v) {
    const d = calc('sd2rare', v), X = a => -2.1 + a * .0042, up = Math.min(.42, 1.75 / Math.max(1, d.top)), grp = q => Math.min(3, q.pos.length), gap = .14, size = .037, names = ['không lần nào', 'một lần', 'hai lần', 'từ ba lần'];
    const y0 = q => -2.02 + q.at * .0408, y1 = q => -2.02 + q.rank * size + grp(q) * gap;
    return {draw(w, s) {
      const now = Math.max(6, d.n * s(1)), g = ease(s(2)), l = s(3);
      w.box([0, .02, -.09], [4.4, 4.35, .05], 's3');
      d.rows.forEach(q => {
        const n = q.pos.length, y = mix(y0(q), y1(q), g), z = g * n * up, len = X(now) - X(0), t = `Câu này gặp ${n || 'không'} lần${n ? '' : ' nào'} trong ${N(d.n)} token`;
        w.box([X(0) + len / 2, y, z / 2 - .02], [len, size * .84, z + .04], !s(1) ? 'l' : l > .5 && n ? 'b' : n ? 'l' : 'd', {tip: s(1) === 1 ? t : 'Một câu, sắp được viết từ trái sang phải'});
        if (s(1) < 1) w.box([X(d.n / 2), y, -.05], [X(d.n) - X(0), size * .5, .012], 'd', {o: .4});
        q.pos.forEach(a => { if (a <= now && s(1)) { const f = s(1) === 1 ? 1 : ease(part(now - a, 0, 60)); w.ball([X(a), y, z + .055 + (1 - f) * .3], .04, 'r', {tip: `Gặp ở token thứ ${N(Math.ceil(a))}`}); } });
      });
      if (g > .5) { let r = 0; d.count.forEach((c, i) => { const y = -2.02 + (r + c / 2) * size + i * gap; r += c; if (c < 5) return; const rows = d.rows.filter(q => grp(q) === i), h = i === 3 ? sum(rows.map(q => q.pos.length)) / c : i; w.text([X(d.n), y, h * up], l > .5 && !i ? `không gặp: ${pc(d.none)}` : names[i], {a: l > .5 && !i && d.n > 600 ? 'end' : 'start', dx: l > .5 && !i && d.n > 600 ? -8 : 12, z: 12, w: i ? 500 : 700, c: i ? 'b' : 't', o: part(g, .5, 1)}); }); }
      if (l) { const z = d.mean * up; w.sheet([X(0) - .1, -2.15, z + .03], [X(Math.max(d.n, 60)) - X(0) + .2, 0, 0], [0, 4.3, 0], 'o', {o: .2 * l}); w.hud(238, 292, `mặt cam: trung bình ${N(d.mean)} lần`, {c: 'o', w: 700, o: l}); }
      w.grip('n', [X(d.n), -2.3, .02], {r: .1, c: 'o', move: 'x', label: 'Số token mỗi câu', val: N(d.n) + ' token'}); w.text([X(0), -2.2, 0], 'token 1', {a: 'start', dy: 16, z: 12, c: 'd', o: d.n < 350 ? 0 : 1}); w.text([X(d.n), -2.3, 0], 'token ' + N(d.n), {dy: 17, z: 12, c: 'd'});
    }};
  },
  say({k, v}) { const d = calc('sd2rare', v); return k < 2 ? 'Kéo núm cam để viết câu dài hay ngắn hơn. Mỗi luống là một câu.' : k < 3 ? 'Luống càng cao thì câu ấy gặp càng nhiều lần.' : `${pc(d.any)} số câu dính ít nhất một lần, dù mỗi bước chỉ có ${pc(d.p)}. Thử kéo câu ngắn lại.`; },
  grab: {n(p, {set}) { set('n', clamp(Math.round((p[0] + 2.1) / .0042 / 20) * 20, 20, 1000)); }}
};

/* Sàn tam giác chứa mọi phân phối ba token, càng xa càng nhiều C. Độ cao là entropy. */
SPACE.sd3dome = {
  view: {at: [0, .2, .5], span: 3.85, yaw: -17, pitch: 27, floor: -.03},
  own: () => ({p: [.6, .3, .1]}),
  make(v, u) {
    const d = calc('sd3dome', v, u.p), V = [[-1.55, -.95], [1.55, -.95], [0, 1.6]], H = 1.45, at = (q, z = 0) => [sum(q.map((x, i) => x * V[i][0])), sum(q.map((x, i) => x * V[i][1])), z], bar = (a, b) => [(1 - b) * (1 - a), (1 - b) * a, b];
    return {
      caps: ANIM_V5.scenes.sd3dome.film(d).caps,
      draw(w, s) {
        const up = ease(s(1)), q = d.now(s), h = d.H(q), z = h * H * up, on = (r, e = .02) => at(r, d.H(r) * H * up + e), tau = s(4) ? 1 / mix(1 / 3, 1e-6, s(4)) : s(3) ? 1 / mix(1 / .3, 1 / 3, s(3)) : 1 / mix(1, 1 / .3, s(2));
        w.skin((a, b) => at(bar(a, b), -.015), {n: 1, wire: 0, c: 's3'}); V.forEach((p, i) => { const r = V[(i + 1) % 3]; w.rod([...p, 0], [...r, 0], .014, 'd'); });
        if (up) w.skin((a, b) => { const r = bar(a, b); return at(r, d.H(r) * H * up); }, {n: 40, c: 'b', c2: 'g', lo: 0, hi: 1.1 * H, o: .62, wire: 5});
        if (d.ban && up) w.line(seq(33, i => on([1 - i / 32, i / 32, 0])), 'r', {r: .024, o: up});
        if (s(2)) { const lo = 1 / .3, a = s(4) ? mix(1 / 3, 1e-6, s(4)) : s(3) ? mix(lo, 1 / 3, s(3)) : mix(1, lo, s(2)), b = s(3) ? lo : 1; w.line(seq(33, i => on(d.at(1 / mix(b, a, i / 32)), .03)), 'o', {r: .026}); }
        w.rod(at(q), at(q, z), .012, 'd'); w.ball(at(q, z + .08), .085, 'o', {tip: `$(${q.map(x => NM(x)).join(';\\,')})$, entropy $${NM(h, 3)}$ nat`});
        V.forEach((p, i) => w.text([...p, 0], 'ABC'[i], {w: 700, z: 16, c: d.ban && i === 2 && up > .5 ? 'r' : 'b', dy: i === 2 ? -10 : 2, dx: i === 2 ? 0 : i ? 15 : -15}));
        if (up > .5) w.text(at(q, z + .16), 'entropy ' + N(h), {dy: -14, dx: d.ban ? 46 * (1 - part(q[0], .65, .88)) : 0, w: 700, c: 'o'});
        w.grip('p', at(d.p), {r: .085, c: 'r', label: 'Phân phối ban đầu', val: d.p.map((x, i) => 'ABC'[i] + ' ' + pc(x)).join(', ')});
        w.hud(200, 288, `${s(2) ? 'temperature ' + (tau > 60 ? 'rất lớn' : N(tau, 1)) + '  ·  ' : ''}A ${pc(Math.round(q[0] * 100) / 100)}  B ${pc(Math.round(q[1] * 100) / 100)}  C ${pc(Math.round(q[2] * 100) / 100)}`, {w: 700});
      }};
  },
  say({k, v}) { return k < 1 ? 'Kéo núm đỏ để chọn phân phối ban đầu. Càng gần góc nào thì token ấy càng nặng.' : k < 4 ? 'Mặt đồi là entropy: ba góc nằm sát đất, giữa tam giác là chỗ cao nhất.' : v.m === 'ban' ? 'Bị nhốt trên vòm cạnh AB, điểm không lên được đỉnh đồi. Kéo núm đỏ đi đâu cũng vậy.' : 'Kéo núm đỏ tới chỗ khác: đường lên khác đi, nhưng đích vẫn là đỉnh đồi.'; },
  grab: {p(p, {u}) {
    const c = clamp(Math.round((p[1] + .95) / 2.55 * 20) / 20, .05, .9), r = 1 - c; let a = clamp(Math.round((r - p[0] / 1.55) / 2 * 20) / 20, .05, r - .05), b = r - a;
    if (Math.abs(a - b) < .02) { if (b > .09) { a += .05; b -= .05; } } u.p = [a, b, c].map(x => Math.round(x * 100) / 100);
  }}
};

/* Đi ra xa là viết tiếp. Mỗi nhánh có 10 lối, lối nào có ván thì viết xong hợp lệ. */
SPACE.sd5bridge = {
  view: {at: [0, -.03, -.3], span: 4.2, yaw: -13, pitch: 42, floor: -.86},
  make(v) {
    const d = calc('sd5bridge', v), c = .175, X = [-1.12, 1.12], lx = (i, l) => X[i] + (l - 4.5) * c, r = .072;
    return {draw(w, s) {
      const a = ease(s(1)), t = s(2);
      w.box([0, -1.28, -.12], [4.05, 1.82, .09], 's3'); X.forEach((x, i) => { w.box([x, 1.72, -.12], [10 * c + .12, 1.1, .09], 's3'); });
      w.box([0, .42, -.82], [4.05, 1.6, .05], 'l');
      X.forEach((x, i) => seq(10, l => { const open = l < d.lanes[i]; if (open) w.box([lx(i, l), .4, -.1], [c * .86, 1.54, .05], 'g', {tip: `Lối viết hợp lệ ở nhánh ${'AB'[i]}: có ${d.lanes[i]} trên 10`}); else if (d.mask) w.box([lx(i, l), -.4, .06], [c * .86, .04, .3], 'r', {o: .75, tip: 'Token ở lối này bị cấm'}); }));
      [0, 1].forEach(i => seq(50, j => {
        const l = j % 10, o = Math.floor(j / 10), open = d.lanes[i], h = i * 50 + j, bad = !d.mask && l >= open, start = [((h % 20) - 9.5) * c, -2 + Math.floor(h / 20) * c, 0], wait = [lx(i, l), -.6 - o * c, 0], end = [lx(i, l), 2.1 - o * c, 0]; let p, col = i ? 'o' : 'b';
        if (!t) { const q = ease(part(a, (h % 7) * .04, .76 + (h % 7) * .04)); p = w.lerp(start, wait, q); if (!s(1)) col = 'd'; }
        else if (d.mask) {
          const e = l < open ? l : j % open, line = l < open ? o : 5 + Math.floor((j - o * open) / Math.max(1, open)) % 45, turn = open === 10 ? 0 : line / 50, q = part(t, turn * .5, turn * .5 + .5), g1 = [lx(i, e), -.42, 0], g2 = [lx(i, e), 1.2, 0];
          p = q < .3 ? w.lerp(wait, g1, ease(q / .3)) : q < .75 ? w.lerp(g1, g2, (q - .3) / .45) : w.lerp(g2, end, ease((q - .75) / .25));
        } else {
          const q = part(t, o * .07, .7 + o * .07); if (!bad) p = w.lerp(wait, end, q);
          else { const f = part(q, .1, .8), b = [lx(i, l) * .98 + ((j * 7) % 5 - 2) * .02, 1.08 - o * .155, -.72 + (l % 3) * .012]; p = [mix(wait[0], b[0], f), mix(wait[1], b[1], part(q, 0, .8)), mix(0, b[2], f * f)]; if (f > .4) col = 'r'; }
        }
        w.ball(p, r, col, {tip: bad && t === 1 ? 'Câu này hỏng giữa chừng nên bị bỏ' : !s(1) ? 'Một câu, chưa chọn nhánh' : `Một câu đi nhánh ${'AB'[i]}`});
      }));
      X.forEach((x, i) => w.text([x, 2.3, 0], s(3) > .5 ? `${d.ok[i]} câu, ${pc(d.share[i])}` : 'nhánh ' + 'AB'[i], {dy: -12, w: 700, z: s(3) > .5 ? 15 : 13, c: i ? 'o' : 'b', o: s(3) ? Math.abs(1 - 2 * s(3)) : 1}));
      w.grip('b', [lx(1, d.lanes[1] - .5), -.4, .34], {r: .1, c: 'g', move: 'x', label: 'Độ rộng cầu ở nhánh B', val: N(d.lanes[1] / 10)}); w.rod([lx(1, d.lanes[1] - .5), -.4, -.08], [lx(1, d.lanes[1] - .5), -.4, .34], .018, 'g');
      w.hud(200, 291, d.mask ? 'lối bị cấm có chắn đỏ, mọi câu dồn qua lối còn mở' : 'lối không có ván thì câu rơi xuống và bị bỏ', {c: 'd', z: 12});
    }};
  },
  say({k, v}) { const d = calc('sd5bridge', v), f = 5 * d.lanes[1]; return k < 2 ? 'Kéo núm xanh để cầu của nhánh B rộng thêm hay hẹp lại.' : d.mask ? `Cầu B rộng ${d.lanes[1]} lối mà vẫn cho cả 50 câu đi qua. Đếm trong câu hợp lệ của mô hình thì chỉ có ${f}.` : `Qua cầu B được ${f} câu, qua cầu A được 45 câu. Phần của B đúng theo độ rộng cây cầu.`; },
  grab: {b(p, {set}) { set('b', clamp(Math.round((p[0] - 1.12) / .175 + 5), 1, 9) / 10); }}
};

/* Bề dày ra xa là xác suất của mỗi sự thật, độ cao là điểm nhận được, nên thể tích là lợi ích kỳ vọng. */
SPACE.sd6mbr = {
  view: {at: [.12, .02, .58], span: 4.15, yaw: 27, pitch: 29, floor: -.05},
  make(v) {
    const d = calc('sd6mbr', v), X = [-1.45, -.15, 1.15], W = .92, D = 2.3, H = 1.55, c = ['b', 'o', 'p'], mid = r => -D / 2 + (sum(d.q.slice(0, r)) + d.q[r] / 2) * D, nm = 'ABC', px = 2.08;
    return {draw(w, s) {
      const g = ease(s(3)), fin = s(4);
      d.q.forEach((z, r) => { w.box([-.15, mid(r), -.03], [3.7, z * D - .03, .04], c[r], {o: .3 * (1 - .7 * g) + .05, tip: `Sự thật là ${nm[r]}: xác suất $${NM(z)}$`}); w.text([-2.02, mid(r), 0], `${nm[r]} ${N(z)}`, {a: 'end', dx: -4, w: 700, c: c[r], z: 13}); });
      X.forEach((x, a) => {
        const win = fin * (d.win[a] ? 1 : 0), e = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + i * W / 2, j * D / 2]);
        e.forEach((p, i) => { const q = e[(i + 1) % 4]; w.rod([...p, H], [...q, H], win ? .02 : .007, win > .5 ? 'g' : 'd', {o: win ? 1 : .55}); w.rod([...p, 0], [...p, H], win ? .02 : .007, win > .5 ? 'g' : 'd', {o: win ? 1 : .55}); });
        let low = 0; d.u[a].forEach((x2, r) => {
          const t = ease(a === r ? s(1) : s(2)), thin = x2 * d.q[r] * H, h = mix(x2 * t * H, thin, g), base = mix(0, low, g); low += thin; if (h < .004) return;
          w.box([x, mix(mid(r), 0, g), base + h / 2], [W * .94, mix(d.q[r] * D - .03, D - .03, g), Math.max(.008, h - .008)], c[r], {o: fin && !d.win[a] ? mix(1, .5, fin) : 1, tip: a === r ? `Nộp ${nm[a]}, sự thật là ${nm[r]}: trọn 1 điểm, góp $${NM(d.q[r], 3)}$` : `Nộp ${nm[a]}, sự thật là ${nm[r]}: $${NM(x2)}$ điểm, góp $${NM(x2 * d.q[r], 4)}$`});
        });
        w.text([x, -D / 2 - .12, 0], 'nộp ' + nm[a], {dy: 12, w: 700}); if (g > .6) w.text([x, 0, H], N(d.U[a], 3), {dy: -12, w: 700, z: win > .5 ? 17 : 14, c: win > .5 ? 'g' : 't', o: part(g, .6, 1)});
      });
      w.rod([px, -D / 2, 0], [px, -D / 2, H], .018, 'd'); w.box([px, -D / 2, 0], [.2, .2, .04], 'd'); w.grip('s', [px, -D / 2, Math.max(.03, d.s * H)], {r: .095, c: 'r', move: 'z', label: 'Độ giống nhau giữa B và C', val: N(d.s)}); w.text([px, -D / 2, 0], 'B giống C', {dy: 14, dx: 8, z: 12, c: 'r'}); w.text([px, -D / 2, Math.max(.03, d.s * H)], N(d.s), {a: 'start', dx: 11, w: 700, c: 'r'});
    }};
  },
  say({k, v}) { const d = calc('sd6mbr', v); return k < 3 ? 'Dải càng dày thì sự thật ấy càng dễ xảy ra. Khối càng cao thì càng được nhiều điểm.' : `Khối đổ ra như nước mà không mất giọt nào: thể tích chính là điểm trung bình. A có $0{,}4$, B có $${NM(d.U[1], 3)}$, C có $${NM(d.U[2], 3)}$.`; },
  grab: {s(p, {set}) { set('s', clamp(Math.round(p[2] / 1.55 * 20) / 20, 0, 1)); }}
};

/* Sàn 300 ô là toàn bộ xác suất. Mẫu rơi theo q, trọng số là độ cao, trải ra thì phải kín sàn của pi. */
SPACE.sd8weight = {
  view: ({v}) => { const h = +v.c ? Math.min(2.4, 2.4 / +v.c) : .24; return {at: [.05, -.3, -.02 + h * .42], span: 3.95 + h * .42, yaw: 20, pitch: 38 - h * 4, floor: -.05}; },
  make(v) {
    const d = calc('sd8weight', v), c = .185, U = .24, col = ['b', 'g', 'r'], nm = 'ABC', slot = i => [(Math.floor(i / 15) - 9.5) * c, (i % 15 - 7) * c], at = (l, i) => sum(l.slice(0, i)), kind = (l, i) => i < l[0] ? 0 : i < l[0] + l[1] ? 1 : 2, edge = (10 - d.c / 5) * c;
    const xm = (l, i) => ((at(l, i) + l[i] / 2) / 15 - 10) * c;
    return {draw(w, s) {
      const g = s(3), up = ease(s(2));
      seq(300, i => { const [x, y] = slot(i), k = kind(d.pi, i); w.box([x, y, -.025], [c * .92, c * .92, .03], col[k], {o: .38, tip: `Ô này $\\pi$ dành cho ${nm[k]}`}); });
      if (s(1) && !g) seq(300, i => { const k = kind(d.n, i), [x, y] = slot(i), f = part(s(1), (i * 37 % 100) / 200, .5 + (i * 37 % 100) / 200), h = U * mix(1, d.w[k], up); if (f) w.box([x, y, h / 2 + (1 - f * f) * 1.05], [c * .84, c * .84, h], col[k], {o: Math.min(1, f * 3), tip: `Một mẫu ${nm[k]}, trọng số $${NM(d.w[k], 3)}$`}); });
      if (g) seq(300, i => { const k = kind(d.pi, i); if (!d.n[k]) return; const j = i - at(d.pi, k), r = j / d.w[k], m = Math.min(d.n[k] - 1, Math.floor(r)), a = slot(at(d.n, k) + m), b = slot(i), late = (i * 53 % 100) / 250, t = ease(part(g, late, .6 + late)), lay = d.w[k] > 1 ? Math.min(d.w[k], (r - m) * d.w[k]) * U : 0; w.box([mix(a[0], b[0], t), mix(a[1], b[1], t), mix(lay, 0, t) + U / 2 + Math.sin(Math.PI * t) * (d.w[k] > 1.5 ? .3 : .05)], [c * .84, c * .84, U], col[k], {tip: `Ô của ${nm[k]} đã được lấp`}); });
      d.pi.forEach((x, i) => w.text([xm(d.pi, i) - (i === 2 ? .1 : 0), -8.6 * c, 0], `${nm[i]} ${pc(x / 300)}`, {dy: 1, w: 700, c: col[i]}));
      if (up > .5 && !g) d.n.forEach((x, i) => { if (x) w.text([xm(d.n, i), 7.6 * c, d.w[i] * U], '× ' + N(d.w[i]), {dy: -8, w: 700, c: col[i], o: part(up, .5, 1)}); });
      if (g > .6) { const o = part(g, .6, 1); w.text([9 * c - .06, 0, d.c ? U : 0], d.c ? 'kín' : 'trống', {w: 700, c: d.c ? 't' : 'r', o}); w.text([0, 7.6 * c, U], `ước lượng cho C: ${N(d.est)}`, {dy: -12, w: 700, z: 16, c: d.c ? 'g' : 'r', o}); }
      w.rod([edge, -10.3 * c, 0], [edge, -7.6 * c, 0], .012, 'o', {o: .7}); w.rod([-10 * c, -10.3 * c, 0], [10 * c, -10.3 * c, 0], .012, 'd'); w.grip('c', [edge, -10.3 * c, .02], {r: .09, c: 'o', move: 'x', label: 'Phần q chừa cho C', val: d.c + '%'}); w.hud(150, 291, `núm cam: q chừa cho C ${d.c}%`, {z: 13, c: 'o', w: 700});
    }};
  },
  say({k, v}) { const d = calc('sd8weight', v); return k < 1 ? 'Kéo núm cam để đổi phần mà bộ sinh $q$ chừa cho C.' : d.c ? `$q$ chừa cho C $${d.c}\\%$: có ${d.n[2]} mẫu C, mỗi mẫu phải gánh $${NM(d.w[2])}$. ${d.c < 5 ? 'Kín sàn, nhưng dựa vào rất ít mẫu.' : ''}` : '$q$ không chừa gì cho C. Muốn kín sàn thì kéo núm cam sang trái một chút.'; },
  grab: {c(p, {set}) { set('c', clamp(Math.round((10 - p[0] / .185) * 5), 0, 30)); }}
};

/* Mỗi trục là lựa chọn ở một token. Cùng số khối, xếp lại cho mọi cạnh bằng nhau. */
SPACE.lm2tiles = {
  view: ({v}) => v.m === 'ba' ? {at: [0, .42, .3], span: 4.2, yaw: -12, pitch: 30, floor: -.09} : {at: [0, .1, 0], span: 4.2, yaw: -10, pitch: 42, floor: -.09},
  own: () => ({hai: 17, ba: 9.5}),
  make(v, u) {
    const ba = v.m === 'ba', c = .15, n = ba ? 256 : 64, g = u[v.m], base = ANIM_V5.scenes.lm2tiles.make(v).caps, caps = [...base], many = Math.round(g ** (ba ? 4 : 2)), P = [ba ? -.75 : -.42, ba ? .95 : -1.12];
    if (g !== (ba ? 9.5 : 17)) caps[3] = `Thử con số chung $${NM(g)}$: nó đòi $${NM(g)}^${ba ? 4 : 2}${Number.isInteger(g) ? '=' : '\\approx'}${NM(many, 0)}$ khả năng, còn số thật là $${n}$.`;
    const from = i => { const x = i % 32, j = i >> 5; return [(x - 15.5) * c, ba ? -.15 + (j & 1) * c + (j >> 2) * .75 : j * c, ba ? (j >> 1 & 1) * c : 0]; };
    const to = i => { const x = i % 32, j = i >> 5; if (ba) { const q = (x % 8) * 8 + j; return [-1.5 + Math.floor(x / 8) * 1 + (q % 4 - 1.5) * c, ((q >> 2) % 4 - 1.5) * c, (q >> 4) * c]; } return [-1.75 + (x % 8) * c, -.5 + (Math.floor(x / 8) * 2 + j) * c, 0]; };
    return {
      caps, draw(w, s) {
        const a = s(1), e = s(2), fit = many === n, mv = ba ? 0 : 1.22 * (1 - ease(s(3)));
        seq(n, i => { const x = i % 32, j = i >> 5; if (j && !a) return; const p = from(i), q = to(i), o = from(x), late = x / 80, t = ease(part(e, late, .6 + late)), r = w.lerp(w.lerp(o, p, ease(a)), q, t); r[0] += mv * t; r[2] += Math.sin(Math.PI * t) * (.25 + .5 * (j / 8)); w.box(r, [c * .86, c * .86, c * .86], t > .5 ? 'g' : 'o', {tip: a ? `Một trong $${n}$ cách ghép ${ba ? 'bốn' : 'hai'} token` : 'Một trong 32 khả năng ở token của bài khó'}); });
        if (a < .5) { [0, 1].forEach(i => w.box([-2.32, -1.15 + i * c, 0], [c * .86, c * .86, c * .86], 'b', {o: 1 - a * 2, tip: 'Một trong 2 khả năng ở token của bài dễ'})); w.text([-2.2, -1.08, 0], 'bài dễ: 2 khả năng', {a: 'start', dx: 8, c: 'b', o: 1 - a * 2}); w.text([-2.4, .1, 0], 'bài khó: 32 khả năng', {a: 'start', dy: -22, c: 'o', o: 1 - a * 2}); }
        if (a > .5 && e < .4) w.text([0, -.45, 0], ba ? '2 × 2 × 2 × 32 = 256' : '2 × 32 = 64', {dy: 14, w: 700, z: 16, c: 'o', o: part(a, .5, 1) * (1 - e * 2.5)});
        if (e > .7) w.text(ba ? [0, -.42, 0] : [-1.22 + mv, -.62, 0], ba ? '4 khối, mỗi khối 4 × 4 × 4' : '8 × 8 = 64', {dy: 14, w: 700, z: 15, c: 'g', o: part(e, .7, 1)});
        if (s(3)) {
          const o = s(3) * (1 - .35 * s(4)), L = g * c, [x, y] = P, h = ba ? L : c, col = fit ? 'g' : 'r'; w.box([x + L / 2, y + L / 2, h / 2 - c / 2], [L, L, h * ease(s(3))], col, {o: .26 * o, tip: `Cạnh $${NM(g)}$ thì cần $${NM(many, 0)}$ khả năng`});
          const z = h - c / 2; seq(Math.floor(g) + 1, i => { w.rod([x + i * c, y, z], [x + i * c, y + L, z], .005, col, {o: .7 * o}); w.rod([x, y + i * c, z], [x + L, y + i * c, z], .005, col, {o: .7 * o}); if (ba) w.rod([x + i * c, y, -c / 2], [x + i * c, y, z], .005, col, {o: .7 * o}); if (ba) w.rod([x, y, i * c - c / 2], [x + L, y, i * c - c / 2], .005, col, {o: .7 * o}); });
          w.text([x + L / 2, y + L, z], ba ? `${N(g)} mỗi cạnh: ${N(many, 0)}` : `${N(g)} × ${N(g)} = ${N(many, 0)}`, {dy: -12, w: 700, c: col, o}); if (s(3) > .9) w.grip('g', [x + L, y, ba ? z : -c / 2], {r: .09, c: 'r', move: 'x', label: 'Con số chung muốn thử', val: N(g)});
        }
        if (s(4)) w.hud(200, 288, 'perplexity gộp lại: ' + (ba ? 4 : 8), {w: 700, z: 17, c: 'g', o: s(4)}); else if (a > .5) w.hud(200, 290, 'mỗi khối nhỏ là một khả năng', {c: 'd', z: 12, o: part(a, .5, 1)});
      }};
  },
  say({k, u, v}) { const g = u[v.m], n = v.m === 'ba' ? 256 : 64, m = g ** (v.m === 'ba' ? 4 : 2); return k < 3 ? 'Số khối không đổi, chỉ cách xếp đổi.' : Math.abs(m - n) < .5 ? `Vừa khít! Con số chung $${NM(g)}$ cho đúng $${n}$ khả năng.` : `Kéo núm đỏ để thử con số khác. Cạnh $${NM(g)}$ ${m > n ? 'đòi nhiều khối hơn' : 'cho ít khối hơn'} số thật.`; },
  grab: {g(p, {u, v}) { if (v.m === 'ba') u.ba = clamp(Math.round((p[0] + .75) / .15 * 2) / 2, 2, 11); else u.hai = clamp(Math.round((p[0] + .42) / .15), 3, 18); }}
};

/* Ngang là u, ra xa là w (câu trả lời đọc câu hỏi mạnh cỡ nào), cao là loss của câu trả lời. */
SPACE.sf1slope = {
  view: {at: [.4, .3, .5], span: 5.35, yaw: 20, pitch: 30, floor: -.05},
  own: () => ({u: 1}),
  make(v, u) {
    const d = calc('sf1slope', v, u.u), S = .42, Y = b => b * 1.05, g = d.grad(u.u), on = (a, b, e = 0) => [a, Y(b), d.loss(a, b) * S + e];
    return {
      caps: ANIM_V5.scenes.sf1slope.film(d).caps,
      draw(w, s) {
        const up = ease(s(2)), x = d.at(s), l = d.loss(x), z = l * S * up;
        w.grid({x: [-2.4, 3], y: [-1.05, 2.1], step: .45, z: -.03}); if (s(1)) w.sheet([-2.4, -1.05, 0], [5.4 * ease(s(1)), 0, 0], [0, 3.15, 0], 'b', {o: .3 - .12 * up, tip: 'Loss của câu hỏi: 0 ở mọi nơi'});
        if (up) { w.skin((a, b) => { const p = on(mix(-2.4, 3, a), mix(-1, 2, b)); p[2] *= up; return p; }, {n: [40, 28], c: 'g', c2: 'o', lo: 0, hi: 2.1, o: .68, wire: 4}); w.line(seq(41, i => { const p = on(mix(-2.4, 3, i / 40), d.w, 0); return [p[0], p[1], p[2] * up + .02]; }), 't', {r: .024, tip: `Loss khi $w=${NM(d.w)}$`}); }
        w.rod([x, Y(d.w), 0], [x, Y(d.w), z], .012, 'd'); w.ball([x, Y(d.w), 0], .05, 'd'); w.ball([x, Y(d.w), z + .11], .105, 'r', {tip: `$u=${NM(x)}$, loss $${NM(l, 3)}$, xác suất đúng $${NM(d.prob(x))}$`});
        if (s(3) && Math.abs(g) > 1e-9) { const n = -d.grad(x), q = Math.sign(n) * (.3 + Math.abs(n) * .9) * s(3), a = [x, Y(d.w), z + .34], slope = -Math.abs(d.grad(x)) * S; w.arrow(a, [x + q, Y(d.w), a[2] + slope * Math.abs(q)], 'b', {r: .035, tip: `Lực đẩy lên $u$: $${NM(n, 4)}$`}); w.text([x + q / 2, Y(d.w), a[2]], 'kéo u', {dy: -13, c: 'b', w: 700, o: part(s(3), .5, 1)}); }
        else if (s(3)) w.text([x, Y(d.w), z + .25], 'phẳng, u đứng yên', {dy: -12, w: 700, c: 'b', o: s(3)});
        if (s(1) && up < .5) w.text([-.7, -.55, 0], 'loss của câu hỏi: 0, phẳng', {c: 'b', w: 700, o: s(1) * (1 - 2 * up)}); if (up > .5) w.text([-2.4, Y(2), 4.81 * S], 'loss câu trả lời', {a: 'start', dx: 4, dy: -12, c: 'o', w: 700, o: part(up, .5, 1)});
        w.rod([3.2, Y(-1), 0], [3.2, Y(2), 0], .014, 'd'); w.grip('w', [3.2, Y(d.w), .02], {r: .11, c: 'o', move: 'y', label: 'Câu trả lời đọc câu hỏi mạnh cỡ nào', val: 'w = ' + N(d.w)}); w.text([3.2, Y(d.w), 0], 'w = ' + N(d.w), {dy: 20, z: 12, c: 'o', w: 700});
        if (!s(4)) w.grip('u', [x, Y(d.w), z + .11], {r: .11, c: 'r', move: 'x', label: 'Biểu diễn câu hỏi u', val: N(u.u)});
        w.hud(200, 290, `u = ${N(x)}   ·   xác suất đúng ${N(d.prob(x))}`, {w: 700});
      }};
  },
  say({k, v, u}) { const d = calc('sf1slope', v, u.u); return k < 2 ? 'Bi đỏ là biểu diễn $u$ của câu hỏi. Kéo nó sang ngang, hoặc kéo núm cam để đổi $w$.' : !d.w ? '$w=0$: đường cắt nằm ngang, câu trả lời không đọc $u$ nên không có gì để sửa.' : `Kéo núm cam: $|w|$ càng nhỏ, đường cắt càng thoải theo $u$. Lúc này gradient là $${NM(d.grad(u.u), 4)}$.`; },
  grab: {w(p, {set}) { set('w', clamp(Math.round(p[1] / 1.05 * 4) / 4, -1, 2)); }, u(p, {u}) { u.u = clamp(Math.round(p[0] * 10) / 10, -1.5, 2); }}
};

}

{ const K = ANIM_V5.kit;
/* Nén mô hình và nhìn vào bên trong: bậc thang lượng tử, thung lũng sai số, probe theo tầng, bản đồ logit lens, ba hướng trong hai chiều. */
const {NM, pc, mix, sum, seq, clamp, stage, soft, sig, rng, gauss} = K, N = (x, d) => K.N(x, d).replace('-', '−');
const ease = x => x * x * (3 - 2 * x), late = (x, i, n) => ease(clamp(x * (1 + (n - 1) * .25) - i * .25, 0, 1)), snap = (x, d) => Math.round(Math.round(x / d) * d * 1e6) / 1e6;
const vec = a => [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)], ip = (a, b) => sum(a.map((x, i) => x * b[i]));

/* Vạch lượng tử là mặt bậc thang. Chiều sâu là sáu trọng số, mỗi số một hàng. Số to nhất quyết định bậc rộng bao nhiêu. */
SPACE.qz1stretch = {
  view: ({v}) => v.m === 'a' ? {at: [.02, -.05, -.08], span: 2.35, yaw: -16, pitch: 36, floor: -.42} : {at: [1.1, 0, .52], span: 4.15, yaw: -16, pitch: 32, floor: -.42},
  own: () => ({big: 2.8}),
  make(v, u) {
    const x = [v.m === 'a' ? .7 : u.big, -.33, .18, -.06, .56, .22], groups = v.m === 'c' ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]], step = [];
    groups.forEach(g => { const d = Math.max(...g.map(i => Math.abs(x[i]))) / 7; g.forEach(i => { step[i] = d; }); });
    const lv = x.map((a, i) => Math.floor(a / step[i] + .5)), back = lv.map((k, i) => k * step[i]), mse = sum(x.map((a, i) => (a - back[i]) ** 2)) / 6, ds = groups.map(g => step[g[0]]), used = new Set(lv.slice(1)).size, S = .33, Y = i => (2.5 - i) * S, base = -.4, F = .62, r = v.m === 'a' ? .07 : .095;
    return {
      used,
      caps: [
        `Sáu trọng số, số lớn nhất là $${NM(x[0], 2)}$. Mỗi hàng là một số trên cùng trục.`,
        ds.length > 1 ? `Hai thang riêng: ba hàng xa có $\\Delta=${NM(ds[0], 2)}$, ba hàng gần có $\\Delta=${NM(ds[1], 2)}$.` : `Bậc thứ 7 phải chạm số lớn nhất, nên $\\Delta=${NM(x[0], 2)}/7=${NM(ds[0], 2)}$.`,
        ds.length > 1 ? 'Mỗi số nhảy về bậc gần nhất của nhóm mình.' : `Mỗi số nhảy về bậc gần nhất. Năm số nhỏ dùng ${used} bậc khác nhau.`,
        `Sai số bình phương trung bình là $${NM(mse, 5)}$. Đoạn đỏ là phần bị mất của từng số.`
      ],
      draw(w, s) {
        groups.forEach(g => {
          const d = step[g[0]], y = (Y(g[0]) + Y(g.at(-1))) / 2, deep = g.length * S - (groups.length > 1 ? .05 : 0), hit = new Set(g.map(i => lv[i]));
          for (let k = -7; k <= 7; k++) { if (k * d < -.52) continue; const up = late(s(1), (k + 7) * .25, 5), top = mix(base + .02, k * d * F, up); w.box([k * d, y, (base + top) / 2], [d * .97, deep, Math.max(.02, top - base)], s(2) > .5 && hit.has(k) ? 'g' : 's3', {o: s(1) ? 1 : 0, tip: `Bậc $${NM(k)}$, đứng ở $${NM(k)}\\times${NM(d, 2)}=${NM(k * d, 2)}$${hit.has(k) ? '' : ', không số nào dùng'}`}); }
        });
        if (s(1) < 1) x.forEach((a, i) => w.rod([-.5, Y(i), -.5 * F], [Math.max(.75, x[0]), Y(i), Math.max(.75, x[0]) * F], .008, 'd', {o: .5 * (1 - s(1))}));
        x.forEach((a, i) => {
          const q = ease(s(2)), p = mix(a, back[i], q), h = back[i] * F + r, z = mix(a * F + .16 * s(1), back[i] * F, q) + r + Math.sin(Math.PI * s(2)) * .15, out = !i && v.m !== 'a', tip = `Số gốc $${NM(a, 2)}$${s(2) === 1 ? `, bị đổi thành $${NM(back[i], 2)}$` : ''}`;
          if (s(3)) { w.rod([a, Y(i), h], w.lerp([a, Y(i), h], [back[i], Y(i), h], ease(s(3))), .035, 'r', {tip: `Mất $${NM(Math.abs(a - back[i]), 3)}$`}); w.ball([a, Y(i), h], .045, 'd', {tip: `Chỗ cũ: $${NM(a, 2)}$`}); }
          if (out) w.grip('big', [p, Y(i), z], {r: .11, c: 'o', move: 'x', label: 'Trọng số ngoại lai', val: N(a, 2)}); else w.ball([p, Y(i), z], r, 'b', {tip});
          w.text([-.66, Y(i), base], N(a, 2), {a: 'end', w: 700, c: out ? 'o' : 't', z: 12});
        });
        if (s(1) > .5) w.hud(200, 291, s(3) > .5 ? `sai số trung bình ${N(mse, 5)}` : s(2) > .5 ? 'bậc xanh lá: có số đứng' : ds.length > 1 ? `bậc rộng ${N(ds[0], 2)} và ${N(ds[1], 2)}` : `bậc rộng ${N(ds[0], 2)}`, {w: 700, c: s(3) > .5 ? 'r' : s(2) > .5 ? 'g' : 'b'});
      }};
  },
  say({k, u, v}) {
    if (k < 1) return 'Quả bóng càng lên cao và sang phải thì trọng số càng lớn. Mỗi hàng chỉ có một quả.';
    if (v.m === 'a') return 'Chưa có ngoại lai nên bậc thang mịn. Chọn ngoại lai $2{,}80$ để thấy bậc giãn ra.';
    if (v.m === 'c') return 'Ba hàng gần có cầu thang riêng nên bậc vẫn mịn, dù quả bóng cam có đi đâu.';
    const n = SPACE.qz1stretch.make(v, u).used; return k < 2 ? 'Nắm quả bóng cam kéo ra xa: cả cầu thang giãn theo nó.' : `Kéo quả bóng cam lại gần để bậc mịn trở lại. Lúc này năm số nhỏ dùng ${n} bậc.`;
  },
  grab: {big(p, {u}) { u.big = clamp(snap(p[0], .05), .7, 2.8); }}
};

/* Độ cao là sai số đầu ra. Hai trọng số là hai chiều của mặt đất. */
SPACE.qz2valley = {
  view: {at: [0, -.05, .42], span: 4.3, yaw: 34, pitch: 42, floor: -.04},
  own: () => ({w: [1.4, 2.4]}),
  make(v, u) {
    const a = u.w, err = p => { const x = a[0] - p[0], y = a[1] - p[1]; return 5 * x * x + 6 * x * y + 2 * y * y; }, S = 1.5, X = x => (x - 1.5) * S, Y = y => (y - 2.5) * S, high = e => .62 * (Math.sqrt(1 + e) - 1);
    const r0 = Math.floor(a[0] + .5), shift = (a[0] - r0) * 1.5, g = v.m === 'g', mid = [r0, a[1] + (g ? shift : 0)], end = [r0, Math.floor(mid[1] + .5)], pts = [[1, 2], [2, 2], [1, 3], [2, 3]], best = pts.reduce((p, q) => err(q) < err(p) - 1e-9 ? q : p);
    const th = Math.atan2(6, 3) / 2, c = Math.cos(th), q = Math.sin(th), l1 = 3.5 + Math.sqrt(11.25), l2 = 3.5 - Math.sqrt(11.25);
    return {
      end, best, err,
      caps: [
        'Quả bóng cam là trọng số thật. Bốn quả xám là bốn điểm nguyên quanh nó.',
        'Mặt đất cao lên theo sai số đầu ra $d^\\top Hd$. Nó thành khe hẹp vì hai đầu vào gần cùng hướng.',
        `Làm tròn số thứ nhất: $${NM(a[0], 2)}$ thành $${r0}$. Lúc này sai số là $${NM(err([r0, a[1]]), 2)}$.`,
        g ? `GPTQ dịch số thứ hai ${shift < 0 ? 'bớt' : 'thêm'} $${NM(Math.abs(shift), 2)}$, từ $${NM(a[1], 2)}$ ${shift < 0 ? 'xuống' : 'lên'} $${NM(mid[1], 2)}$, để về lại đáy thung lũng.` : 'Số thứ hai được làm tròn một mình, không ai báo cho nó biết số thứ nhất vừa bị hụt.',
        `Dừng ở $(${end[0]};\\,${end[1]})$, sai số đầu ra $${NM(err(end), 2)}$.`
      ],
      draw(w, s, {x: t}) {
        const f = ease(s(1)), P = (p, up = 0) => [X(p[0]), Y(p[1]), high(err(p)) * f + up];
        w.surf((x, y) => high(err([x / S + 1.5, y / S + 2.5])) * f, {x: [X(.5), X(2.5)], y: [Y(1.5), Y(3.5)], n: [40, 40], c: 'b', c2: 'p', lo: 0, hi: 1.7, o: .93, wire: 4});
        if (f) [.08, .68, 2.08].forEach((e, i) => { let run = []; const put = () => { if (run.length > 1) w.line(run, i ? 't' : 'g', {r: i ? .009 : .018, o: f * (i ? .55 : 1)}); run = []; }; seq(73, j => { const m = j / 36 * Math.PI, A = Math.sqrt(e / l1) * Math.cos(m), B = Math.sqrt(e / l2) * Math.sin(m), p = [a[0] + A * c - B * q, a[1] + A * q + B * c]; if (p[0] > .5 && p[0] < 2.5 && p[1] > 1.5 && p[1] < 3.5) run.push(P(p, .012)); else put(); }); put(); });
        const done = s(4) > .9;
        pts.forEach(p => { const hit = done && p[0] === end[0] && p[1] === end[1], z = P(p); w.ball(w.add(z, [0, 0, .06]), .085, hit ? 'g' : 'd', {tip: f > .9 ? `Điểm $(${p[0]};\\,${p[1]})$, sai số $${NM(err(p), 2)}$` : `Điểm nguyên $(${p[0]};\\,${p[1]})$`}); w.text(w.add(z, [0, 0, .14]), f > .5 ? N(err(p), 2) : `(${p[0]}; ${p[1]})`, {dy: hit ? -22 : -8, z: 13, w: 700, c: f > .5 && err(p) < .1 ? 'g' : 't'}); });
        const way = [a, [r0, a[1]], mid, end], now = s(4) ? [r0, mix(mid[1], end[1], ease(s(4)))] : s(3) ? [r0, mix(a[1], mid[1], ease(s(3)))] : [mix(a[0], r0, ease(s(2))), a[1]];
        const leg = (p, z, col) => { if (Math.hypot(z[0] - p[0], z[1] - p[1]) > .01) w.line(seq(13, i => P([mix(p[0], z[0], i / 12), mix(p[1], z[1], i / 12)], .03)), col, {r: .024}); };
        if (s(2)) leg(way[0], s(2) < 1 ? now : way[1], 'o'); if (s(3)) leg(way[1], s(3) < 1 ? now : way[2], 'p'); if (s(4)) leg(way[2], now, 'g');
        if (t < .02) w.grip('w', P(a, .12), {r: .12, c: 'o', label: 'Trọng số thật', val: `${N(a[0], 2)}; ${N(a[1], 2)}`}); else { w.ball(P(a, .03), .05, 'o', {tip: `Trọng số thật $(${NM(a[0], 2)};\\,${NM(a[1], 2)})$`}); w.ball(P(now, .13), .12, 'o', {tip: `Đang ở $(${NM(now[0], 2)};\\,${NM(now[1], 2)})$, sai số $${NM(err(now), 2)}$`}); }
        w.text([X(1.5), Y(1.5) - .1, 0], 'trọng số thứ nhất', {c: 'd', z: 12, dy: 14}); w.text([X(2.5) + .1, Y(2.5), 0], 'trọng số thứ hai', {c: 'd', z: 12, dy: 14, dx: 6});
        w.hud(14, 290, `bóng cam: sai số ${N(err(now), 2)}`, {a: 'start', w: 700, c: 'o', o: s(1)});
      }};
  },
  say({k, u, v}) {
    const m = SPACE.qz2valley.make(v, u), ok = m.err(m.end) <= m.err(m.best) + 1e-9;
    return k < 1 ? 'Nắm quả bóng cam để đổi trọng số thật, rồi chạy phim xem nó rơi về điểm nguyên nào.' : k < 2 ? 'Chỗ càng cao thì đầu ra càng lệch. Chạm vào một quả xám để đọc sai số.' : k < 4 ? 'Bước ngang làm bóng leo lên vách. Muốn hạ xuống thì phải dịch số còn lại theo lòng khe.' : ok ? `Điểm $(${m.end[0]};\\,${m.end[1]})$ đúng là điểm thấp nhất trong bốn điểm nguyên.` : `Điểm thấp nhất lại là $(${m.best[0]};\\,${m.best[1]})$, sai số chỉ $${NM(m.err(m.best), 2)}$.`;
  },
  grab: {w(p, {u}) { u.w = [clamp(snap(p[0] / 1.5 + 1.5, .05), 1.1, 1.9), clamp(snap(p[1] / 1.5 + 2.5, .05), 2.3, 2.8)]; }}
};

/* Sang phải: trọng số lớn. Ra xa: đầu vào to. Cao: tích của hai thứ. Hai cách chấm điểm là hai nhát cắt khác nhau. */
SPACE.qz3wanda = {
  view: {at: [1.62, 1.1, .42], span: 4.25, yaw: -28, pitch: 32, floor: 0},
  own: () => ({n: [.2, 1, 2, 8]}),
  make(v, u) {
    const a = [.9, -.5, .3, .1], n = u.n, hit = a.map((x, i) => Math.abs(x) * n[i]), wan = v.m === 'w', score = wan ? hit : a.map(Math.abs), ord = [0, 1, 2, 3].sort((i, j) => score[i] - score[j]), cut = ord.slice(0, 2), err = sum(cut.map(i => hit[i] ** 2)), names = cut.slice().sort().map(i => '$' + NM(a[i], 1) + '$').join(' và ');
    const A = 3.4, B = .33, H = 1.75, X = i => Math.abs(a[i]) * A, line = (score[ord[1]] + score[ord[2]]) / 2;
    return {
      cut, err,
      caps: [
        'Bốn trọng số. Càng sang phải thì độ lớn càng cao.',
        'Càng ra xa thì đầu vào đi qua trọng số ấy càng to, đo trên câu mẫu.',
        `Chiều cao là tích của hai thứ: phần mỗi trọng số góp vào đầu ra. Số $${NM(.9, 1)}$ góp $${NM(hit[0], 2)}$.`,
        `${wan ? 'Bỏ hai số có tích nhỏ nhất' : 'Bỏ hai số có độ lớn nhỏ nhất'}: ${names}.`,
        `Sai số đầu ra bình phương là $${NM(err, 2)}$, tổng diện tích hai hình vuông đỏ.`
      ],
      draw(w, s) {
        const b = ease(s(1)), h = ease(s(2)), c = ease(s(3)), d = ease(s(4));
        w.grid({x: [0, A], y: [0, 8 * B], step: A / 5, o: .8}); w.arrow([0, 0, .01], [A + .4, 0, .01], 'b', {r: .018}); w.text([A + .4, 0, 0], 'độ lớn', {c: 'b', dy: 18, dx: -2}); w.arrow([0, 0, .01], [0, 8 * B + .3, .01], 'p', {r: .018, o: b}); w.text([0, 4.6 * B, 0], 'đầu vào', {c: 'p', a: 'end', dx: -8, o: s(1)});
        a.forEach((x, i) => {
          const y = n[i] * B * b, off = cut.includes(i) ? c : 0, z = Math.max(.03, hit[i] * H * h), col = off > .5 ? 'r' : h ? 'o' : 'b', fade = off ? 1 - .45 * off : 1;
          if (h && h < 1) w.box([X(i) / 2, y / 2, .012], [X(i), Math.max(.01, y), .012], 'o', {o: .35 * Math.sin(Math.PI * h)});
          w.box([X(i), y, z / 2], [.17, .17, z], col, {o: fade, tip: h === 1 ? `$${NM(Math.abs(x), 1)}\\times${NM(n[i], 1)}=${NM(hit[i], 2)}$${off ? ', đã bị bỏ' : ''}` : `Trọng số $${NM(x, 1)}$`}); if (!b) w.ball([X(i), y, .1], .1, 'b', {tip: `Trọng số $${NM(x, 1)}$, độ lớn $${NM(Math.abs(x), 1)}$`});
          if (b) { w.line([[X(i), 0, .012], [X(i), y, .012]], 'p', {r: .014, o: b}); if (b === 1) w.grip('n' + i, [X(i), y, .06], {r: .115, c: 'p', move: 'y', label: `Đầu vào của trọng số ${N(x, 1)}`, val: N(n[i], 1)}); }
          w.text([X(i), 0, 0], N(x, 1), {dy: 15, w: 700, c: off > .5 ? 'd' : 't'}); w.text([X(i), y, z], h > .5 ? N(hit[i], 2) : N(n[i], 1), {dy: b && h < .3 ? -18 : -11, w: 700, c: h > .5 ? (off > .5 ? 'r' : 'o') : 'p', o: b});
          if (d && cut.includes(i)) w.box([X(i) + z / 2 * d + .09, y, z / 2], [z * d, .03, z], 'r', {o: .42, tip: `Hình vuông cạnh $${NM(hit[i], 2)}$, diện tích $${NM(hit[i] ** 2, 2)}$`});
        });
        if (c) { if (wan) { const z = mix(1.5, line * H, c); w.sheet([-.05, -.15, z], [A + .1, 0, 0], [0, 8 * B + .35, 0], 'g', {o: .22 * c}); w.line([[-.05, -.15, z], [A + .05, -.15, z], [A + .05, 8 * B + .2, z], [-.05, 8 * B + .2, z], [-.05, -.15, z]], 'g', {r: .011, o: c}); } else { const x = mix(0, line * A, c); w.sheet([x, -.15, 0], [0, 8 * B + .35, 0], [0, 0, 1.5], 'g', {o: .25 * c}); w.line([[x, -.15, 0], [x, -.15, 1.5], [x, 8 * B + .2, 1.5], [x, 8 * B + .2, 0]], 'g', {r: .011, o: c}); } }
        if (c) w.hud(200, 291, d > .5 ? `sai số đầu ra bình phương: ${N(err, 2)}` : wan ? 'nhát cắt ngang: bỏ cột thấp' : 'nhát cắt dọc: bỏ cột bên trái', {w: 700, c: d > .5 ? 'r' : 'g', o: c});
      }};
  },
  say({k, u}) {
    if (k < 1) return 'Mới nhìn độ lớn thì $0{,}9$ có vẻ quan trọng nhất.'; if (k < 3) return 'Nắm quả bóng tím kéo ra xa hay lại gần để đổi đầu vào của một trọng số.';
    const e = m => SPACE.qz3wanda.make({m}, u).err, x = e('w'), y = e('a'); return x < y - 1e-9 ? `Cắt ngang theo tích mất $${NM(x, 2)}$, cắt dọc theo độ lớn mất $${NM(y, 2)}$.` : `Với đầu vào này hai nhát cắt cùng mất $${NM(x, 2)}$. Kéo bóng tím để chúng khác nhau.`;
  },
  grab: Object.fromEntries([.9, .5, .3, .1].map((a, i) => ['n' + i, (p, {u}) => { u.n = u.n.map((x, j) => j === i ? clamp(snap(p[1] / .33, .1), .1, Math.min(8, snap(1 / a, .1))) : x); }]))
};

/* Cùng dữ liệu và cùng probe với cảnh phẳng. Thêm: mỗi từ đứng cách bức tường của probe bao xa. */
const probes = (() => {
  let memo = null;
  return () => {
    if (memo) return memo;
    const V = 20, D = 6, PER = 8, STR = [0, .3, .8, 1.5, 2.2, 2.4], r = rng(22);
    const E = seq(V, () => seq(D, () => gauss(r))), real = seq(V, t => t % 2), ctrl = seq(3, () => { const k = seq(V, () => r()), top = new Set(seq(V).sort((a, b) => k[a] - k[b] || a - b).slice(0, V / 2)); return seq(V, t => +top.has(t)); }), labs = [real, ...ctrl];
    const tokens = (l, seed) => { const q = rng(seed), out = []; for (let t = 0; t < V; t++) for (let i = 0; i < PER; i++) out.push([t, seq(D, j => E[t][j] + STR[l] * (2 * real[t] - 1) / Math.sqrt(D) + .3 * gauss(q))]); return out; };
    const dot = (a, b) => { let s = 0; for (let i = 0; i < D; i++) s += a[i] * b[i]; return s; };
    const fit = (X, y) => { let w = Array(D).fill(0), b = 0; for (let s = 0; s < 300; s++) { const g = Array(D).fill(0); let gb = 0; X.forEach((x, i) => { const e = sig(dot(w, x) + b) - y[i]; gb += e; for (let j = 0; j < D; j++) g[j] += e * x[j]; }); w = w.map((a, j) => a - .5 * g[j] / X.length); b -= .5 * gb / X.length; } return {w, b}; };
    const near = (tr, x) => { let best = 1e9, k = 0; tr.forEach((z, i) => { let d = 0; for (let j = 0; j < D; j++) d += (z[1][j] - x[j]) ** 2; if (d < best) { best = d; k = i; } }); return tr[k][0]; };
    memo = {labs, at: seq(6, l => {
      const tr = tokens(l, 100 + l), te = tokens(l, 200 + l), who = te.map(([, x]) => near(tr, x));
      return labs.map(lab => {
        const {w, b} = fit(tr.map(z => z[1]), tr.map(z => lab[z[0]])), n = Math.hypot(...w), side = w.map(x => x / n), j = side.reduce((a, x, i) => Math.abs(x) < Math.abs(side[a]) ? i : a, 0), e = seq(D, i => +(i === j) - side[j] * side[i]), m = Math.hypot(...e);
        const spot = seq(V, t => { const z = te.filter(q => q[0] === t).map(q => q[1]); return [sum(z.map(x => (dot(w, x) + b) / n)) / PER, sum(z.map(x => dot(e, x) / m)) / PER]; });
        return {spot, lin: sum(te.map(([t, x]) => +(+(dot(w, x) + b > 0) === lab[t]))) / te.length, mem: sum(te.map(([t], i) => +(lab[who[i]] === lab[t]))) / te.length};
      });
    })};
    return memo;
  };
})();

/* Mỗi tầng là một lớp. Tháp trái tô màu theo nhãn thật, tháp phải tô theo nhãn bốc thăm. Bóng sai phía tường là từ bị đoán sai. */
SPACE.in1layers = {
  view: {at: [0, 0, 1.42], span: 4.7, yaw: -9, pitch: 17, floor: -.05},
  own: () => ({c: 0, t: -1}),
  make(v, u) {
    const T = probes(), lin = v.m === 'lin', Z = l => l * .62, cx = [-1.42, 1.42], acc = (l, j) => T.at[l][j][v.m], two = l => [acc(l, 0), (acc(l, 1) + acc(l, 2) + acc(l, 3)) / 3], tall = .42;
    return {draw(w, s, {k}) {
      const spot = (l, j, t) => { const [a, b] = T.at[l][j].spot[t]; return [cx[j ? 1 : 0] + .9 * Math.tanh(a * .62), .52 * Math.tanh(b * .6), Z(l) + .1]; };
      seq(6, l => {
        const o = l ? ease(s(l)) : 1, [a, b] = two(l); if (!o) return;
        [0, 1].forEach(q => {
          const j = q ? 1 + u.c : 0, lab = T.labs[j]; w.box([cx[q], 0, Z(l)], [2.05, 1.25, .03], l === k ? 's3' : 'l', {o: l === k ? o : .55 * o, tip: `Lớp ${l}, ${q ? `nhãn bốc thăm lần ${u.c + 1}` : 'nhãn thật'}: đúng ${pc(acc(l, j))}`});
          if (lin) w.box([cx[q], 0, Z(l) + tall / 2], [.025, 1.25, tall], 'g', {o: .4 * o});
          seq(20, t => {
            const p0 = spot(Math.max(0, l - 1), j, t), p1 = spot(l, j, t), p = w.lerp(p0, p1, l ? ease(s(l)) : 1), me = u.t === t, right = lin ? (T.at[l][j].spot[t][0] > 0) === !!lab[t] : true, c = lab[t] ? 'b' : 'o';
            if (!lin) w.box([p[0], p[1], Z(l) + .025], [.2, .2, .02], c, {o: .45 * o});
            w.ball(p, me ? .1 : .062, c, {o, tap: 'w' + t, label: `Từ số ${t + 1}`, tip: `Từ số ${t + 1}, nhãn ${lab[t] ? 'xanh' : 'cam'}${lin ? right ? ', đứng đúng phía' : ', đứng sai phía' : ', có ô nhớ riêng'}`});
            if (me && l && s(l) === 1) w.rod(p0, p1, .018, 't', {o: .8});
          });
        });
        w.box([0, 0, Z(l) + .06], [Math.max(.012, (a - b) * 1.7) * o, .12, .12], 'g', {o, tip: `Lớp ${l}: nhãn thật hơn đối chứng ${N(100 * (a - b), 1)} điểm`});
      });
      const now = two(k); w.text([cx[0] - 1.06, 0, Z(k)], 'lớp ' + k, {a: 'end', dx: -4, w: 700});
      w.hud(98, 268, 'nhãn thật', {c: 'b', w: 700}); w.hud(98, 288, pc(now[0]), {c: 'b', w: 700, z: 16}); w.hud(302, 268, 'nhãn bốc thăm', {c: 'o', w: 700}); w.hud(302, 288, pc(now[1]), {c: 'o', w: 700, z: 16}); w.hud(200, 288, `chênh ${N(100 * (now[0] - now[1]), 1)} điểm`, {c: 'g', w: 700});
      w.box([cx[1] + .9, -.95, .1], [.24, .24, .24], 'p', {spin: .4, tap: 'lab', label: 'Bốc thăm nhãn lại', tip: `Đang xem lần bốc ${u.c + 1} trong 3. Con số dưới tháp là trung bình cả ba.`});
    }};
  },
  say({k, u, v}) { const T = probes(); if (u.t >= 0) return `Từ số ${u.t + 1}: nhãn thật là ${T.labs[0][u.t] ? 'xanh' : 'cam'}, nhãn bốc thăm lần này là ${T.labs[1 + u.c][u.t] ? 'xanh' : 'cam'}.`; return v.m === 'mem' ? 'Probe này cho mỗi từ một ô nhớ riêng, nên nhãn nào nó cũng thuộc.' : k < 1 ? 'Tường xanh lá là probe. Bóng xanh nên đứng bên phải, bóng cam bên trái. Chạm khối tím để bốc nhãn khác.' : 'Càng lên cao, tháp trái càng tách hẳn hai màu. Chạm vào một quả bóng để theo nó qua các lớp.'; },
  press(id, {u}) { if (id === 'lab') u.c = (u.c + 1) % 3; else { const t = +id.slice(1); u.t = u.t === t ? -1 : t; } }
};

/* Mặt đất là activation, độ cao là xác suất. Màu của vùng là token đang dẫn đầu. */
SPACE.in1lens = {
  view: {at: [.62, .5, .55], span: 4.5, yaw: -22, pitch: 44, floor: -.05},
  own: () => ({d: [1.2, 0]}),
  make(v, u) {
    const U = [[2, 0], [0, 2], [-1, -1]], W = ['Hà Nội', 'Huế', 'là'], col = ['g', 'o', 'd'], wr = [[.2, .4], [.4, .6], v.w === 'on' ? u.d : [0, 0]], hs = [[0, 0]], H = 1.6; wr.forEach(d => hs.push([hs.at(-1)[0] + d[0], hs.at(-1)[1] + d[1]]));
    const prob = h => soft(U.map(q => ip(q, h))), top = h => Math.max(...prob(h)) * H, land = (i, h) => { const p = prob(h); return Math.max(p[i], Math.max(...p) - .03) * H; };
    return {
      hs, prob,
      caps: hs.map((h, i) => { const p = prob(h); return i === 0 ? 'Chưa lớp nào ghi gì: activation ở gốc, ba token ngang nhau.' : `Lớp ${i} ghi (${N(wr[i - 1][0])}; ${N(wr[i - 1][1])}), activation tới (${N(h[0])}; ${N(h[1])}). Hà Nội ${pc(p[0])}, Huế ${pc(p[1])}.`; }),
      draw(w, s, {k}) {
        const h = stage(hs, s), p = prob(h), up = (q, z = .04) => [q[0], q[1], top(q) + z];
        U.forEach((q, i) => w.surf((x, y) => land(i, [x, y]), {x: [-1.2, 2.4], y: [-1.1, 2], n: [40, 36], c: col[i], lo: 0, hi: H, o: 1, wire: 4}));
        [[2.05, -.45, 0], [-.55, 1.75, 1], [-.8, -.65, 2]].forEach(([x, y, i]) => w.text([x, y, prob([x, y])[i] * H], W[i], {w: 700, c: i === 2 ? 't' : col[i], dy: -10}));
        hs.forEach((q, i) => { if (!i || !s(i) || (q[0] === hs[i - 1][0] && q[1] === hs[i - 1][1])) return; const e = i === k ? h : q, a = hs[i - 1]; w.line(seq(17, j => up([mix(a[0], e[0], j / 16), mix(a[1], e[1], j / 16)])), 'b', {r: .03}); });
        hs.forEach((q, i) => { if (i < k || s(i) === 1) w.ball(up(q), .055, 'b', {tip: i ? `Sau lớp ${i}: ${W.map((n, j) => `${n} ${pc(prob(q)[j])}`).join(', ')}` : 'Gốc: ba token ngang nhau'}); });
        if (k === 3 && s(3) === 1) w.grip('d', up(h, .13), {r: .13, c: 'b', label: 'Lớp 3 đẩy activation tới đâu', val: `${N(wr[2][0])}; ${N(wr[2][1])}`}); else w.ball(up(h, .13), .13, 'b', {tip: 'Activation của token cuối'});
        const lead = p.indexOf(Math.max(...p)); w.hud(200, 290, k ? `nếu dừng ở đây: ${W[lead]} ${pc(p[lead])}` : 'nếu dừng ở đây: ba token bằng nhau', {w: 700, c: k ? (lead === 2 ? 't' : col[lead]) : 'd'});
      }};
  },
  say({k, u, v}) { const m = SPACE.in1lens.make(v, u), p = m.prob(m.hs[3]), g = p[0] > p[1]; return k < 1 ? 'Bóng đứng ở vùng màu nào thì token ấy dẫn đầu. Chỗ càng cao thì nó càng chắc chắn.' : k < 3 ? 'Mỗi lớp đẩy quả bóng đi một đoạn trên bản đồ này. Bản đồ thì đứng yên.' : v.w === 'off' ? 'Lớp 3 bị tắt nên bóng không đi tiếp. Nắm bóng kéo đi là bật lớp 3 lại.' : g ? 'Lớp 3 đã đưa bóng qua khỏi rãnh giữa hai vùng. Kéo bóng lùi lại xem lúc nào Huế thắng.' : 'Bóng còn ở phía Huế. Kéo nó sang phải, qua khỏi rãnh, thì Hà Nội dẫn đầu.'; },
  grab: {d(p, {u, v, set}) { if (v.w === 'off') set('w', 'on'); u.d = [clamp(snap(p[0] - .6, .1), -1.2, 1.6), clamp(snap(p[1] - 1, .1), -1.6, .8)]; }}
};

/* Ba hướng chen trong mặt phẳng. Nhấc chúng lên chiều thứ ba thì đứng vuông góc được và thôi ăn bớt nhau. */
const LIFT = Math.asin(Math.sqrt(1 / 3)) * 180 / Math.PI;
SPACE.in2pack = {
  view: ({u, v}) => { const f = u.up / LIFT, all = v.f === '111'; return {at: [0, -.04, -.02 + f * (all ? .7 : .3)], span: 2.55 + f * (all ? 1.1 : .45), yaw: 20, pitch: 40 - 12 * f, floor: -.03}; },
  own: () => ({up: 0}),
  make(v, u) {
    const [c, z] = vec(u.up), D = [0, 120, 240].map(a => { const d = vec(a); return [c * d[0], c * d[1], z]; }), f = [...v.f].map(Number), x = [0, 1, 2].map(j => sum(f.map((a, i) => a * D[i][j]))), g = ip(D[0], D[1]), raw = D.map(d => { const a = ip(d, x); return Math.abs(a) < 1e-9 ? 0 : a; }), out = raw.map(a => Math.max(0, a)), err = sum(out.map((a, i) => (a - f[i]) ** 2)), col = ['b', 'o', 'g'], on = seq(3).filter(i => f[i]), flat = u.up < .01, nice = (a, d = .005) => Math.abs(a) < d ? 0 : a, show = l => l.map(a => N(nice(a), 2)).join('; ');
    const steps = [[0, 0, 0]]; on.forEach(i => steps.push(steps.at(-1).map((a, j) => a + D[i][j])));
    return {
      err, g,
      caps: [`Ba hướng lệch nhau ${N(Math.acos(clamp(g, -1, 1)) * 180 / Math.PI, 0)} độ. Tích vô hướng của hai hướng bất kỳ là ${N(nice(g), 2)}.`, `Cộng các hướng được bật, activation là (${(flat ? x.slice(0, 2) : x).map(a => N(nice(a, .0005), 3)).join('; ')}).`, `Lấy tích vô hướng với từng hướng, đọc thô ra ${show(raw)}.`, `ReLU bỏ phần âm, còn ${show(out)}. Tổng bình phương sai số là ${N(nice(err), 2)}.`],
      draw(w, s) {
        w.disc([0, 0, -.02], 1.2, [0, 0, 1], 's3', {o: .75}); w.ring([0, 0, -.015], 1, [0, 0, 1], 'd', {r: .006, o: .6});
        const q = s(1) * on.length, k = Math.floor(q), path = steps.slice(0, k + 1); if (q % 1 > 0) path.push(w.lerp(steps[k], steps[k + 1], q - k)); const tip = path.at(-1);
        D.forEach((d, i) => {
          const val = mix(raw[i] * ease(s(2)), out[i], ease(s(3))), e = d.map(a => a * val);
          w.arrow([0, 0, 0], d, col[i], {r: .02, head: .13, o: f[i] ? 1 : .5, tap: 'f' + i, label: `Bật tới feature ${i + 1}`, tip: `Hướng của feature ${i + 1}, ${f[i] ? 'đang bật với độ lớn $1$' : 'đang tắt'}`}); if (!flat) w.dash(d, [d[0], d[1], 0], 'd', {r: .006, gap: .1});
          w.text(d.map((a, j) => a * 1.13 + (j === 2 ? .02 : 0)), s(2) > .5 ? `${i + 1}: ${N(nice(val), 2)}` : i + 1, {w: 700, c: val < -.01 ? 'r' : col[i], z: 15, dy: i === 1 ? -8 : i === 2 ? 8 : 14, dx: i === 2 ? -14 : i ? 0 : 16});
          if (Math.abs(val) > .01) w.rod([0, 0, 0], e, .05, val < 0 ? 'r' : col[i], {tip: `Đọc lại feature ${i + 1} được $${NM(val, 2)}$`}); if (s(2) && !s(3) && w.len(w.sub(x, e)) > .05) w.dash(x, d.map(a => a * raw[i]), 'd', {r: .009, gap: .09, o: s(2)});
        });
        if (s(1)) { w.line(path, 'p', {r: .012}); w.ball(tip, .085, 'p', {tip: `Activation, tổng của ${on.length} hướng đang bật`}); }
        w.grip('up', D[0].map(a => a * .99), {r: .075, c: 'b', move: 'z', label: 'Nhấc ba hướng lên chiều thứ ba', val: N(u.up, 0) + ' độ'});
        w.hud(200, 290, s(3) > .5 ? `sai số ${N(nice(err), 2)}` : s(1) > .5 ? 'bóng tím: activation' : flat ? 'chỉ có hai chiều để đặt ba hướng' : 'đang mượn chiều thứ ba', {w: s(3) > .5 ? 700 : 500, c: s(3) > .5 ? (err > .01 ? 'r' : 'g') : s(1) > .5 ? 'p' : 'd', z: s(3) > .5 ? 16 : 13});
      }};
  },
  say({k, u, v}) { const e = SPACE.in2pack.make(v, u).err; return u.up > LIFT - .5 ? 'Có đủ ba chiều thì ba hướng vuông góc với nhau, đọc lại đúng hoàn toàn.' : u.up ? `Đang nhấc lên ${N(u.up, 0)} độ. Ba hướng bớt chen nhau${k > 2 ? `, sai số còn $${NM(e, 2)}$` : ''}.` : k < 2 ? 'Nắm quả bóng xanh ở đầu hướng 1 rồi nhấc lên: ba hướng sẽ mượn thêm một chiều.' : 'Thanh đậm là phần đọc lại được, mũi tên mảnh dài đúng bằng 1. Thử nhấc quả bóng xanh lên cao.'; },
  press(id, {set}) { set('f', ['100', '110', '111'][+id.slice(1)]); },
  grab: {up(p, {u}) { const a = Math.asin(clamp(p[2], 0, .5774)) * 180 / Math.PI; u.up = a > LIFT - 1.5 ? LIFT : Math.round(a); }}
};

/* 400 activation của cảnh phẳng. Độ cao là phần sai khi dựng lại bằng một hướng: mỗi hướng khoét một rãnh. */
const cloud = (() => { const r = rng(5), D = []; while (D.length < 400) { const f = seq(3, () => r() < .15 ? .5 + .5 * r() : 0), d = vec([76, 104][+(r() < .5)]); if (f.some(a => a)) D.push([0, 1].map(j => f[0] * d[j] + f[1] * vec(210)[j] + f[2] * vec(330)[j])); } return D; })();
const power = sum(cloud.map(x => ip(x, x))), pickOne = A => cloud.map(x => { let k = -1, b = 0; A.forEach((a, i) => { const c = ip(a, x); if (c > b) { b = c; k = i; } }); return [k, b]; }), learnt = {};
const learn = (m, rot) => learnt[m + '/' + rot] || (learnt[m + '/' + rot] = (() => {
  let A = seq(m, i => vec(rot + 360 * i / m)); const keep = [A];
  for (let t = 1; t <= 40; t++) { const S = A.map(() => [0, 0]); pickOne(A).forEach(([k, c], n) => { if (k >= 0) { S[k][0] += c * cloud[n][0]; S[k][1] += c * cloud[n][1]; } }); A = S.map((s, i) => { const n = Math.hypot(...s); return n > 0 ? [s[0] / n, s[1] / n] : A[i]; }); if (t <= 3 || t === 40) keep.push(A); }
  return keep.map(B => { const z = pickOne(B), used = new Set(z.map(q => q[0])); return {ang: B.map(a => (Math.atan2(a[1], a[0]) * 180 / Math.PI + 360) % 360), err: 1 - sum(z.map(q => q[1] ** 2)) / power, dead: B.map((_, i) => !used.has(i))}; });
})());
SPACE.in2dict = {
  view: {at: [0, .02, .2], span: 3.45, yaw: -16, pitch: 50, floor: -.03},
  own: () => ({rot: 20}),
  make(v, u) {
    const S = learn(+v.m, u.rot), last = S.at(-1), far = (a, b) => Math.abs((a - b + 540) % 360 - 180), kind = last.ang.map((a, i) => last.dead[i] ? 'd' : [76, 90, 104, 210, 330].some(b => far(a, b) < 6) ? 'b' : 'o'), n = c => kind.filter(k => k === c).length, R = 1.25, Q = .85;
    const turn = S.reduce((l, q) => { l.push(q.ang.map((a, i) => l.length ? l.at(-1)[i] + ((a - l.at(-1)[i] + 900) % 360 - 180) : a)); return l; }, []);
    return {
      last,
      caps: S.map((q, i) => i === 0 ? `Đặt ${v.m} hướng cách đều nhau. Sai số dựng lại là ${pc(q.err)}.` : i < 4 ? `Vòng ${i}: mỗi hướng xoay về phía các điểm đã chọn nó. Sai số còn ${pc(q.err)}.` : `Sau 40 vòng, sai số ${pc(q.err)}: ${n('b')} hướng trúng feature, ${n('o')} hướng nằm chỗ khác, ${n('d')} hướng không ai chọn.`),
      draw(w, s, {x: t}) {
        const A = stage(turn, s), dir = A.map(vec), e = stage(S.map(q => [q.err]), s)[0], end = s(4) > .5, miss = (x, y) => { let b = 0; for (const d of dir) b = Math.max(b, d[0] * x + d[1] * y); return Math.max(0, x * x + y * y - b * b); };
        w.skin((a, r) => { const x = R * r * Math.cos(a * 2 * Math.PI), y = R * r * Math.sin(a * 2 * Math.PI); return [x, y, miss(x, y) * Q]; }, {n: [96, 10], c: 's3', c2: 'r', lo: 0, hi: .95, o: .95, wire: 0});
        cloud.forEach((p, i) => { if (i % 3 === 0) { const m = miss(...p); w.ball([p[0], p[1], m * Q + .02], .026, 't', {tip: `Một activation, phần sai là $${NM(100 * m / ip(p, p), 0)}\\%$`}); } });
        dir.forEach((d, i) => { const c = end ? kind[i] : 'b', tip = end ? c === 'd' ? 'Không activation nào chọn hướng này' : c === 'b' ? 'Hướng này trúng một feature thật' : 'Hướng này không trùng feature nào' : `Hướng ${i + 1} của từ điển`; w.arrow([0, 0, .03], [d[0] * 1.36, d[1] * 1.36, .03], c, {r: end && c === 'd' ? .012 : .022, head: .13, tip}); });
        [76, 104, 210, 330].forEach(a => { const d = vec(a); w.box([d[0] * 1.5, d[1] * 1.5, .1], [.09, .09, .22], 'g', {spin: a * Math.PI / 180, tip: 'Một feature thật đã tạo ra dữ liệu'}); });
        if (t < .02) w.grip('rot', [dir[0][0] * 1.4, dir[0][1] * 1.4, .05], {r: .09, c: 'b', label: 'Xoay chỗ đặt ban đầu', val: u.rot + ' độ'});
        w.hud(14, 290, 'cọc xanh lá: feature thật', {a: 'start', z: 12, c: 'g'}); w.hud(386, 290, `sai số ${pc(e)}`, {a: 'end', w: 700, z: 16, c: 'r'}); if (end && n('o')) w.hud(14, 272, 'cam: nằm chỗ khác', {a: 'start', z: 12, c: 'o'});
      }};
  },
  say({k, u, v}) { const m = SPACE.in2dict.make(v, u).last; return k < 1 ? 'Chỗ càng đỏ và cao thì dựng lại càng sai. Nắm đầu mũi tên để đổi chỗ xuất phát.' : k < 4 ? 'Mỗi hướng khoét một rãnh. Cả vòng cùng xoay để các chấm rơi vào đáy rãnh.' : `Xuất phát từ ${u.rot} độ, sai số cuối là $${NM(100 * m.err, 1)}\\%$. Đổi chỗ xuất phát rồi chạy lại, các hướng có thể dừng ở chỗ khác.`; },
  grab: {rot(p, {u}) { u.rot = (snap(Math.atan2(p[1], p[0]) * 180 / Math.PI, 5) + 360) % 360; }}
};

/* Mặt đất là mọi prompt có thể có, độ cao là xác suất trả lời "có". Sửa trọng số là nghiêng cả mặt này. */
SPACE.in4twin = {
  view: {at: [1.2, .7, .52], span: 4.75, yaw: -24, pitch: 36, floor: -.03},
  own: () => ({q: [4.2, 2.8]}),
  make(v, u) {
    const a = [.5, -1], d = v.m === 'a' ? [-1, 0] : [0, 5], b = [a[0] + d[0], a[1] + d[1]], use = [4, 0], odd = [0, 2], S = .62, H = 1.45, Z0 = H + .3, many = seq(8, i => [2 + .4 * i, .09 * (i % 2 ? -1 : 1) * (1 + i % 3)]), pr = (w, x) => sig(ip(w, x)), P0 = [use, odd].map(x => pr(a, x)), P1 = [use, odd].map(x => pr(b, x));
    return {
      caps: [`Trước khi sửa: prompt thường được trả lời “có” $${NM(100 * P0[0], 0)}\\%$, prompt lạ $${NM(100 * P0[1], 0)}\\%$.`, `Cộng vào trọng số một mũi tên dài $${NM(Math.hypot(...d), 0)}$.`, `Prompt thường: điểm số đổi $${NM(ip(d, use), 0)}$, xác suất “có” thành $${NM(100 * P1[0], 0)}\\%$.`, `Prompt lạ: điểm số đổi $${NM(ip(d, odd), 0)}$, xác suất “có” thành $${NM(100 * P1[1], P1[1] > .99 ? 2 : 0)}\\%$.`],
      draw(w, s) {
        const e = ease(s(2)), c = [mix(a[0], b[0], e), mix(a[1], b[1], e)], at = (x, m = c) => [x[0] * S, x[1] * S, pr(m, x) * H], two = x => `$${NM(100 * pr(a, x), 0)}\\%$ ${e ? `thành $${NM(100 * pr(c, x), 0)}\\%$` : ''}`;
        w.surf((x, y) => pr(c, [x / S, y / S]) * H, {x: [-1 * S, 5 * S], y: [-1.6 * S, 4.2 * S], n: [36, 36], c: 's3', c2: 'g', lo: 0, hi: H, o: .9, wire: 4});
        many.forEach(x => w.ball(w.add(at(x), [0, 0, .05]), .055, 'b', {tip: `Một prompt thường gặp, trả lời “có” ${two(x)}`}));
        [[use, 'b', 'thường', s(2)], [odd, 'p', 'lạ', s(3)]].forEach(([x, col, name, on], i) => {
          const z = at(x), o = at(x, a); if (e && Math.abs(z[2] - o[2]) > .06) { w.rod(o, z, .02, col, {o: .8}); w.ring(o, .09, [0, 0, 1], col, {r: .012, m: 20}); }
          w.ball(w.add(z, [0, 0, .09]), .1, col, {tip: `Prompt ${name}: “có” ${two(x)}`}); w.text(w.add(z, [0, 0, .2]), `${name} ${N(100 * (i && on < .5 ? P0[i] : pr(c, x)), 0)}%`, {w: 700, c: col, dy: -10, o: i && e && on < 1 ? Math.max(1 - e, on) : 1});
        });
        const g = ease(s(1)), W0 = [2.6 * S, v.m === 'a' ? 0 : -1 * S, Z0], tip = [W0[0] + d[0] * S * g, W0[1] + d[1] * S * g, Z0];
        if (s(1)) { w.arrow(W0, tip, 'o', {r: .035, tip: `Thay đổi trọng số, dài $${NM(Math.hypot(...d), 0)}$`}); w.text(w.lerp(W0, tip, v.m === 'a' ? 1 : .75), 'thay đổi: ' + N(Math.hypot(...d), 0), {w: 700, c: 'o', a: 'end', dx: v.m === 'a' ? -9 : -14, dy: 2, o: s(1)}); }
        const q = at(u.q); w.grip('q', w.add(q, [0, 0, .08]), {r: .09, c: 'r', label: 'Prompt của bạn', val: `có ${N(100 * pr(c, u.q), 0)}%`}); if (e && Math.abs(q[2] - at(u.q, a)[2]) > .06) w.rod(at(u.q, a), q, .015, 'r', {o: .8});
        w.hud(14, 290, 'cao = xác suất trả lời “có”', {a: 'start', c: 'd', z: 12});
      }};
  },
  say({k, u, v}) { const a = [.5, -1], b = v.m === 'a' ? [-.5, -1] : [.5, 4], p = m => 100 * sig(ip(m, u.q)); return k < 2 ? `Quả bóng đỏ là prompt của bạn, đang được trả lời “có” $${NM(p(a), 0)}\\%$. Kéo nó đi khắp mặt này.` : `Prompt của bạn: từ $${NM(p(a), 0)}\\%$ thành $${NM(p(b), 0)}\\%$. ${v.m === 'a' ? 'Kéo nó sang trái, về mép dốc, xem chỗ nào không đổi.' : 'Kéo nó về hàng bóng xanh xem nó đổi bao nhiêu.'}`; },
  grab: {q(p, {u}) { u.q = [clamp(snap(p[0] / .62, .1), -.8, 4.8), clamp(snap(p[1] / .62, .1), -1.4, 4)]; }}
};

}

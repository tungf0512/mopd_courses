{ const K = ANIM_V5.kit;
/* Mục tiêu, điểm số, điểm mốc, cầu thang lời giảng, hai trạng thái, máy chờ nhau: những cảnh từng để phẳng. */
const {N, NM, pc, mix, sum, seq, clamp, sig} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* 32 trạng thái của năm bit. Mỗi bit là một hướng, lật một bit là đi một cạnh, độ cao là số bit đang bật. */
SPACE.bitflip = {
  view: {at: [.05, 0, 1.5], span: 4.25, yaw: -20, pitch: 13, floor: -.12},
  own: () => ({g: null}),
  make(v, u) {
    const E = seq(5, i => { const a = (70 + 72 * i) * Math.PI / 180; return [1.12 * Math.cos(a), 1.12 * Math.sin(a), .6]; }), at = b => [0, 1, 2].map(d => sum(E.map((e, i) => +b[i] * e[d]))), all = seq(32, i => i.toString(2).padStart(5, '0'));
    const h = v.m === 'h', go = '11110', way = ['00000', '10000', '10010', '10110', '10111'], end = way[4], pick = u.g || end, hit = way.indexOf(pick, 1), far = (a, b) => [...a].filter((x, i) => x !== b[i]).length, st = [way[0], way[1], way[2], end, end];
    return {
      hit, pick, end,
      caps: ['Trạng thái gồm năm bit, kèm một mục tiêu. Mỗi bước lật một bit, tức là đi dọc một cạnh.', 'Lật bit 1. Chưa khớp mục tiêu nên được 0 điểm.', 'Lật bit 4. Vẫn chưa khớp, 0 điểm.', 'Lật thêm hai bit nữa thì hết lượt. Vẫn 0 điểm.',
        !h ? 'Bộ nhớ toàn điểm 0, nên không có gì để phân biệt các hành động.' : pick === end ? 'Lưu thêm một bản với mục tiêu đổi thành nơi đã tới. Bản này được 1 điểm.' : hit > 0 ? `Đổi mục tiêu thành ${pick}, nơi agent có đi qua. Bản này được 1 điểm ở lần lật thứ ${hit}.` : `Đổi mục tiêu thành ${pick}, nơi agent chưa hề bước tới. Bản này vẫn 0 điểm.`],
      draw(w, s, {k}) {
        const f = h ? ease(s(4)) : 0, won = f > .95 && hit > 0;
        all.forEach(b => [...b].forEach((x, i) => { if (x === '0') w.rod(at(b), at(b.slice(0, i) + '1' + b.slice(i + 1)), .009, 'd', {o: .34}); }));
        const seg = [s(1), s(2), part(s(3), 0, .5), part(s(3), .5, 1)].map(ease), stop = won ? hit : 4;
        seg.forEach((t, i) => { if (t) w.rod(at(way[i]), w.lerp(at(way[i]), at(way[i + 1]), t), .042, won && i < stop ? 'g' : 'b', {tip: `Lật bit ${[1, 4, 3, 5][i]}`}); });
        all.forEach(b => { const i = way.indexOf(b), seen = i >= 0 && (i ? seg[i - 1] === 1 : 1), goal = b === go, tap = h && k === 4 ? {tap: b, label: `Thử mục tiêu ${b}`} : {}; w.ball(at(b), goal ? .13 : seen ? .1 : .06, goal ? 'p' : seen ? 'b' : 'd', {tip: goal ? `Mục tiêu gốc: ${b}` : `Trạng thái ${b}, cách mục tiêu gốc ${far(b, go)} lần lật`, ...tap}); });
        w.ring(at(go), .25, [0, 0, 1], 'p', {r: .022, o: 1 - .5 * f}); w.text(at(go), 'mục tiêu ' + go, {c: 'p', w: 700, dy: -24, dx: 4, o: 1 - .45 * f});
        const i = seg.reduce((a, t, j) => t ? j : a, 0), me = seg[0] ? w.lerp(at(way[i]), at(way[i + 1]), seg[i]) : at(way[0]); w.ball(me, .16, 'r', {tip: `Agent đang ở ${st[k]}`});
        w.text(me, st[k], {c: 'r', w: 700, a: 'start', dx: 13, dy: k ? 18 : 6, o: pick === end ? 1 : 1 - f});
        if (f) { const a = at(go), b = at(pick), p = w.add(w.lerp(a, b, f), [0, 0, .7 * Math.sin(Math.PI * f)]); w.ball(p, .2, 'o', {o: f > .95 ? .55 : 1, tip: `Mục tiêu mới: ${pick}`}); w.ring(p, .3, [0, 0, 1], 'o', {r: .028}); w.text(p, pick === end ? 'mục tiêu mới' : 'mục tiêu mới ' + pick, {c: 'o', w: 700, dy: -26, dx: at(pick)[0] > .2 ? 12 : 0}); }
        w.hud(200, 290, won ? 'phần thưởng: 1' : 'phần thưởng: 0', {c: won ? 'g' : k ? 'r' : 'd', w: 700, z: 17});
      }};
  },
  say({k, u, v}) { const f = SPACE.bitflip.make(v, u); return k < 1 ? 'Mỗi chấm là một trong 32 trạng thái. Càng lên cao thì càng nhiều bit đang bật.' : k < 4 ? 'Chỉ đúng một chấm tím cho điểm. Agent đi ngang qua bao nhiêu chấm khác cũng được 0.' : v.m !== 'h' ? 'Con đường vẫn còn đó, nhưng không bước nào được điểm. Với 40 bit thì có hơn một nghìn tỉ chấm mà chỉ một chấm tím.' : f.hit > 0 ? 'Chạm vào chấm khác để thử làm mục tiêu. Chấm nào thì con đường này được điểm?' : `Con đường không ghé ${f.pick}, nên nó không dạy được cách tới đó. Thử một chấm nằm trên đường.`; },
  press(id, {u}) { u.g = id; }
};

/* Mỗi bước là một hàng, hàng mới đứng gần người xem. Khối cam là điểm còn muốn, khối xanh lá là điểm đã nhận. */
SPACE.rtg = {
  view: {at: [.02, -.12, .85], span: 5.55, yaw: -40, pitch: 27, floor: -.02},
  own: () => ({g: 10}),
  make(v, u) {
    const r = [3, 0, 4, 2, 1], g = [u.g]; r.forEach(a => g.push(g.at(-1) - a)); const got = g.map(a => u.g - a), h = .2, Y = i => 2.1 - i * .84, XO = -.75, XG = .85, B = .5;
    return {
      g,
      caps: g.map((a, i) => i ? `Bước ${i}: nhận được ${r[i - 1]}, ${a < 0 ? `đã vượt mục tiêu ${-a}` : `mục tiêu còn lại ${a}`}.` : `Đặt mục tiêu tổng phần thưởng là ${u.g}.`),
      draw(w, s, {k}) {
        w.sheet([XO - .45, Y(5) - .4, 0], [.9, 0, 0], [0, 5 * .84 + .8, 0], 'o', {o: .1}); w.sheet([XG - .45, Y(5) - .4, 0], [.9, 0, 0], [0, 5 * .84 + .8, 0], 'g', {o: .1});
        seq(5, i => { const t = s(i + 1); w.box([.05, Y(i + 1), .09], [.34, .3, .18], 'b', {o: t ? 1 : .3, tip: `Hành động ${i + 1}: mô hình đọc số ${g[i]} rồi mới chọn`}); if (k === i + 1 || !k && !i) w.text([.05, Y(i + 1), .18], `làm ${i + 1}`, {c: 'b', w: 700, dy: -8}); });
        g.forEach((a, i) => {
          const t = i ? s(i) : 1; if (!t) return; const slide = ease(part(t, 0, .45)), fly = ease(part(t, .45, 1)), y = i ? mix(Y(i - 1), Y(i), slide) : Y(0), pay = i ? r[i - 1] : 0, was = i ? g[i - 1] : a, now = i === k, tip = `Trước bước ${i + 1}, mô hình đọc số ${a}`;
          const cube = (x, yy, n, c, o) => w.box([x, yy, (n + .5) * h], [B, B, h * .9], c, o);
          for (let n = 0; n < Math.max(0, a); n++) cube(XO, y, n, 'o', i < 5 ? {tip} : {tip: `Hết năm bước, còn thiếu ${a}`});
          for (let n = 0; n < (i ? got[i - 1] : 0); n++) cube(XG, y, n, 'g', {tip: `Đã nhận ${got[i]} điểm sau ${i} bước`});
          for (let n = 0; n < pay; n++) { const from = was - 1 - n, to = got[i - 1] + n, zz = mix(from, to, fly) + 3.2 * Math.sin(Math.PI * fly); if (from >= 0) cube(mix(XO, XG, fly), y, zz, fly > .5 ? 'g' : 'o', {tip: `Phần thưởng bước ${i}: +${pay}`}); else { cube(XG, y, to + 5 * (1 - fly), 'g', {o: fly}); cube(XO, y, from, 'r', {o: fly, tip: `Vượt mục tiêu ${-a}`}); } }
          if (i && !pay && fly) w.text([XG, y, got[i] * h], '+0', {c: 'g', w: 700, dy: -8, o: now ? fly : 0}); else if (pay && now) w.text([XG, y, got[i] * h], '+' + pay, {c: 'g', w: 700, z: 16, dy: -8, o: fly});
          w.text([XO, y, Math.max(0, a) * h], N(a), {c: a < 0 ? 'r' : 'o', w: 700, z: now ? 18 : 13, dy: i ? -6 : -20, o: i ? fly : 1});
        });
        w.text([XO, Y(5) - .4, 0], 'còn lại', {c: 'o', w: 700, dy: 14}); w.text([XG, Y(5) - .4, 0], 'đã nhận', {c: 'g', w: 700, dy: 14});
        w.grip('g', [XO, Y(0), u.g * h + .1], {r: .13, c: 'p', move: 'z', label: 'Tổng thưởng mong muốn', val: u.g + ' điểm'});
      }};
  },
  say({k, u, v}) { const last = SPACE.rtg.make(v, u).g.at(-1); return k < 1 ? 'Chồng khối cam là con số mô hình đọc trước khi làm bước 1. Kéo chấm tím để ra lệnh khác.' : k < 5 ? 'Mỗi khối rời chồng cam thì sang chồng xanh lá, nên hai chồng cộng lại luôn bằng mục tiêu ban đầu.' : last ? `Mục tiêu ${u.g} mà năm phần thưởng này cộng lại chỉ là 10, nên cuối ván ${last > 0 ? 'còn thiếu ' + last : 'vượt ' + -last}. Ở đây ta giữ nguyên phần thưởng để dễ so, mô hình thật có thể làm khác đi.` : 'Năm phần thưởng cộng lại đúng 10, nên mục tiêu về 0. Thử đặt mục tiêu 14 hoặc 7 xem cuối ván còn lại gì.'; },
  grab: {g(p, {u}) { u.g = clamp(Math.round((p[2] - .1) / .2), 6, 14); }}
};

/* Ba câu đứng ở ba góc, mỗi cặp một thanh nối. Thanh càng dốc thì trận càng dễ đoán. Nâng cả ba lên, độ dốc không đổi. */
SPACE.btpair = {
  view: ({u}) => ({at: [-.15, .1, -.28 + .5 * u.c], span: 4.35, yaw: -15, pitch: 25, floor: -1.75}),
  own: () => ({c: 0, alt: false}),
  make(v, u) {
    const g = [[0, 1], [0, 2], [1, 2], [2, 0], [0, 1]], Z = [[0, 0, 0]], pr = [], nm = ['A', 'B', 'C'], P = [[-1.6, -.6], [1.6, -.6], [.05, 1.25]], S = 1.02;
    g.forEach(([a, b]) => { const z = [...Z.at(-1)], p = sig(z[a] - z[b]); pr.push(p); z[a] += 1.2 * (1 - p); z[b] -= 1.2 * (1 - p); Z.push(z); });
    return {
      g, pr, nm,
      caps: Z.map((_, i) => i ? `${nm[g[i - 1][0]]} thắng ${nm[g[i - 1][1]]}. Mô hình đã đoán điều này với xác suất ${pc(pr[i - 1])}, nên chỉnh điểm ${N(1.2 * (1 - pr[i - 1]))}.` : u.c ? `Ba câu trả lời bắt đầu với điểm bằng nhau, đều là $${NM(u.c, 1)}$.` : 'Ba câu trả lời đều bắt đầu với điểm bằng 0.'),
      draw(w, s, {k}) {
        const t = k ? s(k) : 1, d = ease(part(t, .3, 1)), old = Z[Math.max(0, k - 1)], z = Z[k].map((a, i) => mix(old[i], a, d) + u.c), top = i => [P[i][0], P[i][1], z[i] * S], on = k ? g[k - 1] : [], low = z[2] < (z[0] + z[1]) / 2 - .3;
        w.sheet([-2.15, -1.05, 0], [4.3, 0, 0], [0, 2.8, 0], 'd', {o: .13}); w.line([[-2.15, 1.75, 0], [-2.15, -1.05, 0], [2.15, -1.05, 0], [2.15, 1.75, 0]], 'd', {r: .009, o: .7});
        P.forEach((p, i) => {
          w.rod([p[0], p[1], -1.75], [p[0], p[1], Math.max(z[i] * S, 0)], .035, 'd'); if (Math.abs(z[i]) > .01) w.box([p[0], p[1], z[i] * S / 2], [.34, .34, Math.abs(z[i] * S)], 'b', {tip: `Điểm của câu ${nm[i]}: $${NM(z[i])}$`});
          const lose = on[1] === i; w.box(top(i), [.62, .62, .09], on[0] === i ? 'g' : lose ? 'r' : 'b', {tip: `Câu ${nm[i]}: $${NM(z[i])}$ điểm`, ...(lose ? {tap: 'alt', label: `Xem nếu câu ${nm[i]} thắng trận này`} : {})});
        });
        [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => {
          const p = sig(z[a] - z[b]), live = on.includes(a) && on.includes(b), A = top(a), B = top(b), up = p >= .5 ? [a, b, p] : [b, a, 1 - p]; w.rod(A, B, live ? .05 : .032, live ? 'o' : 'd', {tip: `${nm[a]} hơn ${nm[b]} với xác suất ${pc(p)}`});
          w.text(w.lerp(A, B, b === 1 ? .42 : low ? (a ? .54 : .6) : a ? .54 : .5), `${nm[up[0]]} hơn ${nm[up[1]]} ${pc(Math.round(up[2] * 100) / 100)}`, {c: live ? 'o' : 'd', w: live ? 700 : 500, z: live ? 13 : 12, dy: b === 1 ? (low ? -12 : 20) : low ? 18 : -13, dx: b === 1 ? 0 : a ? (low ? 10 : 30) : low ? -34 : -32});
        });
        if (k) {
          const [a, b] = on, n = 1.2 * (1 - pr[k - 1]), slab = (i, lo, hi, c, o, dx = 0, sz = .48) => w.box([P[i][0] + dx, P[i][1], (lo + hi) / 2 * S], [sz, sz, Math.max(.01, (hi - lo) * S)], c, o);
          if (d < 1) { const f = ease(part(t, 0, .75)), q = w.lerp([P[b][0], P[b][1], (old[b] + u.c - n / 2) * S], [P[a][0], P[a][1], (old[a] + u.c + n / 2) * S], f); w.box(w.add(q, [0, 0, .7 * Math.sin(Math.PI * f)]), [.48, .48, n * S], 'g', {o: .9}); }
          else slab(a, old[a] + u.c, z[a], 'g', {tip: `Câu thắng được cộng $${NM(n)}$, vì kết quả này chỉ được đoán ${pc(pr[k - 1])}`});
          slab(b, z[b], old[b] + u.c, 'r', {o: .4 * d, tip: `Câu thua bị trừ $${NM(n)}$, đúng bằng phần câu kia được cộng`}); w.text(top(a), '+' + N(n), {c: 'g', w: 700, z: 17, a: a === 2 ? 'middle' : a ? 'start' : 'end', dx: a === 2 ? 0 : a ? -6 : -28, dy: a === 2 && !low ? -35 : a ? -16 : 4, o: part(d, .6, 1)});
          if (u.alt) { const m = 1.2 * pr[k - 1], x = b ? .62 : -.62; slab(b, old[b] + u.c, old[b] + u.c + m, 'p', {o: .75, tip: `Nếu ${nm[b]} thắng thì mỗi bên chỉ đổi $${NM(m)}$`}, x, .4); w.text([P[b][0] + x, P[b][1], (old[b] + u.c + m) * S], `+${N(m)} nếu ${nm[b]} thắng`, {c: 'p', w: 700, dy: -10, a: b === 1 ? 'end' : b ? 'middle' : 'start', dx: b === 1 ? 26 : b ? 14 : -46}); }
        }
        P.forEach((p, i) => w.text(top(i), `${nm[i]}: ${N(z[i])}`, {w: 700, z: 15, dy: i < 2 || low ? 27 : -16}));
        w.rod([-2.6, -.6, -.6 * S], [-2.6, -.6, S], .014, 'd'); w.grip('c', [-2.6, -.6, u.c * S], {r: .12, c: 'p', move: 'z', label: 'Cộng cùng một số vào cả ba điểm', val: N(u.c, 1)});
      }};
  },
  say({k, u, v}) {
    const f = SPACE.btpair.make(v, u); if (u.c) return `Cả ba điểm đều được cộng $${NM(u.c, 1)}$, vậy mà ba thanh nối vẫn dốc y như cũ. Mọi xác suất đứng yên: chỉ hiệu điểm có nghĩa.`;
    if (!k) return 'Ba thanh nối đang nằm ngang nên trận nào cũng 50%. Kéo chấm tím để cộng cùng một số vào cả ba điểm.';
    const [a, b] = f.g[k - 1].map(i => f.nm[i]), p = f.pr[k - 1];
    return u.alt ? `${a} thắng thì đổi ${N(1.2 * (1 - p))}, ${b} thắng thì đổi ${N(1.2 * p)}. Hai số luôn cộng lại thành 1,2, bên nào ít được mong đợi hơn thì đổi nhiều hơn.` : `Khối xanh lá là phần điểm vừa chuyển từ ${b} sang ${a}, còn thanh cam ghi dự đoán mới sau khi chỉnh. Chạm vào đĩa đỏ của ${b} để xem nếu kết quả ngược lại.`;
  },
  grab: {c(p, {u}) { u.c = clamp(Math.round(p[2] / 1.02 * 10) / 10, -.6, 1); }},
  press(id, {u}) { u.alt = !u.alt; }
};

/* Mặt cong theo hai thứ: câu nằm ở đâu và mốc đặt ở đâu. Vách dốc luôn chạy dọc theo chỗ câu nằm đúng mốc. */
SPACE.kto = {
  view: {at: [.02, -.08, .82], span: 5.15, yaw: -24, pitch: 29, floor: -.03},
  own: () => ({m: 0}),
  make(v, u) {
    const G = v.m === 'g', xs = G ? [-3, -1.5, 0, 1.5, 3] : [3, 1.5, 0, -1.5, -3], F = x => sig(x) * (1 - sig(x)), rel = xs.map(x => x - u.m), X = d => d * .74, Y = m => -m * .78, H = 2.1, at = (d, m) => [X(d), Y(m), H * sig(d - m)], word = G ? 'đẩy lên' : 'kéo xuống';
    return {
      rel, F,
      caps: rel.map(x => Math.abs(x) > .01 ? `Câu nằm ${x > 0 ? 'trên' : 'dưới'} mốc ${N(Math.abs(x))} đơn vị: lực ${word} là ${N(F(x), 3)}.` : `Câu nằm đúng ở mốc: lực ${word} mạnh nhất, bằng ${N(F(x), 3)}.`),
      draw(w, s, {k}) {
        const q = s(1), x = k ? mix(xs[k - 1], xs[k], ease(s(k))) : xs[0], c = G ? 'g' : 'r';
        w.skin((a, b) => at(mix(-3.4, 3.4, a), mix(2, -2, b)), {n: [44, 24], c: 'b', c2: 'o', shade: (a, b) => q * F(mix(-3.4, 3.4, a) - mix(2, -2, b)) * 4, o: .82, wire: 4});
        const line = seq(41, i => w.add(at(mix(-3.4, 3.4, i / 40), u.m), [0, 0, .025])); w.line(line, 't', {r: .024});
        const flag = w.add(at(u.m, u.m), [0, 0, .85]); w.rod([X(u.m), Y(u.m), 0], flag, .024, 'p', {tip: 'Mốc: mức trung bình của chính mô hình'}); w.text(flag, 'mốc', {c: 'p', w: 700, z: 15, dy: -15});
        const pull = (d, o, tip) => { const f = F(d - u.m), sl = H * f / .74, n = Math.hypot(1, sl), l = (G ? 1 : -1) * f * 4, e = (G ? 1 : -1) * (o < 1 ? .05 : .12) / n, p = w.add(at(d, u.m), [e, 0, .14 + e * sl]); w.arrow(p, w.add(p, [l / n, 0, l * sl / n]), c, {r: .04 * (o < 1 ? .7 : 1), head: .2, o, tip}); };
        xs.forEach((d, i) => { if (i < k) { w.ball(w.add(at(d, u.m), [0, 0, .06]), .07, c, {o: .6, tip: `Ở đây lực là $${NM(F(d - u.m), 3)}$`}); pull(d, .8, `Ở đây lực là $${NM(F(d - u.m), 3)}$`); } });
        const p = w.add(at(x, u.m), [0, 0, .14]); w.ball(p, .15, c, {tip: `Câu này nằm ${x > u.m ? 'trên' : 'dưới'} mốc $${NM(Math.abs(x - u.m))}$`}); pull(x, 1, `Lực ${word}: $${NM(F(x - u.m), 3)}$`);
        w.text(p, `lực ${N(F(x - u.m), 3)}`, {c, w: 700, z: 16, dy: Math.abs(x - u.m) < 1 && Math.abs(x) < 2 ? 34 : -22, dx: x > 2 ? -14 : Math.abs(x) < 1 && Math.abs(x - u.m) < 1 ? 38 : x < -2 ? 6 : -26});
        w.arrow([X(-2.2), Y(2) - .22, 0], [X(2.2), Y(2) - .22, 0], 'd', {r: .014, head: .13}); w.text([X(1), Y(2) - .22, 0], 'log-ratio của câu', {c: 'd', dy: 17, dx: 10});
        w.grip('m', flag, {r: .12, c: 'p', move: [X(1), Y(1), 0], label: 'Điểm mốc', val: N(u.m, 1)});
      }};
  },
  say({k, u, v}) { const f = SPACE.kto.make(v, u), best = f.rel.reduce((a, x, i) => Math.abs(x) < Math.abs(f.rel[a]) ? i : a, 0); return u.m ? `Mốc đang đặt lệch ${N(Math.abs(u.m), 1)} đơn vị về phía ${u.m > 0 ? 'cao' : 'thấp'}. Câu và mô hình không đổi, nhưng chỗ dốc nhất đã dời: giờ câu ở bước ${best} chịu lực mạnh nhất.` : k < 1 ? 'Đường đậm là lát cắt ứng với mốc hiện tại. Kéo chấm tím để đặt mốc ở chỗ khác.' : 'Mũi tên dài là lực mạnh. So những mũi tên để lại dọc đường: ở đâu dài nhất, ở đâu gần như biến mất?'; },
  grab: {m(p, {u}) { u.m = clamp(Math.round(-p[1] / .78 * 2) / 2, -1.5, 1.5) || 0; }}
};

/* Lời giảng là cầu thang: bậc cao bằng độ bất ngờ, cả cầu thang cao bằng tổng, độ dốc chung là trung bình. */
SPACE.teachsteps = {
  view: {at: [2.24, .75, .93], span: 5, yaw: -24, pitch: 23, floor: -.02},
  own: () => ({n: 20}),
  make(v, u) {
    const list = m => m === 's' ? Array(10).fill(.5) : [...Array(4).fill(.999), .01, ...Array(m === 'p' ? 5 + u.n : 5).fill(.999)], W = .168, H = .335, D = .62;
    const lane = m => { const p = list(m), sp = p.map(x => -Math.log(x)), c = [0]; sp.forEach(x => c.push(c.at(-1) + x)); return {m, sp, c, n: p.length, tot: c.at(-1), avg: c.at(-1) / p.length, mx: Math.max(...sp)}; };
    const L = [v.m, ...['j', 'p', 's'].filter(m => m !== v.m)].map(lane), me = L[0], name = {j: 'một cú nhảy', s: 'mười bước nhỏ', p: `thêm ${u.n} câu thừa`};
    return {
      me,
      caps: ['Mỗi bậc cao bằng độ bất ngờ của một bước đối với học trò.', `Xếp các bậc chồng lên nhau. Xác suất viết được trọn bài là $${NM(Math.exp(-me.tot), 5)}$.`, `Độ bất ngờ trung bình là ${N(me.avg)} nat.`, `Bước gập ghềnh nhất là ${N(me.mx)} nat, tức xác suất $e^{-${NM(me.mx)}}\\approx${NM(Math.exp(-me.mx))}$.`],
      draw(w, s, {k}) {
        const up = ease(s(1)), bad = me.mx > 2;
        L.forEach((l, j) => {
          const y = j * 1.05, o = j ? .3 : 1;
          w.sheet([-.08, y - D / 2 - .06, 0], [l.n * W + .16, 0, 0], [0, D + .12, 0], j ? 'd' : 'b', {o: j ? .16 : .2});
          l.sp.forEach((x, i) => {
            const lo = l.c[i] * H * up, h = Math.max(x * H, .022), X = (i + .5) * W, hot = !j && x === l.mx && bad && s(3); if (j && !up) return;
            if (lo > .01) w.box([X, y, lo / 2], [W * .96, D, lo], 's3', {o: j ? .22 : 1}); w.box([X, y, lo + h / 2], [W * .92, D, h], hot ? 'r' : 'b', {o: j ? .38 * up : o, tip: `${name[l.m][0].toUpperCase() + name[l.m].slice(1)}, bước ${i + 1}: $${NM(x, x < .01 ? 3 : 2)}$ nat`});
          });
          const end = [l.n * W, y, l.tot * H * up], long = l.m === 'p' && l.n > 22, p = N(Math.exp(-l.tot), l.m === 's' ? 5 : 2), read = s(3) > .5 ? ': ' + N(l.mx) : s(2) > .5 ? ': ' + N(l.avg) : up > .5 ? ': ' + p : '';
          if (j) w.text(end, name[l.m] + read, {c: 'd', a: long ? 'end' : 'start', dx: long ? 6 : 8, dy: long ? -14 : -2}); else { w.text([0, y - D / 2, 0], name[l.m], {c: 'b', w: 700, a: 'start', dy: 18}); if (up) w.text(end, 'cả bài: ' + p, {w: 700, a: long ? 'end' : 'start', dx: long ? 0 : 17, dy: long ? -20 : -4, o: up * (1 - part(s(2), 0, .4))}); }
        });
        const r = s(2), y = -D / 2 - .03; if (r) { const a = [0, y, .03], b = [me.n * W, y, me.tot * H + .03]; w.rod(a, w.lerp(a, b, r), .032, 'o', {tip: `Trung bình: $${NM(me.avg)}$ nat mỗi bước`}); w.text(w.lerp(a, b, me.m === 'p' ? .5 : .82), `trung bình ${N(me.avg)}`, {c: 'o', w: 700, a: 'start', dx: 8, dy: me.m === 'p' ? 22 : 24, o: part(r, .5, 1)}); }
        const t = s(3), stairs = i => { const q = clamp(i, 0, me.n - 1), a = Math.floor(q), f = q - a, z = n => me.c[Math.min(me.n, n + 1)] * H * up + .02; return [(q + .5) * W, -.05, mix(z(a), z(Math.min(me.n - 1, a + 1)), ease(part(f, .2, .8))) + .13 + .12 * Math.sin(Math.PI * f)]; };
        if (up === 1) { const i = bad ? (t < .7 ? 3 * t / .7 : 3 - 1.1 * Math.sin(Math.PI * part(t, .7, 1))) : me.n * t; w.ball(t ? stairs(i) : [-.22, -.05, .13], .125, 'g', {tip: bad ? 'Học trò dừng ở chân bậc cao, không tự bước lên được' : 'Học trò bước được từng bậc'}); }
        if (t && bad) w.text([4.5 * W, -D / 2, (me.c[4] + me.mx) * H], `vấp: ${N(me.mx)} nat`, {c: 'r', w: 700, a: 'end', dx: -2, dy: -14, o: t}); else if (t) w.text(stairs(me.n - 1), 'lên tới nơi', {c: 'g', w: 700, a: 'end', dx: -14, dy: -8, o: part(t, .7, 1)});
        if (v.m !== 's') w.grip('end', [me.n * W + .1, -D / 2, me.tot * H * up + .1], {r: .1, c: 'p', move: 'x', label: 'Số câu thừa thêm vào lời giảng', val: `${v.m === 'p' ? u.n : 0} câu`});
      }};
  },
  say({k, u, v}) { const m = SPACE.teachsteps.make(v, u).me, side = k ? ' Số cạnh hai cầu thang mờ là cùng thước đo của bước này.' : ''; return (v.m === 's' ? !k ? 'Mười bậc thấp bằng nhau, bậc nào cũng là một bước có xác suất $1/2$.' : k < 3 ? 'Mười bậc thấp bằng nhau. Cả cầu thang cao hơn hai cầu thang kia, nên xác suất cả bài nhỏ hơn.' : 'Cầu thang này cao nhất mà lại dễ leo nhất, vì không có bậc nào quá tầm chân.' : k < 2 ? 'Kéo chấm tím để nối thêm câu thừa vào lời giảng. Bậc cao có thấp đi không?' : `Lời giảng dài ${m.n} bước, trung bình ${N(m.avg)} nat. Nối thêm câu thừa thì đường cam thoải ra, còn bậc cao vẫn là ${N(m.mx)} nat.`) + side; },
  grab: {end(p, {u, set}) { const n = clamp(Math.round((p[0] - .1) / .168) - 10, 0, 20); if (n) u.n = n; set('m', n ? 'p' : 'j'); }}
};

/* Đề là hàng, token là khối. Gộp lại, mỗi teacher có một đống khối đè lên phần KL chưa học của mình. */
SPACE.tokshare = {
  view: {at: [-.08, .02, .52], span: 4.75, yaw: -17, pitch: 30, floor: -.02},
  make(v) {
    const h = v.m === 'h', a = h ? 5 : 2, sh = a * 60 / (a * 60 + (10 - a) * 15), kl = h ? [.051, 1.119] : [.107, .108], c = .175, Y = i => (4.5 - i) * .28, X = j => -2.42 + j * c, PX = [.98, 2.2], K0 = 1.25, HK = .78, nm = ['tài liệu', 'công cụ'];
    const cubes = [], cnt = [0, 0]; seq(10, i => { const d = i < a ? 0 : 1; seq(d ? 3 : 12, j => cubes.push({i, j, d, n: cnt[d]++})); }); const tall = cnt.map(n => Math.ceil(n / 9));
    return {draw(w, s) {
      const g = s(1), t = s(2), e = ease(s(3)), lv = kl.map(q => mix(K0, q, e) * HK);
      seq(10, i => { const d = i < a ? 0 : 1; w.box([-2.7, Y(i), .09], [.2, .2, .18], d ? 'o' : 'b', {tip: `Đề ${i + 1}, do teacher ${nm[d]} chấm`}); if (g) w.box([X((d ? 3 : 12) * g / 2 - .5), Y(i), .006], [(d ? 3 : 12) * c * g, .2, .012], d ? 'o' : 'b', {o: .3 * g}); });
      [0, 1].forEach(d => { w.box([PX[d], 0, lv[d] / 2], [.86, .86, lv[d]], 'r', {o: .85, tip: s(3) === 1 ? `KL còn lại tới teacher ${nm[d]}: $${NM(kl[d], 3)}$` : 'Phần chưa học. Độ cao lúc đầu chỉ để minh họa'}); w.box([PX[d], 0, lv[d] + .02], [.98, .98, .04], 'd'); w.text([PX[d], -.5, 0], nm[d], {c: d ? 'o' : 'b', w: 700, dy: 17}); });
      cubes.forEach(q => {
        const col = q.d ? 'o' : 'b', born = part(g * 12, q.j, q.j + 1); if (!born) return; const p0 = [X(q.j), Y(q.i), .1], L = Math.floor(q.n / 9), r = q.n % 9, p1 = [PX[q.d] + (r % 3 - 1) * .24, (1 - Math.floor(r / 3)) * .24, lv[q.d] + .04 + (L + .5) * .16], f = ease(part(t, .15 + .4 * q.n / cnt[q.d], .55 + .4 * q.n / cnt[q.d]));
        const p = w.add(w.lerp(p0, p1, f), [0, 0, 1.1 * Math.sin(Math.PI * f)]); w.box(p, [mix(c * .88, .225, f), mix(.2, .225, f), .148 * born], col, {tip: f ? `Đống của teacher ${nm[q.d]}: ${cnt[q.d]} khối, mỗi khối 5 token` : `Đề ${q.i + 1}: câu trả lời dài ${q.d ? 15 : 60} token`});
      });
      if (g === 1 && !t) { w.text([X(11.5), Y(0), .1], '60 token', {c: 'b', w: 700, a: 'start', dx: 8}); w.text([X(2.5), Y(9), .1], '15 token', {c: 'o', w: 700, a: 'start', dx: 8}); }
      if (t) [0, 1].forEach(d => w.text([PX[d], 0, lv[d] + .06 + tall[d] * .16], pc(Math.round((d ? 1 - sh : sh) * 100) / 100), {c: d ? 'o' : 'b', w: 700, z: 18, dy: -14, o: part(t, .8, 1)}));
      if (e) [0, 1].forEach(d => w.text([PX[d], -.5, 0], 'KL ' + N(kl[d], 3), {c: 'r', w: 700, z: 15, dy: 36, o: e}));
      if (g < 1) [[a, (a - 1) / 2], [10 - a, (a + 9) / 2]].forEach(([n, y], d) => w.text([-2.5, Y(y), .06], `${n} đề ${nm[d]}`, {c: d ? 'o' : 'b', w: 700, a: 'start', dx: 4, o: 1 - g}));
      const yy = (Y(a - 1) + Y(a)) / 2; w.rod([-3, yy, .03], [-2.55, yy, .03], .016, 'p'); w.grip('cut', [-3.02, yy, .06], {r: .1, c: 'p', move: 'y', label: 'Ranh giới giữa đề của hai teacher', val: `${a} đề và ${10 - a} đề`});
    }};
  },
  say({k, v}) { return k < 1 ? 'Mỗi hàng là một đề, chấm tím là ranh giới giữa đề của hai teacher. Hai khối đỏ là phần KL chưa học tới từng teacher.' : k < 2 ? 'Mỗi khối là 5 token. Đếm hàng thì ra số đề, đếm khối thì ra số phiếu trong gradient.' : v.m === 'h' ? (k < 3 ? 'Số hàng bằng nhau mà hai đống khối lệch hẳn. Mỗi đống sẽ đè phần KL chưa học ở bên dưới xuống.' : 'Đống nặng ép KL của mình gần sát sàn, đống nhẹ gần như không ép được gì. Kéo chấm tím để chia lại đề.') : (k < 3 ? 'Hai câu dài và tám câu ngắn xếp thành hai đống cao bằng nhau: mỗi bên 120 token.' : 'Hai đống nặng ngang nhau nên hai phần KL cùng xuống thấp.'); },
  grab: {cut(p, {set}) { set('m', p[1] > (4.5 - 3) * .28 ? 'b' : 'h'); }}
};

/* Hai trạng thái là hai mép, giữa chúng là mọi cách pha tỉ trọng. Kéo θ thì thanh nối nghiêng, nhưng điểm giữa không nhúc nhích. */
SPACE.twostate = {
  view: {at: [-.05, -.12, .8], span: 4.75, yaw: -23, pitch: 26, floor: -.03},
  own: () => ({t: 0, w: 1}),
  make(v, u) {
    const c = v.m === 'c', q = c ? u.w : .5, F = t => 2 * t + 2 * Math.sinh(t), inv = y => { let a = -6, b = 6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (F(m) < y) a = m; else b = m; } return (a + b) / 2; };
    const th = [0, .8, 1.9, 3].map((t, i) => i && c ? inv(F(u.t) + (2 * q - 1) * F(t)) : u.t), J = t => q * sig(t) + (1 - q) * sig(-t), X = t => t * .69, Y = a => (.5 - a) * 2.5, H = 1.95, P = (t, a) => [X(t), Y(a), H * (a * sig(t) + (1 - a) * sig(-t))];
    return {
      q, th, J,
      caps: [Math.abs(u.t) < .01 ? 'Với $\\theta=0$, ở cả hai trạng thái, xác suất chọn đúng là 50%.' : `Với $\\theta=${NM(u.t, 1)}$, trạng thái 1 chọn đúng ${pc(sig(u.t))}, trạng thái 2 chọn đúng ${pc(sig(-u.t))}.`,
        ...(c ? th.slice(1).map(t => q === 1 ? `Trạng thái 1 nắm toàn bộ tỉ trọng, nên $\\theta=${NM(t)}$ và giá trị đạt ${pc(J(t))}.` : `Trạng thái 1 nắm ${pc(q)} tỉ trọng: $\\theta=${NM(t)}$ và giá trị là ${pc(J(t))}.`) : ['Trạng thái 1 kéo $\\theta$ lên, trạng thái 2 kéo $\\theta$ xuống.', 'Hai lực triệt tiêu nhau, gradient bằng đúng 0.', 'Thêm bao nhiêu dữ liệu 50/50 cũng vậy: ở $\\theta$ nào thì giá trị vẫn là 50%.'])],
      draw(w, s, {k}) {
        const t = k ? mix(th[k - 1], th[k], ease(s(k))) : th[0], f = s(1), cv = (a, col, r) => w.line(seq(49, i => P(mix(-3.5, 3.5, i / 48), a)), col, {r}), A = P(t, 1), B = P(t, 0), M = P(t, q), p = w.add(M, [0, 0, .14]), S = sig(t) * sig(-t);
        if (f) w.skin((a, b) => P(mix(-3.5, 3.5, a), 1 - b), {n: [40, 16], c: 'p', c2: 'g', shade: (a, b) => P(mix(-3.5, 3.5, a), 1 - b)[2] / H, o: .55 * f, wire: 4});
        cv(1, 'b', .035); cv(0, 'o', .035); if (f) w.line(seq(41, i => w.add(P(mix(-3.5, 3.5, i / 40), q), [0, 0, .015])), 't', {r: .02, o: f});
        if (!c && s(3)) [-2.6, -1.3, 1.3, 2.6].forEach((a, i) => { const o = part(s(3), i * .2, .4 + i * .2), m = P(a, .5); w.rod(P(a, 1), w.lerp(P(a, 1), P(a, 0), o), .018, 't', {o: .7, tip: `Với $\\theta=${NM(a, 1)}$, giá trị vẫn là 50%`}); if (o === 1) w.ball(m, .08, 'g', {tip: `Với $\\theta=${NM(a, 1)}$, giá trị vẫn là 50%`}); });
        w.rod(A, B, .03, 't', {tip: 'Mọi cách pha tỉ trọng ở cùng một $\\theta$'}); w.ball(A, .12, 'b', {tip: `Trạng thái 1: $\\sigma(\\theta)=${NM(sig(t))}$`}); w.ball(B, .12, 'o', {tip: `Trạng thái 2: $\\sigma(-\\theta)=${NM(sig(-t))}$`});
        w.ball(p, .15, 'g', {tip: `Giá trị trung bình: ${pc(J(t))}`}); w.text(p, 'giá trị ' + pc(J(t)), {c: 'g', w: 700, z: 16, dy: -20, a: t > 2 ? 'end' : t < -2 ? 'start' : 'middle', dx: t > 2 ? 20 : 0});
        [[q, 1, 'b', 'Trạng thái 1 kéo $\\theta$ lên'], [1 - q, -1, 'o', 'Trạng thái 2 kéo $\\theta$ xuống']].forEach(([a, dir, col, name]) => { if (f && a * S > .008) w.arrow(p, w.add(p, [dir * a * S * 4.8 * f, 0, 0]), col, {r: .045, head: .2, tip: `${name} với lực $${NM(a * S, 3)}$`}); });
        w.text(P(-3.5, 1), 'trạng thái 1', {c: 'b', w: 700, a: 'start', dy: -30}); w.text(P(-3.5, 0), 'trạng thái 2', {c: 'o', w: 700, a: 'start', dy: -14});
        const fy = Y(1) - .3; w.rod([X(-3.2), fy, 0], [X(3.2), fy, 0], .014, 'd'); w.rod([X(t), fy, 0], A, .011, 'd', {o: .6}); w.text([X(t), fy, 0], `θ = ${N(t, 1)}`, {w: 700, dy: 20});
        if (!k) w.grip('t', [X(t), fy, 0], {r: .12, c: 'p', move: 'x', label: 'Giá trị θ lúc xuất phát', val: N(u.t, 1)}); else w.ball([X(t), fy, 0], .1, 't');
        w.rod(P(3.5, 1), P(3.5, 0), .014, 'p', {o: .8}); w.grip('w', P(3.5, q), {r: .12, c: 'p', move: 'y', label: 'Tỉ trọng của trạng thái 1', val: pc(q)});
      }};
  },
  say({k, u, v}) { const f = SPACE.twostate.make(v, u); return k < 1 ? (v.m === 'd' ? 'Kéo chấm tím dưới sàn để thử một $\\theta$ khác. Hai đầu thanh lên xuống, còn giá trị ở giữa thì sao?' : 'Quả cầu xanh lá đứng ở chỗ ứng với tỉ trọng đang chọn. Kéo chấm tím ở mép phải để đổi tỉ trọng.') : v.m === 'd' ? 'Đường đậm qua quả cầu xanh lá nằm ngang tuyệt đối, nên không có dốc nào để leo. Kéo chấm tím ở mép phải để đổi tỉ trọng.' : f.q === 1 ? 'Lát cắt này là đúng đường của trạng thái 1, dốc lên suốt. Kéo tỉ trọng về gần 50% xem dốc còn lại bao nhiêu.' : f.q > .5 ? `Với tỉ trọng ${pc(f.q)}, giá trị không thể vượt ${pc(f.q)}, vì phần còn lại thuộc về trạng thái bị bỏ lại.` : 'Tỉ trọng nghiêng về trạng thái 2 nên $\\theta$ đi xuống. Dữ liệu lệch phía nào, policy theo phía ấy.'; },
  grab: {t(p, {u}) { u.t = clamp(Math.round(p[0] / .69 * 5) / 5, -2, 2) || 0; }, w(p, {u, set}) { const q = clamp(Math.round((.5 - p[1] / 2.5) * 20) / 20, 0, 1); if (Math.abs(q - .5) < .03) { u.w = 1; set('m', 'd'); } else { u.w = q; set('m', 'c'); } }}
};

/* Tám làn là tám máy, thời gian chạy sang phải. Phút chờ chất thành đống đỏ cao dần. */
SPACE.tail = {
  view: {at: [.02, -.08, .16], span: 5.1, yaw: -17, pitch: 38, floor: -.02},
  own: () => ({L: 28}),
  make(v, u) {
    const L = u.L, d = [2, 3, 3, 4, 4, 5, 7, L], roll = v.m === 'r', f = Array(8).fill(0), bs = []; [...d, ...d].forEach((n, i) => { let m = i % 8, t0 = i < 8 ? 0 : L; if (roll) { m = f.indexOf(Math.min(...f)); t0 = f[m]; } bs.push([m, t0, n, i > 7]); f[m] = t0 + n; });
    const end = Math.max(...f), ts = [0, 7, L, end], C = .095, X = t => -2.62 + t * C, Y = m => (3.5 - m) * .43, work = t => sum(bs.map(([, a, n]) => clamp(t - a, 0, n))), live = t => bs.filter(([, a, n]) => a <= t && a + n > t).length, std = L === 28;
    const idle = seq(8, m => { const r = []; let e = 0; bs.filter(b => b[0] === m).sort((a, b) => a[1] - b[1]).forEach(([, a, n]) => { if (a > e) r.push([e, a]); e = a + n; }); if (e < end) r.push([e, end]); return r; });
    return {
      end, L, busy: work(end) / 8 / end,
      caps: ['Có mười sáu việc cho tám máy. Mỗi vạch là một rollout.', roll ? 'Sau 7 phút, các máy rảnh đã nhận thêm việc.' : 'Sau 7 phút, bảy máy đã xong và ngồi chờ.', roll ? std ? 'Phút 28: gần như chỉ còn một việc dài đang chạy.' : `Phút ${L}: việc dài của đợt đầu vừa xong, còn ${live(L)} máy đang chạy.` : `Phút ${L}: việc dài nhất mới xong, đợt hai bắt đầu.`, `Mọi việc xong ở phút ${end}.`],
      draw(w, s, {k}) {
        const t = k ? mix(ts[k - 1], ts[k], s(k)) : 0;
        seq(8, m => {
          w.box([X(28), Y(m), 0], [56 * C, .37, .02], 'l', {tip: `Máy ${m + 1}`}); let wait = 0;
          idle[m].forEach(([a, b]) => { for (let q = a; q < Math.min(b, t) - 1e-6; q += 2) { const n = Math.min(2, b - q, t - q); wait += n; w.box([X(q + n / 2), Y(m), .02 + wait * .0075], [n * C * .97, .33, wait * .015], 'r', {o: .85, tip: `Máy ${m + 1} đã chờ tổng cộng ${N(wait, 0)} phút`}); } });
        });
        if (k < 2) d.forEach((n, m) => { if (t < n) w.box([X(n / 2), Y(m), .035], [n * C - .03, .3, .05], 'b', {o: .3, tip: `Việc này sẽ mất ${n} phút`}); });
        bs.forEach(([m, a, n, two]) => { if (t > a) { const g = Math.min(t - a, n); w.box([X(a + g / 2), Y(m), .11], [Math.max(.01, g * C - .025), .31, .18], two ? 'o' : 'b', {tip: `Máy ${m + 1}: việc ${n} phút, bắt đầu ở phút ${a}`}); } });
        if (k) { w.sheet([X(t), Y(7) - .3, 0], [0, 3.6, 0], [0, 0, .95], 't', {o: .13}); w.line([[X(t), Y(7) - .3, .95], [X(t), Y(7) - .3, 0], [X(t), Y(0) + .3, 0]], 't', {r: .014}); w.text([X(t), Y(7) - .3, .95], `phút ${N(t, 0)}`, {w: 700, z: 15, dy: -8, a: t > 45 ? 'end' : 'middle', dx: t > 45 ? -12 : 0}); }
        w.text([X(0), Y(0), 0], 'máy 1', {c: 'd', a: 'end', dx: -7, z: 12}); w.text([X(0), Y(7), 0], 'máy 8', {c: 'd', a: 'end', dx: -5, z: 12});
        w.grip('L', [X(L), Y(7) - .02, .24], {r: .1, c: 'p', move: 'x', label: 'Độ dài của việc lâu nhất', val: L + ' phút'});
        w.hud(200, 291, k ? `máy bận ${pc(Math.round(work(t) / 8 / t * 100) / 100)} · đã chờ ${N(8 * t - work(t), 0)} phút máy` : `việc lâu nhất: ${L} phút`, {c: k ? 'r' : 'd', w: 700, z: 14});
      }};
  },
  say({k, u, v}) { const f = SPACE.tail.make(v, u); return k < 1 ? 'Vạch mờ là đợt việc đầu tiên. Bảy máy có việc ngắn, máy 8 nhận việc dài. Kéo chấm tím để đổi độ dài ấy.' : k < 3 ? 'Màu đỏ là phút chờ, càng chờ lâu thì đống đỏ càng cao. Xanh là đợt một, cam là đợt hai.' : v.m === 's' ? `Cả hai đợt đều kéo dài bằng việc lâu nhất, nên hết $2\\times${f.L}=${f.end}$ phút và máy chỉ bận ${pc(f.busy)}. Kéo việc dài ngắn lại xem đống đỏ còn bao nhiêu.` : `Xong ở phút ${f.end}, máy bận ${pc(f.busy)}. Chỉ còn đoạn cuối phải chờ, vì đã hết việc để nhận.`; },
  grab: {L(p, {u}) { u.L = clamp(Math.round((p[0] + 2.62) / .095), 8, 28); }}
};

/* Hai máy như hai chuyến xe tám ghế. Cột càng cao thì quỹ đạo còn phải viết càng dài. */
SPACE.repack = {
  view: {at: [0, .02, .74], span: 4.6, yaw: -16, pitch: 31, floor: -.12},
  own: () => ({n: 3}),
  make(v, u) {
    const r = v.m === 'r', n = u.n, left = Math.max(0, 2 * n - 8), std = n === 3, seat = (m, i) => [(m ? 1.52 : -1.52) + (i % 4 - 1.5) * .6, .32 - Math.floor(i / 4) * .64, .06], len = [[.95, .6, .8, .5, .7, .55], [.7, 1.1, .55, .75, .5, .65]], full = r && !left ? 2 * n + 8 : 2 * n;
    return {
      left, full,
      caps: [std ? 'Trọng số mới đã sẵn sàng. Mỗi máy còn ba quỹ đạo dài đang viết dở bằng bản cũ.' : `Trọng số mới đã sẵn sàng. Mỗi máy còn ${n} quỹ đạo đang viết dở bằng bản cũ.`,
        r ? left ? `Chuyển quỹ đạo từ máy 2 sang máy 1. Máy 1 chỉ có tám chỗ nên còn ${left} quỹ đạo phải ở lại.` : `Chuyển ${std ? 'ba' : n} quỹ đạo từ máy 2 sang máy 1.` : `Mỗi máy có ${std ? 'năm' : 8 - n} chỗ trống mà không nhận được việc mới.`,
        r ? left ? 'Máy 2 chưa trống, nên trọng số mới vẫn phải đứng chờ.' : 'Máy 2 trống, nên nạp ngay trọng số mới.' : 'Ta vẫn chờ. Quỹ đạo dài nhất quyết định thời gian.',
        r ? left ? `Gộp lại vẫn quá tám chỗ, nên dồn máy không giúp được: $${2 * n}/16$ chỗ đang bận.` : `Máy 2 nhận tám việc mới: $${full}/16$ chỗ đang bận.` : `Chỉ $${2 * n}/16$ chỗ bận cho tới khi mọi quỹ đạo xong.`],
      draw(w, s, {k}) {
        const ok = r && !left, load = ok ? ease(s(2)) : 0, shrink = r ? 1 - .12 * s(1) - .12 * s(2) - .16 * s(3) : 1 - .15 * s(1) - .3 * s(2) - .25 * s(3), most = Math.max(...len.flatMap(a => a.slice(0, n)));
        const swap = (m, i) => k ? {} : {tap: `${m}-${i}`, label: `Máy ${m + 1}, chỗ ${i + 1}: để mỗi máy có ${i + 1} quỹ đạo dở`};
        [0, 1].forEach(m => {
          const nw = m && load > .9; w.box([m ? 1.52 : -1.52, 0, -.04], [2.62, 1.42, .12], nw ? 'g' : 's3', {tip: `Máy ${m + 1}, đang dùng ${nw ? 'bản mới' : 'bản cũ'}`});
          seq(8, i => w.box(seat(m, i), [.46, .46, .07], 'd', {o: .55, tip: k ? 'Một chỗ chạy quỹ đạo' : 'Chạm để đổi số quỹ đạo dở trên mỗi máy', ...(i < 6 ? swap(m, i) : {})}));
          w.text([m ? 1.52 : -1.52, -.75, -.04], `máy ${m + 1} · ${nw ? 'bản mới' : 'bản cũ'}`, {c: nw ? 'g' : 'd', w: 700, dy: 18});
          seq(n, i => {
            const q = r && m && n + i < 8 ? ease(part(s(1), .4 * i / n, .6 + .4 * i / n)) : 0, h = len[m][i] * shrink, p = w.add(w.lerp(seat(m, i), seat(0, Math.min(7, n + i)), q), [0, 0, .04 + 1.15 * Math.sin(Math.PI * q)]), top = !r && k > 1 && len[m][i] === most;
            w.box(w.add(p, [0, 0, h / 2]), [.36, .36, h], top ? 'r' : 'o', {tip: 'Quỹ đạo viết bằng bản cũ. Cột cao là còn phải viết dài (minh họa)', ...swap(m, i)}); if (top) w.text(w.add(p, [0, 0, h]), 'còn lâu nhất', {c: 'r', w: 700, dy: -8, o: s(2)});
          });
        });
        if (ok && s(3)) seq(8, i => { const q = ease(part(s(3), i * .06, .5 + i * .06)); if (q) w.box(w.add(seat(1, i), [0, 0, .59 + 1.1 * (1 - q)]), [.36, .36, 1.1], 'g', {o: q, tip: 'Quỹ đạo mới, viết bằng bản mới'}); });
        const pz = mix(1.85, -.04, load), px = 1.52; if (load < .97) { w.box([px, 0, pz], [mix(1.7, 2.62, load), mix(.7, 1.42, load), .12], 'g', {tip: 'Bản trọng số mới, chờ một máy trống để nạp'}); w.text([px - mix(.85, 1.31, load), 0, pz], 'trọng số mới', {c: 'g', w: 700, a: 'end', dx: -8, o: 1 - load}); }
        const b = 2 * n + (ok ? 8 * s(3) : 0); w.hud(200, 291, `chỗ đang bận: ${N(b, 0)}/16`, {c: b > 10 ? 'g' : 'r', w: 700, z: 16});
      }};
  },
  say({k, u, v}) { const f = SPACE.repack.make(v, u); return k < 1 ? 'Chạm vào một chỗ ngồi để đổi số quỹ đạo dở trên mỗi máy. Cột cao là còn phải viết dài (minh họa).' : v.m === 'w' ? 'Tấm xanh lá là trọng số mới. Nó chưa đáp xuống được máy nào, vì máy nào cũng còn quỹ đạo dùng bản cũ.' : f.left ? `Hai máy cộng lại có ${2 * u.n} quỹ đạo dở, quá tám chỗ của một máy. Muốn dồn được thì mỗi máy còn nhiều nhất bốn.` : k < 3 ? 'Không quỹ đạo nào bị bỏ hay viết lại. Chúng chỉ đổi chỗ, và vẫn viết nốt bằng bản cũ.' : 'Máy 1 viết nốt bằng bản cũ, máy 2 chạy việc mới bằng bản mới. Quay về bước đầu, thử với năm quỹ đạo dở mỗi máy.'; },
  press(id, {u}) { u.n = clamp(+String(id).split('-')[1] + 1, 1, 6); }
};

}

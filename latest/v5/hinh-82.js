{ const K = ANIM_V5.kit;
/* Đường quên, cây cầu trí nhớ, thành phố cặp ký tự, sườn nhiễu nền, ba mảnh code, mặt scaling, sân token, bốn ô thí nghiệm, khối câu hỏi. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* Mỗi lần ôn đưa ta sang một dải lùi ra sau. Phần nhạt là số phận của trí nhớ nếu không có lần ôn ấy. */
const DAYS = [0, 3, 7.5, 15, 22.5, 30], SPW = 4.8;
// Đã quên bao nhiêu lúc ôn thì quyết định lần quên sau chậm đi mấy lần. Hai lịch của cảnh phẳng cho đúng 1,9 và 1,12.
const boost = q => q <= .06 ? 1.12 : q < .38 ? mix(1.12, 1.9, (q - .06) / .32) : q <= .6 ? 1.9 : q < .95 ? mix(1.9, 1.12, (q - .6) / .35) : 1.12;
const reviews = (v, u) => u.at[v.m] || {s: [1, 3, 7, 14], c: [.1, .2, .3, .4], n: []}[v.m];
const lanesOf = days => days.reduce((l, d) => { const a = l.at(-1), left = Math.exp(-(d - a.st) / a.k), up = boost(1 - left); return [...l, {st: d, k: a.k * up, left, up}]; }, [{st: 0, k: 2, left: 1, up: 1}]);
SPACE.spacing = {
  view: {at: [.12, -.1, .55], span: 5.05, yaw: 17, pitch: 28, floor: -.02},
  own: () => ({at: {}}),
  make(v, u) {
    const D = reviews(v, u), L = lanesOf(D), H = 1.95, X = t => (t / 30 - .5) * SPW, Y = i => (i - 2) * .58, yf = -1.72, f = (i, t) => Math.exp(-(t - L[i].st) / L[i].k), who = t => L.reduce((a, l, i) => l.st <= t + 1e-9 ? i : a, 0), mem = t => f(who(t), t);
    return {
      L,
      caps: DAYS.map(t => `Tới ngày ${N(t, 0)}, trong mô hình minh họa này bạn còn nhớ ${pc(mem(t))}.`),
      draw(w, s, {k}) {
        const T = k ? mix(DAYS[k - 1], DAYS[k], s(k)) : 0, now = who(T);
        seq(5, i => w.box([0, Y(i), 0], [SPW + .1, .4, .02], 's3', {o: i < L.length ? 1 : .35, tip: i ? `Dải sau lần ôn thứ ${i}` : 'Dải lúc mới học, chưa ôn lần nào'}));
        w.rod([X(0), yf, 0], [X(30), yf, 0], .014, 'd'); [0, 10, 20, 30].forEach(t => { w.rod([X(t), yf, 0], [X(t), yf + .1, 0], .014, 'd'); w.text([X(t), yf, 0], t === 30 ? 'ngày 30' : String(t), {c: 'd', dy: 18, z: 12}); });
        const wall = (i, a, b, c, o) => { if (b - a < .01) return; w.skin((x, y) => { const t = mix(a, b, x); return [X(t), Y(i), y * H * f(i, t)]; }, {n: [28, 1], wire: 0, c, o}); };
        const rim = (i, a, b, c, r, o, tip) => { if (b - a < .01) return; const n = Math.max(2, Math.round((b - a) * 1.6)); w.line(seq(n + 1, j => { const t = mix(a, b, j / n); return [X(t), Y(i), H * f(i, t)]; }), c, {r, o, tip}); };
        L.forEach((l, i) => {
          if (T < l.st) return; const end = Math.min(T, i + 1 < L.length ? L[i + 1].st : 30);
          wall(i, l.st, end, 'b', .62); rim(i, l.st, end, 'b', .034, 1, i ? `Sau lần ôn ${i}: quên chậm hơn lúc đầu $${NM(l.k / 2, 1)}$ lần` : 'Lúc mới học: quên nhanh nhất');
          if (end < T) { wall(i, end, T, 'd', .14); rim(i, end, T, 'd', .013, .7, `Nếu không ôn lần ${i + 1}, trí nhớ sẽ trượt theo đường này`); }
          if (i) { const a = [X(l.st), Y(i - 1), H * l.left], b = [X(l.st), Y(i), H]; w.arrow(a, b, 'g', {r: .022, head: .16, tip: `Ôn ngày ${N(l.st, 1)}: lúc ấy còn nhớ ${pc(l.left)}, lần quên sau chậm hơn $${NM(l.up, 2)}$ lần`}); }
        });
        // Ngày ôn nằm trên thước phía trước, có vạch chỉ tới dải của nó.
        D.forEach((d, i) => { w.rod([X(d), yf, .012], [X(d), Y(i + 1), .012], .012, 'g', {o: .75}); if (v.m === 's' || i === D.length - 1) w.grip('r' + i, [X(d), yf, .06], {r: .1, c: 'g', move: 'x', label: `Lần ôn thứ ${i + 1}`, val: `ngày ${N(d, 1)}`}); });
        const nx = L[now + 1], lead = nx ? Math.min(.5, (nx.st - L[now].st) / 2) : 0, j = nx ? part(T, nx.st - lead, nx.st) : 0, at = [X(T), Y(now), H * f(now, T)], p = j ? w.add(w.lerp(at, [X(T), Y(now + 1), H], ease(j)), [0, 0, .25 * Math.sin(Math.PI * j)]) : at;
        w.ball(w.add(p, [0, 0, .1]), .12, 'o', {tip: `Còn nhớ ${pc(mem(T))}`}); w.text(w.add(p, [0, 0, .2]), `nhớ ${pc(Math.round(mem(T) * 100) / 100)}`, {w: 700, c: 'o', dy: -13, dx: T > 26 ? -14 : T < 2 ? 12 : 0});
        if (!k) w.text([X(0), yf, .1], D.length ? 'các ngày ôn' : 'không ôn ngày nào', {c: 'g', a: 'start', dx: D.length ? 92 : 30, dy: -14, z: 12});
        if (k > 3 && L.length > 1) { w.text([X(30), Y(0), 0], 'chưa ôn', {c: 'd', a: 'start', dx: 8, z: 12}); w.text([X(30), Y(4), 0], 'ôn 4 lần', {c: 'b', a: 'start', dx: 8, z: 12}); }
      }};
  },
  say({k, u, v}) {
    const L = SPACE.spacing.make(v, u).L, e = L.at(-1); if (v.m === 'n') return k < 1 ? 'Lịch này không có lần ôn nào, nên trí nhớ chỉ có một con dốc để trượt.' : 'Con dốc đầu tiên cũng là con dốc duy nhất. Những dải phía sau để trống vì không có lần ôn nào.';
    if (k < 1) return 'Bốn chấm xanh lá là bốn ngày ôn. Mỗi lần ôn, trí nhớ được đưa sang một dải lùi ra sau.';
    if (v.m === 'c') return `Bốn lần ôn dồn vào ngày đầu, lúc chưa kịp quên gì, nên đường quên cuối chỉ thoải hơn lúc đầu $${NM(e.k / 2, 1)}$ lần. Kéo chấm xanh ra xa để rải lịch.`;
    return `Đường quên cuối cùng thoải gấp $${NM(e.k / 2, 1)}$ lần đường đầu. ${u.at.s ? 'Ôn quá sớm hoặc quá muộn thì con số này nhỏ lại.' : 'Thử dời các ngày ôn sát lại nhau rồi xem con số này.'}`;
  },
  grab: Object.fromEntries([0, 1, 2, 3].map(i => ['r' + i, (p, {u, v, set}) => { const t = (p[0] / SPW + .5) * 30; if (v.m === 'c') { if (t > 3) set('m', 's'); return; } if (v.m !== 's') return; const d = [...reviews(v, u)], lo = i ? d[i - 1] + .5 : .5, hi = i < 3 ? d[i + 1] - .5 : 22; d[i] = clamp(Math.round(t * 2) / 2, lo, hi); u.at = {...u.at, s: d}; }]))
};

/* Bước lên từng tấm ván mới biết tấm nào mục. Trang sách phủ lên thì chỗ nào trông cũng lành. */
SPACE.recall = {
  view: {at: [.38, -.12, -.5], span: 5.35, yaw: 42, pitch: 34, floor: -1.22},
  own: () => ({p: 0, fix: []}),
  make(v, u) {
    const nm = ['định nghĩa', 'ví dụ số', 'điều kiện', 'phản ví dụ'], ok = [1, 1, 0, 0], Y = i => (i - 1.5) * 1.02, G = -1.2, W = 1.15;
    return {draw(w, s, {k}) {
      const fixed = i => u.fix.includes(i), broke = i => ok[i] ? 0 : part(s(i + 1), .5, 1), all = u.fix.length === 2 && s(4) === 1, cover = ease(u.p);
      [[-2.52, 'đề bài'], [2.52, 'tự giải được']].forEach(([y, t], i) => { w.box([0, y, G / 2], [W, .6, -G + .16], i && all ? 'g' : 's3', {tip: i ? 'Bên kia cầu: tự giải được mà không cần sách' : 'Bạn xuất phát từ đề bài, sách đã gấp lại'}); w.text(i ? [0, y, .1] : [-W / 2, y, .1], t, {c: i && all ? 'g' : 'd', w: 700, dy: i ? all ? -32 : -16 : -4, dx: i ? 4 : -8, a: i ? 'middle' : 'end'}); });
      seq(4, i => {
        const b = broke(i), y = Y(i), done = s(i + 1) === 1, c = !done && b < .02 ? 's3' : ok[i] ? 'g' : fixed(i) ? 'b' : 'r';
        if (ok[i] || b < .02 || fixed(i)) w.box([0, y, 0], [W, .9, .16], c, {tip: done ? ok[i] ? `Bạn tự viết ra được ${nm[i]}` : `Vừa đọc lại đúng phần ${nm[i]}` : 'Chưa bước lên thì chưa biết tấm này chắc hay mục', ...(fixed(i) ? {tap: 'f' + i, label: `Bỏ phần vừa đọc lại: ${nm[i]}`} : {})});
        else {
          seq(6, j => { const a = j % 3, e = Math.floor(j / 3), late = j * .06, q = part(b, late, .7 + late); w.box([(a - 1) * W / 3 + (a - 1) * .1 * q, y + (e - .5) * .45 + (e - .5) * .12 * q, mix(0, G + .08, q * q)], [W / 3 * .9, .4, .14], 'r', {o: 1 - cover, spin: (j - 2.5) * .35 * q, tip: `Mảnh vỡ của phần ${nm[i]}`}); });
          if (b === 1) { w.box([0, y, 0], [W, .9, .06], 'r', {o: .16 * (1 - .8 * cover), tap: 'f' + i, label: `Đọc lại phần ${nm[i]}`, tip: `Lỗ hổng: ${nm[i]}. Chạm để đọc lại đúng chỗ này`}); w.line([[-W / 2, y - .45, 0], [W / 2, y - .45, 0], [W / 2, y + .45, 0], [-W / 2, y + .45, 0], [-W / 2, y - .45, 0]], 'r', {r: .018, o: 1 - cover}); }
        }
        if (cover < .5) w.text([-W / 2, y, .08], nm[i] + (done ? ok[i] || fixed(i) ? ' ✓' : ' ?' : ''), {a: 'end', dx: -8, dy: -4, c: done ? c : 'd', w: done ? 700 : 500, o: 1 - 2 * cover});
      });
      // Người đi: bước lên, đứng vững hoặc rơi.
      const st = i => i === 0 ? [0, -2.52, .24] : [ok[i - 1] ? 0 : .15, Y(i - 1), ok[i - 1] ? .24 : G + .3], t = s(k);
      let p = st(0); if (k) { const a = st(k - 1), top = [0, Y(k - 1), .24], h = ease(part(t, 0, .5)); p = w.add(w.lerp(a, top, h), [0, 0, (a[2] < 0 ? .3 : .55) * Math.sin(Math.PI * h)]); if (!ok[k - 1]) { const q = broke(k - 1); p[2] = mix(p[2], G + .3, q * q); p[0] += .15 * q; } }
      if (all) p = [0, 2.52, .24]; if (cover && Math.abs(p[1]) < 2) p = w.lerp(p, [0, p[1], .34], cover); w.ball(p, .16, 'o', {tip: 'Bạn, đang đi mà không nhìn sách'});
      // Trang sách trượt vào che kín.
      const x = mix(2.05, 0, cover), z = mix(-.95, .14, part(cover, 0, .35)); w.box([x, 0, z], [1.35, 4.2, .05], 's', {tip: 'Trang sách in đủ cả bốn phần'});
      seq(4, i => { w.box([x - .38, Y(i) + .26, z + .03], [.42, .09, .02], 'b'); [.05, -.13, -.31].forEach((d, j) => w.box([x - (j === 2 ? .16 : 0), Y(i) + d, z + .03], [j === 2 ? .84 : 1.16, .055, .02], 'd', {o: .6})); if (cover > .5) w.text([x - .68, Y(i), z], nm[i], {a: 'end', dx: -8, dy: -4, c: 'b', w: 700, o: 2 * cover - 1}); });
      w.grip('page', [x + .68, -1.2, z + .04], {r: .12, c: 'b', move: 'x', label: 'Trang sách', val: cover > .6 ? 'đang mở, che lên cầu' : 'đang gấp sang bên'}); if (!cover) w.text([x + .68, -1.2, z], 'sách', {c: 'b', dy: 22, w: 700});
    }};
  },
  say({k, u}) {
    if (u.p > .6) return 'Sách mở ra thì phần nào cũng có chữ, nhìn đâu cũng thấy quen. Tấm ván bên dưới chắc hay mục thì bạn không thấy được. Kéo trang sách ra để nhìn lại.';
    if (k < 1) return 'Bốn tấm ván trông y như nhau. Muốn biết tấm nào chịu được thì phải bước lên.';
    if (k < 4) return 'Thử kéo trang sách che lên cầu ở bất kỳ lúc nào, xem bạn còn nhận ra chỗ hỏng không.';
    return u.fix.length === 2 ? 'Bạn chỉ đọc lại hai phần trong bốn, và đã sang được bên kia. Vài ngày nữa hãy gấp sách đi lại lần nữa.' : u.fix.length ? 'Đã vá một chỗ. Còn một lỗ hổng nữa.' : 'Chạm vào hai lỗ hổng để chỉ đọc lại đúng hai chỗ ấy.';
  },
  grab: {page(p, {u}) { u.p = clamp(Math.round((2.73 - p[0]) / 2.05 * 20) / 20, 0, 1); }},
  press(id, {u}) { const i = +id.slice(1); u.fix = u.fix.includes(i) ? u.fix.filter(x => x !== i) : [...u.fix, i]; }
};

/* Giữa hai mảnh kề nhau dựng một cột, cao bằng số lần cặp ấy xuất hiện. Cột cao nhất thắng, hàng mới bước ra phía trước. */
const pairsOf = r => { const m = new Map(); r.slice(1).forEach((b, i) => { const key = r[i] + ' ' + b; m.set(key, (m.get(key) || 0) + 1); }); return m; };
const bpeRun = first => {
  const rows = [[...'banana_bandana']], picks = [];
  for (let g = 0; g < 3; g++) { const o = rows.at(-1), m = pairsOf(o), best = !g && first ? first : [...m].reduce((a, b) => b[1] > a[1] ? b : a)[0], [x, y] = best.split(' '), r = []; for (let i = 0; i < o.length; i++) if (o[i] === x && o[i + 1] === y) { r.push(x + y); i++; } else r.push(o[i]); picks.push([x, y, m.get(best)]); rows.push(r); }
  return {rows, picks};
};
SPACE.bpe = {
  view: {at: [.55, -.08, .3], span: 5.3, yaw: -9, pitch: 41, floor: -.02},
  own: () => ({first: 'a n'}),
  make(v, u) {
    const {rows, picks} = bpeRun(u.first), S = .35, X = c => (c - 6.5) * S, Y = r => 1.7 - r * 1.2, h = .3, B = .26, name = t => t === '_' ? 'dấu cách' : `“${t}”`;
    return {
      rows,
      caps: ['Bắt đầu từ từng ký tự: ta có 14 token.', ...picks.map(([x, y], i) => `Ghép ${name(x)} với ${name(y)} thành “${x + y}”: còn ${rows[i + 1].length} token.`)],
      draw(w, s, {k}) {
        rows.forEach((row, r) => {
          const t = r ? s(r) : 1, go = ease(part(t, .5, 1)); if (r && !go) return; const y = mix(Y(Math.max(0, r - 1)), Y(r), go), z = .3 * Math.sin(Math.PI * go), next = r < 3 ? s(r + 1) : 0, rise = ease(part(next, 0, .42)), pick = picks[r], counts = pairsOf(row), old = next === 1; let c = 0; const seen = new Set();
          row.forEach((tok, i) => {
            const n = tok.length, x = X(c) + (n - 1) * S / 2, fresh = r && tok === picks[r - 1][0] + picks[r - 1][1], col = n === 1 ? 's3' : fresh ? 'o' : 'b', tip = n > 1 ? `Một token gồm ${n} ký tự` : tok === '_' ? 'Dấu cách, viết là _' : 'Một ký tự là một token';
            if (fresh && go < 1) { const a = picks[r - 1][0].length, g = .05 * (1 - go); w.box([X(c) + (a - 1) * S / 2 - g, y, B / 2 + z], [a * S - .05, .42, B], col); w.box([X(c + a) + (n - a - 1) * S / 2 + g, y, B / 2 + z], [(n - a) * S - .05, .42, B], col); }
            else w.box([x, y, B / 2 + z], [n * S - .05, .42, B], col, {tip});
            w.text([x, y - .1, B + z], tok, {w: 700, z: 13, dy: 1, o: old ? .75 : 1}); c += n;
            if (i + 1 < row.length && rise) {
              const key = tok + ' ' + row[i + 1], q = counts.get(key), win = key === pick[0] + ' ' + pick[1], H = q * h * rise * (r && !win ? 1 - ease(part(next, .5, .95)) : 1), tap = !r && !seen.has(key) ? {tap: key, label: `Ghép ${name(tok)} với ${name(row[i + 1])} trước`} : {};
              if (H > .01) w.box([X(c) - S / 2, y + .1, B + H / 2], [.17, .17, H], win ? 'o' : 'd', {o: win ? 1 : .55, tip: `${name(tok)} rồi ${name(row[i + 1])}: gặp ${q} lần`, ...tap});
              if (win && !r && !seen.has(key) && rise > .8) w.text([X(c) - S / 2, y + .1, B + H], `${q} lần`, {c: 'o', w: 700, dy: -12}); seen.add(key);
            }
          });
          w.text([X(13) + .4, y - .1, B / 2 + z], `${row.length} token`, {a: 'start', dx: 4, c: 'b', w: 700, o: r ? go : 1});
        });
        if (!k) w.text([X(6.5), Y(1), 0], 'đếm từng cặp đứng cạnh nhau', {c: 'd', dy: 6});
      }};
  },
  say({k, u, v}) {
    const n = SPACE.bpe.make(v, u).rows, end = n[3].length; if (k < 1) return 'Hãy đếm bằng mắt trước: cặp chữ nào đứng cạnh nhau nhiều lần nhất?';
    if (u.first !== 'a n') return `Ghép “${u.first.replace(' ', '')}” trước thì lần đầu chỉ bớt được ${14 - n[1].length} token, sau ba lần còn ${end}. Bắt đầu bằng “an” thì bớt ngay 4 và còn 6.`;
    return k < 2 ? 'Cột giữa hai mảnh cao bằng số lần cặp ấy xuất hiện. Chạm một cột ở hàng xa nhất để thử ghép cặp đó trước.' : k < 3 ? 'Hai cặp đang hòa nhau ở 2 lần. Ở đây ta lấy cặp gặp trước, tính từ đầu câu.' : 'Hai lần ghép sau chỉ gặp cặp có 2 lần nên bớt ít hơn: cột càng cao thì mỗi lần ghép bớt được càng nhiều token. Giờ thì cặp nào cũng chỉ còn gặp một lần.';
  },
  press(id, {u}) { u.first = id; }
};

/* Sườn dốc là mức nhiễu nền của từng learning rate. Quả cầu rơi nhanh ở phía xa, nhưng chỉ xuống thấp được ở phía gần. */
const lrOf = (m, h) => u => m === 'c' ? .005 + (h - .005) / 2 * (1 + Math.cos(Math.PI * u)) : h;
const lrRun = (m, h) => { const f = lrOf(m, h), l = []; let e = 4; for (let i = 0; i <= 240; i++) { l.push(e); const a = f(i / 240); e = (1 - a) ** 2 * e + a * a; } return l; };
const LR0 = {c: .2, k: .2, s: .01}, LRN = {c: 'cosine', k: 'giữ lớn', s: 'nhỏ'};
SPACE.lrsched = {
  view: {at: [.55, -.05, .9], span: 5.15, yaw: -22, pitch: 26, floor: -.03},
  own: () => ({h: {...LR0}}),
  make(v, u) {
    const h = u.h[v.m], lr = lrOf(v.m, h), ls = lrRun(v.m, h), ks = [0, .2, .4, .6, .8, 1], X = a => (a - .5) * 4.2, Y = a => mix(-1.55, 1.55, Math.log(a / .005) / Math.log(80)), Z = a => (Math.log10(a) + 2.72) * .72, base = a => a / (2 - a);
    return {
      ls,
      caps: ks.map(k => k ? `Đi được ${pc(k)} chặng: learning rate là ${N(lr(k), 3)}, sai số còn ${N(ls[Math.round(k * 240)], 4)}.` : 'Ta tối ưu một parabol có nhiễu. Quả cầu càng cao thì sai số càng lớn (thang log), đứng càng xa thì learning rate càng lớn.'),
      draw(w, s, {k}) {
        const U = k ? mix(ks[k - 1], ks[k], s(k)) : 0, err = (l, a) => { const i = Math.min(239, Math.floor(a * 240)); return mix(l[i], l[i + 1], a * 240 - i); }, last = k === 5 ? s(5) : 0;
        w.box([0, 0, -.015], [4.35, 3.25, .02], 's3'); [.005, .02, .08, .32].forEach(a => w.rod([X(0), Y(a), 0], [X(1), Y(a), 0], .006, 'd', {o: .5}));
        if (U > .004) w.skin((a, b) => { const q = .005 * 80 ** b; return [X(a * U), Y(q), Z(base(q))]; }, {n: [24, 24], c: 'g', c2: 'o', lo: Z(.0025), hi: Z(.2), o: .8, wire: 4});
        const m = Math.max(1, Math.round(U * 70)), P = seq(m + 1, i => { const a = U * i / m; return [X(a), Y(lr(a)), Z(err(ls, a))]; });
        if (U > .004) { w.skin((a, b) => { const t = a * U, q = lr(t), z0 = Z(base(q)); return [X(t), Y(q), mix(Math.min(z0, Z(err(ls, t))), Z(err(ls, t)), b)]; }, {n: [48, 1], wire: 0, c: 'b', o: .3}); w.line(P, 'b', {r: .032}); }
        const p = P.at(-1), e = err(ls, U), q = lr(U); w.ball(w.add(p, [0, 0, .07]), .12, 'b', {tip: `Sai số $${NM(e, 4)}$, mức nền ở đây $${NM(base(q), 4)}$`});
        if (!last) w.text(w.add(p, [0, 0, .2]), `sai số ${N(e, e < .1 ? 3 : 2)}`, {c: 'b', w: 700, dy: -12, a: U < .1 ? 'start' : 'middle', dx: U < .1 ? 8 : 0});
        if (last) ['c', 'k', 's'].forEach(j => { const mine = j === v.m, l = mine ? ls : lrRun(j, LR0[j]), f = mine ? lr : lrOf(j, LR0[j]), g = a => [X(a), Y(f(a)), Z(err(l, a)) + .01]; if (!mine) { w.line(seq(49, i => g(i / 48 * last)), 'd', {r: .016, o: .85}); w.ball(g(1), .07, 'd', {o: last, tip: `Lịch ${LRN[j]}: sai số cuối $${NM(l[240], 4)}$`}); } w.text(g(1), `${mine && j !== 'c' && h !== LR0[j] ? 'cố định' : LRN[j]} ${N(l[240], v.m !== 'c' && h !== LR0[v.m] && l[240] < .02 ? 4 : 3)}`, {a: 'start', dx: mine ? 14 : 10, dy: mine ? 10 : j === 's' ? -4 : 2, z: 12, c: mine ? 'b' : 'd', w: mine ? 700 : 500, o: last}); });
        w.rod([X(0), Y(h), 0], [X(0), Y(h), Z(4)], .01, 'd', {o: .6}); w.grip('lr', [X(0) - .16, Y(h), .03], {r: .11, c: 'o', move: 'y', label: v.m === 'c' ? 'Learning rate lúc bắt đầu' : 'Learning rate', val: N(h, 3)});
        w.text([X(0) - .16, Y(h), 0], k ? N(h, 3) : `learning rate ${N(h, 3)}`, {c: 'o', w: 700, a: k ? 'end' : 'start', dx: k ? -11 : 14, dy: k ? 4 : 6}); if (!k) { w.text([X(1), Y(.4), 0], 'lớn', {c: 'd', z: 12, a: 'start', dx: 8}); w.text([X(1), Y(.005), 0], 'nhỏ', {c: 'd', z: 12, a: 'start', dx: 8}); }
        if (U > .55 && !last) w.text([X(.24), Y(.03), Z(base(.03))], 'mức nhiễu nền', {c: 't', dy: 3}); w.text([X(1), Y(.005), 0], 'tiến độ', {c: 'd', z: 12, dy: 18, dx: -20});
      }};
  },
  say({k, u, v}) {
    const h = u.h[v.m], e = SPACE.lrsched.make(v, u).ls[240], best = lrRun('c', .2)[240], low = lrRun('c', .1)[240]; if (k < 1) return 'Chấm cam là learning rate. Kéo nó ra xa hoặc lại gần trước khi thả quả cầu.';
    if (v.m === 'c') return k < 4 ? 'Lúc đầu quả cầu đi ở phía learning rate lớn nên rơi rất nhanh.' : 'Learning rate nhỏ dần, quả cầu trượt theo sườn dốc xuống chỗ thấp mà learning rate lớn không tới được.';
    const b = h / (2 - h), stuck = e < 1.1 * b; if (k < 5) return `Giữ learning rate ở $${NM(h, 3)}$ thì mặt sườn ngay dưới quả cầu cao $${NM(b, 4)}$. Nó không xuống thấp hơn mức ấy được.`;
    if (e < best) return `Bạn vừa thắng cosine sát nút: $${NM(e, 4)}$ so với $${NM(best, 4)}$. Nhưng số đẹp này chỉ hợp với đúng số bước ở đây, và cosine bắt đầu từ $0{,}1$ còn xuống tới $${NM(low, 4)}$.`;
    return `${stuck ? 'Quả cầu đã nằm trên mức nền của mình' : 'Hết giờ mà quả cầu còn lơ lửng phía trên mức nền'}, sai số $${NM(e, 4)}$. Thử tìm một learning rate cố định thắng được cosine ($${NM(best, 4)}$).`;
  },
  grab: {lr(p, {u, v}) { const a = .005 * 80 ** clamp((p[1] + 1.55) / 3.1, 0, 1); u.h = {...u.h, [v.m]: clamp(a < .03 ? Math.round(a * 1000) / 1000 : Math.round(a * 100) / 100, v.m === 'c' ? .03 : .008, .35)}; }}
};

/* Sang ngang là thứ tự đọc, lùi ra xa là chỗ đứng trong file. Hai thứ tự ấy không cần trùng nhau. */
const CODE = ['def', 'f', '(x)', ':', 'y', '=', 'x', '*', '2', 'return', 'y'], CW = CODE.map(t => .2 + .105 * t.length), CGAP = .3, CJ = .04;
const inFile = seq(11), pieceOf = (u, i) => i < u.a ? 0 : i < u.b ? 1 : 2, fimOf = u => [0, 2, 1].flatMap(g => inFile.filter(i => pieceOf(u, i) === g));
// Mép phải của từng mảnh khi xếp theo một thứ tự, có khe giữa hai phần.
const rowOf = (u, ord, gap) => { const x = [], end = []; let q = 0; ord.forEach((i, j) => { if (j && pieceOf(u, i) !== pieceOf(u, ord[j - 1])) q += gap; x[i] = q + CW[i] / 2; q += CW[i]; end[j] = q; q += CJ; }); return {x: x.map(a => a - q / 2), end: end.map(a => a - q / 2 + CJ / 2)}; };
const closest = (l, x) => l.reduce((a, b, j) => Math.abs(b - x) < Math.abs(l[a] - x) ? j : a, 0);
SPACE.fim = {
  view: {at: [0, 0, .22], span: 4.5, yaw: -14, pitch: 35, floor: -.02},
  own: () => ({a: 4, b: 9, c: null}),
  make(v, u) {
    const grp = i => pieceOf(u, i), fim = fimOf(u), start = u.a + 11 - u.b, A = rowOf(u, inFile, 0).x, B = rowOf(u, inFile, CGAP).x, {x: F, end} = rowOf(u, fim, CGAP);
    return {
      fim, start,
      draw(w, s, {k}) {
        const cut = ease(s(1)), sw = ease(s(2)), wr = s(3), n = k < 3 ? 11 : wr < 1 ? start + wr * (11 - start) : u.c ?? 11, col = ['b', 'o', 'g'], nm = ['phần đầu', 'phần giữa', 'phần cuối'];
        const pos = i => { const g = grp(i); return [mix(mix(A[i], B[i], cut), F[i], sw), (g - 1) * .92 * cut, .17 + (g === 1 ? .28 : 0) * Math.sin(Math.PI * sw)]; };
        [0, 1, 2].forEach(g => w.box([0, (g - 1) * .92 * cut, 0], [5.1, .56, .015], 's3', {o: g === 1 ? 1 : cut, tip: `Làn của ${nm[g]}: càng xa thì càng nằm sau trong file`}));
        const cur = fim[clamp(Math.ceil(n) - 1, 0, 10)];
        fim.forEach((i, r) => { const g = grp(i), read = k < 3 || r < n, p = pos(i), t = k === 3 && g === 1 && wr < 1 ? part(n, r, r + .7) : 1; if (!read) { w.box(p, [CW[i], .38, .3], 'd', {o: .16, tip: 'Chưa đọc tới, mô hình chưa biết gì về mảnh này'}); return; }
          w.box(w.add(p, [0, 0, (1 - ease(t)) * .7]), [CW[i], .38, .3], col[g], {tip: k === 3 && g === 1 ? 'Mảnh do mô hình viết ra' : `Thuộc ${nm[g]}`}); if (t > .5) w.text(w.add(p, [0, -.1, .15]), CODE[i], {z: 13, w: 700, dy: 2}); });
        [0, 1, 2].forEach(g => { const l = inFile.filter(i => grp(i) === g).map(pos), o = part(cut, .5, 1); if (o) w.text([sum(l.map(q => q[0])) / l.length, l[0][1] + (g === 2 ? .2 : -.3), g === 2 ? .32 : 0], nm[g], {c: col[g], w: 700, dy: g === 2 ? -9 : 11, o}); });
        if (k === 1) [['a', u.a], ['b', u.b]].forEach(([id, i]) => { const x = (B[i - 1] + CW[i - 1] / 2 + B[i] - CW[i] / 2) / 2, y = -1.32; w.sheet([x, y, 0], [0, 2.64, 0], [0, 0, .75 * cut], 'r', {o: .28}); if (cut === 1) w.grip(id, [x, y, .75], {r: .1, c: 'r', move: 'x', label: id === 'a' ? 'Chỗ cắt thứ nhất' : 'Chỗ cắt thứ hai', val: `trước “${CODE[i]}”`}); });
        if (k === 3) {
          const j = clamp(n - 1, 0, 10), x = mix(end[Math.floor(j)], end[Math.ceil(j)], j % 1); w.sheet([x, -1.2, 0], [0, 2.45, 0], [0, 0, .95], 'p', {o: .3}); w.rod([x, 1.25, 0], [x, 1.25, .95], .018, 'p');
          if (grp(cur) === 1) { const to = pos(cur); fim.filter(i => grp(i) !== 1).forEach(i => { const a = w.add(pos(i), [0, 0, .16]), b = w.add(to, [0, 0, .16]), hi = .35 + .13 * Math.abs(b[0] - a[0]); w.line(seq(13, q => { const t = q / 12; return w.add(w.lerp(b, a, t), [0, 0, hi * Math.sin(Math.PI * t)]); }), col[grp(i)], {r: .013, o: .85}); }); }
          if (wr === 1) w.grip('c', [x, 1.25, .95], {r: .11, c: 'p', move: 'x', label: 'Chỗ mô hình đang viết tới', val: `sau ${n} mảnh`});
        }
        if (!k) { w.text([A[0] - CW[0] / 2, -.3, 0], 'đầu file', {c: 'd', a: 'start', dy: 20}); w.text([A[10] + CW[10] / 2, -.3, 0], 'cuối file', {c: 'd', a: 'end', dy: 20}); } if (k > 1) w.hud(200, 290, 'trái sang phải: thứ tự đọc · gần tới xa: chỗ trong file', {c: 'd', z: 12});
      }};
  },
  say({k, u}) {
    if (k < 1) return 'Cả đoạn code đang là một hàng mảnh, xếp đúng thứ tự trong file.'; if (k < 2) return 'Kéo hai lưỡi cắt để chọn phần giữa dài ngắn tùy ý.'; if (k < 3) return 'Phần cuối vẫn nằm ở làn xa nhất, vì trong file nó vẫn đứng cuối. Chỉ có thứ tự đọc thay đổi.';
    const n = u.c ?? 11; if (n <= u.a) return 'Mới đọc tới phần đầu, chưa biết gì về phần cuối.'; if (n <= u.a + 11 - u.b) return 'Đang đọc phần cuối, trước khi viết bất cứ mảnh nào của phần giữa.';
    return `Khi viết “${CODE[fimOf(u)[n - 1]]}” trong phần giữa, bên trái đã có ${u.a} mảnh của phần đầu và ${11 - u.b} mảnh của phần cuối.`;
  },
  grab: {
    a(p, {u}) { u.a = clamp(closest(rowOf(u, inFile, CGAP).end, p[0]) + 1, 1, u.b - 1); u.c = null; },
    b(p, {u}) { u.b = clamp(closest(rowOf(u, inFile, CGAP).end, p[0]) + 1, u.a + 1, 10); u.c = null; },
    c(p, {u}) { u.c = closest(rowOf(u, fimOf(u), CGAP).end, p[0]) + 1; }
  }
};

/* Mỗi số mũ là một đường, ghép lại thành cả một mặt dốc. Đường đang xem chỉ là một lát của nó. */
SPACE.scaling = {
  view: {at: [-.08, -.05, .95], span: 5, yaw: -25, pitch: 25, floor: -.02},
  make(v) {
    const b = +v.b, H = 2.25, X = k => (k - 2) * 1.12, Y = q => (.065 - q) / .045 * 1.4, f = (k, q = b) => 10 ** (-q * k), at = (k, q = b) => [X(k), Y(q), f(k, q) * H];
    return {draw(w, s, {k}) {
      const T = k ? k - 1 + ease(s(k)) : 0, last = k === 4 ? s(4) : 0;
      w.box([0, 0, -.01], [4.7, 3, .015], 's3'); seq(5, i => { w.rod([X(i), Y(.11), 0], [X(i), Y(.02), 0], .007, 'd', {o: .6}); if (i) w.text([X(i), Y(.11), 0], ['', '×10', '×100', '×1.000', '×10.000'][i], {c: i <= T + .01 && i ? 'o' : 'd', z: 12, dy: 18, w: i === k ? 700 : 500}); });
      w.line([at(0, .02), at(0, .11)], 'd', {r: .014}); if (T > .01) w.skin((a, c) => at(a * T, mix(.02, .11, c)), {n: [32, 18], c: 'g', c2: 'b', lo: .36 * H, hi: H, o: .55, wire: 3});
      w.dash([X(0), Y(b), H], [X(4), Y(b), H], 'd', {r: .009, o: .7}); if (T > .01) { w.line(seq(33, i => at(T * i / 32)), 'b', {r: .036}); w.skin((a, c) => { const p = at(a * T); return [p[0], p[1], p[2] * c]; }, {n: [24, 1], wire: 0, c: 'b', o: .16}); }
      seq(4, i => { const j = i + 1, o = part(T, i + .75, j); if (!o) return; const lo = f(j) * H, hi = f(i) * H; w.rod([X(j), Y(b), lo], [X(j), Y(b), mix(lo, hi, o)], .075, 'g', {tip: `Trả gấp 10 lần nữa, loss bớt được $${NM(100 * (f(i) - f(j)), 1)}$ điểm phần trăm`}); w.rod([X(i), Y(b), hi], [mix(X(i), X(j), o), Y(b), hi], .014, 'g'); w.ball(at(j), .075, 'o', {tip: `Compute gấp $${NM(10 ** j, 0)}$ lần: loss còn ${pc(f(j))}`}); });
      const p = at(T); w.ball(p, .12, 'o', {tip: `Loss còn ${pc(f(T))}`}); w.rod(p, [p[0], p[1], 0], .01, 'o', {o: .8}); w.text(w.add(p, [0, 0, .1]), `loss ${pc(f(T))}`, {c: 'o', w: 700, dy: -14 - (T > .5 ? 26 : 0), dx: T > 3.5 ? -8 : 4, z: 14});
      if (last) { w.line(seq(21, i => { const q = mix(Math.log10(2) / 4, .11, i / 20); return w.add([X(Math.log10(2) / q), Y(q), .5 * H], [0, 0, .012]); }), 'r', {r: .024, o: last, tip: 'Vạch loss chỉ còn một nửa. Phía gần bạn hơn vạch này thì loss còn dưới 50%'}); w.text([X(3.35), Y(.0899), .5 * H], 'còn một nửa', {c: 'r', w: 700, dy: 20, dx: -8, o: last}); }
      w.rod([X(0) - .32, Y(.02), 0], [X(0) - .32, Y(.11), 0], .012, 'd'); w.grip('b', [X(0) - .32, Y(b), .05], {r: .11, c: 'b', move: 'y', label: 'Số mũ', val: N(b)}); w.text([X(0) - .32, Y(b), 0], `số mũ ${N(b)}`, {c: 'b', w: 700, a: 'start', dy: 5, dx: 14, z: 13});
    }};
  },
  say({k, v}) { const b = +v.b, f = 10 ** -b; return k < 1 ? 'Chấm xanh là số mũ. Mỗi bước đi sang phải là trả compute gấp 10.' : k < 4 ? `Mỗi bước nhân loss với cùng một số $10^{-${NM(b)}}\\approx${NM(f, 3)}$. Bậc xanh lá vì thế thấp dần.` : f ** 4 < .5 ? 'Đường đang xem đã vượt qua vạch một nửa. Kéo số mũ nhỏ lại, xem lúc nào thì hết qua được.' : 'Đã trả gấp 10.000 lần mà chưa tới vạch một nửa. Kéo chấm xanh lại gần để thử số mũ lớn hơn.'; },
  grab: {b(p, {set}) { set('b', .065 - p[1] / 1.4 * .045); }}
};

/* Bề ngang là số câu, lùi ra xa là số token của câu. Diện tích trên sàn chính là số token. */
SPACE.mixture = {
  view: ({k, x}) => { const t = ease(clamp(x ?? k, 0, 1)); return {at: [mix(.1, 0, t), mix(.3, -.12, t), .12], span: mix(3.3, 4.75, t), yaw: -6, pitch: 42, floor: -.02}; },
  own: () => ({L: 4}),
  make(v, u) {
    const w0 = +v.w, L = u.L, pat = []; let a = 0; for (let i = 0; i < 20; i++) { a += w0; if (a >= 1 - 1e-9) { pat.push(1); a -= 1; } else pat.push(0); }
    const S = .25, D = .36, X = i => (i - 9.5) * S, y0 = -.2, ks = [0, 5, 10, 15, 20], tok = (m, o) => L * m / (L * m + o || 1);
    return {
      caps: ks.map(k => { const m = sum(pat.slice(0, k)), o = k - m; return k ? `Sau ${k} câu: toán chiếm ${pc(m / k)} số câu ${L > 1 ? 'nhưng' : 'và cũng'} chiếm ${pc(tok(m, o))} số token.` : `Mỗi câu toán dài ${L} token, mỗi câu trò chuyện dài 1 token.`; }),
      draw(w, s, {k}) {
        const cube = (x, t, z, c, tip) => w.box([x, y0 + t * D, .11 + z], [.215, D - .035, .215], c, {tip}); let m = 0, o = 0;
        if (!k) {
          seq(L, t => cube(-1.1, t, 0, 'b', `Token thứ ${t + 1} của câu toán`)); cube(1.1, 0, 0, 'g', 'Câu trò chuyện này chỉ có 1 token'); w.text([-1.1, y0 - .15, 0], `câu toán: ${L} token`, {c: 'b', w: 700, dy: 16}); w.text([1.1, y0 - .15, 0], 'câu trò chuyện: 1 token', {c: 'g', w: 700, dy: 16});
          w.grip('L', [-1.1, y0 + (L - .5) * D + .1, .11], {r: .1, c: 'o', move: 'y', label: 'Độ dài một câu toán', val: `${L} token`}); return;
        }
        pat.forEach((z, i) => { const x = z ? m : 19 - o, g = Math.floor(i / 5) + 1, t = s(g), fall = ease(part(t, (i % 5) * .13, (i % 5) * .13 + .48)); z ? m++ : o++; if (g > k || t < .02 || !fall) return;
          seq(z ? L : 1, q => cube(X(x), q, (1 - fall) * (1.7 + q * .12), z ? 'b' : 'g', z ? `Câu toán: một câu, ${L} token` : 'Câu trò chuyện: một câu, 1 token')); });
        const seen = pat.slice(0, ks[k]), prev = pat.slice(0, ks[k - 1]), M = sum(seen), O = seen.length - M, mm = sum(prev), oo = prev.length - mm, q = ease(s(k)), first = k === 1, bs = mix(first ? M / 5 : mm / (mm + oo), M / (M + O), q), bt = mix(first ? tok(M, O) : tok(mm, oo), tok(M, O), q), grow = first ? q : 1;
        // Khung nền của hai phần: bề ngang × chiều dài.
        if (M) w.box([X(0) - S / 2 + M * S / 2, y0 + (L - 1) * D / 2, 0], [M * S, L * D, .02], 'b', {o: .3 * q}); if (O) w.box([X(19) + S / 2 - O * S / 2, y0, 0], [O * S, D, .02], 'g', {o: .3 * q});
        const bar = (y, p, name, unit) => { if (!grow) return; const W = 5, h = .32, l = W * p * grow, r = W * (1 - p) * grow; if (l > .005) w.box([-2.5 + l / 2, y, h / 2], [l, .3, h], 'b', {tip: `Toán chiếm ${pc(p)} số ${unit}`}); if (r > .005) w.box([-2.5 + l + r / 2, y, h / 2], [r, .3, h], 'g', {tip: `Trò chuyện chiếm ${pc(1 - p)} số ${unit}`}); w.text([-2.5, y - .15, h / 2], `${name}: toán ${pc(Math.round(p * 1000) / 1000)}`, {a: 'start', dy: -1, dx: 8, w: 700, z: 14, o: grow}); };
        bar(-.88, bs, 'theo câu', 'câu'); bar(-1.6, bt, 'theo token', 'token');
        if (q > .7 && M) w.text([X(0) - S / 2 + M * S / 2, y0 + (L - .5) * D, .2], `${M} câu, ${M * L} token`, {c: 'b', w: 700, dy: M < 3 ? -14 : -12, a: M < 5 ? 'start' : 'middle', dx: M < 5 ? -8 : 0, o: part(q, .7, 1)}); if (q > .7 && O && O < 19) w.text([X(19) + S / 2 - O * S / 2, y0 + .5 * D, .2], `${O} câu, ${O} token`, {c: 'g', w: 700, dy: -14, a: O < 5 ? 'end' : 'middle', dx: O < 5 ? 26 : 0, o: part(q, .7, 1)});
        if (k === 4 && s(4) === 1) w.grip('w', [-2.5 + 5 * w0, -.88, .38], {r: .1, c: 'o', move: 'x', label: 'Tỉ lệ câu toán', val: pc(w0)});
        if (M && s(k) === 1) w.grip('L', [X(0) - S / 2, y0 + (L - .5) * D + .02, .11], {r: .09, c: 'o', move: 'y', label: 'Độ dài một câu toán', val: `${L} token`});
      }};
  },
  say({k, u, v}) {
    const w = +v.w, t = u.L * w / (u.L * w + 1 - w); if (k < 1) return 'Câu dài thì lùi ra xa. Nhìn từ phía trước, cả hai đều chỉ là một câu.';
    if (u.L === 1) return 'Hai loại câu dài bằng nhau, nên đếm theo câu hay theo token cũng ra một kết quả.'; if (k < 4) return 'Bề ngang của mỗi khối là số câu, còn diện tích trên sàn là số token.';
    return Math.abs(t - .5) < .01 ? 'Hai khối đang có diện tích bằng nhau: một bên ít câu mà dài, một bên nhiều câu mà ngắn.' : 'Kéo chấm cam trên thanh “theo câu” để đổi tỉ lệ, hoặc kéo mép xa của khối toán để đổi độ dài câu.';
  },
  grab: {w(p, {set}) { set('w', (p[0] + 2.5) / 5); }, L(p, {u}) { u.L = clamp(Math.round((p[1] + .2) / .36 + .35), 1, 6); }}
};

/* Hai công tắc là hai chiều của sàn, mỗi khối nhỏ là một điểm vượt trên 60. Bước cuối thử ghép khối của từng bên lại. */
const cells = (v, u) => u.at[v.m] || (v.m === 'a' ? [4, 3] : [0, 1]);
SPACE.factorial = {
  view: {at: [-.06, .05, .9], span: 4.7, yaw: -28, pitch: 28, floor: -.02},
  own: () => ({at: {}}),
  make(v, u) {
    const [A, B] = cells(v, u), G = 7, I = G - A - B, c = .25, P = [[-1.05, -.85], [1.05, -.85], [-1.05, .85], [1.05, .85]], base = .2, z = j => base + (j + .5) * c;
    return {
      I, A, B,
      caps: ['Mô hình gốc được 60 điểm.', 'Đổi cả loss lẫn dữ liệu, ta được 67 điểm. Công thuộc về bên nào?', `Chỉ đổi loss thì được ${60 + A} điểm.`, `Chỉ đổi dữ liệu thì được ${60 + B} điểm.`,
        I ? `Tương tác là $67-${60 + A}-${60 + B}+60=${I}$. ${I < 0 ? 'Đi cùng nhau, hai thay đổi lại giẫm chân nhau.' : I > 3 ? 'Phần lớn lợi ích đến từ việc hai thay đổi đi cùng nhau.' : 'Phần này chỉ có khi hai thay đổi đi cùng nhau.'}` : `Loss thêm ${A} điểm, dữ liệu thêm ${B} điểm. Cộng lại vừa đủ, nên tương tác bằng 0.`],
      draw(w, s, {k}) {
        const known = [1, s(2), s(3), s(1)], nm = ['gốc', 'chỉ đổi loss', 'chỉ đổi dữ liệu', 'đổi cả hai'], n = [0, A, B, G], col = ['d', 'b', 'o', 'g'], fly = s(4), size = [.52, .52, c * .9];
        P.forEach(([x, y], i) => {
          const t = known[i]; w.box([x, y, base / 2], [1.25, 1.1, base], t ? 's3' : 'd', {o: t ? 1 : .25, tip: t ? `Ô ${nm[i]}: nền chung 60 điểm` : `Ô ${nm[i]}: chưa ai chạy`});
          seq(n[i], j => { const q = ease(part(t, j * .08, j * .08 + .44)); if (q < .02) return; const got = i === 3 && fly ? part(fly, .1 + j * .08, .45 + j * .08) : 0, c1 = got > .85 ? j < A ? 'b' : j < A + B ? 'o' : 'p' : col[i]; w.box([x, y, z(j) + (1 - q) * .9], size, c1, {tip: i < 3 ? `Một điểm nhờ ${nm[i]}` : fly === 1 ? j < A ? 'Một điểm mà riêng loss đã giải thích được' : j < A + B ? 'Một điểm mà riêng dữ liệu đã giải thích được' : 'Một điểm chỉ có khi đổi cả hai' : 'Một điểm hơn mô hình gốc, chưa biết công của ai'}); });
          const top = base + n[i] * c * Math.min(1, t * 1.2); w.text([x, y, t ? top : base], t > .6 || !i ? String(60 + n[i]) : '?', {w: 700, z: 18, c: t > .6 && i ? col[i] : t ? 't' : 'd', dy: -14, dx: i === 1 && k > 1 || i === 2 && k > 2 ? 24 : i === 3 && I < 0 && fly > .6 ? -34 : 0});
        });
        // Bản sao của các khối bay sang ô "cả hai".
        if (fly && fly < 1) [...seq(A, j => [1, j, j]), ...seq(B, j => [2, j, A + j])].forEach(([from, j, to]) => { const q = ease(part(fly, .04 + to * .08, .42 + to * .08)); if (!q || q === 1) return; w.box(w.add(w.lerp([...P[from], z(j)], [...P[3], z(to)], q), [0, 0, .8 * Math.sin(Math.PI * q)]), size, col[from]); });
        if (fly > .6 && I < 0) seq(-I, j => w.box([...P[3], z(G + j)], size, 'r', {o: .3 * part(fly, .6, 1), tip: 'Cộng lại thì phải có điểm này, nhưng thực tế không có'}));
        if (fly > .7) { const o = part(fly, .7, 1), mid = base + (I > 0 ? A + B + I / 2 : G) * c, x = P[3][0] + .36, yy = P[3][1] - .24; if (I > 0) w.line([[x - .06, yy, base + (A + B) * c], [x, yy, base + (A + B) * c], [x, yy, base + G * c], [x - .06, yy, base + G * c]], 'p', {r: .016, o}); w.text([x, yy, mid], `tương tác ${I}`, {a: 'start', dx: 7, dy: 4, c: I > 0 ? 'p' : I < 0 ? 'r' : 'g', w: 700, o}); }
        w.text([P[0][0], -1.45, 0], 'loss cũ', {c: 'd', dy: 16}); w.text([P[1][0], -1.45, 0], 'loss mới', {c: 'b', dy: 16}); w.text([-1.72, P[0][1], 0], 'dữ liệu cũ', {c: 'd', a: 'end', dx: -3, dy: 4, z: 12}); w.text([-1.72, P[2][1], 0], 'dữ liệu mới', {c: 'o', a: 'end', dx: -3, dy: 2, z: 12});
        if (k > 1 && s(2) === 1) w.grip('A', [...P[1], base + A * c + .11], {r: .11, c: 'r', move: 'z', label: 'Điểm khi chỉ đổi loss', val: `${60 + A} điểm`}); if (k > 2 && s(3) === 1) w.grip('B', [...P[2], base + B * c + .11], {r: .11, c: 'r', move: 'z', label: 'Điểm khi chỉ đổi dữ liệu', val: `${60 + B} điểm`});
      }};
  },
  say({k, u, v}) {
    const {I, A, B} = SPACE.factorial.make(v, u); return k < 1 ? 'Sàn có hai chiều: sang phải là đổi loss, lùi ra xa là đổi dữ liệu. Ba ô còn lại chưa ai chạy.' : k < 2 ? 'Bảy khối này có thể là công của loss, của dữ liệu, hoặc của việc đi cùng nhau. Hai ô chưa đủ để biết.' : k < 4 ? 'Chấm đỏ trên đỉnh cột kéo được. Thử một kết quả khác, đoán xem bước cuối sẽ ra sao.'
      : I > 0 ? `Ghép ${A} khối của loss với ${B} khối của dữ liệu mới được ${A + B}. ${I} khối còn lại chỉ có khi đổi cả hai.` : I < 0 ? `Cộng riêng từng bên thì phải được ${A + B} khối, thực tế chỉ có 7.` : `Ghép ${A} khối của loss với ${B} khối của dữ liệu là vừa đủ 7. Kéo một chấm đỏ xuống để thấy phần dôi ra.`;
  },
  grab: Object.fromEntries(['A', 'B'].map((id, i) => [id, (p, {u, v}) => { const d = [...cells(v, u)]; d[i] = clamp(Math.round((p[2] - .31) / .25), 0, Math.min(7, 10 - d[1 - i])); u.at = {...u.at, [v.m]: d}; }]))
};

/* Câu hỏi rộng là cả một khối đầy những phép so sánh. Mỗi điều kiện thêm vào bỏ bớt một chiều, cho tới khi còn một đường thẳng có vạch đúng sai. */
const DOTS = (() => { const r = K.rng(41); return seq(170, i => { const kind = i < 20 ? 2 : i < 62 ? 1 : 0; return {kind, d: kind === 2 ? -5.4 + i * .86 + r() * .3 : -5.6 + r() * 17.2, y: kind ? 0 : (r() < .5 ? -1 : 1) * (.25 + r() * 1.2), z: kind === 2 ? 0 : .25 + r() * 1.75, lag: r()}; }); })();
SPACE.question = {
  view: ({k, x}) => { const t = ease(clamp((x ?? k) - 1, 0, 1)); return {at: [0, mix(0, -.3, t), mix(.95, .3, t)], span: mix(5.15, 4.5, t), yaw: mix(-23, -17, t), pitch: mix(23, 30, t), floor: -.03}; },
  own: () => ({d: 0, w: 1.5}),
  make(v, u) {
    const X = d => (d - 3) * .29, lo = u.d - u.w, hi = u.d + u.w, state = hi < 3 ? 'r' : lo >= 3 ? 'g' : 'o';
    return {
      state,
      draw(w, s, {k}) {
        const a = ease(s(1)), b = ease(s(2)), c = ease(s(3)), e = ease(s(4)), dy = mix(1.55, .26, a), top = mix(2.1, .2, b);
        w.box([0, 0, -.012], [5.24, dy * 2, .015], 's3'); [-2.62, 2.62].forEach(x => [-dy, dy].forEach(y => w.rod([x, y, 0], [x, y, top], .011, 'd', {o: .8})));
        [0, top].forEach(z => { [-dy, dy].forEach(y => w.rod([-2.62, y, z], [2.62, y, z], .011, 'd', {o: .8})); [-2.62, 2.62].forEach(x => w.rod([x, -dy, z], [x, dy, z], .011, 'd', {o: .8})); });
        DOTS.forEach(q => { const out = q.kind === 0 ? part(a, q.lag * .5, q.lag * .5 + .5) : q.kind === 1 ? part(b, q.lag * .5, q.lag * .5 + .5) : 0; if (out === 1) return; const right = q.d >= 3, col = q.kind === 2 && (right ? c : e) > .5 ? right ? 'g' : 'r' : k > 1 || k === 1 && q.kind ? 'b' : 'd';
          w.ball([X(q.d), q.kind === 0 ? q.y * (1 + .25 * out) : 0, q.z + (q.kind === 2 ? .09 : 0) - (q.kind === 1 ? out * .2 : 0)], mix(.062, .085, b), col, {o: 1 - out, tip: `Một phép so sánh có thể có (minh họa): OPD ${q.d < 0 ? 'kém' : 'hơn'} SFT $${NM(Math.abs(q.d), 1)}$ điểm`}); });
        // Nhãn của từng chiều, mất đi khi chiều ấy đã được chốt.
        w.text([2.62, mix(-dy, -1, e), 0], 'OPD hơn', {c: 'd', a: 'end', dy: 20, z: 12}); w.text([mix(-2.2, -2.62, e), mix(-dy, -1, e), 0], 'OPD kém', {c: 'd', a: 'start', dx: mix(16, 4, e), dy: 20, z: 12}); if (!k) w.text([0, dy, top], '“OPD có tốt không?”', {w: 700, dy: -14, z: 15});
        if (a > .5 && b < .5) { w.sheet([-2.62, 0, 0], [5.24, 0, 0], [0, 0, top], 'b', {o: .16}); w.text([0, 0, top], 'cùng số giờ máy', {c: 'b', w: 700, dy: -14, o: (2 * a - 1) * (1 - 2 * b)}); }
        if (b > .5 && c < .5) w.text([0, 0, .2], 'chỉ đo trên bài chưa thấy', {c: 'o', w: 700, dy: -20, o: (2 * b - 1) * (1 - 2 * c)});
        if (c) { w.box([X(7.52), 0, .02], [2.62 * c, .52, .03], 'g', {o: .4}); w.sheet([0, -1.35, 0], [0, 1.8, 0], [0, 0, 1.05 * c], 'g', {o: .3}); w.line([[0, -1.35, 0], [0, -1.35, 1.05 * c], [0, .45, 1.05 * c], [0, .45, 0]], 'g', {r: .018}); w.text([0, .45, 1.05 * c], 'vạch 3 điểm', {c: 'g', w: 700, dy: -12, o: c}); w.hud(200, 290, 'cùng số giờ máy · bài chưa thấy · hơn ít nhất 3 điểm', {c: 'd', z: 12, o: c}); }
        if (e) {
          w.box([X(-1.52), 0, .02], [2.62 * e, .52, .03], 'r', {o: .4}); const y = -1, z = .3; w.rod([X(-6), y, .02], [X(12), y, .02], .01, 'd'); w.rod([X(u.d - u.w * e), y, z], [X(u.d + u.w * e), y, z], .07, state, {tip: `Khoảng 95% của kết quả đo: từ $${NM(lo, 1)}$ tới $${NM(hi, 1)}$ điểm`}); [lo, hi].forEach(q => w.rod([X(mix(u.d, q, e)), y, .02], [X(mix(u.d, q, e)), y, z], .012, state));
          if (s(4) === 1) { w.grip('d', [X(u.d), y, z], {r: .14, c: state, move: 'x', label: 'Kết quả đo được', val: `${N(u.d, 1)} điểm`}); w.grip('w', [X(hi), y, z], {r: .11, c: 't', move: 'x', label: 'Độ rộng của khoảng 95%', val: `${N(lo, 1)} tới ${N(hi, 1)}`}); }
          w.text([X(u.d), y, z], {r: 'bị bác', g: 'đứng vững', o: 'chưa kết luận'}[state], {c: state, w: 700, dy: 34, z: 15, o: e});
        }
      }};
  },
  say({k, u, v}) {
    const {state} = SPACE.question.make(v, u); return ['Mỗi chấm là một cách so sánh có thể xảy ra. Câu hỏi rộng chấp nhận mọi chấm, nên chấm nào cũng không bác được nó.', 'Chỉ giữ những phép so sánh mà hai bên dùng cùng số giờ máy. Cả khối dẹt lại thành một tấm.', 'Chỉ giữ những bài mô hình chưa thấy. Tấm phẳng co lại thành một đường.', 'Trên đường ấy có một vạch: hơn ít nhất 3 điểm mới đáng quan tâm.',
      {r: 'Cả khoảng 95% nằm dưới 3, nên ta phải nhận là mình sai. Kéo kết quả sang phải để thử trường hợp khác.', g: 'Cả khoảng 95% nằm từ 3 trở lên. Câu hỏi có thể sai, mà lần này nó đứng vững.', o: 'Khoảng 95% vắt qua mức 3, chưa đủ để nói gì. Kéo mép của nó hẹp lại, như khi đo trên nhiều bài hơn.'}[state]][k];
  },
  grab: {d(p, {u}) { u.d = clamp(Math.round((p[0] / .29 + 3) * 2) / 2, -3, 7.5); }, w(p, {u}) { u.w = clamp(Math.round((p[0] / .29 + 3 - u.d) * 2) / 2, .5, 3.5); }}
};

}

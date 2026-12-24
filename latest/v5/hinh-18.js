{ const K = ANIM_V5.kit;
/* Giải mã: viết từng token, đua Gumbel, dao top-k/top-p, beam, bỏ phiếu. */
PLAY.brackets = {
  t: 'Bạn chọn từng token, kể cả token dừng',
  hook: 'Bấm một cột để viết token ấy. Bạn có 8 ô, tính cả ô cho token dừng. Luật ngoặc làm mờ những token sai ngữ pháp ở bước này. Xác suất cả câu là tích các bước bạn đã chọn.',
  name: ['(', ')', 'x', 'dừng'],
  make: () => ({y: []}),
  // Mô hình đồ chơi: logit chỉ phụ thuộc số ngoặc đang mở và độ dài.
  depth: y => K.sum(y.map(t => t === 0 ? 1 : t === 1 ? -1 : 0)),
  prob(y) { const d = this.depth(y); return K.soft([.9 - .5 * d, d ? .5 + .4 * d : -1.2, .6, d ? -1 : y.length ? 1.1 : -1]); },
  allow(y) { const d = this.depth(y); return [true, d > 0, true, d === 0 && y.length > 0]; },
  info(y) {
    const end = y.at(-1) === 3, d = this.depth(y), left = 8 - y.length;
    return {end, d, left, full: !end && !left, dead: !end && left < d + 1, pr: y.reduce((a, t, i) => a * this.prob(y.slice(0, i))[t], 1), pairs: y.filter(t => t === 1).length};
  },
  press(st, id) { const s = this.info(st.y); if (!s.end && s.left && this.allow(st.y)[+id]) st.y = [...st.y, +id]; },
  btn: [['undo', 'Xóa token cuối', st => { st.y = st.y.slice(0, -1); }, st => st.y.length > 0], ['new', 'Viết câu mới', st => { st.y = []; }, st => st.y.length > 0]],
  draw(st, h, zone) {
    const s = this.info(st.y), p = this.prob(st.y), ok = this.allow(st.y), open = !s.end && s.left;
    return K.seq(8, i => { const t = st.y[i]; return K.R(24 + i * 45, 18, 38, 38, t === undefined ? 's2' : 's3', {s: t === undefined ? 'l' : t === 3 ? 'g' : 'b', r: 7, da: t === undefined ? '4 4' : ''}) + (t === undefined ? '' : K.T(43 + i * 45, 43, this.name[t], {w: 700, z: t === 3 ? 12 : 18})); }).join('')
      + K.T(24, 82, `đang mở ${s.d} ngoặc`, {a: 'start', z: 13, c: 'd'}) + K.T(376, 82, `xác suất tới đây: ${K.N(s.pr * 100, 3)}%`, {a: 'end', w: 700})
      + K.seq(4, i => { const x = 28 + i * 88, on = open && ok[i], ht = 98 * p[i]; return K.R(x, 104, 80, 160, 's2', {s: on ? 'b' : 'l', r: 9}) + K.R(x + 24, 228 - ht, 32, ht, on ? 'b' : 's3', {r: 4}) + K.T(x + 40, 222 - ht, K.pc(p[i]), {z: 12, c: on ? 't' : 'd'}) + K.T(x + 40, 252, this.name[i], {w: 700, z: i === 3 ? 14 : 17, c: on ? 't' : 'd'}) + (on ? zone(i, x, 104, 80, 160, 'Viết ' + ['mở ngoặc', 'đóng ngoặc', 'chữ x', 'token dừng'][i]) : ''); }).join('');
  },
  say(st) {
    const s = this.info(st.y), before = s.end ? this.info(st.y.slice(0, -1)).pr : 0;
    if (s.end) return `Câu đã dừng. Trước khi dừng, phần đầu có xác suất $${K.NM(before * 100, 3)}\\%$. Bước dừng góp thêm một thừa số, còn $${K.NM(s.pr * 100, 3)}\\%$.`;
    if (s.full) return 'Hết 8 ô mà chưa có token dừng. Câu này bị cắt, và nó là một sự kiện khác với câu đã dừng.';
    if (s.dead) return `Ngõ cụt: cần ${s.d} ô để đóng ngoặc và 1 ô để dừng, mà chỉ còn ${s.left} ô.`;
    return st.y.length ? `Còn ${s.left} ô. Cột nào mờ là token bị luật cấm ở bước này.` : 'Chưa viết gì. Chiều cao cột là xác suất mô hình đồ chơi gán cho từng token.';
  },
  goals: [
    {ask: 'Viết một câu có ít nhất một cặp ngoặc, đóng đủ, rồi chọn dừng.', ok: st => { const s = PLAY.brackets.info(st.y); return s.end && s.pairs > 0; }, say: 'Dừng cũng là một lần chọn. Xác suất của câu hoàn chỉnh có thêm thừa số của bước ấy.'},
    {ask: 'Cố tình đi vào ngõ cụt: số ô còn lại không đủ để đóng hết ngoặc và dừng.', ok: st => PLAY.brackets.info(st.y).dead, say: 'Luật cho phép mọi bước bạn vừa đi. Nó chỉ hỏi bước này có đúng ngữ pháp không, không hỏi có còn đủ chỗ để viết xong.'},
    {ask: 'Viết xong một câu có đúng hai cặp ngoặc, với xác suất cả câu trên $0{,}9\\%$.', ok: st => { const s = PLAY.brackets.info(st.y); return s.end && s.pairs === 2 && s.pr > .009; }, say: 'Hai cách ghép cùng có hai cặp ngoặc mà xác suất khác nhau, vì mỗi bước được chấm theo phần đã viết trước nó.'}
  ],
  demo: [e => { for (const i of [0, 2, 1, 3]) e.press(i); }, e => { e.btn('new'); K.seq(5).forEach(() => e.press(0)); }, e => { e.btn('new'); for (const i of [0, 0, 1, 1, 3]) e.press(i); }]
};
PLAY.gumbelrace = {
  t: 'Cho ba token chạy đua',
  hook: 'Mỗi token xuất phát ở logit của nó (chấm xanh), rồi nhảy thêm một đoạn nhiễu Gumbel ngẫu nhiên. Ai xa nhất thì được chọn. Kéo chấm xanh để đổi vạch xuất phát.',
  make: () => ({z: [-1.6, -1.2, -.7], pos: [-1.6, -1.2, -.7], w: [0, 0, 0], n: 0, last: -1}),
  tween: ['pos'],
  race(st, k) { for (let i = 0; i < k; i++) { const r = K.rng(st.n * 7919 + 40503); r(); r(); st.pos = st.z.map(z => z - Math.log(-Math.log(K.clamp(r(), 1e-9, 1 - 1e-9)))); st.last = st.pos.indexOf(Math.max(...st.pos)); st.w = st.w.map((v, j) => v + (j === st.last ? 1 : 0)); st.n++; } },
  drag: Object.fromEntries([0, 1, 2].map(i => ['z' + i, (st, x) => { st.z = st.z.map((v, j) => j === i ? Math.round(K.clamp((x - 128) / 30, -2.6, 1.6) * 10) / 10 : v); st.pos = [...st.z]; st.w = [0, 0, 0]; st.n = 0; st.last = -1; }])),
  btn: [['one', 'Đua 1 trận', st => PLAY.gumbelrace.race(st, 1), st => st.n < 3000], ['many', 'Đua 100 trận', st => PLAY.gumbelrace.race(st, 100), st => st.n < 3000]],
  draw(st, h) {
    const X = v => K.clamp(128 + v * 30, 40, 286), p = K.soft(st.z), marks = [];
    const out = K.seq(3, i => { const y = 58 + i * 66, win = st.last === i; marks.push(h('z' + i, X(st.z[i]), y - 5, {c: 'b', r: 8, label: 'Vạch xuất phát của ' + 'ABC'[i], val: 'logit ' + K.N(st.z[i], 1)}));
      return K.R(36, y - 22, 256, 44, 's2', {r: 8, s: win ? 'g' : 'l'}) + K.T(20, y + 6, 'ABC'[i], {w: 700, z: 17}) + (st.n ? K.L(X(st.z[i]), y + 13, X(st.pos[i]), y + 13, win ? 'g' : 'd', {da: '4 4'}) + K.C(X(st.pos[i]), y + 13, 7, win ? 'g' : 'o') : '')
        + K.T(346, y - 1, st.n ? K.pc(st.w[i] / st.n) : '–', {w: 700, z: 16}) + K.T(346, y + 17, 'softmax ' + K.N(p[i] * 100, 0) + '%', {z: 12, c: 'd'}); }).join('');
    return K.T(164, 22, 'logit + nhiễu Gumbel →', {z: 13, c: 'd'}) + K.T(346, 22, 'tỉ lệ thắng', {z: 13, c: 'd'}) + out + marks.join('') + K.T(200, 262, st.n ? `sau ${st.n} trận` : 'chưa đua trận nào', {w: 700});
  },
  say(st) {
    if (!st.n) return 'Vạch xuất phát xa hơn thì dễ thắng hơn, nhưng không chắc thắng. Cứ cho chạy thử.';
    const gap = Math.max(...K.soft(st.z).map((p, i) => Math.abs(p - st.w[i] / st.n)));
    return `Trận vừa rồi ${'ABC'[st.last]} thắng. Tỉ lệ thắng đang lệch softmax nhiều nhất $${K.NM(gap * 100, 1)}$ điểm phần trăm.`;
  },
  goals: [
    {ask: 'Đua từng trận, tới khi A thắng ít nhất một lần.', ok: st => st.w[0] > 0, say: 'A xuất phát sau cùng mà vẫn có lúc thắng, nhờ một cú nhảy may mắn. Đó là chỗ ngẫu nhiên của việc bốc token.'},
    {ask: 'Đua ít nhất 300 trận, để tỉ lệ thắng của cả ba lệch softmax dưới 5 điểm phần trăm.', ok: st => st.n >= 300 && K.soft(st.z).every((p, i) => Math.abs(p - st.w[i] / st.n) < .05), say: 'Không ai tính softmax cả. Chỉ cộng nhiễu rồi lấy lớn nhất, vậy mà tỉ lệ thắng tiến về đúng softmax.'},
    {ask: 'Dời cả ba vạch sang phải ít nhất $0{,}5$ mà softmax vẫn là 20%, 30%, 50% (lệch dưới 2 điểm).', ok: st => st.z[0] >= -1.1 && st.z[1] >= -.7 && st.z[2] >= -.2 && K.soft(st.z).every((p, i) => Math.abs(p - [.2, .3, .5][i]) < .02), say: 'Cuộc đua chỉ nhìn khoảng cách giữa các vạch. Cộng cùng một số vào mọi logit thì không ai được lợi.'}
  ],
  demo: [e => { for (let i = 0; i < 60 && !e.st.w[0]; i++) e.btn('one'); }, e => { K.seq(10).forEach(() => e.btn('many')); }, e => { e.drag('z0', 128 - .6 * 30, 0); e.drag('z1', 128 - .2 * 30, 0); e.drag('z2', 128 + .3 * 30, 0); }]
};
PLAY.twoblades = {
  t: 'Hai con dao, hai thứ tự cắt',
  hook: 'Kéo dao cam để chọn top-k, kéo dao tím để chọn ngưỡng top-p. Thanh ngang là phân phối mà dao top-p nhìn thấy. Bấm nút để đổi dao nào cắt trước.',
  w: ['mèo', 'chó', 'gà', 'vịt', 'cá'], p: [.42, .24, .16, .11, .07],
  make: () => ({k: 5, r: 1, first: 'k', seen: ''}),
  // Số token giữ lại: tiền tố ngắn nhất có tổng đạt ngưỡng.
  nuc: (q, r) => { let c = 0; for (let i = 0; i < q.length; i++) { c += q[i]; if (c >= r - 1e-9) return i + 1; } return q.length; },
  run(st, first) {
    const p = this.p, zk = K.sum(p.slice(0, st.k)), view = first === 'k' ? p.map((x, i) => i < st.k ? x / zk : 0) : p, n = Math.min(st.k, this.nuc(view, st.r)), z = K.sum(p.slice(0, n));
    return {view, n, z, q: p.map((x, i) => i < n ? x / z : 0)};
  },
  drag: {
    k: (st, x) => { st.k = K.clamp(Math.round((x - 26) / 70), 1, 5); st.seen = ''; },
    r: (st, x) => { st.r = Math.round(K.clamp((x - 30) / 340, .05, 1) * 100) / 100; st.seen = ''; }
  },
  btn: [['swap', st => st.first === 'k' ? 'Top-k đang cắt trước · đổi' : 'Top-p đang cắt trước · đổi', st => { const a = PLAY.twoblades.run(st, st.first).n; st.first = st.first === 'k' ? 'p' : 'k'; const b = PLAY.twoblades.run(st, st.first).n; st.seen = a === b ? 'same' : `${a}→${b}`; }]],
  draw(st, h) {
    const d = this.run(st, st.first); let c = 0;
    return this.p.map((p, i) => { const x = 36 + i * 70, on = i < d.n, H = 118; return K.R(x, 150 - p * H, 50, p * H, 's3', {s: 'd', da: '3 3', r: 3}) + (on ? K.R(x + 6, 150 - d.q[i] * H, 38, d.q[i] * H, 'b', {r: 3}) + K.T(x + 25, 144 - Math.max(d.q[i], p) * H, K.pc(d.q[i]), {z: 13, w: 700}) : '') + K.T(x + 25, 168, this.w[i], {c: on ? 't' : 'd', z: 13}); }).join('')
      + K.L(26, 150, 384, 150, 'd', {w: 1.5}) + K.L(26 + st.k * 70, 30, 26 + st.k * 70, 170, 'o', {w: 3}) + K.T(200, 20, `giữ ${d.n} token · còn ${K.pc(d.z)} khối lượng cũ`, {w: 700, z: 13})
      + d.view.map((v, i) => { const x = 30 + c * 340; c += v; return v > 0 ? K.R(x, 214, v * 340, 26, i < d.n ? 'b' : 's3', {s: 's2', r: 3}) + (v > .09 ? K.T(x + v * 170, 232, this.w[i], {z: 12, c: i < d.n ? 's2' : 'd'}) : '') : ''; }).join('')
      + K.L(30 + st.r * 340, 206, 30 + st.r * 340, 244, 'p', {w: 3}) + K.T(30, 204, st.first === 'k' ? 'top-p nhìn phân phối đã cắt top-k' : 'top-p nhìn phân phối gốc', {a: 'start', z: 12, c: 'd'}) + K.T(200, 275, `k = ${st.k} · ngưỡng top-p = ${K.N(st.r)}`, {z: 13, c: 'd'})
      + h('k', 26 + st.k * 70, 178, {c: 'o', r: 9, label: 'Dao top-k', val: 'giữ ' + st.k + ' token'}) + h('r', 30 + st.r * 340, 247, {c: 'p', r: 9, label: 'Dao top-p', val: 'ngưỡng ' + K.N(st.r)});
  },
  say(st) {
    const d = this.run(st, st.first), s = `Với “mèo”: $\\log\\pi=${K.NM(Math.log(.42))}$, $\\log q=${K.NM(Math.log(d.q[0]) || 0)}$, chênh $${K.NM(-Math.log(d.z))}$.`;
    return st.seen === 'same' ? 'Đổi thứ tự mà số token được giữ vẫn thế. Thử ngưỡng khác. ' + s : st.seen ? `Đổi thứ tự, số token được giữ đổi ${st.seen}. ` + s : s;
  },
  goals: [
    {ask: 'Để $k=5$, chỉ dùng dao top-p để giữ đúng 2 token.', ok: st => st.k === 5 && PLAY.twoblades.run(st, st.first).n === 2, say: 'Top-p giữ cả token làm tổng vượt ngưỡng. Vì vậy ngưỡng nào nằm giữa 0,42 và 0,66 cũng giữ hai token.'},
    {ask: 'Đặt $k=3$. Tìm một ngưỡng top-p mà bấm đổi thứ tự thì số token được giữ cũng đổi.', ok: st => st.k === 3 && st.seen.includes('→'), say: 'Cắt top-k trước làm các xác suất còn lại phồng lên, nên dao top-p chạm ngưỡng sớm hơn. Cùng hai con số, hai phân phối.'},
    {ask: 'Làm cho $\\log q$ của “mèo” cao hơn $\\log\\pi$ ít nhất $0{,}4$.', ok: st => -Math.log(PLAY.twoblades.run(st, st.first).z) >= .4, say: 'Phần chênh bằng đúng $-\\log Z$, với $Z$ là khối lượng còn giữ. Khi đọc một file log, phải biết cột ấy ghi số nào.'}
  ],
  demo: [e => e.drag('r', 30 + .6 * 340, 0), e => { e.drag('k', 26 + 210, 0); e.drag('r', 30 + .7 * 340, 0); e.btn('swap'); }, e => { e.drag('k', 26 + 140, 0); }]
};
PLAY.beamkeep = {
  t: 'Bạn là beam search',
  hook: 'Câu bắt đầu bằng “Hôm nay”. Ở mỗi lớp, bấm để giữ tối đa hai nhánh rồi đi tiếp. Phần sau của nhánh chỉ lộ ra khi bạn giữ nó. Con số là xác suất cộng dồn từ đầu câu.',
  tree: {n: ['trời', 'tôi', 'đẹp', 'mưa', 'đi', 'ở', 'quá', 'lắm', 'to', 'nhỏ', 'học', 'chơi', 'nhà', 'lại'], p: [.6, .4, .52, .48, .55, .45, .51, .49, .55, .45, .6, .4, .98, .02]},
  at: (L, i) => [0, 2, 6][L] + i,
  score(L, i) { let s = 1; for (let l = L, j = i; l >= 0; l--, j >>= 1) s *= this.tree.p[this.at(l, j)]; return s; },
  make: () => ({L: 0, keep: [[], [], []], past: [], done: false}),
  avail: (st, L) => L ? st.keep[L - 1].flatMap(j => [2 * j, 2 * j + 1]) : [0, 1],
  press(st, id) { const i = +id, k = st.keep[st.L]; if (st.done || !this.avail(st, st.L).includes(i)) return; st.keep[st.L] = k.includes(i) ? k.filter(x => x !== i) : k.length < 2 ? [...k, i] : [k[1], i]; },
  btn: [['go', st => st.L < 1 ? 'Đi tiếp lớp 2' : st.L < 2 ? 'Mở lớp cuối' : 'Chọn câu tốt nhất', st => { const P = PLAY.beamkeep, a = P.avail(st, st.L), s = i => P.score(st.L, i), top = [...a].sort((x, y) => s(y) - s(x)); st.past[st.L] = [st.keep[st.L].length, st.keep[st.L].every(i => top.indexOf(i) < st.keep[st.L].length)];
    if (st.L < 1) st.L++; else { const all = st.keep[1].flatMap(j => [2 * j, 2 * j + 1]), t = all.sort((x, y) => P.score(2, y) - P.score(2, x)); st.keep[2] = [t[0]]; st.L = 2; st.done = true; } }, st => !st.done && st.keep[st.L].length > 0], ['again', 'Chơi lại từ đầu', st => Object.assign(st, PLAY.beamkeep.make()), st => st.L > 0 || st.keep[0].length > 0]],
  draw(st, h, zone) {
    const X = [92, 188, 290], W = [44, 44, 46], Y = (L, i) => [80 + i * 126, 48 + i * 63, 30 + i * 32][L], out = [], zones = [];
    out.push(K.box(6, 131, 62, 26, 'Hôm nay', 'd', {z: 13}));
    K.seq(3, L => K.seq([2, 4, 8][L], i => {
      const open = st.done || this.avail(st, L).includes(i) && L <= st.L, kept = st.keep[L].includes(i), y = Y(L, i), py = L ? Y(L - 1, i >> 1) : 144, px = L ? X[L - 1] + W[L - 1] + 40 : 68, best = st.done && L === 2 && i === 6;
      out.push(K.L(px, py, X[L] - 2, y, kept ? 'o' : 'l', {w: kept ? 3 : 1.5}));
      out.push(K.R(X[L], y - 12, W[L], 24, open ? 's3' : 's2', {s: kept ? 'o' : best ? 'g' : 'l', sw: kept || best ? 3 : 1.5, r: 7}) + K.T(X[L] + W[L] / 2, y + 5, open ? this.tree.n[this.at(L, i)] : '?', {z: 13, c: open ? 't' : 'd', w: kept ? 700 : 400}));
      if (open) out.push(K.T(X[L] + W[L] + 4, y + 5, K.pc(this.score(L, i)), {a: 'start', z: 12, c: best ? 'g' : 'd', w: best ? 700 : 400}));
      if (open && !st.done && L === st.L) zones.push(zone(i, X[L] - 2, y - 15, W[L] + 40, 30, 'Giữ nhánh ' + this.tree.n[this.at(L, i)], {on: kept}));
    }));
    return out.join('') + zones.join('');
  },
  say(st) {
    if (!st.done) return st.keep[st.L].length ? `Bạn đang giữ ${st.keep[st.L].length} nhánh ở lớp ${st.L + 1}. Nhánh không giữ sẽ mất luôn.` : `Lớp ${st.L + 1}: chọn một hoặc hai nhánh để giữ.`;
    const s = this.score(2, st.keep[2][0]);
    return `Câu của bạn có xác suất $${K.NM(s * 100, 1)}\\%$. Câu tốt nhất của cả cây là “Hôm nay tôi ở nhà”, $${K.NM(this.score(2, 6) * 100, 1)}\\%$ (viền xanh lá).`;
  },
  goals: [
    {ask: 'Chơi như greedy: mỗi lớp chỉ giữ một nhánh, nhánh có số cao nhất. Đi tới cuối.', ok: st => st.done && st.past.every(a => a[0] === 1 && a[1]), say: 'Bước nào cũng chọn số cao nhất, vậy mà cuối cùng vẫn thua. Greedy không thấy sau “ở” gần như chắc chắn là “nhà”.'},
    {ask: 'Chơi lại như beam rộng 2: mỗi lớp giữ đúng hai nhánh có số cao nhất.', ok: st => st.done && st.past.every(a => a[0] === 2 && a[1]), say: 'Giữ hai nhánh mà vẫn trượt. Ở lớp 2, “tôi ở” xếp chót nên bị cắt, và đã cắt thì không quay lại.'},
    {ask: 'Giờ bạn đã biết cả cây. Đi tới câu tốt nhất, mỗi lớp vẫn giữ tối đa hai nhánh.', ok: st => st.done && st.keep[2][0] === 6, say: 'Muốn tới đó, bạn phải giữ một nhánh đang có điểm thấp. Beam không có lý do nào để làm thế.'}
  ],
  demo: [e => { e.press(0); e.btn('go'); e.press(0); e.btn('go'); }, e => { e.btn('again'); e.press(0); e.press(1); e.btn('go'); e.press(0); e.press(1); e.btn('go'); }, e => { e.btn('again'); e.press(1); e.btn('go'); e.press(3); e.btn('go'); }]
};
PLAY.votes = {
  t: 'Bỏ phiếu với 16 lượt hỏi',
  hook: 'Bốn câu hỏi, mỗi câu có hai đáp án cạnh tranh. Mỗi lần bấm vào một câu là hỏi mô hình 3 lần và đếm phiếu. Bạn có 16 lượt bấm. Chia sao cho nộp được nhiều câu đúng nhất.',
  // Xác suất mô hình trả lời đúng ở mỗi lần hỏi; phía đúng nằm trái hay phải.
  p: [.8, .64, .35, .7], side: [0, 1, 0, 1], ans: [['12', '15'], ['Huế', 'Vinh'], ['7', '9'], ['Có', 'Không']],
  make: () => ({n: [0, 0, 0, 0], r: [0, 0, 0, 0], left: 16, done: false, game: 0}),
  tween: ['n', 'r'],
  press(st, id) { const i = +id; if (st.done || !st.left) return; const r = K.rng((i + 1) * 9973 + st.n[i] * 7907 + st.game * 60013); r(); r(); st.r[i] += K.sum(K.seq(3, () => r() < this.p[i] ? 1 : 0)); st.n[i] += 3; st.left--; },
  right: (st, i) => st.r[i] * 2 > st.n[i],
  btn: [['send', 'Nộp đáp án nhiều phiếu nhất', st => { st.done = true; }, st => !st.done && st.n.every(x => x > 0)], ['new', 'Ván mới', st => { const g = st.game + 1; Object.assign(st, PLAY.votes.make(), {game: g}); }, st => st.done || st.left < 16]],
  draw(st, h, zone) {
    return K.seq(4, i => { const y = 22 + i * 54, s = this.side[i], a = s ? st.n[i] - st.r[i] : st.r[i], b = st.n[i] - a, ok = this.right(st, i), u = 90 / Math.max(12, ...st.n);
      return K.R(14, y, 372, 46, 's2', {r: 9, s: st.done ? (ok ? 'g' : 'r') : 'l', sw: st.done ? 2.5 : 1.5}) + K.T(38, y + (st.done ? 19 : 28), 'câu ' + (i + 1), {z: 12, c: 'd'}) + (st.done ? K.T(38, y + 37, ok ? 'đúng' : 'sai', {z: 13, w: 700, c: ok ? 'g' : 'r'}) : '') + K.T(200, y + 29, st.n[i] ? `${K.N(a, 0)} : ${K.N(b, 0)}` : '?', {z: 14, w: 700})
        + K.R(174 - Math.min(90, a * u), y + 14, Math.min(90, a * u), 18, 'b', {r: 3}) + K.R(226, y + 14, Math.min(90, b * u), 18, 'o', {r: 3}) + K.T(78, y + 29, this.ans[i][0], {z: 14, w: st.done && !s ? 700 : 400}) + K.T(350, y + 29, this.ans[i][1], {z: 14, w: st.done && s ? 700 : 400})
        + (st.done ? '' : zone(i, 14, y, 372, 46, 'Hỏi thêm 3 lần câu ' + (i + 1))); }).join('') + K.T(200, 264, st.done ? `đúng ${K.seq(4).filter(i => this.right(st, i)).length} trên 4 câu` : `còn ${st.left} lượt bấm`, {w: 700});
  },
  say(st) {
    if (!st.done) return st.left === 16 ? 'Thanh xanh và thanh cam là số phiếu của hai đáp án. Bạn chưa biết bên nào đúng.' : 'Bên nào dẫn sâu thì chắc là đáp án phổ biến nhất của mô hình. Phổ biến nhất có phải là đúng không thì phiếu chưa nói.';
    const n = st.n[2], P = K.sum(K.seq(n + 1, k => { if (2 * k <= n) return 0; let c = 1; for (let j = 0; j < k; j++) c *= (n - j) / (j + 1); return c * .35 ** k * .65 ** (n - k); }));
    return `Ở câu 3, mỗi lần hỏi mô hình chỉ đúng 35%. Bỏ ${n} phiếu thì đa số đúng với xác suất $${K.NM(P * 100, 1)}\\%$.`;
  },
  goals: [
    {ask: 'Hỏi mỗi câu ít nhất một lượt, rồi nộp.', ok: st => st.done, say: 'Giờ bạn thấy câu nào đúng, câu nào sai. Ván sau, các phiếu sẽ khác nhưng khả năng của mô hình vẫn vậy.'},
    {ask: 'Có một câu mà càng hỏi thêm càng dễ sai. Chơi ván mới, dồn phiếu cho nó tới khi đáp án sai dẫn ít nhất 5 phiếu, rồi nộp.', ok: st => st.done && st.n.some((n, i) => n - 2 * st.r[i] >= 5), say: 'Phiếu nhiều chỉ làm bạn chắc hơn về đáp án phổ biến nhất. Khi mô hình hay sai ở câu ấy, bỏ phiếu khóa luôn cái sai.'}
  ],
  demo: [e => { K.seq(4).forEach(i => e.press(i)); e.btn('send'); }, e => { for (let g = 0; g < 9; g++) { e.btn('new'); [0, 1, 3].forEach(i => e.press(i)); while (e.st.left && e.st.n[2] - 2 * e.st.r[2] < 5) e.press(2); if (e.st.n[2] - 2 * e.st.r[2] >= 5) break; e.st.done = true; } e.btn('send'); }]
};

}

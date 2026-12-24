{ const K = ANIM_V5.kit;
/* Bản nháp, tự sửa, và ba việc của pretraining: trộn dữ liệu, chấm cửa sổ, lái learning rate. */
PLAY.specdraft = {
  t: 'Dạy người viết nháp, rồi chọn độ dài nháp',
  hook: 'Cột xanh nét đứt là phân phối đích $Q$. Kéo bốn đỉnh cam để nắn phân phối nháp $P$. Phần chồng nhau là tỉ lệ nháp được nhận. Bên dưới, kéo chấm tím để chọn mỗi vòng nháp bao nhiêu token.',
  q: [.4, .3, .2, .1],
  make: () => ({w: [.1, .2, .3, .4], g: 4}),
  step: 8,
  info(st) { const s = K.sum(st.w), p = st.w.map(x => x / s), a = K.sum(p.map((x, i) => Math.min(x, this.q[i]))), S = g => (a > .9999 ? g + 1 : (1 - a ** (g + 1)) / (1 - a)) / (1 + .1 * g); return {p, a, S, best: K.seq(16, i => i + 1).reduce((x, g) => S(g) > S(x) + 1e-12 ? g : x, 1)}; },
  drag: {...Object.fromEntries([0, 1, 2, 3].map(i => ['p' + i, (st, x, y) => { st.w = st.w.map((v, j) => j === i ? Math.round(K.clamp((136 - y) / 190, .02, .6) * 100) / 100 : v); }])), g: (st, x) => { st.g = Math.round(K.clamp((x - 48) / 20.5, 1, 16)); }},
  draw(st, h) {
    const d = this.info(st), Y = v => 136 - v * 190, X = g => 48 + g * 20.5, top = Math.max(1.2, ...K.seq(16, i => d.S(i + 1))), V = v => 256 - v / top * 74;
    return K.L(16, 136, 252, 136, 'd', {w: 1.5}) + K.seq(4, i => { const x = 24 + i * 58, a = Math.min(d.p[i], this.q[i]); return K.R(x, Y(this.q[i]), 44, 190 * this.q[i], 'n', {s: 'b', da: '4 3', r: 3}) + K.R(x + 5, Math.max(8, Y(d.p[i])), 34, Math.min(128, 190 * d.p[i]), 'o', {r: 3, o: .35}) + K.R(x + 5, Y(a), 34, 190 * a, 'g', {r: 3}) + K.T(x + 22, 154, 'ABCD'[i], {z: 13, c: 'd'}); }).join('')
      + K.T(326, 44, 'tỉ lệ nhận', {z: 13, c: 'd'}) + K.T(326, 74, K.pc(d.a), {w: 700, z: 24, c: 'g'}) + K.T(326, 106, `nhanh gấp ${K.N(d.S(st.g))}`, {w: 700, z: 15, c: d.S(st.g) < 1 ? 'r' : 't'}) + K.T(326, 126, `với γ = ${st.g}`, {z: 13, c: 'd'})
      + K.L(48, 256, 384, 256, 'd', {w: 1.5}) + K.L(48, V(1), 384, V(1), 'd', {da: '4 4', w: 1.5}) + K.T(42, V(1) + 5, '×1', {a: 'end', z: 12, c: 'd'}) + K.P(K.seq(16, i => [X(i + 1), V(d.S(i + 1))]), 'p') + K.T(384, 273, 'số token nháp mỗi vòng γ', {a: 'end', z: 12, c: 'd'})
      + K.seq(4, i => h('p' + i, 46 + i * 58, Math.max(14, Y(d.p[i])), {c: 'o', r: 6, hit: 20, label: 'Xác suất nháp của ' + 'ABCD'[i], val: K.pc(d.p[i])})).join('') + h('g', X(st.g), V(d.S(st.g)), {c: 'p', r: 8, label: 'Độ dài nháp', val: st.g + ' token'});
  },
  say(st) { const d = this.info(st); return d.S(st.g) < 1 ? `Mỗi vòng ra nhiều hơn một token, mà vẫn chậm hơn tự viết: chỉ $${K.NM(d.S(st.g))}$ lần. Tiền nháp đã trả, phần đuôi thì bị bỏ.` : `Đầu ra luôn đúng theo $Q$, dù nháp tốt hay dở. Nháp dở chỉ làm chậm. Với $\\alpha=${K.NM(d.a)}$, mỗi vòng được trung bình $${K.NM(d.S(st.g) * (1 + .1 * st.g))}$ token.`; },
  goals: [
    {ask: 'Nắn $P$ để tỉ lệ nhận trên $90\\%$.', ok: st => PLAY.specdraft.info(st).a > .9, say: 'Tỉ lệ nhận bằng đúng diện tích phần chồng nhau. Người nháp không cần giỏi, chỉ cần đoán giống mô hình lớn.'},
    {ask: 'Thực tế thường kém hơn. Đưa tỉ lệ nhận về khoảng $80\\%$ (từ $75\\%$ tới $85\\%$), rồi đặt $\\gamma$ vào chỗ nhanh nhất.', ok: st => { const d = PLAY.specdraft.info(st); return d.a >= .75 && d.a <= .85 && st.g === d.best; }, say: 'Đỉnh nằm ở giữa. Nháp ngắn thì phí lượt duyệt, nháp dài thì phần đuôi hiếm khi được dùng.'},
    {ask: 'Giờ phá nó: làm cho việc nháp chậm hơn cả không nháp.', ok: st => { const d = PLAY.specdraft.info(st); return d.S(st.g) < 1; }, say: 'Người nháp lệch cộng với $\\gamma$ dài là đủ để lỗ. Vì vậy phải đo tốc độ thật, đừng chỉ đếm token mỗi vòng.'}
  ],
  demo: [e => { [.4, .3, .2, .1].forEach((v, i) => e.drag('p' + i, 0, 136 - v * 190 + (i ? 0 : 6))); }, e => { [.2, .3, .3, .2].forEach((v, i) => e.drag('p' + i, 0, 136 - v * 190)); e.drag('g', 48 + PLAY.specdraft.info(e.st).best * 20.5, 0); }, e => { [.02, .02, .02, .6].forEach((v, i) => e.drag('p' + i, 0, 136 - v * 190)); e.drag('g', 48 + 14 * 20.5, 0); }]
};
PLAY.tanks = {
  t: 'Hai cái van của việc tự sửa',
  hook: 'Có 100 bài, 60 bài đang đúng. Kéo van xanh: bao nhiêu phần bài sai được cứu mỗi vòng. Kéo van đỏ: bao nhiêu phần bài đúng bị phá. Rồi bấm sửa từng vòng.',
  make: () => ({c: .15, d: .3, p: .6, n: 0, gate: false, tr: [.6]}),
  tween: ['p'],
  eff: st => st.gate ? [.9 * st.c, .05 * st.d] : [st.c, st.d],
  zero(st) { st.p = .6; st.n = 0; st.tr = [.6]; },
  drag: { c: (st, x) => { st.c = Math.round(K.clamp((x - 160) / 80 * .5, 0, .5) * 100) / 100; PLAY.tanks.zero(st); }, d: (st, x) => { st.d = Math.round(K.clamp((240 - x) / 80 * .5, 0, .5) * 100) / 100; PLAY.tanks.zero(st); } },
  btn: [['fix', 'Sửa một vòng', st => { const [a, b] = PLAY.tanks.eff(st); st.p += a * (1 - st.p) - b * st.p; st.n++; st.tr = [...st.tr, st.p]; }, st => st.n < 12], ['gate', st => st.gate ? 'Bỏ bộ kiểm tra' : 'Đặt bộ kiểm tra phía trước', st => { st.gate = !st.gate; PLAY.tanks.zero(st); }], ['again', 'Về 60 bài đúng', st => PLAY.tanks.zero(st), st => st.n > 0]],
  draw(st, h) {
    const [a, b] = this.eff(st), lim = a + b > 1e-9 ? a / (a + b) : null, tank = (x, v, c, n) => K.R(x, 40, 110, 150, 's2', {s: 'l', r: 8}) + K.R(x + 3, 187 - 144 * v, 104, 144 * v, c, {r: 6, o: .8}) + K.T(x + 55, 28, n, {w: 700, z: 14}) + K.T(x + 55, 130, K.N(v * 100, 0), {w: 700, z: 26});
    return tank(18, 1 - st.p, 'r', 'bài sai') + tank(272, st.p, 'g', 'bài đúng') + (lim === null ? '' : K.L(266, 187 - 144 * lim, 390, 187 - 144 * lim, 'b', {w: 2.5, da: '6 4'}))
      + K.L(140, 76, 260, 76, 'g', {ar: 1, w: 2 + a * 24}) + K.L(260, 146, 140, 146, 'r', {ar: 1, w: 2 + b * 24}) + K.T(200, 56, `cứu ${K.pc(st.c)}`, {z: 13}) + K.T(200, 186, `phá ${K.pc(st.d)}`, {z: 13})
      + (st.gate ? K.R(136, 92, 128, 36, 's3', {s: 'p', r: 8}) + K.T(200, 107, 'kiểm tra: gửi sửa', {z: 12, c: 'p'}) + K.T(200, 122, '90% sai, 5% đúng', {z: 12, c: 'p'}) : '')
      + K.T(18, 224, `sau ${st.n} vòng`, {a: 'start', z: 13, c: 'd'}) + K.T(382, 224, lim === null ? 'đứng yên mãi' : `sửa mãi thì tới ${K.N(lim * 100, 0)} bài`, {a: 'end', z: 13, c: 'b'})
      + st.tr.map((v, i) => K.C(30 + i * 28.5, 266 - v * 30, 5, i && v < st.tr[i - 1] ? 'r' : 'g')).join('') + K.P(st.tr.map((v, i) => [30 + i * 28.5, 266 - v * 30]), 'd', {w: 1.5})
      + h('c', 160 + st.c / .5 * 80, 76, {c: 'g', label: 'Van cứu bài sai', val: K.pc(st.c)}) + h('d', 240 - st.d / .5 * 80, 146, {c: 'r', label: 'Van phá bài đúng', val: K.pc(st.d)});
  },
  say(st) {
    const [a, b] = this.eff(st), up = a * (1 - st.p), dn = b * st.p, dir = up - dn;
    return `Vòng tới, trung bình cứu $${K.NM(100 * up, 1)}$ bài và phá $${K.NM(100 * dn, 1)}$ bài. ${Math.abs(dir) < .002 ? 'Hai dòng cân nhau, mức nước đứng yên.' : dir > 0 ? 'Đang có lãi.' : 'Đang lỗ. Dòng đỏ bằng độ mở van nhân với số bài đang đúng.'}`;
  },
  goals: [
    {ask: 'Chỉnh hai van sao cho sau 3 vòng có hơn 80 bài đúng.', ok: st => st.n === 3 && st.p > .8, say: 'Muốn lên cao, van cứu phải mở rộng mà van phá phải gần đóng. Chỉ khoe số bài được cứu là chưa đủ.'},
    {ask: 'Giữ van cứu từ $10\\%$ trở lên, mà sau 3 vòng còn dưới 45 bài đúng.', ok: st => st.n >= 3 && st.c >= .1 && st.p < .45, say: 'Mô hình vẫn cứu được bài mỗi vòng, vậy mà càng sửa càng tệ. Mực nước chảy về vạch xanh dương, bất kể xuất phát từ đâu.'},
    {ask: 'Giữ nguyên hai van tệ ấy. Đặt bộ kiểm tra phía trước và sửa một vòng để số bài đúng tăng.', ok: st => st.gate && st.c <= .2 && st.d >= .2 && st.n >= 1 && st.p > .6, say: 'Không dạy mô hình thêm gì cả. Chỉ cần đừng gửi bài đang đúng đi sửa, van đỏ gần như khóa lại.'}
  ],
  demo: [e => { e.drag('c', 160 + .4 / .5 * 80, 0); e.drag('d', 240 - .02 / .5 * 80, 0); K.seq(3).forEach(() => e.btn('fix')); }, e => { e.drag('c', 176, 0); e.drag('d', 192, 0); K.seq(3).forEach(() => e.btn('fix')); }, e => { e.btn('gate'); e.btn('fix'); }]
};
PLAY.loader = {
  t: 'Bạn là bộ nạp dữ liệu',
  hook: 'Bấm vào một nguồn để bốc một tài liệu và dán lên băng. Mỗi tài liệu của A có 100 token được chấm, của B có 400. Để ý hai thanh ở dưới: chúng đếm hai thứ khác nhau.',
  make: () => ({d: []}),
  info(st) { const b = K.sum(st.d), a = st.d.length - b, tok = 100 * a + 400 * b; return {a, b, tok, sd: st.d.length ? b / st.d.length : 0, st: tok ? 400 * b / tok : 0}; },
  press(st, id) { const add = +id; if (this.info(st).tok + (add ? 400 : 100) <= 4800) st.d = [...st.d, add]; },
  btn: [['undo', 'Bỏ tài liệu cuối', st => { st.d = st.d.slice(0, -1); }, st => st.d.length > 0], ['clear', 'Băng mới', st => { st.d = []; }, st => st.d.length > 0]],
  draw(st, h, zone) {
    const s = this.info(st), u = .225; let c = 0; const seg = [];
    st.d.forEach(k => { let n = k ? 400 : 100; while (n > 0) { const row = Math.floor(c / 1600), at = c % 1600, m = Math.min(n, 1600 - at); seg.push(K.R(20 + at * u, 100 + row * 26, m * u - 2, 20, k ? 'o' : 'b', {r: 3})); c += m; n -= m; } });
    const bar = (y, n, v) => K.T(20, y + 13, n, {a: 'start', z: 13, c: 'd'}) + K.R(110, y, 210, 18, st.d.length ? 'b' : 's3', {r: 4}) + K.R(320 - 210 * v, y, 210 * v, 18, 'o', {r: 4}) + K.L(215, y - 4, 215, y + 22, 't', {w: 2}) + K.T(384, y + 14, st.d.length ? K.N(v * 100, 0) + '% B' : '?', {a: 'end', w: 700, z: 14});
    return K.R(20, 16, 172, 58, 's2', {s: 'b', r: 10}) + K.R(34, 38, 22, 14, 'b', {r: 3}) + K.T(66, 42, 'Nguồn A', {a: 'start', w: 700}) + K.T(66, 61, '100 token một bài', {a: 'start', z: 12, c: 'd'}) + K.R(208, 16, 172, 58, 's2', {s: 'o', r: 10}) + K.R(216, 38, 44, 14, 'o', {r: 3}) + K.T(267, 42, 'Nguồn B', {a: 'start', w: 700}) + K.T(267, 61, '400 token một bài', {a: 'start', z: 12, c: 'd'})
      + K.seq(3, i => K.R(18, 98 + i * 26, 364, 24, 's2', {r: 4})).join('') + seg.join('') + bar(196, 'tài liệu', s.sd) + bar(232, 'token học', s.st) + K.T(200, 273, `${s.a} bài A · ${s.b} bài B · ${K.N(s.tok, 0)} token`, {z: 13, c: 'd'}) + zone(0, 20, 16, 172, 58, 'Bốc một tài liệu nguồn A') + zone(1, 208, 16, 172, 58, 'Bốc một tài liệu nguồn B');
  },
  say(st) { const s = this.info(st); return !st.d.length ? 'Băng còn trống. Vạch giữa hai thanh là mức một nửa.' : `B chiếm $${K.NM(s.sd * 100, 0)}\\%$ số tài liệu và $${K.NM(s.st * 100, 0)}\\%$ số token được chấm. Mô hình học theo con số thứ hai.`; },
  goals: [
    {ask: 'Bốc mỗi nguồn đúng một nửa số tài liệu, ít nhất 6 tài liệu.', ok: st => st.d.length >= 6 && PLAY.loader.info(st).sd === .5, say: 'Bạn chia đều thật, theo số tài liệu. Theo số token được học thì B đã chiếm 80%.'},
    {ask: 'Băng mới: làm hai nguồn góp đúng một nửa số token, với ít nhất 2.400 token.', ok: st => { const s = PLAY.loader.info(st); return s.st === .5 && s.tok >= 2400; }, say: 'Phải bốc A nhiều gấp bốn. Tỉ lệ bốc cần tỉ lệ nghịch với số token được chấm trung bình của mỗi tài liệu.'}
  ],
  demo: [e => { K.seq(3).forEach(() => { e.press(0); e.press(1); }); }, e => { e.btn('clear'); K.seq(3).forEach(() => { e.press(1); K.seq(4).forEach(() => e.press(0)); }); }]
};
PLAY.windows = {
  t: 'Ba cửa sổ, chấm mỗi token đúng một lần',
  hook: 'Văn bản có 10 token, mô hình chỉ đọc được 5 token một lượt. Kéo chấm xanh để dời cửa sổ. Kéo chấm cam để đổi ranh giới: bên trái chỉ đọc làm ngữ cảnh, bên phải được chấm.',
  make: () => ({s: [0, 5, 5], c: [1, 1, 1]}),
  step: 34,
  info(st) { const n = K.seq(10, () => 0), see = K.seq(10, () => 0); st.s.forEach((s, i) => { for (let t = s + st.c[i]; t < s + 5; t++) { n[t]++; see[t] = Math.max(see[t], t - s); } }); return {n, see, once: n.slice(1).every(x => x === 1)}; },
  drag: Object.fromEntries([0, 1, 2].flatMap(i => [['s' + i, (st, x) => { st.s = st.s.map((v, j) => j === i ? K.clamp(Math.round((x + 15 - 46) / 34), 0, 5) : v); }], ['c' + i, (st, x) => { st.c = st.c.map((v, j) => j === i ? K.clamp(Math.round((x - 46) / 34) - st.s[i], 1, 4) : v); }]])),
  draw(st, h) {
    const d = this.info(st), X = t => 46 + t * 34;
    return K.seq(10, t => { const v = d.n[t], c = !t ? 's3' : v === 1 ? 'g' : v ? 'r' : 's2'; return K.R(X(t) + 1, 34, 32, 32, c, {s: v === 1 && t ? 'g' : t && v ? 'r' : 'l', r: 6, o: t && v ? .85 : 1}) + K.T(X(t) + 17, 55, t, {w: 700, c: t && v ? 's2' : 't'}) + K.T(X(t) + 17, 82, t ? v + ' lần' : 'đầu', {z: 12, c: t && v !== 1 ? 'r' : 'd'}); }).join('') + K.T(200, 20, 'số lần mỗi token được chấm', {z: 13, c: 'd'})
      + st.s.map((s, i) => { const y = 112 + i * 54; return K.seq(5, k => K.R(X(s + k) + 1, y, 32, 28, k < st.c[i] ? 's3' : 'b', {r: 5, s: k < st.c[i] ? 'l' : 'b'}) + K.T(X(s + k) + 17, y + 19, s + k, {z: 13, c: k < st.c[i] ? 'd' : 's2', w: 700})).join('') + K.L(X(s + st.c[i]), y - 6, X(s + st.c[i]), y + 34, 'o', {w: 3}); }).join('')
      + st.s.map((s, i) => { const y = 126 + i * 54; return h('s' + i, X(s) - 15, y, {c: 'b', r: 7, hit: 18, label: `Cửa sổ ${i + 1}`, val: 'bắt đầu ở token ' + s}) + h('c' + i, X(s + st.c[i]), y + 24, {c: 'o', r: 6, hit: 18, label: `Ranh giới chấm của cửa sổ ${i + 1}`, val: 'chấm từ token ' + (s + st.c[i])}); }).join('') + K.T(200, 100, 'xám: chỉ đọc · xanh dương: được chấm', {z: 12, c: 'd'});
  },
  say(st) {
    const d = this.info(st), miss = K.seq(9, i => i + 1).filter(t => !d.n[t]), twice = K.seq(9, i => i + 1).filter(t => d.n[t] > 1);
    if (d.once) { const m = Math.min(...d.see.slice(3)); return `Mỗi token được chấm đúng một lần. Từ token 3 trở đi, token thiệt nhất chỉ được nhìn ${m} token đứng trước.`; }
    return (miss.length ? `Token ${miss.join(', ')} chưa ai chấm. ` : '') + (twice.length ? `Token ${twice.join(', ')} bị chấm nhiều hơn một lần, perplexity sẽ sai.` : '');
  },
  goals: [
    {ask: 'Xếp để các token từ 1 tới 9 đều được chấm đúng một lần.', ok: st => PLAY.windows.info(st).once, say: 'Cửa sổ phải chồng lên nhau, và phần chồng chỉ để đọc. Token đầu mỗi cửa sổ không bao giờ chấm được, vì trước nó chẳng có gì.'},
    {ask: 'Vẫn đúng một lần, và từ token 3 trở đi token nào cũng được nhìn ít nhất 2 token trước nó.', ok: st => { const d = PLAY.windows.info(st); return d.once && d.see.slice(3).every(x => x >= 2); }, say: 'Cùng những token ấy mà ngữ cảnh khác nhau thì perplexity cũng khác. Báo số thì phải báo luôn cách trượt cửa sổ.'}
  ],
  demo: [e => { e.drag('s1', 46 + 4 * 34 - 15, 0); e.drag('c1', 46 + 5 * 34, 0); e.drag('c2', 46 + 9 * 34, 0); }, e => { e.drag('s1', 46 + 2 * 34 - 15, 0); e.drag('c1', 46 + 5 * 34, 0); e.drag('c2', 46 + 7 * 34, 0); }]
};
// Tám tham số độc lập, mỗi cái một parabol độ cong 1, gradient cộng nhiễu chuẩn.
PLAY.lrlever = {
  t: 'Tay bạn đang giữ cần learning rate',
  hook: 'Bấm chạy: 200 bước trong 10 giây. Trong lúc đó, kéo cần bên phải để đổi learning rate. Gradient có nhiễu, nên bước dài thì đi nhanh mà đậu không yên.',
  make: () => ({e: .05, x: [20, -20, 20, -20, 20, -20, 20, -20], n: 0, tr: [], run: false, acc: 0, r: K.rng(77), hit: 0}),
  lossOf: a => a.length ? K.sum(a.map(q => q[0])) / a.length : 200,
  one(st) { if (st.n >= 200) { st.run = false; return; } st.x = st.x.map(v => K.clamp((1 - st.e) * v - st.e * K.gauss(st.r), -1e4, 1e4)); st.n++; st.tr.push([K.sum(st.x.map(v => v * v)) / 16, st.e]); if (!st.hit && st.n >= 10 && this.lossOf(st.tr.slice(-10)) < .5) st.hit = st.n; if (st.n >= 200) st.run = false; },
  tick(st, dt) { st.acc += dt * 20; while (st.acc >= 1) { st.acc--; this.one(st); } },
  drag: { e: (st, x, y) => { st.e = Number((10 ** K.clamp((232 - y) / 190 * 2.4 - 2, -2, .4)).toPrecision(2)); } },
  btn: [['run', st => st.n >= 200 ? 'Chạy lần mới' : st.run ? 'Dừng' : st.n ? 'Chạy tiếp' : 'Chạy', st => { if (st.n >= 200) Object.assign(st, PLAY.lrlever.make(), {e: st.e}); st.run = !st.run; }]],
  draw(st, h) {
    const X = n => 44 + n * 1.35, Y = v => 40 + (2.5 - K.clamp(Math.log10(Math.max(v, 1e-9)), -4, 2.5)) / 6.5 * 200, y = 232 - (Math.log10(st.e) + 2) / 2.4 * 190, floor = st.e < 2 ? st.e / 2 / (2 - st.e) : null;
    const sm = st.tr.map((_, i) => [X(i), Y(this.lossOf(st.tr.slice(Math.max(0, i - 9), i + 1)))]);
    return K.L(44, 40, 44, 240, 'd', {w: 1.5}) + K.L(44, 240, 314, 240, 'd', {w: 1.5}) + [100, 1, .01].map(v => K.T(38, Y(v) + 4, K.N(v), {a: 'end', z: 12, c: 'd'}) + K.L(44, Y(v), 314, Y(v), 'l', {w: 1})).join('')
      + (floor === null ? '' : K.L(44, Y(floor), 314, Y(floor), 'g', {da: '5 4', w: 1.5}) + K.T(50, Y(floor) + 16, 'mức nền của η này', {a: 'start', z: 12, c: 'g'})) + K.P(st.tr.map((q, i) => [X(i), Y(q[0])]), 'b', {w: 1, o: .45}) + K.P(sm, 'o', {w: 3})
      + K.T(44, 26, 'loss (thang log)', {a: 'start', z: 13, c: 'd'}) + K.T(314, 26, `bước ${st.n} / 200`, {a: 'end', w: 700}) + K.T(180, 262, st.tr.length ? `loss trung bình 10 bước: ${K.N(this.lossOf(st.tr.slice(-10)), 3)}` : 'chưa chạy', {z: 13})
      + K.L(356, 42, 356, 232, 'l', {w: 6}) + K.T(356, 26, 'η', {w: 700, z: 16}) + K.T(356, 262, K.N(st.e, 3), {w: 700}) + h('e', 356, y, {c: 'p', label: 'Learning rate', val: K.N(st.e, 3)});
  },
  say(st) {
    if (!st.n) return 'Vạch xanh lá là mức loss trung bình mà cần hiện tại sẽ rung quanh đó mãi. Hạ cần thì vạch hạ theo.';
    if (st.e >= 2) return 'Từ $\\eta=2$ trở lên, mỗi bước văng xa hơn bước trước. Hạ cần ngay.';
    return `${st.hit ? `Loss trung bình xuống dưới 0,5 ở bước ${st.hit}.` : 'Loss trung bình chưa xuống dưới 0,5.'} ${st.n >= 200 ? `50 bước cuối trung bình $${K.NM(this.lossOf(st.tr.slice(-50)), 4)}$.` : 'Khi đường cam nằm ngang trên vạch xanh, chạy thêm cũng không xuống nữa.'}`;
  },
  goals: [
    {ask: 'Đưa loss trung bình xuống dưới $0{,}5$ trong vòng 20 bước đầu.', ok: st => st.hit > 0 && st.hit <= 20, say: 'Phải đi những bước dài. Bây giờ hãy để ý đường cam: nó nằm ngang và rung, không đậu xuống được.'},
    {ask: 'Trong cùng một lần chạy: xuống dưới $0{,}5$ trước bước 40, và 50 bước cuối trung bình dưới $0{,}012$.', ok: st => st.n >= 200 && st.hit > 0 && st.hit <= 40 && PLAY.lrlever.lossOf(st.tr.slice(-50)) < .012, say: 'Không cần giữ nguyên nào làm được cả hai. Đi bước dài khi còn xa rồi hạ dần: bạn vừa tự lái một lịch learning rate.'}
  ],
  demo: [e => { e.drag('e', 0, 232 - (Math.log10(.5) + 2) / 2.4 * 190); e.btn('run'); e.tick(1.2); }, e => { e.tick(.8); e.drag('e', 0, 232 - (Math.log10(.1) + 2) / 2.4 * 190); e.tick(1.5); e.drag('e', 0, 232 - (Math.log10(.02) + 2) / 2.4 * 190); e.tick(8); }]
};

}

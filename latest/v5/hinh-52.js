{ const K = ANIM_V5.kit;
/* Nhiều teacher: con dấu kiểm tra, chọn cặp bù nhau, cắt dây gradient, bước an toàn. */
PLAY.stampgate = {
  t: 'Con dấu 90% và xấp bài của teacher',
  hook: 'Bộ kiểm tra đóng dấu ✓ cho 90% bài đúng, nhưng cũng đóng nhầm cho 20% bài sai. Bấm một tờ để dạy student: dạy bài đúng được 1 điểm, dạy bài sai mất 2 điểm. Chưa chắc thì soi trước, mỗi lần soi mất 0,3 điểm.',
  deal(far, n) { const r = K.rng(311 + far * 5003 + n * 7919); K.seq(9).forEach(() => r()); return K.seq(12, () => { const ok = r() < (far ? .1 : .6); return {ok, stamp: r() < (ok ? .9 : .2), seen: false, used: false}; }); },
  make: () => ({far: 0, n: 0, look: false, cards: PLAY.stampgate.deal(0, 0), pay: 0}),
  score(st) { const u = st.cards.filter(c => c.used); return {good: u.filter(c => c.ok).length, bad: u.filter(c => !c.ok).length, v: K.sum(u.map(c => c.ok ? 1 : -2)) - .3 * st.pay}; },
  press(st, id) { const c = st.cards[+id]; if (c.used) return; if (st.look) { if (!c.seen) { c.seen = true; st.pay++; } } else c.used = c.seen = true; },
  btn: [
    ['look', st => st.look ? 'Đang cầm: kính soi' : 'Đang cầm: bút dạy', st => { st.look = !st.look; }],
    ['far', st => st.far ? 'Về miền quen' : 'Sang miền mới', st => { st.far = 1 - st.far; st.n = 0; st.cards = PLAY.stampgate.deal(st.far, 0); st.pay = 0; st.look = false; }],
    ['new', 'Xấp khác', st => { st.n++; st.cards = PLAY.stampgate.deal(st.far, st.n); st.pay = 0; }]
  ],
  draw(st, h, zone) {
    const s = this.score(st);
    return K.T(200, 24, st.far ? 'miền mới: teacher chỉ đúng 10%' : 'miền quen: teacher đúng 60%', {w: 700, c: st.far ? 'r' : 'b'}) + st.cards.map((c, i) => { const x = 24 + i % 6 * 60, y = 40 + Math.floor(i / 6) * 86, col = c.seen ? c.ok ? 'g' : 'r' : 'l';
      return K.R(x, y, 52, 76, c.used ? col : 's3', {r: 6, s: col, sw: c.seen ? 3 : 1.5, o: c.used ? .35 : 1}) + (c.used ? '' : K.seq(3, k => K.L(x + 9, y + 12 + k * 8, x + (k === 2 ? 30 : 43), y + 12 + k * 8, 'l', {w: 2})).join('')) + (c.stamp ? K.C(x + 26, y + 52, 14, 's2', {s: 'o'}) + K.P([[x + 19, y + 52], [x + 24, y + 58], [x + 34, y + 46]], 'o') : K.L(x + 20, y + 52, x + 32, y + 52, 'd', {w: 2}))
        + (c.used ? K.T(x + 26, y + 26, c.ok ? '+1' : '−2', {w: 700, c: 't'}) : '') + zone(i, x, y, 52, 76, `Bài ${i + 1}, ${c.stamp ? 'có dấu' : 'không có dấu'}${c.seen ? c.ok ? ', đúng' : ', sai' : ''}`, {on: c.used, r: 6}); }).join('')
      + K.T(200, 236, `dạy đúng ${s.good} · dạy sai ${s.bad} · đã soi ${st.pay}`, {z: 13, c: 'd'}) + K.T(200, 264, `${s.v < -.01 ? '−' : ''}${K.N(Math.abs(s.v), 1)} điểm`, {w: 700, z: 19, c: s.v > .01 ? 'g' : s.v < -.01 ? 'r' : 't'});
  },
  say(st) { return st.far ? 'Cứ 100 bài ở đây: 9 bài đúng có dấu, và $0{,}2\\times90=18$ bài sai cũng có dấu. Một con dấu chỉ đáng tin $9/27\\approx33\\%$.' : 'Cứ 100 bài ở đây: 54 bài đúng có dấu, 8 bài sai lọt qua. Một con dấu đáng tin $54/62\\approx87\\%$.'; },
  goals: [
    {ask: 'Ở miền quen, kiếm ít nhất 4 điểm từ một xấp.', ok: st => !st.far && PLAY.stampgate.score(st).v >= 4, say: 'Cứ theo con dấu là có lời. Ở đây teacher đúng nhiều, nên bài sai lọt qua chỉ là số ít.'},
    {ask: 'Sang miền mới. Vẫn dạy mọi bài có dấu, không soi, rồi nhìn điểm.', ok: st => st.far && !st.pay && st.cards.every(c => !c.stamp || c.used) && PLAY.stampgate.score(st).v < 0, say: 'Vẫn con dấu ấy, vẫn 90%, mà lỗ nặng. Bài sai quá nhiều nên riêng số lọt qua đã đông hơn bài đúng.'},
    {ask: 'Vẫn ở miền mới, lấy một xấp và kết thúc với điểm dương. Đổi xấp nếu cần.', ok: st => st.far && PLAY.stampgate.score(st).v > .01, say: 'Dấu dùng để chọn bài nào đáng soi, còn quyền quyết định thuộc về lần soi. Đo lại độ tin ở từng miền rồi hãy mở cổng.'}
  ],
  demo: [e => e.st.cards.forEach((c, i) => { if (c.stamp) e.press(i); }), e => { e.btn('far'); e.st.cards.forEach((c, i) => { if (c.stamp) e.press(i); }); }, e => { let g = 0; do { e.btn('new'); const m = e.st.cards; if (m.filter(c => c.stamp && c.ok).length * 1 > .3 * m.filter(c => c.stamp).length) { e.btn('look'); m.forEach((c, i) => { if (c.stamp) e.press(i); }); e.btn('look'); m.forEach((c, i) => { if (c.seen && c.ok) e.press(i); }); break; } } while (g++ < 60); }]
};

PLAY.bestpair = {
  t: 'Tiền chỉ đủ thuê hai teacher',
  hook: 'Năm teacher đã làm thử mười bài, chấm xanh là bài làm đúng. Bấm tên để thuê hoặc cho nghỉ, tối đa hai người. Hàng cuối cho biết có bao nhiêu bài mà ít nhất một người bạn thuê làm đúng.',
  W: [[1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 3, 4, 5, 6, 7], [2, 6, 9, 10], [1, 3, 5, 8, 9], [2, 4, 6, 7, 8, 10]],
  make: () => ({on: [], seen: {}}),
  cover: st => K.seq(10, i => st.on.filter(t => PLAY.bestpair.W[t].includes(i + 1)).length),
  press(st, id) { const i = +id; if (st.on.includes(i)) st.on = st.on.filter(v => v !== i); else { if (st.on.length === 2) st.on.shift(); st.on.push(i); } },
  draw(st, h, zone) {
    const c = this.cover(st), n = c.filter(Boolean).length, X = i => 100 + i * 24;
    return K.seq(10, i => K.T(X(i), 22, i + 1, {z: 12, c: 'd'})).join('') + K.T(362, 22, 'đúng', {z: 12, c: 'd'}) + this.W.map((w, t) => { const y = 48 + t * 35, on = st.on.includes(t); return K.R(12, y - 15, 376, 30, on ? 's3' : 's2', {r: 8, s: on ? 'g' : 'l', sw: on ? 2.5 : 1.5}) + K.T(48, y + 5, 'Thầy ' + 'ABCDE'[t], {w: 700, c: on ? 'g' : 't'}) + K.seq(10, i => K.C(X(i), y, 7, w.includes(i + 1) ? 'g' : 's2', {s: w.includes(i + 1) ? 'g' : 'l', o: on || !st.on.length ? 1 : .45})).join('') + K.T(362, y + 5, w.length + '/10', {w: 700}) + zone(t, 12, y - 15, 376, 30, `Thầy ${'ABCDE'[t]}, đúng ${w.length} trên 10`, {on, r: 8}); }).join('')
      + K.T(48, 236, 'cả nhóm', {z: 13, c: 'd'}) + c.map((v, i) => K.R(X(i) - 9, 222, 18, 18, v ? 'g' : 's2', {r: 4, s: v ? 'g' : 'r', o: v === 2 ? .55 : 1})).join('') + K.T(362, 237, n + '/10', {w: 700, c: n === 10 ? 'g' : 't'}) + K.T(200, 266, st.on.length < 2 ? `còn thuê được ${2 - st.on.length} người` : `trùng nhau ${c.filter(v => v > 1).length} bài`, {z: 13, c: 'd'});
  },
  say(st) { const c = this.cover(st), n = c.filter(Boolean).length; return st.on.length < 2 ? 'Nhìn cột bên phải thì dễ chọn hai người điểm cao nhất. Thử xem.' : `Hai người này cộng điểm riêng là $${K.sum(st.on.map(t => this.W[t].length))}$, trùng nhau $${c.filter(v => v > 1).length}$ bài, nên phủ được $${n}$ bài. Con số ấy giả định có ai đó biết trước nên nghe thầy nào ở từng bài.`; },
  goals: [
    {ask: 'Thuê hai người có điểm riêng cao nhất.', ok: st => st.on.length === 2 && st.on.includes(0) && st.on.includes(1), say: 'Điểm riêng 8 và 7, vậy mà cả nhóm vẫn 8. B giỏi đúng những bài A đã giỏi, nên thuê thêm B chẳng được gì.'},
    {ask: 'Phủ đủ mười bài với hai người.', ok: st => PLAY.bestpair.cover(st).every(Boolean), say: 'Điều đáng tìm là người đúng ở chỗ người kia sai. Điểm trung bình không cho bạn thấy điều đó.'},
    {ask: 'Người giỏi nhất, thầy A, nghỉ việc. Vẫn phủ đủ mười bài.', ok: st => !st.on.includes(0) && PLAY.bestpair.cover(st).every(Boolean), say: 'Hai thầy 5 và 6 điểm bù nhau khéo hơn cặp 8 và 7. Hãy đo phần sai trùng nhau trước khi trả tiền.'}
  ],
  demo: [e => { e.press(0); e.press(1); }, e => { e.press(1); e.press(2); }, e => { e.press(0); e.press(2); e.press(3); e.press(4); }]
};

PLAY.cutwires = {
  t: 'Ba sợi dây kéo loss xuống',
  hook: 'Loss giảm qua ba sợi dây: student tránh chỗ khó, router đổi người chấm, hoặc student trả lời tốt lên. Bấm vào một sợi để cắt hay nối lại, rồi cho học và xem con số nào nhúc nhích.',
  make: () => ({on: [1, 1, 1], a: 0, w: 0, s: 0, n: 0}),
  tween: ['a', 'w', 's'],
  val(st) { const v = K.sig(st.a), w = K.sig(st.w), k = Math.exp(-st.s), m = (w * 2 + (1 - w) * 6) * k; return {v, w, e1: 2 * k, e2: 6 * k, L: v * m, m, k}; },
  press(st, id) { st.on[+id] = 1 - st.on[+id]; },
  btn: [
    ['go', 'Học 5 bước', st => { for (let i = 0; i < 5; i++) { const q = PLAY.cutwires.val(st), g = [q.v * (1 - q.v) * q.m, q.v * q.w * (1 - q.w) * (q.e1 - q.e2), -q.L]; st.a -= .35 * g[0] * st.on[0]; st.w -= .35 * g[1] * st.on[1]; st.s = Math.min(3, st.s - .06 * g[2] * st.on[2]); } st.n += 5; }],
    ['back', 'Về vạch xuất phát', st => { st.a = st.w = st.s = st.n = 0; }]
  ],
  draw(st, h, zone) {
    const q = this.val(st), T = [['đường đi', `vào chỗ khó ${K.pc(q.v)}`, 'b'], ['router', `giao thầy dễ ${K.pc(q.w)}`, 'p'], ['câu trả lời', `lỗi theo hai thầy: ${K.N(q.e1, 1)} và ${K.N(q.e2, 1)}`, 'g']], H = 170 * K.clamp(q.L / 2.4, 0, 1);
    return T.map(([n, v, c], i) => { const y = 58 + i * 72, on = st.on[i]; return K.T(20, y - 16, n, {a: 'start', w: 700, c}) + K.L(20, y, 140, y, c, {w: 5, o: on ? 1 : .35}) + (on ? K.L(140, y, 290, y, c, {w: 5}) : K.L(186, y, 290, y, 'l', {w: 5}) + K.L(140, y, 154, y - 11, c, {w: 5, o: .35}) + K.T(166, y + 6, '✂', {z: 18, c: 'r'})) + K.T(20, y + 22, v, {a: 'start', z: 13, c: 'd'}) + zone(i, 14, y - 32, 272, 62, `Dây ${n}, đang ${on ? 'nối' : 'cắt'}`, {on, r: 8}); }).join('')
      + K.R(310, 42, 60, 170, 's3', {r: 8, s: 'l'}) + K.R(310, 212 - H, 60, H, 'o', {r: 8}) + K.L(300, 212 - 170 * 2 / 2.4, 380, 212 - 170 * 2 / 2.4, 't', {w: 1.5, da: '4 4'}) + K.T(340, 30, 'loss ' + K.N(q.L), {w: 700, c: 'o'}) + K.T(340, 234, 'vạch: lúc đầu', {z: 12, c: 'd'}) + K.T(200, 266, `đã học ${st.n} bước · ${K.sum(st.on)} dây đang nối`, {z: 13, c: 'd'});
  },
  say(st) { const q = this.val(st); return !K.sum(st.on) ? 'Cắt hết thì loss vẫn tính ra số, nhưng không còn đường nào chạy về student.' : st.s < .01 && q.L < 1.5 ? 'Loss đã tụt mà hai lỗi $2$ và $6$ còn nguyên. Student chưa trả lời tốt hơn chút nào.' : `Loss $=${K.NM(q.v)}\\times(${K.NM(q.w)}\\times${K.NM(q.e1, 1)}+${K.NM(1 - q.w)}\\times${K.NM(q.e2, 1)})=${K.NM(q.L)}$.`; },
  goals: [
    {ask: 'Cắt cả ba dây rồi cho học. Loss có nhúc nhích không?', ok: st => st.n >= 5 && !K.sum(st.on) && Math.abs(PLAY.cutwires.val(st).L - 2) < .001, say: 'Đứng yên ở 2. Loss lớn không có nghĩa là gradient lớn: còn phải xem dây nào đang nối.'},
    {ask: 'Đưa loss xuống dưới $1$ mà hai lỗi vẫn nguyên $2$ và $6$.', ok: st => st.s < .001 && PLAY.cutwires.val(st).L < 1, say: 'Biểu đồ loss rất đẹp, student thì chưa giỏi lên. Nó né chỗ khó và được router chuyển cho thầy dễ tính.'},
    {ask: 'Về vạch xuất phát. Đưa loss xuống dưới $1$ chỉ nhờ trả lời tốt hơn.', ok: st => !st.a && !st.w && PLAY.cutwires.val(st).L < 1, say: 'Cùng con số loss, giờ hai lỗi mới thật sự nhỏ đi. Đây là cách ngắt gradient ở prefix và router mà nhiều bản cài đặt dùng.'}
  ],
  demo: [e => { [0, 1, 2].forEach(i => e.press(i)); e.btn('go'); }, e => { e.press(0); e.press(1); K.seq(4).forEach(() => e.btn('go')); }, e => { e.btn('back'); e.press(0); e.press(1); e.press(2); K.seq(4).forEach(() => e.btn('go')); }]
};

PLAY.safecone = {
  t: 'Tìm bước đi không làm ai thiệt',
  hook: 'Mũi tên xanh và tím là gradient của hai miền: đi theo hướng nào thì loss miền ấy tăng nhanh nhất. Mũi tên cam là bước cập nhật. Kéo đầu cả ba. Vùng xanh lá là những bước không làm miền nào tệ đi.',
  make: () => ({g1: [.95, .1], g2: [.25, .9], d: [-.55, -.6]}),
  tween: ['d'],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1],
  cos(st) { const n = v => Math.max(.001, Math.hypot(...v)); return this.dot(st.g1, st.g2) / n(st.g1) / n(st.g2); },
  hurt(st) { return [st.g1, st.g2].map(g => this.dot(g, st.d) > .004); },
  fix(st) { const safe = d => [st.g1, st.g2].every(g => this.dot(g, d) <= 1e-9); if (safe(st.d)) return st.d; const c = [st.g1, st.g2].map(g => { const k = this.dot(g, st.d) / this.dot(g, g); return [st.d[0] - k * g[0], st.d[1] - k * g[1]]; }).filter(d => [st.g1, st.g2].every(g => this.dot(g, d) <= 1e-6)); return c.sort((a, b) => Math.hypot(a[0] - st.d[0], a[1] - st.d[1]) - Math.hypot(b[0] - st.d[0], b[1] - st.d[1]))[0] || [0, 0]; },
  drag: Object.fromEntries(['g1', 'g2', 'd'].map(k => [k, (st, x, y) => { let v = [(x - 140) / 100, (128 - y) / 100], n = Math.hypot(...v), m = K.clamp(n, k === 'd' ? .1 : .4, 1); st[k] = n < .01 ? [m, 0] : v.map(a => a / n * m); }])),
  btn: [['fix', 'Chiếu về vùng an toàn', st => { st.d = PLAY.safecone.fix(st); }, st => PLAY.safecone.hurt(st).some(Boolean)]],
  draw(st, h) {
    const X = v => 140 + v[0] * 100, Y = v => 128 - v[1] * 100, hu = this.hurt(st), pts = K.seq(361, i => [Math.cos(i * Math.PI / 180), Math.sin(i * Math.PI / 180)]).filter(d => [st.g1, st.g2].every(g => this.dot(g, d) <= 0)), jump = pts.findIndex((p, i) => i && Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > .1), arc = jump > 0 ? [...pts.slice(jump), ...pts.slice(0, jump)] : pts, c = this.cos(st);
    const row = (y, n, i, col) => { const v = -this.dot(i ? st.g2 : st.g1, st.d); return K.R(264, y, 124, 54, 's3', {r: 8, s: hu[i] ? 'r' : 'g'}) + K.T(326, y + 21, n, {z: 13, c: col, w: 700}) + K.T(326, y + 42, hu[i] ? 'tệ đi ' + K.N(-v) : Math.abs(v) < .005 ? 'đứng yên' : 'tốt lên ' + K.N(v), {w: 700, c: hu[i] ? 'r' : 'g'}); };
    return K.C(140, 128, 100, 's2', {s: 'l'}) + (arc.length > 1 ? K.P([[140, 128], ...arc.map(d => [X(d), Y(d)])], 'g', {z: 1, f: 'rgba(78,205,164,.28)', w: 1}) : '') + K.L(140, 128, X(st.g1), Y(st.g1), 'b', {ar: 1, w: 3}) + K.L(140, 128, X(st.g2), Y(st.g2), 'p', {ar: 1, w: 3}) + K.L(140, 128, X(st.d), Y(st.d), 'o', {ar: 1, w: 5})
      + h('g1', X(st.g1), Y(st.g1), {c: 'b', r: 8, label: 'Gradient miền toán', val: `${K.N(st.g1[0], 1)}; ${K.N(st.g1[1], 1)}`}) + h('g2', X(st.g2), Y(st.g2), {c: 'p', r: 8, label: 'Gradient miền code', val: `${K.N(st.g2[0], 1)}; ${K.N(st.g2[1], 1)}`}) + h('d', X(st.d), Y(st.d), {c: 'o', r: 9, label: 'Bước cập nhật', val: `${K.N(st.d[0], 1)}; ${K.N(st.d[1], 1)}`})
      + row(44, 'miền toán', 0, 'b') + row(112, 'miền code', 1, 'p') + K.T(200, 264, `cos giữa hai gradient ${c < -.005 ? '−' : ''}${K.N(Math.abs(c))} · bước dài ${K.N(Math.hypot(...st.d))}`, {z: 13, c: 'd'});
  },
  say(st) { const hu = this.hurt(st), c = this.cos(st); return hu[0] && hu[1] ? 'Bước này đi ngược cả hai miền.' : hu.some(Boolean) ? c >= 0 ? 'Hai gradient không hề chống nhau, vậy mà bước cam vẫn làm một miền tệ đi. Chính bước đi, có khi bị momentum hay Adam bẻ hướng, mới là thứ cần kiểm.' : 'Có một miền bị thiệt. Kéo mũi tên cam vào vùng xanh lá, hoặc bấm chiếu.' : 'Bước cam nằm trong vùng an toàn, ít nhất là với một bước đủ ngắn.'; },
  goals: [
    {ask: 'Giữ hai gradient hợp nhau ($\\cos\\ge0$). Tìm một bước vẫn làm một miền tệ đi.', ok: st => { const s = PLAY.safecone; return s.cos(st) >= 0 && s.hurt(st).filter(Boolean).length === 1; }, say: 'Hai miền hòa thuận chưa bảo đảm bước đi an toàn. Phải xét từng gradient với đúng bước đã đi.'},
    {ask: 'Sửa bước ấy cho an toàn, mà vẫn dài ít nhất $0{,}4$. Tự kéo hoặc bấm chiếu.', ok: st => { const s = PLAY.safecone; return !s.hurt(st).some(Boolean) && Math.hypot(...st.d) >= .4; }, say: 'Phép chiếu dời mũi tên một đoạn ngắn nhất để chạm mép vùng xanh. Miền từng bị hại giờ đứng yên, chưa chắc đã tốt lên.'},
    {ask: 'Cho hai gradient gần như ngược nhau ($\\cos<-0{,}9$), rồi tìm một bước an toàn dài ít nhất $0{,}4$.', ok: st => { const s = PLAY.safecone; return s.cos(st) < -.9 && !s.hurt(st).some(Boolean) && Math.hypot(...st.d) >= .4; }, say: 'Vùng an toàn chỉ còn một nan quạt hẹp, và đi trong đó thì cả hai miền đều tiến rất chậm.'}
  ],
  demo: [e => e.drag('d', 170, 208), e => e.btn('fix'), e => { e.drag('g1', 235, 110); e.drag('g2', 45, 106); e.drag('d', 137, 198); }]
};

}

{ const K = ANIM_V5.kit;
/* Critic cho việc dài: trộn mốc, đặt cờ giữa đường, câu bị cắt, khi nào tin, và thưởng cho agent tìm tài liệu. */
PLAY.tether = {
  t: 'Tin critic bao nhiêu phần?',
  hook: 'Mỗi chấm xanh là một câu trả lời. Sang phải: critic đoán cao hơn mốc nhóm. Lên trên: kết quả thật cao hơn mốc nhóm. Đường cam đi qua gốc, độ dốc của nó là phần bạn tin critic. Kéo đường, kéo cả các chấm.',
  make: () => ({x: [-.7, -.25, .4, .8], y: [-.35, .3, .1, .6], r: .1}),
  best(st) { const a = K.sum(st.x.map((v, i) => v * st.y[i])), b = K.sum(st.x.map(v => v * v)); return {raw: b > 1e-6 ? a / b : 0, r: b > 1e-6 ? K.clamp(a / b, 0, 1) : 0}; },
  loss: (st, r) => K.sum(st.x.map((v, i) => (st.y[i] - r * v) ** 2)) / 4,
  drag: Object.assign({r: (st, x, y) => { st.r = Math.round(K.clamp((138 - y) / 118, 0, 1) * 100) / 100; }}, Object.fromEntries(K.seq(4, i => ['p' + i, (st, x, y) => { st.x[i] = K.clamp((x - 138) / 112, -1, 1); st.y[i] = K.clamp((138 - y) / 112, -1, 1); }]))),
  draw(st, h) {
    const X = v => 138 + 112 * v, Y = v => 138 - 112 * v, L = this.loss(st, st.r), l0 = this.loss(st, 0), l1 = this.loss(st, 1), B = this.best(st), m = Math.max(l0, l1, .02), GX = r => 292 + 92 * r, GY = v => 170 - 120 * v / m;
    return K.R(22, 22, 232, 232, 's3', {r: 6, o: .5}) + K.L(22, 138, 254, 138, 'd', {w: 1.5}) + K.L(138, 22, 138, 254, 'd', {w: 1.5}) + K.T(76, 270, 'critic đoán thấp hơn', {z: 12, c: 'd'}) + K.T(206, 270, 'đoán cao hơn', {z: 12, c: 'd'})
      + K.L(X(-1), Y(-st.r), X(1), Y(st.r), 'o', {w: 4}) + st.x.map((v, i) => K.L(X(v), Y(st.y[i]), X(v), Y(st.r * v), 'r', {w: 3, da: '4 3'})).join('')
      + K.T(338, 30, 'đoán hụt', {z: 13, c: 'd'}) + K.L(288, 170, 388, 170, 'd', {w: 1.5}) + K.P(K.seq(24, i => { const r = i / 23; return [GX(r), GY(this.loss(st, r))]; }), 'p', {w: 3}) + K.C(GX(st.r), GY(L), 6, 'o') + K.T(292, 188, 'nhóm', {z: 12, c: 'd'}) + K.T(372, 188, 'critic', {z: 12, c: 'd'})
      + K.T(338, 218, 'đang tin', {z: 13, c: 'd'}) + K.T(338, 242, K.pc(st.r), {w: 700, z: 19, c: 'o'}) + K.T(330, 266, 'còn hụt ' + K.N(L, 3), {z: 13, w: 700, c: Math.abs(st.r - B.r) < .021 ? 'g' : 't'})
      + st.x.map((v, i) => h('p' + i, X(v), Y(st.y[i]), {c: 'b', r: 7, hit: 13, label: 'Câu ' + (i + 1), val: `critic lệch ${K.N(v)}, kết quả lệch ${K.N(st.y[i])}`})).join('') + h('r', 266, 138 - 118 * st.r, {c: 'o', r: 9, hit: 15, label: 'Phần tin critic', val: K.pc(st.r)});
  },
  say(st) { const l = [0, 1].map(r => this.loss(st, r)); return `Chỉ nghe nhóm thì hụt $${K.NM(l[0], 3)}$, chỉ nghe critic thì hụt $${K.NM(l[1], 3)}$, đang trộn thì hụt $${K.NM(this.loss(st, st.r), 3)}$. Vạch đỏ là phần còn hụt của từng câu.`; },
  goals: [
    {ask: 'Kéo núm cam tới chỗ tổng phần hụt nhỏ nhất.', ok: st => { const b = PLAY.tether.best(st); return b.raw > .05 && b.raw < .95 && Math.abs(st.r - b.r) < .021; }, say: 'Đáy của đường tím thấp hơn cả hai đầu. Trộn đúng tỉ lệ thì hơn cả nhóm lẫn critic.'},
    {ask: 'Dời một chấm, hoặc vài chấm, cho tới khi tốt nhất là gần như không tin critic (dưới $5\\%$).', ok: st => PLAY.tether.best(st).r < .05, say: 'Critic nói cao mà kết quả lại thấp, thì dữ liệu bảo đừng nghe. Lúc này phương pháp quay về đúng mốc nhóm.'},
    {ask: 'Giờ sắp các chấm để nên tin critic hoàn toàn.', ok: st => PLAY.tether.best(st).raw >= .95, say: 'Các chấm nằm trên đường chéo: critic lệch bao nhiêu thì kết quả lệch bấy nhiêu. Tin nó 100% vì nó đã chứng tỏ được.'}
  ],
  demo: [e => e.drag('r', 0, 138 - 118 * PLAY.tether.best(e.st).r), e => { e.drag('p3', 228, 200); }, e => [0, 1, 2, 3].forEach(i => { const v = [-.7, -.25, .4, .8][i]; e.drag('p' + i, 138 + 112 * v, 138 - 112 * v); })]
};
PLAY.flags = {
  t: 'Chín lần hỏi critic, tìm chỗ hỏng',
  hook: 'Một agent làm việc suốt 48 vòng. Đầu và cuối trông vẫn ổn, nhưng ở giữa có chuyện. Kéo kim tới một vòng rồi đặt cờ: critic sẽ đọc tình thế ở đó và cho biết còn bao nhiêu cơ hội thành công. Bạn chỉ có chín lần hỏi.',
  V: t => (t < 20 ? .55 : t < 34 ? .15 : .62) + .025 * Math.sin(t * 2.1),
  make: () => ({x: 8, f: [0, 48]}),
  segs(st) { return st.f.slice(1).map((b, i) => ({a: st.f[i], b, d: this.V(b) - this.V(st.f[i])})); },
  drag: {x: (st, x) => { st.x = Math.round(K.clamp((x - 40) / 6.8, 1, 47)); }},
  btn: [['set', 'Đặt cờ ở đây', st => { st.f = [...st.f, st.x].sort((a, b) => a - b); }, st => st.f.length < 11 && !st.f.includes(st.x)], ['clr', 'Nhổ hết cờ', st => { st.f = [0, 48]; }, st => st.f.length > 2]],
  draw(st, h) {
    const X = t => 40 + t * 6.8, Y = v => 176 - v * 190, S = this.segs(st);
    return K.L(40, 176, 366.4, 176, 'd', {w: 1.5}) + [0, .5].map(v => K.T(34, Y(v) + 4, K.pc(v), {a: 'end', z: 12, c: 'd'})).join('') + K.L(40, Y(.5), 366.4, Y(.5), 'l', {da: '3 4', w: 1.5}) + K.T(200, 26, 'cơ hội thành công, theo critic', {z: 13, c: 'd'})
      + S.map(s => { const c = s.d < -.1 ? 'r' : s.d > .1 ? 'g' : 'd', w = X(s.b) - X(s.a); return K.R(X(s.a), 48, w, 128, c, {r: 0, o: c === 'd' ? .06 : .2}) + K.L(X(s.a), Y(this.V(s.a)), X(s.b), Y(this.V(s.b)), c, {w: 3.5}) + (w > 40 ? K.T((X(s.a) + X(s.b)) / 2, 168, Math.abs(s.d) < .01 ? '0' : (s.d > 0 ? '+' : '') + K.N(s.d), {z: 13, w: 700, c}) : ''); }).join('')
      + st.f.map(t => K.L(X(t), Y(this.V(t)), X(t), 176, 'l', {w: 1.5}) + K.C(X(t), Y(this.V(t)), 5, 'p')).join('') + K.L(40, 204, 366.4, 204, 'l', {w: 4}) + K.L(X(st.x), 48, X(st.x), 204, 'o', {w: 2, da: '4 4'}) + K.T(K.clamp(X(st.x), 50, 350), 232, 'vòng ' + st.x, {z: 13, c: 'o', w: 700})
      + K.T(200, 264, `còn ${11 - st.f.length} lần hỏi · agent chạy đủ 48 vòng`, {z: 13, c: 'd'}) + h('x', X(st.x), 204, {c: 'o', r: 9, label: 'Kim chọn vòng', val: 'vòng ' + st.x});
  },
  say(st) { const S = this.segs(st), w = S.reduce((a, s) => s.d < a.d ? s : a); return S.length === 1 ? `Chỉ nhìn đầu và cuối thì cả 48 vòng chung một điểm: $+${K.NM(S[0].d)}$. Không biết khen ai, không biết sửa đâu.` : w.d > -.1 ? 'Chưa có đoạn nào tụt rõ. Thử hỏi ở chỗ khác.' : `Đoạn tụt mạnh nhất nằm giữa vòng ${w.a} và vòng ${w.b}, mất $${K.NM(-w.d)}$. Chỗ cần sửa nằm trong ${w.b - w.a} vòng ấy.`; },
  goals: [
    {ask: 'Đặt cờ sao cho lộ ra một đoạn tụt từ $0{,}3$ trở lên.', ok: st => PLAY.flags.segs(st).some(s => s.d <= -.3), say: 'Agent từng gần như hỏng việc rồi tự gỡ lại được. Nếu chỉ chấm lúc cuối, bạn không bao giờ biết chuyện này.'},
    {ask: 'Thu hẹp đoạn tụt ấy xuống còn 4 vòng hoặc ít hơn.', ok: st => PLAY.flags.segs(st).some(s => s.d <= -.3 && s.b - s.a <= 4), say: 'Mỗi lần chia đôi, vùng nghi vấn hẹp đi một nửa. Vài lần hỏi đúng chỗ hơn hẳn việc chấm từng vòng một.'},
    {ask: 'Dùng số lần hỏi còn lại, khoanh cú gỡ lại (tăng từ $0{,}4$) trong 6 vòng.', ok: st => PLAY.flags.segs(st).some(s => s.d >= .4 && s.b - s.a <= 6), say: 'Vài quyết định đổi cả kết cục, các vòng còn lại chỉ là thực thi. Đó là chỗ đáng khen và đáng học.'}
  ],
  demo: [e => { e.drag('x', 40 + 24 * 6.8, 0); e.btn('set'); }, e => [12, 18, 21].forEach(t => { e.drag('x', 40 + t * 6.8, 0); e.btn('set'); }), e => [36, 30].forEach(t => { e.drag('x', 40 + t * 6.8, 0); e.btn('set'); })]
};
PLAY.cutoff = {
  t: 'Câu bị cắt ngang: bỏ đi có sao không?',
  hook: 'Đồi này là độ dài các câu mô hình viết, tính bằng nghìn token. Quá 8 thì bị cắt, chấm 0 điểm (phần đỏ). Nghĩ dài hơn thì dễ đúng hơn. Kéo đồi bằng tay, hoặc chọn cách lọc rồi bấm Chạy để policy tự trôi.',
  M: ['Không lọc', 'Lọc cả hai phía', 'Chỉ lọc actor'],
  make: () => ({th: 3.5, m: 0, run: false, hi: false}),
  st8(th) { let c = 0, g = 0, s = 0, sg = 0, w = 0; for (let i = 0; i <= 160; i++) { const z = -4 + i * .05, p = Math.exp(-z * z / 2), l = th + 2 * z; w += p; if (l < 8) { const q = l > 0 ? 1 - Math.exp(-l / 6) : 0; c += p; g += p * q; s += p * z / 2; sg += p * q * z / 2; } } return {c: c / w, vf: g / c, v: g / w, gb: sg / c - g * s / c / c, gc: s / c, ga: sg / w}; },
  grad(st) { const a = this.st8(st.th); return st.m === 0 ? a.ga : st.m === 1 ? a.gb : a.gb + (a.vf - a.v) * a.gc; },
  tick(st, dt) { st.th = K.clamp(st.th + K.clamp(this.grad(st) * 40, -2, 2) * dt, 1, 11); if (this.st8(st.th).c <= .3) st.hi = true; },
  drag: {th: (st, x) => { st.th = K.clamp((x - 24) / 23.5, 1, 11); st.hi = false; }},
  btn: [['m', st => PLAY.cutoff.M[st.m], st => { st.m = (st.m + 1) % 3; }], ['run', st => st.run ? 'Dừng' : 'Chạy', st => { st.run = !st.run; }]],
  draw(st, h) {
    const X = l => 24 + 23.5 * l, a = this.st8(st.th), f = l => Math.exp(-((l - st.th) ** 2) / 8), Y = v => 158 - 104 * v, lo = Math.max(0, st.th - 6), hi = Math.min(15, st.th + 6), cut = K.clamp(8, lo, hi), g = this.grad(st);
    const hill = (u, v, c, o) => v - u < .05 ? '' : K.P([[X(u), 158], ...K.curve(f, u, v, X, Y, 40), [X(v), 158]], c, {w: 1, z: 1, f: c, o});
    return hill(lo, cut, 'b', .75) + hill(cut, hi, 'r', .6) + K.L(24, 158, 380, 158, 'd', {w: 1.5}) + K.L(X(8), 26, X(8), 158, 't', {w: 2.5, da: '5 4'}) + K.T(X(8) + 8, 34, 'giới hạn 8', {a: 'start', z: 13, c: 'd'}) + [0, 4, 12].map(v => K.T(X(v) + (v ? 0 : 4), 174, v, {z: 12, c: 'd'})).join('')
      + K.L(X(1), 192, X(11), 192, 'l', {w: 4}) + (Math.abs(g) > .002 ? K.T(X(st.th) + (g > 0 ? 28 : -28), 197, g > 0 ? '→' : '←', {w: 700, z: 18, c: 'o'}) : '')
      + [['câu viết xong được', K.N(a.vf), 't'], ['bị cắt ngang', K.pc(Math.round(100 - 100 * a.c) / 100), a.c < .6 ? 'r' : 't'], ['điểm chung', K.N(a.v), a.v > .45 ? 'g' : a.v < .25 ? 'r' : 't']].map((v, i) => K.T(76 + i * 124, 232, v[0], {z: 13, c: 'd'}) + K.T(76 + i * 124, 258, v[1], {w: 700, z: 19, c: v[2]})).join('')
      + h('th', X(st.th), 192, {c: 'o', r: 9, label: 'Độ dài trung bình', val: K.N(st.th, 1) + ' nghìn token'});
  },
  say(st) { return st.m === 1 ? 'Critic chỉ thấy câu đã xong, nên không ai báo cho policy biết là nó đang bị cắt ngày một nhiều.' : st.m === 2 ? 'Critic vẫn thấy câu bị cắt nên mốc của nó thấp xuống. Nhờ vậy câu viết xong được khen thêm một chút.' : 'Mũi tên cam là hướng policy bị đẩy đi với cách lọc đang chọn.'; },
  goals: [
    {ask: 'Kéo đồi tới chỗ điểm chung cao nhất (từ $0{,}49$).', ok: st => PLAY.cutoff.st8(st.th).v >= .49, say: 'Nghĩ dài thêm thì tốt, tới khi bắt đầu chạm giới hạn. Chỗ tốt nhất có khoảng một phần mười số câu bị cắt.'},
    {ask: 'Chọn lọc cả hai phía rồi bấm Chạy, chờ tới khi hơn $70\\%$ số câu bị cắt.', ok: st => st.hi && st.m === 1, say: 'Điểm của câu viết xong vẫn tăng đều, còn điểm chung thì rơi. Đồ thị nào bạn vẽ ra sẽ quyết định bạn có thấy sự cố hay không.'},
    {ask: 'Không kéo tay. Đổi sang chỉ lọc actor và chạy cho tới khi số câu bị cắt về dưới $35\\%$.', ok: st => st.hi && st.m === 2 && PLAY.cutoff.st8(st.th).c > .65, say: 'Chỉ trả câu bị cắt lại cho critic là policy tự quay về. Nó vẫn dừng hơi dài so với chỗ tốt nhất, vì actor vẫn còn bị lọc.'}
  ],
  demo: [e => e.drag('th', 24 + 5.5 * 23.5, 0), e => { e.btn('m'); e.btn('run'); e.tick(16); }, e => { e.btn('m'); e.tick(12); }]
};
PLAY.gate = {
  t: 'Bài nào được dừng sớm?',
  hook: 'Mười hai bài toán. Chấm càng thấp thì critic từng đoán bài ấy càng sát. Kéo ngưỡng cam: bài nằm dưới ngưỡng chỉ cần viết 10 nghìn token rồi nhờ critic chấm, bài nằm trên phải viết đủ 50 nghìn. Nhưng số đo có nhiễu.',
  T: [.05, .36, .08, .3, .03, .42, .06, .1, .33, .04, .45, .07], never: 7,
  make: () => ({th: .02, n: 1, aud: false}),
  obs(i, n) { const r = K.rng(53 + 101 * i); let s = 0; for (let k = 0; k < n; k++) s += K.gauss(r); return Math.min(.56, Math.abs(this.T[i] + .2 * s / n)); },
  m(st) { const o = K.seq(12, i => this.obs(i, st.n)), open = o.map((v, i) => v < st.th && i !== this.never), bad = open.filter((v, i) => v && this.T[i] > .2).length, k = open.filter(Boolean).length; return {o, open, bad, k, save: .8 * k / 12}; },
  drag: {th: (st, x, y) => { st.th = Math.round(K.clamp((186 - y) / 270, .01, .55) * 100) / 100; st.aud = false; }},
  btn: [['more', 'Đo thêm một lần', st => { st.n++; st.aud = false; }, st => st.n < 12], ['aud', 'Kiểm toán', st => { st.aud = true; }, st => !st.aud]],
  draw(st, h) {
    const d = this.m(st), X = i => 58 + i * 26, Y = v => 186 - v * 270;
    return K.R(44, Y(st.th), 312, 186 - Y(st.th), 'g', {r: 0, o: .13}) + K.L(44, 186, 356, 186, 'd', {w: 1.5}) + [0, .2, .4].map(v => K.T(38, Y(v) + 4, K.N(v, 1), {a: 'end', z: 12, c: 'd'})).join('') + K.T(200, 20, 'critic đoán lệch bao nhiêu', {z: 13, c: 'd'}) + K.L(44, Y(st.th), 356, Y(st.th), 'o', {w: 3})
      + d.o.map((v, i) => { const b = st.aud && d.open[i] && this.T[i] > .2, c = b ? 'r' : d.open[i] ? 'g' : 'b'; return (st.aud ? K.L(X(i), Y(v), X(i), Y(this.T[i]), c, {w: 2}) + K.L(X(i) - 8, Y(this.T[i]), X(i) + 8, Y(this.T[i]), c, {w: 4}) : '') + K.C(X(i), Y(v), 7, i === this.never ? 'n' : c, {s: i === this.never ? 'd' : c}) + K.R(X(i) - 8, 194, 16, d.open[i] ? 8 : 30, d.open[i] ? 'g' : 's3', {r: 3, s: d.open[i] ? 'g' : 'd'}); }).join('')
      + K.T(76, 246, 'token bớt được', {z: 13, c: 'd'}) + K.T(76, 268, K.pc(Math.round(100 * d.save) / 100), {w: 700, z: 18, c: d.save >= .35 ? 'g' : 't'}) + K.T(200, 246, 'mỗi bài đã đo', {z: 13, c: 'd'}) + K.T(200, 268, st.n + ' lần', {w: 700, z: 18}) + K.T(324, 246, 'tin nhầm', {z: 13, c: 'd'}) + K.T(324, 268, st.aud ? d.bad + ' bài' : 'chưa kiểm', {w: 700, z: 18, c: !st.aud ? 'd' : d.bad ? 'r' : 'g'})
      + h('th', 372, Y(st.th), {c: 'o', r: 9, label: 'Ngưỡng tin critic', val: K.N(st.th)});
  },
  say(st) { const d = this.m(st); return st.aud ? d.bad ? `Vạch ngang là sai số thật. Có ${d.bad} bài critic đoán tệ mà bạn đã cho dừng sớm, nên policy đang học theo lời đoán sai.` : 'Vạch ngang là sai số thật. Mọi bài bạn cho dừng sớm đều đáng tin.' : `Đang có ${d.k} bài được dừng sớm. Chấm rỗng là bài policy chưa từng giải đúng lần nào, nên luôn phải viết hết.`; },
  goals: [
    {ask: 'Mở cho ít nhất 5 bài được dừng sớm.', ok: st => PLAY.gate.m(st).k >= 5, say: 'Token bớt được trông rất hấp dẫn. Nhưng bạn mới tin vào đúng một lần đo cho mỗi bài.'},
    {ask: 'Vẫn chỉ đo một lần. Kéo ngưỡng rồi kiểm toán để bắt được ít nhất 2 bài tin nhầm.', ok: st => st.n === 1 && st.aud && PLAY.gate.m(st).bad >= 2, say: 'Một lần đo may mắn là đủ để bài khó lọt qua. Bài đã dừng sớm thì không còn điểm thật để so, nên phải có người kiểm toán.'},
    {ask: 'Đo thêm, chỉnh lại ngưỡng, rồi kiểm toán: bớt từ $35\\%$ token mà không tin nhầm bài nào.', ok: st => { const d = PLAY.gate.m(st); return st.aud && d.save >= .35 && !d.bad; }, say: 'Đo nhiều lần thì hai nhóm tách hẳn nhau, và ngưỡng nào nằm giữa cũng ổn. Tin critic theo từng bài, sau khi nó đã chứng tỏ ở chính bài đó.'}
  ],
  demo: [e => e.drag('th', 0, 186 - .2 * 270), e => { e.drag('th', 0, 186 - .3 * 270); e.btn('aud'); }, e => { K.seq(11).forEach(() => e.btn('more')); e.drag('th', 0, 186 - .2 * 270); e.btn('aud'); }]
};
PLAY.searcher = {
  t: 'Bạn là agent: nộp tài liệu nào?',
  hook: 'Có 20 tài liệu, 5 cái thật sự liên quan. Mỗi lượt tìm hiện ra 5 cái, số chấm là độ khớp mà công cụ tìm kiếm báo về. Bấm để chọn, rồi nộp để biết điểm. Agent trong bài được thưởng bằng F4.',
  rel: [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1], hint: [3, 1, 2, 3, 1, 1, 3, 3, 1, 2, 2, 1, 1, 3, 1, 1, 2, 1, 1, 3],
  make: () => ({see: 1, c: K.seq(20, () => 0), sub: false}),
  m(st) { const n = K.sum(st.c), k = K.sum(st.c.map((v, i) => v * this.rel[i])), P = n ? k / n : 0, R = k / 5, F = b => P + R ? (1 + b * b) * P * R / (b * b * P + R) : 0; return {n, k, P, R, f1: F(1), f4: n ? F(4) : -.2}; },
  press(st, id) { if (+id < 5 * st.see) { st.c[+id] = 1 - st.c[+id]; st.sub = false; } },
  btn: [['more', 'Tìm thêm', st => { st.see++; st.sub = false; }, st => st.see < 4], ['all', 'Lấy hết', st => { st.c = st.c.map((v, i) => i < 5 * st.see ? 1 : 0); st.sub = false; }], ['none', 'Bỏ hết', st => { st.c = st.c.map(() => 0); st.sub = false; }], ['sub', 'Nộp', st => { st.sub = true; }, st => !st.sub]],
  draw(st, h, zone) {
    const d = this.m(st);
    return K.seq(4, r => K.T(58, 37 + r * 46, 'lượt ' + (r + 1), {a: 'end', z: 13, c: r < st.see ? 't' : 'd'})).join('') + st.c.map((v, i) => { const x = 68 + (i % 5) * 64, y = 12 + Math.floor(i / 5) * 46, on = i < 5 * st.see, miss = st.sub && !v && this.rel[i]; return !on ? K.R(x, y, 58, 40, 'n', {r: 7, s: 'l', da: '4 4'}) : K.R(x, y, 58, 40, v ? st.sub ? this.rel[i] ? 'g' : 'r' : 'b' : 's3', {r: 7, s: miss ? 'o' : 'l', sw: miss ? 4 : 1.5, o: v ? .8 : 1}) + K.seq(3, j => K.C(x + 17 + j * 12, y + 20, 4, j < this.hint[i] ? 't' : 'l')).join('') + zone(i, x, y, 58, 40, `Tài liệu ${i + 1}, khớp ${this.hint[i]} trên 3`, {on: !!v}); }).join('')
      + (st.sub ? [['chọn trúng', K.pc(Math.round(100 * d.P) / 100), 't'], ['tìm đủ', K.pc(Math.round(100 * d.R) / 100), 't'], ['F1', K.N(d.f1), 'p'], ['thưởng F4', K.N(d.f4), d.f4 < .3 ? 'r' : 'g']].map((v, i) => K.T(58 + i * 95, 222, v[0], {z: 13, c: 'd'}) + K.T(58 + i * 95, 250, v[1], {w: 700, z: 19, c: v[2]})).join('') : K.T(200, 236, d.n ? `đang chọn ${d.n} tài liệu, chưa nộp` : 'chưa chọn tài liệu nào', {w: 700, c: 'd'}));
  },
  say(st) { const d = this.m(st); return !st.sub ? 'Điểm khớp cao chưa chắc đã liên quan. Có tài liệu khớp yếu mà lại là cái cần tìm.' : !d.n ? 'Nộp tay trắng bị trừ thẳng $0{,}2$. Vì vậy agent học rất nhanh cách nộp bừa một cái gì đó.' : `Nộp ${d.n} tài liệu, trúng ${d.k}.${d.R < 1 ? ' Viền cam là cái cần mà bạn chưa lấy' + (st.see < 4 ? ', và có thể còn cái nữa ở các lượt chưa tìm.' : '.') : ''}`; },
  goals: [
    {ask: 'Nộp đúng một tài liệu, và là tài liệu trúng.', ok: st => { const d = PLAY.searcher.m(st); return st.sub && d.n === 1 && d.k === 1; }, say: 'Chọn trúng 100% mà thưởng chỉ có 0,21. Nhưng so với tay trắng thì đã lời 0,41, nên đây là thói lười đầu tiên agent học được.'},
    {ask: 'Lách luật: kiếm thưởng F4 từ $0{,}8$ trong khi F1 không quá $0{,}5$.', ok: st => { const d = PLAY.searcher.m(st); return st.sub && d.f4 >= .8 && d.f1 <= .5; }, say: 'Bê cả kho về thì được 0,85 điểm thưởng, còn người dùng phải tự lọc 15 tài liệu thừa. Agent không gian xảo, nó chỉ làm đúng thứ bạn thưởng.'},
    {ask: 'Giờ làm việc tử tế: nộp một bộ có F1 từ $0{,}8$.', ok: st => { const d = PLAY.searcher.m(st); return st.sub && d.f1 >= .8; }, say: 'Bộ này được cả F4 lẫn F1. Theo dõi cả hai con số thì mới biết agent đang giỏi lên hay đang gom bừa.'}
  ],
  demo: [e => { e.press(0); e.btn('sub'); }, e => { K.seq(3).forEach(() => e.btn('more')); e.btn('all'); e.btn('sub'); }, e => { e.btn('none'); [0, 3, 7, 19].forEach(i => e.press(i)); e.btn('sub'); }]
};

}

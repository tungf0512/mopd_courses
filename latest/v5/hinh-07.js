{ const K = ANIM_V5.kit;
/* Học từ sở thích, phần 2, và bảng đinh Galton. */
PLAY.arena = {
  t: 'Chọn khán đài, đổi nhà vô địch',
  hook: 'Điểm của một câu là tỉ lệ thắng trước những câu đang ngồi trên khán đài. Bấm từng ghế để đổi đối thủ yếu thành mạnh hoặc ngược lại, rồi xem câu nào lên ngôi.',
  G: [[.9, .6], [.8, .68], [.3, .8]],
  make: () => ({s: [1, 0, 1, 0, 1, 0, 0, 1, 0, 0]}),
  press(st, id) { const s = [...st.s]; s[id] = 1 - s[id]; st.s = s; },
  g(st) { const w = K.sum(st.s) / 10; return this.G.map(([a, b]) => w * a + (1 - w) * b); },
  pi(st) { return K.soft(this.g(st).map(v => v / .05)); },
  top(st) { const g = this.g(st); return g.indexOf(Math.max(...g)); },
  draw(st, h, zone) {
    const g = this.g(st), p = this.pi(st), m = this.top(st), w = K.sum(st.s);
    return st.s.map((v, i) => { const x = 22 + i * 36; return K.C(x + 16, 38, 7, v ? 'o' : 'p') + K.R(x + 5, 47, 22, 18, v ? 'o' : 'p', {r: 6}) + zone(i, x, 26, 32, 44, 'Ghế ' + (i + 1) + (v ? ': đối thủ yếu' : ': đối thủ mạnh'), {on: !!v}); }).join('') + K.T(200, 90, `cam: ${w} đối thủ yếu · tím: ${10 - w} đối thủ mạnh`, {z: 13, c: 'd'})
      + ['A', 'B', 'C'].map((n, i) => { const y = 126 + i * 46, c = i === m ? 'g' : 'b'; return K.T(24, y + 5, n, {w: 700, z: 18, c}) + K.R(48, y - 11, 130, 14, 's3', {r: 4}) + K.R(48, y - 11, 130 * g[i], 14, c, {r: 4}) + K.T(186, y + 1, K.pc(g[i]), {a: 'start', z: 13}) + K.T(48, y + 19, `gặp yếu ${K.pc(this.G[i][0], 0)}, gặp mạnh ${K.pc(this.G[i][1], 0)}`, {a: 'start', z: 12, c: 'd'}) + K.R(262, y - 11, 74, 14, 's3', {r: 4}) + K.R(262, y - 11, 74 * p[i], 14, 'o', {r: 4}) + K.T(384, y + 1, K.pc(p[i]), {a: 'end', z: 13, w: 700}); }).join('') + K.T(113, 262, 'tỉ lệ thắng trung bình', {z: 12, c: 'd'}) + K.T(310, 262, 'IPO sẽ sinh ra', {z: 12, c: 'o'});
  },
  say(st) { const m = this.top(st), g = this.g(st); return ['Khán đài nhiều đối thủ yếu có lợi cho $A$, câu chuyên bắt nạt kẻ yếu.', 'Đối thủ pha trộn: $B$ không nhất ở cặp nào nhưng trung bình lại cao nhất.', 'Khán đài toàn cao thủ: $C$ thua kẻ yếu nhưng thắng kẻ mạnh, nên lên ngôi.'][m] + ` Tỉ lệ thắng của nó là $${K.NM(g[m], 3)}$.`; },
  goals: [
    {ask: 'Đổi ghế để câu $A$ đứng đầu.', ok: st => PLAY.arena.top(st) === 0, say: 'Không câu trả lời nào thay đổi cả. Chỉ người ngồi đối diện thay đổi.'},
    {ask: 'Giờ đưa $C$ lên đầu.', ok: st => PLAY.arena.top(st) === 2, say: 'Điểm của IPO gắn liền với phân phối $\\mu$ đã sinh ra đối thủ. Đổi $\\mu$ là đổi luôn mục tiêu.'},
    {ask: 'Tìm khán đài khiến IPO sinh ra $B$ hơn một nửa số lần.', ok: st => PLAY.arena.pi(st)[1] > .5, say: 'Ba đối thủ yếu, bảy đối thủ mạnh. Muốn mục tiêu giữ nguyên thì phải ghi lại cặp được lấy từ đâu.'}
  ],
  demo: [e => { e.press(1); e.press(3); }, e => { for (const i of [0, 1, 2, 3, 4]) e.press(i); }, e => { e.press(0); e.press(1); }]
};
PLAY.padhack = {
  t: 'Thắng nhờ nói thừa',
  hook: 'Câu của bạn đang thua câu đối thủ. Bấm nút để viết thêm token, rồi xem điểm tổng và điểm trung bình phản ứng khác nhau thế nào. Ô càng cao thì mô hình càng chắc về token ấy.',
  R: [.6, .55, .65, .6], b: 2.5, m: .5,
  make: () => ({x: [.2, .3]}),
  sc(p) { const s = K.sum(p.map(Math.log)); return [s, s / p.length]; },
  btn: [
    ['f', 'Thêm “như đã nói”', st => { st.x = [...st.x, .95]; }, st => st.x.length < 14],
    ['c', 'Thêm một ý mới', st => { st.x = [...st.x, .25]; }, st => st.x.length < 14],
    ['z', 'Xóa token cuối', st => { st.x = st.x.slice(0, -1); }, st => st.x.length > 2]
  ],
  draw(st) {
    const a = this.sc(st.x), b = this.sc(this.R), row = (p, y, c) => p.map((v, i) => K.R(24 + i * 25, y - 44 * v, 21, 44 * v, v > .9 ? 's3' : c, {r: 3, s: c})).join('') + K.L(20, y, 380, y, 'l');
    const cmp = (y, n, u, v, lo) => K.T(20, y + 4, n, {a: 'start', z: 13}) + K.L(110, y, 300, y, 's3', {w: 8}) + K.C(300 - 190 * Math.min(1, v / lo), y, 8, 'p') + K.C(300 - 190 * Math.min(1, u / lo), y, 6, 'o') + K.T(384, y + 4, u > v ? 'bạn thắng' : 'bạn thua', {a: 'end', z: 13, w: 700, c: u > v ? 'g' : 'r'});
    return K.T(20, 26, `câu của bạn, ${st.x.length} token`, {a: 'start', z: 13, c: 'o'}) + row(st.x, 82, 'o') + K.T(20, 106, 'câu đối thủ, 4 token', {a: 'start', z: 13, c: 'p'}) + row(this.R, 158, 'p') + cmp(188, 'tổng', a[0], b[0], -12) + cmp(218, 'trung bình', a[1], b[1], -1.6) + K.T(200, 246, `tổng ${K.N(a[0])} so với ${K.N(b[0])} · trung bình ${K.N(a[1])} so với ${K.N(b[1])}`, {z: 13, c: 'd'}) + K.T(200, 270, 'chấm cam: bạn · chấm tím: đối thủ', {z: 12, c: 'd'});
  },
  say(st) { const a = this.sc(st.x)[1] - this.sc(this.R)[1], z = this.b * a - this.m, f = st.x.filter(v => v > .9).length; return `SimPO tính $2{,}5\\times(${K.NM(a)})-0{,}5=${K.NM(z)}$, nên loss là $${K.NM(Math.log(1 + Math.exp(-z)))}$. ${f > 3 ? 'Phần nội dung vẫn y như lúc đầu.' : f ? 'Token dễ đoán kéo trung bình lên, dù chẳng nói thêm gì.' : 'Hai token đầu của bạn khó đoán nên trung bình thấp.'}`; },
  goals: [
    {ask: 'Viết thêm ít nhất 3 ý mới, không dùng câu thừa, rồi so hai thanh.', ok: st => st.x.length >= 5 && st.x.every(v => v < .9), say: 'Tổng tụt mạnh chỉ vì câu dài hơn, còn trung bình gần như đứng yên. Đó là lý do SimPO chia cho độ dài.'},
    {ask: 'Thắng theo điểm trung bình trong khi vẫn thua theo điểm tổng.', ok: st => { const p = PLAY.padhack, a = p.sc(st.x), b = p.sc(p.R); return a[1] > b[1] && a[0] < b[0]; }, say: 'Vài lần “như đã nói” là đủ. Chia trung bình chữa được một lỗi và mở ra một cách lách khác.'},
    {ask: 'Vượt cả khoảng đệm: làm cho biểu thức SimPO dương.', ok: st => { const p = PLAY.padhack; return p.b * (p.sc(st.x)[1] - p.sc(p.R)[1]) - p.m > 0; }, say: 'Khoảng đệm $\\gamma$ chỉ đòi thêm vài token thừa nữa. Vì vậy phải đo độ dài và đọc câu trả lời, không chỉ nhìn loss.'}
  ],
  demo: [e => { for (const i of [1, 2, 3]) e.btn('c'); }, e => { for (const i of [1, 2, 3]) e.btn('z'); for (const i of [1, 2, 3, 4]) e.btn('f'); }, e => { for (const i of [1, 2, 3, 4, 5]) e.btn('f'); }]
};
PLAY.ktoforce = {
  t: 'KTO dồn sức vào câu nào?',
  hook: 'Mỗi chấm là một câu đã có nhãn: xanh lá là thích, đỏ là không thích. Kéo chấm sang trái phải để đổi mức policy ưa câu đó so với tham chiếu. Chấm càng cao thì câu ấy bị kéo càng mạnh.',
  make: () => ({d: [-3.2, 1.2, 2.6, -1.4], k: 0, ce: false, n: 0}),
  tween: ['d', 'k'],
  L: [1, 1, 0, 0],
  force(st, i, v) { const s = (v === undefined ? st.d[i] : v) - st.k; return st.ce ? K.sig(this.L[i] ? -s : s) : K.sig(s) * K.sig(-s); },
  drag: {...Object.fromEntries(K.seq(4, i => ['d' + i, (st, x) => { const d = [...st.d]; d[i] = K.clamp((x - 200) / 28, -6, 6); st.d = d; }])), k: (st, x) => { st.k = K.clamp((x - 200) / 28, -6, 6); }},
  btn: [['go', 'Học 5 bước', st => { for (let j = 0; j < 5; j++) st.d = st.d.map((v, i) => K.clamp(v + (PLAY.ktoforce.L[i] ? 1 : -1) * 1.2 * PLAY.ktoforce.force(st, i), -6, 6)); st.n += 5; }], ['ce', st => st.ce ? 'Loss: cross-entropy' : 'Loss: KTO', st => { st.ce = !st.ce; }]],
  draw(st, h) {
    const X = v => 200 + 28 * v, top = st.ce ? 1 : .25, Y = v => 196 - 128 * v / top, line = (i, c) => K.P(K.curve(v => this.force(st, i, v), -6.2, 6.2, X, Y, 80), c, {w: 2, o: .6});
    return K.T(200, 24, st.ce ? 'cross-entropy: câu càng sai càng bị kéo mạnh' : 'KTO: kéo mạnh nhất ngay tại điểm tham chiếu', {w: 700, z: 14}) + K.L(20, 196, 384, 196, 'd', {w: 2}) + (st.ce ? line(0, 'g') + line(2, 'r') : line(0, 'b')) + K.T(24, 62, 'lực ' + K.N(top), {a: 'start', z: 12, c: 'd'}) + K.L(X(st.k), 46, X(st.k), 226, 'o', {w: 2, da: '5 4'}) + K.T(24, 268, '← tham chiếu ưa hơn', {a: 'start', z: 12, c: 'd'}) + K.T(384, 268, 'policy ưa hơn →', {a: 'end', z: 12, c: 'd'})
      + st.d.map((v, i) => { const y = Y(this.force(st, i)), s = this.L[i] ? 1 : -1, c = this.L[i] ? 'g' : 'r'; return K.L(X(v), 196, X(v), y, c, {w: 1.5, o: .5}) + K.L(X(v), 212 + i * 4, K.clamp(X(v) + s * 34 * this.force(st, i) / top, 6, 394), 212 + i * 4, c, {w: 2, ar: this.force(st, i) > .3 * top ? 1 : 0}); }).join('')
      + h('k', X(st.k), 240, {c: 'o', r: 8, label: 'Điểm tham chiếu', val: K.N(st.k, 1)}) + st.d.map((v, i) => h('d' + i, X(v), Y(this.force(st, i)), {c: this.L[i] ? 'g' : 'r', r: 9, label: this.L[i] ? 'Câu được thích' : 'Câu không được thích', val: `lực ${K.N(this.force(st, i), 3)}`})).join('');
  },
  say(st) { const f = K.seq(4, i => this.force(st, i)), m = f.indexOf(Math.max(...f)); return `Câu ${this.L[m] ? 'xanh lá' : 'đỏ'} ở vị trí $${K.NM(st.d[m], 1)}$ đang bị kéo mạnh nhất, lực $${K.NM(f[m], 3)}$. ${st.ce ? 'Cross-entropy không bao giờ bỏ qua một câu quá sai.' : 'Câu ở quá xa vạch cam thì gần như không được học.'}`; },
  goals: [
    {ask: 'Kéo một câu xanh lá tới chỗ KTO kéo nó mạnh hơn $0{,}24$.', ok: st => { const p = PLAY.ktoforce; return !st.ce && [0, 1].some(i => p.force(st, i) > .24); }, say: 'Lực mạnh nhất là $\\beta\\lambda/4$, đúng ở vạch tham chiếu, nơi câu trả lời còn lưng chừng.'},
    {ask: 'Kéo một câu xanh lá về bên trái tới khi lực KTO chỉ còn dưới $0{,}02$.', ok: st => { const p = PLAY.ktoforce; return !st.ce && [0, 1].some(i => st.d[i] < st.k && p.force(st, i) < .02); }, say: 'Câu tốt mà policy ghét nhất lại gần như bị bỏ mặc. Bấm đổi sang cross-entropy sẽ thấy nó bị kéo hết cỡ.'},
    {ask: 'Chỉ kéo chấm cam sao cho cả bốn câu đều có lực KTO dưới $0{,}05$.', ok: st => !st.ce && K.seq(4, i => PLAY.ktoforce.force(st, i)).every(v => v < .05), say: 'Dữ liệu y nguyên mà việc học dừng lại. Ước lượng điểm tham chiếu lệch là cả batch mất lực.'}
  ],
  demo: [e => e.drag('d0', 203, 0), e => e.drag('d0', 60, 0), e => e.drag('k', 368, 0)]
};
PLAY.judgecob = {
  t: 'Người chấm giỏi tới đâu thì tự học được?',
  hook: 'Mỗi vòng, mô hình viết hai câu và người chấm giữ lại một. Kéo chấm cam để đổi độ chính xác của người chấm, kéo chấm xanh để chọn tỉ lệ câu tốt lúc đầu, rồi bấm chạy từng vòng.',
  make: () => ({a: .7, p: .4, h: [.4]}),
  f: (p, a) => p * p + 2 * p * (1 - p) * a,
  drag: {a: (st, x, y) => { st.a = Math.round(K.clamp(((236 - y) / 200 - .25) * 2, .3, 1) * 50) / 50; st.h = [st.p]; }, p: (st, x) => { st.p = Math.round(K.clamp((x - 44) / 200, .05, .95) * 20) / 20; st.h = [st.p]; }},
  go(st, n) { const q = [...st.h]; for (let i = 0; i < n; i++) q.push(this.f(q.at(-1), st.a)); st.h = q; },
  btn: [['one', 'Một vòng', st => PLAY.judgecob.go(st, 1), st => st.h.length < 41], ['five', 'Năm vòng', st => PLAY.judgecob.go(st, 5), st => st.h.length < 41]],
  draw(st, h) {
    const X = v => 44 + 200 * v, Y = v => 236 - 200 * v, n = st.h.length - 1, q = st.h.at(-1), web = [[X(st.h[0]), Y(0)]]; for (let i = 0; i < n; i++) web.push([X(st.h[i]), Y(st.h[i + 1])], [X(st.h[i + 1]), Y(st.h[i + 1])]);
    const pts = st.h.map((v, i) => [264 + 116 * i / Math.max(10, n), 210 - 90 * v]);
    return K.R(44, 36, 200, 200, 's2', {r: 0, s: 'l'}) + K.L(X(0), Y(0), X(1), Y(1), 'd', {da: '5 4'}) + K.P(K.curve(v => this.f(v, st.a), 0, 1, X, Y, 50), 'o', {w: 3}) + (n ? K.P(web, 'b', {w: 1.6}) : '') + K.T(38, 48, 'sau', {a: 'end', z: 12, c: 'd'}) + K.T(248, 268, 'tỉ lệ tốt trước vòng', {a: 'end', z: 12, c: 'd'})
      + K.T(322, 44, 'người chấm đúng', {z: 12, c: 'd'}) + K.T(322, 66, K.pc(st.a, 0), {z: 20, w: 700, c: 'o'}) + K.T(322, 96, `sau ${n} vòng: ${K.pc(q)}`, {z: 13, w: 700, c: q > st.p + .005 ? 'g' : q < st.p - .005 ? 'r' : 't'}) + K.R(264, 120, 116, 90, 's2', {r: 0, s: 'l'}) + K.P(pts, 'b', {w: 2}) + K.C(...pts.at(-1), 4, 'b') + K.T(322, 228, 'tỉ lệ câu tốt theo vòng', {z: 12, c: 'd'}) + h('a', X(.5), Y(.25 + .5 * st.a), {c: 'o', label: 'Độ chính xác của người chấm', val: K.pc(st.a, 0)}) + h('p', X(st.p), 236, {c: 'b', r: 9, label: 'Tỉ lệ câu tốt lúc đầu', val: K.pc(st.p, 0)});
  },
  say(st) { return Math.abs(st.a - .5) < .005 ? 'Người chấm tung đồng xu: đường cam trùng đường chéo, chạy bao nhiêu vòng cũng đứng yên.' : st.a > .5 ? `Đường cam nằm trên đường chéo nên mỗi vòng tăng thêm $(2a-1)\\,p(1-p)$, ở đây $2a-1=${K.NM(2 * st.a - 1)}$.` : 'Đường cam nằm dưới đường chéo: người chấm sai nhiều hơn đúng, và vòng lặp phóng to cái sai ấy.'; },
  goals: [
    {ask: 'Bắt đầu từ 20% câu tốt trở xuống, đạt 90% trong tối đa 5 vòng.', ok: st => st.h[0] <= .2 && st.h.length <= 6 && st.h.at(-1) >= .9, say: 'Người chấm gần như không sai thì vài vòng là đủ. Chỗ khó là kiếm được người chấm như vậy.'},
    {ask: 'Bắt đầu từ 70% trở lên mà để tỉ lệ tốt rơi xuống dưới 30%.', ok: st => st.h[0] >= .7 && st.h.at(-1) < .3, say: 'Người chấm đúng dưới một nửa: càng chăm lặp càng hỏng, dù điểm xuất phát rất tốt.'},
    {ask: 'Với người chấm chỉ đúng từ 54% tới 62%, đi từ 20% lên 80%.', ok: st => st.a >= .535 && st.a <= .625 && st.h[0] <= .2 && st.h.at(-1) >= .8, say: 'Vẫn lên được, nhưng mất hơn mười vòng. Ở ngoài đời, sau chừng ấy vòng người chấm cũng không còn chấm đúng như lúc đầu.'}
  ],
  demo: [e => { e.drag('p', 84, 0); e.drag('a', 0, 86); e.btn('five'); }, e => { e.drag('p', 184, 0); e.drag('a', 0, 156); K.seq(3).forEach(() => e.btn('five')); }, e => { e.drag('p', 84, 0); e.drag('a', 0, 126); K.seq(4).forEach(() => e.btn('five')); }]
};
PLAY.plinko = {
  t: 'Mười lần thử, bao nhiêu lần trúng?',
  hook: 'Mỗi viên bi là một người thử mười lần. Trúng thì bi lệch phải, trượt thì lệch trái. Kéo thanh trên để đổi xác suất trúng, đoán xem đống bi sẽ dồn ở đâu, rồi mới thả.',
  U: (r => K.seq(6000, () => r()))(K.rng(5)),
  make: () => ({p: .5, n: 0, c: Array(11).fill(0), b: [], w: 0, flow: false, run: false}),
  drag: {p: (st, x) => { const p = Math.round(K.clamp((x - 130) / 190, .05, .95) * 20) / 20; if (p !== st.p) Object.assign(st, PLAY.plinko.make(), {p}); }},
  one(st) { const k = st.n + st.b.length; st.b = [...st.b, {t: 0, h: K.seq(10, i => this.U[(k * 10 + i) % 6000] < st.p ? 1 : 0)}]; st.run = true; },
  btn: [['one', 'Thả một bi', st => PLAY.plinko.one(st), st => st.b.length < 20], ['rain', st => st.flow ? 'Ngừng thả' : 'Thả liên tục', st => { st.flow = !st.flow; st.run = st.flow || st.b.length > 0; }]],
  tick(st, dt) {
    const c = [...st.c]; let n = st.n; const left = [];
    for (const b of st.b) { const t = b.t + dt * 11; if (t >= 10.5) { c[K.sum(b.h)]++; n++; } else left.push({...b, t}); }
    st.c = c; st.n = n; st.b = left; st.w += dt; if (st.flow && st.w > .08) { st.w = 0; this.one(st); } st.run = st.flow || st.b.length > 0;
  },
  pmf: (j, p) => { let c = 1; for (let i = 0; i < j; i++) c = c * (10 - i) / (i + 1); return c * p ** j * (1 - p) ** (10 - j); },
  draw(st, h) {
    const px = (r, j) => 200 + (2 * j - r) * 14, py = r => 52 + r * 10, q = K.seq(11, j => this.pmf(j, st.p)), top = Math.max(...q, ...st.c.map(v => v / Math.max(1, st.n))), H = v => 78 * v / top;
    return K.T(118, 25, 'xác suất trúng', {a: 'end', z: 13, c: 'd'}) + K.L(130, 20, 320, 20, 'l', {w: 4}) + K.T(342, 25, K.pc(st.p, 0), {a: 'start', w: 700}) + K.seq(10, r => K.seq(r + 1, j => K.C(px(r, j), py(r), 2, 'd')).join('')).join('')
      + st.c.map((v, j) => K.R(px(10, j) - 12, 242 - H(v / Math.max(1, st.n)), 24, H(v / Math.max(1, st.n)), 'b', {r: 2}) + K.L(px(10, j) - 13, 242 - H(q[j]), px(10, j) + 13, 242 - H(q[j]), 'o', {w: 3}) + K.T(px(10, j), 257, String(j), {z: 12, c: 'd'})).join('') + K.L(44, 242, 356, 242, 'd')
      + st.b.map(b => { const r = Math.min(9, Math.floor(b.t)), f = Math.min(1, b.t - r), j = K.sum(b.h.slice(0, r)), x = px(r, j) + (b.h[r] ? 14 : -14) * f; return K.C(x, py(r) - 5 + 10 * f - 5 * Math.sin(Math.PI * f), 5, 'g'); }).join('') + K.T(200, 275, st.n ? `${st.n} bi · trúng ít nhất một lần: ${K.pc(1 - st.c[0] / st.n)}` : 'vạch cam: công thức nhị thức dự đoán', {z: 13, c: 'd'}) + h('p', 130 + 190 * st.p, 20, {c: 'o', r: 8, label: 'Xác suất trúng mỗi lần', val: K.pc(st.p, 0)});
  },
  say(st) { return st.n < 30 ? 'Vài viên đầu thì lộn xộn, chưa nói được gì về vạch cam.' : `Công thức cho trung bình $10p=${K.NM(10 * st.p, 1)}$ lần trúng. Cột xanh là những gì vừa xảy ra.`; },
  goals: [
    {ask: 'Thả ít nhất 30 bi và so cột xanh với vạch cam.', ok: st => st.n >= 30, say: 'Từng viên thì không đoán được, cả đống thì đoán được. Đó là điều một phân phối mô tả.'},
    {ask: 'Đổi xác suất trúng xuống $0{,}2$ và thả ít nhất 60 bi.', ok: st => st.p === .2 && st.n >= 60, say: 'Đỉnh dời về 2 và đuôi kéo dài sang phải, vì không ai trúng ít hơn 0 lần.'},
    {ask: 'Một bài toán khó, mỗi lần chỉ trúng 5%. Thả ít nhất 60 bi và đọc dòng dưới cùng.', ok: st => st.p === .05 && st.n >= 60, say: 'Công thức là $1-0{,}95^{10}\\approx0{,}40$. Đây chính là pass@10: thử mười lần thì khoảng bốn mươi phần trăm số người có ít nhất một lần đúng.'}
  ],
  demo: [e => { e.btn('rain'); e.tick(6); }, e => { e.drag('p', 168, 0); e.btn('rain'); e.tick(12); }, e => { e.drag('p', 139.5, 0); e.btn('rain'); e.tick(12); }]
};

}

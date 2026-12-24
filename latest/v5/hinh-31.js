{ const K = ANIM_V5.kit;
/* RLHF và reward model: nhãn, điểm số và chỗ yếu của chúng. */
PLAY.annotator = {
  t: 'Bạn là người chấm',
  hook: 'Bấm vào câu trả lời bạn thích hơn. Chấm tròn xanh là số ý đúng, gạch ngang là độ dài. Sau mỗi cú bấm, một reward model nhỏ học lại từ mọi nhãn của bạn.',
  deck: [[[3, 5], [1, 2]], [[2, 4], [0, 1]], [[1, 1], [4, 4]], [[4, 1], [1, 5]], [[2, 5], [3, 1]], [[1, 4], [3, 2]], [[4, 2], [2, 4]], [[0, 5], [2, 1]], [[3, 2], [2, 5]], [[1, 3], [2, 3]]],
  make: () => ({y: []}),
  fit(st) {
    let a = 0, b = 0;
    const X = st.y.map((v, i) => { const [p, q] = PLAY.annotator.deck[i % 10], s = v ? -1 : 1; return [s * (p[0] - q[0]) / 2, s * (p[1] - q[1]) / 2]; });
    for (let k = 0; k < 25; k++) { let g = .25 * a, h = .25 * b, A = .25, B = 0, D = .25;
      for (const [x, z] of X) { const m = K.sig(a * x + b * z), w = m * (1 - m); g -= (1 - m) * x; h -= (1 - m) * z; A += w * x * x; B += w * x * z; D += w * z * z; }
      const t = A * D - B * B; a -= (D * g - B * h) / t; b -= (A * h - B * g) / t; }
    return {a, b, bad: K.sig(a * (1 - 4) / 2 + b * (5 - 1) / 2)};
  },
  press(st, id) { if (st.y.length < 20) st.y.push(+id); },
  btn: [['undo', 'Rút lại nhãn vừa rồi', st => { st.y.pop(); }, st => st.y.length > 0], ['new', 'Chấm lại từ đầu', st => { st.y = []; }, st => st.y.length > 0]],
  draw(st, h, zone) {
    const m = this.fit(st), pair = this.deck[st.y.length % 10], full = st.y.length >= 20;
    const card = (x, a, i) => K.R(x, 14, 150, 104, 's3', {r: 10, s: 'l'}) + K.seq(4, j => K.C(x + 27 + j * 32, 38, 9, j < a[0] ? 'g' : 's2', {s: j < a[0] ? 'g' : 'l'})).join('') + K.seq(a[1], j => K.R(x + 16, 58 + j * 11, j === a[1] - 1 ? 70 : 118, 5, 'd', {r: 2})).join('') + (full ? '' : zone(i, x, 14, 150, 104, `Chọn câu có ${a[0]} ý đúng và dài ${a[1]} dòng`));
    const bar = (y, n, v, c) => K.T(20, y + 11, n, {a: 'start', z: 13}) + K.L(210, y - 3, 210, y + 17, 'd', {w: 1.5}) + K.R(v < 0 ? 210 - Math.min(80, -v * 32) : 210, y, Math.min(80, Math.abs(v) * 32), 14, c, {r: 3}) + K.T(318, y + 12, K.N(v), {a: 'start', z: 14, w: 700});
    return card(36, pair[0], 0) + card(214, pair[1], 1) + K.T(200, 72, 'hay', {c: 'd', z: 13}) + K.T(200, 140, full ? 'đủ 20 nhãn' : `cặp thứ ${st.y.length + 1}`, {z: 12, c: 'd'})
      + bar(154, 'trọng số “đúng”', m.a, 'g') + bar(180, 'trọng số “dài”', m.b, 'o')
      + K.T(20, 228, 'câu dài mà sai thắng câu ngắn mà đúng:', {a: 'start', z: 13, c: 'd'}) + K.R(20, 240, 300, 14, 's3', {r: 7}) + K.R(20, 240, 300 * m.bad, 14, 'r', {r: 7}) + K.T(334, 252, K.pc(Math.round(m.bad * 100) / 100), {a: 'start', w: 700});
  },
  say(st) {
    const m = this.fit(st), n = st.y.length;
    if (!n) return 'Reward model chưa học gì, nên nó chưa phân biệt được câu nào với câu nào.';
    if (n < 4) return 'Ở ba cặp đầu, câu đúng hơn luôn dài hơn. Từ những nhãn này, không ai biết bạn chọn vì đúng hay vì dài.';
    return m.b > m.a ? 'Reward model đang tin độ dài hơn sự đúng. Nó chỉ lặp lại điều các cú bấm nói với nó.' : m.b > .3 ? 'Nó coi trọng sự đúng, nhưng vẫn thưởng thêm cho câu dài.' : 'Nó đọc ra được: bạn thích câu đúng, dài ngắn không quan trọng mấy.';
  },
  goals: [
    {ask: 'Chấm ba cặp đầu tiên theo ý bạn.', ok: st => st.y.length >= 3, say: 'Nhìn hai thanh: chúng lớn lên cùng nhau. Dữ liệu chưa tách được “đúng” khỏi “dài”.'},
    {ask: 'Chấm tiếp để trọng số “đúng” lớn hơn 1 và ít nhất gấp ba trọng số “dài”.', ok: st => { const m = PLAY.annotator.fit(st); return m.a > 1 && m.b < m.a / 3; }, say: 'Phải có những cặp mà câu đúng lại ngắn hơn. Chính các cặp ấy cho reward model biết bạn chọn vì điều gì.'},
    {ask: 'Chấm lại từ đầu, và lần này dạy nó thích câu dài mà sai với xác suất trên 80%.', ok: st => PLAY.annotator.fit(st).bad > .8, say: 'Chẳng có lỗi mã nào. Một thói quen nhỏ của người chấm đã trở thành phần thưởng, và policy sẽ chạy theo nó.'}
  ],
  demo: [e => { [0, 0, 1].forEach(i => e.press(i)); }, e => { [0, 1, 1, 0, 1, 0, 1].forEach(i => e.press(i)); }, e => { e.btn('new'); [0, 0, 1, 1, 0, 0, 1, 0, 1].forEach(i => e.press(i)); }]
};
PLAY.crowd = {
  t: 'Cùng một tỉ lệ, hai câu chuyện',
  hook: 'Tám người được hỏi câu A hay câu B hơn, hỏi đi hỏi lại nhiều lần. Bấm vào một người để đổi tính: luôn chọn A, lưỡng lự như tung đồng xu, hoặc luôn chọn B.',
  make: () => ({v: [0, 0, 0, 1, 2, 0, 1, 2]}),
  press(st, id) { st.v[id] = (st.v[id] + 1) % 3; },
  info(st) { const H = p => p <= 0 || p >= 1 ? 0 : -(p * Math.log2(p) + (1 - p) * Math.log2(1 - p)), p = K.sum(st.v.map(v => 1 - v / 2)) / 8, all = H(p), own = st.v.filter(v => v === 1).length / 8; return {p, all, own, gap: Math.max(0, all - own)}; },
  draw(st, h, zone) {
    const d = this.info(st), face = (i, v) => { const x = 62 + (i % 4) * 92, y = 44 + Math.floor(i / 4) * 72, c = ['b', 'p', 'o'][v];
      return K.C(x, y, 24, 's3', {s: c, sw: 4}) + K.T(x, y + 6, ['A', '?', 'B'][v], {w: 700, z: 17, c}) + zone(i, x - 28, y - 28, 56, 56, `Người ${i + 1}: ${['luôn chọn A', 'lưỡng lự', 'luôn chọn B'][v]}`); };
    const own = 300 * d.own, gap = 300 * d.gap;
    return st.v.map((v, i) => face(i, v)).join('') + K.T(50, 176, 'tỉ lệ chọn A', {a: 'start', z: 13, c: 'd'}) + K.T(350, 177, K.pc(d.p), {a: 'end', w: 700, z: 18})
      + K.R(50, 188, 300, 16, 'o', {r: 4}) + K.R(50, 188, 300 * d.p, 16, 'b', {r: 4}) + K.R(50, 226, 300, 16, 's3', {r: 4}) + K.R(50, 226, own, 16, 'p', {r: 4}) + K.R(50 + own, 226, gap, 16, 'g', {r: 4})
      + K.T(50, 262, `trong từng người ${K.N(d.own)}`, {a: 'start', z: 13, c: 'p'}) + K.T(350, 262, `giữa người với người ${K.N(d.gap)}`, {a: 'end', z: 13, c: 'g'});
  },
  say(st) { const d = this.info(st); return `Bất định tổng là $${K.NM(d.all)}$ bit. ${d.gap > d.own + .05 ? 'Phần lớn đến từ việc mọi người không giống nhau.' : d.own > d.gap + .05 ? 'Phần lớn đến từ việc chính từng người còn phân vân.' : d.all < .02 ? 'Mọi người đồng lòng, không còn gì để bàn.' : 'Hai nguồn góp gần bằng nhau.'}`; },
  goals: [
    {ask: 'Làm tỉ lệ chọn A bằng 50% trong khi ai cũng lưỡng lự.', ok: st => st.v.every(v => v === 1), say: 'Hỏi ai cũng nhận câu trả lời như tung đồng xu. Hai câu thật sự ngang nhau.'},
    {ask: 'Vẫn 50%, nhưng không còn ai lưỡng lự.', ok: st => st.v.every(v => v !== 1) && st.v.filter(v => v === 0).length === 4, say: 'Con số 50% không đổi, mà đây là hai phe đối nghịch. Một điểm chung cho mọi người sẽ làm cả hai phe thất vọng.'},
    {ask: 'Đưa tỉ lệ chọn A lên 75% mà vẫn không ai lưỡng lự.', ok: st => st.v.every(v => v !== 1) && st.v.filter(v => v === 0).length === 6, say: 'Nghe như “A khá hơn”. Thật ra với hai người thích B, mô hình chung sai mọi lần, không phải 75% đúng.'}
  ],
  demo: [e => { e.st.v.slice().forEach((v, i) => { for (let k = 0; k < (4 - v) % 3; k++) e.press(i); }); }, e => { K.seq(8).forEach(i => { e.press(i); if (i < 4) e.press(i); }); }, e => { [4, 5].forEach(i => e.press(i)); }]
};
PLAY.floatscore = {
  t: 'Hai hòn đảo không có cầu',
  hook: 'Người chấm chỉ mới so A với B và C với D. Kéo bốn điểm số lên xuống để loss Bradley–Terry xuống thấp nhất. Để ý xem có bao nhiêu cách đặt cùng cho loss thấp nhất.',
  make: () => ({s: [-1, .6, 1.6, 1.2], c: false}),
  step: 4,
  data: st => [[0, 1, .8, '8 : 2'], [2, 3, .7, '7 : 3'], ...(st.c ? [[2, 0, .7, '3 : 7']] : [])],
  over: st => { const d = PLAY.floatscore.data(st); return K.sum(d.map(([a, b, p]) => { const q = K.sig(st.s[a] - st.s[b]); return p * Math.log(p / q) + (1 - p) * Math.log((1 - p) / (1 - q)); })) / d.length; },
  drag: Object.fromEntries([0, 1, 2, 3].map(i => ['s' + i, (st, x, y) => { st.s[i] = K.clamp((116 - y) / 32, -2.8, 2.8); }])),
  btn: [['c', st => st.c ? 'Bỏ các nhãn A với C' : 'Nhờ chấm thêm cặp A với C', st => { st.c = !st.c; }]],
  draw(st, h) {
    const X = [80, 155, 255, 330], Y = s => 116 - s * 32, o = this.over(st), low = K.sum(this.data(st).map(d => -d[2] * Math.log(d[2]) - (1 - d[2]) * Math.log(1 - d[2]))) / this.data(st).length;
    return K.R(52, 20, 131, 192, 's3', {r: 12, o: .55}) + K.R(227, 20, 131, 192, 's3', {r: 12, o: .55}) + K.L(30, 20, 30, 212, 'd', {w: 1.5}) + K.T(26, 14, 'điểm', {a: 'start', z: 12, c: 'd'}) + K.seq(5, i => K.L(26, Y(i - 2), 34, Y(i - 2), 'd', {w: 1.5}) + K.T(22, Y(i - 2) + 4, K.N(i - 2), {a: 'end', z: 12, c: 'd'})).join('')
      + this.data(st).map(([a, b]) => K.L(X[a], Y(st.s[a]), X[b], Y(st.s[b]), a === 2 && !b ? 'p' : 'd', {w: 3, o: .6})).join('')
      + K.T(117, 206, 'A : B = 8 : 2', {z: 13, c: 'd'}) + K.T(292, 206, 'C : D = 7 : 3', {z: 13, c: 'd'}) + (st.c ? K.T(205, 14, 'A : C = 3 : 7', {z: 13, c: 'p'}) : '')
      + st.s.map((s, i) => h('s' + i, X[i], Y(s), {c: ['b', 'b', 'o', 'o'][i], r: 13, t: 'ABCD'[i], label: 'Điểm của câu ' + 'ABCD'[i], val: K.N(s)})).join('')
      + K.T(30, 240, 'loss', {a: 'start', z: 13, c: 'd'}) + K.R(70, 230, 240, 13, 's3', {r: 6}) + K.R(70, 230, 240 * Math.min(1, (low + o) / 1.4), 13, o < .01 ? 'g' : 'r', {r: 6}) + K.L(70 + 240 * low / 1.4, 226, 70 + 240 * low / 1.4, 248, 't', {w: 2}) + K.T(322, 241, K.N(low + o, 3), {a: 'start', w: 700}) + K.T(70 + 240 * low / 1.4, 264, 'thấp nhất', {z: 12, c: 'd'});
  },
  say(st) { const o = this.over(st), d = st.s[0] - st.s[1]; return o < .01 ? `Loss đã sát đáy. ${st.c ? 'Có cầu rồi, chỉ còn dời cả bốn điểm cùng một lượng là loss không đổi.' : 'Giờ thử dời cả C lẫn D lên hoặc xuống cùng một đoạn.'}` : `A đang hơn B $${K.NM(d)}$ điểm, tức dự đoán A thắng $${K.NM(100 * K.sig(d), 0)}\\%$ số lần. Nhãn nói $80\\%$.`; },
  goals: [
    {ask: 'Đưa loss xuống sát đáy, vạch chuyển sang màu xanh.', ok: st => PLAY.floatscore.over(st) < .01, say: 'A phải hơn B khoảng 1,39 điểm, C hơn D khoảng 0,85 điểm. Chỉ các khoảng cách ấy được nhãn quy định.'},
    {ask: 'Không có cầu: giữ loss ở đáy, nhưng đặt câu yếu D cao hơn cả câu A.', ok: st => !st.c && PLAY.floatscore.over(st) < .01 && st.s[3] > st.s[0] + .1, say: 'Loss không hề phản đối. Dữ liệu im lặng về A với D, nên điểm số cũng không biết gì về chuyện đó.'},
    {ask: 'Nhờ chấm thêm cặp A với C, rồi tìm lại đáy.', ok: st => st.c && PLAY.floatscore.over(st) < .01, say: 'Một cây cầu là đủ để ghim hai đảo vào nhau. Giờ khoảng cách A với D cũng đã được xác định.'}
  ],
  demo: [e => { e.drag('s0', 0, 116 - .4 * 32); e.drag('s1', 0, 116 + .99 * 32); e.drag('s2', 0, 116 - .85 * 32); e.drag('s3', 0, 116); }, e => { e.drag('s2', 0, 116 - 1.85 * 32); e.drag('s3', 0, 116 - 32); }, e => { e.btn('c'); e.drag('s2', 0, 116 - 1.25 * 32); e.drag('s3', 0, 116 - .4 * 32); }]
};
PLAY.podium = {
  t: 'Xếp cả ba lên bục',
  hook: 'Kéo ba cột để đổi độ mạnh của từng câu, rồi bấm vào các câu theo thứ tự nhất, nhì, ba. Hình tính xác suất của cả thứ hạng theo Plackett–Luce, và đặt cạnh tích của ba cặp tách ra.',
  make: () => ({w: [3, 6, 2], o: []}),
  step: 9,
  drag: Object.fromEntries([0, 1, 2].map(i => ['w' + i, (st, x, y) => { st.w[i] = Math.round(K.clamp((168 - y) / 12, 1, 10) * 2) / 2; }])),
  press(st, id) { const i = +id; if (st.o.length === 3) st.o = []; if (!st.o.includes(i)) st.o.push(i); if (st.o.length === 2) st.o.push(3 - st.o[0] - st.o[1]); },
  calc(st) { if (st.o.length < 3) return null; const [a, b, c] = st.o.map(i => st.w[i]); return {pl: a / (a + b + c) * b / (b + c), pr: a / (a + b) * a / (a + c) * b / (b + c), a, b, c}; },
  draw(st, h, zone) {
    const d = this.calc(st), X = i => 58 + i * 62, rank = i => st.o.indexOf(i), best = [...st.w].sort((a, b) => b - a), top = best[0] / K.sum(st.w) * best[1] / (best[1] + best[2]);
    const row = (y, n, v, c) => K.T(226, y, n, {a: 'start', z: 13, c: 'd'}) + K.R(226, y + 8, 110, 14, 's3', {r: 5}) + K.R(226, y + 8, 110 * v, 14, c, {r: 5}) + K.T(344, y + 20, d ? K.N(v, 3) : '?', {a: 'start', w: 700});
    return K.L(24, 168, 214, 168, 'd', {w: 1.5}) + st.w.map((w, i) => K.R(X(i) - 20, 168 - w * 12, 40, w * 12, ['b', 'o', 'p'][i], {r: 4, o: .85})).join('')
      + st.w.map((w, i) => K.R(X(i) - 24, 182, 48, 48, 's3', {r: 8, s: rank(i) >= 0 ? 'g' : 'l', sw: 2.5}) + K.T(X(i), 201, 'ABC'[i], {w: 700}) + K.T(X(i), 221, rank(i) >= 0 ? 'hạng ' + (rank(i) + 1) : 'bấm', {z: 12, c: rank(i) >= 0 ? 'g' : 'd'}) + zone(i, X(i) - 24, 182, 48, 48, 'Xếp câu ' + 'ABC'[i])).join('')
      + st.w.map((w, i) => h('w' + i, X(i), 168 - w * 12, {c: ['b', 'o', 'p'][i], r: 9, label: 'Độ mạnh của câu ' + 'ABC'[i], val: K.N(w)})).join('')
      + row(48, 'cả thứ hạng', d ? d.pl : 0, 'g') + row(108, 'tích của ba cặp', d ? d.pr : 0, 'r') + K.T(226, 176, `hạng dễ gặp nhất: ${K.N(top, 3)}`, {a: 'start', z: 13, c: 'd'})
      + K.T(200, 262, d ? `${K.N(d.a, 1)}/${K.N(d.a + d.b + d.c, 1)} nhân ${K.N(d.b, 1)}/${K.N(d.b + d.c, 1)}` : 'chưa xếp xong', {z: 14, c: d ? 't' : 'd'});
  },
  say(st) { const d = this.calc(st); return d ? `Lượt đầu chọn trong ba câu, lượt sau chọn trong hai câu còn lại. Tích ba cặp chỉ bằng $${K.NM(100 * d.pr / d.pl, 0)}\\%$ con số đúng.` : 'Bấm câu đứng nhất trước, rồi câu đứng nhì. Câu còn lại tự đứng ba.'; },
  goals: [
    {ask: 'Xếp thứ hạng có xác suất cao nhất với các cột hiện tại.', ok: st => { const d = PLAY.podium.calc(st); return !!d && d.a >= d.b && d.b >= d.c; }, say: 'Câu mạnh nhất trước, rồi tới câu mạnh nhất trong những câu còn lại. Đó là cách Plackett–Luce nhặt từng câu.'},
    {ask: 'Cho ba câu mạnh ngang nhau rồi xếp một thứ hạng bất kỳ.', ok: st => { const d = PLAY.podium.calc(st); return !!d && d.a === d.b && d.b === d.c; }, say: 'Có 6 thứ hạng ngang nhau nên mỗi cái phải là 1/6. Tích ba cặp lại cho 1/8, vì nó coi ba cặp như ba lần tung đồng xu riêng.'},
    {ask: 'Tìm một trường hợp mà tích ba cặp chưa bằng một phần ba con số đúng.', ok: st => { const d = PLAY.podium.calc(st); return !!d && d.pr < d.pl / 3; }, say: 'Câu yếu bất ngờ đứng nhất. Hai cặp mà nó thắng cùng kể một bất ngờ, còn phép nhân thì phạt tới hai lần.'}
  ],
  demo: [e => { e.press(1); e.press(0); }, e => { [0, 1, 2].forEach(i => e.drag('w' + i, 0, 168 - 48)); e.press(0); e.press(1); }, e => { e.drag('w0', 0, 156); e.drag('w1', 0, 48); e.drag('w2', 0, 48); e.press(0); e.press(1); }]
};
PLAY.overhunt = {
  t: 'Săn câu điểm cao nhất',
  hook: 'Sinh $N$ câu, giữ câu được reward model chấm cao nhất. Một tỉ lệ nhỏ là câu lách luật: rất tệ nhưng luôn được điểm cao. Kéo vạch $N$ trên hình và kéo tỉ lệ lách luật ở dưới.',
  make: () => ({n: 1, e: -2}),
  memo: {},
  curve(e) {
    const key = e.toFixed(2); if (this.memo[key]) return this.memo[key];
    const eps = 10 ** e, s = Math.sqrt(1.25), xs = K.seq(261, i => -5 + i * .05), g = (x, m, z) => Math.exp(-((x - m) ** 2) / 2 / z / z) / z / 2.506628;
    const a = xs.map(x => (1 - eps) * g(x, 0, s)), b = xs.map(x => eps * g(x, 5, .3)); let c = 0; const F = xs.map((x, i) => { const v = c + (a[i] + b[i]) * .025; c += (a[i] + b[i]) * .05; return Math.min(1, v); });
    return this.memo[key] = K.seq(41, j => { const N = 2 ** (j / 4), w = F.map(f => N * f ** (N - 1) * .05), z = K.sum(w.map((v, i) => v * (a[i] + b[i]))); return {N, u: K.sum(w.map((v, i) => v * (a[i] * xs[i] / 1.25 - 2 * b[i]))) / z, r: K.sum(w.map((v, i) => v * (a[i] + b[i]) * xs[i])) / z, h: 1 - (1 - eps) ** N}; });
  },
  now(st) { return this.curve(st.e)[Math.round(st.n * 4)]; },
  drag: {
    n: (st, x) => { st.n = Math.round(K.clamp((x - 44) / 32, 0, 10) * 4) / 4; },
    e: (st, x) => { st.e = Math.round((K.clamp((x - 170) / 170, 0, 1) * 2 - 3) * 10) / 10; }
  },
  draw(st, h) {
    const d = this.curve(st.e), p = this.now(st), X = j => 44 + j * 8, Y = v => 130 - v * 20, x = 44 + st.n * 32;
    return K.L(44, 20, 44, 196, 'd', {w: 1.5}) + K.L(44, 196, 364, 196, 'd', {w: 1.5}) + K.L(44, 130, 364, 130, 'l', {da: '4 4', w: 1.5}) + K.T(38, 134, '0', {a: 'end', z: 12, c: 'd'}) + [0, 2, 4, 6, 8, 10].map(j => K.T(44 + j * 32, 212, String(2 ** j), {z: 12, c: 'd'})).join('')
      + K.P(d.map((q, j) => [X(j), Y(q.r)]), 'r', {w: 3}) + K.P(d.map((q, j) => [X(j), Y(q.u)]), 'g', {w: 3}) + K.T(120, 15, 'điểm chấm', {z: 13, c: 'r'}) + K.T(270, 15, 'chất lượng thật', {z: 13, c: 'g'})
      + K.L(x, 24, x, 196, 'o', {w: 2, da: '5 4'}) + K.C(x, Y(p.r), 5, 'r') + K.C(x, Y(p.u), 5, 'g') + K.T(24, 252, 'tỉ lệ lách luật', {a: 'start', z: 13, c: 'd'}) + K.L(170, 248, 340, 248, 'l', {w: 4}) + K.T(352, 252, K.N(100 * 10 ** st.e, 1) + '%', {a: 'start', z: 13, w: 700})
      + h('e', 170 + (st.e + 3) * 85, 248, {c: 'r', r: 9, label: 'Tỉ lệ câu lách luật', val: K.N(100 * 10 ** st.e, 1) + '%'}) + h('n', x, 180, {c: 'o', t: 'N', r: 12, label: 'Số câu sinh ra', val: K.N(p.N, 0)});
  },
  say(st) { const p = this.now(st); return `Với $N=${K.NM(p.N, 0)}$, khả năng trong lô có câu lách luật, và do đó nó được chọn, là khoảng $${K.NM(100 * p.h, p.h < .1 ? 1 : 0)}\\%$. Chất lượng thật trung bình $${K.NM(p.u)}$, còn điểm chấm là $${K.NM(p.r)}$.`; },
  goals: [
    {ask: 'Đặt $N$ ở chỗ chất lượng thật cao nhất.', ok: st => st.n > 1.2 && PLAY.overhunt.now(st).u >= Math.max(...PLAY.overhunt.curve(st.e).map(q => q.u)) - .02, say: 'Bộ chấm vẫn có ích. Nhưng qua đỉnh này, điểm chấm còn lên trong khi chất lượng đi xuống.'},
    {ask: 'Giữ tỉ lệ lách luật từ 1% trở xuống, tìm $N$ để hơn một nửa số lần chọn trúng câu lách luật.', ok: st => st.e <= -2 && PLAY.overhunt.now(st).h > .5, say: 'Lỗi 1% mỗi câu trở thành lỗi quá nửa mỗi lần chọn, vì ta luôn đi tìm câu điểm cao nhất.'},
    {ask: 'Reward model mới chỉ sai 0,1%. Vẫn làm nó chọn trúng câu lách luật quá nửa số lần.', ok: st => st.e <= -3 && PLAY.overhunt.now(st).h > .5, say: 'Lỗi hiếm hơn mười lần thì chỉ cần tìm kỹ hơn mười lần. Con số phải kiểm tra là độ đúng ở đúng mức $N$ bạn sẽ dùng.'}
  ],
  demo: [e => { const d = PLAY.overhunt.curve(-2), j = d.reduce((b, q, i) => q.u > d[b].u ? i : b, 0); e.drag('n', 44 + j * 8, 0); }, e => { e.drag('n', 44 + 7 * 32, 0); }, e => { e.drag('e', 170, 0); e.drag('n', 364, 0); }]
};

}

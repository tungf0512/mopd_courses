{ const K = ANIM_V5.kit;
/* RS3, RS4 · chia lượt thử cho nhiều câu; cắt gộp lời giải cho vừa sức student. Số đồ chơi, giống trong hai lab. */
PLAY.rs3bet = {
  t: 'Chia lượt thử cho bốn câu hỏi',
  hook: 'Bốn câu có độ khó khác nhau, bạn có 32 đồng. Kéo nút cam để đặt số lần thử cho mỗi câu. Hệ thống nộp một câu được bộ chấm nhận: đúng được 1 điểm, sai mất 1 điểm, bỏ trống được 0.',
  S: [.5, .2, .1, .01], B: 32,
  make: () => ({n: [0, 0, 0, 0], strict: false}),
  tween: ['n'],
  cost(st) { return st.strict ? 2 : 1; },
  one(st, i) { const s = this.S[i], f = st.strict ? .002 : .05, g = .9 * s, b = f * (1 - s), any = 1 - (1 - g - b) ** st.n[i], ok = any * g / (g + b); return {ok, bad: any - ok, pt: 2 * ok - any}; },
  info(st) { const q = this.S.map((_, i) => this.one(st, i)); return {q, pt: K.sum(q.map(a => a.pt)), used: K.sum(st.n) * this.cost(st)}; },
  drag: Object.fromEntries([0, 1, 2, 3].map(i => ['n' + i, (st, x, y) => { const p = PLAY.rs3bet, room = Math.floor(p.B / p.cost(st) - K.sum(st.n.map((v, j) => j === i ? 0 : v)) + 1e-9); st.n[i] = Math.round(K.clamp((182 - y) / 8, 0, Math.min(16, Math.max(0, room)))); }])),
  btn: [
    ['strict', st => st.strict ? 'Bộ chấm nhiều test: nhầm 0,2%, 2 đồng mỗi lần' : 'Bộ chấm ít test: nhầm 5%, 1 đồng mỗi lần', st => { st.strict = !st.strict; if (st.strict) st.n = st.n.map(v => Math.floor(v / 2)); }],
    ['zero', 'Rút hết về 0', st => { st.n = [0, 0, 0, 0]; }, st => K.sum(st.n) > 0]
  ],
  draw(st, h) {
    const {q, pt, used} = this.info(st);
    return this.S.map((s, i) => {
      const x = 14 + i * 95, a = q[i], H = 128;
      return K.R(x, 14, 88, 210, 's2', {r: 8, s: 'l'}) + K.T(x + 44, 34, 'đúng ' + K.N(100 * s, 0) + '%', {z: 13, w: 700})
        + K.L(x + 20, 54, x + 20, 182, 'l', {w: 4}) + K.R(x + 38, 54, 40, H, 's3', {r: 0}) + K.R(x + 38, 182 - H * a.ok, 40, H * a.ok, 'g', {r: 0}) + K.R(x + 38, 182 - H * (a.ok + a.bad), 40, H * a.bad, 'r', {r: 0})
        + K.T(x + 21, 213, K.N(st.n[i], 0) + ' lần', {z: 12, c: 'o', w: 700}) + K.T(x + 63, 213, (a.pt > .0005 ? '+' : a.pt < -.0005 ? '−' : '') + K.N(Math.abs(a.pt), 2), {z: 13, w: 700, c: a.pt < -.0005 ? 'r' : 'g'})
        + h('n' + i, x + 20, 182 - 8 * st.n[i], {c: 'o', r: 9, label: `Số lần thử cho câu đúng ${K.N(100 * s, 0)} phần trăm`, val: K.N(st.n[i], 0) + ' lần'});
    }).join('') + K.T(14, 252, `đã tiêu ${K.N(used, 0)}/${this.B} đồng`, {a: 'start', z: 14, c: used > this.B ? 'r' : 'd'}) + K.T(386, 252, 'điểm kỳ vọng ' + K.N(pt, 2), {a: 'end', w: 700, z: 15})
      + K.T(14, 273, 'xanh: nộp đúng · hồng: nộp sai · trống: bỏ', {a: 'start', z: 12, c: 'd'});
  },
  say(st) {
    const {q, pt} = this.info(st);
    if (!K.sum(st.n)) return 'Chưa thử câu nào thì mọi câu đều bỏ trống, được $0$ điểm.';
    if (q[3].pt < -.0005) return `Câu khó nhất đang mất $${K.NM(-q[3].pt, 2)}$ điểm. Câu đúng quá hiếm nên phần lớn thứ được nhận là câu sai, và thử thêm chỉ lỗ thêm.`;
    return st.strict ? `Mỗi lần thử đắt gấp đôi, nhưng phần hồng gần như biến mất. Tổng là $${K.NM(pt, 2)}$ điểm.` : st.n[0] >= 8 ? `Câu dễ đã gần đầy từ lần thứ 7, những lần sau gần như không thêm gì. Tổng là $${K.NM(pt, 2)}$ điểm.` : `Thử thêm thì phần trống hẹp lại, còn tỉ lệ xanh trên hồng của mỗi câu không đổi. Tổng là $${K.NM(pt, 2)}$ điểm.`;
  },
  goals: [
    {ask: 'Kéo nút của câu đúng 10% cho tới khi phần xanh của nó đạt ít nhất $50\\%$.', ok: st => PLAY.rs3bet.one(st, 2).ok >= .5, say: 'Cần khoảng 10 lần với bộ chấm ít test. Để ý phần hồng cũng lớn theo: cứ hai phần xanh thì có một phần hồng.'},
    {ask: 'Giữ bộ chấm ít test và đạt ít nhất $1{,}7$ điểm.', ok: st => !st.strict && PLAY.rs3bet.info(st).pt >= 1.7, say: 'Chia đều 8 lần mỗi câu chỉ được khoảng $1{,}4$. Bạn phải để trống câu khó nhất, và không dồn quá nhiều cho câu dễ.'},
    {ask: 'Bây giờ làm cho câu khó nhất có điểm dương, mà tổng vẫn từ $1{,}9$ trở lên.', ok: st => { const a = PLAY.rs3bet.info(st); return a.q[3].pt > .005 && a.pt >= 1.9; }, say: 'Số lần thử giảm một nửa mà điểm lại cao hơn. Ở câu hiếm đúng, tiền nên đổ vào bộ chấm trước khi đổ vào lượt thử.'}
  ],
  demo: [
    e => e.drag('n2', 0, 182 - 8 * 11),
    e => { e.drag('n0', 0, 182 - 8 * 7); e.drag('n2', 0, 182 - 8 * 12); e.drag('n1', 0, 182 - 8 * 12); },
    e => { e.btn('zero'); e.btn('strict'); [4, 5, 5, 2].forEach((v, i) => e.drag('n' + i, 0, 182 - 8 * v)); }
  ]
};

PLAY.rs4seams = {
  t: 'Cắt lời giải cho vừa sức student',
  hook: 'Lời giải gốc có 12 bước nhỏ. Bấm vào khe giữa hai bước để gộp chúng thành một bước lớn, bấm lần nữa để tách. Bước càng lớn càng dễ hụt; bước nằm ngoài sức nhớ (màu hồng) dễ hỏng hơn.',
  W: [6, 3, 12],
  make: () => ({cut: Array(11).fill(1), w: 6}),
  jump: k => Math.round(100 * Math.exp(-.0202 * k ** 1.645)) / 100,
  parts(st) { const r = [1]; st.cut.forEach(c => { if (c) r.push(1); else r[r.length - 1]++; }); return r; },
  path(st, w) { let p = 1; return this.parts(st).map((k, i) => p *= this.jump(k) * (i >= w ? .8 : 1)); },
  press(st, id) { const i = +id; st.cut = st.cut.map((c, j) => j === i ? 1 - c : c); },
  btn: [
    ['w', st => `Student nhớ ${st.w} bước · đổi`, st => { const W = PLAY.rs4seams.W; st.w = W[(W.indexOf(st.w) + 1) % W.length]; }],
    ['split', 'Tách hết', st => { st.cut = Array(11).fill(1); }, st => st.cut.some(c => !c)],
    ['join', 'Gộp hết', st => { st.cut = Array(11).fill(0); }, st => st.cut.some(c => c)]
  ],
  draw(st, h, zone) {
    const g = this.parts(st), p = this.path(st, st.w), X = i => 20 + i * 30, Y = v => 236 - v * 116, end = p.at(-1); let a = 0, y = Y(1);
    const cells = g.map((k, i) => { const x = X(a), w = 30 * k, c = i >= st.w ? 'r' : 'b', s = K.R(x + 2, 36, w - 4, 38, c, {r: 7, o: .22}) + K.R(x + 2, 36, w - 4, 38, 'n', {r: 7, s: c, sw: 2}) + K.T(x + w / 2, 60, K.N(100 * this.jump(k) * (i >= st.w ? .8 : 1), 0), {z: 13, w: 700}); a += k; return s; }).join('');
    a = 0;
    const stairs = g.map((k, i) => { const x0 = X(a), x1 = X(a + k), y1 = Y(p[i]), s = K.L(x0, y, x1, y1, i >= st.w ? 'r' : 'b', {w: 3.5}) + K.C(x1, y1, 4, i >= st.w ? 'r' : 'b'); a += k; y = y1; return s; }).join('');
    return K.T(20, 24, `${g.length} bước, student nhớ ${st.w} · số trong ô: % đúng của bước`, {a: 'start', z: 13, c: 'd'}) + cells + st.cut.map((c, i) => (c ? '' : K.L(X(i + 1), 80, X(i + 1), 88, 'o', {w: 3})) + zone(i, X(i + 1) - 14, 34, 28, 44, `Khe giữa bước ${i + 1} và ${i + 2}, đang ${c ? 'tách' : 'gộp'}`, {on: !c, r: 6})).join('')
      + K.L(20, Y(0), 380, Y(0), 'd', {w: 1.5}) + K.L(20, Y(.3), 380, Y(.3), 'o', {da: '5 4', w: 1.5}) + K.T(24, Y(.3) + 17, 'chỉ học đáp án: 30%', {a: 'start', z: 12, c: 'o'}) + stairs
      + K.T(20, 264, 'khả năng còn đúng khi đi dọc lời giải', {a: 'start', z: 13, c: 'd'}) + K.T(380, 265, K.N(100 * end, 1) + '%', {a: 'end', w: 700, z: 17, c: end > .3 ? 'g' : 'r'});
  },
  say(st) {
    const g = this.parts(st), end = this.path(st, st.w).at(-1), over = g.length - st.w;
    return over > 0 ? `Có ${over} bước nằm ngoài sức nhớ, mỗi bước bị nhân thêm $0{,}8$. Student tới đích đúng $${K.NM(100 * end, 1)}\\%$ số lần.` : g.length === 1 ? 'Gộp hết thành một bước là bắt student nhảy thẳng tới đáp án. Nó đúng $30\\%$ số lần.' : `Student nhớ hết ${g.length} bước. ${Math.max(...g) > 1 ? `Bước lớn nhất gộp ${Math.max(...g)} bước nhỏ, đúng` : 'Bước nào cũng nhỏ, đúng'} $${K.NM(this.jump(Math.max(...g)), 2)}$. Tới đích đúng $${K.NM(100 * end, 1)}\\%$.`;
  },
  goals: [
    {ask: 'Student nhớ 6 bước. Gộp lời giải sao cho nó tới đích đúng ít nhất $60\\%$.', ok: st => st.w === 6 && PLAY.rs4seams.path(st, 6).at(-1) >= .6, say: 'Bản 12 bước chỉ cho $20{,}6\\%$. Gộp từng đôi thì vừa sức nhớ mà bước nào cũng còn dễ.'},
    {ask: 'Đổi sang student chỉ nhớ 3 bước, và đưa nó lên ít nhất $50\\%$.', ok: st => st.w === 3 && PLAY.rs4seams.path(st, 3).at(-1) >= .5, say: 'Ba bước lớn, chia đều. Bản sáu bước vừa thắng ở student trước nay chỉ còn khoảng $35\\%$.'},
    {ask: 'Tìm một lời giải cho student nhớ 12 bước đúng ít nhất $75\\%$, mà đưa y nguyên cho student nhớ 6 bước thì dưới $30\\%$.', ok: st => st.w === 12 && PLAY.rs4seams.path(st, 12).at(-1) >= .75 && PLAY.rs4seams.path(st, 6).at(-1) < .3, say: 'Cùng một trang giấy: tốt nhất cho người này, thua cả học mỗi đáp án ở người kia. Chất lượng lời giải phải đo cùng với student.'}
  ],
  demo: [
    e => [0, 2, 4, 6, 8, 10].forEach(i => e.press(i)),
    e => { e.btn('w'); e.press(1); e.press(5); e.press(9); },
    e => { e.btn('w'); e.btn('split'); }
  ]
};

}

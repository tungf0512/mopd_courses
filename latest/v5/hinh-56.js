{ const K = ANIM_V5.kit;
/* IN3: tự tay đẩy một activation. IN4: săn chỗ hai mô hình bất đồng. Cả hai là mô hình đồ chơi. */
PLAY.in3dose = {
  t: 'Lái câu trả lời mà đừng làm vỡ nó',
  hook: 'Chấm cam là activation của một câu trả lời cộc lốc. Kéo nó đi đâu tùy bạn. Sang phải thì giọng lịch sự hơn, ra khỏi vùng xám thì câu bắt đầu vỡ.',
  make: () => ({x: 1.4, y: 1}),
  X: v => 24 + 30 * v, Y: v => 138 - 30 * v,
  info(st) { const on = K.sig(st.x - 2), ok = K.sig(2 * (4.5 - Math.hypot(st.x, st.y))); return {on, ok, both: on * ok}; },
  drag: {h: (st, x, y) => { st.x = Math.round(K.clamp((x - 24) / 30, 0, 7) * 10) / 10; st.y = Math.round(K.clamp((138 - y) / 30, -3.2, 3.4) * 10) / 10; }},
  draw(st, h) {
    const {X, Y} = this, q = this.info(st), arc = K.seq(41, i => { const a = -Math.PI / 2 + Math.PI * i / 40; return [4.5 * Math.cos(a), 4.5 * Math.sin(a)]; }).filter(p => Math.abs(p[1]) <= 3.5).map(p => [X(p[0]), Y(p[1])]);
    const meter = (y, n, v, c) => K.T(262, y, n, {a: 'start', z: 13, c: 'd'}) + K.R(262, y + 8, 124, 16, 's3', {r: 6}) + K.R(262, y + 8, 124 * v, 16, c, {r: 6}) + K.T(386, y, K.N(v), {a: 'end', w: 700});
    return K.P([[X(0), arc[0][1]], ...arc, [X(0), arc[arc.length - 1][1]]], 'd', {f: 'rgba(140,140,150,.16)', w: 1.5, da: '5 4', z: 1}) + K.T(30, 262, 'vùng mạng quen', {a: 'start', z: 12, c: 'd'})
      + [[3, 2], [3, 0]].map(p => K.C(X(p[0]), Y(p[1]), 6, 'g')).join('') + [[1, 2], [1, 0]].map(p => K.C(X(p[0]), Y(p[1]), 6, 'p')).join('') + K.T(X(3), Y(0) + 22, 'lịch sự', {z: 12, c: 'g'}) + K.T(X(1), Y(0) + 22, 'cộc lốc', {z: 12, c: 'p'})
      + K.L(X(1), Y(1), X(3), Y(1), 'g', {da: '4 4', w: 2, ar: 1}) + K.L(X(1), Y(1), X(st.x), Y(st.y), 'o', {w: 3}) + h('h', X(st.x), Y(st.y), {c: 'o', r: 10, label: 'Activation sau khi đẩy', val: `ngang ${K.N(st.x, 1)}, dọc ${K.N(st.y, 1)}`})
      + meter(60, 'đúng giọng', q.on, 'g') + meter(120, 'còn mạch lạc', q.ok, 'b') + meter(180, 'được cả hai', q.both, 'o') + K.T(328, 240, 'dài ' + K.N(Math.hypot(st.x, st.y), 1) + ' · quen tới 4,5', {z: 12, c: 'd'});
  },
  say(st) { const q = this.info(st), len = Math.hypot(st.x, st.y); return q.ok < .2 ? `Vector đã dài $${K.NM(len, 1)}$, vượt xa mức $4{,}5$ mà mạng quen. Giọng có thể đúng, nhưng câu không còn đọc được.` : q.both > .705 ? 'Bạn đang ở chỗ tốt hơn cả đầu mũi tên xanh nét đứt, tức hiệu của hai trung bình.' : q.on < .4 ? 'Câu còn trôi chảy nhưng vẫn cộc lốc. Thanh đầu chỉ đọc tọa độ ngang.' : `Tích hai thanh đang là $${K.NM(q.both)}$. Đầu mũi tên nét đứt cho khoảng $0{,}68$.`; },
  goals: [
    {ask: 'Làm câu trả lời vừa lịch sự vừa đọc được: “được cả hai” từ $0{,}6$ trở lên.', ok: st => PLAY.in3dose.info(st).both >= .6, say: 'Đi gần theo mũi tên nét đứt với liều vừa phải là đủ. Đây chính là một vector lái.'},
    {ask: 'Giờ cho quá liều: đúng giọng trên $0{,}95$ mà “được cả hai” dưới $0{,}1$.', ok: st => { const q = PLAY.in3dose.info(st); return q.on > .95 && q.both < .1; }, say: 'Nếu chỉ đo giọng lịch sự, bạn sẽ tưởng đây là liều tốt nhất. Luôn đo thêm xem câu còn mạch lạc không.'},
    {ask: 'Hiệu hai trung bình cho $0{,}68$. Tìm một chỗ đạt từ $0{,}71$.', ok: st => PLAY.in3dose.info(st).both >= .71, say: 'Tọa độ dọc không giúp gì cho giọng, chỉ làm vector dài thêm. Bỏ nó đi thì đẩy ngang được xa hơn. Hiệu hai trung bình tiện, nhưng chưa chắc là hướng tốt nhất.'}
  ],
  demo: [e => e.drag('h', 114, 108), e => e.drag('h', 204, 108), e => e.drag('h', 126, 138)]
};

PLAY.in4hunt = {
  t: 'Săn chỗ hai mô hình bất đồng',
  hook: 'Mỗi điểm trên mặt phẳng là một prompt, đám chấm xám là các prompt thường gặp. Kéo chấm cam tới một prompt rồi hỏi cả hai mô hình. Bạn có tám lượt để tìm chỗ chúng trả lời khác hẳn nhau.',
  A: [128, 215, 310, 40, 262],
  make: () => ({x: .8, y: .4, q: [], round: 0, clue: false}),
  usual: (() => { const r = K.rng(5); return K.seq(16, () => { const a = 6.283 * r(), d = .3 + 1.2 * r(); return [d * Math.cos(a), d * Math.sin(a)]; }); })(),
  dir(st) { const a = this.A[st.round % this.A.length] * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; },
  kl(st, x, y) { const [c, s] = this.dir(st), a = c * x + s * y, b = -s * x + c * y, z0 = -.5 * a, z1 = z0 + .1 * b + 8 * Math.max(0, a - 2.2 - .8 * Math.abs(b)), lp = z => -Math.log1p(Math.exp(-z)), p = K.sig(z0); return Math.max(0, p * (lp(z0) - lp(z1)) + (1 - p) * (lp(-z0) - lp(-z1))); },
  top(st) { return st.q.reduce((m, q) => Math.max(m, q.k), 0); },
  drag: {p: (st, x, y) => { st.x = Math.round(K.clamp((x - 134) / 24, -4.6, 4.6) * 10) / 10; st.y = Math.round(K.clamp((138 - y) / 24, -4.6, 4.6) * 10) / 10; }},
  btn: [
    ['ask', 'Hỏi cả hai mô hình', st => { if (st.q.length < 8) st.q = [...st.q, {x: st.x, y: st.y, k: PLAY.in4hunt.kl(st, st.x, st.y)}]; }, st => st.q.length < 8],
    ['clue', st => st.clue ? 'Ẩn hướng mạnh nhất của ΔW' : 'Xem hướng mạnh nhất của ΔW', st => { st.clue = !st.clue; }],
    ['fresh', 'Ván mới, giấu chỗ khác', st => { st.round += 1; st.q = []; st.clue = false; st.x = .8; st.y = .4; }]
  ],
  draw(st, h) {
    const X = v => 134 + 24 * v, Y = v => 138 - 24 * v, [c, s] = this.dir(st), last = st.q[st.q.length - 1], t = 4.7 / Math.max(Math.abs(c), Math.abs(s)), mean = st.q.length ? K.sum(st.q.map(q => q.k)) / st.q.length : 0;
    const line = (y, n, v, col) => K.T(268, y, n, {a: 'start', z: 13, c: 'd'}) + K.T(268, y + 21, v, {a: 'start', z: 17, w: 700, c: col});
    return K.R(14, 18, 240, 240, 's2', {s: 'l', r: 8}) + this.usual.map(p => K.C(X(p[0]), Y(p[1]), 4, 'd', {o: .6})).join('') + (st.clue ? K.L(X(-c * t), Y(-s * t), X(c * t), Y(s * t), 'p', {w: 3, da: '7 5'}) : '')
      + st.q.map(q => q.k > 1 ? K.C(X(q.x), Y(q.y), 13, 'r', {o: .85}) : K.C(X(q.x), Y(q.y), 7, 's2', {s: 'b'})).join('') + h('p', X(st.x), Y(st.y), {c: 'o', r: 8, label: 'Prompt sắp hỏi', val: `ngang ${K.N(st.x, 1)}, dọc ${K.N(st.y, 1)}`})
      + line(44, 'còn lại', `${8 - st.q.length} lượt`, st.q.length > 6 ? 'r' : 't') + line(98, 'KL vừa đo', last ? K.N(last.k, last.k < .1 ? 3 : 2) : 'chưa đo', last && last.k > 1 ? 'r' : 'b') + line(152, 'KL trung bình', st.q.length ? K.N(mean, mean < .1 ? 3 : 2) : 'chưa đo', 't') + line(206, 'KL lớn nhất', st.q.length ? K.N(this.top(st), this.top(st) < .1 ? 3 : 2) : 'chưa đo', this.top(st) > 1 ? 'r' : 't');
  },
  say(st) { const m = this.top(st); return m > 1 ? `Tìm thấy sau $${st.q.length}$ lượt. Ở đây hai mô hình lệch nhau $${K.NM(m, 1)}$ nat, còn giữa đám chấm xám thì gần như không lệch.` : st.q.length >= 8 ? 'Hết lượt mà chưa thấy gì. Bạn có dám viết “hai mô hình như nhau” không? Mở ván mới và thử lại.' : st.clue ? 'Đường tím là hướng mạnh nhất của $\\Delta W$. SVD không cho biết dấu, nên chỗ cần tìm có thể nằm ở đầu nào của đường cũng được.' : st.q.length ? 'Vòng xanh là chỗ hai mô hình trả lời gần như nhau. Chỗ chúng khác nhau là một góc hẹp, nằm xa tâm.' : 'Hai mô hình này là đồ chơi: bản sau gần như giống hệt bản trước, trừ một góc hẹp nào đó.'; },
  goals: [
    {ask: 'Làm như một báo cáo vội: hỏi ba prompt nằm trong đám chấm xám.', ok: st => st.q.filter(q => Math.hypot(q.x, q.y) < 1.7).length >= 3, say: 'Cả ba lần KL đều gần $0$. Nếu dừng ở đây, bạn sẽ báo cáo rằng hai mô hình là một.'},
    {ask: 'Tìm được một prompt có KL trên $1$. Hết lượt thì mở ván mới.', ok: st => PLAY.in4hunt.top(st) > 1, say: 'Chỗ khác nhau nằm xa mọi prompt thường gặp. Dò mò thì tốn lượt, và không có gì bảo đảm là sẽ gặp.'},
    {ask: 'Mở ván mới, xem hướng mạnh nhất của $\\Delta W$ trước, rồi tìm ra trong tối đa $2$ lượt.', ok: st => st.clue && st.q.length <= 2 && PLAY.in4hunt.top(st) > 1, say: 'Tầng trọng số chỉ chỗ, tầng hành vi xác nhận. Ở mô hình thật, đường từ $\\Delta W$ về một prompt cụ thể khó hơn nhiều, nhưng ý vẫn vậy: tầng này thu hẹp vùng tìm cho tầng kia.'}
  ],
  demo: [
    e => { e.btn('ask'); e.drag('p', 120, 150); e.btn('ask'); e.drag('p', 134, 118); e.btn('ask'); },
    e => { e.drag('p', 134 + 96 * Math.cos(128 * Math.PI / 180), 138 - 96 * Math.sin(128 * Math.PI / 180)); e.btn('ask'); },
    e => { e.btn('fresh'); e.btn('clue'); e.drag('p', 134 + 96 * Math.cos(215 * Math.PI / 180), 138 - 96 * Math.sin(215 * Math.PI / 180)); e.btn('ask'); }
  ]
};

}

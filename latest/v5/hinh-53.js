{ const K = ANIM_V5.kit;
/* Học gì từ teacher: phần đã đổi, khác bộ từ vựng, cắt bớt token, chia công trong một đội. */
const rail = (h, id, y, name, u, val, o = {}) => K.L(140, y, 320, y, 'l', {w: 4}) + K.T(122, y + 5, name, {a: 'end', z: 13, c: 'd'}) + K.T(340, y + 5, val, {a: 'start', w: 700}) + h(id, 140 + 180 * u, y, {c: o.c || 'p', r: 9, label: o.label || name, val});
const railAt = x => K.clamp((x - 140) / 180, 0, 1);

PLAY.shiftchef = {
  t: 'Chép cả đầu bếp, hay chỉ chép món mới?',
  hook: 'Trước khi đi học nghề, đầu bếp đã nghiện món quen (vạch trắng là thói quen cũ). Kéo ba cột để đặt sở thích hiện nay của anh ta. Bên phải là thực đơn student sẽ học theo hai cách: chép nguyên, hoặc chỉ chép phần đã đổi.',
  B: [2, 0, 0], F: [0, 2, 0], M: ['quen', 'mới', 'khác'],
  make: () => ({t: [2, 0, 0], bad: false}),
  tween: ['t'],
  both(st) { const g = st.bad ? this.F : this.B; return {end: K.soft(st.t), shift: K.soft(st.t.map((v, i) => v - g[i])), d: st.t.map((v, i) => v - g[i])}; },
  drag: Object.fromEntries([0, 1, 2].map(i => ['t' + i, (st, x, y) => { st.t[i] = Math.round(K.clamp((170 - y) / 26, -1, 5) * 10) / 10; }])),
  btn: [['bad', st => st.bad ? 'Đang trừ nhầm thói quen của người khác' : 'Đang trừ đúng thói quen của anh ta', st => { st.bad = !st.bad; }]],
  draw(st, h) {
    const Y = v => 170 - v * 26, X = i => 40 + i * 52, q = this.both(st), g = st.bad ? this.F : this.B, bars = (x, p, n, c) => K.T(x + 45, 40, n, {z: 13, c, w: 700}) + K.L(x - 4, 190, x + 94, 190, 'd', {w: 1.5}) + p.map((v, i) => { const H = v * 118; return K.R(x + i * 31, 190 - H, 26, H, i === 1 ? 'o' : c, {r: 4, o: i === 1 ? 1 : .55}) + K.T(x + 13 + i * 31, 184 - H, K.N(v * 100, 0) + '%', {z: 12, w: 700}) + K.T(x + 13 + i * 31, 207, this.M[i], {z: 12, c: i === 1 ? 'o' : 'd'}); }).join('');
    return K.T(92, 22, 'sở thích (logit)', {z: 13, c: 'd'}) + K.L(16, Y(0), 168, Y(0), 'd', {w: 1.5}) + st.t.map((v, i) => K.R(X(i) - 13, Math.min(Y(0), Y(v)), 26, Math.max(1, Math.abs(v) * 26), i === 1 ? 'o' : 'b', {r: 3, o: .45}) + K.L(X(i) - 19, Y(g[i]), X(i) + 19, Y(g[i]), st.bad ? 'r' : 't', {w: 3}) + K.T(X(i), 222, this.M[i], {z: 13, c: i === 1 ? 'o' : 'd'}) + h('t' + i, X(i), Y(v), {c: i === 1 ? 'o' : 'b', r: 9, label: `Sở thích món ${this.M[i]}`, val: K.N(v, 1)})).join('')
      + K.L(180, 30, 180, 226, 'l', {w: 1.5}) + bars(192, q.end, 'chép nguyên', 'b') + bars(298, q.shift, 'chép phần đổi', 'g')
      + K.T(200, 250, 'phần đã đổi: ' + q.d.map(v => (v > 0 ? '+' : v < 0 ? '−' : '') + K.N(Math.abs(v), 1)).join(' · '), {w: 700, c: 'g'}) + K.T(200, 272, 'student ban đầu thích ba món như nhau', {z: 13, c: 'd'});
  },
  say(st) { const q = this.both(st), s = Math.max(...q.d) - Math.min(...q.d); return st.bad ? 'Vạch hồng là thói quen của một người khác. Trừ nhầm người thì “phần đã đổi” gồm cả chuyện hai người vốn khác nhau.' : s < .05 ? 'Ba phần đổi bằng nhau thì không món nào được ưu tiên hơn. Student giữ nguyên.' : `Chỉ chênh lệch giữa các phần đổi mới có tác dụng. Ở đây chỗ rộng nhất là $${K.NM(s, 1)}$, tức tỉ lệ giữa hai món ấy đổi $${K.NM(Math.exp(s), 1)}$ lần.`; },
  goals: [
    {ask: 'Cho đầu bếp học được món mới: “chép phần đổi” đưa món mới lên trên 50%, còn “chép nguyên” vẫn chuộng món quen nhất.', ok: st => { const q = PLAY.shiftchef.both(st); return !st.bad && q.shift[1] > .5 && q.end[0] > q.end[1]; }, say: 'Cùng một đầu bếp, hai bài học khác nhau. Chép nguyên thì mang về cả tật cũ; chép phần đổi thì chỉ lấy điều khóa học thêm vào.'},
    {ask: 'Làm cả ba phần đổi đều từ $1{,}5$ trở lên mà thực đơn “chép phần đổi” vẫn chia đều ba món.', ok: st => { const q = PLAY.shiftchef.both(st); return !st.bad && q.d.every(v => v >= 1.49) && q.shift.every(v => Math.abs(v - 1 / 3) < .03); }, say: 'Đổi rất nhiều mà không dạy được gì. Cộng cùng một số vào mọi logit thì softmax không đổi.'},
    {ask: 'Đặt lại đầu bếp gần thói quen cũ (quen khoảng 2, hai món kia gần 0), rồi trừ nhầm người. Món nào bật lên?', ok: st => { const q = PLAY.shiftchef.both(st); return st.bad && Math.abs(st.t[0] - 2) <= .3 && Math.abs(st.t[1]) <= .3 && Math.abs(st.t[2]) <= .3 && q.shift[0] > .75; }, say: 'Đầu bếp chẳng học được gì mới, vậy mà student bị dạy phải mê món quen. Vì thế phải lưu đúng mô hình gốc của từng teacher.'}
  ],
  demo: [e => e.drag('t1', 0, 170 - 1.6 * 26), e => { [4, 2, 2].forEach((v, i) => e.drag('t' + i, 0, 170 - v * 26)); }, e => { [2, 0, 0].forEach((v, i) => e.drag('t' + i, 0, 170 - v * 26)); e.btn('bad'); }]
};

PLAY.arcpaths = {
  t: 'Một chữ “able”, bao nhiêu cách viết?',
  hook: 'Teacher có thể viết “able” bằng một token, hoặc ghép từ nhiều mảnh. Mỗi mảnh ghi sẵn xác suất teacher chọn nó khi đang ở đó. Từ bên trái, bấm các mảnh nối nhau tới hết chữ để gom một cách viết.',
  E: [['able', 0, 4, .12], ['ab', 0, 2, .3], ['a', 0, 1, .2], ['ble', 1, 4, .4], ['b', 1, 2, .3], ['le', 2, 4, .5], ['l', 2, 3, .2], ['e', 3, 4, .6]],
  at: [[200, 40], [112, 84], [80, 128], [240, 76], [160, 128], [280, 176], [240, 128], [320, 128]],
  make: () => ({pos: 0, cur: [], got: [], last: null}),
  prob(p) { return p.reduce((a, i) => a * this.E[i][3], 1); },
  total(st) { return K.sum(st.got.map(p => this.prob(p))); },
  press(st, id) { const i = +id, [, a, b] = PLAY.arcpaths.E[i]; if (a !== st.pos) return; st.cur = [...st.cur, i]; st.pos = b; if (b === 4) { st.last = st.cur; if (!st.got.some(p => p.join() === st.cur.join())) st.got.push(st.cur); st.cur = []; st.pos = 0; } },
  btn: [['undo', 'Bỏ đoạn đang ghép', st => { st.cur = []; st.pos = 0; }, st => st.cur.length > 0]],
  draw(st, h, zone) {
    const X = i => 40 + 80 * i, Y = 128, tot = this.total(st); let x = 40;
    const arc = (a, b, y) => { const p = [[X(a), Y], [X(b), Y]], k = 2 * y - Y; return K.P(K.seq(25, i => { const u = i / 24; return [K.mix(p[0][0], p[1][0], u), (1 - u) ** 2 * Y + 2 * u * (1 - u) * k + u * u * Y]; }), 'l', {z: 1, w: 2}); };
    return arc(0, 4, 40) + arc(0, 2, 84) + arc(1, 4, 76) + arc(2, 4, 176) + K.L(40, Y, 360, Y, 'l', {w: 2}) + K.seq(5, i => K.C(X(i), Y, i === st.pos ? 9 : 6, i === st.pos ? 'o' : 'd')).join('')
      + this.E.map(([s, a, , p], i) => { const [cx, cy] = this.at[i], on = st.cur.includes(i), ok = a === st.pos, w = s.length > 1 ? 74 : 40, H = s.length > 1 ? 28 : 40; return K.R(cx - w / 2, cy - H / 2, w, H, on ? 'o' : 's3', {r: 8, s: ok ? 'b' : 'l', sw: ok ? 2.5 : 1.5}) + (s.length > 1 ? K.T(cx, cy + 5, `${s} ${K.N(p)}`, {z: 13, w: 700, c: on ? 's2' : ok ? 't' : 'd'}) : K.T(cx, cy - 2, s, {z: 14, w: 700, c: on ? 's2' : ok ? 't' : 'd'}) + K.T(cx, cy + 14, K.N(p), {z: 12, c: on ? 's2' : 'd'})) + zone(i, cx - w / 2, cy - H / 2, w, H, `Mảnh ${s}, xác suất ${K.N(p)}${ok ? '' : ', chưa tới lượt'}`, {on, r: 8}); }).join('')
      + K.R(40, 216, 320, 18, 's3', {r: 4}) + st.got.map((p, i) => { const w = this.prob(p) / .45 * 320, z = K.R(x, 216, w, 18, 'bogpry'[i] === 'y' ? 'd' : 'bogprd'[i], {r: 2}); x += w; return z; }).join('') + K.T(200, 206, st.last ? st.last.map(i => this.E[i][0]).join(' + ') + ' = ' + K.N(this.prob(st.last), 4) : 'chưa gom cách nào', {z: 13, c: 'd'}) + K.T(200, 262, `${st.got.length} cách · tổng ${K.N(tot, 4)}`, {w: 700});
  },
  say(st) { return st.got.length === 6 ? 'Đủ sáu cách. Xác suất teacher viết ra bốn chữ cái “able” là tổng của cả sáu, $0{,}4232$.' : st.cur.length ? `Đang ghép tới “${st.cur.map(i => this.E[i][0]).join('')}”, xác suất tới đây là $${K.NM(this.prob(st.cur), 3)}$. Chỉ các mảnh viền xanh mới nối tiếp được.` : 'Mỗi cách viết là một tích các mảnh. Các cách khác nhau thì cộng lại, vì teacher chỉ đi theo một cách mỗi lần.'; },
  goals: [
    {ask: 'Gom cách ngắn nhất: viết “able” bằng một token.', ok: st => st.got.some(p => p.length === 1), say: 'Được $0{,}12$. Nhiều bản cài đặt dừng ở đây và tưởng đó là xác suất của cả chữ.'},
    {ask: 'Tìm một cách viết có xác suất cao hơn thế.', ok: st => st.got.some(p => PLAY.arcpaths.prob(p) > .121), say: 'Ghép ab với le được $0{,}15$. Cách tokenizer hay chọn chưa chắc là cách teacher thích nhất.'},
    {ask: 'Gom đủ mọi cách viết. Tổng phải vượt $0{,}42$.', ok: st => PLAY.arcpaths.total(st) > .42, say: 'Tổng $0{,}4232$, gấp hơn ba lần con số một token. Muốn so hai bộ từ vựng trên cùng một chuỗi chữ thì phải cộng hết các cách.'}
  ],
  demo: [e => e.press(0), e => { e.press(1); e.press(5); }, e => { [[1, 6, 7], [2, 3], [2, 4, 5], [2, 4, 6, 7]].forEach(p => p.forEach(i => e.press(i))); }]
};

PLAY.keeptokens = {
  t: 'Giữ 98% teacher mà vẫn mù đúng một chỗ',
  hook: 'Student rất thích gọi tool, còn teacher gần như không bao giờ gọi. Để tiết kiệm, bạn chỉ được giữ tối đa 3 trong 6 token. Bấm cột để giữ hoặc bỏ, và xem token tool còn bị kéo xuống mạnh cỡ nào.',
  q: [.72, .2, .06, .0195, .0004, .0001], p: [.3, .12, .05, .03, .45, .05], M: ['là', 'thì', 'có', 'vì', 'tool', 'xin'],
  make: () => ({S: [0], both: true}),
  info(st) { const on = i => st.S.includes(i), mq = K.sum(st.S.map(i => this.q[i])), mp = K.sum(st.S.map(i => this.p[i])), q = on(4) ? this.q[4] / mq : 0; return {mq, f: !st.S.length ? 0 : st.both ? on(4) ? this.p[4] / mp - q : 0 : this.p[4] - q}; },
  press(st, id) { const i = +id; if (st.S.includes(i)) st.S = st.S.filter(v => v !== i); else if (st.S.length < 3) st.S = [...st.S, i]; },
  btn: [['both', st => st.both ? 'Mã: chia lại cả teacher lẫn student' : 'Mã: chỉ chia lại teacher', st => { st.both = !st.both; }]],
  draw(st, h, zone) {
    const {mq, f} = this.info(st), Y = v => 178 - 135 * v / .75;
    return K.T(20, 24, 'teacher', {a: 'start', z: 13, c: 'b', w: 700}) + K.T(84, 24, 'student', {a: 'start', z: 13, c: 'o', w: 700}) + K.T(384, 24, `giữ ${st.S.length}/3 token`, {a: 'end', z: 13, c: 'd'}) + K.L(16, 178, 384, 178, 'd', {w: 1.5}) + this.q.map((q, i) => { const x = 18 + i * 62, on = st.S.includes(i); return K.R(x, 34, 56, 168, on ? 's3' : 's2', {r: 8, s: on ? 'g' : 'l', sw: on ? 2.5 : 1.5}) + K.R(x + 7, Y(q), 19, Math.max(1.5, 178 - Y(q)), 'b', {r: 2, o: on ? 1 : .35}) + K.R(x + 30, Y(this.p[i]), 19, 178 - Y(this.p[i]), 'o', {r: 2, o: on || !st.both ? 1 : .35}) + K.T(x + 28, 196, this.M[i], {w: 700, z: 14, c: i === 4 ? 'r' : 't'}) + zone(i, x, 34, 56, 168, `Token ${this.M[i]}, teacher ${K.N(q * 100)} phần trăm, student ${K.N(this.p[i] * 100)} phần trăm`, {on, r: 8}); }).join('')
      + (f > .005 ? K.L(294, 48, 294, 48 + 85 * f, 'r', {ar: 1, w: 3}) : '') + K.T(20, 228, 'giữ được của teacher', {a: 'start', z: 13, c: 'd'}) + K.R(170, 217, 150, 13, 's3', {r: 6}) + K.R(170, 217, 150 * mq, 13, 'b', {r: 6}) + K.T(384, 229, K.N(mq * 100, 1) + '%', {a: 'end', w: 700, c: 'b'})
      + K.T(20, 260, 'lực kéo tool xuống', {a: 'start', z: 13, c: 'd'}) + K.R(170, 249, 150, 13, 's3', {r: 6}) + K.R(170, 249, 150 * K.clamp(f / .6, 0, 1), 13, 'r', {r: 6}) + K.T(384, 261, K.N(f, 3), {a: 'end', w: 700, c: 'r'});
  },
  say(st) { const on = st.S.includes(4); return !st.S.length ? 'Chưa giữ token nào thì chưa có gì để học.' : st.both ? on ? 'Tool đã nằm trong nhóm được so. Teacher cho nó gần 0, student cho nhiều, nên nó bị kéo xuống.' : 'Tool nằm ngoài nhóm, mà cả hai bên đều được chia lại trong nhóm. Với loss này, tool coi như không tồn tại.' : 'Student vẫn dùng softmax trên cả sáu token. Kéo token khác lên thì tool phải xuống, dù nó không được giữ.'; },
  goals: [
    {ask: 'Giữ được ít nhất 97% xác suất của teacher mà lực trên tool vẫn bằng 0.', ok: st => { const v = PLAY.keeptokens.info(st); return v.mq >= .97 && v.f === 0; }, say: 'Con số 98% rất yên tâm, còn thói quen gọi tool thì không ai sửa. Phần bị bỏ lại là phần bạn cần dạy nhất.'},
    {ask: 'Giữ nguyên đoạn mã ấy. Chọn lại ba token để tool bị kéo xuống ít nhất $0{,}3$.', ok: st => st.both && PLAY.keeptokens.info(st).f >= .3, say: 'Bạn thêm một token vì student hay chọn nó. Teacher cho nó gần bằng 0, và chính con số gần 0 đó là bài học.'},
    {ask: 'Bỏ tool ra khỏi nhóm giữ. Tìm cách khác để lực trên tool vẫn trên $0{,}4$.', ok: st => !st.S.includes(4) && PLAY.keeptokens.info(st).f > .4, say: 'Cùng gọi là top-k, hai đoạn mã cho lực $0$ và $0{,}45$. Đọc bài báo xong hãy mở mã xem ai được chia lại.'}
  ],
  demo: [e => { e.press(1); e.press(2); }, e => { e.press(2); e.press(4); }, e => { e.press(4); e.press(2); e.btn('both'); }]
};

PLAY.teamcredit = {
  t: 'Điểm chung của đội, ai được dạy?',
  hook: 'Hai agent dùng chung một policy. Đội chỉ được 1 điểm khi cả hai cùng làm đúng. Bốn cột là bốn chuyện có thể xảy ra, mũi tên là lực đẩy từng người về phía làm (lên) hay bỏ (xuống). Đổi mốc so sánh rồi xem ai được dạy.',
  C: [[1, 1], [1, 0], [0, 1], [0, 0]], B: ['không có mốc', 'nếu tôi làm khác đi', 'việc bạn kia đã làm'],
  make: () => ({p: .5, b: 0, copy: false}),
  tween: ['p'],
  info(st) { const p = st.p, rows = this.C.map(([a, b]) => { const pr = st.copy ? a === b ? a ? p : 1 - p : 0 : (a ? p : 1 - p) * (b ? p : 1 - p), R = st.copy ? a * b : a * b, m = o => st.b === 0 ? 0 : st.b === 1 ? p * o : o; return {a, b, pr, R, gA: (R - m(b)) * (a - p), gB: st.copy ? 0 : (R - m(a)) * (b - p)}; }), mean = K.sum(rows.map(r => r.pr * (r.gA + r.gB))); return {rows, mean, sd: K.sum(rows.map(r => r.pr * (r.gA + r.gB - mean) ** 2)), real: st.copy ? p * (1 - p) : 2 * p * p * (1 - p)}; },
  drag: {p: (st, x) => { st.p = Math.round((.05 + .9 * railAt(x)) * 20) / 20; }},
  btn: [['b', st => 'Mốc: ' + PLAY.teamcredit.B[st.b], st => { st.b = (st.b + 1) % 3; }], ['copy', st => st.copy ? 'B đang chép y hệt A' : 'B đang tự quyết', st => { st.copy = !st.copy; }]],
  draw(st, h) {
    const q = this.info(st), arrow = (x, v, c) => Math.abs(v) < .005 ? K.C(x, 122, 3.5, 'd') : K.L(x, 122, x, 122 - Math.sign(v) * (8 + 40 * Math.abs(v)), c, {ar: 1, w: 3});
    return q.rows.map((r, i) => { const x = 14 + i * 94, o = r.pr > .0005 ? 1 : .2; return K.R(x, 12, 88, 184, 's3', {r: 8, o: o * .9}) + (o < 1 ? K.T(x + 44, 100, 'không xảy ra', {z: 12, c: 'd'}) : K.C(x + 26, 34, 13, r.a ? 'b' : 's2', {s: 'b'}) + K.T(x + 26, 39, 'A', {w: 700, z: 13, c: r.a ? 's2' : 'b'}) + K.C(x + 62, 34, 13, r.b ? 'o' : 's2', {s: 'o'}) + K.T(x + 62, 39, 'B', {w: 700, z: 13, c: r.b ? 's2' : 'o'}) + K.T(x + 44, 64, r.R + ' điểm', {z: 13, w: 700, c: r.R ? 'g' : 'd'}) + K.L(x + 8, 122, x + 80, 122, 'l', {w: 1.5}) + arrow(x + 26, r.gA, 'b') + (st.copy ? '' : arrow(x + 62, r.gB, 'o')) + K.T(x + 44, 189, K.pc(r.pr) + ' số lần', {z: 12, c: 'd'})); }).join('')
      + rail(h, 'p', 219, 'hay làm đúng', (st.p - .05) / .9, K.pc(st.p), {label: 'Xác suất mỗi người làm đúng'}) + K.T(16, 262, 'lời dạy trung bình ' + K.N(q.mean, 3), {a: 'start', z: 13, w: 700, c: Math.abs(q.mean - q.real) < .002 ? 'g' : 'r'}) + K.T(222, 262, 'cần ' + K.N(q.real, 3), {z: 13, c: 'd'}) + K.T(384, 262, 'phương sai ' + K.N(q.sd, 3), {a: 'end', z: 13, w: 700, c: 'p'});
  },
  say(st) { const q = this.info(st); return st.copy && st.b === 2 ? 'B chép A nên điểm của đội luôn bằng việc B đã làm. Trừ đi là hết sạch, lần nào cũng 0.' : st.copy ? 'Vòng tròn đậm là có làm. B chép A nên chỉ còn hai chuyện có thể xảy ra, và chỉ A đang quyết định.' : st.b ? 'Vòng tròn đậm là có làm. Bạn kia không làm thì tôi làm gì cũng vậy, nên không ai đẩy tôi. Bạn kia đã làm mà tôi bỏ, đó là lúc tôi được nhắc.' : `Vòng tròn đậm là có làm. Chỉ lần được điểm mới dạy được gì, tức $${K.NM(100 * st.p * st.p, 0)}\\%$ số lần. Các lần thua im lặng.`; },
  goals: [
    {ask: 'Giữ mức $50\\%$. Đổi mốc sao cho các lần thua cũng dạy được, và phương sai xuống dưới $0{,}05$.', ok: st => st.p === .5 && !st.copy && PLAY.teamcredit.info(st).sd < .05, say: 'Lời dạy trung bình vẫn $0{,}25$, phương sai từ $0{,}188$ còn $0{,}031$. Lần thua giờ nhắc đúng người đã bỏ lỡ.'},
    {ask: 'Mốc “nếu tôi làm khác đi” có luôn bớt nhiễu không? Tìm mức làm đúng mà phương sai của nó trên $0{,}09$.', ok: st => st.b === 1 && !st.copy && PLAY.teamcredit.info(st).sd > .09, say: 'Khi cả hai gần như luôn làm đúng, một lần lỡ tay kéo theo một cú đẩy rất mạnh. Không có mốc thì phương sai ở đó chỉ khoảng $0{,}006$.'},
    {ask: 'Cho B chép A. Tìm mốc làm đội ngừng học: lời dạy trung bình về $0$ dù cần khác $0$.', ok: st => st.copy && Math.abs(PLAY.teamcredit.info(st).mean) < 1e-9 && PLAY.teamcredit.info(st).real > .04, say: 'Mốc này nghe rất hợp lý, nhưng nó chứa luôn quyết định của A. Mốc của ai thì không được phụ thuộc vào việc người ấy vừa làm.'}
  ],
  demo: [e => e.btn('b'), e => e.drag('p', 310, 0), e => { e.btn('b'); e.btn('copy'); }]
};

}

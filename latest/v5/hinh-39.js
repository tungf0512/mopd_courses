{ const K = ANIM_V5.kit;
/* Đọc bằng chứng của mô hình thật: chọn teacher, tách công, tin một chênh lệch, cắt tỉ số, dự báo trần. */
PLAY.pins = {
  t: 'Mời bản cũ nào về dạy lại?',
  hook: 'Một mô hình học toán, rồi code, rồi chỉ dẫn, học sau thì mòn trước. Trên mỗi đường điểm có một chiếc ghim: kéo nó tới checkpoint bạn muốn mời về dạy lại kỹ năng đó. Phục hồi lấy lại 80% khoảng cách.',
  N: ['toán', 'code', 'chỉ dẫn'], col: ['b', 'g', 'o'], S: [[60, 75, 70, 66], [50, 52, 68, 64], [55, 54, 50, 72]],
  make: () => ({a: [0, 0, 0]}),
  at(i, t) { const k = Math.min(2, Math.floor(t)); return K.mix(this.S[i][k], this.S[i][k + 1], t - k); },
  end(st, i) { const n = this.S[i][3]; return n + .8 * (this.at(i, st.a[i]) - n); },
  drag: Object.fromEntries([0, 1, 2].map(i => ['p' + i, (st, x) => { const t = K.clamp((x - 50) / 106, 0, 3), r = Math.round(t); st.a[i] = Math.abs(t - r) < .07 ? r : t; }])),
  draw(st, h) {
    const X = t => 50 + t * 106, Y = v => 188 - (v - 48) * 5.6;
    return K.seq(3, i => K.R(X(i), 22, 106, 166, i % 2 ? 's2' : 's3', {r: 0, o: .6}) + K.T(X(i) + 53, 206, 'học ' + this.N[i], {z: 13, c: 'd'})).join('') + K.L(50, 188, 368, 188, 'd', {w: 1.5})
      + this.S.map((s, i) => K.P(s.map((v, k) => [X(k), Y(v)]), this.col[i], {w: 3})).join('') + [50, 60, 70].map(v => K.T(30, Y(v) + 4, v, {a: 'end', z: 12, c: 'd'})).join('')
      + this.N.map((n, i) => { const x = 74 + i * 126, e = this.end(st, i), d = e - this.S[i][3]; return K.T(x, 232, n, {z: 13, c: this.col[i], w: 700}) + K.T(x, 254, `${this.S[i][3]} → ${K.N(e, 1)}`, {w: 700, z: 16, c: d > .05 ? 'g' : d < -.05 ? 'r' : 't'}); }).join('')
      + K.seq(3, i => h('p' + i, X(st.a[i]), Y(this.at(i, st.a[i])), {c: this.col[i], r: 9, label: 'Teacher cho ' + this.N[i], val: `checkpoint ${K.N(st.a[i], 1)}, điểm ${K.N(this.at(i, st.a[i]), 1)}`})).join('');
  },
  say(st) { const e = K.seq(3, i => this.end(st, i)), low = e.findIndex((v, i) => v < this.S[i][3] - .05); return low >= 0 ? `Teacher ${this.N[low]} bạn chọn còn kém mô hình hiện tại, nên bước phục hồi kéo kỹ năng này xuống còn $${K.NM(e[low], 1)}$.` : `Sau phục hồi, trung bình ba kỹ năng là $${K.NM(K.sum(e) / 3, 1)}$. Lúc chưa phục hồi là $67{,}3$.`; },
  goals: [
    {ask: 'Kéo ghim toán để điểm toán sau phục hồi vượt $73$.', ok: st => PLAY.pins.end(st, 0) > 73, say: 'Người dạy toán tốt nhất là bản vừa học toán xong, trước khi code bào mòn nó.'},
    {ask: 'Chọn đủ ba teacher để trung bình sau phục hồi đạt từ $70{,}7$.', ok: st => K.sum(K.seq(3, i => PLAY.pins.end(st, i))) / 3 >= 70.7, say: 'Ba kỹ năng, ba checkpoint khác nhau. Đọc bảng điểm theo từng cột thì thấy ngay, đọc điểm trung bình thì không.'},
    {ask: 'Giờ dùng chung một checkpoint cho cả ba, sao cho không kỹ năng nào tụt.', ok: st => Math.max(...st.a) - Math.min(...st.a) < .06 && K.seq(3, i => PLAY.pins.end(st, i) >= PLAY.pins.S[i][3] - .05).every(Boolean), say: 'Chỉ có bản cuối cùng là an toàn, và nó chẳng dạy lại được gì. Vì vậy các chuỗi nhiều giai đoạn giữ nhiều checkpoint.'}
  ],
  demo: [e => e.drag('p0', 156, 0), e => { e.drag('p1', 262, 0); e.drag('p2', 368, 0); }, e => [0, 1, 2].forEach(i => e.drag('p' + i, 368, 0))]
};
PLAY.fourcells = {
  t: 'Ai làm điểm tăng? Bạn chỉ có 6 lần chạy',
  hook: 'Ba thành phần A, B, C có thể bật hoặc tắt. Mỗi ô là một cấu hình, bấm vào để chạy thật và lộ ra điểm. Chạy xong hai ô chỉ khác nhau một công tắc thì mới biết công tắc ấy đáng bao nhiêu.',
  W: [[8, 4, 3, 0], [0, 0, 12, 0], [9, -3, 0, 5]],
  make: () => ({w: 0, on: [0, 0, 0, 0, 0, 0, 0, 0], left: 6}),
  y(st, i) { const a = i & 1, b = i >> 1 & 1, c = i >> 2, w = this.W[st.w]; return 50 + w[0] * a + w[1] * b + w[2] * a * b + w[3] * c; },
  press(st, id) { if (st.left && !st.on[+id]) { st.on[+id] = 1; st.left--; } },
  btn: [['next', 'Sang hệ thống khác', st => { st.w = (st.w + 1) % 3; st.on = st.on.map(() => 0); st.left = 6; }]],
  draw(st, h, zone) {
    const H = ['không A, B', 'chỉ A', 'chỉ B', 'A và B'], o = st.on, y = i => this.y(st, i), r = o[0] && o[1] && o[2] && o[3] ? 0 : o[4] && o[5] && o[6] && o[7] ? 4 : -1;
    const eff = (n, bit, x) => { const k = K.seq(8).filter(i => !(i & bit) && o[i] && o[i | bit]).map(i => y(i | bit) - y(i)); return K.T(x, 222, n + ' thêm', {z: 13, c: 'd'}) + K.T(x, 244, k.length ? [...new Set(k)].map(v => (v > 0 ? '+' : '') + K.N(v)).join(' hoặc ') : '?', {w: 700, z: 16, c: k.length ? 'p' : 'd'}); };
    return H.map((t, i) => K.T(100 + i * 82, 24, t, {z: 13, c: 'd'})).join('') + ['tắt C', 'bật C'].map((t, i) => K.T(52, 72 + i * 76, t, {a: 'end', z: 13, c: 'd'})).join('')
      + K.seq(8, i => { const x = 62 + (i & 3) * 82, t = 34 + (i >> 2) * 76; return K.R(x, t, 76, 68, o[i] ? 's2' : 's3', {r: 9, s: o[i] ? 'b' : 'l', sw: o[i] ? 2.5 : 1.5}) + K.T(x + 38, t + 41, o[i] ? y(i) : 'chạy', {w: o[i] ? 700 : 400, z: o[i] ? 20 : 13, c: o[i] ? 't' : 'd'}) + zone(i, x, t, 76, 68, `Cấu hình ${H[i & 3]}, ${i > 3 ? 'bật' : 'tắt'} C`, {on: !!o[i]}); }).join('')
      + eff('A', 1, 80) + eff('B', 2, 200) + eff('C', 4, 320) + K.T(200, 270, `còn ${st.left} lần chạy · hệ thống ${st.w + 1}/3` + (r >= 0 ? ` · tương tác A×B = ${K.N(y(r + 3) - y(r + 2) - y(r + 1) + y(r))}` : ''), {z: 13, w: 700});
  },
  say(st) { const o = st.on, n = K.sum(o), r = o[0] && o[1] && o[2] && o[3] ? 0 : o[4] && o[5] && o[6] && o[7] ? 4 : -1, y = i => this.y(st, i); return !n ? 'Chưa có điểm nào. Chọn hai ô đầu tiên cho khéo, vì mỗi lần chạy đều tốn tiền.' : r >= 0 ? `Nếu A và B chỉ cộng dồn, bạn sẽ chờ $${K.NM(y(r + 1) + y(r + 2) - y(r))}$ khi bật cả hai. Kết quả thật là $${K.NM(y(r + 3))}$.` : 'Dấu hỏi nghĩa là chưa có hai ô nào chỉ khác nhau đúng công tắc ấy, nên chưa thể nói nó đáng bao nhiêu.'; },
  goals: [
    {ask: 'Tìm xem A đáng bao nhiêu điểm.', ok: st => K.seq(8).some(i => !(i & 1) && st.on[i] && st.on[i | 1]), say: 'Hai ô chỉ khác một công tắc, hiệu của chúng mới thuộc về công tắc đó. Các cặp ô khác nhau hai chỗ thì không nói được.'},
    {ask: 'Chạy đủ bốn ô A, B trong cùng một hàng để tính phần tương tác.', ok: st => [0, 4].some(r => K.seq(4).every(i => st.on[r + i])), say: 'Cùng một công tắc có thể đáng giá khác nhau tùy công tắc kia đang bật hay tắt. Ba ô thì chưa đủ để thấy điều đó.'},
    {ask: 'Sang hệ thống 2. Tìm xem A và B có ích không, dùng tối đa 4 lần chạy.', ok: st => st.w === 1 && st.left >= 2 && [0, 4].some(r => K.seq(4).every(i => st.on[r + i])), say: 'Bật riêng A hay riêng B đều không thêm điểm nào. Bật cả hai thì thêm 12. Ai chỉ thử từng cái một sẽ vứt nhầm cả hai.'}
  ],
  demo: [e => { e.press(0); e.press(1); }, e => { e.press(2); e.press(3); }, e => { e.btn('next'); [0, 1, 2, 3].forEach(i => e.press(i)); }]
};
PLAY.flips = {
  t: 'Hơn 4 câu: thật hay ăn may?',
  hook: 'Bốn mươi câu, teacher đúng 24. Mỗi ô là một câu, bấm để lật kết quả của student ở câu đó. Dấu cộng là câu student sửa được, dấu trừ là câu nó làm hỏng.',
  T: K.seq(40, i => (i * 7 + 3) % 5 < 3 ? 1 : 0),
  make: () => ({s: K.seq(40, i => (i * 7 + 3) % 5 < 3 ? 1 : 0)}),
  m(st) { const b = K.sum(st.s.map((v, i) => v && !this.T[i] ? 1 : 0)), c = K.sum(st.s.map((v, i) => !v && this.T[i] ? 1 : 0)); return {b, c, z: b + c ? (b - c) / Math.sqrt(b + c) : 0}; },
  press(st, id) { st.s[+id] = 1 - st.s[+id]; },
  btn: [['pair', 'Thêm một câu sửa và một câu hỏng', st => { const T = PLAY.flips.T, i = st.s.findIndex((v, k) => !v && !T[k]), j = st.s.findIndex((v, k) => v && T[k]); if (i >= 0 && j >= 0) { st.s[i] = 1; st.s[j] = 0; } }, st => { const d = PLAY.flips.m(st); return d.b < 16 && d.c < 24; }]],
  draw(st, h, zone) {
    const d = this.m(st), Z = z => 200 + K.clamp(z, -4, 4) * 42;
    return st.s.map((v, i) => { const x = 18 + (i % 10) * 37, y = 14 + Math.floor(i / 10) * 37, t = this.T[i], k = v === t ? '' : v ? '+' : '−'; return K.R(x, y, 31, 31, k ? v ? 'g' : 'r' : t ? 's2' : 's3', {r: 6, s: k ? 'n' : 'l'}) + (k ? K.T(x + 15.5, y + 22, k, {w: 700, z: 19}) : t ? K.C(x + 15.5, y + 15.5, 4, 'd') : '') + zone(i, x - 2, y - 2, 34, 34, `Câu ${i + 1}, student ${v ? 'đúng' : 'sai'}`, {on: !!v, r: 6}); }).join('')
      + K.T(64, 184, `teacher ${K.sum(this.T)}/40`, {z: 13, c: 'b', w: 700}) + K.T(200, 184, `sửa ${d.b} · hỏng ${d.c}`, {z: 13}) + K.T(334, 184, `student ${K.sum(st.s)}/40`, {z: 13, c: 'o', w: 700})
      + K.R(Z(-2), 204, 168, 22, 's3', {r: 3}) + K.L(32, 226, 368, 226, 'd', {w: 1.5}) + [-2, 0, 2].map(v => K.L(Z(v), 222, Z(v), 230, 'd') + K.T(Z(v), 246, v, {z: 12, c: 'd'})).join('') + K.C(Z(d.z), 215, 8, Math.abs(d.z) >= 2 ? 'g' : 'p')
      + K.T(200, 270, `z = ${K.N(d.z)}` + (Math.abs(d.z) >= 2 ? ' · khó đổ cho may rủi' : ' · còn trong vùng may rủi'), {w: 700});
  },
  say(st) { const d = this.m(st); if (!(d.b + d.c)) return 'Hai bên đang làm giống hệt nhau. Bấm vào ô trống để student sửa một câu, bấm vào ô có chấm để nó làm hỏng một câu.'; return `Chênh lệch là $${d.b}-${d.c}=${d.b - d.c}$ câu. Chỉ những câu hai bên làm khác nhau mới có tiếng nói: $z=\\frac{${d.b}-${d.c}}{\\sqrt{${d.b}+${d.c}}}=${K.NM(d.z)}$.`; },
  goals: [
    {ask: 'Cho student hơn teacher đúng 4 câu mà không làm hỏng câu nào.', ok: st => { const d = PLAY.flips.m(st); return d.b === 4 && !d.c; }, say: 'Bốn câu khác nhau, cả bốn đều nghiêng về student. $z$ vừa chạm 2.'},
    {ask: 'Vẫn hơn đúng 4 câu, nhưng đưa $z$ xuống dưới $1{,}2$.', ok: st => { const d = PLAY.flips.m(st); return d.b - d.c === 4 && d.z < 1.2; }, say: 'Bảng điểm vẫn ghi 28 và 24 y như cũ. Báo cáo chỉ in hai số tổng thì bạn không phân biệt được hai trường hợp này.'},
    {ask: 'Giữ đúng 4 câu bị làm hỏng. Sửa thêm cho tới khi $z$ đạt 2.', ok: st => { const d = PLAY.flips.m(st); return d.c === 4 && d.z >= 2; }, say: 'Phải sửa 12 câu mới bù được 4 câu hỏng. Muốn tin một mức tăng, hãy xin kết quả từng câu.'}
  ],
  demo: [e => PLAY.flips.T.map((t, i) => t ? -1 : i).filter(i => i >= 0).slice(0, 4).forEach(i => e.press(i)), e => K.seq(4).forEach(() => e.btn('pair')), e => PLAY.flips.T.map((t, i) => t || e.st.s[i] ? -1 : i).filter(i => i >= 0).slice(0, 4).forEach(i => e.press(i))]
};
PLAY.groupclip = {
  t: 'Sáu token, bốn luật: ai còn được dạy?',
  hook: 'Mỗi cột là tỉ số xác suất mới trên cũ của một token. Kéo cột lên xuống. Bốn hàng dưới cho biết token nào còn mang gradient theo từng luật, ô rỗng là đã bị cắt.',
  make: () => ({k: [1.05, .95, 1.1, 1, .92, 1.06], pos: true}),
  live(st) {
    const L = st.k.map(Math.log), s = Math.exp(K.sum(L) / 6), out = k => st.pos ? k > 1.2 : k < .8;
    return {s, r: [st.k.map(k => !out(k)), st.k.map(() => !out(s)), st.k.map(() => true), st.k.map(k => k >= .5 && k <= 2)]};
  },
  drag: Object.fromEntries(K.seq(6, i => ['k' + i, (st, x, y) => { st.k[i] = Math.pow(2, K.clamp((80 - y) / 28, -2, 2)); }])),
  btn: [['pos', st => st.pos ? 'Advantage đang dương' : 'Advantage đang âm', st => { st.pos = !st.pos; }]],
  draw(st, h) {
    const d = this.live(st), X = i => 156 + i * 42, Y = k => 80 - 28 * Math.log2(k), N = ['GRPO · từng token', 'GSPO · cả câu', 'CISPO · chặn trọng số', 'bỏ ngoài 0,5–2'];
    return K.R(130, Y(1.2), 262, Y(.8) - Y(1.2), 's3', {r: 3}) + K.L(130, 80, 392, 80, 'd', {w: 1.5}) + [[2, '2'], [1, '1'], [.5, '0,5']].map(a => K.T(122, Y(a[0]) + 4, a[1], {a: 'end', z: 12, c: 'd'})).join('') + [2, .5].map(v => K.L(130, Y(v), 392, Y(v), 'l', {da: '3 4', w: 1.5})).join('')
      + K.T(20, 40, 'tỉ số cả câu', {a: 'start', z: 13, c: 'd'}) + K.T(20, 64, K.N(d.s), {a: 'start', z: 19, w: 700, c: 'p'}) + K.L(130, Y(d.s), 392, Y(d.s), 'p', {da: '6 4', w: 2})
      + st.k.map((k, i) => K.L(X(i), 80, X(i), Y(k), 'b', {w: 6})).join('')
      + d.r.map((r, j) => K.T(130, 171 + j * 30, N[j], {a: 'end', z: 12, c: 'd'}) + r.map((v, i) => K.R(X(i) - 14, 155 + j * 30, 28, 22, v ? 'g' : 'n', {r: 5, s: v ? 'g' : 'r', da: v ? '' : '4 3', o: v && j === 2 && st.k[i] > 1.2 ? .55 : 1})).join('')).join('')
      + st.k.map((k, i) => h('k' + i, X(i), Y(k), {c: 'b', r: 8, hit: 20, label: 'Tỉ số token ' + (i + 1), val: K.N(k)})).join('');
  },
  say(st) { const d = this.live(st), n = d.r.map(r => r.filter(Boolean).length); return `Số token còn gradient lần lượt là ${n.join(', ')}. ${n[1] ? 'Trung bình nhân của câu vẫn trong ngưỡng nên GSPO giữ cả câu.' : 'Trung bình nhân của câu đã vượt ngưỡng nên GSPO bỏ cả câu.'}${st.k.some(k => k > 1.2) ? ' CISPO vẫn cho học ở token vượt trần, chỉ hạ trọng số (ô nhạt).' : ''}`; },
  goals: [
    {ask: 'Làm cho GRPO bỏ ít nhất một token trong khi GSPO vẫn giữ cả câu.', ok: st => { const d = PLAY.groupclip.live(st); return d.r[0].some(v => !v) && d.r[1][0]; }, say: 'Một token chạy xa không kéo nổi trung bình của cả câu. GSPO nhìn cả câu nên bỏ qua dao động lẻ tẻ.'},
    {ask: 'Giờ làm ngược lại: GSPO bỏ cả câu mà GRPO vẫn giữ ít nhất ba token.', ok: st => { const d = PLAY.groupclip.live(st); return !d.r[1][0] && d.r[0].filter(Boolean).length >= 3; }, say: 'Vài token vọt lên là đủ kéo cả câu qua ngưỡng. Khi GSPO cắt, nó bỏ luôn cả những token đang ngoan.'},
    {ask: 'Để advantage dương. Tìm một token mà GRPO vẫn giữ nhưng luật $0{,}5$ tới $2$ bỏ đi.', ok: st => { const d = PLAY.groupclip.live(st); return st.pos && d.r[0].some((v, i) => v && !d.r[3][i]); }, say: 'Phép cắt của PPO chỉ chặn một phía. Luật bỏ token thì chặn cả hai phía, vì nó hỏi dữ liệu có quá cũ hay quá lệch không.'}
  ],
  demo: [e => e.drag('k2', 0, 55), e => [0, 2, 4].forEach(i => e.drag('k' + i, 0, 26)), e => e.drag('k1', 0, 128)]
};
PLAY.scout = {
  t: 'Hai công thức, một túi tiền chạy thử',
  hook: 'Kéo hai chấm để quyết định chạy thử mỗi công thức tới đâu. Bạn chỉ thấy đường cong tới chỗ đã trả tiền. Hai cột bên phải là khoảng dự báo trần, tính từ mọi chữ S còn khớp với điểm đã đo.',
  P: [[62, 1.55, 8], [80, 1.55, 22]], pts: K.seq(16, i => Math.pow(2, (i + 1) / 2)), memo: {},
  make: () => ({c: [2, 2]}),
  R: (c, p) => p[0] / (1 + Math.pow(p[2] / c, p[1])),
  band(j, n) {
    const key = j + '-' + n; if (this.memo[key]) return this.memo[key];
    const P = this.pts.slice(0, n + 1), Y = P.map(c => this.R(c, this.P[j])), ok = [];
    for (let A = 20; A <= 100; A += 2) { let hit = false; for (let b = 0; b < 10 && !hit; b++) for (let m = 0; m < 28 && !hit; m++) { const p = [A, .8 + .15 * b, 1.5 * Math.pow(1.18, m)]; hit = P.every((c, i) => Math.abs(this.R(c, p) - Y[i]) <= 1.5); } if (hit) ok.push(A); }
    return this.memo[key] = [ok[0], ok[ok.length - 1]];
  },
  cost(st) { return K.sum(st.c.map(n => this.pts[n])); },
  drag: Object.fromEntries([0, 1].map(j => ['c' + j, (st, x) => { st.c[j] = K.clamp(Math.round((x - 44) / 15.5), 0, 15); }])),
  draw(st, h) {
    const X = n => 44 + n * 15.5, Y = v => 196 - v * 1.68, col = ['b', 'o'], B = st.c.map((n, j) => this.band(j, n));
    return K.L(36, 196, 284, 196, 'd', {w: 1.5}) + K.L(36, 28, 36, 196, 'd', {w: 1.5}) + K.T(160, 20, 'tỉ lệ giải đúng', {z: 13, c: 'd'}) + K.T(160, 266, 'compute, mỗi hai nấc là gấp đôi', {z: 12, c: 'd'})
      + st.c.map((n, j) => K.P(this.pts.slice(0, n + 1).map((c, i) => [X(i), Y(this.R(c, this.P[j]))]), col[j], {w: 3}) + this.pts.slice(0, n).map((c, i) => K.C(X(i), Y(this.R(c, this.P[j])), 3, col[j])).join('')).join('')
      + K.T(342, 20, 'trần dự báo', {z: 13, c: 'd'}) + B.map((b, j) => { const x = 304 + j * 44; return K.R(x, Y(100), 30, 168, 's3', {r: 4}) + K.R(x, Y(b[1]), 30, Math.max(5, Y(b[0]) - Y(b[1])), col[j], {r: 4}) + K.T(x + 15, 214, 'XY'[j], {w: 700, c: col[j]}); }).join('')
      + K.T(342, 238, 'đã tiêu', {z: 13, c: 'd'}) + K.T(342, 260, K.N(this.cost(st), 0), {w: 700, z: 18}) + [0, 1].map(j => K.L(44, 216 + j * 24, 277, 216 + j * 24, 'l', {w: 3}) + K.T(16, 221 + j * 24, 'XY'[j], {z: 13, w: 700, c: col[j]})).join('')
      + st.c.map((n, j) => h('c' + j, X(n), 216 + j * 24, {c: col[j], r: 9, hit: 14, label: 'Chạy thử công thức ' + 'XY'[j], val: 'tới ' + K.N(this.pts[n], 0) + ' đơn vị'})).join('');
  },
  say(st) { const v = st.c.map((n, j) => this.R(this.pts[n], this.P[j])), b = st.c.map((n, j) => this.band(j, n)); return `X đang ở $${K.NM(v[0], 1)}$ điểm, trần có thể từ $${b[0][0]}$ tới $${b[0][1]}$. Y đang ở $${K.NM(v[1], 1)}$ điểm, trần có thể từ $${b[1][0]}$ tới $${b[1][1]}$.`; },
  goals: [
    {ask: 'Chạy hai công thức bằng nhau và tìm chỗ X đang dẫn ít nhất 15 điểm.', ok: st => st.c[0] === st.c[1] && PLAY.scout.R(PLAY.scout.pts[st.c[0]], PLAY.scout.P[0]) - PLAY.scout.R(PLAY.scout.pts[st.c[1]], PLAY.scout.P[1]) >= 15, say: 'Dừng ở đây mà chọn thì ai cũng chọn X. Hãy nhìn hai cột dự báo: chúng vẫn chồng lên nhau, tức là bạn chưa biết ai có trần cao hơn.'},
    {ask: 'Tách hẳn hai khoảng dự báo khỏi nhau.', ok: st => PLAY.scout.band(1, st.c[1])[0] > PLAY.scout.band(0, st.c[0])[1], say: 'Y khởi đầu chậm mà trần cao hơn. Chỉ khi đường cong bắt đầu cong xuống, dữ liệu mới nói được về trần.'},
    {ask: 'Vẫn tách được, nhưng tổng tiền chạy thử không quá 80.', ok: st => PLAY.scout.band(1, st.c[1])[0] > PLAY.scout.band(0, st.c[0])[1] && PLAY.scout.cost(st) <= 80, say: 'X bão hòa sớm nên dừng sớm được. Tiền thử nên dồn cho đường nào còn chưa cong.'}
  ],
  demo: [e => { e.drag('c0', 44 + 6 * 15.5, 0); e.drag('c1', 44 + 6 * 15.5, 0); }, e => { e.drag('c0', 44 + 12 * 15.5, 0); e.drag('c1', 44 + 12 * 15.5, 0); }, e => { e.drag('c0', 44 + 9 * 15.5, 0); e.drag('c1', 44 + 10 * 15.5, 0); }]
};

}

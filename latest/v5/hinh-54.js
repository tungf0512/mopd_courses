{ const K = ANIM_V5.kit;
/* Nén mô hình: chọn ngưỡng cắt, tự tay làm tròn để giữ đầu ra, tư vấn cách nén cho từng khách. */
const CLIPW = (() => { const r = K.rng(5), a = K.seq(1200, () => Math.abs(K.gauss(r)) * .45); return a.concat([3, 4]); })();
const clipErr = (c, bits) => { const m = 2 ** (bits - 1) - 1, d = c / m; let cut = 0, rnd = 0; for (const w of CLIPW) { if (w > c) cut += (w - c) ** 2; else rnd += (w - d * Math.floor(w / d + .5)) ** 2; } return {cut: cut / CLIPW.length, rnd: rnd / CLIPW.length, all: (cut + rnd) / CLIPW.length}; };
const clipAt = Object.fromEntries([2, 4, 8].map(b => [b, K.seq(149, i => .3 + i * .025).reduce((a, c) => clipErr(c, b).all < clipErr(a, b).all ? c : a, 4)]));
const clipBest = Object.fromEntries([2, 4, 8].map(b => [b, clipErr(clipAt[b], b).all])), clipFull = Object.fromEntries([2, 4, 8].map(b => [b, clipErr(4, b).all]));

PLAY.qz1clip = {
  t: 'Cắt đuôi ở đâu thì lời?',
  hook: 'Đồ thị trên là 1.202 trọng số đồ chơi, gần hết đều nhỏ, riêng hai số rất lớn. Kéo chấm tím để đặt vạch cuối của cây thước. Mọi số bên phải bị ép về vạch ấy.',
  make: () => ({c: 4, bits: 4, path: [[4, clipErr(4, 4).all]]}),
  drag: {c: (st, x) => { st.c = Math.round(K.clamp((x - 40) / 82, .3, 4) * 40) / 40; st.path = st.path.filter(p => Math.abs(p[0] - st.c) > .012).concat([[st.c, clipErr(st.c, st.bits).all]]).slice(-90); }},
  btn: [2, 4, 8].map(b => ['b' + b, b + ' bit', st => { st.bits = b; st.path = [[st.c, clipErr(st.c, b).all]]; }, st => st.bits !== b]),
  draw(st, h) {
    const X = w => 40 + w * 82, m = 2 ** (st.bits - 1) - 1, e = clipErr(st.c, st.bits), n = K.seq(32, i => CLIPW.filter(w => w >= i / 8 && w < (i + 1) / 8 || i === 31 && w === 4).length), Y = v => 238 - K.clamp(v / clipFull[st.bits], 0, 2) * 38;
    let o = n.map((k, i) => k ? K.R(X(i / 8) + 1, 112 - Math.max(5, k * .27), 8.5, Math.max(5, k * .27), (i + .5) / 8 > st.c ? 'o' : 'b', {r: 1, o: .75}) : '').join('');
    o += K.L(40, 112, 372, 112, 'd', {w: 1.5}) + K.seq(m + 1, i => K.L(X(st.c * i / m), 112, X(st.c * i / m), 122, 'p', {w: m > 40 ? .8 : 1.5})).join('');
    o += K.L(X(st.c), 30, X(st.c), 128, 'p', {w: 2, da: '5 4'}) + K.T(200, 20, `${st.bits} bit · ${m} vạch ở mỗi phía · vạch cuối ở ${K.N(st.c, 2)}`, {w: 700, z: 14});
    o += K.L(40, 238, 372, 238, 'd', {w: 1.5}) + K.L(40, 156, 40, 238, 'd', {w: 1.5}) + K.T(46, 152, 'tổng sai số tại những chỗ bạn đã thử', {z: 12, c: 'd', a: 'start'}) + K.L(40, 200, 372, 200, 'd', {w: 1.2, da: '3 5'}) + K.T(322, 194, 'mức khi không cắt', {z: 12, c: 'd', a: 'end'});
    o += st.path.map(p => K.C(X(p[0]), Y(p[1]), 3, 'r', {o: .5})).join('') + K.C(X(st.c), Y(e.all), 6, 'r');
    return o + K.T(120, 264, `do làm tròn ${K.N(e.rnd, 5)}`, {z: 13, c: 'b', w: 700}) + K.T(292, 264, `do cắt ngọn ${K.N(e.cut, 5)}`, {z: 13, c: 'o', w: 700}) + h('c', X(st.c), 122, {c: 'p', r: 9, label: 'Vạch cuối của cây thước', val: K.N(st.c, 2)});
  },
  say(st) { const e = clipErr(st.c, st.bits), k = CLIPW.filter(w => w > st.c).length; return `${k ? `Bạn đang cắt ${k} số.` : 'Chưa cắt số nào.'} ${e.all < clipBest[st.bits] * 1.03 ? `Đây là chỗ gần thấp nhất cho ${st.bits} bit.` : st.c < clipAt[st.bits] ? 'Phần mất do cắt đang quá đắt, thử lùi vạch ra ngoài.' : 'Các vạch đang quá thưa cho đám đông, thử kéo vạch vào trong.'}`; },
  goals: [
    {ask: 'Ở 4 bit, đưa tổng sai số xuống dưới một nửa so với lúc không cắt số nào.', ok: st => st.bits === 4 && clipErr(st.c, 4).all < clipErr(4, 4).all / 2, say: 'Hai số lớn chịu thiệt để hơn một nghìn số kia được một cây thước mịn hơn. Nhóm đủ đông thì cắt có lời.'},
    {ask: 'Chuyển sang 2 bit và tìm chỗ gần thấp nhất. Vạch cuối nằm trong hay ngoài so với lúc 4 bit?', ok: st => st.bits === 2 && clipErr(st.c, 2).all < clipBest[2] * 1.03, say: 'Vào trong hơn. Càng ít vạch thì mỗi vạch càng quý, nên phải cắt mạnh tay hơn.'},
    {ask: 'Chuyển sang 8 bit và tìm lại chỗ gần thấp nhất.', ok: st => st.bits === 8 && clipErr(st.c, 8).all < clipBest[8] * 1.05, say: 'Gần như không nên cắt. Với 127 vạch mỗi phía, cây thước giãn ra vẫn đủ mịn, còn cắt một số lớn thì lỗ ngay. Ngưỡng tốt nhất phụ thuộc số bit.'}
  ],
  demo: [4, 2, 8].map(b => e => { if (e.st.bits !== b) e.btn('b' + b); for (let c = .5; c < 4; c += .1) e.drag('c', 40 + c * 82, 0); e.drag('c', 40 + clipAt[b] * 82, 0); })
};

PLAY.qz2round = {
  t: 'Bạn là người làm tròn',
  hook: 'Năm trọng số phải thành số nguyên. Bấm vào một cột để đổi giữa vạch dưới và vạch trên. Các cột bên dưới cho biết đầu ra lệch bao nhiêu trên sáu mẫu.',
  w: [1.4, 2.4, -.6, .6, 1.3],
  X: [[[1, 2, 3, 1, 3, 2], [1, 3, 2, 1, 2, 1], [3, 2, 2, 1, 1, 3], [2, 3, 3, 1, 2, 3], [3, 1, 2, 3, 3, 2]], [[2, 1, -2, -1, 0, 1], [-1, 0, 2, 1, 1, -1], [1, -2, -2, -2, -2, 0], [-1, -2, 1, 0, -2, -1], [-2, 1, 1, 1, -1, 2]]],
  make: () => ({up: [0, 0, 0, 1, 0], d: 0, seen: 0}),
  gap(st, d) { return K.seq(6, n => K.sum(this.w.map((w, j) => (Math.floor(w) + st.up[j] - w) * this.X[d][j][n]))); },
  err(st, d) { return K.sum(this.gap(st, d).map(x => x * x)); },
  press(st, id) { st.up[+id] = 1 - st.up[+id]; },
  btn: [['d', st => st.d ? 'Đang đo trên mã nguồn, đổi về văn bản' : 'Đang đo trên văn bản, đổi sang mã nguồn', st => { st.d = 1 - st.d; st.seen = 1; }], ['near', 'Về vạch gần nhất', st => { st.up = [0, 0, 0, 1, 0]; }]],
  draw(st, h, zone) {
    let o = '';
    this.w.forEach((w, j) => {
      const x = 44 + j * 78, lo = Math.floor(w), Y = v => 112 - (v - lo) * 62, q = lo + st.up[j], near = Math.floor(w + .5) === q;
      o += K.R(x - 32, 32, 64, 98, 's3', {r: 8, s: near ? 'l' : 'o', sw: near ? 1.5 : 2.5}) + [lo, lo + 1].map(k => K.L(x - 6, Y(k), x + 24, Y(k), 'p', {w: 2}) + K.T(x - 19, Y(k) + 5, K.N(k), {z: 13, c: k === q ? 't' : 'd', w: k === q ? 700 : 400})).join('');
      o += K.L(x + 9, Y(w), x + 9, Y(q), 'r', {w: 4, o: .7}) + K.C(x + 9, Y(w), 4, 'd') + K.C(x + 9, Y(q), 7, near ? 'b' : 'o') + K.T(x, 22, K.N(w, 1), {w: 700, z: 14}) + zone(j, x - 32, 32, 64, 98, `Trọng số ${K.N(w, 1)}, đang làm tròn thành ${K.N(q)}`, {on: !near});
    });
    const g = this.gap(st, st.d); o += K.L(20, 198, 380, 198, 'd', {w: 1.5});
    g.forEach((v, n) => { const H = K.clamp(v * 13, -44, 44), x = 34 + n * 60; o += K.R(x, H > 0 ? 198 - H : 198, 32, Math.max(1.5, Math.abs(H)), 'r', {r: 2, o: .75}); });
    return o + K.T(22, 149, 'đầu ra lệch trên từng mẫu', {z: 12, c: 'd', a: 'start'}) + (st.seen ? K.T(110, 268, `văn bản ${K.N(this.err(st, 0), 2)}`, {w: 700, c: st.d ? 'd' : 'r'}) + K.T(292, 268, `mã nguồn ${K.N(this.err(st, 1), 2)}`, {w: 700, c: st.d ? 'r' : 'd'}) : K.T(200, 268, `tổng bình phương ${K.N(this.err(st, 0), 2)}`, {w: 700, c: 'r'}));
  },
  say(st) { const k = this.w.filter((w, j) => Math.floor(w + .5) !== Math.floor(w) + st.up[j]).length, e = this.err(st, st.d), near = this.err({up: [0, 0, 0, 1, 0]}, st.d); return k ? `Bạn làm tròn khác vạch gần nhất ở ${k} số. Sai số đầu ra là $${K.NM(e, 2)}$, còn làm tròn gần nhất cho $${K.NM(near, 2)}$.` : `Mỗi số đang ở vạch gần nhất, và sai số đầu ra là $${K.NM(near, 2)}$. Cột cam sẽ là chỗ bạn cố ý làm tròn xa hơn.`; },
  goals: [
    {ask: 'Đổi một vài số để tổng bình phương trên văn bản giảm còn dưới một nửa lúc đầu.', ok: st => PLAY.qz2round.err(st, 0) < 12.6, say: 'Từng trọng số sai nhiều hơn mà đầu ra lại đúng hơn. Các lỗi ngược dấu đang bù cho nhau.'},
    {ask: 'Tìm cách làm tròn tốt nhất cho văn bản: dưới $2$.', ok: st => PLAY.qz2round.err(st, 0) < 2, say: 'Ba số đi ngược vạch gần nhất. Với năm trọng số, bạn dò được 32 cách. Với vài nghìn thì phải nhờ cách bù lần lượt của GPTQ.'},
    {ask: 'Đổi sang mã nguồn, xem cách ấy hỏng ra sao. Rồi tìm cách dùng được cho cả hai: văn bản dưới $5$ và mã nguồn dưới $3$.', ok: st => st.seen === 1 && PLAY.qz2round.err(st, 0) < 5 && PLAY.qz2round.err(st, 1) < 3, say: 'Cách tốt nhất cho văn bản tệ hơn hẳn làm tròn thường khi gặp mã nguồn. Muốn dùng cho hai miền thì tập hiệu chỉnh phải có cả hai.'}
  ],
  demo: [e => { e.press('0'); e.press('2'); e.press('3'); }, () => {}, e => { e.btn('d'); e.press('0'); e.press('1'); }]
};

PLAY.qz3advise = {
  t: 'Ba khách hàng, một mô hình 14 GB',
  hook: 'Bạn tư vấn cách nén một mô hình 7 tỉ tham số. Bấm để bật hoặc tắt từng cách, sao cho cả ba thanh đều nằm trong vạch của khách. Điểm chất lượng là số đồ chơi, GB và số phép nhân thì tính thật.',
  who: [{n: 'Laptop: tối đa 4 GB', m: 'không có GPU để học lại', gb: 4, op: 7, q: 3, gpu: 0}, {n: 'Máy tính bảng: 3 GB, chip chậm', m: 'không có GPU để học lại', gb: 3, op: 5.5, q: 6.5, gpu: 0}, {n: 'Điện thoại: tối đa 1 GB', m: 'có dữ liệu và GPU để học lại', gb: 1, op: 2, q: 6, gpu: 1}],
  way: [['q', 'lượng tử 4 bit'], ['s', 'tỉa rải rác 50%'], ['l', 'bỏ 1/4 số lớp'], ['d', 'chưng cất còn 1,5 tỉ']],
  make: () => ({c: 0, q: 0, s: 0, l: 0, d: 0}),
  calc(st) { const n = (st.d ? 1.5 : 7) * (st.l ? .75 : 1), b = st.q ? 4 : 16; return {gb: n * ((st.s ? b / 2 + 1 : b) + (st.q ? .25 : 0)) / 8, op: n, q: Math.sqrt(4 * st.q + 9 * st.s + 36 * st.l + 25 * st.d)}; },
  ok(st) { const a = this.calc(st), w = this.who[st.c]; return a.gb <= w.gb && a.op <= w.op && a.q <= w.q && (w.gpu || !st.d); },
  press(st, id) { st[id] = 1 - st[id]; },
  btn: [0, 1, 2].map(i => ['c' + i, ['Laptop', 'Máy tính bảng', 'Điện thoại'][i], st => { st.c = i; }, st => st.c !== i]),
  draw(st, h, zone) {
    const w = this.who[st.c], a = this.calc(st), good = this.ok(st);
    let o = K.T(200, 24, w.n, {w: 700}) + K.T(200, 44, w.m, {z: 13, c: 'd'});
    this.way.forEach(([k, t], i) => { const y = 62 + i * 48, no = k === 'd' && !w.gpu, on = st[k]; o += K.R(12, y, 164, 38, on ? (no ? 'r' : 'g') : 's3', {r: 8, o: on ? .25 : 1, s: on ? (no ? 'r' : 'g') : 'l', sw: on ? 2.5 : 1.5}) + K.T(94, y + 24, t, {z: 13, w: on ? 700 : 400}) + zone(k, 12, y, 164, 38, t, {on: !!on}); });
    [['bộ nhớ', a.gb, w.gb, 14, ' GB'], ['phép nhân mỗi token', a.op, w.op, 7, ' tỉ'], ['chất lượng mất', a.q, w.q, 10, ' điểm']].forEach(([t, v, lim, top, u], i) => {
      const y = 82 + i * 62, S = x => 200 + Math.min(1, x / top) * 176, bad = v > lim + 1e-9;
      o += K.T(200, y - 7, t, {z: 13, c: 'd', a: 'start'}) + K.T(388, y - 7, K.N(v, 2) + u, {z: 13, w: 700, a: 'end', c: bad ? 'r' : 'g'}) + K.R(200, y, 176, 16, 's3', {r: 4}) + K.R(200, y, Math.max(1, S(v) - 200), 16, bad ? 'r' : 'g', {r: 4, o: .75}) + K.L(S(lim), y - 2, S(lim), y + 22, 't', {w: 3});
    });
    return o + K.T(200, 272, good ? 'khách nhận hàng' : st.d && !w.gpu ? 'khách này không có GPU để chưng cất' : 'còn thanh vượt vạch', {w: 700, c: good ? 'g' : 'r'});
  },
  say(st) { const a = this.calc(st), w = this.who[st.c]; return this.ok(st) ? `Vừa đủ cả ba điều kiện: $${K.NM(a.gb, 2)}$ GB, $${K.NM(a.op, 2)}$ tỉ phép nhân.` : st.d && !w.gpu ? 'Chưng cất cần huấn luyện một student, mà khách này không có GPU. Tắt nó đi.' : a.gb > w.gb ? `Còn nặng $${K.NM(a.gb, 2)}$ GB, khách chỉ có $${K.NM(w.gb)}$ GB.` : a.op > w.op ? `Bộ nhớ đã vừa mà vẫn $${K.NM(a.op, 2)}$ tỉ phép nhân. Ít bit hơn hay thưa rải rác đều không bớt phép nhân trên máy thường.` : 'Nhẹ và nhanh đủ rồi, nhưng chất lượng mất quá mức khách chịu được. Có cách nào đang bật mà không cần tới không?'; },
  goals: [
    {ask: 'Làm vừa lòng khách dùng laptop.', ok: st => st.c === 0 && PLAY.qz3advise.ok(st), say: 'Chỉ thiếu bộ nhớ thì lượng tử hóa là đủ. Bật thêm cách khác chỉ tốn chất lượng.'},
    {ask: 'Sang khách dùng máy tính bảng. Thử tỉa rải rác trước, xem thanh nào không nhúc nhích.', ok: st => st.c === 1 && PLAY.qz3advise.ok(st), say: 'Tỉa rải rác giảm GB nhưng số phép nhân đứng yên. Muốn bớt phép nhân trên mọi loại chip thì phải bỏ hẳn cả khối.'},
    {ask: 'Sang khách dùng điện thoại, nơi mô hình phải nhỏ đi hơn mười lần.', ok: st => st.c === 2 && PLAY.qz3advise.ok(st), say: 'Không cách gọt nào đủ. Phải dạy một student nhỏ rồi lượng tử nó. Khách này trả bằng dữ liệu và giờ GPU.'}
  ],
  demo: [e => e.press('q'), e => { e.btn('c1'); e.press('l'); }, e => { e.btn('c2'); e.press('l'); e.press('d'); }]
};

}

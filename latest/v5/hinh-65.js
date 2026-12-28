{ const K = ANIM_V5.kit;
// OV7: bốn ô của bài kiểm toán (arXiv:2611.16064, bảng C1a–C2c, bước 100, student viết khi tắt suy nghĩ). OV8: ngữ cảnh đồ chơi.
PLAY.ov7audit = {
  t: 'Mở ô nào để biết công thuộc về ai?',
  hook: 'Mỗi ô là một lần huấn luyện. Bấm để mở điểm; hai ô bấm sau cùng được đem so với nhau. Chọn cặp nào để biết lời giải có giúp không?',
  D: {'1.7B': {off: [8.67, 5.8, 9.87, 8.51], on: [36.26, 37.11, 39.01, 41.6]}, '4B': {off: [16.08, 15.24, 43.87, 28.66], on: [60.42, 60.42, 60.96, 60.25]}, '8B': {off: [18.35, 17.27, 44.67, 36.07], on: [62.52, 63.66, 64.49, 64.58]}},
  S: ['1.7B', '4B', '8B'], NAME: ['chỉ đọc đề, tắt suy nghĩ', 'có lời giải, tắt suy nghĩ', 'chỉ đọc đề, bật suy nghĩ', 'có lời giải, bật suy nghĩ'],
  make: () => ({m: 1, ev: 'off', open: [], sel: []}),
  row(st) { return this.D[this.S[st.m]][st.ev]; },
  diff(st) { const r = this.row(st); return st.sel.length < 2 ? null : Math.round((r[st.sel[1]] - r[st.sel[0]]) * 100) / 100; },
  press(st, id) { const i = +id; st.sel = [...st.sel.filter(x => x !== i), i].slice(-2); if (!st.open.includes(i)) st.open = [...st.open, i]; },
  btn: [
    ['m', st => 'Mô hình: Qwen3-' + PLAY.ov7audit.S[st.m], st => { st.m = (st.m + 1) % 3; st.open = []; st.sel = []; }],
    ['ev', st => st.ev === 'off' ? 'Chấm khi tắt suy nghĩ' : 'Chấm khi bật suy nghĩ', st => { st.ev = st.ev === 'off' ? 'on' : 'off'; st.open = []; st.sel = []; }],
    ['clear', 'Đóng hết', st => { st.open = []; st.sel = []; }, st => st.open.length > 0]
  ],
  draw(st, h, zone) {
    const r = this.row(st), at = i => [122 + (i % 2) * 144, 42 + (i > 1 ? 98 : 0)], d = this.diff(st), W = 118, H = 78, mid = i => at(i).map((x, j) => x + (j ? H : W) / 2);
    const link = () => {
      const [a, b] = st.sel.map(mid), n = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / n, (b[1] - a[1]) / n], k = Math.abs(e[1]) < .1 ? 40 : Math.abs(e[0]) < .1 ? 24 : 44;
      return K.L(a[0] + e[0] * k, a[1] + e[1] * k, b[0] - e[0] * k, b[1] - e[1] * k, 'o', {w: 3, ar: 1});
    };
    const side = (y, w) => K.T(112, y, 'teacher', {z: 13, c: 'd', a: 'end'}) + K.T(112, y + 16, w, {z: 13, c: 'd', a: 'end'});
    return K.T(181, 28, 'chỉ đọc đề', {z: 13, c: 'd'}) + K.T(325, 28, 'có lời giải', {z: 13, c: 'd'}) + side(78, 'tắt suy nghĩ') + side(176, 'bật suy nghĩ')
      + r.map((x, i) => { const [a, b] = at(i), on = st.sel.includes(i), seen = st.open.includes(i); return K.R(a, b, W, H, 's3', {r: 10, s: on ? 'o' : 'l', sw: on ? 3 : 1.5}) + K.T(a + W / 2, b + 45, seen ? K.N(x) : '?', {z: 20, w: 700, c: seen ? 't' : 'd'}) + (seen && i === 0 ? K.T(a + W / 2, b + 20, 'mô hình gốc', {z: 12, c: 'd'}) : ''); }).join('')
      + (st.sel.length === 2 ? link() : '')
      + [0, 1, 2, 3].map(i => zone(i, ...at(i), W, H, `Ô ${this.NAME[i]}${st.open.includes(i) ? ', điểm ' + K.N(r[i]) : ', chưa mở'}`, {on: st.sel.includes(i), r: 10})).join('')
      + (d === null ? K.T(200, 246, 'bấm hai ô để so', {z: 14, c: 'd'}) : K.T(200, 246, `chênh lệch: ${d > 0 ? '+' : ''}${K.N(d)}`.replace('-', '−'), {z: 18, w: 700, c: d > 0 ? 'g' : d < 0 ? 'r' : 'd'})) + K.T(200, 269, `đã mở ${st.open.length} trên 4 ô`, {z: 12, c: 'd'});
  },
  say(st) {
    if (st.sel.length < 2) return 'Số trong ô là điểm trung bình năm bộ đề toán của bài kiểm toán, ở bước 100. Teacher tắt suy nghĩ và chỉ đọc đề thì trùng với student, nên ô ấy là mô hình gốc.';
    const [a, b] = st.sel, d = this.diff(st), num = `$${d > 0 ? '+' : ''}${K.NM(d)}$`;
    return (a ^ b) === 3 ? `Đi theo mũi tên, điểm đổi ${num}, nhưng hai ô khác nhau ở cả hai thứ. Con số này không nói được công của riêng thứ nào.` : (a ^ b) === 1 ? `Chỉ lời giải thay đổi. Đi theo mũi tên, điểm đổi ${num}.` : `Chỉ chế độ suy nghĩ của teacher thay đổi. Đi theo mũi tên, điểm đổi ${num}.`;
  },
  goals: [
    {ask: 'Với Qwen3-4B chấm khi tắt suy nghĩ, dựng lại con số đẹp trong báo cáo: chênh lệch $+12{,}58$.', ok: st => st.m === 1 && st.ev === 'off' && st.sel.join() === '0,3', say: 'Con số này thật, nhưng hai ô khác nhau ở cả lời giải lẫn chế độ suy nghĩ. Chưa biết công thuộc về ai.'},
    {ask: 'Vẫn ở đó, bấm “Đóng hết”, rồi chỉ mở đúng hai ô để đo riêng phần của lời giải khi teacher bật suy nghĩ. Bấm ô không có lời giải trước.', ok: st => st.m === 1 && st.ev === 'off' && st.open.length === 2 && st.sel.join() === '2,3', say: 'Thêm lời giải làm điểm giảm $15{,}21$. Phần tăng trong báo cáo đến từ chế độ suy nghĩ.'},
    {ask: 'Đổi mô hình hoặc cách chấm để tìm một chỗ mà lời giải cộng hơn 1 điểm, khi teacher bật suy nghĩ.', ok: st => st.sel.join() === '2,3' && PLAY.ov7audit.diff(st) > 1, say: 'Qwen3-1.7B, chấm khi bật suy nghĩ: $+2{,}59$. Lời giải có thể giúp, nhưng phải đo từng chỗ mới biết.'}
  ],
  demo: [e => { e.press('0'); e.press('3'); }, e => { e.btn('clear'); e.press('2'); e.press('3'); }, e => { e.btn('m'); e.btn('m'); e.btn('ev'); e.press('2'); e.press('3'); }]
};

PLAY.ov8context = {
  t: 'Xếp giấy tờ lên bàn teacher',
  hook: 'Lượt 4: student chưa có chìa và vừa mở lại ngăn kéo trống. Bấm các thẻ để đặt lên hoặc lấy khỏi bàn của teacher, rồi xem nó thích hành động nào.',
  CARD: [['việc đã làm, đã thấy', [-2.2, 1, -1]], ['suy nghĩ cũ của student', [3.9, 0, 0]], ['trọn một ván mẫu', [0, .3, 3.2]], ['góp ý cho lượt này', [-1.2, 1.8, -.5]]],
  ACT: ['mở lại ngăn kéo', 'mở tủ bếp', 'mở tủ hồ sơ'], BASE: [0, 0, .5], P: [.6, .3, .1],
  make: () => ({on: [0, 0, 0, 0], b: K.soft([0, 0, .5])}),
  tween: ['b'],
  q(st) { return K.soft(this.BASE.map((b, a) => b + K.sum(this.CARD.map((c, i) => st.on[i] * c[1][a])))); },
  press(st, id) { const i = +id; st.on = st.on.map((x, j) => j === i ? 1 - x : x); st.b = PLAY.ov8context.q(st); },
  btn: [['clear', 'Dọn bàn', st => { st.on = [0, 0, 0, 0]; st.b = PLAY.ov8context.q(st); }, st => K.sum(st.on) > 0]],
  draw(st, h, zone) {
    const y = i => 40 + i * 46, sc = Math.log(st.b[0] / this.P[0]), Y = i => 56 + i * 58;
    return K.T(12, 26, 'thẻ cho teacher đọc', {z: 13, c: 'd', a: 'start'}) + K.T(208, 26, 'teacher sẽ chọn', {z: 13, c: 'd', a: 'start'})
      + this.CARD.map((c, i) => K.R(12, y(i), 176, 38, st.on[i] ? 'o' : 's3', {r: 8, s: st.on[i] ? 'o' : 'l', sw: 1.5}) + K.T(100, y(i) + 24, c[0], {z: 13, w: st.on[i] ? 700 : 400, c: st.on[i] ? 's2' : 't'})).join('')
      + this.ACT.map((a, i) => K.T(208, Y(i), a, {z: 13, a: 'start', w: 700, c: i === 1 ? 'g' : 't'}) + K.R(208, Y(i) + 8, 140, 16, 's3', {r: 4}) + K.R(208, Y(i) + 8, 140 * st.b[i], 16, i === 1 ? 'g' : 'r', {r: 4, o: .85}) + K.L(208 + 140 * this.P[i], Y(i) + 4, 208 + 140 * this.P[i], Y(i) + 28, 'b', {w: 3}) + K.T(392, Y(i) + 21, K.N(st.b[i] * 100, 0) + '%', {z: 13, w: 700, a: 'end'})).join('')
      + K.T(208, 218, 'vạch xanh: student đang chọn', {z: 12, c: 'b', a: 'start'}) + K.T(200, 258, `điểm cho việc mở lại ngăn kéo: ${sc > 0 ? '+' : ''}${K.N(sc)}`.replace('-', '−'), {z: 16, w: 700, c: sc < -.3 ? 'r' : 'd'})
      + this.CARD.map((c, i) => zone(i, 12, y(i), 176, 38, `Thẻ ${c[0]}, ${st.on[i] ? 'đang trên bàn' : 'chưa đặt'}`, {on: !!st.on[i], r: 8})).join('');
  },
  say(st) {
    const q = this.q(st), i = q.indexOf(Math.max(...q)), s = Math.log(q[0] / .6);
    return `Mô hình đồ chơi. ${i === 0 ? 'Teacher đang nghiêng về lỗi của student' : i === 1 ? 'Teacher nghiêng về việc hợp với chỗ này' : 'Teacher đòi mở tủ hồ sơ, dù student chưa có chìa'}; việc mở lại ngăn kéo nhận $${s > 0 ? '+' : ''}${K.NM(s)}$.`;
  },
  goals: [
    {ask: 'Cho teacher đọc đúng những gì student đã đọc, tức đủ lịch sử. Nó còn chê việc mở lại ngăn kéo không?', ok: st => st.on.join() === '1,1,0,0', say: 'Hết chê. Suy nghĩ cũ lấn át cả quan sát “ngăn kéo trống”, nên lỗi được điểm quanh 0.'},
    {ask: 'Giữ việc đã thấy trên bàn, làm teacher dành trên 70% cho việc student chưa thể làm.', ok: st => st.on[0] === 1 && PLAY.ov8context.q(st)[2] > .7, say: 'Ván mẫu có cảnh mở tủ hồ sơ, nên teacher thưởng cho việc chép cảnh ấy, dù ở đây chưa có chìa.'},
    {ask: 'Chỉ dùng hai thẻ, đưa “mở tủ bếp” lên trên 95%.', ok: st => K.sum(st.on) === 2 && PLAY.ov8context.q(st)[1] > .95, say: 'Việc đã xảy ra cộng một lời góp ý cho đúng lượt là đủ để chấm rõ.'}
  ],
  demo: [e => { e.press('0'); e.press('1'); }, e => { e.press('1'); e.press('2'); }, e => { e.press('2'); e.press('3'); }]
};

}

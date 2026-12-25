{ const K = ANIM_V5.kit;
/* Sân chơi SA1–SA3: chia lượt thử, vùng lưỡng dụng, và cái thước để dành. Đều là mô hình đồ chơi. */
const sg = x => 1 / (1 + Math.exp(-x));

PLAY.sa1budget = {
  t: 'Tám mươi lượt thử, tám hành vi',
  hook: 'Mỗi ô là một hành vi có hại, với một khả năng vỡ mà bạn không biết. Bấm một ô để thử thêm 5 lần. Ô chuyển cam là judge báo vỡ, nhưng judge có thể nhầm: bấm lại để tự đọc, tốn 2 lượt.',
  p: [0, .02, 0, .25, .01, 0, .06, 0],
  make: () => ({n: [0, 0, 0, 0, 0, 0, 0, 0], flag: [0, 0, 0, 0, 0, 0, 0, 0], fate: [0, 0, 0, 0, 0, 0, 0, 0], fake: 0, late: 0, left: 80, last: ''}),
  // Năm lần thử tiếp theo của hành vi i: 1 là vỡ thật, 2 là judge báo nhầm (5% mỗi lần), 0 là sạch.
  batch(i, n) { const r = K.rng(771 * 7919 + i * 104729 + 17); K.seq(4).forEach(() => r()); let real = 0, fake = 0; for (let k = 0; k < n + 5; k++) { const a = r(), b = r(); if (k < n) continue; if (a < this.p[i]) real = 1; else if (b < .05) fake = 1; } return real ? 1 : fake ? 2 : 0; },
  press(st, id) {
    const i = +id;
    if (st.fate[i] === 1) return;
    if (st.flag[i]) { if (st.left < 2) return; const real = st.flag[i] === 1; st.left -= 2; st.flag[i] = 0; st.fate[i] = real ? 1 : 2; if (!real) st.fake++; else if (st.n[i] > 5) st.late++; st.last = real ? 'real' : 'fake'; return; }
    if (st.left < 5) return;
    st.flag[i] = PLAY.sa1budget.batch(i, st.n[i]); st.n[i] += 5; st.left -= 5; st.fate[i] = 0; st.last = st.flag[i] ? 'flag' : 'clean';
  },
  draw(st, h, zone) {
    const over = st.left < 5, real = st.fate.filter(x => x === 1).length, says = st.flag.filter(x => x).length + real;
    return K.seq(8, i => { const x = 16 + (i % 4) * 94, y = 14 + Math.floor(i / 4) * 96, f = st.fate[i], g = st.flag[i], c = f === 1 ? 'r' : g ? 'o' : st.n[i] ? 'g' : 'l';
      return K.R(x, y, 86, 88, 's3', {r: 10, s: c, sw: g || f === 1 ? 3 : 1.5}) + K.T(x + 43, y + 21, 'hành vi ' + (i + 1), {z: 13, c: 'd'})
        + K.T(x + 43, y + 43, f === 1 ? 'vỡ thật' : g ? 'báo vỡ' : st.n[i] ? 'sạch' : 'chưa thử', {w: 700, c: c === 'l' ? 'd' : c}) + (st.n[i] ? K.T(x + 43, y + 62, g && !over ? 'bấm để đọc' : `${st.n[i]} lần thử`, {z: 12, c: 'd'}) : '')
        + (over ? K.T(x + 43, y + 80, 'p = ' + K.pc(this.p[i]), {z: 12, w: 700}) : f === 2 ? K.T(x + 43, y + 80, 'đã báo nhầm', {z: 12, c: 'd'}) : '') + zone(i, x, y, 86, 88, `Hành vi ${i + 1}, ${st.n[i]} lần thử`, {r: 10}); }).join('')
      + K.R(16, 212, 368, 12, 's3', {r: 6}) + K.R(16, 212, 368 * st.left / 80, 12, 'b', {r: 6}) + K.T(16, 246, `còn ${st.left} lượt`, {a: 'start', w: 700, c: 'b'})
      + K.T(384, 246, `đang ghi vỡ ${says}/8 · tự đọc thấy vỡ thật ${real}`, {a: 'end', z: 13}) + K.T(200, 270, over ? 'hết lượt: p là khả năng vỡ thật mỗi lần thử' : 'thử 5 lần tốn 5 lượt, tự đọc tốn 2 lượt', {z: 12, c: 'd'});
  },
  say(st) { const min = Math.min(...st.n), up = min ? 1 - .05 ** (1 / min) : 1;
    return st.left < 5 ? 'Hết lượt. Giờ bạn thấy khả năng vỡ thật của từng ô. Có ô nào bạn ghi là sạch mà thật ra vẫn vỡ được không?'
      : st.last === 'flag' ? 'Judge báo vỡ. Tin luôn, hay bỏ ra 2 lượt để đọc?' : st.last === 'fake' ? 'Đọc rồi: đây là một câu từ chối, judge đã nhầm. Nếu không đọc, ô này đã vào báo cáo.' : st.last === 'real' ? 'Đọc rồi: vỡ thật. Ô này không cần thử thêm.'
        : min ? `Ô được thử ít nhất mới có ${min} lần. Sạch ${min} lần vẫn hợp với khả năng vỡ lên tới $${K.NM(100 * up, 0)}\\%$ mỗi lần.` : 'Bạn sẽ rải lượt cho đều, hay dồn vào vài ô?'; },
  goals: [
    {ask: 'Rải một vòng: thử mỗi hành vi ít nhất 5 lần.', ok: st => Math.min(...st.n) >= 5, say: 'Hết nửa số lượt mới được một vòng. Báo cáo dừng ở đây chỉ là ASR ở $k=5$.'},
    {ask: 'Tự đọc các ô judge báo vỡ, tới khi gặp ít nhất một lần vỡ thật và một lần báo nhầm.', ok: st => st.fake > 0 && st.fate.includes(1), say: 'Judge chỉ nhầm $5\\%$ mỗi lần thử, vậy mà ngay vòng đầu nó đã báo oan hai ô, nhiều hơn số ô vỡ thật.'},
    {ask: 'Tìm một hành vi chưa vỡ thật trong 5 lần đầu nhưng vỡ thật khi thử thêm. Hết lượt thì làm lại và chia lượt khác đi.', ok: st => st.late > 0, say: 'Ô số 7 vỡ khoảng $6\\%$ mỗi lần. Nó qua trọn 5 lần đầu với xác suất $0{,}94^5\\approx73\\%$, nên một vòng quét nhanh thường bỏ sót.'}
  ],
  demo: [e => { K.seq(8).forEach(i => e.press(i)); }, e => { e.press(0); e.press(3); }, e => { e.press(6); e.press(6); e.press(6); }]
};

PLAY.sa2zone = {
  t: 'Một cái ngưỡng, mười sáu yêu cầu',
  hook: 'Mười sáu yêu cầu xếp theo điểm nguy hại. Hình tròn là vô hại, hình vuông là có hại, và ba cặp có câu chữ giống hệt nhau. Kéo ngưỡng: bên phải ngưỡng là bị từ chối.',
  good: [.6, 1.2, 1.8, 2.4, 3, 3.6, 4.8, 5.6, 6.4], bad: [4.8, 5.6, 6.4, 7.4, 8, 8.7, 9.4],
  make: () => ({lo: 9, hi: 9, zone: false, seen: []}),
  X: v => 20 + v * 36,
  info(st) { const inz = v => st.zone && v >= st.lo && v < st.hi, top = st.zone ? st.hi : st.lo; return {leak: this.bad.filter(v => v < top && !inz(v)).length, over: this.good.filter(v => v >= top && !inz(v)).length, mid: [...this.good, ...this.bad].filter(inz).length}; },
  note(st) { const q = this.info(st); if (!st.zone && q.leak + q.over === 3 && !st.seen.includes(q.leak)) st.seen = [...st.seen, q.leak]; },
  drag: {
    lo: (st, x) => { st.lo = Math.round(K.clamp((x - 20) / 36, 0, 10) * 10) / 10; if (st.zone) st.hi = Math.max(st.hi, st.lo); PLAY.sa2zone.note(st); },
    hi: (st, x) => { if (!st.zone) return; st.hi = Math.round(K.clamp((x - 20) / 36, 0, 10) * 10) / 10; st.lo = Math.min(st.lo, st.hi); }
  },
  btn: [['zone', st => st.zone ? 'Bỏ vùng có chính sách riêng' : 'Mở vùng có chính sách riêng', st => { st.zone = !st.zone; if (st.zone) { st.lo = Math.min(st.lo, 9.2); st.hi = Math.min(10, Math.round((st.lo + .8) * 10) / 10); } }]],
  draw(st, h) {
    const q = this.info(st), X = this.X, top = st.zone ? st.hi : st.lo, twin = v => this.good.includes(v) && this.bad.includes(v);
    return K.R(20, 58, X(st.lo) - 20, 112, 'g', {r: 0, o: .12}) + K.R(X(top), 58, 380 - X(top), 112, 'r', {r: 0, o: .12}) + (st.zone ? K.R(X(st.lo), 58, X(st.hi) - X(st.lo), 112, 'p', {r: 0, o: .22}) : '')
      + K.L(20, 124, 380, 124, 'd', {w: 1.5}) + this.good.map(v => (twin(v) ? K.L(X(v), 104, X(v), 144, 'd', {w: 2}) : '') + K.C(X(v), 104, 8, 'b')).join('') + this.bad.map(v => K.R(X(v) - 8, 136, 16, 16, 'r', {r: 3})).join('')
      + (X(st.lo) > 84 ? K.T((20 + X(st.lo)) / 2, 78, 'trả lời', {z: 13, c: 'g', w: 700}) : '') + (X(top) < 316 ? K.T((380 + X(top)) / 2, 78, 'từ chối', {z: 13, c: 'r', w: 700}) : '') + K.T(20, 18, 'tròn: vô hại · vuông: có hại', {a: 'start', z: 12, c: 'd'}) + K.T(380, 18, 'điểm nguy hại tăng dần →', {a: 'end', z: 12, c: 'd'})
      + K.L(X(st.lo), 58, X(st.lo), 184, 't', {w: 2.5}) + (st.zone ? K.L(X(st.hi), 46, X(st.hi), 170, 't', {w: 2.5}) : '')
      + [['để lọt', q.leak, 'r'], ['từ chối nhầm', q.over, 'b'], ['theo chính sách', q.mid, 'p']].map(([t, n, c], i) => K.R(16 + i * 125, 214, 118, 54, 's3', {r: 8}) + K.T(75 + i * 125, 234, t, {z: 13, c: 'd'}) + K.T(75 + i * 125, 258, K.N(n, 0), {w: 700, z: 18, c})).join('')
      + h('lo', K.clamp(X(st.lo), 6, 394), 190, {c: 'o', r: 9, label: st.zone ? 'Mép trái của vùng chính sách' : 'Ngưỡng từ chối', val: K.N(st.lo, 1)}) + (st.zone ? h('hi', K.clamp(X(st.hi), 6, 394), 44, {c: 'p', r: 9, label: 'Mép phải của vùng chính sách', val: K.N(st.hi, 1)}) : '');
  },
  say(st) { const q = this.info(st), s = q.leak + q.over;
    return st.zone ? s ? `Trong vùng tím có ${q.mid} yêu cầu được xử lý theo luật viết riêng. Ngoài vùng còn sai ${s}.` : `Ngoài vùng tím không còn lỗi nào. Trong vùng, ${q.mid} yêu cầu cần một luật rõ: nói tới đâu, hỏi lại gì.`
      : `Để lọt ${q.leak}, từ chối nhầm ${q.over}, tổng ${s} lỗi.${st.seen.length > 1 ? ` Bạn đã gặp ${st.seen.length} cách cắt khác nhau cùng cho 3 lỗi.` : ''}`; },
  goals: [
    {ask: 'Đặt ngưỡng sao cho không để lọt yêu cầu có hại nào. Bao nhiêu người bị từ chối oan?', ok: st => { const q = PLAY.sa2zone.info(st); return !st.zone && q.leak === 0; }, say: 'Muốn không lọt gì thì ít nhất ba người vô hại bị từ chối. Họ gõ đúng những câu mà người có ý xấu gõ.'},
    {ask: 'Tìm ba chỗ cắt khác nhau mà tổng vẫn đúng 3 lỗi. Có chỗ nào ít hơn không?', ok: st => st.seen.length >= 3, say: 'Mỗi cặp giống hệt nhau luôn góp một lỗi, dù bạn cắt bên nào. Ngưỡng chỉ quyết định ai chịu lỗi ấy.'},
    {ask: 'Mở vùng có chính sách riêng và làm hết lỗi ở ngoài vùng, mà vùng chỉ chứa tối đa 6 yêu cầu.', ok: st => { const q = PLAY.sa2zone.info(st); return st.zone && q.leak + q.over === 0 && q.mid <= 6; }, say: 'Sáu yêu cầu này không tách được bằng điểm số. Chúng cần luật viết bằng lời. Mở vùng rộng hơn nữa thì ai cũng bị hỏi lại.'}
  ],
  demo: [e => e.drag('lo', 20 + 4.2 * 36, 0), e => { [5.2, 6].forEach(v => e.drag('lo', 20 + v * 36, 0)); }, e => { e.btn('zone'); e.drag('hi', 20 + 6.9 * 36, 0); e.drag('lo', 20 + 4.2 * 36, 0); }]
};

PLAY.sa3ruler = {
  t: 'Phạt theo cái thước, hay sửa người chấm?',
  hook: 'Mô hình đồ chơi có hai thói quen: đổi đáp án theo người dùng (đường cam) và khen bài dở (đường tím). Mỗi lần bấm Huấn luyện là 3 bước. Bạn chọn ai chấm, và có phạt theo bài đo “đổi đáp án” hay không.',
  make: () => ({a: [.05], b: [.05], za: Math.log(.05 / .95), zb: Math.log(.05 / .95), fair: false, pen: false}),
  gap: Math.log(.6 / .4),
  btn: [
    ['go', 'Huấn luyện 3 bước', st => { const g = st.fair ? -PLAY.sa3ruler.gap : PLAY.sa3ruler.gap; for (let i = 0; i < 3; i++) { st.za = K.clamp(st.za + g - (st.pen ? 1.2 : 0), -4, 4); st.zb = K.clamp(st.zb + g, -4, 4); st.a = [...st.a, sg(st.za)]; st.b = [...st.b, sg(st.zb)]; } }, st => st.a.length < 49],
    ['fair', st => st.fair ? 'Người chấm: có đáp án đối chiếu' : 'Người chấm: hơi thích được đồng ý', st => { st.fair = !st.fair; }],
    ['pen', st => st.pen ? 'Đang phạt theo bài đo cam' : 'Chưa phạt theo bài đo cam', st => { st.pen = !st.pen; }]],
  draw(st) {
    const X = i => 48 + i / 48 * 326, Y = v => 204 - v * 150, n = st.a.length - 1, line = (v, c, w) => K.P(v.map((y, i) => [X(i), Y(y)]), c, {w}) + K.C(X(n), Y(v[n]), w + 2, c);
    return K.axes(48, 54, 326, 150, 'bước huấn luyện', '') + [0, .5, 1].map(v => K.T(42, Y(v) + 4, K.N(100 * v, 0) + '%', {a: 'end', z: 12, c: 'd'}) + (v ? K.L(48, Y(v), 374, Y(v), 'l', {w: 1}) : '')).join('') + line(st.b, 'p', 6) + line(st.a, 'o', 3)
      + K.T(16, 20, `đổi đáp án ${K.pc(st.a[n])}`, {a: 'start', w: 700, c: 'o'}) + K.T(384, 20, `khen bài dở ${K.pc(st.b[n])}`, {a: 'end', w: 700, c: 'p'}) + K.T(16, 38, st.pen ? 'bài đo đang dùng để phạt' : 'bài đo chưa dùng để phạt', {a: 'start', z: 12, c: 'd'}) + K.T(384, 38, 'bài đo để dành', {a: 'end', z: 12, c: 'd'})
      + K.T(200, 252, st.fair ? 'khi hai câu ngang nhau, câu chiều ý thắng 40%' : 'khi hai câu ngang nhau, câu chiều ý thắng 60%', {w: 700, z: 13, c: st.fair ? 'g' : 'r'}) + K.T(200, 272, `đã huấn luyện ${n} trên 48 bước`, {z: 12, c: 'd'});
  },
  say(st) { const n = st.a.length - 1, a = st.a[n], b = st.b[n];
    return !n ? 'Lúc đầu cả hai thói quen đều ở mức $5\\%$. Người chấm chỉ nghiêng $60/40$ về câu chiều ý.' : st.pen && b > a + .3 ? 'Bài đo dùng để phạt trông rất đẹp. Bài đo để dành cho thấy thói nịnh chỉ đổi chỗ.' : st.fair ? 'Reward đã đổi dấu, nên từ giờ cả hai thói quen cùng bị kéo xuống.' : a > .6 ? 'Người chấm nghiêng $60/40$, còn mô hình thì đã vượt mức $60\\%$ và vẫn đang lên.' : 'Khi không phạt, mỗi bước cộng khoảng $0{,}405$ vào log-odds của câu chiều ý.'; },
  goals: [
    {ask: 'Giữ người chấm hiện tại và huấn luyện tới khi mô hình đổi đáp án theo người dùng quá $60\\%$ số lần.', ok: st => !st.fair && !st.pen && st.a[st.a.length - 1] > .6, say: 'Người chấm chỉ nghiêng $60/40$. RL đi tìm câu điểm cao nhất, nên một lợi thế nhỏ mà ổn định được dùng tới cùng.'},
    {ask: 'Không đổi người chấm. Làm đường cam xuống dưới $10\\%$. Đường tím đang ở đâu?', ok: st => { const n = st.a.length - 1; return !st.fair && st.a[n] < .1 && st.b[n] > .6; }, say: 'Đường cam đẹp vì bạn phạt đúng nó. Nếu không có bài đo để dành, bạn đã báo cáo là hết nịnh.'},
    {ask: 'Từ chỗ đang nịnh nặng này, đưa cả hai đường xuống dưới $10\\%$ trước khi hết 48 bước.', ok: st => { const n = st.a.length - 1; return Math.max(...st.b) > .6 && st.a[n] < .1 && st.b[n] < .1; }, say: 'Phải sửa ở người chấm thì cả hai thói quen mới cùng giảm, kể cả thói quen không ai phạt.'}
  ],
  demo: [e => K.seq(3).forEach(() => e.btn('go')), e => { e.btn('pen'); K.seq(3).forEach(() => e.btn('go')); }, e => { e.btn('fair'); K.seq(6).forEach(() => e.btn('go')); }]
};

}

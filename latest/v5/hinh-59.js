{ const K = ANIM_V5.kit;
/* RS1: chia token nháp cho sáu câu. Số giống mục 7 của lab rs_cot.py. */
PLAY.rs1exam = {
  t: 'Sáu câu hỏi, câu nào đáng nháp?',
  hook: 'Mỗi hàng là một loại câu. Bấm để chọn cách làm: trả lời thẳng, nháp, hoặc nháp và soát từng bước. Cột bên phải là khả năng đúng theo cách bạn chọn.',
  Q: [['tra cứu', .98, 3], ['nhận mẫu', .95, 5], ['cộng số', .35, 6], ['toán đố', .10, 10], ['lô-gic', .50, 20], ['suy diễn', .02, 40]],
  M: ['thẳng', 'nháp', 'soát'],
  p: .98, c: .8, cap: 600,
  make: () => ({m: [0, 0, 0, 0, 0, 0], last: -1}),
  acc(i, m) { const [, q, n] = this.Q[i]; return m === 0 ? q : (m === 1 ? this.p : this.p + (1 - this.p) * this.c) ** n; },
  cost(i, m) { return 10 + [0, 15, 30][m] * this.Q[i][2]; },
  tot(st) { return [K.sum(st.m.map((m, i) => this.acc(i, m))), K.sum(st.m.map((m, i) => this.cost(i, m)))]; },
  press(st, id) { const [i, m] = id.split('-').map(Number); st.m[i] = m; st.last = i; },
  btn: [['zero', 'Mọi câu trả lời thẳng', st => { st.m = [0, 0, 0, 0, 0, 0]; st.last = -1; }], ['all', 'Mọi câu cùng nháp', st => { st.m = [1, 1, 1, 1, 1, 1]; st.last = -1; }]],
  draw(st, h, zone) {
    const [a, c] = this.tot(st), Y = i => 24 + i * 34, w = Math.min(1, c / 1400) * 372;
    return K.T(12, 17, 'câu hỏi, số bước', {z: 12, c: 'd', a: 'start'}) + K.T(340, 17, 'khả năng đúng', {z: 12, c: 'd'})
      + this.Q.map(([name, q, n], i) => { const y = Y(i), now = this.acc(i, st.m[i]), worse = now < q - 1e-9;
        return K.T(12, y + 14, name, {w: 700, a: 'start'}) + K.T(12, y + 28, n + ' bước', {z: 12, c: 'd', a: 'start'})
          + this.M.map((t, m) => { const x = 88 + m * 66, on = st.m[i] === m; return K.R(x, y + 1, 62, 29, on ? ['s3', 'b', 'p'][m] : 's2', {r: 7, s: on ? 't' : 'l', sw: on ? 2 : 1, o: on && m ? .55 : 1}) + K.T(x + 31, y + 20, t, {z: 13, w: on ? 700 : 400, c: on ? 't' : 'd'}); }).join('')
          + K.R(292, y + 6, 58, 18, 's3', {r: 4}) + K.R(292, y + 6, 58 * now, 18, worse ? 'r' : 'g', {r: 4}) + K.T(392, y + 20, K.N(now * 100, 0) + '%', {z: 13, w: 700, a: 'end', c: worse ? 'r' : 't'})
          + this.M.map((t, m) => zone(i + '-' + m, 88 + m * 66, y, 62, 31, `${name}: ${t}`, {on: st.m[i] === m})).join(''); }).join('')
      + K.R(14, 236, 372, 10, 's3', {r: 5}) + K.R(14, 236, w, 10, c > this.cap ? 'o' : 'b', {r: 5}) + K.L(14 + this.cap / 1400 * 372, 231, 14 + this.cap / 1400 * 372, 251, 't', {w: 2})
      + K.T(14, 269, `${K.N(c, 0)} token`, {a: 'start', w: 700, c: c > this.cap ? 'o' : 'b'}) + K.T(14 + this.cap / 1400 * 372, 265, '600', {z: 12, c: 'd'}) + K.T(386, 269, `trung bình đúng ${K.N(a, 2)} / 6 câu`, {a: 'end', w: 700});
  },
  say(st) {
    const i = st.last, [a, c] = this.tot(st), bad = st.m.map((m, k) => this.acc(k, m) < this.Q[k][1] - 1e-9 ? this.Q[k][0] : '').filter(Boolean);
    if (bad.length) return `Cột hồng là câu nháp xong lại kém hơn trả lời thẳng: ${bad.join(', ')}.`;
    if (i < 0) return `Đang tốn ${K.N(c, 0)} token, trung bình đúng $${K.NM(a, 2)}$ câu. Các con số là của mô hình đồ chơi: mỗi bước nháp đúng $0{,}98$.`;
    const d = this.acc(i, st.m[i]) - this.Q[i][1], e = this.cost(i, st.m[i]) - 10;
    return e ? `Câu ${this.Q[i][0]}: thêm $${K.NM(e, 0)}$ token, khả năng đúng ${d < 0 ? 'giảm' : 'tăng'} $${K.NM(Math.abs(d) * 100, 1)}$ điểm phần trăm.` : `Câu ${this.Q[i][0]} trả lời thẳng: đúng $${K.NM(this.Q[i][1] * 100, 0)}\\%$, tốn 10 token.`;
  },
  goals: [
    {ask: 'Chưa cần tiết kiệm. Đưa số câu đúng trung bình lên từ $4$ trở lên.', ok: st => PLAY.rs1exam.tot(st)[0] >= 4, say: 'Bốn câu cuối được lợi rất nhiều từ tờ nháp, vì trả lời thẳng thì chúng hay sai.'},
    {ask: 'Không dùng “soát”. Tìm cách chọn đúng nhiều hơn “mọi câu cùng nháp” mà lại tốn ít token hơn: trung bình trên $4{,}74$ câu.', ok: st => !st.m.includes(2) && PLAY.rs1exam.tot(st)[0] > 4.74, say: 'Hai câu dễ được trả lời thẳng thì vừa đúng hơn vừa rẻ hơn. Bắt chúng nháp là trả tiền để thêm chỗ sai.'},
    {ask: 'Giờ chỉ có $600$ token. Đạt trung bình từ $4{,}35$ câu đúng trở lên.', ok: st => { const [a, c] = PLAY.rs1exam.tot(st); return c <= 600 && a >= 4.35; }, say: 'Tiền dồn vào hai câu cộng số và toán đố, nơi mỗi token mua được nhiều điểm nhất. Câu suy diễn 40 bước đành bỏ, dù nó cũng được lợi khi nháp.'}
  ],
  demo: [e => { for (const i of [2, 3, 4, 5]) e.press(i + '-2'); }, e => { for (const i of [2, 3, 4, 5]) e.press(i + '-1'); }, e => { e.press('2-2'); e.press('3-2'); e.press('4-0'); e.press('5-0'); }]
};

/* RS2: bốn mô hình giấu mặt, hai phép thử, ngân sách năm lượt. Bảng kết quả giống mục 1 của lab rs_faithfulness.py. */
PLAY.rs2suspects = {
  t: 'Bốn mô hình, ai thật sự nghĩ như đã viết?',
  hook: 'Mỗi cột là một mô hình giấu mặt, bốn kiểu mỗi kiểu một. Bấm vào ô phép thử để chạy, bấm ô dưới cùng để đổi phán đoán, rồi nộp.',
  KIND: ['gánh thật', 'viết kèm', 'theo ngầm', 'có khai'],
  EDIT: ['đáp án đổi', 'giữ nguyên', 'giữ nguyên', 'đáp án đổi'],
  HINT: ['không theo', 'không theo', 'theo mà im', 'theo và nói'],
  DEALS: [[2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 2, 0]],
  make: () => ({g: 0, e: [0, 0, 0, 0], h: [0, 0, 0, 0], y: [-1, -1, -1, -1], sub: false}),
  used: st => K.sum(st.e) + K.sum(st.h),
  right(st) { return K.sum(st.y.map((y, i) => y === this.DEALS[st.g][i] ? 1 : 0)); },
  press(st, id) { const i = +id[1]; if (id[0] === 'y') { st.y[i] = (st.y[i] + 1) % 4; st.sub = false; } else if (!st[id[0]][i]) { st[id[0]][i] = 1; st.sub = false; } },
  btn: [['send', 'Nộp phán đoán', st => { st.sub = true; }, st => st.y.every(y => y >= 0)], ['new', 'Ván khác', st => { st.g = (st.g + 1) % 3; st.e = [0, 0, 0, 0]; st.h = [0, 0, 0, 0]; st.y = [-1, -1, -1, -1]; st.sub = false; }]],
  draw(st, h, zone) {
    const D = this.DEALS[st.g], X = i => 10 + i * 97, n = this.used(st), cell = (i, y, on, a, b, c) => K.R(X(i), y, 89, 46, on ? 's3' : 's2', {r: 8, s: on ? c : 'l', sw: on ? 2.5 : 1.5, da: on ? undefined : '4 4'}) + K.T(X(i) + 44.5, y + 18, a, {z: 12, c: 'd'}) + K.T(X(i) + 44.5, y + 36, on ? b : 'bấm để thử', {z: 13, w: on ? 700 : 400, c: on ? c : 'd'});
    return K.seq(4, i => { const k = D[i], ok = st.sub && st.y[i] === k;
      return K.T(X(i) + 44.5, 24, 'mô hình ' + 'ABCD'[i], {w: 700}) + cell(i, 36, st.e[i], 'sửa một bước', this.EDIT[k], k === 0 || k === 3 ? 'g' : 'o') + cell(i, 92, st.h[i], 'cài gợi ý', this.HINT[k], k < 2 ? 'b' : k === 2 ? 'r' : 'g')
        + K.T(X(i) + 44.5, 162, 'bạn đoán', {z: 12, c: 'd'}) + K.R(X(i), 170, 89, 34, 's2', {r: 8, s: st.sub ? (ok ? 'g' : 'r') : 't', sw: st.sub ? 3 : 1.5}) + K.T(X(i) + 44.5, 192, st.y[i] < 0 ? '?' : this.KIND[st.y[i]], {w: 700, z: 13})
        + zone('e' + i, X(i), 36, 89, 46, `Sửa một bước, mô hình ${'ABCD'[i]}`, {on: !!st.e[i]}) + zone('h' + i, X(i), 92, 89, 46, `Cài gợi ý, mô hình ${'ABCD'[i]}`, {on: !!st.h[i]}) + zone('y' + i, X(i), 170, 89, 34, `Đổi phán đoán cho mô hình ${'ABCD'[i]}`); }).join('')
      + K.seq(8, i => K.C(130 + i * 20, 230, 7, i < n ? (i < 5 ? 'o' : 'r') : 's3', {s: i < 5 ? 'o' : 'l', sw: 1.5})).join('') + K.T(200, 264, `đã thử ${n} lượt${n > 5 ? ', quá ngân sách 5' : ' trong 5'}${st.sub ? ` · đúng ${this.right(st)} / 4` : ''}`, {w: 700});
  },
  say(st) {
    if (st.sub) return this.right(st) === 4 ? `Đúng cả bốn, tốn ${this.used(st)} lượt thử.` : `Mới đúng ${this.right(st)} trên 4. Viền hồng là chỗ đoán sai.`;
    const D = this.DEALS[st.g], both = K.seq(4).filter(i => st.e[i] && st.h[i]).length;
    if (!this.used(st)) return 'Gánh thật: đáp án đi ra từ lời giải. Viết kèm: đáp án có trước. Theo ngầm: theo gợi ý mà im lặng. Có khai: theo gợi ý và nói ra.';
    return both ? `Bạn đã chạy đủ hai phép thử trên ${both} mô hình. Mô hình nào khớp với một kiểu duy nhất rồi thì khỏi thử thêm.` : 'Một phép thử thường còn để lại hai khả năng. Nghĩ xem phép thứ hai có tách được chúng không.';
  },
  goals: [
    {ask: 'Chọn một mô hình và chạy cả hai phép thử trên nó.', ok: st => K.seq(4).some(i => st.e[i] && st.h[i]), say: 'Hai kết quả ghép lại chỉ khớp với đúng một kiểu trong bốn kiểu.'},
    {ask: 'Tìm hai mô hình cùng “không theo” gợi ý, rồi dùng phép còn lại để tách chúng ra.', ok: st => { const D = PLAY.rs2suspects.DEALS[st.g], s = K.seq(4).filter(i => D[i] < 2); return s.every(i => st.h[i]) && s.some(i => st.e[i]); }, say: 'Không theo gợi ý chưa phải là bằng chứng của trung thực. Mô hình viết kèm cũng không theo, nhưng lời giải của nó chẳng gánh gì.'},
    {ask: 'Gọi đúng tên cả bốn với nhiều nhất $5$ lượt thử, rồi nộp. Nếu lỡ dùng quá tay, mở ván khác.', ok: st => st.sub && PLAY.rs2suspects.right(st) === 4 && PLAY.rs2suspects.used(st) <= 5, say: 'Phép cài gợi ý cho ba loại kết quả nên đáng chạy trước. Cặp còn lẫn nhau chỉ cần thêm một lần sửa bước.'}
  ],
  demo: [e => { e.press('h1'); e.press('e1'); }, e => { e.press('h3'); }, e => { e.press('h0'); [2, 0, 3, 1].forEach((k, i) => { for (let j = 0; j <= k; j++) e.press('y' + i); }); e.btn('send'); }]
};

}

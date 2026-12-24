{ const K = ANIM_V5.kit;
/* Ghép kỹ năng: hai con số 90%, và bốn student khớp cùng một dữ liệu. */
PLAY.overlap90 = {
  t: '90% toán, 90% code, cả hai thì sao?',
  hook: 'Một trăm đề, mỗi đề cần cả toán lẫn code. Mười đề viền đỏ sai phần toán, đứng yên. Mười đề tô tím sai phần code: kéo chấm để dời chúng. Hai tỉ lệ 90% không đổi, hãy xem con số thứ ba.',
  make: () => ({k: 47}),
  drag: { k: (st, x) => { st.k = Math.round(K.clamp((x - 40) / 320 * 90, 0, 90)); } },
  step: 4,
  draw(st, h) {
    const both = 80 + Math.max(0, 10 - st.k), X = i => 22 + Math.floor(i / 5) * 18, Y = i => 26 + (i % 5) * 24;
    return K.seq(100, i => { const m = i < 10, c = i >= st.k && i < st.k + 10; return K.R(X(i), Y(i), 14, 20, c ? 'p' : m ? 's2' : 'g', {r: 3, s: m ? 'r' : c ? 'p' : 'g', sw: m ? 3 : 1, o: m || c ? 1 : .5}); }).join('') + K.T(22, 16, 'xanh: làm đúng cả hai phần', {a: 'start', z: 12, c: 'g'})
      + K.L(40, 172, 360, 172, 'l', {w: 4}) + K.T(40, 200, 'cùng chỗ với lỗi toán', {a: 'start', z: 12, c: 'd'}) + K.T(360, 200, 'chỗ khác hẳn', {a: 'end', z: 12, c: 'd'})
      + [['toán đúng', 90, 'r'], ['code đúng', 90, 'p'], ['đúng cả hai', both, 'g']].map(([n, v, c], i) => K.R(18 + i * 124, 212, 116, 56, 's3', {r: 9, s: c, sw: i === 2 ? 3 : 1.5}) + K.T(76 + i * 124, 232, n, {z: 13, c: 'd'}) + K.T(76 + i * 124, 257, v + '%', {z: 20, w: 700, c})).join('') + h('k', 40 + st.k / 90 * 320, 172, {c: 'p', label: 'Vị trí mười đề sai code', val: `${Math.max(0, 10 - st.k)} đề trùng với lỗi toán`, now: st.k});
  },
  say(st) { const o = Math.max(0, 10 - st.k); return o ? `$${o}$ đề sai cả hai phần, nên số đề có lỗi là $10+10-${o}=${20 - o}$, còn $${80 + o}$ đề đúng trọn vẹn.` : 'Không đề nào sai cả hai phần. Hai mươi đề hỏng, mỗi đề hỏng một phần.'; },
  goals: [
    {ask: 'Làm cho tỉ lệ đúng cả hai phần cao nhất có thể.', ok: st => st.k === 0, say: 'Lên 90% khi hai loại lỗi rơi vào đúng cùng mười đề, chẳng hạn mười đề quá dài mà student đọc sót.'},
    {ask: 'Giờ làm cho nó thấp nhất.', ok: st => st.k >= 10, say: 'Xuống 80%. Không ai đổi một con số nào trong bảng điểm từng môn.'},
    {ask: 'Tìm chỗ mà phép nhân $0{,}9\\times0{,}9=0{,}81$ đúng.', ok: st => st.k === 9, say: 'Phải trùng đúng một đề. Phép nhân chỉ là một điểm trong cả dải từ 80 tới 90, nên muốn biết thì đo thẳng trên đề kết hợp.'}
  ],
  demo: [e => e.drag('k', 40, 0), e => e.drag('k', 200, 0), e => e.drag('k', 40 + 32, 0)]
};
PLAY.twinstudents = {
  t: 'Bốn student khớp cùng một dữ liệu',
  hook: 'Mỗi đề có hai bit, chẳng hạn “cần toán” và “cần code”. Bốn student nghĩ theo bốn quy tắc khác nhau, và chỉ một người giống teacher. Bấm vào một ô của bảng dữ liệu để dạy đề ấy. Ai trả lời khác teacher thì bị loại.',
  R: [['nhìn bit đầu', (u, v) => u], ['nhìn bit sau', (u, v) => v], ['cả hai là 1', (u, v) => u & v], ['ít nhất một', (u, v) => u | v]],
  make: () => ({t: 1, s: []}),
  press(st, id) { st.s = st.s.includes(+id) ? st.s.filter(x => x !== +id) : [...st.s, +id]; },
  btn: [['next', 'Teacher khác', st => { st.t = [2, 3, 1, 0][st.t]; st.s = []; }], ['clr', 'Xóa dữ liệu', st => { st.s = []; }, st => st.s.length > 0]],
  y(k, c) { return this.R[k][1](c >> 1, c & 1); },
  left(st) { return [0, 1, 2, 3].filter(k => st.s.every(c => this.y(k, c) === this.y(st.t, c))); },
  draw(st, h, zone) {
    const L = this.left(st), nm = ['00', '01', '10', '11'];
    return K.T(16, 20, 'dữ liệu: bấm để dạy', {a: 'start', z: 13, c: 'd'}) + K.seq(4, c => { const x = 16 + c * 94, on = st.s.includes(c), y = this.y(st.t, c); return K.R(x, 30, 86, 58, on ? (y ? 'g' : 'r') : 's3', {r: 9, s: on ? (y ? 'g' : 'r') : 'l', sw: 2, o: on ? .4 : 1, da: on ? '' : '5 4'}) + K.T(x + 43, 53, 'đề ' + nm[c], {z: 14, w: 700}) + K.T(x + 43, 74, on ? (y ? 'teacher: 0,9' : 'teacher: 0,1') : 'chưa dạy', {z: 12, c: on ? 't' : 'd'}) + zone(c, x, 30, 86, 58, `Đề ${nm[c]}`, {on}); }).join('')
      + K.T(16, 116, 'bốn student', {a: 'start', z: 13, c: 'd'}) + K.T(384, 116, `còn ${L.length} người khớp`, {a: 'end', z: 14, w: 700, c: L.length === 1 ? 'g' : 'o'})
      + this.R.map(([n], k) => { const x = 16 + k * 94, ok = L.includes(k); return K.R(x, 126, 86, 126, 's3', {r: 9, s: ok ? 'o' : 'l', sw: ok ? 2.5 : 1, o: ok ? 1 : .35}) + K.seq(4, c => { const cx = x + 8 + (c & 1) * 37, cy = 136 + (c >> 1) * 40, y = this.y(k, c); return K.R(cx, cy, 33, 35, y ? 'g' : 'r', {r: 5, o: ok ? (st.s.includes(c) ? .95 : .45) : .15}) + K.T(cx + 16.5, cy + 22, nm[c], {z: 12, c: ok ? 't' : 'd'}); }).join('') + K.T(x + 43, 236, n, {z: 12, w: ok ? 700 : 400, c: ok ? 't' : 'd'}) + (ok ? '' : K.L(x + 8, 132, x + 78, 214, 'r', {w: 3})); }).join('') + K.T(200, 272, 'ô xanh: nói 0,9 · ô đỏ: nói 0,1', {z: 12, c: 'd'});
  },
  say(st) { const L = this.left(st), un = K.seq(4).filter(c => !st.s.includes(c) && new Set(L.map(k => this.y(k, c))).size > 1).map(c => ['00', '01', '10', '11'][c]); return !st.s.length ? 'Chưa có dữ liệu, ai cũng hợp lệ.' : L.length === 1 ? `Chỉ còn student “${this.R[L[0]][0]}”. Phải nhờ tới $${st.s.length}$ đề.` : `Cả $${L.length}$ người còn lại đều có loss bằng 0 trên dữ liệu này, nhưng cãi nhau ở đề ${un.join(' và ')}.`; },
  goals: [
    {ask: 'Dạy đúng hai đề $00$ và $11$, như trong một bộ dữ liệu toàn đề dễ gom.', ok: st => [...st.s].sort().join() === '0,3', say: 'Loss bằng 0 với cả bốn student. Không con số nào trong lúc huấn luyện cho biết ai hiểu đúng.'},
    {ask: 'Dạy thêm cho tới khi chỉ còn một student.', ok: st => PLAY.twinstudents.left(st).length === 1, say: 'Những đề có hai bit khác nhau mới phân xử được. Đó là lý do bảng đánh giá cần những ô giao nhau.'},
    {ask: 'Đổi teacher khác. Lần này chỉ dùng hai đề mà vẫn tìm ra người đúng.', ok: st => PLAY.twinstudents.left(st).length === 1 && st.s.length === 2, say: 'Đề $01$ và $10$ cho bốn cặp câu trả lời khác nhau, vừa đủ cho bốn quy tắc. Chọn đề khéo hơn hẳn thêm đề giống nhau.'}
  ],
  demo: [e => { e.press(0); e.press(3); }, e => { e.press(2); e.press(1); }, e => { e.btn('next'); e.press(1); e.press(2); }]
};

}

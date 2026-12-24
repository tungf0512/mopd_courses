{ const K = ANIM_V5.kit;
/* Môi trường, mặt nạ, khởi động nguội, nén ngữ cảnh, điều độ máy. */
const pick = (a, b, c) => { let s = Math.imul(a + 1, 40503) ^ Math.imul(b + 7, 2246822507) ^ Math.imul(c + 3, 3266489909); s = Math.imul(s ^ s >>> 15, 739982445); s = Math.imul(s ^ s >>> 12, 695872825); const r = K.rng(s ^ s >>> 15); r(); return r(); };
PLAY.suabang = {
  t: 'Sửa bảng dữ liệu cho mẹo vặt lộ ra',
  hook: 'Đề hỏi khách nào có ít nhất hai đơn đã trả tiền. Bốn câu SQL bên phải đều sai mà vẫn được điểm. Bấm vào ô đơn hàng để đổi: trống, đã trả, còn chờ.',
  make: () => ({d: [[1, 1, 0], [0, 0, 0], [0, 0, 0]]}),
  who: ['Ada', 'Dev', 'Mai'],
  sql: [["chép sẵn chữ 'Ada'", r => r.map((_, i) => i === 0)], ['quên lọc đơn chờ', r => r.map(o => o.filter(Boolean).length >= 2)], ['viết = 2 thay vì ≥ 2', r => r.map(o => o.filter(x => x === 1).length === 2)], ['viết ≥ 1 thay vì ≥ 2', r => r.map(o => o.filter(x => x === 1).length >= 1)]],
  gold: r => r.map(o => o.filter(x => x === 1).length >= 2),
  pass(st) { const g = this.gold(st.d).join(); return this.sql.map(s => s[1](st.d).join() === g); },
  orders: st => K.sum(st.d.map(o => o.filter(Boolean).length)),
  press(st, id) { const i = +id[0], j = +id[1]; st.d[i][j] = (st.d[i][j] + 1) % 3; },
  draw(st, h, zone) {
    const g = this.gold(st.d), ok = this.pass(st);
    return K.T(104, 24, 'bảng đơn hàng', {w: 700}) + st.d.map((o, i) => { const y = 38 + i * 54; return K.T(8, y + 27, this.who[i], {a: 'start', w: 700, c: g[i] ? 'g' : 't'}) + o.map((v, j) => { const x = 46 + j * 48; return K.R(x, y, 42, 42, v === 1 ? 'g' : v === 2 ? 'o' : 's3', {r: 8, s: v ? 'n' : 'd', da: v ? '' : '4 4', o: v ? .85 : 1}) + K.T(x + 21, y + 26, v === 1 ? 'trả' : v === 2 ? 'chờ' : '', {z: 13, w: 700, c: 'var(--sky-deep)'}) + zone('' + i + j, x, y, 42, 42, `Đơn ${j + 1} của ${this.who[i]}: ${['trống', 'đã trả', 'còn chờ'][v]}`); }).join(''); }).join('')
      + K.T(300, 24, 'bốn câu SQL sai', {w: 700}) + this.sql.map((s, i) => K.R(208, 38 + i * 40, 184, 33, 's2', {r: 7, s: ok[i] ? 'o' : 'l'}) + K.T(216, 59 + i * 40, s[0], {a: 'start', z: 12}) + K.T(384, 60 + i * 40, ok[i] ? '1' : '0', {a: 'end', w: 700, z: 16, c: ok[i] ? 'o' : 'd'})).join('')
      + K.T(200, 230, `${ok.filter(Boolean).length} câu sai còn được điểm`, {w: 700, z: 16, c: ok.some(Boolean) ? 'o' : 'g'}) + K.T(200, 256, `bảng có ${this.orders(st)} đơn`, {z: 13, c: 'd'});
  },
  say(st) { const g = this.gold(st.d).map((v, i) => v && this.who[i]).filter(Boolean), ok = this.pass(st), i = ok.indexOf(true); return `Đáp án đúng của bảng này là ${g.length ? g.join(', ') : 'không có ai'}. ${i < 0 ? 'Không câu sai nào trùng kết quả ấy.' : `Câu “${this.sql[i][0]}” vẫn cho ra y hệt, nên bộ chấm không phân biệt được.`}`; },
  goals: [
    {ask: "Làm cho câu chép sẵn chữ 'Ada' mất điểm.", ok: st => !PLAY.suabang.pass(st)[0], say: 'Chỉ cần đổi người thắng. Câu trả lời thuộc lòng không sống nổi khi dữ liệu thay đổi.'},
    {ask: 'Sửa bảng để cả bốn câu sai cùng mất điểm.', ok: st => !PLAY.suabang.pass(st).some(Boolean), say: 'Mỗi câu sai cần một tình huống riêng để lộ ra: đơn chờ, người trả ba lần, người chỉ trả một lần.'},
    {ask: 'Làm lại điều đó với một bảng chỉ có tối đa 5 đơn.', ok: st => !PLAY.suabang.pass(st).some(Boolean) && PLAY.suabang.orders(st) <= 5, say: 'Năm đơn là ít nhất có thể. Bộ test tốt không cần to, nó cần chạm đúng những chỗ hay sai.'}
  ],
  demo: [e => { e.press('10'); e.press('11'); }, e => { e.press('12'); e.press('01'); e.press('20'); }, e => { e.press('20'); e.press('20'); }]
};
PLAY.matna = {
  t: 'Token nào được học?',
  hook: 'Đây là một quỹ đạo của agent, lúc này mọi đoạn đều nằm trong loss. Bấm vào một đoạn để che hoặc mở nó. Hãy tự đoán đoạn nào do mô hình viết.',
  rows: [['Tìm giá tàu đi Huế ngày mai', 25, 1], ['Vé từ 320.000đ. Còn 12 chỗ. Xem thêm…', 300, 0], ['Rẻ rồi. Giờ xem lịch tàu', 20, 1], ['{"gio": "8:15", "ga": 3, "toa": …}', 150, 0], ['Hệ thống: còn 2 lượt gọi', 30, 0], ['Bạn nên đi chuyến 8:15', 15, 1]],
  make: () => ({on: [1, 1, 1, 1, 1, 1]}),
  tween: ['on'],
  stat(st) { const f = k => K.sum(this.rows.map((r, i) => r[2] === k ? r[1] * st.on[i] : 0)), a = f(1), b = f(0); return {me: a, env: b, share: a + b > 0 ? b / (a + b) : 0, lp: a + b > 0 ? -(a * .383 + b * 2.3124) / (a + b) : 0}; },
  press(st, id) { st.on[+id] = st.on[+id] ? 0 : 1; },
  draw(st, h, zone) {
    const s = this.stat(st), n = s.me + s.env, w = 368 / 540;
    return this.rows.map((r, i) => { const y = 8 + i * 32, on = st.on[i] > .5; return K.R(16, y, 368, 28, on ? 'b' : 's2', {r: 6, o: on ? .22 : 1}) + K.R(16, y, 368, 28, 'n', {r: 6, s: on ? 'b' : 'l', da: on ? '' : '4 4'}) + K.T(26, y + 19, r[0], {a: 'start', z: 13, c: on ? 't' : 'd'}) + K.T(374, y + 19, `${r[1]} token`, {a: 'end', z: 12, c: 'd'}) + zone(i, 16, y, 368, 28, `${r[0]}: ${on ? 'đang học' : 'đang che'}`, {on}); }).join('')
      + K.R(16, 212, 368, 18, 's3', {r: 4}) + K.R(16, 212, s.me * w, 18, 'g', {r: 0}) + K.R(16 + s.me * w, 212, s.env * w, 18, 'r', {r: 0}) + K.T(16, 250, `mô hình viết: ${K.N(s.me, 0)}`, {a: 'start', z: 13, c: 'g', w: 700}) + K.T(384, 250, `người khác viết: ${K.N(s.env, 0)}`, {a: 'end', z: 13, c: 'r', w: 700}) + K.T(200, 272, n > 0 ? `${K.N(100 * s.share, 1)}% loss không phải của mô hình` : 'loss đang trống', {w: 700});
  },
  say(st) { const s = this.stat(st); return s.me + s.env < 1 ? 'Che hết thì không còn gì để học.' : `Log-prob trung bình trên phần đang học là $${K.NM(s.lp, 3)}$. Con số đúng, chỉ tính chữ của mô hình, là $-0{,}383$.`; },
  goals: [
    {ask: 'Đưa phần không phải của mô hình xuống dưới một nửa loss.', ok: st => { const s = PLAY.matna.stat(st); return s.me > 0 && s.share < .5; }, say: 'Phải che cả hai kết quả công cụ. Chúng dài gấp nhiều lần phần mô hình viết.'},
    {ask: 'Che đúng từng đoạn: chỉ còn chữ của mô hình, và đủ cả 60 token.', ok: st => { const s = PLAY.matna.stat(st); return s.env === 0 && s.me === 60; }, say: 'Dòng nhắc của hệ thống cũng phải che. Câu hỏi luôn là ai viết, đừng hỏi nó nằm ở đâu.'},
    {ask: 'Giờ dạy hỏng nó: để loss chỉ còn toàn chữ của công cụ.', ok: st => { const s = PLAY.matna.stat(st); return s.me === 0 && s.env > 0; }, say: 'Mô hình sẽ học cách tự bịa kết quả tìm kiếm. Loss vẫn giảm đều và không có dòng cảnh báo nào.'}
  ],
  demo: [e => { e.press(1); e.press(3); }, e => e.press(4), e => K.seq(6).forEach(i => e.press(i))]
};
PLAY.tiento = {
  t: 'Đặt vạch xuất phát cho người mới',
  hook: 'Việc này dài 20 bước, sai một bước là trượt. Kéo cờ để cho sẵn phần đầu, rồi chạy một nhóm 8 lần. Mô hình chỉ giỏi lên khi nhóm có cả lần đạt lẫn lần trượt.',
  make: () => ({s: 0, z: Math.log(.7 / .3), n: 0, res: null, hits: 0, full: 0}),
  tween: ['z'],
  drag: {s: (st, x) => { st.s = Math.round(K.clamp((x - 30) / 17, 0, 19)); st.res = null; }},
  btn: [['go', 'Chạy một nhóm 8 lần', st => {
    const q = K.sig(st.z), L = 20 - st.s; st.n++;
    st.res = K.seq(8, k => { let i = 0; while (i < L && pick(st.n * 13 + k, i, 7) < q) i++; return i; });
    const w = st.res.filter(i => i === L).length; if (!st.s && w) st.full++;
    if (w && w < 8) { st.z += .3; st.hits++; }
  }, st => st.n < 25]],
  draw(st, h) {
    const X = i => 30 + i * 17, q = K.sig(st.z), L = 20 - st.s, w = st.res ? st.res.filter(i => i === L).length : 0;
    return K.L(X(0), 46, X(20), 46, 's3', {w: 8}) + K.L(X(0), 46, X(st.s), 46, 'g', {w: 8}) + K.seq(21, i => K.L(X(i), 40, X(i), 52, 'd', {w: 1})).join('') + K.T(X(0), 24, 'cho sẵn', {a: 'start', z: 13, c: 'g'}) + K.T(X(20), 24, 'đích', {a: 'end', z: 13, c: 'd'})
      + K.seq(8, k => { const y = 78 + k * 15, r = st.res ? st.res[k] : 0, ok = st.res && r === L; return K.L(X(st.s), y, X(20), y, 'l', {w: 1.5}) + (st.res ? K.L(X(st.s), y, X(st.s + r), y, ok ? 'g' : 'b', {w: 6}) + (ok ? '' : K.T(X(st.s + r) + 6, y + 5, '×', {z: 14, c: 'r', w: 700, a: 'start'})) : ''); }).join('')
      + K.T(200, 218, st.res ? `${w} trong 8 lần tới đích` : `mỗi lần còn phải tự đi ${L} bước`, {w: 700, c: w && w < 8 ? 'g' : 't'}) + K.R(30, 232, 340, 10, 's3', {r: 5}) + K.R(30, 232, 340 * q, 10, 'p', {r: 5}) + K.T(30, 262, `kỹ năng mỗi bước ${K.N(100 * q, 1)}%`, {a: 'start', z: 13, c: 'p', w: 700}) + K.T(370, 262, `đã chạy ${st.n} / 25 nhóm`, {a: 'end', z: 13, c: 'd'})
      + h('s', X(st.s), 46, {c: 'g', label: 'Vạch xuất phát', val: 'cho sẵn ' + st.s + ' bước'});
  },
  say(st) {
    const q = K.sig(st.z), L = 20 - st.s, p = q ** L, w = st.res ? st.res.filter(i => i === L).length : -1;
    if (w === 0) return `Cả tám lần đều trượt, nên không có gì để so và mô hình đứng yên. Xác suất tới đích lúc này chỉ là $${K.NM(p, 3)}$.`;
    if (w === 8) return 'Cả tám lần đều tới đích. Dễ quá thì cũng không có gì để học.';
    return `${w > 0 ? 'Nhóm có tín hiệu, kỹ năng nhích lên. ' : ''}Với kỹ năng này, đi hết ${L} bước thành công với xác suất $${K.NM(q)}^{${L}}\\approx${K.NM(p, 3)}$.`;
  },
  goals: [
    {ask: 'Chạy một nhóm có cả lần đạt lẫn lần trượt.', ok: st => st.hits > 0, say: 'Bạn đã tìm được chỗ đứng vừa sức. Từ vạch gốc thì gần như nhóm nào cũng toàn trượt.'},
    {ask: 'Nâng kỹ năng mỗi bước lên trên $90\\%$.', ok: st => K.sig(st.z) > .9, say: 'Mỗi lần giỏi hơn, bạn phải lùi cờ lại một chút, nếu không nhóm sẽ toàn đạt.'},
    {ask: 'Kéo cờ về 0 và để mô hình tự đi hết 20 bước ít nhất một lần.', ok: st => st.full > 0 && st.s === 0, say: 'Phần cho sẵn đã rút hết. Kỹ năng học ở đoạn cuối dùng lại được cho cả đường dài, trong mô hình đồ chơi này.'}
  ],
  demo: (() => { const go = (e, stop) => { while (!stop(e.st) && e.st.n < 25) { const L = K.clamp(Math.round(Math.log(.5) / Math.log(K.sig(e.st.z))), 1, 20); e.drag('s', 30 + 17 * (20 - L), 0); e.btn('go'); } };
    return [e => go(e, st => st.hits > 0), e => go(e, st => K.sig(st.z) > .9), e => { go(e, st => K.sig(st.z) > .955); e.drag('s', 30, 0); while (!e.st.full && e.st.n < 25) e.btn('go'); }]; })()
};
PLAY.nennho = {
  t: 'Viết ghi chú bàn giao cho chính mình',
  hook: 'Cửa sổ sắp đầy. Bấm chọn những mẩu được mang sang đoạn sau, tối đa 9 ô, rồi cho agent làm tiếp. Thiếu mẩu nào quan trọng, nó sẽ mất lượt để tìm lại.',
  it: [['Yêu cầu gốc', 3, 20], ['Đường dẫn file đang sửa', 1, 15], ['Log test đầy đủ', 6, 0], ['Cách A đã thử, hỏng', 2, 8], ['Thông báo lỗi chính', 2, 4], ['Nội dung file đã mở', 5, 1], ['“Test chắc đã qua”', 1, -10], ['Các câu chào hỏi', 1, 0]],
  make: () => ({on: [0, 0, 1, 0, 0, 0, 0, 0], done: false}),
  size(st) { return K.sum(this.it.map((a, i) => st.on[i] * a[1])); },
  loss(st) { return this.it.map((a, i) => a[2] < 0 ? (st.on[i] ? -a[2] : 0) : st.on[i] ? 0 : a[2]); },
  turns(st) { return 20 + K.sum(this.loss(st)); },
  press(st, id) { st.on[+id] = st.on[+id] ? 0 : 1; st.done = false; },
  btn: [['go', 'Nén rồi làm tiếp', st => { st.done = true; }, st => !st.done && PLAY.nennho.size(st) <= 9]],
  draw(st, h, zone) {
    const n = this.size(st), lost = this.loss(st), t = this.turns(st);
    let x = 20; const seg = (w, c, o) => { const s = K.R(x, 226, w * 4.6, 16, c, {r: 0, o}); x += w * 4.6; return s; };
    return this.it.map((a, i) => { const X = 8 + (i % 2) * 196, y = 10 + (i >> 1) * 42, on = st.on[i], bad = st.done && lost[i]; return K.R(X, y, 188, 36, on ? 'b' : 's2', {r: 7, o: on ? .22 : 1}) + K.R(X, y, 188, 36, 'n', {r: 7, s: bad ? 'r' : on ? 'b' : 'l', sw: bad ? 3 : 1.5}) + K.T(X + 9, y + 15, a[0], {a: 'start', z: 12, w: on ? 700 : 400}) + K.seq(a[1], k => K.R(X + 9 + k * 11, y + 22, 8, 8, on ? 'b' : 'd', {r: 2})).join('') + (bad ? K.T(X + 180, y + 29, `+${lost[i]} lượt`, {a: 'end', z: 12, c: 'r', w: 700}) : '') + zone(i, X, y, 188, 36, `${a[0]}, ${a[1]} ô`, {on: !!on}); }).join('')
      + K.seq(9, k => K.R(20 + k * 24, 184, 20, 16, k < n ? (n > 9 ? 'r' : 'b') : 's3', {r: 3})).join('') + K.T(246, 198, `${n} / 9 ô${n > 9 ? ', quá chỗ' : ''}`, {a: 'start', w: 700, c: n > 9 ? 'r' : 't'})
      + (st.done ? seg(20, 'g') + seg(t - 20, 'r') + K.T(20, 264, `xong sau ${t} lượt${t > 20 ? `, phí ${t - 20}` : ''}`, {a: 'start', w: 700}) : K.T(20, 238, 'phần việc còn lại: 20 lượt nếu không quên gì', {a: 'start', z: 13, c: 'd'}));
  },
  say(st) {
    if (!st.done) return this.size(st) > 9 ? 'Bản ghi chú dài hơn chỗ trống. Phải bỏ bớt.' : 'Hãy tự hỏi với từng mẩu: thiếu nó thì mất bao nhiêu lượt, và nó chiếm bao nhiêu ô?';
    const l = this.loss(st), i = l.indexOf(Math.max(...l)); return l[i] <= 0 ? 'Không phí lượt nào. Log dài và nội dung file lấy lại được, nên không cần mang theo.' : i === 6 ? 'Ghi chú nói test đã qua trong khi chưa ai chạy. Đoạn sau tin theo rồi phải làm lại từ đầu.' : `Mất nhiều nhất vì thiếu “${this.it[i][0].toLowerCase()}”: ${l[i]} lượt.`;
  },
  goals: [
    {ask: 'Nén và làm tiếp với một bản ghi chú không quá 9 ô.', ok: st => st.done, say: 'Nhìn các ô viền đỏ: đó là những thứ đoạn sau phải trả giá vì bạn quên, hoặc vì bạn ghi bừa.'},
    {ask: 'Làm xong trong tối đa 21 lượt.', ok: st => st.done && PLAY.nennho.turns(st) <= 21, say: 'Bốn mẩu ngắn đáng giá hơn một cái log dài. Bản tóm tắt là một hành động, và nó có chất lượng.'},
    {ask: 'Giờ chỉ dùng tối đa 6 ô mà vẫn xong trong 25 lượt.', ok: st => st.done && PLAY.nennho.size(st) <= 6 && PLAY.nennho.turns(st) <= 25, say: 'Bạn bỏ mẩu rẻ nhất tính theo số ô nó chiếm. Yêu cầu gốc thì không bao giờ nên bỏ.'}
  ],
  demo: [e => e.btn('go'), e => { [2, 0, 1, 3, 4].forEach(i => e.press(i)); e.btn('go'); }, e => { e.press(4); e.btn('go'); }]
};
PLAY.dieudo = {
  t: 'Bạn điều phối bốn máy sinh',
  hook: 'Bấm Chạy, rồi giao việc mới cho máy nào vừa rảnh. Kho đủ bốn quỹ đạo thì bấm Học để ra phiên bản mới. Chờ cả bốn máy cùng xong, hay giao ngay?',
  dur: K.seq(80, i => { const u = pick(3, i, 2); return u < .78 ? 1.8 + 3 * u : 14 + 16 * (u - .78); }),
  make: () => ({run: false, t: 0, busy: 0, v: 0, next: 4, m: K.seq(4, i => ({d: i === 2 ? 16 : 2.4 + i, p: 0, v: 0, on: true})), buf: [], last: null, worst: 0}),
  give(st, i) { const m = st.m[i]; if (!m.on && st.next < 80) st.m[i] = {d: this.dur[st.next++], p: 0, v: st.v, on: true}; },
  press(st, id) { this.give(st, +id); },
  tick(st, dt) { const d = dt * 2; st.t += d; st.m.forEach(m => { if (!m.on) return; m.p += d; st.busy += d; if (m.p >= m.d) { m.on = false; st.buf.push([m.v, m.d]); } }); if (st.t >= 60) { st.t = 60; st.run = false; } },
  btn: [
    ['run', st => st.run ? 'Tạm dừng' : 'Chạy', st => { st.run = !st.run; }, st => st.t < 60],
    ['fit', 'Học 4 quỹ đạo', st => { const x = st.buf.splice(0, 4); st.last = x.map(b => st.v - b[0]); st.worst = Math.max(st.worst, ...st.last); st.v++; }, st => st.buf.length >= 4]
  ],
  draw(st, h, zone) {
    const col = ['b', 'g', 'p', 'o', 'r'], u = st.t ? st.busy / 4 / st.t : 0;
    return st.m.map((m, i) => { const y = 12 + i * 36, w = Math.min(1, m.d / 18) * 270; return K.T(10, y + 20, 'máy ' + (i + 1), {a: 'start', z: 13, c: 'd'}) + (m.on ? K.R(66, y, w, 28, 's3', {r: 6}) + K.R(66, y, w * Math.min(1, m.p / m.d), 28, col[m.v % 5], {r: 6, o: .8}) + K.T(Math.max(72 + w, 84), y + 19, 'bản ' + m.v, {a: 'start', z: 12, c: 'd'}) : K.R(66, y, 270, 28, 'n', {r: 6, s: 'o', da: '5 4', sw: 2}) + K.T(201, y + 19, 'đang rảnh, bấm để giao việc', {z: 13, c: 'o', w: 700}) + zone(i, 66, y, 270, 28, `Giao việc cho máy ${i + 1}`)); }).join('')
      + K.T(10, 180, 'kho', {a: 'start', z: 13, c: 'd'}) + st.buf.slice(0, 11).map((b, i) => K.R(50 + i * 30, 164, 26, 24, col[b[0] % 5], {r: 5, o: .8}) + K.T(63 + i * 30, 181, b[0], {z: 13, w: 700, c: 'var(--sky-deep)'})).join('') + (st.buf.length ? '' : K.T(50, 180, 'chưa có quỹ đạo nào', {a: 'start', z: 13, c: 'd'}))
      + K.R(10, 204, 380, 8, 's3', {r: 4}) + K.R(10, 204, 380 * st.t / 60, 8, 'd', {r: 4}) + K.T(10, 238, `máy bận ${K.N(100 * u, 0)}%`, {a: 'start', w: 700, z: 16, c: u > .8 ? 'g' : 't'}) + K.T(390, 238, `policy: bản ${st.v}`, {a: 'end', w: 700, z: 16}) + K.T(200, 264, st.last ? `lần học vừa rồi cũ: ${st.last.join(' · ')} bản` : `phút ${K.N(st.t, 0)} / 60`, {z: 13, c: 'd'});
  },
  say(st) {
    const idle = st.m.filter(m => !m.on).length; if (!st.t) return 'Máy 3 đang giữ một việc dài gấp mấy lần các máy khác. Màu của thanh là phiên bản đang viết quỹ đạo đó.';
    if (st.t >= 60) return `Hết giờ. Bạn đã học ${st.v} lần, và mẫu cũ nhất bạn từng học chậm ${st.worst} bản.`;
    return idle ? `${idle} máy đang ngồi không. Mỗi phút chờ là một phút trả tiền mà không có dữ liệu.` : `Cả bốn máy đều bận. ${st.buf.length >= 4 ? 'Kho đã đủ để học một lần.' : 'Trong lúc chúng viết, policy có thể đổi trước khi chúng xong.'}`;
  },
  goals: [
    {ask: 'Học được một lần, tức là ra phiên bản 1.', ok: st => st.v >= 1, say: 'Nếu bạn đợi cả bốn máy xong mới học, ba máy kia đã phải ngồi chờ máy 3.'},
    {ask: 'Qua phút 30 mà tỉ lệ máy bận vẫn từ $85\\%$ trở lên.', ok: st => st.t >= 30 && st.busy / 4 / st.t >= .85, say: 'Giao việc ngay khi máy rảnh thì cái đuôi dài không giữ chân ai nữa.'},
    {ask: 'Có một lần học mà trong đó lọt vào quỹ đạo cũ ít nhất 3 bản.', ok: st => !!st.last && Math.max(...st.last) >= 3, say: 'Đó gần như luôn là quỹ đạo dài. Nếu đặt luật bỏ mẫu cũ, bạn sẽ bỏ đúng những việc khó.'}
  ],
  demo: (() => { const go = (e, stop) => { for (let k = 0; k < 400 && !stop(e.st) && e.st.t < 60; k++) { if (!e.st.run) e.btn('run'); e.tick(.1); e.st.m.forEach((m, i) => { if (!m.on) e.press(i); }); if (e.st.buf.length >= 4) e.btn('fit'); } if (e.st.run) e.btn('run'); };
    return [e => go(e, st => st.v >= 1), e => go(e, st => st.t >= 30.5), e => go(e, st => Math.max(...st.last) >= 3)]; })()
};

}

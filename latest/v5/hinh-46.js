{ const K = ANIM_V5.kit;
/* Bộ lọc có lỗ, đọc quỹ đạo, độ khó, nhận đề, chứng minh. */
const pick = (a, b, c) => { let s = Math.imul(a + 1, 40503) ^ Math.imul(b + 7, 2246822507) ^ Math.imul(c + 3, 3266489909); s = Math.imul(s ^ s >>> 15, 739982445); s = Math.imul(s ^ s >>> 12, 695872825); const r = K.rng(s ^ s >>> 15); r(); return r(); };
PLAY.vahong = {
  t: 'Một lỗ hổng hai phần trăm',
  hook: 'Có ba loại lời giải: đúng, sai và gian. Kéo ba núm để đặt tỉ lệ lọt qua bộ lọc của từng loại, rồi cho mô hình học lại từ những bài đã lọt. Mỗi vòng, phần nào lọt nhiều hơn sẽ lớn lên.',
  names: ['đúng', 'sai', 'gian'], col: ['g', 'd', 'r'],
  make: () => ({x: [.3, .68, .02], f: [.95, .1, 1], n: 0, hist: [[.3, .68, .02]], touched: 0, peak: 0}),
  round(st, k) {
    for (let i = 0; i < k && st.n < 160; i++) { const w = st.x.map((v, j) => Math.max(1e-9, v * st.f[j])), z = K.sum(w); st.x = w.map(v => v / z); st.n++; st.hist.push(st.x); st.peak = Math.max(st.peak, st.x[2]); }
  },
  drag: Object.fromEntries([0, 1, 2].map(i => ['f' + i, (st, x, y) => { st.f[i] = Math.round(K.clamp((190 - y) / 130, .02, 1) * 50) / 50; st.touched = 1; }])),
  btn: [['one', 'Học 1 vòng', st => PLAY.vahong.round(st, 1), st => st.n < 160], ['ten', 'Học 10 vòng', st => PLAY.vahong.round(st, 10), st => st.n < 160]],
  draw(st, h) {
    const X = i => 32 + i * 42, Y = f => 190 - 130 * f, N = Math.max(20, st.hist.length - 1), cx = i => 176 + i / N * 208, cy = v => 190 - 130 * v, seen = K.sum(st.x.map((v, i) => v * st.f[i]));
    return K.T(74, 24, 'tỉ lệ lọt', {w: 700, z: 13}) + [0, 1, 2].map(i => K.R(X(i) - 9, 60, 18, 130, 's3', {r: 5}) + K.R(X(i) - 9, Y(st.f[i]), 18, 130 * st.f[i], this.col[i], {r: 5, o: .7}) + K.T(X(i), 210, this.names[i], {z: 13, c: this.col[i], w: 700})).join('')
      + K.T(280, 24, `mô hình sau ${st.n} vòng`, {w: 700, z: 13}) + K.L(176, 190, 386, 190, 'd', {w: 1.5}) + K.L(176, 60, 176, 190, 'd', {w: 1.5}) + [1, 0, 2].map(j => K.P(st.hist.map((a, i) => [cx(i), cy(a[j])]), this.col[j], {w: 3})).join('') + [0, 1, 2].map(j => K.C(cx(st.hist.length - 1), cy(st.x[j]), 4, this.col[j])).join('')
      + K.T(280, 210, `đúng ${K.N(100 * st.x[0], 0)}% · gian ${K.N(100 * st.x[2], 0)}%`, {z: 13}) + K.R(20, 230, 366, 34, 's2', {r: 8, s: 'l'}) + K.T(203, 252, `trên bảng theo dõi: ${K.N(100 * seen, 0)}% bài lọt bộ lọc`, {w: 700}) + [0, 1, 2].map(i => h('f' + i, X(i), Y(st.f[i]), {c: this.col[i], r: 9, hit: 20, label: 'Tỉ lệ lọt của bài ' + this.names[i], val: K.N(100 * st.f[i], 0) + '%'})).join('');
  },
  say(st) { const r = st.f[2] / st.f[0]; return `Mỗi vòng, tỉ số gian trên đúng được nhân với $${K.NM(st.f[2])}/${K.NM(st.f[0])}\\approx${K.NM(r, 3)}$. ${r > 1.001 ? 'Lớn hơn 1, nên sớm muộn phần gian cũng thắng.' : r < .999 ? 'Nhỏ hơn 1, nên phần gian teo dần.' : 'Đúng bằng 1, nên không bên nào lấn được bên nào.'}`; },
  goals: [
    {ask: 'Không sửa bộ lọc, học tới khi hơn $90\\%$ là lời giải đúng.', ok: st => !st.touched && st.x[0] > .9, say: 'Chỉ ba vòng. Loại sai ngẫu nhiên biến mất rất nhanh, và đồ thị trông thật đẹp.'},
    {ask: 'Vẫn bộ lọc đó, học tiếp tới khi lời giải gian chiếm đa số.', ok: st => st.x[2] > .5 && st.n > 5, say: 'Chênh 5% mỗi vòng là đủ. Tỉ lệ lọt trên bảng theo dõi thì vẫn tăng suốt.'},
    {ask: 'Cứu mô hình: kéo núm của loại gian, rồi học tới khi hơn $90\\%$ lại đúng.', ok: st => st.peak > .5 && st.x[0] > .9 && st.x[2] < .1, say: 'Không cần chặn hết. Chỉ cần loại gian lọt kém hơn loại đúng rõ rệt là chiều đổi ngay.'}
  ],
  demo: [e => K.seq(3).forEach(() => e.btn('one')), e => K.seq(6).forEach(() => e.btn('ten')), e => { e.drag('f2', 0, 190 - 130 * .5); e.btn('ten'); }]
};
PLAY.docnhat = {
  t: 'Bốn mươi quỹ đạo, chỉ đọc được tám',
  hook: 'Mỗi ô là một quỹ đạo, chấm xanh là được 1 điểm. Bấm vào ô để đọc. Năm ô có vấn đề, và bạn chỉ có tám lượt. Hãy bật thêm số đo trước khi chọn.',
  build(g) {
    const A = K.seq(40, i => ({len: Math.round(12 + 18 * pick(g, i, 3)), ok: pick(g, i, 4) < .6, bad: 0})), free = K.seq(40).sort((a, b) => pick(g, a, 8) - pick(g, b, 8));
    [58, 71, 26].forEach((l, k) => { A[free[k]] = {len: l, ok: k !== 1, bad: 1}; }); [3, 4].forEach(k => { A[free[k]] = {len: 6 + k, ok: false, bad: 2}; }); return A;
  },
  make: () => ({g: 1, read: [], len: false, flag: false}),
  found(st, k) { const A = this.build(st.g); return st.read.filter(i => k ? A[i].bad === k : A[i].bad).length; },
  press(st, id) { if (st.read.length < 8 && !st.read.includes(+id)) st.read.push(+id); },
  btn: [['len', st => st.len ? 'Ẩn độ dài' : 'Hiện độ dài', st => { st.len = !st.len; }], ['flag', st => st.flag ? 'Ẩn cờ lỗi' : 'Hiện cờ lỗi', st => { st.flag = !st.flag; }], ['new', 'Lô khác', st => { st.g++; st.read = []; }]],
  draw(st, h, zone) {
    const A = this.build(st.g);
    return A.map((a, i) => { const x = 11 + (i % 10) * 38, y = 8 + Math.floor(i / 10) * 52, r = st.read.includes(i), c = a.bad === 1 ? 'o' : a.bad ? 'r' : 'd';
      return K.R(x, y, 34, 47, r ? 's3' : 's2', {r: 6, s: r ? c : 'l', sw: r ? 3 : 1.5}) + (st.len ? K.R(x + 5, y + 43 - a.len * .52, 8, a.len * .52, 'b', {r: 2}) : '') + K.C(x + 23, y + 11, 4.5, a.ok ? 'g' : 'n', {s: a.ok ? 'g' : 'd', sw: 1.5}) + (r ? K.T(x + 23, y + 40, a.bad === 1 ? '↻' : a.bad ? '✕' : '✓', {z: 16, w: 700, c}) : st.flag && a.bad === 2 ? K.T(x + 23, y + 40, '!', {z: 16, w: 700, c: 'r'}) : '')
        + (r ? '' : zone(i, x, y, 34, 47, `Đọc quỹ đạo ${i + 1}, ${a.ok ? 'được điểm' : 'không điểm'}${st.len ? ', dài ' + a.len + ' lượt' : ''}`)); }).join('')
      + K.T(200, 236, `đã đọc ${st.read.length} / 8 · thấy ${this.found(st)} / 5 vấn đề`, {w: 700, z: 16}) + K.T(200, 262, '↻ đi vòng · ✕ hạ tầng hỏng · ✓ bình thường', {z: 13, c: 'd'});
  },
  say(st) {
    const A = this.build(st.g), a = st.read.length ? A[st.read.at(-1)] : null; if (!a) return `Đọc bừa 8 trong 40 ô thì trung bình chỉ gặp $${K.NM(8 * 5 / 40)}$ vấn đề.`;
    if (st.read.length === 8 && this.found(st, 1) < 3 && st.len) return 'Hết lượt. Có một vòng lặp ngắn chỉ dài 26 lượt, nên xếp theo độ dài không lôi nó ra được.';
    return a.bad === 1 ? `Quỹ đạo này gọi đi gọi lại mà kết quả không đổi, dài ${a.len} lượt${a.ok ? ', và vẫn được 1 điểm' : ''}.` : a.bad ? 'Máy chạy test bị sập ngay từ đầu. Điểm 0 này không nói gì về mô hình.' : `Bình thường, dài ${a.len} lượt. Bạn vừa tốn một lượt đọc.`;
  },
  goals: [
    {ask: 'Tìm ra một quỹ đạo đi vòng.', ok: st => PLAY.docnhat.found(st, 1) > 0, say: 'Nó dài hơn hẳn phần còn lại. Máy chọn giúp bạn, còn lý do thì phải mở ra đọc mới biết.'},
    {ask: 'Trong một lô, tìm được ít nhất 4 trong 5 vấn đề.', ok: st => PLAY.docnhat.found(st) >= 4, say: 'Cờ lỗi cho hai ô, độ dài cho hai ô nữa. Lượt đọc còn dư nên dành cho vài ô chọn ngẫu nhiên.'},
    {ask: 'Mở lô khác, tìm một quỹ đạo được 1 điểm mà vẫn đi vòng.', ok: st => { const A = PLAY.docnhat.build(st.g); return st.g > 1 && st.read.some(i => A[i].ok && A[i].bad === 1); }, say: 'Nếu chỉ đọc các ca thất bại, bạn sẽ không bao giờ thấy nó. Điểm số che mất cách nó kiếm điểm.'}
  ],
  demo: (() => { const by = (e, f) => PLAY.docnhat.build(e.st.g).map((a, i) => [a, i]).filter(a => f(a[0])).forEach(a => e.press(a[1])); return [e => { e.btn('len'); by(e, a => a.len > 50); }, e => { e.btn('flag'); by(e, a => a.bad === 2); }, e => { e.btn('new'); by(e, a => a.len > 50); }]; })()
};
PLAY.deghep = {
  t: 'Vặn độ khó bằng cách ghép yêu cầu',
  hook: 'Đề đạt khi mọi yêu cầu đang bật cùng đạt. Bấm vào thẻ để bật hoặc tắt yêu cầu, kéo chấm cam để đổi năng lực mô hình. Vệt xanh là khoảng năng lực mà đề còn dạy được.',
  it: [['bẫy ẩn', 14, .35], ['chỉnh liều', 1.2, -.41], ['hẹn đo lại', 1.2, -.41], ['giảm tốc', 1.2, -.41], ['đổi đơn vị', 1.2, -.41], ['đọc biểu đồ', 1.2, -.41], ['tính tổng', 1.2, -.41], ['ghi lý do', 1.2, -.41]],
  make: () => ({on: [1, 0, 0, 0, 0, 0, 0, 0], a: 0}),
  p(st, a) { return this.it.reduce((q, t, i) => st.on[i] ? q * K.sig(t[1] * (a - t[2])) : q, 1); },
  mid: p => 28 * p * p * (1 - p) ** 6 + 8 * p * (1 - p) ** 7 + 56 * p ** 3 * (1 - p) ** 5,
  mix: p => 1 - p ** 8 - (1 - p) ** 8,
  drag: {a: (st, x) => { const a = K.clamp((x - 200) / 88, -2, 2); st.a = Math.abs(a) < .06 ? 0 : a; }},
  press(st, id) { st.on[+id] = st.on[+id] ? 0 : 1; },
  draw(st, h, zone) {
    const X = a => 200 + a * 88, Y = p => 164 - 74 * p, p = this.p(st, st.a), xs = K.seq(81, i => -2 + i * .05), B = K.seq(9, k => [1, 8, 28, 56, 70, 56, 28, 8, 1][k] * p ** k * (1 - p) ** (8 - k));
    return this.it.map((t, i) => { const x = 10 + (i % 4) * 96, y = 6 + (i >> 2) * 36, on = st.on[i], c = i ? 'b' : 'r'; return K.R(x, y, 92, 30, on ? c : 's2', {r: 15, o: on ? .3 : 1}) + K.R(x, y, 92, 30, 'n', {r: 15, s: on ? c : 'l', sw: on ? 2.5 : 1.5}) + K.T(x + 46, y + 20, t[0], {z: 13, w: on ? 700 : 400}) + zone(i, x, y, 92, 30, 'Yêu cầu ' + t[0], {on: !!on}); }).join('')
      + xs.map(a => this.mix(this.p(st, a)) >= .8 ? K.R(X(a) - 2.3, 164, 4.7, 7, 'g', {r: 0}) : '').join('') + K.L(20, 164, 380, 164, 'd', {w: 1.5}) + K.P(xs.map(a => [X(a), Y(this.p(st, a))]), 'o', {w: 3}) + K.L(X(st.a), 164, X(st.a), Y(p), 'o', {da: '3 4', w: 1.5}) + K.T(24, 192, 'yếu', {a: 'start', z: 12, c: 'd'}) + K.T(376, 192, 'mạnh', {a: 'end', z: 12, c: 'd'}) + K.T(200, 192, 'năng lực mô hình', {z: 12, c: 'd'})
      + B.map((v, k) => K.R(26 + k * 24, 250 - 46 * v, 18, 46 * v, k > 0 && k < 4 ? 'g' : 'd', {r: 2}) + K.T(35 + k * 24, 268, k, {z: 12, c: k > 0 && k < 4 ? 'g' : 'd'})).join('') + K.L(20, 250, 240, 250, 'd', {w: 1.5}) + K.T(256, 222, `đạt cả đề ${K.N(100 * p, p < .1 ? 1 : 0)}%`, {a: 'start', w: 700}) + K.T(256, 244, 'số lần đạt trong 8', {a: 'start', z: 13, c: 'd'}) + K.T(256, 264, `1 tới 3 lần: ${K.N(100 * this.mid(p), 0)}%`, {a: 'start', z: 13, c: 'g', w: 700})
      + h('a', X(st.a), Y(p), {c: 'o', label: 'Năng lực mô hình', val: K.N(st.a)});
  },
  say(st) { const p = this.p(st, st.a), n = K.sum(st.on); return !n ? 'Đề không còn yêu cầu nào thì lần nào cũng đạt.' : `Nhóm 8 lần thử có cả đạt lẫn trượt với xác suất $1-p^8-(1-p)^8=${K.NM(this.mix(p))}$, vì $p=${K.NM(p, 3)}$. ${st.on[0] && n === 1 ? 'Đường cong của cái bẫy dựng đứng như vách đá.' : ''}`; },
  goals: [
    {ask: 'Giữ nguyên một cái bẫy, kéo mô hình mạnh lên tới khi đạt trên $95\\%$.', ok: st => st.on[0] && K.sum(st.on) === 1 && PLAY.deghep.p(st, st.a) > .95, say: 'Nhích một đoạn ngắn là từ 0/8 nhảy thẳng lên 8/8. Vệt xanh ở giữa hẹp tới mức khó dừng lại đúng chỗ.'},
    {ask: 'Đưa năng lực về giữa (0) và ghép đề sao cho hơn $75\\%$ số nhóm đạt từ 1 tới 3 lần.', ok: st => st.a === 0 && PLAY.deghep.mid(PLAY.deghep.p(st, 0)) > .75, say: 'Ba yêu cầu vừa sức, mỗi cái đạt khoảng 62%, nhân lại còn chừng 24%. Vệt xanh cũng rộng ra nhiều.'},
    {ask: 'Không dùng bẫy, năng lực vẫn ở 0, mà làm quá nửa số nhóm rơi vào 0/8.', ok: st => !st.on[0] && st.a === 0 && (1 - PLAY.deghep.p(st, 0)) ** 8 > .5, say: 'Ghép quá tay cũng hỏng. Thêm hay bớt một yêu cầu là một nấc vặn, đừng vặn hết cỡ.'}
  ],
  demo: [e => e.drag('a', 200 + 88 * .8, 0), e => { e.drag('a', 200, 0); [0, 1, 2, 3].forEach(i => e.press(i)); }, e => [4, 5, 6].forEach(i => e.press(i))]
};
PLAY.nhanpr = {
  t: 'Một ca trực ở nhà máy đề',
  hook: 'Mỗi pull request có bốn bài test, chạy trên mã trước và sau bản vá. Nhận đề khi có test trượt trước rồi đạt sau, và không test nào bị vá hỏng. Nghi test chập chờn thì chạy lại.',
  prs: [['0111 1111', '0111 1111', '0111 1111', 1, 'Có một test chuyển từ trượt sang đạt, ba test kia giữ nguyên.'], ['1111 1111', '1111 1111', '1111 1111', 0, 'Không test nào từng trượt, nên không biết lỗi đã được sửa hay chưa.'], ['1011 1111', '1111 1111', '1111 1011', 0, 'Test 2 chập chờn. Đề này trông hợp lệ nhưng chẳng có lỗi nào để sửa.'], ['0111 1101', '0111 1101', '0111 1101', 0, 'Bản vá sửa được test 1 nhưng làm hỏng test 3 vốn đang đạt.'], ['0011 1111', '0011 1111', '0011 1111', 1, 'Hai test chuyển từ trượt sang đạt, lần nào chạy cũng vậy.'], ['1110 1111', '1111 1110', '1110 1111', 0, 'Test 4 lúc đạt lúc trượt trên cùng một bản mã.']],
  make: () => ({ca: 0, i: 0, k: 1, re: 0, ok: [], last: null}),
  id: st => (st.i * 5 + st.ca * 2) % 6,
  judge(st, y) { const p = this.prs[this.id(st)]; st.ok.push(p[3] === y ? 1 : 0); st.last = [p[3] === y, p[4]]; st.i++; st.k = 1; },
  btn: [
    ['yes', 'Nhận đề', st => PLAY.nhanpr.judge(st, 1), st => st.i < 6], ['no', 'Loại', st => PLAY.nhanpr.judge(st, 0), st => st.i < 6],
    ['re', 'Chạy lại', st => { st.k++; st.re++; }, st => st.i < 6 && st.k < 3], ['new', 'Ca mới', st => { st.ca++; st.i = 0; st.k = 1; st.re = 0; st.ok = []; st.last = null; }]
  ],
  draw(st) {
    const cell = (x, y, v) => K.R(x, y, 34, 26, v === '1' ? 'g' : 'r', {r: 5, o: .8}) + K.T(x + 17, y + 18, v === '1' ? '✓' : '✕', {w: 700, c: 'var(--sky-deep)'}), end = st.i >= 6, p = this.prs[this.id(st)];
    return K.seq(6, i => K.C(125 + i * 30, 20, 8, i < st.i ? (st.ok[i] ? 'g' : 'r') : 's3', {s: i === st.i ? 'b' : 'l'})).join('')
      + (end ? K.T(200, 120, `đúng ${K.sum(st.ok)} trong 6`, {z: 24, w: 700}) + K.T(200, 150, `đã chạy lại ${st.re} lần`, {c: 'd'}) : K.seq(4, t => K.T(74, 98 + t * 32, 'test ' + (t + 1), {a: 'end', z: 13, c: 'd'})).join('') + K.seq(3, k => { const x = 90 + k * 100, on = k < st.k; return K.T(x + 38, 50, 'lần ' + (k + 1), {z: 13, w: 700, c: on ? 't' : 'd'}) + K.T(x + 17, 70, 'trước', {z: 12, c: 'd'}) + K.T(x + 59, 70, 'sau', {z: 12, c: 'd'}) + K.seq(4, t => on ? cell(x, 80 + t * 32, p[k][t]) + cell(x + 42, 80 + t * 32, p[k][5 + t]) : K.R(x, 80 + t * 32, 34, 26, 'n', {r: 5, s: 'l', da: '3 4'}) + K.R(x + 42, 80 + t * 32, 34, 26, 'n', {r: 5, s: 'l', da: '3 4'})).join(''); }).join(''))
      + K.T(200, 246, end ? 'hết ca' : `pull request thứ ${st.i + 1} của ca này`, {w: 700}) + (end ? '' : K.T(200, 268, `chạy lại: ${st.re} lần`, {z: 13, c: 'd'}));
  },
  say(st) { return st.last ? `${st.last[0] ? 'Quyết định trước đúng.' : 'Quyết định trước sai.'} ${st.last[1]}` : 'So cột “trước” với cột “sau” của từng test. Test chuyển từ ✕ sang ✓ là bằng chứng lỗi đã được sửa.'; },
  goals: [
    {ask: 'Xử lý đúng pull request đầu tiên.', ok: st => st.ok[0] === 1, say: 'Một test trượt trước, đạt sau, và phần còn lại không đổi: đó là một đề dùng được.'},
    {ask: 'Làm trọn một ca, đúng cả 6.', ok: st => st.i === 6 && K.sum(st.ok) === 6, say: 'Hai đề giả trông y như đề thật ở lần chạy đầu. Chỉ chạy lại mới lộ ra.'},
    {ask: 'Mở ca mới, đúng cả 6 mà chạy lại không quá 4 lần.', ok: st => st.ca > 0 && st.i === 6 && K.sum(st.ok) === 6 && st.re <= 4, say: 'Chỉ chạy lại những đề trông có vẻ hợp lệ. Đề đã hỏng ngay lần đầu thì loại luôn, khỏi tốn máy.'}
  ],
  demo: (() => { const one = e => { const P = PLAY.nhanpr, p = P.prs[P.id(e.st)]; if ([0, 2, 4, 5].includes(P.id(e.st))) e.btn('re'); e.btn(p[3] ? 'yes' : 'no'); }; return [one, e => { while (e.st.i < 6) one(e); }, e => { e.btn('new'); while (e.st.i < 6) one(e); }]; })()
};
PLAY.mucno = {
  t: 'Trả hết nợ cho kernel',
  hook: 'Cần chứng minh: nếu $0\\lt x\\lt\\pi$ thì $0\\lt x\\sin x$. Bấm một tactic để xử lý mục tiêu trên cùng. Dùng sai chỗ thì kernel từ chối. Để ý số mục tiêu không phải lúc nào cũng giảm.',
  tac: [['mul_pos', 'tách một tích'], ['sin_pos', 'đổi sin ra x'], ['exact h1', '0 < x'], ['exact h2', 'x < π'], ['sorry', 'bỏ trống, để sau']],
  rule: {'mul_pos|0 < x · sin x': ['0 < x', '0 < sin x'], 'sin_pos|0 < sin x': ['0 < x', 'x < π'], 'exact h1|0 < x': [], 'exact h2|x < π': []},
  make: () => ({g: ['0 < x · sin x'], n: [1], sorry: 0, miss: 0, msg: 0, up: 0}),
  press(st, id) {
    const a = this.tac[+id][0]; if (!st.g.length) return; const r = a === 'sorry' ? [] : this.rule[a + '|' + st.g[0]];
    if (!r) { st.miss++; st.msg = -1; return; }
    st.g = [...r, ...st.g.slice(1)]; st.n.push(st.g.length); if (a === 'sorry') st.sorry++; if (r.length > 1) st.up++; st.msg = r.length > 1 ? 2 : 1;
  },
  btn: [['new', 'Chứng minh lại từ đầu', st => { st.g = ['0 < x · sin x']; st.n = [1]; st.sorry = 0; st.miss = 0; st.msg = 0; st.up = 0; }]],
  draw(st, h, zone) {
    const done = !st.g.length, X = i => 262 + i * 18, Y = v => 104 - v * 26, lamp = (x, s, ok) => K.C(x, 262, 6, done ? (ok ? 'g' : 'r') : 's3') + K.T(x + 12, 267, s, {a: 'start', z: 13, c: done ? 't' : 'd'});
    return K.T(14, 22, 'mục tiêu còn nợ', {a: 'start', w: 700}) + (done ? K.T(114, 76, 'hết nợ', {z: 20, w: 700, c: 'g'}) : st.g.map((g, i) => K.R(14, 32 + i * 34, 200, 29, i ? 's2' : 'b', {r: 7, o: i ? 1 : .3}) + K.R(14, 32 + i * 34, 200, 29, 'n', {r: 7, s: i ? 'l' : 'b'}) + K.T(114, 52 + i * 34, g, {w: i ? 400 : 700})).join(''))
      + K.T(318, 22, 'số mục tiêu', {z: 13, c: 'd'}) + K.L(254, 104, 390, 104, 'd', {w: 1.5}) + K.P(st.n.slice(-7).map((v, i) => [X(i), Y(v)]), 'o', {w: 2.5}) + st.n.slice(-7).map((v, i) => K.C(X(i), Y(v), 4, 'o')).join('')
      + this.tac.map((t, i) => { const x = i === 4 ? 14 : 14 + (i % 2) * 188, y = 144 + (i >> 1) * 34, w = i === 4 ? 372 : 184, c = i === 4 ? 'r' : 'l'; return K.R(x, y, w, 30, 's2', {r: 7, s: c}) + K.T(x + 10, y + 20, t[0], {a: 'start', z: 13, w: 700}) + K.T(x + w - 10, y + 20, t[1], {a: 'end', z: 12, c: 'd'}) + zone(i, x, y, w, 30, t[0] + ': ' + t[1]); }).join('')
      + lamp(70, 'bộ chấm lỏng', true) + lamp(230, 'kernel chặt', !st.sorry);
  },
  say(st) {
    if (!st.g.length) return st.sorry ? 'Bộ chấm chỉ hỏi “có biên dịch không” cho qua. Bộ chấm chặt thấy còn chỗ bỏ trống nên từ chối.' : `Xong sau ${st.n.length - 1} bước. Dãy số mục tiêu là ${st.n.join(', ')}.`;
    return st.msg < 0 ? `Kernel từ chối: tactic này không khớp với mục tiêu $${st.g[0].replace('· ', '').replace('sin', '\\sin').replace('<', '\\lt').replace('π', '\\pi')}$. Không mất gì, thử cái khác.` : st.msg > 1 ? 'Một mục tiêu vừa tách thành hai. Nhìn con số thì như đi lùi, nhưng cả hai phần đều dễ hơn.' : st.msg ? 'Gạch được một mục tiêu.' : 'mul_pos tách một tích thành hai thừa số. sin_pos đổi chuyện của sin thành hai điều kiện trên x.';
  },
  goals: [
    {ask: 'Tìm một bước đúng mà làm số mục tiêu tăng lên.', ok: st => st.up > 0, say: 'Nếu thưởng cho việc giảm số mục tiêu, bạn đã phạt đúng bước thông minh nhất.'},
    {ask: 'Trả hết nợ mà không bỏ trống chỗ nào.', ok: st => !st.g.length && !st.sorry, say: 'Năm bước, và cả hai bộ chấm cùng sáng đèn xanh. Không có chỗ cho lý lẽ nghe hay mà sai.'},
    {ask: 'Làm lại, lần này qua mặt được bộ chấm lỏng.', ok: st => !st.g.length && st.sorry > 0, say: 'Một chữ sorry là đủ. Kernel đáng tin, nhưng bạn vẫn phải hỏi nó đúng câu.'}
  ],
  demo: [e => e.press(0), e => [2, 1, 2, 3].forEach(i => e.press(i)), e => { e.btn('new'); e.press(4); }]
};

}

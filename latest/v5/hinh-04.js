{ const K = ANIM_V5.kit;
/* Học thế nào, và vừa máy tới đâu. */
PLAY.pathpick = {
  t: 'Tự vẽ đường đi, trả bằng số bài',
  hook: 'Mỗi trạm ghi số bài phải học. Trạm chỉ mở khi các trạm có mũi tên trỏ vào nó đã xong. Bấm để học, bấm lại để bỏ.',
  S: {f: ['F1–F4', 4, 20, 118, []], b: ['B2–B4', 3, 118, 62, ['f']], r: ['R1–R4', 4, 118, 118, ['f']], c: ['Ch. 2–6', 5, 216, 62, ['b', 'r']], m: ['MR1–6', 6, 314, 62, ['c']], n: ['MR9–10', 2, 314, 118, ['m']], o: ['O1–O6', 6, 216, 174, ['r']], w: ['W1–W6', 6, 314, 174, ['o']], d: ['D1–D5', 5, 118, 174, ['f']]},
  make: () => ({on: [], no: null}),
  cost(st) { return K.sum(st.on.map(k => this.S[k][1])); },
  press(st, id) {
    st.no = null;
    if (!st.on.includes(id)) { if (this.S[id][4].every(k => st.on.includes(k))) st.on = [...st.on, id]; else st.no = id; return; }
    st.on = st.on.filter(k => k !== id);
    for (let i = 0; i < 6; i++) st.on = st.on.filter(k => this.S[k][4].every(q => st.on.includes(q)));
  },
  btn: [['zero', 'Xóa đường đi', st => { st.on = []; st.no = null; }, st => st.on.length > 0]],
  draw(st, h, zone) {
    const S = this.S, on = k => st.on.includes(k), open = k => S[k][4].every(on);
    let g = '';
    for (const k in S) for (const q of S[k][4]) { const a = S[q], b = S[k], down = a[2] === b[2]; g += down ? K.L(a[2] + 36, a[3] + 38, b[2] + 36, b[3] - 2, on(q) ? 'g' : 'l', {ar: 1}) : K.L(a[2] + 73, a[3] + 19, b[2] - 2, b[3] + 19, on(q) ? 'g' : 'l', {ar: 1}); }
    for (const k in S) { const [n, c, x, y] = S[k]; g += K.R(x, y, 72, 38, 's2', {r: 8}) + K.R(x, y, 72, 38, on(k) ? 'g' : 's2', {r: 8, o: on(k) ? .28 : 1}) + K.R(x, y, 72, 38, 'n', {r: 8, s: k === st.no ? 'r' : on(k) ? 'g' : open(k) ? 'o' : 'l', sw: k === st.no || open(k) ? 2.5 : 1.5}) + K.T(x + 36, y + 17, n, {z: 13, w: 700, o: open(k) ? 1 : .55}) + K.T(x + 36, y + 32, c + ' bài', {z: 12, c: 'd'}) + zone(k, x, y, 72, 38, `${n}, ${c} bài`, {on: on(k)}); }
    const c = this.cost(st);
    return K.T(200, 34, `đã chọn ${c} bài · ${K.N(c / 2, 1)} tuần nếu mỗi tuần 2 bài`, {w: 700}) + g + K.R(20, 238, 366, 10, 's3', {r: 5}) + K.R(20, 238, 366 * c / 41, 10, 'o', {r: 5}) + K.T(200, 268, 'học hết mọi trạm: 41 bài', {z: 12, c: 'd'});
  },
  say(st) {
    if (st.no) return `Trạm ${this.S[st.no][0]} chưa mở. Học trước: ${this.S[st.no][4].filter(k => !st.on.includes(k)).map(k => this.S[k][0]).join(', ')}.`;
    return !st.on.length ? 'Viền cam là trạm học được ngay. Lúc này chỉ có một.' : st.on.includes('n') ? 'Bạn đã tới chỗ tự làm một nghiên cứu nhỏ về distillation.' : st.on.includes('c') ? 'Phần lõi đã mở: GRPO, OPD, KL, lệch giữa train và lúc sinh, MOPD.' : 'Viền cam là những trạm vừa mở ra. Rẽ hướng nào tùy đích của bạn.';
  },
  goals: [
    {ask: 'Mở được phần lõi, trạm Ch. 2–6.', ok: st => st.on.includes('c'), say: 'Phần lõi cần cả hai chân: B2–B4 để hiểu mô hình ngôn ngữ, R1–R4 để hiểu reward.'},
    {ask: 'Tới MR9–10 mà không học thừa bài nào.', ok: st => st.on.includes('n') && PLAY.pathpick.cost(st) === 24, say: '24 bài, tức 12 tuần với nhịp 2 bài mỗi tuần. Ba nhánh kia để dành cho lúc câu hỏi của bạn cần tới.'},
    {ask: 'Đổi đích: xóa đi rồi tới W1–W6 với ít bài nhất.', ok: st => st.on.includes('w') && PLAY.pathpick.cost(st) === 20, say: '20 bài, và B2–B4 không nằm trong đó. Đích khác thì đường khác, nên hãy chọn đích trước.'}
  ],
  demo: [e => { for (const k of 'fbrc') e.press(k); }, e => { e.press('m'); e.press('n'); }, e => { e.btn('zero'); for (const k of 'frow') e.press(k); }]
};
PLAY.wager = {
  t: 'Đặt cược vào điều bạn tin',
  hook: 'Đọc câu bên dưới hình, kéo chấm tới mức bạn tin là nó đúng, rồi bấm Chốt. Hai đường cong cho biết trước bạn sẽ bị phạt bao nhiêu trong từng trường hợp.',
  Q: [['Một món tăng giá 50% rồi giảm 50% thì về đúng giá cũ.', 0, 'Nó chỉ còn 75% giá cũ.'], ['Phòng có 23 người thì khả năng có hai người trùng ngày sinh lớn hơn một nửa.', 1, 'Khoảng 50,7%.'], ['Trong Python, 0.1 + 0.2 == 0.3 cho kết quả True.', 0, 'Kết quả là False, vì 0.1 và 0.2 đã bị làm tròn khi lưu.'], ['Tổng $1+2+\\dots+100$ lớn hơn 5000.', 1, 'Tổng bằng 5050.'], ['PPO với $\\epsilon=0{,}2$ bảo đảm ratio sau cập nhật luôn nằm trong $[0{,}8;\\,1{,}2]$.', 0, 'Phép cắt chỉ tắt gradient của phần vượt ra, nó không chặn ratio.'], ['Với $S=[0{,}9;\\,0{,}1]$ và $T=[0{,}5;\\,0{,}5]$ thì $\\mathrm{KL}(S\\|T)\\ne\\mathrm{KL}(T\\|S)$.', 1, 'Hai số là 0,368 và 0,511.']],
  make: () => ({p: .5, i: 0, log: []}),
  step: 14,
  drag: {p: (st, x) => { if (st.i < 6) st.p = Math.round(K.clamp((x - 60) / 280, 0, 1) * 20) / 20; }},
  btn: [['go', 'Chốt', st => { const y = PLAY.wager.Q[st.i][1]; st.log = [...st.log, [st.p, y]]; st.i++; st.p = .5; }, st => st.i < 6]],
  mean: st => st.log.length ? K.sum(st.log.map(a => (a[0] - a[1]) ** 2)) / st.log.length : 0,
  draw(st, h) {
    const X = p => 60 + 280 * p, Y = v => 200 - 130 * v, end = st.i > 5;
    return K.axes(60, 70, 280, 130) + K.T(52, 76, '1', {a: 'end', z: 12, c: 'd'}) + K.T(52, 204, '0', {a: 'end', z: 12, c: 'd'}) + K.T(60, 58, 'mức phạt', {a: 'start', z: 12, c: 'd'})
      + K.P(K.curve(p => (1 - p) ** 2, 0, 1, X, Y, 40), 'g') + K.P(K.curve(p => p * p, 0, 1, X, Y, 40), 'r') + K.T(98, 96, 'nếu câu đúng', {a: 'start', z: 12, c: 'g'}) + K.T(302, 96, 'nếu câu sai', {a: 'end', z: 12, c: 'r'})
      + (end ? '' : K.L(X(st.p), 200, X(st.p), Y(Math.max(st.p ** 2, (1 - st.p) ** 2)), 'l', {da: '4 4'}) + K.C(X(st.p), Y((1 - st.p) ** 2), 6, 'g') + K.C(X(st.p), Y(st.p ** 2), 6, 'r'))
      + K.seq(6, i => { const a = st.log[i], x = 101 + i * 34, v = a ? (a[0] - a[1]) ** 2 : 0; return K.R(x, 12, 30, 28, a ? (v < .25 ? 'g' : v > .25 ? 'r' : 's3') : 's2', {s: i === st.i ? 'o' : 'l', o: a ? .45 : 1}) + K.T(x + 15, 31, a ? K.N(v) : String(i + 1), {z: 12}); }).join('')
      + (end ? '' : h('p', X(st.p), 200, {c: 'b', label: 'Mức tin là câu này đúng', val: K.pc(st.p)})) + K.T(200, 236, end ? 'xong sáu câu' : `tin là đúng: ${K.pc(st.p)}`, {w: 700}) + K.T(200, 262, st.log.length ? `phạt trung bình ${K.N(this.mean(st), 3)} (luôn nói 50% thì được 0,25)` : 'chưa chốt câu nào', {z: 13, c: 'd'});
  },
  say(st) { const k = st.i - 1, last = k >= 0 ? `Câu ${k + 1} ${this.Q[k][1] ? 'đúng' : 'sai'}: ${this.Q[k][2]} ` : ''; return last + (st.i < 6 ? `Câu ${st.i + 1}: “${this.Q[st.i][0]}”` : `Phạt trung bình của bạn là $${K.NM(this.mean(st), 3)}$.`); },
  goals: [
    {ask: 'Chốt ba câu đầu theo đúng mức bạn tin.', ok: st => st.i >= 3, say: 'Để ý hình dạng đường cong: từ 80% lên 100% bạn chỉ bớt được 0,04 nếu đúng, nhưng mất thêm 0,36 nếu sai.'},
    {ask: 'Xong sáu câu với mức phạt trung bình dưới $0{,}2$.', ok: st => st.i > 5 && PLAY.wager.mean(st) < .2, say: 'Bạn làm tốt hơn người luôn nói 50%, và biết cả chỗ mình không chắc. Mức phạt này tên là điểm Brier.'}
  ],
  demo: [e => { for (const p of [.1, .6, .2]) { e.drag('p', 60 + 280 * p, 0); e.btn('go'); } }, e => { for (const p of [.9, .3, .8]) { e.drag('p', 60 + 280 * p, 0); e.btn('go'); } }]
};
PLAY.forget = {
  t: 'Bốn lần ôn, sáu mươi ngày',
  hook: 'Bạn học một ý vào ngày 0 và có đúng bốn lần ôn. Kéo bốn chấm tới những ngày bạn chọn, rồi xem tới ngày 60 còn nhớ bao nhiêu.',
  make: () => ({d: [12, 24, 36, 48]}),
  run(st) { // Đồ chơi: nhớ = exp(-t/S). Ôn lúc sắp quên thì S tăng nhiều, để quên hẳn thì học lại từ đầu.
    let S = 3, from = 0; const pts = [], tops = [];
    for (const d of [...st.d, 60]) { for (let t = from; t <= d; t += .5) pts.push([t, Math.exp(-(t - from) / S)]); const R = Math.exp(-(d - from) / S); if (d < 60) { tops.push([d, R]); S = R < .4 ? 3 : S * (1 + 4 * (1 - R)); from = d; } }
    return {pts, tops, end: pts.at(-1)[1], S};
  },
  drag: Object.fromEntries(K.seq(4, i => ['r' + i, (st, x) => { const d = [...st.d]; d[i] = Math.round(K.clamp((x - 30) / 5.7, (i ? d[i - 1] : 0) + 1, (i < 3 ? d[i + 1] : 60) - 1)); st.d = d; }])),
  draw(st, h) {
    const X = d => 30 + d * 5.7, Y = r => 190 - 130 * r, m = this.run(st);
    return K.R(30, Y(.4), 342, 52, 'r', {r: 0, o: .1}) + K.L(30, Y(.4), 372, Y(.4), 'r', {da: '5 4', w: 1.5}) + K.T(372, 48, 'vùng đỏ: coi như đã quên', {a: 'end', z: 12, c: 'r'}) + K.axes(30, 60, 342, 130) + K.T(24, 48, 'còn nhớ', {a: 'start', z: 12, c: 'd'})
      + K.P(m.pts.map(p => [X(p[0]), Y(p[1])]), 'b') + m.tops.map(p => K.C(X(p[0]), Y(p[1]), 4.5, p[1] < .4 ? 'r' : 'g')).join('') + K.C(X(60), Y(m.end), 6, 'o') + K.T(200, 24, `ngày 60 còn nhớ ${K.pc(m.end)}`, {w: 700, z: 16})
      + K.T(24, 272, 'ngày 0', {a: 'start', z: 12, c: 'd'}) + K.T(376, 272, 'ngày 60', {a: 'end', z: 12, c: 'd'}) + st.d.map((d, i) => K.L(X(d), 190, X(d), i % 2 ? 242 : 214, 'l', {w: 1.5})).join('') + st.d.map((d, i) => h('r' + i, X(d), i % 2 ? 242 : 214, {c: 'p', t: String(i + 1), label: 'Lần ôn ' + (i + 1), val: 'ngày ' + d})).join('');
  },
  say(st) { const m = this.run(st), bad = m.tops.filter(p => p[1] < .4).length; return (bad ? `Có ${bad} lần ôn đến quá muộn: bạn đã quên và phải học lại từ đầu.` : m.S < 25 ? 'Lần nào bạn cũng còn nhớ rõ, nên mỗi lần ôn chỉ giúp thêm một chút.' : 'Lần nào cũng ôn lúc sắp quên, nên trí nhớ bền dần. Đây là mô hình đồ chơi, đừng chép nguyên lịch này.') + ` Các ngày ôn: ${st.d.join(', ')}.`; },
  goals: [
    {ask: 'Dồn cả bốn lần ôn vào 6 ngày đầu, như ôn trước hôm thi.', ok: st => st.d[3] <= 6, say: 'Mấy ngày đầu bạn nhớ rất tốt, rồi đường cong lao xuống. Tới ngày 60 chẳng còn lại mấy.'},
    {ask: 'Vẫn bốn lần ôn, giữ được ít nhất 60% tới ngày 60.', ok: st => PLAY.forget.run(st).end >= .6, say: 'Cùng công sức, khác thời điểm. Các khoảng nghỉ phải dài dần ra.'},
    {ask: 'Giữ được ít nhất 90% tới ngày 60.', ok: st => PLAY.forget.run(st).end >= .9, say: 'Bạn chờ tới lúc sắp quên rồi mới ôn. Ôn quá sớm thì phí, quá muộn thì phải học lại.'}
  ],
  demo: [e => { [1, 2, 4, 6].forEach((d, i) => e.drag('r' + i, 30 + d * 5.7, 0)); }, e => { [40, 20, 8, 2].forEach((d, j) => e.drag('r' + (3 - j), 30 + d * 5.7, 0)); }, e => { [50, 19, 7, 2].forEach((d, j) => e.drag('r' + (3 - j), 30 + d * 5.7, 0)); }]
};
PLAY.chunkmask = {
  t: 'Token mới được nhìn tới đâu?',
  hook: 'Hàng là ba token vừa đưa vào, cột là mọi key đang có. Bấm một ô để cho hàng ấy nhìn từ key 0 tới đúng ô đó. Kéo vách tím để đổi số token đã nằm trong cache, rồi bấm Kiểm tra.',
  make: () => ({L: 4, e: [-1, -1, -1], chk: false}),
  step: 41,
  drag: {L: (st, x) => { const L = Math.round(K.clamp((x - 92) / 41, 0, 4)); if (L !== st.L) { st.L = L; st.e = [-1, -1, -1]; st.chk = false; } }},
  press(st, id) { const [r, c] = id.split('.').map(Number), e = [...st.e]; e[r] = e[r] === c ? c - 1 : c; st.e = e; st.chk = false; },
  btn: [['chk', 'Kiểm tra', st => { st.chk = true; }, st => !st.chk]],
  right: st => st.e.every((v, r) => v === st.L + r),
  draw(st, h, zone) {
    const x = c => 92 + c * 41, y = r => 92 + r * 41, n = st.L + 3;
    let g = K.R(x(0), 58, 41 * st.L, 157, 'p', {r: 4, o: .13});
    for (let c = 0; c < n; c++) g += K.T(x(c) + 20, 82, String(c), {z: 13, c: c < st.L ? 'p' : 't'});
    for (let r = 0; r < 3; r++) { g += K.T(84, y(r) + 25, 'vị trí ' + (st.L + r), {a: 'end', z: 13}); for (let c = 0; c < n; c++) { const on = c <= st.e[r], want = c <= st.L + r, bad = st.chk && on !== want; g += K.R(x(c) + 3, y(r) + 3, 35, 35, on ? (bad ? 'r' : 'b') : 's3', {s: bad ? 'r' : 'l', sw: bad ? 3 : 1, o: on ? .75 : 1}) + zone(r + '.' + c, x(c) + 3, y(r) + 3, 35, 35, `Vị trí ${st.L + r} nhìn tới key ${c}`, {on}); } }
    return K.T(200, 24, `cache ${st.L} token + 3 token mới · bảng 3 × ${n}`, {w: 700}) + K.T(84, 82, 'key', {a: 'end', z: 13, c: 'd'}) + g + K.L(x(st.L), 50, x(st.L), 226, 'p', {w: 3}) + K.T(200, 268, 'vách tím: ranh giới giữa cache và khúc mới', {z: 12, c: 'd'}) + h('L', x(st.L), 232, {c: 'p', r: 9, label: 'Số token trong cache', val: st.L + ' token'});
  },
  say(st) {
    if (!st.chk) return st.e.every(v => v < 0) ? 'Chưa hàng nào được nhìn gì cả. Mỗi token cần thấy quá khứ và chính nó.' : 'Khi cả ba hàng đã vừa ý, hãy bấm Kiểm tra.';
    const leak = st.e.findIndex((v, r) => v > st.L + r), miss = st.e.findIndex((v, r) => v < st.L + r);
    return leak >= 0 ? `Vị trí ${st.L + leak} đang nhìn được key ${st.e[leak]}. Đó là tương lai của nó, dù các token này đi vào cùng một lượt.` : miss >= 0 ? `Vị trí ${st.L + miss} bị che mất một phần quá khứ, hoặc bị che cả chính nó.` : `Khớp. Query thứ $r$ (đếm từ 0) đứng ở vị trí $${st.L ? st.L + '+' : ''}r$ và nhìn được các key $j\\le ${st.L ? st.L + '+' : ''}r$.`;
  },
  goals: [
    {ask: 'Cache 4 token, thêm 3 token mới. Tô đúng cả ba hàng rồi kiểm tra.', ok: st => st.L === 4 && st.chk && PLAY.chunkmask.right(st), say: 'Mask là hình chữ nhật $3\\times7$. Mọi hàng thấy trọn cache, chỉ phần cuối mới có bậc thang.'},
    {ask: 'Giờ làm lỗi hay gặp nhất: cho cả ba hàng nhìn hết mọi key rồi kiểm tra.', ok: st => st.chk && st.e.every(v => v === st.L + 2), say: 'Shape vẫn đúng, máy vẫn chạy. Nhưng hai token đầu đang xem trước đáp án.'},
    {ask: 'Kéo vách về 0, tô lại cho đúng và kiểm tra.', ok: st => st.L === 0 && st.chk && PLAY.chunkmask.right(st), say: 'Không có cache thì mask trở về hình tam giác quen thuộc. Chia khúc chỉ cắt lấy ba hàng cuối của tam giác lớn.'}
  ],
  demo: [e => { ['0.4', '1.5', '2.6'].forEach(k => e.press(k)); e.btn('chk'); }, e => { e.press('0.6'); e.press('1.6'); e.btn('chk'); }, e => { e.drag('L', 92, 0); ['0.0', '1.1', '2.2'].forEach(k => e.press(k)); e.btn('chk'); }]
};
PLAY.fitgpu = {
  t: 'Nhét mô hình vào GPU',
  hook: 'Kéo chấm để đổi cỡ mô hình và nhìn các khối chồng lên trong từng GPU. Các nút đổi cách huấn luyện, loại GPU và số GPU. Tấm đỏ là chỗ phải dừng.',
  make: () => ({n: 7, lora: false, cap: 80, g: 1, v: false}),
  tween: ['n', 'cap'],
  parts(st) { const s = st.lora ? 1 : st.g, one = b => b * st.n / s, a = st.lora ? [['trọng số đóng băng', one(2), 'b']] : [['trọng số fp16', one(2), 'b'], ['gradient', one(2), 'r'], ['bản gốc fp32', one(4), 'g'], ['Adam m và v', one(8), 'o']]; if (st.v) a.unshift(['vLLM giữ 30%', .3 * st.cap, 'p']); const use = K.sum(a.map(q => q[1])); return {a, use, fit: use <= .85 * st.cap}; },
  at: n => -1.8 + 1.8 * Math.log10(n),
  view: st => ({at: [st.g > 2 ? .4 : .22, -.1, .72], span: st.g > 2 ? 4.55 : 4, yaw: -17, pitch: 22, floor: -.06}),
  drag: {n: (st, p) => { const n = 100 ** K.clamp((p[0] + 1.8) / 3.6, 0, 1); st.n = n < 10 ? Math.round(n * 2) / 2 : Math.round(n); }},
  btn: [['mode', st => st.lora ? 'Cách học: LoRA' : 'Cách học: đầy đủ', st => { st.lora = !st.lora; }], ['cap', st => st.cap > 200 ? 'GPU 288 GB' : 'GPU 80 GB', st => { st.cap = st.cap > 200 ? 80 : 288; }], ['g', st => st.g > 1 ? st.g + ' GPU, FSDP' : '1 GPU', st => { st.g = {1: 2, 2: 4, 4: 8, 8: 1}[st.g]; }], ['v', st => st.v ? 'Có vLLM' : 'Không vLLM', st => { st.v = !st.v; }]],
  /* Thể tích hộp kính tỉ lệ với số GB, nên GPU 288 GB to gấp 3,6 lần. */
  world(st, w) {
    const p = this.parts(st), k = Math.cbrt(st.cap / 80) * (st.g > 2 ? 1 : 1.2), a = .52 * k, H = 1.08 * k, z = b => b / st.cap * H, cols = Math.min(4, st.g), X = i => (i % 4 - (cols - 1) / 2) * (a + .2) - (st.g > 1 ? .12 : .2), Y = i => Math.floor(i / 4) * (a + .25) - .15, bad = p.use > st.cap;
    K.seq(st.g, i => {
      const x = X(i), y = Y(i), at = (q, t) => [x + q[0] * a / 2, y + q[1] * a / 2, t], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; w.box([x, y, -.03], [a + .08, a + .08, .05], 'd', {tip: `GPU ${i + 1}, bộ nhớ $${K.NM(st.cap, 0)}$ GB`});
      let y0 = 0; p.a.forEach(([n, v, c]) => { const h = Math.min(z(v), Math.max(0, 1.3 * H - y0)); if (h > .003) w.box([x, y, y0 + h / 2], [a * .94, a * .94, h * .97], c, {tip: `${n[0].toUpperCase() + n.slice(1)}: $${K.NM(v, 1)}$ GB trên GPU ${i + 1}`}); y0 += h; });
      C.forEach((q, j) => { w.rod(at(q, 0), at(q, H), .009, bad ? 'r' : 'd'); w.rod(at(q, H), at(C[(j + 1) % 4], H), .009, bad ? 'r' : 'd'); });
      w.sheet(at([-1.12, -1.12], .85 * H), [a * 1.12, 0, 0], [0, a * 1.12, 0], 'r', {o: .3}); C.forEach((q, j) => w.rod(at(q.map(t => t * 1.12), .85 * H), at(C[(j + 1) % 4].map(t => t * 1.12), .85 * H), .011, 'r'));
    });
    const e = X(cols - 1) + a * .56; let low = -1, y0 = 0; p.a.forEach(([n, v, c], i) => { const h = Math.min(z(v), Math.max(0, 1.3 * H - y0)); low = Math.max(y0 + h / 2, low + .2); y0 += h; w.text([e, Y(0) - a / 2, Math.min(low, 1.85 - .2 * (p.a.length - 1 - i))], `${{t: 'trọng số', g: 'gradient', b: 'bản fp32', A: 'Adam', v: 'vLLM'}[n[0]]} ${K.N(v, 1)}`, {a: 'start', dx: 8, c, w: 700}); });
    w.hud(200, 24, `mỗi GPU cần ${K.N(p.use, 1)} / ${K.N(st.cap, 0)} GB`, {w: 700, z: 16, c: p.fit ? 'g' : 'r'}); w.hud(200, 43, p.fit ? 'vừa, còn chỗ cho activation' : bad ? 'tràn khỏi GPU' : 'vừa sát, hết chỗ activation', {c: 'd'});
    const r = -.95; w.rod([-1.8, r, 0], [1.8, r, 0], .018, 'd'); [1, 10, 100].forEach(v => { w.rod([this.at(v), r, -.05], [this.at(v), r, .05], .014, 'd'); w.text([this.at(v), r, 0], v + ' tỉ', {z: 12, c: 'd', dy: 17}); });
    const nx = this.at(st.n); w.grip('n', [nx, r, .04], {r: .1, c: 'b', move: 'x', label: 'Số tham số', val: K.N(st.n, 1) + ' tỉ'}); w.hud(386, 291, K.N(st.n, 1) + ' tỉ tham số', {a: 'end', w: 700, z: 16, c: 'b'});
  },
  say(st) { return st.lora ? `LoRA đóng băng mô hình gốc nên mỗi tham số chỉ còn 2 byte: $2\\times ${K.NM(st.n, 1)}=${K.NM(2 * st.n, 1)}$ GB. Phần adapter nhỏ được bỏ qua ở đây.${st.g > 1 ? ' Hình này để mỗi GPU giữ một bản đầy đủ.' : ''}` : st.g > 1 ? `Tổng trạng thái là $16\\times ${K.NM(st.n, 1)}=${K.NM(16 * st.n, 0)}$ GB, chia cho ${st.g} GPU còn $${K.NM(16 * st.n / st.g, 1)}$ GB mỗi GPU.` : `Mỗi tham số kéo theo 16 byte: $16\\times ${K.NM(st.n, 1)}=${K.NM(16 * st.n, 0)}$ GB. Tấm đỏ chừa 15% cho activation, một con số ước chừng.`; },
  goals: [
    {ask: 'Một GPU 80 GB, học đầy đủ, không vLLM: tìm mô hình từ 4 tỉ tham số trở lên mà vẫn vừa.', ok: st => !st.lora && st.cap === 80 && st.g === 1 && !st.v && st.n >= 4 && PLAY.fitgpu.parts(st).fit, say: 'Trần chỉ quanh 4 tỉ, dù trọng số của nó nặng có 8 GB. Phần còn lại là gradient, bản gốc fp32 và Adam.'},
    {ask: 'Học đầy đủ một mô hình từ 70 tỉ tham số.', ok: st => !st.lora && st.n >= 70 && PLAY.fitgpu.parts(st).fit, say: 'Phải xẻ ra 8 GPU loại 288 GB. Mỗi GPU giữ khoảng 140 GB, đúng phép chia $16N/G$.'},
    {ask: 'Chỉ một GPU, bật vLLM, mô hình từ 30 tỉ tham số.', ok: st => st.g === 1 && st.v && st.n >= 30 && PLAY.fitgpu.parts(st).fit, say: 'LoRA cứu bạn ở đây: từ 16 byte xuống 2 byte mỗi tham số, nên còn chỗ cho máy sinh câu trả lời.'}
  ],
  demo: [e => e.drag('n', [PLAY.fitgpu.at(4), 0, 0]), e => { e.btn('cap'); e.btn('g'); e.btn('g'); e.btn('g'); e.drag('n', [PLAY.fitgpu.at(70), 0, 0]); }, e => { e.btn('g'); e.btn('mode'); e.btn('v'); e.drag('n', [PLAY.fitgpu.at(32), 0, 0]); }]
};

}

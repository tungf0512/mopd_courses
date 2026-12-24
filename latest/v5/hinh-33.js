{ const K = ANIM_V5.kit;
/* PPO và GRPO: surrogate, phép cắt, so trong nhóm, gradient, trung bình. */
PLAY.cornerbox = {
  t: 'Góc mà surrogate không nhìn thấy',
  hook: 'Return là diện tích hình chữ nhật: bề ngang là xác suất chọn Go, bề cao là xác suất Success. Kéo góc của nó để đổi policy. Surrogate chỉ cộng hai dải ở cạnh, và bỏ sót ô tím ở góc.',
  make: () => ({x: .5, u: .5}),
  drag: { k: (st, x, y) => { const s = v => Math.abs(v - .5) < .025 ? .5 : v; st.x = s(K.clamp((x - 34) / 220, .02, 1)); st.u = s(K.clamp((244 - y) / 220, .02, 1)); } },
  J: st => st.x * st.u, S: st => .25 + (st.x - .5) * .5 + (st.u - .5) * .5,
  draw(st, h) {
    const X = v => 34 + v * 220, Y = v => 244 - v * 220, j = this.J(st), s = this.S(st), e = (st.x - .5) * (st.u - .5);
    const bar = (y, n, v, c) => K.T(276, y, n, {a: 'start', z: 13, c: 'd'}) + K.R(276, y + 8, 80, 14, 's3', {r: 4}) + K.R(276, y + 8, 80 * K.clamp(v, 0, 1), 14, c, {r: 4}) + K.L(296, y + 4, 296, y + 26, 't', {w: 2}) + K.T(362, y + 20, K.N(v), {a: 'start', w: 700});
    return K.R(34, 24, 220, 220, 's3', {r: 0, s: 'l'}) + K.R(34, Y(st.u), 220 * st.x, 220 * st.u, 'g', {r: 0, o: .55}) + K.R(X(Math.min(.5, st.x)), Y(Math.max(.5, st.u)), 220 * Math.abs(st.x - .5), 220 * Math.abs(st.u - .5), 'p', {r: 0, o: .85})
      + K.R(34, Y(.5), 110, 110, 'n', {r: 0, s: 't', da: '5 4', sw: 2}) + K.T(82, 238, 'policy cũ', {z: 12}) + K.T(144, 264, 'xác suất chọn Go', {z: 13, c: 'd'}) + K.T(34, 16, 'xác suất Success', {a: 'start', z: 13, c: 'd'})
      + bar(56, 'return thật', j, 'g') + bar(118, 'surrogate', s, 'o') + K.T(276, 180, 'ô tím', {a: 'start', z: 13, c: 'p'}) + K.T(390, 180, (e > 0 ? '+' : '') + K.N(e, 3), {a: 'end', w: 700, c: 'p'}) + K.T(276, 212, 'vạch trắng: 0,25', {a: 'start', z: 12, c: 'd'})
      + h('k', X(st.x), Y(st.u), {c: 'o', label: 'Góc của policy mới', val: `Go ${K.N(st.x)}, Success ${K.N(st.u)}`});
  },
  say(st) { const j = this.J(st), s = this.S(st), e = j - s; return Math.abs(e) < .002 ? 'Hai số trùng nhau. Khi chỉ một xác suất đổi, ô ở góc biến mất.' : e > 0 ? `Return thật cao hơn surrogate $${K.NM(e, 3)}$: hai thay đổi cùng chiều đỡ nhau, surrogate không thấy phần đó.` : `Surrogate cao hơn thật $${K.NM(-e, 3)}$: nó vẫn tính như bước hai chỉ được ghé theo tần suất cũ.`; },
  goals: [
    {ask: 'Kéo góc để return thật vượt $0{,}5$, gấp đôi mốc cũ.', ok: st => PLAY.cornerbox.J(st) > .5, say: 'Cả hai xác suất cùng tăng. Lúc này surrogate nói ít hơn sự thật.'},
    {ask: 'Làm surrogate vượt mốc $0{,}27$ trong khi return thật tụt dưới $0{,}23$.', ok: st => PLAY.cornerbox.S(st) > .27 && PLAY.cornerbox.J(st) < .23, say: 'Policy lao vào bước hai nhiều hơn, đúng lúc nó kém đi ở đó. Loss báo tin vui còn điểm thật đi xuống.'},
    {ask: 'Đổi policy thật xa, một xác suất lệch ít nhất $0{,}3$, mà surrogate vẫn đúng tuyệt đối.', ok: st => Math.max(Math.abs(st.x - .5), Math.abs(st.u - .5)) >= .3 && Math.abs((st.x - .5) * (st.u - .5)) < .002, say: 'Đi xa chưa phải là tội. Sai số là tích của hai thay đổi, nên chỉ sai khi cả hai cùng đổi.'}
  ],
  demo: [e => e.drag('k', 34 + 220 * .8, 244 - 220 * .8), e => e.drag('k', 34 + 220 * .9, 244 - 220 * .2), e => e.drag('k', 34 + 220 * .9, 244 - 110)]
};
PLAY.clipfour = {
  t: 'Bốn token quanh dải cắt',
  hook: 'Mỗi hàng là một token. Kéo chấm để đổi tỉ số giữa policy mới và policy cũ, bấm ô bên trái để đổi dấu advantage. Mũi tên là lực mà loss đã cắt còn đẩy lên log xác suất của token ấy.',
  make: () => ({r: [1.05, .95, 1.1, .9], a: [1, -1, 1, -1]}),
  flat: (r, a) => a > 0 ? r > 1.2 : r < .8,
  out: r => r > 1.2 || r < .8,
  count(st) { return {out: st.r.filter(this.out).length, flat: st.r.filter((r, i) => this.flat(r, st.a[i])).length}; },
  drag: Object.fromEntries([0, 1, 2, 3].map(i => ['r' + i, (st, x) => { st.r[i] = Math.round(K.clamp(1 + (x - 220) / 170, .4, 1.8) * 100) / 100; }])),
  press(st, id) { st.a[id] *= -1; },
  draw(st, h, zone) {
    const X = r => 220 + (r - 1) * 170, n = this.count(st);
    return K.R(X(.8), 26, X(1.2) - X(.8), 188, 'g', {r: 0, o: .16}) + [.8, 1.2].map(r => K.L(X(r), 26, X(r), 214, 'g', {w: 1.5, da: '5 4'}) + K.T(X(r), 230, K.N(r), {z: 12, c: 'd'})).join('') + K.L(X(1), 26, X(1), 214, 'd', {w: 1}) + K.T(X(1), 230, '1', {z: 12, c: 'd'}) + K.T(X(1), 18, 'dải cắt', {z: 13, c: 'g'}) + K.T(384, 230, 'tỉ số', {a: 'end', z: 13, c: 'd'})
      + st.r.map((r, i) => { const y = 52 + i * 46, f = this.flat(r, st.a[i]), dir = st.a[i], tip = X(r) + dir * (18 + 24 * r);
        return K.L(110, y, 370, y, 'l', {w: 1.5}) + K.R(14, y - 17, 74, 34, 's3', {r: 8, s: dir > 0 ? 'g' : 'r', sw: 2}) + K.T(51, y + 5, dir > 0 ? 'A = +1' : 'A = −1', {z: 14, w: 700, c: dir > 0 ? 'g' : 'r'}) + zone(i, 14, y - 17, 74, 34, `Đổi dấu advantage của token ${i + 1}`)
          + (f ? K.T(K.clamp(X(r), 140, 340), y - 14, 'hết lực', {z: 12, c: 'd'}) : K.L(X(r), y, K.clamp(tip, 100, 390), y, dir > 0 ? 'g' : 'r', {w: 3.5, ar: 1})) + h('r' + i, X(r), y, {c: f ? 'd' : 'o', r: 9, label: 'Tỉ số của token ' + (i + 1), val: K.N(r)}); }).join('')
      + K.T(24, 262, `ngoài dải: ${n.out}/4`, {a: 'start', w: 700}) + K.T(376, 262, `nằm trên phần phẳng: ${n.flat}/4`, {a: 'end', w: 700});
  },
  say(st) { const n = this.count(st); return n.out && !n.flat ? 'Có token đã ra ngoài dải mà lực còn nguyên: nó đi sai hướng, và loss vẫn kéo nó về.' : n.flat ? `Phần phẳng chỉ ngừng đẩy, nó không kéo token trở lại. Đang có $${n.out}$ token ngoài dải và $${n.flat}$ token hết lực.` : 'Mọi token còn trong dải nên phép cắt chưa làm gì. Mũi tên dài bằng tỉ số nhân với độ lớn của A.'; },
  goals: [
    {ask: 'Làm một token hết lực.', ok: st => PLAY.clipfour.count(st).flat >= 1, say: 'Nó đã đi đủ xa theo hướng tốt, nên loss thôi thưởng thêm. Không có hàng rào nào chặn nó đi tiếp.'},
    {ask: 'Đưa cả bốn token ra ngoài dải mà chỉ đúng hai token hết lực.', ok: st => { const n = PLAY.clipfour.count(st); return n.out === 4 && n.flat === 2; }, say: 'Một bảng theo dõi ghi clip fraction 100%, bảng kia ghi 50%. Cả hai đều đúng, chúng đếm hai thứ khác nhau.'},
    {ask: 'Ít nhất ba token ngoài dải, và không token nào hết lực.', ok: st => { const n = PLAY.clipfour.count(st); return n.out >= 3 && n.flat === 0; }, say: 'Token tốt mà xác suất tụt, hoặc token dở mà xác suất tăng, thì phép cắt để nguyên lực sửa sai.'}
  ],
  demo: [e => e.drag('r0', 220 + .4 * 170, 0), e => { e.drag('r1', 220 - .3 * 170, 0); e.drag('r2', 220 - .3 * 170, 0); e.drag('r3', 220 + .4 * 170, 0); }, e => { e.press(0); e.press(1); }]
};
PLAY.groupjudge = {
  t: 'Bạn chấm một nhóm GRPO',
  hook: 'Tám câu trả lời cho cùng một đề. Bấm vào từng câu để đổi đúng hoặc sai, rồi xem advantage của cả nhóm đổi theo. Để ý: đổi một câu là mọi cột cùng nhúc nhích.',
  make: () => ({r: [1, 0, 0, 1, 0, 1, 0, 0], sd: true}),
  press(st, id) { st.r[id] = 1 - st.r[id]; },
  calc(st) { const m = K.sum(st.r) / 8, s = Math.sqrt(m * (1 - m)); return {m, s, a: st.r.map(r => (r - m) / (st.sd ? s || 1 : 1))}; },
  btn: [['sd', st => st.sd ? 'Thử bỏ phép chia độ lệch chuẩn' : 'Chia lại cho độ lệch chuẩn', st => { st.sd = !st.sd; }]],
  tween: ['r'],
  draw(st, h, zone) {
    const d = this.calc(st), X = i => 45 + i * 44, Y = v => 104 - v * 28;
    return K.L(18, 104, 382, 104, 'd', {w: 1.5}) + K.T(382, 13, 'cột: advantage', {a: 'end', z: 12, c: 'd'}) + d.a.map((v, i) => K.R(X(i) - 15, Math.min(104, Y(v)), 30, Math.abs(v) * 28, v > 0 ? 'g' : 'r', {r: 3}) + (Math.abs(v) > .005 ? K.T(X(i), v > 0 ? Y(v) - 6 : Y(v) + 16, K.N(v), {z: 12}) : '')).join('')
      + st.r.map((r, i) => K.R(X(i) - 19, 200, 38, 40, 's3', {r: 8, s: r > .5 ? 'g' : 'r', sw: 2.5}) + K.T(X(i), 225, r > .5 ? 'đúng' : 'sai', {z: 12, w: 700, c: r > .5 ? 'g' : 'r'}) + zone(i, X(i) - 19, 200, 38, 40, `Câu ${i + 1}: ${r > .5 ? 'đúng' : 'sai'}. Bấm để đổi`)).join('')
      + K.T(200, 266, `trung bình ${K.N(d.m)} · độ lệch chuẩn ${K.N(d.s)}`, {z: 14, w: 700});
  },
  say(st) { const d = this.calc(st), k = K.sum(st.r); return d.s < 1e-9 ? 'Mọi câu cùng điểm, nên mọi advantage bằng 0. Công thức gốc sẽ ra $0/0$, mã phải có nhánh riêng.' : `Có $${k}$ câu đúng. Câu đúng nhận $${K.NM(Math.max(...d.a))}$, câu sai nhận $${K.NM(Math.min(...d.a))}$. Cộng cả nhóm lại vẫn bằng 0.`; },
  goals: [
    {ask: 'Làm cho một câu đúng được khen với advantage trên $2{,}5$.', ok: st => Math.max(...PLAY.groupjudge.calc(st).a) > 2.5, say: 'Một câu đúng giữa bảy câu sai nhận $\\sqrt7\\approx2{,}65$. Càng hiếm thì càng được khen mạnh.'},
    {ask: 'Dập tắt hoàn toàn tín hiệu của nhóm.', ok: st => PLAY.groupjudge.calc(st).s < 1e-9, say: 'Đúng hết hay sai hết đều như nhau: không có gì để so. Đề quá dễ và đề quá khó đều dạy được rất ít.'},
    {ask: 'Làm cho một câu bị phạt dưới $-2{,}5$.', ok: st => Math.min(...PLAY.groupjudge.calc(st).a) < -2.5, say: 'Giờ câu sai là của hiếm. Phép chia độ lệch chuẩn làm nhóm gần đồng điểm kêu to hơn hẳn. Thử bỏ phép chia mà xem.'}
  ],
  demo: [e => { e.press(3); e.press(5); }, e => { e.press(0); }, e => { K.seq(7).forEach(i => e.press(i)); }]
};
PLAY.trapcode = {
  t: 'Ba đoạn mã, một con số loss',
  hook: 'Student cho token A xác suất 10%, teacher cho 75%. Mỗi lần học, student rút một token rồi đi một bước. Bấm chọn đoạn mã muốn dùng, cho chạy, và xem ai tới được đích.',
  names: ['log-tỉ số', 'k3', 'chặn + score'],
  make: () => ({m: 0, tr: [[.1], [.1], [.1]], z: K.seq(3, () => Math.log(1 / 9)), run: false, acc: 0, r: K.seq(3, i => K.rng(4021 + 77 * i))}),
  press(st, id) { st.m = +id; st.run = false; },
  one(st) {
    const m = st.m, p = K.sig(st.z[m]), q = .75, a = st.r[m]() < p, s = (a ? 1 : 0) - p, ratio = a ? q / p : (1 - q) / (1 - p);
    st.z[m] -= .09 * (m === 0 ? s : m === 1 ? (1 - ratio) * s : -Math.log(ratio) * s); st.tr[m].push(K.sig(st.z[m])); if (st.tr[m].length > 400) st.run = false;
  },
  tick(st, dt) { st.acc += dt * 90; while (st.acc >= 1 && st.run) { st.acc--; PLAY.trapcode.one(st); } },
  btn: [['run', st => st.run ? 'Dừng' : 'Cho học', st => { st.run = !st.run; }, st => st.tr[st.m].length <= 400], ['again', 'Học lại đoạn này từ đầu', st => { st.tr[st.m] = [.1]; st.z[st.m] = Math.log(1 / 9); st.run = false; }, st => st.tr[st.m].length > 1]],
  draw(st, h, zone) {
    const X = n => 40 + n * .85, Y = p => 176 - p * 156, col = ['r', 'p', 'g'];
    return K.L(40, 20, 40, 176, 'd', {w: 1.5}) + K.L(40, 176, 380, 176, 'd', {w: 1.5}) + K.L(40, Y(.75), 380, Y(.75), 'b', {w: 2.5, da: '7 5'}) + K.T(376, Y(.75) - 8, 'teacher 75%', {a: 'end', z: 13, c: 'b'}) + K.T(46, 16, 'xác suất student cho A', {a: 'start', z: 12, c: 'd'}) + K.T(380, 194, '400 token', {a: 'end', z: 12, c: 'd'})
      + st.tr.map((t, m) => K.P(t.filter((_, i) => i % 3 === 0 || i === t.length - 1).map((p, i, all) => [X(i === all.length - 1 ? t.length - 1 : i * 3), Y(p)]), col[m], {w: m === st.m ? 3.5 : 2, o: m === st.m ? 1 : .55}) + (m === st.m ? K.C(X(t.length - 1), Y(t.at(-1)), 6, col[m]) : '')).join('')
      + this.names.map((n, m) => K.R(20 + m * 122, 208, 116, 56, 's3', {r: 9, s: m === st.m ? col[m] : 'l', sw: m === st.m ? 3 : 1.5}) + K.T(78 + m * 122, 231, n, {z: 14, w: 700, c: col[m]}) + K.T(78 + m * 122, 251, `đang ở ${K.N(100 * st.tr[m].at(-1), 0)}%`, {z: 12, c: 'd'}) + zone(m, 20 + m * 122, 208, 116, 56, 'Đoạn mã ' + n, {on: m === st.m})).join('');
  },
  say(st) { return ['Lan truyền ngược thẳng qua $\\log p-\\log q$. Giá trị in ra là ước lượng đúng của KL, còn lực trung bình bằng đúng 0.', 'Lan truyền ngược thẳng qua $k_3$. Lực trung bình trên logit là $p-q$: vẫn kéo về teacher, nhưng là gradient của forward KL.', 'Chặn gradient ở $\\log p-\\log q$ rồi nhân với $\\nabla\\log p$. Đây mới là gradient của reverse KL.'][st.m]; },
  goals: [
    {ask: 'Cho đoạn mã màu đỏ học ít nhất 250 token.', ok: st => st.tr[0].length > 250, say: 'Student chỉ lang thang. Loss in ra vẫn đẹp, chẳng có lỗi nào được báo, và cả đêm chạy máy là vô ích.'},
    {ask: 'Chọn một đoạn khác và đưa student tới sát teacher, lệch dưới 3%.', ok: st => st.m > 0 && Math.abs(st.tr[st.m].at(-1) - .75) < .03, say: 'Tới nơi rồi thì đường cũng thôi rung, vì khi $p=q$ hệ số bằng 0 ở mọi token.'},
    {ask: 'Cho cả hai đoạn tím và xanh lá cùng tới sát teacher, rồi so hai đường.', ok: st => [1, 2].every(m => Math.abs(st.tr[m].at(-1) - .75) < .03), say: 'Hai mục tiêu khác nhau, leo lên theo hai cách, rồi gặp nhau ở teacher vì student này đủ sức. Khi nó không đủ sức, hai chỗ dừng sẽ khác.'}
  ],
  demo: [e => { e.btn('run'); e.tick(5); }, e => { e.press(2); e.btn('run'); e.tick(5); }, e => { e.press(1); e.btn('run'); e.tick(5); }]
};
PLAY.twobuckets = {
  t: 'Trung bình của hai trung bình',
  hook: 'Sáu token, mỗi ô ghi loss của nó. Chúng nằm ở hai nhóm; nhóm có thể là một GPU, một microbatch, hay một câu trả lời. Bấm vào một token để chuyển nó sang nhóm kia.',
  l: [3, 0, 2, 0, 1, 0],
  spot(g) { const c = [0, 0]; return g.map(k => [86 + c[k]++ * 44, 40 + k * 78]); },
  make: () => ({g: [0, 0, 1, 1, 1, 1], pos: PLAY.twobuckets.spot([0, 0, 1, 1, 1, 1])}),
  tween: ['pos'],
  press(st, id) { if (st.g.filter(k => k === st.g[id]).length > 1) { st.g[id] = 1 - st.g[id]; st.pos = this.spot(st.g); } },
  calc(st) { const s = [0, 0], n = [0, 0]; st.g.forEach((k, i) => { s[k] += this.l[i]; n[k]++; }); const a = [s[0] / n[0], s[1] / n[1]]; return {s, n, a, mm: (a[0] + a[1]) / 2, t: 1}; },
  draw(st, h, zone) {
    const d = this.calc(st), X = v => 40 + v * 160;
    return [0, 1].map(k => K.R(16, 16 + k * 78, 368, 70, 's3', {r: 10}) + K.T(28, 45 + k * 78, 'nhóm ' + (k + 1), {a: 'start', z: 13, w: 700}) + K.T(28, 65 + k * 78, `${d.n[k]} token`, {a: 'start', z: 12, c: 'd'}) + K.T(372, 56 + k * 78, `TB ${K.N(d.a[k])}`, {a: 'end', w: 700})).join('')
      + st.pos.map((p, i) => K.R(p[0], p[1] - 9, 38, 40, this.l[i] ? 'o' : 's2', {r: 7, s: 'o', sw: 1.5, o: this.l[i] ? .4 + .2 * this.l[i] : 1}) + K.T(p[0] + 19, p[1] + 17, String(this.l[i]), {w: 700, z: 17}) + zone(i, p[0], p[1] - 9, 38, 40, `Token loss ${this.l[i]}, ở nhóm ${st.g[i] + 1}`)).join('')
      + K.L(40, 226, 360, 226, 'd', {w: 1.5}) + [0, .5, 1, 1.5, 2].map(v => K.L(X(v), 221, X(v), 231, 'd', {w: 1.5}) + K.T(X(v), 248, K.N(v), {z: 12, c: 'd'})).join('') + K.C(X(1), 226, 7, 'g') + K.C(X(d.mm), 226, 9, 'n', {s: 'r', sw: 4})
      + K.T(40, 196, 'xanh: gộp hết rồi chia', {a: 'start', z: 13, c: 'g'}) + K.T(360, 196, 'đỏ: trung bình hai nhóm', {a: 'end', z: 13, c: 'r'}) + K.T(200, 270, `đúng ra là 1, báo cáo ghi ${K.N(d.mm)}`, {w: 700});
  },
  say(st) { const d = this.calc(st); return `Nhóm 1 có tổng $${d.s[0]}$ trên $${d.n[0]}$ token, nhóm 2 có $${d.s[1]}$ trên $${d.n[1]}$. ${Math.abs(d.mm - 1) < .001 ? 'Hai cách chia đang cho cùng một số.' : 'Mỗi nhóm được một lá phiếu, nên token ở nhóm nhỏ nặng hơn token ở nhóm lớn.'}`; },
  goals: [
    {ask: 'Sắp xếp để hai cách tính cho cùng một số.', ok: st => Math.abs(PLAY.twobuckets.calc(st).mm - 1) < .001, say: 'Chia đều ba với ba thì luôn khớp, token nào nằm đâu cũng được. Mọi token lại có trọng lượng bằng nhau.'},
    {ask: 'Không đổi token nào, đẩy con số báo cáo lên trên $1{,}7$.', ok: st => PLAY.twobuckets.calc(st).mm > 1.7, say: 'Để token nặng nhất ở một mình một nhóm, nó chiếm nửa số phiếu. Trong huấn luyện, gradient của nó cũng to lên như vậy.'},
    {ask: 'Giờ kéo con số xuống $0{,}6$.', ok: st => PLAY.twobuckets.calc(st).mm < .61, say: 'Cùng sáu token mà ra từ 0,6 tới 1,8. Muốn hết trò này thì cộng riêng tử số, cộng riêng mẫu số, rồi mới chia một lần.'}
  ],
  demo: [e => { e.press(2); }, e => { e.press(1); e.press(2); }, e => { e.press(1); e.press(0); }]
};

}

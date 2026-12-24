{ const K = ANIM_V5.kit;
/* Thông tin: đặt mã, chuyển hạt, dự báo, đoán tác giả, leo trần. */
PLAY.kraft = {
  t: 'Chia ngân sách bit cho năm ký hiệu',
  hook: 'Kéo đỉnh mỗi cột để đặt độ dài từ mã. Từ mã ngắn thì tiện, nhưng ăn nhiều ngân sách ở thanh dưới. Tràn thanh là không tồn tại bộ mã nào giải ra được.',
  make: () => ({l: [3, 3, 3, 3, 3], flip: false}),
  step: 20,
  p0: [1 / 2, 1 / 4, 1 / 8, 1 / 16, 1 / 16],
  p: st => st.flip ? PLAY.kraft.p0.slice().reverse() : PLAY.kraft.p0,
  used: st => K.sum(st.l.map(v => 2 ** -v)),
  avg: st => K.sum(PLAY.kraft.p(st).map((q, i) => q * st.l[i])),
  codes(st) { const o = K.seq(5).sort((a, b) => st.l[a] - st.l[b] || a - b), r = []; let c = 0, prev = 0; for (const i of o) { c *= 2 ** (st.l[i] - prev); prev = st.l[i]; r[i] = c.toString(2).padStart(prev, '0'); c++; } return r; },
  drag: Object.fromEntries(K.seq(5).map(i => ['c' + i, (st, x, y) => { st.l[i] = K.clamp(Math.round((162 - y) / 20), 1, 6); }])),
  btn: [['flip', st => st.flip ? 'Trả lại dữ liệu cũ' : 'Đổi dữ liệu, giữ bộ mã', st => { st.flip = !st.flip; }]],
  draw(st, h) {
    const X = i => 56 + i * 72, u = this.used(st), good = u <= 1, code = this.codes(st), p = this.p(st), col = ['b', 'g', 'p', 'o', 'r']; let at = 24;
    return K.L(20, 162, 380, 162, 'd', {w: 1.5}) + st.l.map((v, i) => K.R(X(i) - 15, 162 - 20 * v, 30, 20 * v, col[i], {o: .35, r: 3}) + K.seq(v - 1, j => K.L(X(i) - 15, 142 - 20 * j, X(i) + 15, 142 - 20 * j, 's2', {w: 1.5})).join('') + K.T(X(i), 180, 'ABCDE'[i] + ' · 1/' + 1 / p[i], {z: 13, w: 700}) + K.T(X(i), 198, good ? code[i] : '—', {z: 13, c: good ? 'g' : 'r'})).join('')
      + K.R(24, 212, 300, 18, 's3', {r: 0}) + st.l.map((v, i) => { const w = 300 * 2 ** -v, r = K.R(at, 212, Math.max(0, Math.min(w, 376 - at)), 18, at + w > 324.01 ? 'r' : col[i], {r: 0, s: 's2'}); at += w; return r; }).join('') + K.L(324, 206, 324, 236, 't', {w: 2})
      + K.T(24, 250, 'ngân sách đã dùng ' + K.pc(u), {a: 'start', z: 13, c: good ? 'd' : 'r'}) + K.T(24, 272, `trung bình ${K.N(this.avg(st), 3)} bit mỗi ký hiệu`, {a: 'start', w: 700}) + K.T(380, 272, 'entropy 1,875', {a: 'end', z: 13, c: 'g'})
      + st.l.map((v, i) => h('c' + i, X(i), 162 - 20 * v, {c: col[i], label: 'Độ dài mã của ' + 'ABCDE'[i], val: v + ' bit'})).join('');
  },
  say(st) { const u = this.used(st), a = this.avg(st); return u > 1 ? 'Ngân sách tràn. Có từ mã sẽ trùng với phần đầu của từ mã khác, nên người nhận không biết cắt ở đâu.' : st.flip ? `Dữ liệu đã đổi, bộ mã thì chưa. Bạn đang trả thừa $${K.NM(a - 1.875, 3)}$ bit mỗi ký hiệu so với mức sàn.` : u < 1 ? `Còn dư $${K.NM(100 * (1 - u), 1)}\\%$ ngân sách. Rút ngắn được một từ mã nào đó.` : `Dùng vừa hết ngân sách. Trung bình hơn mức sàn $${K.NM(a - 1.875, 3)}$ bit.`; },
  goals: [
    {ask: 'Cho A một từ mã dài đúng 1 bit mà ngân sách không tràn.', ok: st => st.l[0] === 1 && PLAY.kraft.used(st) <= 1, say: 'Một từ mã 1 bit nuốt nửa ngân sách. Bốn ký hiệu còn lại phải chia nhau nửa kia.'},
    {ask: 'Hạ độ dài trung bình xuống đúng bằng entropy, $1{,}875$ bit.', ok: st => !st.flip && PLAY.kraft.used(st) <= 1 && Math.abs(PLAY.kraft.avg(st) - 1.875) < 1e-9, say: 'Độ dài mỗi từ mã bằng $-\\log_2 p$. Ký hiệu hiếm nhận mã dài, và không cách nào thấp hơn nữa.'},
    {ask: 'Đổi dữ liệu nhưng giữ bộ mã, sao cho phải trả thừa hơn 1 bit mỗi ký hiệu.', ok: st => st.flip && PLAY.kraft.used(st) <= 1 && PLAY.kraft.avg(st) > 2.875, say: 'Phần trả thừa chính là KL giữa dữ liệu thật và phân phối mà bộ mã tin vào.'}
  ],
  demo: [e => e.drag('c0', 56, 142), e => { e.drag('c1', 0, 122); e.drag('c2', 0, 102); e.drag('c3', 0, 82); e.drag('c4', 0, 82); }, e => e.btn('flip')]
};
PLAY.grains = {
  t: 'Mười sáu hạt xác suất trong bốn ô',
  hook: 'Mỗi hạt nặng $1/16$. Bấm một ô để nhặt, rồi bấm ô khác để chuyển sang đó hai hạt. Cách bạn xếp hạt quyết định biết $X$ thì đoán được $Y$ tới đâu.',
  make: () => ({n: [4, 4, 4, 4], from: -1}),
  h2: (...a) => { const s = K.sum(a); return s ? -K.sum(a.map(v => v ? v / s * Math.log2(v / s) : 0)) : 0; },
  parts(st) { const [a, b, c, d] = st.n, y = this.h2(a + c, b + d), y0 = this.h2(a, b), y1 = this.h2(c, d), cond = ((a + b) * y0 + (c + d) * y1) / 16; return {y, y0, y1, cond, mi: Math.max(0, y - cond), top: a + b, bot: c + d}; },
  press(st, id) { const i = +id; if (st.from < 0) { if (st.n[i]) st.from = i; } else if (st.from === i) st.from = -1; else { const k = Math.min(2, st.n[st.from]); st.n[st.from] -= k; st.n[i] += k; if (!st.n[st.from]) st.from = -1; } },
  draw(st, h, zone) {
    const d = this.parts(st), at = i => [62 + (i % 2) * 86, 34 + Math.floor(i / 2) * 86];
    const bar = (y, s, v, c) => K.T(254, y, s, {a: 'start', z: 13, c: 'd'}) + K.R(254, y + 7, 126, 11, 's3', {r: 5}) + K.R(254, y + 7, 126 * Math.min(1, v), 11, c, {r: 5}) + K.T(380, y, K.N(v), {a: 'end', z: 13, w: 700});
    return ['Y = 0', 'Y = 1'].map((s, i) => K.T(102 + i * 86, 24, s, {z: 13, c: 'd'})).join('') + ['X = 0', 'X = 1'].map((s, i) => K.T(34, 78 + i * 86, s, {z: 13, c: 'd'})).join('')
      + st.n.map((n, i) => { const [x, y] = at(i); return K.R(x, y, 80, 80, 's3', {r: 8, s: st.from === i ? 'o' : 'l', sw: st.from === i ? 3 : 1.5}) + K.seq(n, j => K.C(x + 13 + (j % 4) * 18, y + 13 + Math.floor(j / 4) * 18, 6, i < 2 ? 'b' : 'o')).join('') + zone(i, x, y, 80, 80, `Ô X ${i >> 1}, Y ${i % 2}: ${n} hạt`, {on: st.from === i}); }).join('')
      + bar(48, 'H(Y)', d.y, 'g') + bar(88, 'H(Y) khi X = 0', d.y0, 'b') + bar(128, 'H(Y) khi X = 1', d.y1, 'o') + bar(168, 'I(X; Y)', d.mi, 'p') + K.T(200, 236, st.from < 0 ? 'bấm một ô để nhặt hạt' : 'giờ bấm ô muốn chuyển tới', {z: 14, c: st.from < 0 ? 'd' : 'o'}) + K.T(200, 262, `hàng trên ${d.top}/16 · hàng dưới ${d.bot}/16`, {z: 13, c: 'd'});
  },
  say(st) { const d = this.parts(st); return d.mi < .001 ? `Biết $X$ rồi, độ mơ hồ về $Y$ vẫn là $${K.NM(d.y)}$ bit. Hai biến độc lập.` : `Biết $X$ làm độ mơ hồ về $Y$ giảm trung bình từ $${K.NM(d.y)}$ xuống $${K.NM(d.cond)}$ bit. ${Math.max(d.top && d.y0, d.bot && d.y1) > d.y + .05 ? 'Nhưng có một giá trị của $X$ lại làm bạn mơ hồ hơn.' : ''}`; },
  goals: [
    {ask: 'Xếp để biết $X$ là đoán được phần lớn $Y$: đưa $I$ lên trên $0{,}7$ bit.', ok: st => PLAY.grains.parts(st).mi > .7, say: 'Hạt dồn về một đường chéo. Biết hàng là gần như biết cột.'},
    {ask: 'Đưa $I$ về 0 trong khi hai hàng nặng khác nhau, và hàng nào cũng còn hạt.', ok: st => { const d = PLAY.grains.parts(st); return d.mi < 1e-9 && d.top !== d.bot && d.top > 0 && d.bot > 0; }, say: 'Độc lập không cần các ô bằng nhau. Chỉ cần tỉ lệ trái phải ở hai hàng giống hệt nhau.'},
    {ask: 'Tìm cách xếp mà biết $X=1$ lại mơ hồ về $Y$ hơn lúc chưa biết gì, hơn ít nhất $0{,}2$ bit.', ok: st => { const d = PLAY.grains.parts(st); return d.bot > 0 && d.y1 > d.y + .2; }, say: 'Một giá trị cụ thể có thể làm bạn bối rối hơn. Chỉ trung bình theo $X$ mới chắc chắn không tăng.'}
  ],
  demo: [e => { e.press(1); e.press(0); e.press(0); e.press(2); e.press(3); e.press(3); }, e => [3, 2, 1, 1, 3, 0, 1, 0].forEach(i => e.press(i)), e => [1, 0, 0, 0].forEach(i => e.press(i))]
};
PLAY.weather = {
  t: 'Bạn là đài khí tượng, chấm điểm bằng xác suất',
  hook: 'Mười hai ngày, ba loại mây. Mây dày mưa 75% số ngày, mây vừa 50%, mây mỏng 25%. Mỗi ngày bấm xác suất mưa mà bạn muốn báo. Rồi thử đổi cách chấm.',
  sky: [0, 2, 1, 0, 1, 2, 0, 2, 1, 1, 2, 0],
  rain: [1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1],
  say5: [.01, .25, .5, .75, .99],
  truth: [.75, .5, .25],
  make: () => ({d: 0, rule: 'log', me: 0, fair: 0, last: null}),
  score: (rule, q, r) => rule === 'log' ? -Math.log(r ? q : 1 - q) : r ? q : 1 - q,
  press(st, id) { if (st.d > 11) return; const q = this.say5[+id], r = this.rain[st.d]; st.last = [q, r, this.score(st.rule, q, r)]; st.me += st.last[2]; st.fair += this.score(st.rule, this.truth[this.sky[st.d]], r); st.d++; },
  btn: [['again', 'Chơi lại 12 ngày', st => Object.assign(st, {d: 0, me: 0, fair: 0, last: null}), st => st.d > 0], ['rule', st => st.rule === 'log' ? 'Đổi sang chấm thẳng' : 'Đổi về log-loss', st => Object.assign(st, PLAY.weather.make(), {rule: st.rule === 'log' ? 'thẳng' : 'log'})]],
  draw(st, h, zone) {
    const end = st.d > 11, s = this.sky[Math.min(st.d, 11)], cloud = (x, y, z, c) => K.C(x - 20 * z, y, 14 * z, c) + K.C(x, y - 9 * z, 19 * z, c) + K.C(x + 22 * z, y, 14 * z, c) + K.R(x - 20 * z, y, 42 * z, 14 * z, c, {r: 6 * z}), log = st.rule === 'log';
    return K.seq(12, i => K.C(40 + i * 29, 22, 8, i < st.d ? (this.rain[i] ? 'b' : 'o') : 's3', {s: i === st.d ? 't' : 'l'})).join('') + K.T(200, 50, 'chấm xanh: đã mưa · chấm cam: đã nắng', {z: 12, c: 'd'})
      + (end ? K.T(200, 104, 'Hết 12 ngày.', {z: 18, w: 700}) : K.seq(3 - s, i => cloud(66 + i * 9, 110 - i * 8, 1, ['l', 's', 'd'][i])).join('') + K.T(140, 90, `Ngày ${st.d + 1}: mây ${['dày', 'vừa', 'mỏng'][s]}`, {a: 'start', z: 17, w: 700}) + K.T(140, 112, `loại mây này mưa ${K.pc(this.truth[s])} số ngày`, {a: 'start', z: 13, c: 'd'}))
      + K.T(200, 148, 'bạn báo xác suất mưa là', {z: 13, c: 'd'}) + this.say5.map((q, i) => { const x = 20 + i * 73; return K.R(x, 158, 67, 38, 's3', {r: 8, s: 'b'}) + K.T(x + 33.5, 182, K.pc(q), {w: 700, o: end ? .4 : 1}) + zone(i, x, 158, 67, 38, 'Báo ' + K.pc(q)); }).join('')
      + K.T(20, 226, log ? 'tổng log-loss (càng thấp càng tốt)' : 'tổng điểm = xác suất gán cho điều xảy ra', {a: 'start', z: 13, c: 'd'}) + K.T(20, 254, 'bạn ' + K.N(st.me), {a: 'start', z: 19, w: 700, c: 'b'}) + K.T(380, 254, 'người nói thật ' + K.N(st.fair), {a: 'end', z: 16, c: 'g'});
  },
  say(st) { if (!st.last) return st.rule === 'log' ? 'Log-loss phạt $-\\ln$ của xác suất bạn đã gán cho điều thật sự xảy ra.' : 'Cách chấm mới: điểm bằng đúng xác suất bạn gán cho điều xảy ra. Càng cao càng tốt.'; const [q, r, s] = st.last; return `Bạn báo ${K.pc(q)}, trời ${r ? 'mưa' : 'nắng'}: ${st.rule === 'log' ? 'mất' : 'được'} $${K.NM(s)}$. ${st.rule === 'log' && s > 3 ? 'Một lần sai chắc nịch đắt hơn cả tuần dè dặt.' : st.d > 11 ? 'So hai con số ở dưới.' : ''}`; },
  goals: [
    {ask: 'Dự báo hết 12 ngày theo log-loss.', ok: st => st.rule === 'log' && st.d > 11, say: 'Số màu xanh lá là của người luôn báo đúng tần suất thật. Bạn hơn hay kém họ?'},
    {ask: 'Chơi lại để log-loss của bạn không tệ hơn người nói thật.', ok: st => st.rule === 'log' && st.d > 11 && st.me <= st.fair + .001, say: 'Muốn log-loss thấp về lâu dài thì báo đúng tần suất. Nói quá lên là tự hại mình.'},
    {ask: 'Đổi sang chấm thẳng, rồi thắng người nói thật ít nhất $0{,}8$ điểm.', ok: st => st.rule !== 'log' && st.d > 11 && st.me >= st.fair + .8, say: 'Cứ thổi phồng là thắng. Một cách chấm nghe rất hợp lý lại dạy người ta nói dối.'}
  ],
  demo: [e => { while (e.st.d < 12) e.press(2); }, e => { e.btn('again'); while (e.st.d < 12) e.press(3 - PLAY.weather.sky[e.st.d]); }, e => { e.btn('rule'); while (e.st.d < 12) e.press([4, 2, 0][PLAY.weather.sky[e.st.d]]); }]
};
PLAY.whowrote = {
  t: 'Token này do ai viết?',
  hook: 'Một trong hai mô hình đang viết, và tôi giấu tên. Xem từng token rồi đoán: teacher P hay student Q? Kim ở dưới cộng dồn bằng chứng sau mỗi token. Xem nhiều thì chắc hơn, nhưng tốn.',
  P: [.5, .25, .15, .1],
  Qs: [[.1, .2, .3, .4], [.35, .28, .21, .16]],
  make: () => ({near: 0, k: 0, llr: 0, last: -1, who: 0, open: true, right: 0, row: 0, tot: 0, r: K.rng(52001)}),
  deal(st) { Object.assign(st, {k: 0, llr: 0, last: -1, who: st.r() < .5 ? 0 : 1, open: true}); },
  see(st, n) { const d = [this.P, this.Qs[st.near]]; for (let j = 0; j < n; j++) { let u = st.r(), i = 0; const p = d[st.who]; while (i < 3 && u >= p[i]) u -= p[i++]; st.last = i; st.k++; st.llr += Math.log(d[0][i] / d[1][i]); } },
  guess(st, w) { st.open = false; st.tot++; if (w === st.who) { st.right++; st.row++; } else st.row = 0; },
  btn: [['see', st => !st.open ? 'Ván mới' : st.near ? 'Xem 10 token' : 'Xem thêm một token', st => { const g = PLAY.whowrote; if (!st.open) g.deal(st); else g.see(st, st.near ? 10 : 1); }], ['p', 'P viết', st => PLAY.whowrote.guess(st, 0), st => st.open && st.k > 0], ['q', 'Q viết', st => PLAY.whowrote.guess(st, 1), st => st.open && st.k > 0], ['near', st => st.near ? 'Q khác P nhiều' : 'Q gần giống P', st => { st.near = 1 - st.near; st.row = 0; PLAY.whowrote.deal(st); }]],
  draw(st) {
    const Q = this.Qs[st.near], X = v => 200 + K.clamp(v, -6, 6) * 27;
    return K.L(20, 140, 380, 140, 'd', {w: 1.5}) + K.seq(4, i => { const x = 34 + i * 90, on = st.last === i; return (on ? K.R(x - 8, 32, 80, 134, 's3', {r: 8, s: 'g', sw: 2}) : '') + K.R(x, 140 - 180 * this.P[i], 30, 180 * this.P[i], 'b', {r: 3}) + K.R(x + 34, 140 - 180 * Q[i], 30, 180 * Q[i], 'o', {r: 3}) + K.T(x + 32, 158, ['có', 'không', 'nhưng', 'vậy'][i], {z: 13, w: on ? 700 : 400}); }).join('')
      + K.T(300, 20, 'P: teacher', {z: 13, c: 'b', a: 'end'}) + K.T(380, 20, 'Q: student', {z: 13, c: 'o', a: 'end'}) + K.L(38, 202, 362, 202, 'l', {w: 5}) + K.L(200, 192, 200, 212, 'd', {w: 2}) + K.C(X(st.llr), 202, 9, st.llr > 0 ? 'b' : st.llr < 0 ? 'o' : 'd') + K.T(38, 188, 'nghiêng về Q', {a: 'start', z: 12, c: 'o'}) + K.T(362, 188, 'nghiêng về P', {a: 'end', z: 12, c: 'b'})
      + K.T(200, 238, `đã xem ${st.k} token · khả năng do P viết: ${K.pc(K.sig(st.llr))}`, {w: 700}) + K.T(200, 264, st.open ? `đúng ${st.right}/${st.tot} ván · đang đúng liền ${st.row}` : `Người viết là ${st.who ? 'Q' : 'P'}. Đúng ${st.right}/${st.tot} ván, liền ${st.row}`, {z: 13, c: st.open ? 'd' : 'g'});
  },
  say(st) { const Q = this.Qs[st.near], kl = K.sum(this.P.map((p, i) => p * Math.log(p / Q[i]))), kr = K.sum(Q.map((q, i) => q * Math.log(q / this.P[i]))); return `Nếu P viết, mỗi token đẩy kim sang phải trung bình $D(P\\Vert Q)=${K.NM(kl)}$ nat. Nếu Q viết, kim đi sang trái trung bình $D(Q\\Vert P)=${K.NM(kr)}$ nat.`; },
  goals: [
    {ask: 'Chơi 3 ván.', ok: st => st.tot >= 3, say: 'Có token đẩy kim ngược hướng thật. Từng mẩu bằng chứng có thể âm, chỉ trung bình mới chắc chắn dương.'},
    {ask: 'Đoán đúng 4 ván liền.', ok: st => st.row >= 4, say: 'Muốn chắc thì chờ kim đi xa rồi mới đoán. Kim ở mức 3 nghĩa là khoảng 95%.'},
    {ask: 'Bật “Q gần giống P”, rồi xem tới khi kim lệch ít nhất 3 nat về một phía.', ok: st => st.near === 1 && Math.abs(st.llr) >= 3, say: 'KL nhỏ hơn mười lần thì phải đọc nhiều hơn chừng mười lần. KL là tốc độ tích lũy bằng chứng.'}
  ],
  demo: [e => { for (let i = 0; i < 3; i++) { if (!e.st.open) e.btn('see'); e.btn('see'); e.btn('see'); e.btn(e.st.llr > 0 ? 'p' : 'q'); } }, e => { for (let i = 0; i < 30 && e.st.row < 4; i++) { if (!e.st.open) e.btn('see'); while (Math.abs(e.st.llr) < 3.5) e.btn('see'); e.btn(e.st.llr > 0 ? 'p' : 'q'); } }, e => { e.btn('near'); while (Math.abs(e.st.llr) < 3) e.btn('see'); }]
};
PLAY.ceiling = {
  t: 'Leo lên trần KL bằng tay',
  hook: 'Giả vờ ta chưa biết KL giữa $p$ (xanh) và $q$ (cam). Bạn chỉ được kéo ba điểm số $f$. Mỗi cách đặt cho một số $\\mathbb E_p f-\\log\\mathbb E_q e^f$, và số ấy không bao giờ vượt trần.',
  make: () => ({f: [0, 0, 0]}),
  step: 5,
  p: [.6, .3, .1], q: [.2, .3, .5], top: .6 * Math.log(3) + .1 * Math.log(.2),
  val: st => K.sum(PLAY.ceiling.p.map((p, i) => p * st.f[i])) - Math.log(K.sum(PLAY.ceiling.q.map((q, i) => q * Math.exp(st.f[i])))),
  drag: Object.fromEntries(K.seq(3).map(i => ['f' + i, (st, x, y) => { st.f[i] = K.clamp(Math.round((112 - y) / 2.6) / 10, -3, 3); }])),
  draw(st, h) {
    const X = i => 60 + i * 84, Y = v => 112 - v * 26, v = this.val(st), Z = u => 200 - K.clamp(u, -.4, .7) * 230;
    return K.L(18, 112, 274, 112, 'd', {w: 1.5}) + K.T(18, 15, 'điểm số f', {a: 'start', z: 13, c: 'd'}) + st.f.map((f, i) => K.L(X(i), 34, X(i), 190, 'l', {w: 4}) + K.L(X(i), 112, X(i), Y(f), 'p', {w: 6}) + K.R(X(i) - 26, 254 - 44 * this.p[i], 22, 44 * this.p[i], 'b', {r: 2}) + K.R(X(i) + 4, 254 - 44 * this.q[i], 22, 44 * this.q[i], 'o', {r: 2}) + K.T(X(i) - 20, K.clamp(Y(f) - 8, 40, 186), K.N(f, 1), {a: 'end', z: 13, w: 700}) + K.T(X(i), 272, 'kết quả ' + (i + 1), {z: 12, c: 'd'})).join('')
      + K.R(318, Z(.7), 30, Z(-.4) - Z(.7), 's3', {r: 0}) + (v > 0 ? K.R(318, Z(v), 30, Z(0) - Z(v), this.top - v < .012 ? 'g' : 'p', {r: 0}) : K.R(318, Z(0), 30, Z(v) - Z(0), 'r', {r: 0})) + K.L(306, Z(0), 360, Z(0), 'd', {w: 1.5}) + K.L(300, Z(this.top), 366, Z(this.top), 'g', {w: 3}) + K.T(333, Z(this.top) - 10, 'trần KL ' + K.N(this.top, 3), {z: 13, c: 'g'}) + K.T(372, Z(0) + 4, '0', {z: 12, c: 'd'})
      + K.T(300, K.clamp(Z(v) + 5, Z(this.top) + 20, 270), K.N(v, 3), {a: 'end', z: 14, w: 700, c: v < 0 ? 'r' : 't'}) + st.f.map((f, i) => h('f' + i, X(i), Y(f), {c: 'p', label: 'Điểm của kết quả ' + (i + 1), val: K.N(f, 1)})).join('');
  },
  say(st) { const v = this.val(st), s = PLAY.ceiling.top - v; return v < 0 ? 'Kéo quá tay rồi. Số hạng $\\log\\mathbb E_q e^f$ lớn nhanh hơn phần thưởng $\\mathbb E_p f$.' : s < .012 ? 'Chạm trần. Ba điểm số lúc này gần bằng $\\log(p_i/q_i)$ cộng một hằng số.' : `Còn cách trần $${K.NM(s, 3)}$ nat.`; },
  goals: [
    {ask: 'Đưa cột tím lên trên $0{,}3$.', ok: st => PLAY.ceiling.val(st) > .3, say: 'Tăng điểm ở nơi $p$ nặng hơn $q$, giảm ở nơi ngược lại. Số nào tìm được cũng là một cận dưới của KL.'},
    {ask: 'Leo tới sát trần, chỉ còn cách dưới $0{,}01$ nat.', ok: st => PLAY.ceiling.top - PLAY.ceiling.val(st) < .01, say: 'Hàm tốt nhất là log tỉ số: khoảng $1{,}1$; $0$; $-1{,}6$, cộng thêm hằng số tùy ý.'},
    {ask: 'Vẫn sát trần, nhưng cả ba điểm số đều dương.', ok: st => Math.min(...st.f) > 0 && PLAY.ceiling.top - PLAY.ceiling.val(st) < .01, say: 'Cộng cùng một số vào cả ba thì hai số hạng tự trừ nhau. Chỉ chênh lệch điểm mới có nghĩa.'}
  ],
  demo: [e => e.drag('f0', 0, 112 - 26 * 1.1), e => e.drag('f2', 0, 112 + 26 * 1.6), e => { e.drag('f0', 0, 112 - 26 * 2.8); e.drag('f1', 0, 112 - 26 * 1.7); e.drag('f2', 0, 112 - 26 * .1); }]
};

}

{ const K = ANIM_V5.kit;
/* Đo KL, lệch giữa hai máy, và nhiều teacher cùng dạy một student. */
PLAY.rarekl = {
  t: 'Đo KL khi có một token rất hiếm',
  hook: 'KL thật luôn khoảng 1 nat, nhưng gần hết con số ấy nằm ở một token hiếm. Kéo chấm tím để chọn nó hiếm cỡ nào, rồi rút mẫu và nhìn trung bình chạy. Vạch đỏ dọc là lúc gặp token hiếm.',
  N: 2400,
  rho: v => .001 * 300 ** v,
  L(p) { let L = 5; for (let i = 0; i < 30; i++) L = (1 - (1 - p) * (Math.log(1 - p) - Math.log(1 - p * Math.exp(-L)))) / p; return L; },
  make: () => ({v: .5, k: 0, n: 0, s: 0, hit: [], tr: []}),
  drag: { v: (st, x) => { Object.assign(st, PLAY.rarekl.make(), {k: st.k, v: K.clamp((x - 120) / 200, 0, 1)}); } },
  btn: [
    ['go', 'Rút 100 mẫu', st => { const P = PLAY.rarekl, p = P.rho(st.v), L = P.L(p), lc = Math.log(1 - p) - Math.log(1 - p * Math.exp(-L)), r = K.rng(1301 + 7919 * st.k + 97 * st.n); r(); for (let j = 0; j < 100; j++) { const h = r() < p; st.s += h ? L : lc; st.n++; if (h) st.hit.push(st.n); if (st.n % 20 === 0 || h) st.tr.push([st.n, st.s / st.n]); } }, st => st.n < PLAY.rarekl.N],
    ['new', 'Đo lại từ đầu', st => { const {k, v} = st; Object.assign(st, PLAY.rarekl.make(), {k: k + 1, v}); }, st => st.n > 0]
  ],
  draw(st, h) {
    const M = Math.max(400, st.n), X = n => 40 + 340 * n / M, Y = v => 168 - 56 * K.clamp(v, -.35, 2.6), p = this.rho(st.v), m = st.n ? st.s / st.n : 0;
    return K.L(40, 20, 40, 190, 'd', {w: 1.5}) + K.L(40, Y(0), 380, Y(0), 'l', {w: 1.5}) + K.T(32, Y(0) + 4, '0', {a: 'end', z: 12, c: 'd'}) + K.T(32, Y(2) + 4, '2', {a: 'end', z: 12, c: 'd'}) + K.L(40, Y(1), 380, Y(1), 'g', {w: 2, da: '6 5'}) + K.T(32, Y(1) + 4, '1', {a: 'end', z: 12, c: 'g'}) + K.T(380, 22, 'vạch xanh: KL thật', {a: 'end', z: 12, c: 'g'})
      + st.hit.slice(0, 160).map(n => K.L(X(n), 176, X(n), 190, 'r', {w: 2})).join('') + K.P(st.tr.map(([n, v]) => [X(n), Y(v)]), 'o', {w: 3}) + (st.n ? K.C(X(st.n), Y(m), 6, 'o') : '') + K.T(46, 22, 'trung bình tính tới lúc này', {a: 'start', z: 12, c: 'd'})
      + K.T(40, 212, st.n ? `sau ${st.n} mẫu: ${K.N(m, 3)}` : 'chưa rút mẫu nào', {a: 'start', w: 700, c: m < 0 ? 'r' : 't'}) + K.T(380, 212, `gặp token hiếm ${st.hit.length} lần`, {a: 'end', z: 13, c: 'r'})
      + K.L(120, 246, 320, 246, 'l', {w: 4}) + K.T(40, 251, 'hiếm cỡ', {a: 'start', z: 13}) + K.T(384, 251, K.pc(Math.round(p * 1000) / 1000), {a: 'end', w: 700, c: 'p'}) + h('v', 120 + 200 * st.v, 246, {c: 'p', label: 'Xác suất của token hiếm', val: K.pc(p)});
  },
  say(st) { const p = this.rho(st.v), miss = (1 - p) ** 100; return st.n && !st.hit.length ? `Chưa gặp token hiếm lần nào, nên trung bình âm. Với 100 mẫu, chuyện này xảy ra ở $${K.NM(100 * miss, 0)}\\%$ số lần đo.` : `Mỗi lần gặp token hiếm cộng vào $${K.NM(this.L(p), 0)}$ nat, còn token thường chỉ $${K.NM(Math.log(1 - p), 3)}$. ${p < .02 ? 'Một lần gặp là cả trung bình bật lên.' : 'Token gặp đều đặn thì trung bình ổn định nhanh.'}`; },
  goals: [
    {ask: 'Chọn token hiếm cỡ $0{,}2\\%$ trở xuống. Rút 100 mẫu và nhận về một KL âm.', ok: st => PLAY.rarekl.rho(st.v) <= .0024 && st.n >= 100 && st.s < 0, say: 'Không có lỗi nào trong mã. KL thật không âm, nhưng một lần đo thì có thể âm nếu lỡ mất token hiếm.'},
    {ask: 'Giữ token hiếm như vậy, rút tiếp cho tới khi gặp nó lần đầu.', ok: st => PLAY.rarekl.rho(st.v) <= .0024 && st.hit.length >= 1, say: 'Một mẫu duy nhất kéo cả đường bật lên. Ước lượng này đúng về trung bình, mà gần như lần đo nào cũng sai.'},
    {ask: 'Đổi sang token không hiếm lắm, từ $15\\%$, rồi đo tới khi sai số dưới $0{,}15$ sau ít nhất 400 mẫu.', ok: st => PLAY.rarekl.rho(st.v) >= .15 && st.n >= 400 && Math.abs(st.s / st.n - 1) < .15, say: 'KL vẫn là 1 như cũ, chỉ có chỗ chứa nó đã khác. Số mẫu cần dùng tùy vào chuyện con số ấy nằm ở đâu.'}
  ],
  demo: [e => { e.drag('v', 120 + 200 * .1, 0); for (let i = 0; i < 12; i++) { e.btn('go'); if (e.st.s < 0) break; e.btn('new'); } }, e => { for (let i = 0; i < 24 && !e.st.hit.length; i++) e.btn('go'); }, e => { e.drag('v', 120 + 200 * .92, 0); for (let i = 0; i < 24 && !(e.st.n >= 400 && Math.abs(e.st.s / e.st.n - 1) < .15); i++) e.btn('go'); }]
};
PLAY.iceband = {
  t: 'Đặt hai mép của dải lọc',
  hook: 'Mỗi bóng là một loại token, càng to thì máy sinh càng hay viết ra. Nó đứng ở tỉ số $k$, tức xác suất mốc cũ chia cho xác suất lúc sinh. Token viền đỏ đóng góp gấp ba. Kéo hai mép dải, token ngoài dải bị bỏ.',
  b: [.22, .2, .16, .14, .1, .08, .06, .04], m: [.9, 1.1, 1, .7, 1.5, .35, 2.6, 3.2], yy: [104, 66, 128, 100, 104, 104, 70, 116],
  make: () => ({lo: -.35, hi: .35}),
  drag: { lo: (st, x) => { st.lo = K.clamp((x - 200) / 92, -2, st.hi - .1); }, hi: (st, x) => { st.hi = K.clamp((x - 200) / 92, st.lo + .1, 2); } },
  info(st) { const z = K.sum(this.b.map((b, i) => b * this.m[i])), k = this.m.map(m => m / z), f = k.map((_, i) => i > 5 ? 3 : 1), on = k.map(v => Math.log2(v) >= st.lo - 1e-9 && Math.log2(v) <= st.hi + 1e-9), S = g => K.sum(k.map((v, i) => on[i] ? g(i, v) : 0)); return {k, f, on, tok: S(i => this.b[i]), tgt: S((i, v) => this.b[i] * v), est: S((i, v) => this.b[i] * v * f[i]), real: K.sum(k.map((v, i) => this.b[i] * v * f[i])), max: S(() => 1) ? Math.max(...k.filter((_, i) => on[i])) : 0}; },
  draw(st, h) {
    const d = this.info(st), X = l => 200 + 92 * l, row = (x, n, v, c) => K.T(x, 206, n, {a: 'start', z: 12, c: 'd'}) + K.R(x, 213, 104, 12, 's3', {r: 4}) + K.R(x, 213, 104 * v, 12, c, {r: 4}) + K.T(x + 104, 206, K.pc(Math.round(v * 100) / 100), {a: 'end', z: 13, w: 700, c});
    return K.R(X(st.lo), 24, X(st.hi) - X(st.lo), 132, 'g', {r: 0, o: .18}) + K.L(X(0), 24, X(0), 156, 'd', {w: 1, da: '3 4'}) + K.L(14, 156, 386, 156, 'd', {w: 1.5}) + [-2, -1, 0, 1, 2].map(l => K.T(X(l), 184, K.N(2 ** l), {z: 12, c: 'd'})).join('') + K.T(16, 18, 'tỉ số k', {a: 'start', z: 12, c: 'd'})
      + d.k.map((k, i) => K.C(X(Math.log2(k)), this.yy[i], 52 * Math.sqrt(this.b[i]), d.on[i] ? 'b' : 's2', {s: i > 5 ? 'r' : 'b', sw: i > 5 ? 3 : 1.5, o: d.on[i] ? .85 : .6}) + (i > 5 ? K.T(X(Math.log2(k)), this.yy[i] + 4, '×3', {z: 12, w: 700}) : '')).join('')
      + row(16, 'token giữ', d.tok, 'b') + row(148, 'đích giữ', d.tgt, 'g') + row(280, 'k lớn nhất', Math.min(1, d.max / 4), 'p').replace(/>[^<>]*%<\/text>/, `>${K.N(d.max)}</text>`)
      + K.T(200, 258, `trung bình ước lượng ${K.N(d.est)}, đúng ra ${K.N(d.real)}`, {w: 700, z: 15, c: Math.abs(d.est - d.real) < .05 ? 'g' : 't'}) + h('lo', X(st.lo), 156, {c: 'o', label: 'Mép dưới của dải', val: K.N(2 ** st.lo)}) + h('hi', X(st.hi), 156, {c: 'o', label: 'Mép trên của dải', val: K.N(2 ** st.hi)});
  },
  say(st) { const d = this.info(st); return `Dải $[${K.NM(2 ** st.lo)};\\,${K.NM(2 ** st.hi)}]$ giữ $${K.NM(100 * d.tok, 0)}\\%$ số token máy sinh viết ra, và $${K.NM(100 * d.tgt, 0)}\\%$ xác suất của mốc cũ. Phần đích đã bỏ thì không trọng số nào lấy lại được.`; },
  goals: [
    {ask: 'Mở dải quen thuộc, gần $[0{,}5;\\,2]$.', ok: st => Math.abs(st.lo + 1) < .1 && Math.abs(st.hi - 1) < .1, say: 'Giữ hơn 80% token mà trung bình vẫn hụt một nửa, vì hai loại token bị bỏ đóng góp gấp ba.'},
    {ask: 'Nới dải cho ước lượng gần như đúng, lệch dưới $0{,}05$.', ok: st => { const d = PLAY.iceband.info(st); return Math.abs(d.est - d.real) < .05; }, say: 'Muốn hết lệch thì phải nhận cả những trọng số lớn, và trọng số lớn làm gradient rung mạnh. Dải lọc là một cuộc đổi chác.'},
    {ask: 'Tìm một dải giữ không quá 40% số token mà vẫn giữ hơn 55% của đích.', ok: st => { const d = PLAY.iceband.info(st); return d.tok < .405 && d.tgt > .55; }, say: 'Tỉ lệ token giữ lại không nói được phần đích giữ lại. Hãy ghi cả hai vào bảng theo dõi.'}
  ],
  demo: [e => { e.drag('lo', 200 - 92, 0); e.drag('hi', 292, 0); }, e => { e.drag('hi', 200 + 92 * 1.6, 0); }, e => { e.drag('lo', 200 + 92 * Math.log2(.93), 0); }]
};
PLAY.culprit = {
  t: 'Ai làm hai máy chấm lệch nhau?',
  hook: 'Cùng 12 token, máy huấn luyện và máy sinh cho log xác suất khác nhau. Mỗi cột là chênh lệch ở một token. Bấm một món để bắt hai máy dùng giống nhau ở món đó, rồi xem cột nào biến mất.',
  part: ['checkpoint', 'kiểu số', 'router', 'temperature', 'batch'],
  w: [[.7, .1, .8, 0, .6, .1, .9, 0, .7, .1, .6, .2], [.03, -.02, .02, -.03, .01, .03, -.02, .02, -.01, .02, -.03, .01], [0, -.7, -.1, -.8, 0, -.6, 0, -.7, -.1, -.5, 0, -.5], [.4, .5, .3, .5, .4, .4, .5, .3, .4, .5, .4, .5], [.02, .03, -.03, .01, -.02, .02, .01, -.03, .02, -.01, .02, -.02]],
  bad: [[1, 3, 4], [0, 1, 2, 4]],
  make: () => ({k: 0, on: [0, 0, 0, 0, 0], tries: 0}),
  press(st, id) { st.on[id] = 1 - st.on[id]; st.tries++; },
  btn: [['next', st => st.k ? 'Về ca thứ nhất' : 'Sang ca thứ hai', st => { Object.assign(st, PLAY.culprit.make(), {k: 1 - st.k}); }], ['off', 'Bỏ hết đồng bộ', st => { st.on = [0, 0, 0, 0, 0]; }, st => st.on.some(Boolean)]],
  d(st) { const v = K.seq(12, t => K.sum(this.bad[st.k].map(p => st.on[p] ? 0 : this.w[p][t]))); return {v, m: K.sum(v) / 12, a: K.sum(v.map(Math.abs)) / 12}; },
  tween: [],
  draw(st, h, zone) {
    const d = this.d(st), X = i => 38 + i * 29.5;
    return K.L(20, 90, 380, 90, 'd', {w: 1.5}) + d.v.map((v, i) => K.R(X(i) - 9, v > 0 ? 90 - 68 * v : 90, 18, Math.max(1.5, 68 * Math.abs(v)), v > 0 ? 'o' : 'p', {r: 3})).join('') + K.T(20, 18, `ca ${st.k + 1}: chênh lệch log xác suất`, {a: 'start', z: 13, c: 'd'})
      + K.T(20, 174, `trung bình có dấu ${K.N(d.m)}`, {a: 'start', w: 700, z: 14, c: Math.abs(d.m) < .05 ? 'g' : 'r'}) + K.T(380, 174, `trung bình độ lớn ${K.N(d.a)}`, {a: 'end', w: 700, z: 14, c: d.a < .05 ? 'g' : 'r'})
      + this.part.map((p, i) => { const x = i < 3 ? 14 + i * 126 : 77 + (i - 3) * 126, y = i < 3 ? 190 : 234; return K.R(x, y, 120, 36, 's3', {r: 8, s: st.on[i] ? 'g' : 'l', sw: st.on[i] ? 3 : 1.5}) + (st.on[i] ? K.R(x, y, 120, 36, 'g', {r: 8, o: .3}) : '') + K.T(x + 60, y + 23, p, {z: 14, w: 700}) + zone(i, x, y, 120, 36, `Đồng bộ ${p}`, {on: !!st.on[i]}); }).join('');
  },
  say(st) { const d = this.d(st), n = K.sum(st.on); return Math.abs(d.m) < .05 && d.a > .2 ? 'Trung bình có dấu gần 0, vậy mà từng token vẫn lệch nhiều. Hai nguyên nhân đang che cho nhau.' : d.a < .05 ? `Còn lại chỉ là vụn vặt. Đang đồng bộ $${n}$ món.` : n ? `Đang đồng bộ $${n}$ món, lệch trung bình $${K.NM(d.m)}$ nat.` : 'Chưa đồng bộ món nào. Nhìn các cột: chúng lệch cùng chiều hay ngược chiều?'; },
  goals: [
    {ask: 'Ca thứ nhất: tìm thủ phạm. Chỉ đồng bộ một món mà lệch gần như hết.', ok: st => st.k === 0 && K.sum(st.on) === 1 && PLAY.culprit.d(st).a < .05, say: 'Mỗi lần đổi một món, bạn biết ngay món đó gây ra bao nhiêu. Bật cả năm món cùng lúc thì hết lệch mà chẳng học được gì.'},
    {ask: 'Sang ca thứ hai. Đồng bộ đúng một món mà làm trung bình có dấu xấu đi, vượt $0{,}25$ về một phía.', ok: st => st.k === 1 && K.sum(st.on) === 1 && Math.abs(PLAY.culprit.d(st).m) > .25, say: 'Bạn vừa sửa một lỗi thật mà con số lại tệ hơn. Trước đó hai lỗi trái dấu đang triệt tiêu nhau.'},
    {ask: 'Vẫn ca thứ hai: chỉ đồng bộ đúng những món có tội, độ lớn trung bình dưới $0{,}05$.', ok: st => st.k === 1 && st.on.join() === '1,0,1,0,0', say: 'Vì vậy phiếu đo cần cả hai số: trung bình có dấu và trung bình độ lớn. Chỉ nhìn số đầu, bạn đã bỏ qua ca này.'}
  ],
  demo: [e => e.press(3), e => { e.btn('next'); e.press(0); }, e => e.press(2)]
};
PLAY.threecoach = {
  t: 'Ba teacher, mười hai buổi học',
  hook: 'Một student, ba teacher, tổng cộng 12 buổi. Bấm vào một teacher để xếp buổi kế tiếp. Học môn nào thì môn ấy lên, hai môn kia phai đi một ít. Đây là mô hình đồ chơi, để thấy vì sao thứ tự dạy lại đáng bàn.',
  n: ['toán', 'code', 'trò chuyện'], col: ['b', 'g', 'p'],
  make: () => ({q: []}),
  path(st) { const s = [[.3, .3, .5]]; st.q.forEach(k => s.push(s.at(-1).map((v, i) => i === k ? v + .35 * (1 - v) : v * .9))); return s; },
  press(st, id) { if (st.q.length < 12) st.q = [...st.q, +id]; },
  btn: [['undo', 'Bỏ buổi cuối', st => { st.q = st.q.slice(0, -1); }, st => st.q.length > 0], ['again', 'Xếp lại từ đầu', st => { st.q = []; }, st => st.q.length > 0]],
  draw(st, h, zone) {
    const s = this.path(st), X = i => 36 + i * 28, Y = v => 160 - 140 * v, now = s.at(-1);
    return K.L(36, 20, 36, 160, 'd', {w: 1.5}) + K.L(36, 160, 376, 160, 'd', {w: 1.5}) + K.L(36, Y(.62), 372, Y(.62), 'd', {w: 1, da: '4 5'}) + K.T(30, Y(.62) + 4, '62', {a: 'end', z: 12, c: 'd'}) + K.T(30, 26, '100', {a: 'end', z: 12, c: 'd'})
      + [0, 1, 2].map(k => K.P(s.map((v, i) => [X(i), Y(v[k])]), this.col[k], {w: 3}) + K.C(X(s.length - 1), Y(now[k]), 5, this.col[k])).join('')
      + K.seq(12, i => K.R(X(i) + 6, 168, 24, 14, st.q[i] === undefined ? 's3' : this.col[st.q[i]], {r: 4})).join('')
      + this.n.map((n, k) => K.R(14 + k * 126, 196, 120, 60, 's3', {r: 10, s: this.col[k], sw: 2.5}) + K.T(74 + k * 126, 220, n, {w: 700, c: this.col[k]}) + K.T(74 + k * 126, 242, `điểm ${K.N(100 * now[k], 0)}`, {z: 14}) + zone(k, 14 + k * 126, 196, 120, 60, `Teacher ${n} dạy buổi kế tiếp`)).join('') + K.T(200, 274, `đã xếp ${st.q.length}/12 buổi`, {z: 13, c: 'd'});
  },
  say(st) { const s = this.path(st), now = s.at(-1), pk = [0, 1, 2].map(k => Math.max(...s.map(v => v[k]))), k = [0, 1, 2].reduce((a, b) => pk[b] - now[b] > pk[a] - now[a] ? b : a); return !st.q.length ? 'Student vào lớp với toán 30, code 30, trò chuyện 50.' : pk[k] - now[k] > .15 ? `Môn ${this.n[k]} từng lên $${K.NM(100 * pk[k], 0)}$, giờ còn $${K.NM(100 * now[k], 0)}$. Chẳng ai cố ý làm nó tụt.` : `Môn yếu nhất đang ở $${K.NM(100 * Math.min(...now), 0)}$ điểm.`; },
  goals: [
    {ask: 'Dạy kiểu học xong môn này mới sang môn kia: bốn buổi liền cho mỗi teacher.', ok: st => st.q.length === 12 && [0, 4, 8].every(a => st.q.slice(a, a + 4).every(v => v === st.q[a])) && new Set(st.q).size === 3, say: 'Môn học đầu tiên lên cao rồi tụt gần hết. Đó là chiếc bập bênh khi ghi đè chuyên môn này lên chuyên môn kia.'},
    {ask: 'Xếp lại 12 buổi để cả ba môn đều từ 57 điểm.', ok: st => st.q.length === 12 && Math.min(...PLAY.threecoach.path(st).at(-1)) >= .57, say: 'Trộn ba teacher trong suốt khóa học thì chưa môn nào kịp phai. MOPD giữ cả ba teacher cũng vì lẽ ấy.'},
    {ask: 'Khó hơn: cả ba môn từ 62 điểm trở lên.', ok: st => st.q.length === 12 && Math.min(...PLAY.threecoach.path(st).at(-1)) >= .62, say: 'Chia đều chưa đủ, bạn đã phải nhìn điểm rồi chọn môn nào cần buổi kế tiếp. Trong hệ thống thật, việc ấy là cân lại tỉ lệ token giữa các lĩnh vực.'}
  ],
  demo: [e => { [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2].forEach(k => e.press(k)); }, e => { e.btn('again'); [2, 1, 0, 2, 1, 0, 2, 1, 0, 2, 1, 0].forEach(k => e.press(k)); }, e => { e.btn('again'); [2, 2, 1, 0, 1, 0, 2, 1, 0, 0, 1, 2].forEach(k => e.press(k)); }]
};
PLAY.hireteam = {
  t: 'Tuyển teacher cho tám bài toán',
  hook: 'Mỗi hàng là một ứng viên, ô xanh là bài người ấy làm đúng. Bấm vào tên để mời hoặc cho về. Hai hàng cuối so hai cách dùng cả nhóm: có ít nhất một người đúng, và bỏ phiếu theo số đông.',
  w: [['A', [1, 2, 3, 4, 5, 6], 5], ['B', [1, 2, 3, 4, 5, 6], 4], ['C', [1, 2, 7, 8], 4], ['D', [3, 4, 7], 1], ['E', [5, 6, 8], 2]],
  make: () => ({on: [1, 1, 0, 0, 0]}),
  press(st, id) { st.on[id] = 1 - st.on[id]; },
  info(st) { const t = this.w.filter((_, i) => st.on[i]), n = t.length, c = K.seq(8, j => t.filter(x => x[1].includes(j + 1)).length); return {n, any: c.map(v => v > 0), maj: c.map(v => v > n / 2), cost: K.sum(t.map(x => x[2]))}; },
  draw(st, h, zone) {
    const d = this.info(st), X = j => 124 + j * 28, cnt = a => a.filter(Boolean).length, cells = (y, f, c, o) => K.seq(8, j => K.R(X(j), y, 23, 20, f(j) ? c : 's2', {r: 4, s: 'l', sw: 1, o})).join('');
    return K.T(16, 19, 'ứng viên', {a: 'start', z: 12, c: 'd'}) + K.seq(8, j => K.T(X(j) + 11, 19, String(j + 1), {z: 12, c: 'd'})).join('') + K.T(388, 19, 'giá', {a: 'end', z: 12, c: 'd'})
      + this.w.map(([n, ok, c], i) => { const y = 28 + i * 33; return K.R(12, y, 100, 28, 's3', {r: 7, s: st.on[i] ? 'o' : 'l', sw: st.on[i] ? 3 : 1.5}) + (st.on[i] ? K.R(12, y, 100, 28, 'o', {r: 7, o: .35}) : '') + K.T(62, y + 19, `${n} · ${ok.length}/8`, {z: 14, w: 700, c: st.on[i] ? 't' : 'd'}) + cells(y + 4, j => ok.includes(j + 1), 'g', st.on[i] ? 1 : .3) + K.T(384, y + 19, String(c), {a: 'end', z: 14, c: st.on[i] ? 't' : 'd'}) + zone(i, 12, y, 100, 28, `Mời ${n}, đúng ${ok.length} trên 8, giá ${c}`, {on: !!st.on[i]}); }).join('')
      + K.L(12, 197, 388, 197, 'l', {w: 1.5}) + K.T(16, 219, 'có người đúng', {a: 'start', z: 13}) + cells(204, j => d.any[j], 'b', 1) + K.T(388, 219, cnt(d.any) + '/8', {a: 'end', z: 14, w: 700, c: 'b'}) + K.T(16, 246, 'bỏ phiếu', {a: 'start', z: 13}) + cells(231, j => d.maj[j], 'p', 1) + K.T(388, 246, cnt(d.maj) + '/8', {a: 'end', z: 14, w: 700, c: 'p'}) + K.T(200, 272, `mời ${d.n} teacher, tốn ${d.cost}`, {w: 700, z: 14});
  },
  say(st) { const d = this.info(st), a = d.any.filter(Boolean).length, m = d.maj.filter(Boolean).length; return !d.n ? 'Chưa mời ai.' : st.on.join() === '1,1,0,0,0' ? 'Hai người giỏi nhất, và sai đúng cùng hai bài. Người thứ hai không thêm được gì.' : a === 8 && m < 8 ? `Bài nào cũng có người biết làm, nhưng bỏ phiếu chỉ ra $${m}$ bài. Người đúng một mình thì thua phiếu.` : `Cả nhóm phủ được $${a}$ trên 8 bài.`; },
  goals: [
    {ask: 'Chỉ mời hai teacher mà bài nào cũng có người làm đúng.', ok: st => { const d = PLAY.hireteam.info(st); return d.n === 2 && d.any.every(Boolean); }, say: 'C làm đúng ít hơn B, nhưng đúng ở chỗ người kia sai. Chọn teacher bổ sung khác với chọn teacher giỏi.'},
    {ask: 'Phủ đủ tám bài với tổng giá không quá 7.', ok: st => { const d = PLAY.hireteam.info(st); return d.any.every(Boolean) && d.cost <= 7; }, say: 'Ba người, có D chỉ đúng 3 trên 8, vẫn rẻ hơn một đôi có mặt A.'},
    {ask: 'Lập một nhóm có A, phủ đủ tám bài, nhưng bỏ phiếu lại thua chính A đứng một mình.', ok: st => { const d = PLAY.hireteam.info(st); return st.on[0] && d.any.every(Boolean) && d.maj.filter(Boolean).length < 6; }, say: 'Kiến thức nằm đủ trong nhóm, cách gộp đã vứt nó đi. Mời ai và gộp thế nào là hai quyết định riêng.'}
  ],
  demo: [e => { e.press(1); e.press(2); }, e => { e.press(0); e.press(3); e.press(4); }, e => { e.press(0); e.press(2); }]
};

}

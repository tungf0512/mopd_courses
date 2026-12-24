{ const K = ANIM_V5.kit;
/* Ràng buộc policy, lái xe nhắm mắt bằng world model, cây tìm kiếm, học vẹt và học công thức. */
PLAY.chipfence = {
  t: 'Dời mười chip mà không bước ra khỏi nhật ký',
  hook: 'Mười chip là policy mới của bạn. Bấm vào một hành động để dời một chip từ cột cao nhất sang đó. Nét đứt là tỉ lệ trong nhật ký cũ. Hành động 4 chưa ai thử, nhưng critic khen nó hết lời.',
  b: [.6, .3, .1, 0], q: [1, 2, 4, 9], r: [1, 2, 4, -3],
  make: () => ({n: [6, 3, 1, 0]}),
  tween: ['n'],
  val(st, v) { return K.sum(st.n.map((x, i) => x / 10 * v[i])); },
  kl(p, q) { return p.some((x, i) => x > 0 && q[i] <= 0) ? Infinity : K.sum(p.map((x, i) => x > 0 ? x * Math.log(x / q[i]) : 0)); },
  both(st) { const p = st.n.map(x => x / 10); return [this.kl(p, this.b), this.kl(this.b, p)]; },
  press(st, id) { const k = +id; let b = -1; st.n.forEach((v, i) => { if (i !== k && v > 0 && (b < 0 || v > st.n[b])) b = i; }); if (b >= 0) { st.n[b]--; st.n[k]++; } },
  draw(st, h, zone) {
    const X = i => 58 + i * 95, p = st.n.map(x => x / 10), kl = [this.kl(p, this.b), this.kl(this.b, p)], f = v => v === Infinity ? '∞' : K.N(Math.max(0, v));
    return K.L(12, 146, 388, 146, 'd', {w: 1.5}) + this.b.map((b, i) => K.R(X(i) - 42, 10, 84, 184, i === 3 ? 'r' : 's3', {r: 10, o: i === 3 ? .12 : .45}) + K.seq(Math.round(st.n[i]), j => K.R(X(i) - 22, 135 - j * 12, 44, 10, i === 3 ? 'r' : 'b', {r: 4})).join('') + (b ? K.L(X(i) - 32, 145 - b * 120, X(i) + 32, 145 - b * 120, 't', {w: 2, da: '5 4'}) : '') + K.T(X(i), 165, 'critic: ' + this.q[i], {z: 13, w: 700, c: 'o'}) + K.T(X(i), 184, i === 3 ? 'chưa ai thử' : 'thật: ' + this.r[i], {z: 13, c: i === 3 ? 'r' : 'g'})).join('')
      + K.T(104, 220, `critic hứa ${K.N(this.val(st, this.q), 1)}`, {w: 700, c: 'o'}) + K.T(296, 220, `làm thật ${K.N(this.val(st, this.r), 1)}`, {w: 700, c: 'g'}) + K.T(104, 250, 'KL(mới‖cũ) = ' + f(kl[0]), {z: 14, c: kl[0] === Infinity ? 'r' : 't'}) + K.T(296, 250, 'KL(cũ‖mới) = ' + f(kl[1]), {z: 14, c: kl[1] === Infinity ? 'r' : 't'})
      + this.b.map((b, i) => zone(i, X(i) - 42, 10, 84, 184, `Dời một chip sang hành động ${i + 1}, đang có ${Math.round(st.n[i])}`)).join('');
  },
  say(st) { const [a, b] = this.both(st); return st.n[3] ? `${st.n[3]} chip đang ở hành động chưa ai thử. ${b < Infinity ? '$\\mathrm{KL}(\\beta\\|\\pi)$ vẫn hữu hạn vì nó chỉ nhìn những chỗ nhật ký từng tới.' : 'Policy cũng đã bỏ hẳn một hành động có trong nhật ký, nên cả hai KL đều vô hạn.'}` : a < .005 ? 'Policy mới đang trùng với nhật ký, nên cả hai KL bằng 0. Đây là behavior cloning.' : `Vẫn ở trong những hành động nhật ký từng thử. Điểm critic hứa khớp với điểm thật.`; },
  goals: [
    {ask: 'Đạt điểm thật từ $2{,}5$ trở lên mà không dùng hành động chưa ai thử.', ok: st => !st.n[3] && PLAY.chipfence.val(st, PLAY.chipfence.r) >= 2.5, say: 'Bạn giỏi hơn nhật ký dù chỉ dùng những gì có trong nhật ký. Ở gần dữ liệu không bắt bạn chép lại dữ liệu.'},
    {ask: 'Đặt một chip vào hành động 4 mà $\\mathrm{KL}(\\text{cũ}\\|\\text{mới})$ vẫn dưới $0{,}2$.', ok: st => st.n[3] >= 1 && PLAY.chipfence.both(st)[1] < .2, say: 'Chiều này không hề báo động, còn chiều kia đã vô hạn. Viết ngược KL là mở cửa cho đúng thứ bạn muốn chặn.'},
    {ask: 'Dồn cả mười chip vào hành động tốt nhất mà nhật ký có.', ok: st => st.n[2] === 10, say: 'Điểm thật là 4, và $\\mathrm{KL}(\\text{mới}\\|\\text{cũ})=\\ln 10\\approx2{,}3$ vẫn hữu hạn. Phạt KL quá mạnh sẽ cấm luôn cả nước đi này.'}
  ],
  demo: [e => K.seq(4).forEach(() => e.press(2)), e => { e.press(0); e.press(0); e.press(0); e.press(0); e.press(1); e.press(3); }, e => K.seq(10).forEach(() => { if (e.st.n[2] < 10) e.press(2); })]
};
PLAY.blinkdrive = {
  t: 'Lái xe nhắm mắt trong 8 giây',
  hook: 'Bấm chạy rồi bạn nhắm mắt lái, chỉ dựa vào trí tưởng tượng. Xe thật lệch dần khỏi chỗ bạn nghĩ. Bấm “Mở mắt” để nhìn đường và chỉnh lại. Mở càng ít lần càng tốt.',
  make: () => ({run: false, t: 0, e: 0, looks: 0, peek: -1, last: 0, over: 0, calm: false, log: [[0, 0]]}),
  zero(st) { Object.assign(st, {t: 0, e: 0, looks: 0, peek: -1, last: 0, over: 0, log: [[0, 0]]}); },
  tick(st, dt) {
    if (st.over) { st.run = false; return; }
    const a = st.calm ? -.4 : 1, m = Math.max(1, Math.ceil(dt / .02)); for (let i = 0; i < m && !st.over; i++) { st.e += (a * st.e + .25) * dt / m; st.t += dt / m; if (st.e >= 1) st.over = 1; else if (st.t >= 8) st.over = 2; }
    if (st.t - st.log.at(-1)[0] > .08 || st.over) st.log.push([st.t, st.e]); if (st.over) st.run = false;
  },
  btn: [['go', st => st.run ? 'Đang lái…' : st.over ? 'Lái lại' : 'Nhắm mắt và chạy', st => { PLAY.blinkdrive.zero(st); st.run = true; }, st => !st.run], ['look', 'Mở mắt', st => { st.last = st.e; st.looks++; st.log.push([st.t, st.e], [st.t, 0]); st.e = 0; st.peek = st.t; }, st => st.run], ['calm', st => st.calm ? 'Đường: tự kéo xe về giữa' : 'Đường: độ lệch tự phình', st => { st.calm = !st.calm; st.run = false; PLAY.blinkdrive.zero(st); }]],
  draw(st, h) {
    const X = t => 44 + t / 8 * 336, Y = e => 226 - K.clamp(e, 0, 1.15) * 62, side = st.looks % 2 ? -1 : 1, seen = !st.run || (st.peek >= 0 && st.t - st.peek < .45), cut = seen ? 99 : Math.max(0, st.peek), eShow = st.run && seen ? st.last : st.e, sd = st.run && seen ? -side : side, car = (y, c, o) => K.R(172, y - 10, 44, 20, c, {r: 6, o}) + K.R(196, y - 7, 9, 14, 's2', {r: 2, o});
    return K.R(8, 24, 384, 92, 's3', {r: 8}) + K.L(8, 24, 392, 24, 't', {w: 3}) + K.L(8, 116, 392, 116, 't', {w: 3}) + K.seq(7, i => { const x = 8 + ((i * 60 - st.t * 110) % 420 + 420) % 420; return K.L(Math.min(x, 392), 70, Math.min(x + 28, 392), 70, 'd', {w: 2}); }).join('')
      + car(70, 'p', .35) + (seen ? car(70 + sd * eShow * 46, st.over === 1 ? 'r' : 'b', 1) : '') + K.T(200, 16, seen ? 'tím: chỗ bạn nghĩ · xanh: xe thật' : 'đang nhắm mắt, chỉ thấy chỗ bạn nghĩ', {z: 12, c: 'd'})
      + K.L(44, 226, 380, 226, 'd', {w: 1.5}) + K.L(44, Y(1), 380, Y(1), 'r', {w: 2, da: '5 4'}) + K.T(380, Y(1) - 7, 'ra khỏi đường', {a: 'end', z: 12, c: 'r'}) + K.T(38, 230, '0', {a: 'end', z: 12, c: 'd'}) + K.T(44, 142, 'độ lệch', {a: 'start', z: 12, c: 'd'}) + K.P(st.log.filter(p => p[0] <= cut + 1e-6).map(p => [X(p[0]), Y(p[1])]), 'b', {w: 3}) + K.L(X(Math.min(8, st.t)), 160, X(Math.min(8, st.t)), 226, 'p', {w: 2})
      + K.T(200, 262, `${K.N(Math.min(8, st.t), 1)} giây · mở mắt ${st.looks} lần${st.over === 1 ? ' · ra khỏi đường' : st.over ? ' · tới nơi' : ''}`, {w: 700, c: st.over === 1 ? 'r' : st.over ? 'g' : 't'});
  },
  say(st) { return st.over === 1 ? `Từ lần nhìn đường gần nhất, bạn đã nhắm mắt $${K.NM(st.t - Math.max(0, st.peek), 1)}$ giây. Độ lệch lúc đầu nhỏ, rồi càng lệch càng lệch nhanh.` : st.over ? (st.calm ? 'Ở đường này, độ lệch dừng quanh $0{,}25/0{,}4\\approx0{,}63$ dù bạn nhắm mắt bao lâu.' : 'Mỗi lần mở mắt đưa độ lệch về 0, và đồng hồ sai số chạy lại từ đầu.') : st.looks ? `Lúc mở mắt vừa rồi, xe lệch $${K.NM(st.last)}$. Mép đường ở mức $1$.` : st.calm ? 'Lần này mặt đường lõm ở giữa nên xe bị kéo về. Độ lệch thay đổi theo $e\'=-0{,}4e+0{,}25$.' : 'Độ lệch lớn dần theo $e\'=e+0{,}25$: phần đã lệch tự kéo thêm phần mới.'; },
  goals: [
    {ask: 'Thử nhắm mắt luôn cho tới khi xe ra khỏi đường.', ok: st => st.over === 1, say: 'Khoảng 1,6 giây là hết đường. Mô hình đúng từng bước nhỏ vẫn lạc rất xa khi phải tự đi.'},
    {ask: 'Lái đủ 8 giây trên đường này, mở mắt không quá 6 lần.', ok: st => st.over === 2 && !st.calm && st.looks <= 6, say: 'Tưởng tượng từng đoạn ngắn, mỗi đoạn bắt đầu lại từ trạng thái thật. World model cũng được dùng theo cách ấy.'},
    {ask: 'Đổi sang đường tự kéo xe về giữa rồi lái 8 giây, mở mắt nhiều nhất 1 lần.', ok: st => st.over === 2 && st.calm && st.looks <= 1, say: 'Sai số mỗi bước vẫn vậy mà nhắm mắt suốt cũng tới nơi. Tưởng tượng được bao xa còn tùy hệ, không riêng gì mô hình.'}
  ],
  demo: [e => { e.btn('go'); e.tick(3); }, e => { e.btn('go'); K.seq(6).forEach(() => { e.tick(1.25); e.btn('look'); }); e.tick(1); }, e => { e.btn('calm'); e.btn('go'); e.tick(8.5); }]
};
PLAY.thinktree = {
  t: 'Suy nghĩ thêm có sửa được linh cảm sai?',
  hook: 'Linh cảm bảo nước 3 hay nhất. Bấm vào một nước để tưởng tượng thử một ván từ đó: điểm trả về có nhiễu, trung bình ghi trên nhánh. Tìm nước tốt nhất, rồi để thuật toán tự tìm.',
  P: [.1, .3, .6], T: [.4, .58, .5],
  make: () => ({n: [0, 0, 0], w: [0, 0, 0], k: 0, hand: true, bad: false}),
  zero(st) { st.n = [0, 0, 0]; st.w = [0, 0, 0]; st.hand = true; },
  sim(st, i) { const f = K.rng(st.k * 7919 + 71); f(); st.k++; st.n[i]++; st.w[i] += this.T[i] + (st.bad && i === 2 ? .15 : 0) + .1 * K.gauss(f); },
  q: (st, i) => st.n[i] ? st.w[i] / st.n[i] : .5,
  top(st) { const v = st.hand ? [0, 1, 2].map(i => st.n[i] ? this.q(st, i) : -9) : st.n; return v.indexOf(Math.max(...v)); },
  press(st, id) { this.sim(st, +id); },
  btn: [['auto', 'Để pUCT nghĩ 100 lượt', st => { const p = PLAY.thinktree; st.hand = false; for (let j = 0; j < 100; j++) { const N = K.sum(st.n) + 1, u = p.P.map((v, i) => p.q(st, i) + 1.25 * v * Math.sqrt(N) / (1 + st.n[i])); p.sim(st, u.indexOf(Math.max(...u))); } }, st => K.sum(st.n) < 3000], ['zero', 'Nghĩ lại từ đầu', st => PLAY.thinktree.zero(st)], ['bad', st => st.bad ? 'Mô hình: lạc quan ở nước 3' : 'Mô hình: đúng', st => { st.bad = !st.bad; PLAY.thinktree.zero(st); }]],
  draw(st, h, zone) {
    const X = i => 74 + i * 126, N = K.sum(st.n), t = this.top(st);
    return K.C(200, 26, 13, 'p') + this.P.map((p, i) => { const s = N ? st.n[i] / N : 0, best = N && i === t; return K.L(200, 39, X(i), 92, best ? 'o' : 'd', {w: 2 + 11 * s}) + K.R(X(i) - 56, 92, 112, 112, 's3', {r: 14, s: best ? 'o' : 'l', sw: best ? 3 : 1.5}) + K.T(X(i), 113, 'nước ' + (i + 1), {w: 700}) + K.T(X(i), 132, 'linh cảm ' + K.pc(p), {z: 12, c: 'd'}) + K.T(X(i), 162, st.n[i] ? K.N(this.q(st, i), 3) : '?', {z: 21, w: 700, c: 'b'}) + K.T(X(i), 189, st.n[i] + ' lượt thử', {z: 13}) + zone(i, X(i) - 56, 92, 112, 112, `Thử một ván từ nước ${i + 1}`); }).join('')
      + K.T(200, 232, N ? `đã nghĩ ${N} lượt · đang nghiêng về nước ${t + 1}` : 'chưa nghĩ lượt nào', {w: 700, z: 16, c: N ? 't' : 'd'}) + K.T(200, 258, st.hand ? 'nghiêng về nước có trung bình cao nhất' : 'pUCT đi nước được thử nhiều nhất', {z: 12, c: 'd'});
  },
  say(st) { const N = K.sum(st.n), t = this.top(st); return !N ? 'Mỗi lượt thử là một ván trong đầu, dùng mô hình thay cho bàn cờ thật.' : st.hand ? 'Mỗi lượt lệch khoảng $0{,}1$ quanh điểm thật, trong khi nước 2 và nước 3 chỉ cách nhau $0{,}08$. Một hai lượt chưa nói lên gì.' : `pUCT cân điểm trung bình với linh cảm chia cho số lượt đã thử. Đang có ${st.n.join(', ')} lượt cho ba nước.${st.bad && t === 2 ? ' Mô hình cộng thừa $0{,}15$ cho nước 3.' : ''}`; },
  goals: [
    {ask: 'Tự bấm, mỗi nước ít nhất 4 lượt, cho tới khi nước 2 có trung bình cao nhất.', ok: st => { const p = PLAY.thinktree; return !st.bad && st.hand && Math.min(...st.n) >= 4 && p.q(st, 1) > Math.max(p.q(st, 0), p.q(st, 2)); }, say: 'Bạn chia đều lượt thử nên tốn khá nhiều cho nước 1 vốn kém rõ. pUCT sẽ tiêu lượt khéo hơn.'},
    {ask: 'Nghĩ lại từ đầu bằng pUCT, bấm tới khi nó bỏ linh cảm và nghiêng về nước 2.', ok: st => !st.bad && !st.hand && PLAY.thinktree.top(st) === 1 && K.sum(st.n) >= 100, say: 'Một trăm lượt thường chưa đủ. Linh cảm càng sai thì càng tốn lượt để cãi lại nó.'},
    {ask: 'Đổi sang mô hình lạc quan ở nước 3 và cho pUCT nghĩ ít nhất 500 lượt.', ok: st => st.bad && !st.hand && K.sum(st.n) >= 500 && PLAY.thinktree.top(st) === 2, say: 'Nghĩ càng lâu nó càng chắc về nước sai. Lượt thử sửa được linh cảm, không sửa được mô hình.'}
  ],
  demo: [e => { for (let j = 0; j < 90; j++) { e.press(j % 3); if (j >= 12 && PLAY.thinktree.goals[0].ok(e.st)) break; } }, e => { e.btn('zero'); for (let j = 0; j < 20; j++) { e.btn('auto'); if (PLAY.thinktree.top(e.st) === 1) break; } }, e => { e.btn('bad'); K.seq(5).forEach(() => e.btn('auto')); }]
};
PLAY.vetstudent = {
  t: 'Học vẹt hay học công thức?',
  hook: 'Hai học sinh đoán vị trí của xe theo vận tốc. Bạn cam nhớ ví dụ rồi lấy trung bình 5 ví dụ gần nhất, bạn tím tìm một đường thẳng. Kéo câu hỏi, rồi kéo hai mép vùng dữ liệu để đánh lừa họ.',
  U: (() => { const r = K.rng(611); r(); return K.seq(24, i => [(i + r()) / 24, K.gauss(r) * .9]); })(),
  make: () => ({v: 1.5, lo: 1, hi: 2}),
  data(st) { return this.U.map(([u, e]) => { const v = K.mix(st.lo, st.hi, u); return [v, 2 + 10 * v + e]; }); },
  guess(st) {
    const d = this.data(st), n = d.length, near = [...d].sort((a, b) => Math.abs(a[0] - st.v) - Math.abs(b[0] - st.v)).slice(0, 5), mx = K.sum(d.map(p => p[0])) / n, my = K.sum(d.map(p => p[1])) / n, s = K.sum(d.map(p => (p[0] - mx) * (p[1] - my))) / K.sum(d.map(p => (p[0] - mx) ** 2)), t = 2 + 10 * st.v, a = K.sum(near.map(p => p[1])) / 5, b = my + s * (st.v - mx);
    return {d, near, s, mx, my, t, a, b, ea: Math.abs(a - t), eb: Math.abs(b - t)};
  },
  drag: {v: (st, x) => { st.v = Math.round(K.clamp((x - 44) / 66, 0, 5) * 20) / 20; }, lo: (st, x) => { st.lo = Math.round(K.clamp((x - 44) / 66, 0, st.hi - .1) * 20) / 20; }, hi: (st, x) => { st.hi = Math.round(K.clamp((x - 44) / 66, st.lo + .1, 5) * 20) / 20; }},
  draw(st, h) {
    const X = v => 44 + v * 66, Y = y => 186 - K.clamp(y, -4, 56) * 2.9, g = this.guess(st), line = v => g.my + g.s * (v - g.mx), vs = K.seq(51, i => i / 10).filter(v => line(v) > -4 && line(v) < 56);
    return K.L(44, 186, 380, 186, 'd', {w: 1.5}) + [0, 1, 2, 3, 4, 5].map(v => K.T(X(v), 203, v, {z: 12, c: 'd'})).join('') + [0, 25, 50].map(y => K.T(36, Y(y) + 4, y, {a: 'end', z: 12, c: 'd'})).join('') + K.R(X(st.lo), 24, Math.max(1, X(st.hi) - X(st.lo)), 162, 'b', {r: 0, o: .12}) + K.P(vs.map(v => [X(v), Y(line(v))]), 'p', {w: 2.5}) + g.d.map(p => K.C(X(p[0]), Y(p[1]), 3.2, g.near.includes(p) ? 'o' : 'b')).join('')
      + K.L(X(st.v), 36, X(st.v), 186, 't', {w: 1.5, da: '4 4'}) + K.C(X(st.v), Y(g.t), 7, 'n', {s: 'g', sw: 3}) + K.C(X(st.v), Y(g.a), 6, 'o') + K.C(X(st.v), Y(g.b), 5, 'p') + K.T(K.clamp(X(st.v), 60, 340), 14, `hỏi v = ${K.N(st.v)}`, {z: 13, w: 700})
      + K.T(92, 272, `nhớ ví dụ: ${K.N(g.a, 1)}`, {z: 13, c: 'o', w: 700}) + K.T(208, 272, `đúng: ${K.N(g.t, 1)}`, {z: 13, c: 'g', w: 700}) + K.T(316, 272, `đường thẳng: ${K.N(g.b, 1)}`, {z: 13, c: 'p', w: 700}) + K.T(40, 238, 'dữ liệu', {a: 'end', z: 12, c: 'd'}) + K.L(X(st.lo), 234, X(st.hi), 234, 'b', {w: 5})
      + h('lo', X(st.lo) - 7, 234, {c: 'b', r: 7, hit: 13, label: 'Mép trái vùng dữ liệu', val: 'v = ' + K.N(st.lo)}) + h('hi', X(st.hi) + 7, 234, {c: 'b', r: 7, hit: 13, label: 'Mép phải vùng dữ liệu', val: 'v = ' + K.N(st.hi)}) + h('v', X(st.v), 36, {c: 't', r: 6, hit: 20, label: 'Vận tốc trong câu hỏi', val: 'v = ' + K.N(st.v)});
  },
  say(st) { const g = this.guess(st), out = st.v > st.hi || st.v < st.lo; return `${out ? 'Câu hỏi nằm ngoài vùng dữ liệu.' : 'Câu hỏi nằm trong vùng dữ liệu.'} Nhớ ví dụ lệch $${K.NM(g.ea, 1)}$, đường thẳng lệch $${K.NM(g.eb, 1)}$. ${out && g.eb < 1.5 ? 'Bạn tím đúng vì quy luật thật vốn là đường thẳng.' : ''}`; },
  goals: [
    {ask: 'Giữ nguyên dữ liệu, tìm câu hỏi làm bạn cam lệch hơn 15 mà bạn tím lệch dưới 3.', ok: st => { const g = PLAY.vetstudent.guess(st); return st.lo === 1 && st.hi === 2 && g.ea > 15 && g.eb < 3; }, say: 'Trong lớp hai bạn ngang điểm. Chỉ đề thi ngoài phạm vi mới tách được họ ra.'},
    {ask: 'Đừng đổi kiểu học. Hãy sửa dữ liệu để bạn cam cũng đúng ở $v\\ge4$, lệch dưới 1,5.', ok: st => st.v >= 4 && PLAY.vetstudent.guess(st).ea < 1.5, say: 'Phủ thêm dữ liệu biến câu hỏi lạ thành câu hỏi quen. Điểm cao lúc này chưa cho biết bạn cam đã hiểu quy luật.'},
    {ask: 'Thu hẹp dữ liệu tới khi cả bạn tím cũng lệch hơn 3.', ok: st => PLAY.vetstudent.guess(st).eb > 3, say: 'Đúng dạng công thức vẫn chưa đủ. Khi mọi ví dụ gần giống nhau, nhiễu quyết định độ dốc.'}
  ],
  demo: [e => e.drag('v', 44 + 4 * 66, 0), e => e.drag('hi', 380, 0), e => { e.drag('hi', 44 + 1.1 * 66, 0); for (const v of [5, 0]) { e.drag('v', 44 + v * 66, 0); if (PLAY.vetstudent.goals[2].ok(e.st)) break; } }]
};

}

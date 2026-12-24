{ const K = ANIM_V5.kit;
/* Quán tính, bộ nhớ Adam, thứ tự phép tính, độ sâu, ôn cũ. */
PLAY.quantinh = {
  t: 'Lái qua khe núi, có và không có quán tính',
  hook: 'Khe núi dốc theo chiều dọc, thoải theo chiều ngang. Kéo bóng tới chỗ muốn thả, chỉnh learning rate $\\eta$ và quán tính $\\beta$, rồi bấm từng bước để về tâm.',
  make: () => ({x: -2.6, y: 1, vx: 0, vy: 0, eta: .1, beta: 0, n: 0, on: true, path: [[-2.6, 1]], off: null, sway: 0}),
  step: 6,
  tween: ['x', 'y'],
  loss: st => (st.x ** 2 + 12 * st.y ** 2) / 2,
  go(st, k) {
    for (let i = 0; i < k && Math.abs(st.x) < 30 && Math.abs(st.y) < 30; i++) {
      st.vx = st.beta * st.vx + (st.on ? st.x : 0); st.vy = st.beta * st.vy + (st.on ? 12 * st.y : 0); st.x -= st.eta * st.vx; st.y -= st.eta * st.vy; st.n++; st.path.push([st.x, st.y]);
      if (st.off) st.sway = Math.hypot(st.x - st.off[0], st.y - st.off[1]);
    }
  },
  drag: {
    ball: (st, x, y) => { st.x = K.clamp((x - 200) / 55, -3.3, 3.3); st.y = K.clamp((108 - y) / 60, -1.4, 1.4); Object.assign(st, {vx: 0, vy: 0, n: 0, on: true, off: null, sway: 0, path: [[st.x, st.y]]}); },
    eta: (st, x) => { st.eta = K.clamp(Math.round((x - 70) / 100 * 60) / 200, .005, .3); }, beta: (st, x) => { st.beta = K.clamp(Math.round((x - 260) / 100 * 20) / 20, 0, .95); }
  },
  btn: [['one', 'Một bước', st => PLAY.quantinh.go(st, 1), st => Math.abs(st.x) < 30 && Math.abs(st.y) < 30], ['ten', 'Năm bước', st => PLAY.quantinh.go(st, 5), st => Math.abs(st.x) < 30 && Math.abs(st.y) < 30], ['grad', st => st.on ? 'Tắt gradient' : 'Bật gradient', st => { st.on = !st.on; st.off = st.on ? null : [st.x, st.y]; st.sway = 0; }]],
  draw(st, h) {
    const X = x => 200 + 55 * K.clamp(x, -3.4, 3.4), Y = y => 108 - 60 * K.clamp(y, -1.6, 1.6), sp = Math.hypot(st.vx, st.vy);
    return [.15, .6, 1.5, 3, 5].map(l => K.P(K.seq(61, i => { const a = i / 60 * 2 * Math.PI; return [X(Math.sqrt(2 * l) * Math.cos(a)), Y(Math.sqrt(l / 6) * Math.sin(a))]; }), 'l', {w: 1.5})).join('') + K.C(200, 108, 4, 'g')
      + K.P(st.path.map(p => [X(p[0]), Y(p[1])]), 'o', {w: 2, o: .8}) + st.path.map(p => K.C(X(p[0]), Y(p[1]), 2.6, 'o')).join('') + (st.beta > 0 && sp > .02 ? K.L(X(st.x), Y(st.y), X(st.x - st.eta * st.beta * st.vx), Y(st.y - st.eta * st.beta * st.vy), 'p', {ar: 1, w: 3}) : '')
      + K.T(20, 226, `bước ${st.n} · loss ${K.N(Math.min(9999, this.loss(st)), 3)}`, {a: 'start', w: 700}) + K.T(380, 226, st.on ? 'mũi tên tím: quán tính' : `đã trôi ${K.N(st.sway)} không cần gradient`, {a: 'end', z: 13, c: 'p'})
      + K.L(70, 256, 170, 256, 'l', {w: 4}) + K.T(16, 260, 'η ' + K.N(st.eta, 3), {a: 'start', z: 13, c: 'd'}) + K.L(260, 256, 360, 256, 'l', {w: 4}) + K.T(202, 260, 'β ' + K.N(st.beta), {a: 'start', z: 13, c: 'd'})
      + h('eta', 70 + st.eta / .3 * 100, 256, {c: 't', r: 8, label: 'Learning rate', val: K.N(st.eta, 3)}) + h('beta', 260 + st.beta * 100, 256, {c: 'p', r: 8, label: 'Quán tính beta', val: K.N(st.beta)}) + h('ball', X(st.x), Y(st.y), {c: 'b', label: 'Quả bóng', val: `ngang ${K.N(st.x)}, dọc ${K.N(st.y)}`});
  },
  say(st) { const lim = 2 * (1 + st.beta) / 12; return Math.abs(st.y) >= 30 || Math.abs(st.x) >= 30 ? 'Bóng văng khỏi khe theo chiều dốc. Kéo bóng về để thả lại.' : !st.on ? 'Gradient đã tắt. Bóng chỉ còn đi bằng những gì nó nhớ.' : `Với $\\beta=${K.NM(st.beta)}$, chiều dốc chịu được $\\eta$ dưới $${K.NM(lim, 3)}$. ${st.eta >= lim ? 'Bạn đang vượt mức ấy.' : ''}`; },
  goals: [
    {ask: 'Không dùng quán tính ($\\beta=0$), đưa loss xuống dưới $0{,}01$.', ok: st => st.beta === 0 && st.n > 0 && PLAY.quantinh.loss(st) < .01, say: 'Chiều dốc khóa learning rate dưới $1/6$, nên chiều thoải phải bò rất lâu.'},
    {ask: 'Thả lại từ chỗ có loss trên 8 rồi về dưới $0{,}01$ trong tối đa 13 bước.', ok: st => { const g = PLAY.quantinh, [x, y] = st.path[0]; return st.n > 0 && st.n <= 13 && g.loss({x, y}) > 8 && g.loss(st) < .01; }, say: 'Quán tính cộng dồn chiều thoải và làm cú lắc ở chiều dốc tự trừ nhau. Vừa phải là đủ, không cần $0{,}9$.'},
    {ask: 'Lấy đà, tắt gradient, rồi để bóng trôi thêm ít nhất 1 đơn vị.', ok: st => !st.on && st.sway >= 1, say: 'Tổng quãng trôi gần bằng bước tới nhân với $1/(1-\\beta)$. Bộ nhớ càng dài thì càng khó dừng.'}
  ],
  demo: [e => { e.drag('eta', 70 + 50, 0); K.seq(5).forEach(() => e.btn('ten')); }, e => { e.drag('ball', 200 - 2.7 * 55, 108 - 62); e.drag('eta', 70 + 66, 0); e.drag('beta', 290, 0); e.btn('ten'); e.btn('ten'); K.seq(3).forEach(() => e.btn('one')); }, e => { e.drag('ball', 40, 108); e.drag('eta', 90, 0); e.drag('beta', 350, 0); e.btn('one'); e.btn('one'); e.btn('grad'); K.seq(5).forEach(() => e.btn('ten')); }]
};
PLAY.adamfeed = {
  t: 'Bạn là gradient, hãy điều khiển Adam',
  hook: 'Mỗi lượt bạn đưa cho Adam một gradient. Hàng trên là thứ bạn đưa, hàng dưới là bước Adam thật sự đi. Hai hàng không giống nhau, vì Adam còn nghe cả những lượt trước.',
  make: () => ({m: 0, v: 0, t: 0, x: 0, g: [], s: []}),
  give(st, g) { st.t++; st.m = .9 * st.m + .1 * g; st.v = .999 * st.v + .001 * g * g; const a = st.m / (1 - .9 ** st.t), b = Math.sqrt(st.v / (1 - .999 ** st.t)), s = a / (b + 1e-8); st.x += s; st.g.push(g); st.s.push(s); if (st.g.length > 18) { st.g.shift(); st.s.shift(); } },
  btn: [['up', 'Đưa +1', st => PLAY.adamfeed.give(st, 1), st => st.t < 200], ['zero', 'Đưa 0', st => PLAY.adamfeed.give(st, 0), st => st.t < 200], ['down', 'Đưa −1', st => PLAY.adamfeed.give(st, -1), st => st.t < 200]],
  draw(st) {
    const X = i => 72 + i * 17, row = (a, y, c, z) => K.L(64, y, 380, y, 'd', {w: 1.5}) + a.map((v, i) => Math.abs(v) < .004 ? K.C(X(i) + 6, y, 3, 'd') : K.R(X(i), v > 0 ? y - z * v : y, 12, z * Math.abs(v), v > 0 ? c : 'r', {r: 2})).join('');
    const mh = st.t ? st.m / (1 - .9 ** st.t) : 0, vh = st.t ? Math.sqrt(st.v / (1 - .999 ** st.t)) : 0;
    return K.T(20, 46, 'bạn', {a: 'start', z: 13, c: 'd'}) + K.T(20, 62, 'đưa', {a: 'start', z: 13, c: 'd'}) + row(st.g, 52, 'b', 32) + K.T(20, 132, 'Adam', {a: 'start', z: 13, c: 'd'}) + K.T(20, 148, 'đi', {a: 'start', z: 13, c: 'd'}) + row(st.s, 140, 'o', 32)
      + K.T(20, 204, 'nhớ gradient m', {a: 'start', z: 13, c: 'p'}) + K.L(214, 200, 214, 200, 'd') + K.R(150, 194, 150, 12, 's3', {r: 6}) + K.R(mh > 0 ? 225 : 225 + 75 * mh, 194, 75 * Math.abs(mh), 12, 'p', {r: 3}) + K.L(225, 190, 225, 210, 'd', {w: 1.5}) + K.T(380, 204, K.N(mh), {a: 'end', w: 700, c: 'p'})
      + K.T(20, 232, 'nhớ độ lớn √v', {a: 'start', z: 13, c: 'g'}) + K.R(150, 222, 150, 12, 's3', {r: 6}) + K.R(150, 222, 150 * vh, 12, 'g', {r: 3}) + K.T(380, 232, K.N(vh), {a: 'end', w: 700, c: 'g'}) + K.T(200, 266, st.t ? `sau ${st.t} lượt, đã đi tổng cộng ${K.N(st.x)} lần learning rate` : 'chưa đưa gradient nào', {z: 14, w: 700});
  },
  say(st) { if (!st.t) return 'Adam dùng $\\beta_1=0{,}9$, $\\beta_2=0{,}999$ và có phép bù. Bước đi là $\\hat m/\\sqrt{\\hat v}$, tính theo đơn vị learning rate.'; const g = st.g.at(-1), s = st.s.at(-1); return `Bạn đưa $${g}$, Adam đi $${K.NM(s)}$. ${g === 0 && Math.abs(s) > .01 ? 'Không có gradient mà vẫn đi, vì $m$ còn nhớ.' : g * s < 0 ? 'Nó đang đi ngược ý bạn, vì ký ức cũ còn nặng hơn.' : Math.abs(s) < .15 ? 'Các tín hiệu trái dấu trong bộ nhớ đã trừ nhau gần hết.' : ''}`; },
  goals: [
    {ask: 'Làm Adam đi hơn $0{,}3$ trong một lượt mà bạn đưa 0.', ok: st => st.t > 0 && st.g.at(-1) === 0 && Math.abs(st.s.at(-1)) > .3, say: 'Bước đi lấy từ bộ nhớ, không chỉ từ gradient vừa nhận. Tắt loss chưa đủ để trọng số đứng yên.'},
    {ask: 'Đưa 8 gradient khác 0 liên tiếp mà bước cuối của Adam nhỏ hơn $0{,}15$.', ok: st => st.g.length >= 8 && st.g.slice(-8).every(g => g) && Math.abs(st.s.at(-1)) < .15, say: 'Gradient to mà đổi dấu liên tục thì $m$ gần 0, còn $v$ vẫn lớn. Adam coi đó là nhiễu.'},
    {ask: 'Làm Adam đi ngược chiều gradient bạn vừa đưa, hơn $0{,}4$.', ok: st => st.t > 0 && st.g.at(-1) !== 0 && st.g.at(-1) * st.s.at(-1) < -.4, say: 'Vài lượt cùng dấu là đủ tạo đà. Đổi dữ liệu giữa chừng, mấy bước đầu vẫn phục vụ dữ liệu cũ.'}
  ],
  demo: [e => { e.btn('up'); e.btn('zero'); }, e => K.seq(9).forEach(i => e.btn(i % 2 ? 'up' : 'down')), e => { K.seq(12).forEach(() => e.btn('up')); e.btn('down'); }]
};
PLAY.pipeorder = {
  t: 'Xếp ba phép tính trước khi tới optimizer',
  hook: 'Loss đã bị nhân 8 để tránh mất số ở FP16. Hai microbatch đi vào từ trái. Bấm hai thẻ để đổi chỗ chúng, và kéo gradient thứ hai. Optimizer cần nhận đúng con số xanh lá ở góc dưới.',
  name: {cat: ['cắt', 'về tối đa 1'], gop: ['gộp', 'lấy trung bình'], chia: ['chia 8', 'trả lại cỡ thật']},
  make: () => ({o: ['cat', 'gop', 'chia'], b: -1, pick: -1}),
  step: 7,
  want: st => K.clamp((2 + st.b) / 2, -1, 1),
  flow(st) { let v = [16, 8 * st.b]; const r = [v]; for (const k of st.o) { v = k === 'cat' ? v.map(x => K.clamp(x, -1, 1)) : k === 'chia' ? v.map(x => x / 8) : [K.sum(v) / v.length]; r.push(v); } return r; },
  press(st, id) { const i = +id; if (st.pick < 0) st.pick = i; else { [st.o[i], st.o[st.pick]] = [st.o[st.pick], st.o[i]]; st.pick = -1; } },
  drag: { b: (st, x, y) => { st.b = K.clamp(Math.round((128 - y) / 35 * 10) / 10, -2, 2); } },
  draw(st, h, zone) {
    const f = this.flow(st), out = f[3][0], w = this.want(st), ok = Math.abs(out - w) < 1e-9, X = i => 128 + i * 84, col = ['b', 'o'];
    const at = (s, j) => f[s].length === 1 ? 128 : j ? 158 : 98;
    return K.L(24, 58, 24, 198, 'l', {w: 4}) + K.T(48, 40, 'gradient', {z: 12, c: 'd'}) + K.T(44, 98, '2', {w: 700, c: 'b', a: 'start'}) + K.T(40, 160, K.N(st.b, 1), {w: 700, c: 'o', a: 'start'})
      + K.seq(4, s => f[s].map((v, j) => { const x = s < 3 ? X(s) - 34 : 366, y = at(s, j), c = f[s].length === 1 ? 'p' : col[j]; const y2 = s < 3 ? at(s + 1, j) : y; return (s < 3 ? K.L(x + 12, y, s < 2 ? X(s) + 38 : 344, y2, c, {w: 2, o: .6, ar: s === 2 ? 1 : 0}) : '') + K.T(s < 3 ? x : x, y - 7, K.N(v, 3), {z: 13, w: 700, c}); }).join('')).join('')
      + st.o.map((k, i) => K.R(X(i) - 14, 62, 50, 124, 's3', {r: 8, s: st.pick === i ? 'o' : 'd', sw: st.pick === i ? 3 : 1.5}) + K.T(X(i) + 11, 129, this.name[k][0], {w: 700, z: 14}) + K.T(X(i) + 11, 206, this.name[k][1].split(' ').slice(0, 2).join(' '), {z: 12, c: 'd'}) + K.T(X(i) + 11, 221, this.name[k][1].split(' ').slice(2).join(' '), {z: 12, c: 'd'}) + zone(i, X(i) - 14, 62, 50, 124, `Thẻ ${i + 1}: ${this.name[k][0]}`, {on: st.pick === i})).join('')
      + K.T(20, 262, 'optimizer nhận ' + K.N(out, 3), {a: 'start', z: 17, w: 700, c: ok ? 'g' : 'r'}) + K.T(380, 262, 'đúng ra phải là ' + K.N(w, 3), {a: 'end', z: 14, c: 'g'}) + h('b', 24, 128 - 35 * st.b, {c: 'o', r: 9, label: 'Gradient của microbatch thứ hai', val: K.N(st.b, 1)});
  },
  say(st) { const o = st.o.join(' '), bad = o.indexOf('cat') < o.indexOf('chia'), split = o.indexOf('cat') < o.indexOf('gop'); return split ? 'Cắt từng microbatch trước khi gộp: phần lớn của gradient to bị xén mất, tỉ lệ giữa hai bên không còn đúng.' : bad ? 'Cắt khi con số còn bị nhân 8: ngưỡng 1 lúc này chỉ tương đương ngưỡng $0{,}125$ trên gradient thật.' : 'Gộp và chia lại đều xong trước khi cắt. Ngưỡng 1 đang đo đúng gradient thật.'; },
  goals: [
    {ask: 'Đổi chỗ các thẻ để optimizer nhận đúng con số.', ok: st => st.o.join(' ').indexOf('cat') > 7 && Math.abs(PLAY.pipeorder.flow(st)[3][0] - PLAY.pipeorder.want(st)) < 1e-9, say: 'Cắt phải đứng sau cùng. Gộp và chia thì đổi chỗ cho nhau được, vì cả hai đều tuyến tính.'},
    {ask: 'Tìm thứ tự làm bước đi vẫn đúng hướng nhưng nhỏ hơn một nửa mức cần có.', ok: st => { const g = PLAY.pipeorder, a = g.flow(st)[3][0], w = g.want(st); return a * w > 1e-9 && Math.abs(a) < Math.abs(w) / 2; }, say: 'Không báo lỗi, loss vẫn giảm, chỉ là chậm bất thường. Đây là lỗi quên unscale trước khi clip.'},
    {ask: 'Giữ nguyên thứ tự sai: gộp, cắt, chia. Kéo gradient thứ hai để kết quả lại đúng mà vẫn khác 0.', ok: st => { const g = PLAY.pipeorder, w = g.want(st); return st.o.join(' ') === 'gop cat chia' && Math.abs(w) > .01 && Math.abs(g.flow(st)[3][0] - w) < 1e-9; }, say: 'Khi gradient nhỏ, thứ tự sai cũng cho kết quả đúng. Bug nằm im tới ngày gradient lớn lên.'}
  ],
  demo: [e => { e.press(0); e.press(2); }, e => { e.press(0); e.press(1); e.press(1); e.press(2); }, e => e.drag('b', 0, 128 + 35 * 1.8)]
};
PLAY.relay = {
  t: 'Giữ tín hiệu sống qua mười sáu tầng',
  hook: 'Mỗi tầng nhân độ lớn tín hiệu với $c$. Kéo $c$ và xem tín hiệu đi xuôi (xanh) cùng gradient đi ngược (cam). Bấm vào một tầng để đặt lớp chuẩn hóa ở đó, nhiều nhất ba lớp.',
  make: () => ({c: 1.4, nm: []}),
  parts(st) {
    const f = [], r = []; let v = 1; for (let i = 0; i < 16; i++) { v *= st.c; f.push(v); r[i] = st.nm.includes(i) ? v : 1; if (st.nm.includes(i)) v = 1; }
    const b = []; let g = 1; for (let i = 15; i >= 0; i--) { g = g * st.c / r[i]; b[i] = g; } return {f, b, hi: Math.max(...f, ...b), lo: Math.min(...f, ...b)};
  },
  press(st, id) { const i = +id; if (st.nm.includes(i)) st.nm = st.nm.filter(j => j !== i); else if (st.nm.length < 3) st.nm = [...st.nm, i]; },
  drag: { c: (st, x) => { st.c = K.clamp((Math.round((x - 90) / 2.2) + 60) / 100, .6, 1.6); } },
  step: 3,
  draw(st, h, zone) {
    const d = this.parts(st), Y = v => 112 - 21 * K.clamp(Math.log2(v), -4.4, 4.4), X = i => 36 + i * 22, inn = v => v <= 4 && v >= .25;
    return K.R(24, Y(4), 352, Y(.25) - Y(4), 'g', {r: 0, o: .13}) + K.T(22, Y(4) - 5, 'gấp 4', {a: 'start', z: 12, c: 'g'}) + K.T(22, Y(.25) + 14, 'một phần tư', {a: 'start', z: 12, c: 'g'}) + K.L(24, 112, 376, 112, 'l', {w: 1})
      + K.seq(16, i => st.nm.includes(i) ? K.R(X(i) - 5, 20, 10, 184, 'p', {r: 5, o: .55}) : K.R(X(i) - 5, 196, 10, 8, 's3', {r: 4, s: 'l'})).join('') + K.P(d.b.map((v, i) => [X(i), Y(v)]), 'o', {w: 2.5}) + K.P(d.f.map((v, i) => [X(i), Y(v)]), 'b', {w: 2.5}) + d.b.map((v, i) => K.C(X(i), Y(v), 3, inn(v) ? 'o' : 'r')).join('') + d.f.map((v, i) => K.C(X(i), Y(v), 3.5, inn(v) ? 'b' : 'r')).join('')
      + K.seq(16, i => zone(i, X(i) - 11, 18, 22, 190, `Tầng ${i + 1}${st.nm.includes(i) ? ', đang có lớp chuẩn hóa' : ''}`, {on: st.nm.includes(i), r: 4})).join('') + K.T(24, 224, `cuối mạng: tín hiệu ${K.N(d.f[15])}`, {a: 'start', z: 13, c: 'b'}) + K.T(376, 224, `đầu mạng: gradient ${K.N(d.b[0])}`, {a: 'end', z: 13, c: 'o'})
      + K.L(90, 252, 310, 252, 'l', {w: 4}) + K.T(78, 256, 'mỗi tầng', {a: 'end', z: 13, c: 'd'}) + K.T(324, 256, '× ' + K.N(st.c), {a: 'start', w: 700}) + K.T(384, 276, `chuẩn hóa: ${st.nm.length}/3`, {a: 'end', z: 12, c: 'p'}) + h('c', 90 + (st.c - .6) * 220, 252, {c: 't', label: 'Hệ số nhân mỗi tầng', val: K.N(st.c)});
  },
  say(st) { return `Không có lớp chuẩn hóa thì sau 16 tầng còn $${K.NM(st.c)}^{16}\\approx ${K.NM(st.c ** 16, 3)}$. Mô hình đồ chơi: mỗi lớp chuẩn hóa kéo độ lớn về 1, và chia gradient đi ngược cho độ lớn cũ.`; },
  goals: [
    {ask: 'Không dùng lớp chuẩn hóa nào, chỉnh $c$ để mọi điểm nằm trong dải xanh.', ok: st => !st.nm.length && PLAY.relay.parts(st).hi <= 4 && PLAY.relay.parts(st).lo >= .25, say: 'Cửa rất hẹp, chỉ quanh 0,92 tới 1,09. Mạng sâu gấp đôi thì cửa hẹp đi một nửa.'},
    {ask: 'Đặt $c$ từ $1{,}3$ trở lên và giữ mọi điểm trong dải xanh bằng nhiều nhất ba lớp chuẩn hóa.', ok: st => st.c >= 1.3 && PLAY.relay.parts(st).hi <= 4 && PLAY.relay.parts(st).lo >= .25, say: 'Đặt đều nhau, cách năm tầng một lớp. Sai số chỉ kịp tích lũy trong một đoạn ngắn rồi được kéo về.'},
    {ask: 'Chỉ còn một lớp chuẩn hóa. Giữ mọi điểm trong dải xanh với $c$ ít nhất $1{,}15$.', ok: st => st.nm.length === 1 && st.c >= 1.15 && PLAY.relay.parts(st).hi <= 4 && PLAY.relay.parts(st).lo >= .25, say: 'Một lớp đặt giữa mạng chia đôi quãng đường. Khởi tạo tốt thì cần ít lớp, khởi tạo ẩu thì phải đặt dày.'}
  ],
  demo: [e => e.drag('c', 90 + .4 * 220, 0), e => { e.drag('c', 90 + .7 * 220, 0); e.press(4); e.press(9); e.press(14); }, e => { e.press(4); e.press(9); e.press(14); e.press(7); e.drag('c', 90 + .55 * 220, 0); }]
};
PLAY.replay = {
  t: 'Mười sáu lượt học, mới hay cũ?',
  hook: 'Mô hình đang nằm trên đường xanh, nơi kỹ năng cũ còn tốt. Đường cam là nơi kỹ năng mới tốt. Mỗi lượt bạn chọn: học mới, ôn cũ, hay trộn. Mỗi lượt đều tiêu ngân sách như nhau.',
  o: [-.196, .981], w: [.8, .6], start: [-2.94, -.588],
  make: () => ({x: -2.94, y: -.588, left: 16, old: 0, path: [[-2.94, -.588]]}),
  tween: ['x', 'y'],
  da: (st, n) => n[0] * st.x + n[1] * st.y,
  lo: st => PLAY.replay.da(st, PLAY.replay.o) ** 2 / 2, ln: st => PLAY.replay.da(st, PLAY.replay.w) ** 2 / 2,
  go(st, a, b) { const p = this.da(st, this.w) * a, q = this.da(st, this.o) * b; st.x -= p * this.w[0] + q * this.o[0]; st.y -= p * this.w[1] + q * this.o[1]; st.left--; st.old += b > 0 ? (a > 0 ? .5 : 1) : 0; st.path.push([st.x, st.y]); },
  btn: [['new', 'Học mới', st => PLAY.replay.go(st, .5, 0), st => st.left > 0], ['old', 'Ôn cũ', st => PLAY.replay.go(st, 0, .5), st => st.left > 0], ['mix', 'Trộn nửa nửa', st => PLAY.replay.go(st, .25, .25), st => st.left > 0], ['again', 'Bắt đầu lại 16 lượt', st => Object.assign(st, PLAY.replay.make()), st => st.left < 16]],
  draw(st) {
    const X = x => 262 + 66 * x, Y = y => 108 - 66 * y, ln = (n, c) => { const d = [n[1], -n[0]], p = s => [X(d[0] * s), Y(d[1] * s)], cut = K.seq(121, i => p(-6 + i * .1)).filter(q => q[0] > 14 && q[0] < 386 && q[1] > 14 && q[1] < 200); return K.P(cut, c, {w: 14, o: .18}) + K.P(cut, c, {w: 2.5}); };
    const bar = (y, s, v, c) => K.T(20, y + 11, s, {a: 'start', z: 13, c}) + K.R(130, y, 190, 12, 's3', {r: 6}) + K.R(130, y, 190 * Math.min(1, v / 1.5), 12, v < .05 ? 'g' : c, {r: 6}) + K.T(380, y + 11, K.N(v, 3), {a: 'end', w: 700, c: v < .05 ? 'g' : 't'});
    return ln(this.o, 'b') + ln(this.w, 'o') + K.T(24, 178, 'kỹ năng cũ tốt', {a: 'start', z: 13, c: 'b'}) + K.T(262, 28, 'kỹ năng mới tốt', {z: 13, c: 'o', a: 'start'}) + K.P(st.path.map(p => [X(p[0]), Y(p[1])]), 'p', {w: 2}) + st.path.map(p => K.C(X(p[0]), Y(p[1]), 3, 'p')).join('') + K.C(X(st.x), Y(st.y), 9, 'p', {s: 't'})
      + bar(212, 'loss việc mới', this.ln(st), 'o') + bar(234, 'loss việc cũ', this.lo(st), 'b') + K.T(200, 270, `còn ${st.left} lượt · đã dùng ${K.N(st.old, 1)} lượt để ôn`, {w: 700, z: 14});
  },
  say(st) { const a = this.ln(st), b = this.lo(st); return st.left === 16 ? 'Mô hình đồ chơi với hai tham số. Hai đường cắt nhau, nghĩa là có một bộ tham số làm tốt cả hai việc.' : a < .05 && b < .05 ? 'Cả hai việc đều ổn. Điểm tím nằm gần giao của hai đường.' : a < .05 ? 'Việc mới đã xong, nhưng bạn vừa rời khỏi đường xanh. Đó là quên.' : 'Học mới kéo về đường cam, ôn cũ kéo về đường xanh. Hai lực không cùng hướng.'; },
  goals: [
    {ask: 'Chỉ học mới, đưa loss việc mới xuống dưới $0{,}05$.', ok: st => !st.old && PLAY.replay.ln(st) < .05, say: 'Loss mới rất đẹp, còn loss cũ tăng từ 0 lên trên $0{,}5$. Bảng điểm chỉ có một cột sẽ không cho bạn thấy.'},
    {ask: 'Trong 16 lượt, đưa cả hai loss xuống dưới $0{,}05$.', ok: st => PLAY.replay.ln(st) < .05 && PLAY.replay.lo(st) < .05 && st.left < 16, say: 'Được cả hai, nhưng mỗi lượt ôn là một lượt không học mới. Replay không miễn phí.'},
    {ask: 'Bắt đầu lại và làm được điều đó với nhiều nhất 3 lượt ôn.', ok: st => PLAY.replay.ln(st) < .05 && PLAY.replay.lo(st) < .05 && st.left < 16 && st.old <= 3, say: 'Trong hình này ôn ít mà đúng lúc là đủ, vì hai đường có giao nhau. Nếu chúng không giao thì ôn nhiều tới đâu cũng phải nhượng bộ.'}
  ],
  demo: [e => K.seq(4).forEach(() => e.btn('new')), e => { K.seq(12).forEach(i => e.btn(i % 2 ? 'new' : 'old')); }, e => { e.btn('again'); 'nnnonnonnon'.split('').forEach(c => e.btn(c === 'n' ? 'new' : 'old')); }]
};

}

{ const K = ANIM_V5.kit;
/* Tokenizer và embedding. */
PLAY.bytecut = {
  t: 'Cắt chữ “Bắn ơi” ở tầng byte',
  hook: 'Mỗi ô là một byte. Bấm vào khe giữa hai ô để đặt hoặc bỏ nhát cắt. Dòng dưới cho thấy mỗi token khi giải mã riêng ra chữ gì. Dấu � là byte không đọc được.',
  set: [[['B', '42'], ['ắ', 'E1 BA AF'], ['n', '6E'], [' ', '20'], ['ơ', 'C6 A1'], ['i', '69']], [['B', '42'], ['a', '61'], ['\u0306', 'CC 86'], ['\u0301', 'CC 81'], ['n', '6E'], [' ', '20'], ['o', '6F'], ['\u031b', 'CC 9B'], ['i', '69']]],
  lone: {'\u0306': '˘', '\u0301': '´', '\u031b': 'ʼ'},
  make: () => ({f: 0, cut: []}),
  info(st) {
    const b = this.set[st.f].flatMap(([ch, hex], c) => hex.split(' ').map((x, i, all) => ({x, ch, c, first: !i, last: i === all.length - 1, n: all.length}))), edge = [0, ...[...st.cut].sort((p, q) => p - q), b.length];
    const toks = edge.slice(1).map((e, i) => { const part = b.slice(edge[i], e); let s = '', bad = false; part.forEach((q, j) => { const whole = part.filter(r => r.c === q.c).length === q.n; if (!whole) { bad = true; if (!j || part[j - 1].c !== q.c) s += '�'; } else if (q.first) s += s ? q.ch : this.lone[q.ch] || q.ch; }); return {a: edge[i], e, s, bad}; });
    return {b, toks};
  },
  press(st, id) { const i = +id; st.cut = st.cut.includes(i) ? st.cut.filter(x => x !== i) : [...st.cut, i]; },
  btn: [['form', st => st.f ? 'Đổi sang dạng gộp dấu (NFC)' : 'Đổi sang dạng tách dấu (NFD)', st => { st.f = 1 - st.f; st.cut = []; }], ['clear', 'Bỏ hết nhát cắt', st => { st.cut = []; }, st => st.cut.length > 0]],
  draw(st, h, zone) {
    const {b, toks} = this.info(st), w = 31, x0 = 200 - b.length * w / 2, X = i => x0 + i * w;
    return K.T(200, 40, 'Bắn ơi', {z: 26, w: 700}) + K.T(200, 62, `${this.set[st.f].length} mã ký tự · ${b.length} byte`, {z: 13, c: 'd'})
      + b.map((q, i) => q.first ? K.R(X(i) + 2, 78, w * q.n - 4, 28, 's2', {s: 'l', r: 6}) + K.T(X(i) + w * q.n / 2, 98, q.ch === ' ' ? 'cách' : this.lone[q.ch] || q.ch, {z: q.ch === ' ' ? 12 : 17}) : '').join('')
      + b.map((q, i) => K.R(X(i) + 2, 112, w - 4, 34, q.n > 1 ? 's3' : 's2', {s: q.n > 1 ? 'b' : 'l', r: 5}) + K.T(X(i) + w / 2, 134, q.x, {z: 13, w: 700})).join('')
      + K.seq(b.length - 1, i => i + 1).map(i => st.cut.includes(i) ? K.L(X(i), 106, X(i), 156, 'o', {w: 4}) : K.C(X(i), 154, 2.5, 'd')).join('')
      + toks.map((t, i) => { const wide = (t.e - t.a) * w - 6; return K.R(X(t.a) + 3, 172, wide, 40, 's2', {s: t.bad ? 'r' : 'g', sw: 2, r: 8}) + K.T(X(t.a) + 3 + wide / 2, 198, t.s === ' ' ? '␣' : t.s, {z: 17, c: t.bad ? 'r' : 't'}); }).join('')
      + K.T(200, 244, `${toks.length} token, ${toks.filter(t => t.bad).length} token không tự đọc được`, {w: 700}) + K.seq(b.length - 1, i => i + 1).map(i => zone(i, X(i) - 15, 106, 30, 56, `Nhát cắt sau byte ${i}`, {on: st.cut.includes(i), r: 5})).join('');
  },
  say(st) { const {toks} = this.info(st); return toks.some(t => t.bad) ? 'Token viền đỏ chứa nửa ký tự. Đứng riêng nó vô nghĩa, nhưng ghép đủ các byte lại thì câu vẫn nguyên vẹn.' : st.f ? 'Trên màn hình chữ trông y hệt dạng kia. Dưới tầng byte nó là một dãy khác, nên tokenizer cũng cắt khác.' : 'Chữ “ắ” dùng ba byte, “ơ” dùng hai byte, còn chữ không dấu chỉ một.'; },
  goals: [
    {ask: 'Cắt thành ít nhất 3 token mà token nào cũng tự đọc được.', ok: st => { const t = PLAY.bytecut.info(st).toks; return t.length >= 3 && t.every(q => !q.bad); }, say: 'Bạn đã cắt đúng ranh giới ký tự. Tokenizer học theo thống kê byte thì không được dặn phải làm vậy.'},
    {ask: 'Cắt để có ít nhất một token không tự đọc được.', ok: st => PLAY.bytecut.info(st).toks.some(q => q.bad), say: 'Vì vậy khi in từng token ra màn hình lúc sinh, thỉnh thoảng bạn thấy ký tự lạ. Phải chờ đủ byte rồi mới giải mã.'},
    {ask: 'Đổi sang dạng tách dấu, rồi cắt rời dấu sắc khỏi chữ “a” mà không token nào hỏng.', ok: st => st.f === 1 && st.cut.includes(4) && PLAY.bytecut.info(st).toks.every(q => !q.bad), say: 'Dấu sắc giờ là một ký tự riêng, nên tách nó ra vẫn hợp lệ. Hai câu trông giống nhau mà số byte, số token và cách cắt đều khác.'}
  ],
  demo: [e => { e.press(5); e.press(6); }, e => e.press(2), e => { e.btn('form'); e.press(4); }]
};
PLAY.bpemerge = {
  t: 'Bạn chọn cặp nào để gộp?',
  hook: 'Kho chữ có bốn từ, số bên phải là số lần xuất hiện. Bấm vào khe giữa hai mảnh để gộp cặp ấy ở mọi nơi. Bạn chỉ có 3 lần gộp. BPE luôn gộp cặp gặp nhiều nhất trước.',
  words: [['nhan', 2], ['minh', 1], ['nhanh', 4], ['thang', 4]],
  make: () => ({m: []}),
  pairs(ws) { const c = {}; ws.forEach(([w, f]) => w.slice(1).forEach((b, i) => { const k = w[i] + '+' + b; c[k] = (c[k] || 0) + f; })); return c; },
  merge: (ws, k) => ws.map(([w, f]) => { const [a, b] = k.split('+'), r = []; for (let i = 0; i < w.length; i++) if (w[i] === a && w[i + 1] === b) { r.push(a + b); i++; } else r.push(w[i]); return [r, f]; }),
  state(ms) { return ms.reduce((ws, k) => this.merge(ws, k), this.words.map(([w, f]) => [[...w], f])); },
  size: ws => K.sum(ws.map(([w, f]) => w.length * f)),
  // Mỗi lần gộp trong st.m có phải là cặp nhiều nhất lúc ấy không.
  greedy(ms) { return ms.every((k, i) => { const c = this.pairs(this.state(ms.slice(0, i))); return c[k] === Math.max(...Object.values(c)); }); },
  press(st, id) { if (st.m.length < 3 && this.pairs(this.state(st.m))[id.split(':')[0]]) st.m = [...st.m, id.split(':')[0]]; },
  btn: [['undo', 'Bỏ lần gộp cuối', st => { st.m = st.m.slice(0, -1); }, st => st.m.length > 0], ['zero', 'Làm từ đầu', st => { st.m = []; }, st => st.m.length > 0]],
  draw(st, h, zone) {
    const ws = this.state(st.m), c = this.pairs(ws), out = [], zs = [];
    ws.forEach(([w, f], r) => { const y = 16 + r * 44; let x = 24; w.forEach((p, i) => { const wd = 38 * p.length - 8; out.push(K.R(x, y, wd, 32, p.length > 1 ? 'b' : 's3', {s: p.length > 1 ? 'b' : 'l', r: 7}) + K.T(x + wd / 2, y + 22, p, {z: 17, w: 700, c: p.length > 1 ? 's2' : 't'})); if (i < w.length - 1 && st.m.length < 3) { out.push(K.C(x + wd + 4, y + 16, 3, 'o')); zs.push(zone(`${p}+${w[i + 1]}:${r}.${i}`, x + wd - 11, y, 30, 32, `Gộp cặp ${p} và ${w[i + 1]}`, {r: 5})); } x += wd + 8; });
      out.push(K.T(300, y + 22, '×' + f, {w: 700, c: 'd'})); out.push(K.T(376, y + 22, w.length * f + ' mảnh', {z: 13, a: 'end', c: 'd'})); });
    return out.join('') + K.seq(3, i => { const k = st.m[i], n = k ? this.pairs(this.state(st.m.slice(0, i)))[k] : 0; return K.R(24 + i * 120, 200, 112, 30, k ? 's3' : 's2', {s: k ? 'o' : 'l', da: k ? '' : '4 4', r: 7}) + K.T(80 + i * 120, 220, k ? `${k.replace('+', ' + ')} · ${n} lần` : `lần gộp ${i + 1}`, {z: 13, c: k ? 't' : 'd'}); }).join('') + K.T(200, 258, `cả kho còn ${this.size(ws)} mảnh (lúc đầu 52)`, {w: 700, z: 16}) + zs.join('');
  },
  say(st) {
    if (!st.m.length) return 'Đếm thử: cặp “h + a” nằm trong nhan, nhanh và thang. Cặp nào còn gặp nhiều hơn nữa?';
    const c = this.pairs(this.state(st.m.slice(0, -1))), k = st.m.at(-1), top = Math.max(...Object.values(c));
    return `Vừa gộp “${k.replace('+', '')}”: ${c[k]} lần, bớt đúng ${c[k]} mảnh. ${c[k] === top ? 'BPE cũng có thể chọn cặp này.' : `BPE sẽ chọn cặp gặp ${top} lần.`}`;
  },
  goals: [
    {ask: 'Làm lần gộp đầu tiên đúng như BPE: chọn cặp gặp nhiều nhất.', ok: st => st.m.length >= 1 && PLAY.bpemerge.greedy(st.m.slice(0, 1)), say: 'Cặp “nh” gặp 11 lần. Nhớ tính cả số lần xuất hiện của từ, và “nhanh” có tới hai chỗ.'},
    {ask: 'Đi tiếp cho đủ 3 lần gộp, lần nào cũng chọn cặp nhiều nhất.', ok: st => st.m.length === 3 && PLAY.bpemerge.greedy(st.m), say: 'BPE dừng ở 31 mảnh. Nhìn vào các mảnh vừa tạo: liệu có cách nào gọn hơn?'},
    {ask: 'Làm từ đầu, bỏ qua luật của BPE. Dùng 3 lần gộp để kho còn tối đa 28 mảnh.', ok: st => st.m.length === 3 && PLAY.bpemerge.size(PLAY.bpemerge.state(st.m)) <= 28, say: 'Bỏ qua cặp đông nhất lúc đầu, bạn thắng BPE. Nó tham từng bước chứ không tìm từ điển nén tốt nhất.'}
  ],
  demo: [e => e.press('n+h'), e => { for (let i = 0; i < 2; i++) { const c = PLAY.bpemerge.pairs(PLAY.bpemerge.state(e.st.m)); e.press(Object.keys(c).reduce((a, b) => c[b] > c[a] ? b : a)); } }, e => { e.btn('zero'); e.press('h+a'); e.press('ha+n'); e.press('n+han'); }]
};
PLAY.segment = {
  t: 'Một chuỗi “banhang”, mấy cách cắt?',
  hook: 'Bán hàng, bánh ang hay ba nhang? Bấm vào khe giữa hai chữ cái để đặt hoặc bỏ nhát cắt. Mỗi mảnh có xác suất trong từ điển, trọng số của cả cách cắt là tích của chúng.',
  s: 'banhang', dic: {ba: .04, ban: .05, banh: .03, nh: .03, nhang: .01, ang: .02, hang: .04},
  make: () => ({cut: [], got: [], draws: 0, last: ''}),
  parts: cut => { const e = [0, ...[...cut].sort((a, b) => a - b), 7]; return e.slice(1).map((x, i) => PLAY.segment.s.slice(e[i], x)); },
  weight: ps => ps.reduce((a, p) => a * (PLAY.segment.dic[p] || 0), 1),
  all: [['ban', 'hang'], ['banh', 'ang'], ['ba', 'nhang'], ['ba', 'nh', 'ang']],
  note(st) { const k = this.parts(st.cut).join('|'); if (this.weight(this.parts(st.cut)) && !st.got.includes(k)) st.got = [...st.got, k]; },
  press(st, id) { const i = +id; st.cut = st.cut.includes(i) ? st.cut.filter(x => x !== i) : [...st.cut, i]; st.last = ''; this.note(st); },
  btn: [['draw', 'Bốc ngẫu nhiên một cách cắt', st => { const S = PLAY.segment, w = S.all.map(S.weight), r = K.rng(st.draws * 7919 + 11); r(); r(); let u = r() * K.sum(w), i = 0; while (u > w[i] && i < 3) u -= w[i++]; st.draws++; st.last = S.all[i].join('|'); let c = 0; st.cut = S.all[i].slice(0, -1).map(p => c += p.length); S.note(st); }, st => st.got.length > 0]],
  draw(st, h, zone) {
    const ps = this.parts(st.cut), X = i => 46 + i * 44; let c = 0;
    const tot = K.sum(this.all.map(this.weight)), num = w => K.N(w * 1e4, 2);
    return [...this.s].map((q, i) => K.R(X(i) + 2, 20, 40, 42, 's3', {s: 'l', r: 7}) + K.T(X(i) + 22, 49, q, {z: 22, w: 700})).join('') + K.seq(6, i => i + 1).map(i => st.cut.includes(i) ? K.L(X(i), 12, X(i), 72, 'o', {w: 4}) : K.C(X(i), 70, 2.5, 'd')).join('')
      + ps.map(p => { const x = X(c), w = p.length * 44, v = this.dic[p]; c += p.length; return K.R(x + 4, 80, w - 8, 24, v ? 's2' : 's2', {s: v ? 'g' : 'r', r: 6}) + K.T(x + w / 2, 97, v ? K.N(v) : w > 80 ? 'không có' : '✗', {z: 13, c: v ? 't' : 'r'}); }).join('')
      + K.T(200, 126, 'từ điển: ba · ban · banh · nh · nhang · ang · hang', {z: 13, c: 'd'}) + K.L(20, 138, 380, 138, 'l')
      + this.all.map((a, i) => { const k = a.join('|'), on = st.got.includes(k), y = 160 + i * 24, w = this.weight(a), now = ps.join('|') === k; return K.T(24, y, on ? a.join(' · ') : '? · ?', {a: 'start', z: 14, w: now ? 700 : 400, c: on ? (now ? 'o' : 't') : 'd'}) + (on ? K.R(140, y - 12, 180 * w / 20e-4, 14, now ? 'o' : 'b', {r: 3}) + K.T(380, y, num(w), {a: 'end', z: 13}) : ''); }).join('')
      + K.T(24, 266, `đã cộng: ${num(K.sum(st.got.map(k => this.weight(k.split('|')))))} phần vạn`, {a: 'start', w: 700}) + K.T(380, 266, `${st.got.length} trên 4 cách`, {a: 'end', z: 13, c: 'd'}) + K.seq(6, i => i + 1).map(i => zone(i, X(i) - 15, 12, 30, 64, `Khe sau chữ thứ ${i}`, {on: st.cut.includes(i), r: 5})).join('');
  },
  say(st) {
    const ps = this.parts(st.cut), w = this.weight(ps), tot = K.sum(this.all.map(this.weight)); if (!w) return 'Có mảnh không nằm trong từ điển, nên cách cắt này có trọng số 0.';
    return `Trọng số $${ps.map(p => K.NM(this.dic[p])).join('\\times')}$, tức $${K.NM(w * 1e4, 2)}$ phần vạn. ${st.got.length === 4 ? `Trong bốn cách, nó chiếm $${K.NM(w / tot * 100, 1)}\\%$.` : 'Còn cách khác nữa.'}${st.last ? ' Bạn vừa bốc trúng nó.' : ''}`;
  },
  goals: [
    {ask: 'Tìm cách cắt có trọng số lớn nhất.', ok: st => PLAY.segment.parts(st.cut).join('|') === 'ban|hang', say: 'Đó là cách Viterbi trả về: $0{,}05\\times0{,}04$, tức 20 phần vạn. Nó tốt nhất, nhưng không phải cách duy nhất.'},
    {ask: 'Tìm đủ cả bốn cách cắt hợp lệ để cộng ra evidence.', ok: st => st.got.length === 4, say: 'Evidence là $30{,}24$ phần vạn, gấp rưỡi con số của Viterbi. Lấy cách tốt nhất thay cho tổng là bỏ mất một phần ba.'},
    {ask: 'Bấm bốc ngẫu nhiên tới khi ra một cách cắt khác “ban · hang”.', ok: st => st.last !== '' && st.last !== 'ban|hang', say: 'Khoảng ba lần thì có một lần ra cách khác. Mô hình nhờ vậy được thấy cùng một chuỗi qua nhiều cách cắt.'}
  ],
  demo: [e => e.press(3), e => { e.press(3); e.press(4); e.press(4); e.press(2); e.press(4); }, e => { for (let i = 0; i < 30; i++) { e.btn('draw'); if (e.st.last !== 'ban|hang') break; } }]
};
PLAY.rowtouch = {
  t: 'Hàng nào trong bảng embedding bị chạm?',
  hook: 'Bấm một hàng để thêm từ ấy vào đầu vào (tối đa 4 từ). Mô hình lấy trung bình các vector rồi đoán từ kế tiếp là “cá”. Thanh màu cho thấy độ lớn gradient chảy về từng hàng.',
  v: ['mèo', 'chó', 'ăn', 'cá', 'ngủ', 'PAD'],
  E: [[.9, .3], [.7, -.5], [-.4, .8], [.5, .6], [-.8, -.3], [.2, -.7]], U: [[.3, -.6], [.6, .2], [-.5, .7], [.4, .5], [-.3, -.8], [.1, .4]],
  make: () => ({x: [0], tie: false, mask: false}),
  // Đầu ra: dL/dz = p − y. Mỗi vị trí đầu vào nhận 1/n của dL/dh.
  grads(st) {
    const U = st.tie ? this.E : this.U, h = [0, 1].map(d => K.sum(st.x.map(i => this.E[i][d])) / st.x.length), z = U.map(u => u[0] * h[0] + u[1] * h[1]), on = z.map((_, i) => !(st.mask && i === 5));
    const q = K.soft(z.map((v, i) => on[i] ? v : -1e6)), g = q.map((p, i) => on[i] ? p - (i === 3 ? 1 : 0) : 0), dh = [0, 1].map(d => K.sum(g.map((a, i) => a * U[i][d])));
    const out = g.map(a => h.map(v => a * v)), inn = this.v.map((_, i) => dh.map(v => v * st.x.filter(j => j === i).length / st.x.length)), len = a => Math.hypot(...a);
    return {inn: inn.map(len), out: out.map(len), both: inn.map((a, i) => len([a[0] + out[i][0], a[1] + out[i][1]]))};
  },
  press(st, id) { if (st.x.length < 4) st.x = [...st.x, +id]; },
  btn: [['tie', st => st.tie ? 'Tách thành hai bảng riêng' : 'Dùng chung một bảng', st => { st.tie = !st.tie; }], ['mask', st => st.mask ? 'Cho PAD vào lại softmax' : 'Loại PAD khỏi softmax', st => { st.mask = !st.mask; }], ['back', 'Bỏ từ cuối', st => { st.x = st.x.slice(0, -1); }, st => st.x.length > 1]],
  draw(st, h, zone) {
    const g = this.grads(st), S = v => Math.min(104, v * 130), bar = (x, y, v, c) => v > 1e-9 ? K.R(x, y, Math.max(3, S(v)), 16, c, {r: 4}) + K.T(x + Math.max(3, S(v)) + 5, y + 13, K.N(v, 2), {a: 'start', z: 12, c: 'd'}) : K.T(x, y + 13, 'đứng yên', {a: 'start', z: 12, c: 'd'});
    return K.T(16, 30, 'đầu vào', {a: 'start', z: 13, c: 'd'}) + K.seq(4, i => K.R(76 + i * 56, 12, 50, 28, st.x[i] === undefined ? 's2' : 's3', {s: st.x[i] === undefined ? 'l' : 'b', da: st.x[i] === undefined ? '4 4' : '', r: 7}) + (st.x[i] === undefined ? '' : K.T(101 + i * 56, 31, this.v[st.x[i]], {z: 14, w: 700}))).join('') + K.L(302, 26, 328, 26, 'd', {ar: 1}) + K.T(354, 31, 'cá', {w: 700, c: 'g', z: 16})
      + (st.tie ? K.T(94, 62, 'bảng chung E = U: hai đường cộng lại', {a: 'start', z: 13, c: 'p'}) : K.T(94, 62, 'bảng vào E', {a: 'start', z: 13, c: 'b'}) + K.T(246, 62, 'bảng ra U', {a: 'start', z: 13, c: 'o'}))
      + this.v.map((w, i) => { const y = 70 + i * 34; return K.R(14, y, 372, 30, 's2', {s: st.x.includes(i) ? 'b' : 'l', r: 7}) + K.T(50, y + 20, w, {w: 700, z: 14}) + (st.tie ? bar(94, y + 7, g.both[i], 'p') : bar(94, y + 7, g.inn[i], 'b') + bar(246, y + 7, g.out[i], 'o')) + zone(i, 14, y, 372, 30, 'Thêm ' + w + ' vào đầu vào'); }).join('');
  },
  say(st) {
    const n = st.x.filter((i, j) => st.x.indexOf(i) !== j).length;
    if (st.tie) return `Hai đường gradient cộng vào cùng một hàng. ${this.v.filter((_, i) => !st.x.includes(i)).length} từ không có trong đầu vào vẫn nhận gradient qua softmax${st.mask ? ', trừ PAD đã bị loại khỏi đầu ra' : ''}.`;
    return `Bảng vào: chỉ hàng của từ có mặt mới nhận gradient. Bảng ra: hàng nào được softmax chấm là hàng ấy bị chạm.${n ? ' Từ lặp lại nhận gradient từ từng lần xuất hiện, cộng dồn.' : ''}`;
  },
  goals: [
    {ask: 'Cho một từ xuất hiện hai lần trong đầu vào, cạnh ít nhất một từ khác.', ok: st => new Set(st.x).size > 1 && new Set(st.x).size < st.x.length, say: 'Trong bảng E, thanh của từ lặp dài đúng gấp đôi từ xuất hiện một lần. Gradient từ hai vị trí cộng về cùng một hàng.'},
    {ask: 'Đừng thêm “chó” vào đầu vào. Hãy làm cho hàng “chó” của bảng mà đầu vào tra cứu vẫn nhận gradient.', ok: st => st.tie && !st.x.includes(1), say: 'Dùng chung bảng thì hàng nào cũng bị softmax kéo đẩy. Vắng mặt trong batch không có nghĩa là đứng yên.'},
    {ask: 'Vẫn dùng chung bảng, làm cho hàng PAD đứng yên hoàn toàn.', ok: st => st.tie && PLAY.rowtouch.grads(st).both[5] < 1e-9, say: 'Phải chặn cả hai đường: PAD không góp vào đầu vào, và PAD không nằm trong softmax. Chặn một đường là chưa đủ.'}
  ],
  demo: [e => { e.press(0); e.press(2); }, e => e.btn('tie'), e => e.btn('mask')]
};
PLAY.cooc = {
  t: 'Dạy sáu vector bằng những cặp từ đứng cạnh nhau',
  hook: 'Bấm một thẻ là cho mô hình đọc cặp từ ấy vài lần. Hai từ trong thẻ bị kéo lại gần nhau, còn các ngữ cảnh khác bị đẩy ra. Theo dõi góc giữa “nóng” và “lạnh”.',
  w: ['nóng', 'lạnh', 'vua'], c: ['nước', 'trời', 'ngai'], card: [[0, 0], [1, 0], [0, 1], [1, 1], [2, 2]],
  make: () => ({u: [[-.75, .5], [.35, -.8], [.5, .7]], v: [[.9, .15], [.6, -.55], [-.2, -.85]], n: [0, 0, 0, 0, 0]}),
  tween: ['u', 'v'],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1],
  cos: (a, b) => PLAY.cooc.dot(a, b) / Math.max(1e-9, Math.hypot(...a) * Math.hypot(...b)),
  // Negative sampling: một cặp thật, hai ngữ cảnh còn lại làm mẫu âm, mỗi cái nửa trọng số.
  press(st, id) {
    const [w, c] = this.card[+id]; st.n = st.n.map((x, i) => i === +id ? x + 1 : x);
    for (let s = 0; s < 4; s++) { const u = st.u[w], g = [0, 0]; const nv = st.v.map((v, j) => { const k = j === c ? K.sig(this.dot(u, v)) - 1 : .5 * K.sig(this.dot(u, v)); g[0] += k * v[0]; g[1] += k * v[1]; return [v[0] - .35 * k * u[0], v[1] - .35 * k * u[1]]; }); st.v = nv; st.u = st.u.map((q, j) => j === w ? [q[0] - .35 * g[0], q[1] - .35 * g[1]] : q); }
    const cap = a => { const l = Math.hypot(...a); return l > 1.9 ? a.map(x => x * 1.9 / l) : a; }; st.u = st.u.map(cap); st.v = st.v.map(cap);
  },
  draw(st, h, zone) {
    const X = a => 128 + a[0] * 54, Y = a => 112 - a[1] * 48;
    const items = [...st.u.map((a, i) => [a, this.w[i], 'o', 0]), ...st.v.map((a, i) => [a, this.c[i], 'b', 1])], used = [], lab = items.map(([a, n, c]) => { const l = Math.max(.3, Math.hypot(...a)); let x = K.clamp(X(a) + a[0] / l * 20, 26, 236), y = K.clamp(Y(a) - a[1] / l * 13 + 5, 16, 218); const free = (p, r) => p >= 24 && p <= 238 && r >= 14 && r <= 220 && !used.some(q => Math.abs(q[0] - p) < 36 && Math.abs(q[1] - r) < 16), at = [[0, 0], [0, 16], [0, -16], [24, 0], [-24, 0], [36, 0], [-36, 0], [30, 16], [-30, 16], [30, -16], [-30, -16], [0, 32], [0, -32]].find(q => free(x + q[0], y + q[1])) || [0, 0]; x += at[0]; y += at[1]; used.push([x, y]); return K.R(x - n.length * 4.2 - 2, y - 12, n.length * 8.4 + 4, 16, 's2', {r: 4, o: .85}) + K.T(x, y, n, {z: 13, w: 700, c}); });
    const row = (y, n, v) => K.T(258, y, n, {a: 'start', z: 13, c: 'd'}) + K.R(258, y + 8, 128, 10, 's3', {r: 5}) + K.L(322, y + 5, 322, y + 21, 'd', {w: 1.5}) + (v >= 0 ? K.R(322, y + 8, 64 * v, 10, 'g', {r: 5}) : K.R(322 + 64 * v, y + 8, -64 * v, 10, 'r', {r: 5})) + K.T(386, y, K.N(v), {a: 'end', w: 700, z: 14});
    return K.C(128, 112, 54, 'n', {s: 'l', sw: 1}) + items.map(([a, , c, o]) => K.L(128, 112, X(a), Y(a), c, {w: o ? 1.5 : 3, da: o ? '4 4' : '', ar: 1})).join('') + lab.join('') + K.T(258, 26, 'cosine', {a: 'start', w: 700}) + row(56, 'nóng – nước', this.cos(st.u[0], st.v[0])) + row(102, 'nóng – lạnh', this.cos(st.u[0], st.u[1])) + row(148, 'nóng – vua', this.cos(st.u[0], st.u[2])) + K.T(258, 200, 'cam: từ trung tâm', {a: 'start', z: 12, c: 'o'}) + K.T(258, 216, 'xanh: từ ngữ cảnh', {a: 'start', z: 12, c: 'b'})
      + this.card.map(([w, c], i) => K.R(8 + i * 77, 232, 73, 40, 's3', {s: 'o', r: 8}) + K.T(44.5 + i * 77, 249, this.c[c] + ' ' + this.w[w], {z: 12, w: 700}) + K.T(44.5 + i * 77, 265, `đọc ${st.n[i]} lượt`, {z: 12, c: 'd'}) + zone(i, 8 + i * 77, 232, 73, 40, `Dạy cặp ${this.c[c]} ${this.w[w]}`)).join('');
  },
  say(st) { const c = this.cos(st.u[0], st.u[1]); return c > .9 ? 'Nóng và lạnh gần trùng hướng. Chưa thẻ nào ghép hai từ ấy, chúng gần nhau vì có cùng hàng xóm.' : `Cosine giữa nóng và lạnh đang là $${K.NM(c)}$. Không có thẻ nào chứa cả hai từ này.`; },
  goals: [
    {ask: 'Dạy để cosine giữa “nóng” và “nước” vượt $0{,}9$.', ok: st => PLAY.cooc.cos(st.u[0], st.v[0]) > .9, say: 'Cặp thật bị kéo lại gần. Cả hai vector cùng dịch, không phải chỉ một.'},
    {ask: 'Làm cho “nóng” và “lạnh” gần như cùng hướng: cosine trên $0{,}9$.', ok: st => PLAY.cooc.cos(st.u[0], st.u[1]) > .9, say: 'Hai từ trái nghĩa mà vector sát nhau, vì chúng đứng cạnh cùng những từ. Mục tiêu này không hỏi nghĩa, nó hỏi hàng xóm.'},
    {ask: 'Giữ hai từ ấy sát nhau, và đẩy “vua” sang phía ngược lại: cosine nóng – vua dưới $-0{,}5$.', ok: st => PLAY.cooc.cos(st.u[0], st.u[1]) > .9 && PLAY.cooc.cos(st.u[0], st.u[2]) < -.5, say: 'Mẫu âm làm việc này. Không có chúng, mọi vector có thể dồn về một hướng mà điểm cặp thật vẫn cao.'}
  ],
  demo: [e => K.seq(6).forEach(() => e.press(0)), e => K.seq(10).forEach(() => { e.press(1); e.press(3); e.press(0); e.press(2); }), e => K.seq(3).forEach(() => { e.press(4); e.press(0); e.press(1); })]
};

}

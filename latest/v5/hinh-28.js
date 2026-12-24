{ const K = ANIM_V5.kit;
/* RL mở rộng: hình dạng của return, cờ trung gian, oẳn tù tì, đoán ý thích, tám câu trả lời, chia giờ luyện. */
PLAY.riskblocks = {
  t: 'Xếp năm khối xác suất cho vừa ý hai người chấm',
  hook: 'Mỗi khối xanh là 20% khả năng, kéo ngang để chọn kết quả của nó. Đối thủ của bạn là một canh bạc: nửa số lần được 0, nửa số lần được 10. Hai người chấm nhìn hai con số khác nhau.',
  make: () => ({x: [1, 2, 2, 3, 3]}),
  mean: st => K.sum(st.x) / 5, tail: st => Math.min(...st.x),
  X: v => 30 + v * 34,
  drag: Object.fromEntries([0, 1, 2, 3, 4].map(i => ['k' + i, (st, x) => { st.x[i] = Math.round(K.clamp((x - 30) / 34, 0, 10)); }])),
  draw(st, h) {
    const X = this.X, m = this.mean(st), c = this.tail(st), n = {}, judge = (y, who, mine, his, col) => K.T(14, y, who, {a: 'start', z: 13}) + K.T(196, y, `bạn ${K.N(mine, 1)}`, {a: 'end', w: 700, c: mine > his ? 'g' : 't'}) + K.T(210, y, 'so với ' + K.N(his, 1), {a: 'start', z: 13, c: 'd'}) + K.T(390, y, mine > his ? 'chọn bạn' : mine < his ? 'chọn đối thủ' : 'hòa', {a: 'end', z: 13, w: 700, c: mine > his ? 'g' : mine < his ? 'r' : 'd'});
    return [0, 10].map(v => K.R(X(v) - 15, 158 - 75, 30, 75, 'r', {r: 4, o: .22})).join('') + K.T(X(10), 76, '50%', {z: 12, c: 'r'}) + K.T(X(0), 76, '50%', {z: 12, c: 'r'}) + K.L(14, 158, 386, 158, 'd', {w: 1.5}) + K.seq(11, v => K.T(X(v), 176, v, {z: 13, c: 'd'})).join('')
      + K.L(X(m), 22, X(m), 158, 'b', {da: '5 4', w: 2}) + K.T(X(K.clamp(m, 1.4, 8.6)), 15, 'trung bình ' + K.N(m, 1), {z: 13, c: 'b', w: 700}) + judge(210, 'nhìn trung bình', m, 5) + judge(238, 'nhìn 20% tệ nhất', c, 0) + K.T(200, 268, 'cột đỏ mờ là canh bạc của đối thủ', {z: 12, c: 'd'})
      + st.x.map((v, i) => { n[v] = (n[v] || 0) + 1; return h('k' + i, X(v), 158 - 13 - (n[v] - 1) * 26, {c: 'b', r: 11, hit: 14, t: '20', label: 'Khối ' + (i + 1), val: 'kết quả ' + v, now: v}); }).join('');
  },
  say(st) { const m = this.mean(st), c = this.tail(st); return m === 5 ? `Trung bình bằng nhau, nên với Q-learning hai phương án là một. Nhưng ngày tệ nhất của bạn được $${c}$, còn của đối thủ là $0$.` : `Trung bình của bạn là $${K.NM(m, 1)}$, khối tệ nhất nằm ở $${c}$. ${m > 5 && c > 0 ? 'Cả hai người chấm đều chọn bạn.' : 'Kéo một khối và xem người chấm nào để ý.'}`; },
  goals: [
    {ask: 'Xếp để trung bình đúng bằng 5 như đối thủ, nhưng khối tệ nhất từ 3 trở lên.', ok: st => PLAY.riskblocks.mean(st) === 5 && PLAY.riskblocks.tail(st) >= 3, say: 'Cùng một con số $Q$, hai hình dạng rất khác nhau. Giữ cả phân phối thì mới thấy được.'},
    {ask: 'Làm người nhìn trung bình chê bạn mà người nhìn 20% tệ nhất vẫn chọn bạn.', ok: st => PLAY.riskblocks.mean(st) < 5 && PLAY.riskblocks.tail(st) >= 2, say: 'Người sợ rủi ro chấp nhận trung bình thấp hơn để khỏi gặp ngày trắng tay.'},
    {ask: 'Giờ ngược lại: trung bình trên 6 mà người sợ rủi ro không thấy bạn hơn gì canh bạc.', ok: st => PLAY.riskblocks.mean(st) > 6 && PLAY.riskblocks.tail(st) === 0, say: 'Một khối ở 0 là đủ. CVaR không quan tâm bốn khối kia tốt tới đâu.'}
  ],
  set(e, a) { a.forEach((v, i) => e.drag('k' + i, PLAY.riskblocks.X(v), 0)); },
  demo: [e => PLAY.riskblocks.set(e, [4, 5, 5, 5, 6]), e => PLAY.riskblocks.set(e, [3, 3, 4, 4, 4]), e => PLAY.riskblocks.set(e, [0, 9, 9, 9, 10])]
};
PLAY.optflags = {
  t: 'Cắm cờ để tin về nhanh hơn',
  hook: 'Kho báu 10 điểm nằm cuối hành lang 22 ô. Mỗi lượt quét, tin chỉ lùi được một ô, trừ khi có option “đi tới lá cờ”. Kéo ba lá cờ rồi bấm quét. Mỗi option đi tối đa 6 ô.',
  make: () => ({f: [3, 5, 8], v: K.seq(23, () => 0), k: 0, bad: false, best: 0}),
  tween: ['v'],
  sweep(st, v) { return v.map((_, s) => { if (s === 22) return 0; const o = [s + 1 === 22 ? 10 : .9 * v[s + 1]]; for (const f of [...st.f, 22]) { const n = f - s; if (n > 0 && n <= 6) o.push(f === 22 ? 10 * (st.bad ? 1 : .9 ** (n - 1)) : v[f] * (st.bad ? .9 : .9 ** n)); } return Math.max(...o); }); },
  zero(st) { st.v = K.seq(23, () => 0); st.k = 0; },
  drag: Object.fromEntries([0, 1, 2].map(i => ['f' + i, (st, x) => { st.f[i] = Math.round(K.clamp((x - 18) / 16.5, 1, 21)); PLAY.optflags.zero(st); }])),
  btn: [['go', 'Quét một lượt', st => { st.v = PLAY.optflags.sweep(st, st.v); st.k++; }, st => st.k < 30], ['bad', st => st.bad ? 'Chiết khấu: mỗi option một lần' : 'Chiết khấu: theo số bước thật', st => { st.bad = !st.bad; PLAY.optflags.zero(st); }], ['zero', 'Quét lại từ đầu', st => PLAY.optflags.zero(st)]],
  draw(st, h) {
    const X = s => 18 + s * 16.5, ok = st.v[0] > 1e-9, fs = [...new Set(st.f)].sort((a, b) => a - b);
    return st.v.map((v, s) => K.R(X(s) - 7, 150, 14, 14, s === 22 ? 'g' : 's3', {r: 3}) + (s < 22 && v > .01 ? K.R(X(s) - 6, 146 - v * 9.6, 12, v * 9.6, 'b', {r: 2}) : '')).join('') + K.T(X(22), 140, '10', {z: 13, w: 700, c: 'g'}) + K.T(X(0), 210, 'đầu', {z: 12, c: 'd'}) + K.L(X(0), 167, X(0), 197, 'd', {w: 1, da: '3 3'})
      + [...fs, 22].map(f => K.P(K.seq(17, i => { const u = i / 16, a = Math.max(0, f - 6); return [X(K.mix(a, f, u)), 168 + 26 * Math.sin(Math.PI * u) * (f - a) / 6]; }), 'o', {w: 2, o: .55})).join('')
      + K.T(200, 24, ok ? `ô đầu đáng ${K.N(st.v[0])} · thoát ngay được 2` : 'ô đầu chưa có tin gì', {w: 700, z: 16, c: ok ? 't' : 'd'}) + (ok ? K.T(200, 44, st.v[0] > 2 ? 'agent chọn đi tới kho báu' : 'agent chọn thoát ngay', {z: 13, c: 'o'}) : '') + K.T(200, 262, `đã quét ${st.k} lượt`, {w: 700})
      + st.f.map((f, i) => K.L(X(f), 166, X(f), 212, 'p', {w: 2}) + h('f' + i, X(f), 218, {c: 'p', t: i + 1, r: 10, hit: 16, label: 'Cờ ' + (i + 1), val: 'ô ' + f, now: f})).join('');
  },
  say(st) { return st.v[0] > 1e-9 ? `Tin về tới ô đầu sau ${st.k} lượt. ${st.bad ? 'Mỗi option chỉ bị chiết khấu một lần, dù nó đi nhiều ô.' : 'Kho báu cách 22 bước nên từ ô đầu nó chỉ đáng $10\\times0{,}9^{21}\\approx1{,}09$.'}` : st.k ? 'Cột xanh là những ô đã biết về kho báu. Chỗ nào không có cờ trong tầm 6 ô phía trước, tin lùi từng ô một.' : 'Cung cam cho thấy option tới lá cờ ấy bắt đầu được từ những ô nào.'; },
  goals: [
    {ask: 'Đưa tin về ô đầu trong tối đa 10 lượt quét.', ok: st => st.k <= 10 && st.v[0] > 1e-9, say: 'Không có cờ thì phải 22 lượt. Mỗi option là một bước nhảy của tin tức.'},
    {ask: 'Dời cờ để chỉ cần 4 lượt.', ok: st => st.k <= 4 && st.v[0] > 1e-9, say: 'Các cờ phải nối tầm nhau, không hở đoạn nào. Đặt mục tiêu con sai chỗ thì option gần như vô ích.'},
    {ask: 'Đổi sang chiết khấu mỗi option một lần, để agent bỏ 2 điểm trước mặt mà đi xa.', ok: st => st.bad && st.v[0] > 2, say: 'Kho báu vẫn cách 22 bước, chỉ công thức sai. Quên $\\gamma^k$ thì việc càng dài trông càng lời.'}
  ],
  demo: [e => { [4, 10, 16].forEach((f, i) => e.drag('f' + i, 18 + f * 16.5, 0)); K.seq(5).forEach(() => e.btn('go')); }, e => { [5, 11, 16].forEach((f, i) => e.drag('f' + i, 18 + f * 16.5, 0)); K.seq(4).forEach(() => e.btn('go')); }, e => { e.btn('bad'); K.seq(4).forEach(() => e.btn('go')); }]
};
PLAY.rpsduel = {
  t: 'Oẳn tù tì với một cái máy biết học',
  hook: 'Bấm một nước để đấu. Máy kiểu một chỉ nhớ nước vừa rồi của bạn. Máy kiểu hai nhớ mọi nước bạn từng ra. Tìm cách thắng máy thứ nhất, rồi cách không để máy thứ hai bắt bài.',
  nm: ['Búa', 'Bao', 'Kéo'],
  make: () => ({all: false, n: [0, 0, 0], last: null, bot: null, r: [], win: 0, lose: 0}),
  plan(st) { if (!st.all) return st.last === null ? 0 : (st.last + 1) % 3; const pay = K.seq(3, a => st.n[(a + 2) % 3] - st.n[(a + 1) % 3]); return pay.indexOf(Math.max(...pay)); },
  weak(st) { const t = K.sum(st.n); return t ? Math.max(...K.seq(3, a => (st.n[(a + 2) % 3] - st.n[(a + 1) % 3]) / t)) : 0; },
  press(st, id) { const a = +id, b = this.plan(st), w = (a - b + 3) % 3; st.bot = b; st.last = a; st.n[a]++; const s = w === 1 ? 1 : w === 2 ? -1 : 0; st.r.push(s); st.win = s === 1 ? st.win + 1 : 0; st.lose = s === -1 ? st.lose + 1 : 0; },
  btn: [['bot', st => st.all ? 'Đối thủ: máy nhớ hết' : 'Đối thủ: máy nhớ một nước', st => { Object.assign(st, {all: !st.all, n: [0, 0, 0], last: null, bot: null, r: [], win: 0, lose: 0}); }]],
  icon(k, x, y, s, c) { return k === 0 ? K.C(x, y, 13 * s, c) : k === 1 ? K.R(x - 12 * s, y - 14 * s, 24 * s, 28 * s, c, {r: 3}) : K.L(x - 11 * s, y - 13 * s, x + 8 * s, y + 13 * s, c, {w: 4 * s}) + K.L(x + 11 * s, y - 13 * s, x - 8 * s, y + 13 * s, c, {w: 4 * s}); },
  draw(st, h, zone) {
    const t = K.sum(st.n), P = [[330, 30], [280, 122], [380, 122]], q = t ? st.n.map(v => v / t) : [1 / 3, 1 / 3, 1 / 3], dot = [0, 1].map(k => K.sum(q.map((v, i) => v * P[i][k]))), s = st.r.at(-1);
    return K.R(24, 20, 96, 104, 's3', {r: 12}) + K.R(144, 20, 96, 104, 's3', {r: 12}) + K.T(72, 40, 'bạn', {z: 13, c: 'd'}) + K.T(192, 40, 'máy', {z: 13, c: 'd'}) + (st.bot === null ? K.T(72, 86, '?', {z: 26}) + K.T(192, 86, '?', {z: 26}) : this.icon(st.last, 72, 80, 1.3, 'b') + this.icon(st.bot, 192, 80, 1.3, 'o') + K.T(132, 146, s === 1 ? 'bạn thắng' : s ? 'máy thắng' : 'hòa', {w: 700, c: s === 1 ? 'g' : s ? 'r' : 'd'}))
      + K.P(P, 'l', {z: 1, w: 2, f: 'var(--surface-3)'}) + K.T(330, 21, 'búa', {z: 12, c: 'd'}) + K.T(280, 138, 'bao', {z: 12, c: 'd'}) + K.T(378, 138, 'kéo', {z: 12, c: 'd'}) + K.C(330, 91.3, 3, 'g') + K.C(dot[0], dot[1], 7, 'b', {o: t ? 1 : .4}) + K.T(330, 158, 'thói quen của bạn', {z: 12, c: 'd'})
      + [0, 1, 2].map(k => { const x = 24 + k * 120; return K.R(x, 172, 112, 46, 's3', {r: 12, s: 'b', sw: 2}) + this.icon(k, x + 28, 195, .75, 'b') + K.T(x + 70, 200, this.nm[k], {w: 700}) + zone(k, x, 172, 112, 46, 'Ra ' + this.nm[k]); }).join('')
      + st.r.slice(-20).map((v, i) => K.C(29 + i * 18, 236, 5.5, v === 1 ? 'g' : v ? 'r' : 's3', {s: v ? 'none' : 'l'})).join('') + K.T(200, 268, t ? `${t} ván · điểm yếu ${K.N(this.weak(st))}` : 'chưa đấu ván nào', {w: 700});
  },
  say(st) { const w = this.weak(st), t = K.sum(st.n); return !t ? (st.all ? 'Máy này đếm mọi nước bạn đã ra rồi chọn nước thắng được thói quen ấy.' : 'Máy này luôn ra nước khắc nước vừa rồi của bạn. Vậy ván tới nó sẽ ra gì?') : st.all ? `Điểm yếu là số điểm mỗi ván mà người biết rõ thói quen của bạn kiếm được. Lúc này là $${K.NM(w)}$, ở chấm xanh lá thì bằng $0$.` : st.win >= 2 ? `Bạn đang thắng ${st.win} ván liền. Nhìn chấm xanh dương: nó đang chạy vòng.` : `Bạn vừa ra ${this.nm[st.last].toLowerCase()}, nên ván tới máy sẽ ra ${this.nm[(st.last + 1) % 3].toLowerCase()}.`; },
  goals: [
    {ask: 'Thắng máy nhớ một nước 4 ván liền.', ok: st => !st.all && st.win >= 4, say: 'Bạn đi vòng búa, kéo, bao và nó đuổi theo mãi. Học để thắng đúng phiên bản vừa rồi thì chỉ có chạy vòng.'},
    {ask: 'Đổi sang máy nhớ hết, rồi để nó bắt bài: thua 3 ván liền.', ok: st => st.all && st.lose >= 3, say: 'Thói quen lặp lại là điểm yếu, dù nước ấy từng thắng.'},
    {ask: 'Vẫn máy nhớ hết: đấu ít nhất 12 ván mà điểm yếu không quá $0{,}1$.', ok: st => st.all && K.sum(st.n) >= 12 && PLAY.rpsduel.weak(st) <= .1, say: 'Chấm của bạn về gần tâm, nơi mỗi nước một phần ba. Đó là cân bằng Nash: không thắng ai chắc chắn, và cũng không ai khai thác được.'}
  ],
  demo: [e => [0, 2, 1, 0, 2].forEach(k => e.press(k)), e => { e.btn('bot'); K.seq(5).forEach(() => e.press(2)); }, e => { for (let i = 0; i < 60 && !(K.sum(e.st.n) >= 12 && PLAY.rpsduel.weak(e.st) <= .1); i++) e.press(e.st.n.indexOf(Math.min(...e.st.n))); }]
};
PLAY.mindread = {
  t: 'Để máy đoán bạn thích công viên cỡ nào',
  hook: 'Mỗi sáng có hai đường đi làm. Bấm đường bạn muốn đi. Máy không hỏi gì, chỉ nhìn lựa chọn rồi đoán: với bạn, đi qua công viên đáng giá bao nhiêu phút?',
  W: K.seq(81, i => -10 + i * .4),
  make: () => ({lp: K.seq(81, i => -(((-10 + i * .4 - 3) / 8) ** 2) / 2), d: 3, day: 0, log: []}),
  tween: ['lp'],
  post(st) { const p = K.soft(st.lp), m = K.sum(p.map((v, i) => v * this.W[i])); return {p, m, sd: Math.sqrt(K.sum(p.map((v, i) => v * (this.W[i] - m) ** 2)))}; },
  press(st, id) { const park = id === 'park'; st.lp = st.lp.map((v, i) => { const z = .7 * (this.W[i] - st.d); return v + Math.log(K.sig(park ? z : -z)); }); st.log.push([st.d, park]); st.day++; const q = this.post(st), side = [1, -1, 0][st.day % 3]; st.d = Math.round(K.clamp(q.m + side * q.sd * .6, -8, 20)); },
  btn: [['new', 'Đóng vai người khác', st => { Object.assign(st, PLAY.mindread.make()); }, st => st.day > 0]],
  draw(st, h, zone) {
    const q = this.post(st), X = w => 30 + (w + 10) / 32 * 340, m = Math.max(...q.p), base = 15 - Math.min(0, st.d), card = (x, id, n, min, c) => K.R(x, 14, 176, 78, 's3', {r: 12, s: c, sw: 2.5}) + (id === 'park' ? [0, 1, 2].map(i => K.C(x + 24 + i * 15, 38 - (i === 1 ? 6 : 0), 9, 'g', {o: .8}) + K.L(x + 24 + i * 15, 47 - (i === 1 ? 6 : 0), x + 24 + i * 15, 58, 'd', {w: 2.5})).join('') : K.R(x + 16, 44, 44, 10, 'd', {r: 2}) + K.L(x + 20, 49, x + 56, 49, 's2', {w: 2, da: '6 5'})) + K.T(x + 116, 42, n, {z: 14, w: 700}) + K.T(x + 116, 70, min + ' phút', {z: 19, w: 700, c}) + zone(id, x, 14, 176, 78, `${n}, ${min} phút`);
    return card(16, 'main', 'đường lớn', base, 'b') + card(208, 'park', 'qua công viên', base + st.d, 'g') + K.L(30, 214, 370, 214, 'd', {w: 1.5}) + [-10, 0, 10, 20].map(w => K.T(X(w), 232, w, {z: 13, c: 'd'})).join('') + K.L(X(0), 120, X(0), 214, 'l', {da: '4 4'})
      + K.P(q.p.map((v, i) => [X(this.W[i]), 214 - v / m * 86]), 'o', {w: 3}) + K.L(X(q.m), 118, X(q.m), 214, 'o', {da: '5 4'}) + K.T(200, 112, st.day ? `sau ${st.day} ngày, máy đoán ${K.N(q.m, 1)} ± ${K.N(q.sd, 1)} phút` : 'máy chưa biết gì về bạn', {w: 700}) + K.T(200, 250, 'một lần qua công viên đáng giá mấy phút', {z: 12, c: 'd'})
      + st.log.slice(-18).map((l, i) => K.C(30 + i * 20, 268, 5, l[1] ? 'g' : 'b')).join('');
  },
  say(st) { const l = st.log.at(-1), q = this.post(st); return !l ? 'Cứ chọn theo ý bạn. Đường cam là niềm tin của máy, ban đầu trải rất rộng.' : `Bạn vừa ${l[1] ? `đi công viên dù ${l[0] >= 0 ? 'xa hơn' : 'được lợi'} ${Math.abs(l[0])} phút` : `bỏ công viên khi nó ${l[0] >= 0 ? 'xa hơn' : 'gần hơn'} ${Math.abs(l[0])} phút`}. ${q.sd > 3 ? 'Máy còn phân vân nên sẽ hỏi quanh chỗ nó chưa chắc.' : 'Máy đã khá chắc về bạn.'}`; },
  goals: [
    {ask: 'Chọn vài ngày cho tới khi sai số của máy xuống dưới 2,5 phút.', ok: st => PLAY.mindread.post(st).sd < 2.5, say: 'Bạn chưa nói câu nào về công viên. Vài lựa chọn khó là đủ để máy khoanh vùng.'},
    {ask: 'Diễn vai người mê cây: làm máy đoán công viên đáng trên 12 phút.', ok: st => PLAY.mindread.post(st).m > 12, say: 'Máy tin hành vi, không hỏi lý do. Bạn diễn thì nó học vai diễn.'},
    {ask: 'Đóng vai người khác, rồi làm máy tin rằng bạn ghét công viên: dưới $-3$ phút.', ok: st => PLAY.mindread.post(st).m < -3, say: 'Có thể bạn dị ứng phấn hoa, có thể đường ấy đang rào. Với máy tất cả là “ghét công viên”. IRL gán mọi lý do vào phần thưởng.'}
  ],
  demo: [e => { for (let i = 0; i < 30 && PLAY.mindread.post(e.st).sd >= 2.5; i++) e.press(e.st.d < 5 ? 'park' : 'main'); }, e => { for (let i = 0; i < 80 && PLAY.mindread.post(e.st).m <= 12; i++) e.press('park'); }, e => { e.btn('new'); for (let i = 0; i < 40 && PLAY.mindread.post(e.st).m >= -3; i++) e.press('main'); }]
};
PLAY.tamcau = {
  t: 'Tám câu trả lời, bốn cách đẩy',
  hook: 'Một đề, tám câu trả lời. Bấm vào một câu để đổi nó giữa đúng và sai. Mỗi hàng dưới là tổng lực đẩy mà một thuật toán dành cho đề này. Đề nào được thuật toán nào chú ý nhất?',
  nm: ['RLOO', 'Dr. GRPO', 'GRPO', 'MaxRL'],
  make: () => ({r: [1, 1, 0, 1, 0, 1, 1, 0], m: 2}),
  w(st, m) { const k = K.sum(st.r), p = k / 8; return st.r.map(x => !k || k === 8 ? 0 : m === 0 ? x - (k - x) / 7 : (x - p) / [1, 1, Math.sqrt(p * (1 - p)), p][m]); },
  tot(st, m) { return K.sum(this.w(st, m).map(Math.abs)); },
  press(st, id) { if (id[0] === 'm') st.m = +id[1]; else st.r[+id] = 1 - st.r[+id]; },
  draw(st, h, zone) {
    const w = this.w(st, st.m), X = i => 38 + i * 46.3;
    return st.r.map((x, i) => { const y = 58, a = Math.sign(w[i]), len = 11 + Math.min(a > 0 ? 26 : 11, Math.abs(w[i]) * 5); return (Math.abs(w[i]) > .01 ? K.L(X(i), y - a * 19, X(i), y - a * (19 + len), 'o', {w: 2.5, ar: 1}) : '') + K.C(X(i), y, 17, x ? 'g' : 'r', {o: .75}) + K.T(X(i), y + 5, x ? 'đúng' : 'sai', {z: 12, w: 700}) + zone(i, X(i) - 20, y - 20, 40, 40, `Câu ${i + 1} đang ${x ? 'đúng' : 'sai'}`, {on: x}); }).join('')
      + K.T(200, 121, `${K.sum(st.r)} trong 8 câu đúng · mũi tên theo ${this.nm[st.m]}`, {z: 13, w: 700})
      + this.nm.map((n, m) => { const y = 132 + m * 34, t = this.tot(st, m); return K.R(8, y, 384, 30, m === st.m ? 's3' : 'n', {r: 8, s: m === st.m ? 'o' : 'l'}) + K.T(18, y + 20, n, {a: 'start', z: 13, w: 700}) + K.R(106, y + 8, 230 * t / 14, 14, m === st.m ? 'o' : 'b', {r: 4}) + K.T(384, y + 20, K.N(t), {a: 'end', w: 700}) + zone('m' + m, 8, y, 384, 30, `${n}, tổng lực ${K.N(t)}. Bấm để xem mũi tên`, {on: m === st.m}); }).join('');
  },
  say(st) { const k = K.sum(st.r), w = this.w(st, st.m), i = st.r.indexOf(1), j = st.r.indexOf(0); return !k || k === 8 ? 'Cả tám câu giống nhau thì không câu nào hơn câu nào. Mọi mốc so sánh đều cho lực bằng 0.' : `Với ${this.nm[st.m]}, mỗi câu đúng nhận $${K.NM(w[i])}$ và mỗi câu sai nhận $${K.NM(w[j])}$. Bấm vào một hàng để đổi thuật toán.`; },
  goals: [
    {ask: 'Tìm số câu đúng làm Dr. GRPO đẩy mạnh nhất.', ok: st => K.sum(st.r) === 4, say: 'Bốn đúng, bốn sai: $\\sum|r-\\bar r|$ lớn nhất khi đề ở giữa. Đề quá dễ hay quá khó đều bị chú ý ít hơn.'},
    {ask: 'Tìm số câu đúng làm MaxRL đẩy mạnh nhất.', ok: st => K.sum(st.r) === 1, say: 'Tổng lực là 14 khi chỉ có một câu đúng. MaxRL chia cho tỉ lệ đúng, nên đề khó được học nhiều nhất.'},
    {ask: 'Giờ làm cả bốn thuật toán cùng đứng yên.', ok: st => [0, 8].includes(K.sum(st.r)), say: 'Đề mà cả nhóm cùng đúng hoặc cùng sai thì đổi thuật toán cũng vô ích. Phải đổi đề, hoặc sinh thêm câu.'}
  ],
  demo: [e => e.press('0'), e => { e.press('1'); e.press('3'); e.press('5'); }, e => e.press('6')]
};
PLAY.trysplit = {
  t: 'Chia 10 giờ luyện cho đề dễ và đề khó',
  hook: 'Mô hình có 10 giờ luyện để chia cho một đề dễ và một đề khó. Kéo chấm trên đường cong để chia giờ, kéo $k$ để đổi số lần được thử khi thi. Đỉnh của đường cong sẽ dời chỗ.',
  p: h => [K.sig(.4 + .3 * (10 - h)), K.sig(-4 + .3 * h)],
  make: () => ({h: 5, k: 1}),
  f(h, k) { return K.sum(this.p(h).map(p => 1 - (1 - p) ** k)) / 2; },
  top(k) { return Math.max(...K.seq(41, i => this.f(i / 4, k))); },
  drag: {h: (st, x) => { st.h = Math.round(K.clamp((x - 52) / 31, 0, 10) * 4) / 4; }, k: (st, x) => { st.k = Math.round(2 ** K.clamp((x - 110) / 40, 0, 5)); }},
  draw(st, h) {
    const X = v => 52 + v * 31, Y = v => 158 - v * 130, p = this.p(st.h), v = this.f(st.h, st.k);
    return K.L(52, 158, 362, 158, 'd', {w: 1.5}) + [0, .5, 1].map(q => K.T(32, Y(q) + 4, K.N(q, 1), {a: 'end', z: 12, c: 'd'}) + K.L(52, Y(q), 362, Y(q), 'l', {w: 1})).join('') + K.P(K.curve(x => this.f(x, 1), 0, 10, X, Y), 'd', {w: 2, da: '5 5'}) + K.P(K.curve(x => this.f(x, st.k), 0, 10, X, Y), 'b', {w: 4})
      + K.T(52, 176, 'dồn cho đề dễ', {a: 'start', z: 12, c: 'd'}) + K.T(362, 176, 'dồn cho đề khó', {a: 'end', z: 12, c: 'd'}) + K.T(200, 202, `đề dễ ${K.N(10 - st.h)} giờ, đúng ${K.pc(p[0])} · đề khó ${K.N(st.h)} giờ, đúng ${K.pc(p[1])}`, {z: 13}) + K.T(200, 16, `cho thử ${st.k} lần thì giải được ${K.pc(v)} số đề`, {w: 700})
      + K.L(110, 240, 310, 240, 'l', {w: 4}) + K.T(86, 245, 'số lần thử k', {a: 'end', z: 13, c: 'd'}) + K.T(330, 245, st.k, {a: 'start', w: 700}) + h('k', 110 + Math.log2(st.k) * 40, 240, {c: 'p', label: 'Số lần thử', val: st.k + ' lần'}) + h('h', X(st.h), Y(v), {c: 'o', label: 'Giờ dành cho đề khó', val: K.N(st.h) + ' giờ'});
  },
  say(st) { const g = this.top(st.k) - this.f(st.h, st.k); return `${g < .003 ? 'Bạn đang đứng ở đỉnh của mục tiêu này.' : `Đỉnh của mục tiêu này còn cao hơn chỗ bạn đứng $${K.NM(100 * g, 1)}$ điểm phần trăm.`} ${st.k > 1 ? 'Đường đứt là mục tiêu khi chỉ được thử một lần.' : 'Với một lần thử, giờ luyện đáng giá nhất ở đề vốn đã gần làm được.'}`; },
  goals: [
    {ask: 'Với $k=1$, chia giờ để đạt điểm cao nhất.', ok: st => st.k === 1 && PLAY.trysplit.top(1) - PLAY.trysplit.f(st.h, 1) < .003, say: 'Dồn hết cho đề dễ. Đề khó mà đúng có 2% thì thêm vài giờ cũng chẳng nhích được điểm trung bình.'},
    {ask: 'Tăng $k$ lên ít nhất 16 rồi chia lại giờ để đạt điểm cao nhất.', ok: st => st.k >= 16 && PLAY.trysplit.top(st.k) - PLAY.trysplit.f(st.h, st.k) < .003, say: 'Lựa chọn tốt nhất đảo hẳn sang đề khó. Khi được thử nhiều lần, đi từ 2% lên 27% đáng giá hơn đi từ 60% lên 97%.'},
    {ask: 'Giữ hết giờ cho đề khó. Tìm $k$ nhỏ nhất mà cách chia này đã thắng.', ok: st => st.h === 10 && st.k === 2, say: 'Chỉ cần được thử hai lần. Vì vậy hãy hỏi mô hình sẽ được dùng thế nào trước khi chọn mục tiêu huấn luyện.'}
  ],
  demo: [e => e.drag('h', 52, 0), e => { e.drag('k', 270, 0); let b = 0; for (let i = 0; i <= 40; i++) if (PLAY.trysplit.f(i / 4, 16) > PLAY.trysplit.f(b, 16)) b = i / 4; e.drag('h', 52 + b * 31, 0); }, e => { e.drag('h', 362, 0); e.drag('k', 150, 0); }]
};

}

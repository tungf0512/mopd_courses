{ const K = ANIM_V5.kit;
/* Agent, chia công, đánh giá và thứ tự mở token. */
const pick = (a, b, c) => { let s = Math.imul(a + 1, 40503) ^ Math.imul(b + 7, 2246822507) ^ Math.imul(c + 3, 3266489909); s = Math.imul(s ^ s >>> 15, 739982445); s = Math.imul(s ^ s >>> 12, 695872825); const r = K.rng(s ^ s >>> 15); r(); return r(); };
PLAY.timloi = {
  t: 'Tìm file hỏng bằng một công cụ hay nhầm',
  hook: 'Một trong bốn file có lỗi. Bấm vào file để nhờ công cụ dò, nó chỉ nói đúng 80% số lần. Cột xanh là niềm tin sau mỗi tín hiệu. Khi nào thì đủ chắc để sửa?',
  bugs: [2, 0, 3, 1],
  make: () => ({game: 0, log: [], mem: true, blind: 0, done: 0}),
  belief(st) {
    const use = st.mem ? st.log : st.log.slice(-1), w = K.seq(4, h => use.reduce((p, [i, s]) => p * ((i === h) === !!s ? .8 : .2), 1)), z = K.sum(w);
    return w.map(x => x / z);
  },
  press(st, id) {
    if (st.done || st.log.length >= 24) return;
    const i = +id, hot = i === this.bugs[st.game % 4], right = pick(st.game + 3, st.log.length, 5) < .8;
    st.log.push([i, hot === right ? 1 : 0]); if (!st.mem) st.blind++;
  },
  btn: [
    ['fix', 'Sửa file nghi nhất', st => { const b = PLAY.timloi.belief(st); st.done = b.indexOf(Math.max(...b)) === PLAY.timloi.bugs[st.game % 4] ? 1 : -1; }, st => !st.done && st.log.length > 0],
    ['mem', st => st.mem ? 'Trí nhớ: đang bật' : 'Trí nhớ: đang tắt', st => { st.mem = !st.mem; }, st => !st.done],
    ['new', 'Ván mới', st => { st.game++; st.log = []; st.done = 0; st.blind = 0; }]
  ],
  draw(st, h, zone) {
    const b = this.belief(st), bug = this.bugs[st.game % 4];
    return K.T(200, 22, `đã gọi công cụ ${st.log.length} lần`, {w: 700}) + b.map((p, i) => {
      const x = 14 + i * 95, mine = st.log.map((l, k) => [l, k]).filter(a => a[0][0] === i);
      return K.R(x, 34, 86, 150, 's2', {r: 10, s: st.done && i === bug ? 'g' : 'l', sw: st.done && i === bug ? 3 : 1.5}) + K.T(x + 43, 54, 'file ' + 'ABCD'[i], {w: 700}) + K.R(x + 27, 64, 32, 90, 's3', {r: 4}) + K.R(x + 27, 154 - 90 * p, 32, 90 * p, 'b', {r: 4}) + K.T(x + 43, 174, K.N(100 * p, 0) + '%', {z: 14, w: 700})
        + mine.slice(-10).map(([l, k], j) => K.C(x + 11 + j % 5 * 16, 200 + Math.floor(j / 5) * 18, 6, l[1] ? 'r' : 'g', {o: st.mem || k === st.log.length - 1 ? 1 : .2})).join('') + (st.done ? '' : zone(i, x, 34, 86, 150, 'Dò file ' + 'ABCD'[i])); }).join('')
      + K.C(74, 256, 6, 'r') + K.T(86, 261, 'báo có lỗi', {a: 'start', z: 13, c: 'd'}) + K.C(214, 256, 6, 'g') + K.T(226, 261, 'báo sạch', {a: 'start', z: 13, c: 'd'});
  },
  say(st) {
    const b = this.belief(st), n = st.log.length, m = Math.max(...b);
    if (st.done) return st.done > 0 ? `Đúng file hỏng, sau ${n} lần gọi. Nếu mỗi lần gọi tốn $0{,}05$ điểm thì bạn còn $${K.NM(1 - .05 * n)}$ điểm.` : `Sửa nhầm rồi, file hỏng là ${'ABCD'[this.bugs[st.game % 4]]}. Niềm tin cao vẫn có lúc sai.`;
    if (!n) return 'Lúc này bốn file ngang nhau, mỗi file $25\\%$. Trạng thái thật nằm sau công cụ, bạn không nhìn thẳng được.';
    return st.mem ? `File ${'ABCD'[b.indexOf(m)]} đang dẫn với ${K.N(100 * m, 0)}%. Mỗi tín hiệu nhân tỉ số tin cậy với 4 hoặc chia cho 4.` : `Agent chỉ nhớ tín hiệu cuối. Dù gọi bao nhiêu lần, niềm tin cao nhất cũng dừng ở ${K.N(100 * .8 / 1.4, 0)}%.`;
  },
  goals: [
    {ask: 'Đưa niềm tin vào một file lên trên $80\\%$.', ok: st => Math.max(...PLAY.timloi.belief(st)) > .8, say: 'Vài tín hiệu nhiễu cộng lại đã khá chắc, vì bạn còn nhớ chúng.'},
    {ask: 'Sửa trúng file hỏng với không quá 7 lần gọi công cụ.', ok: st => st.done > 0 && st.log.length <= 7, say: 'Bạn dừng khi tín hiệu mới khó đổi được quyết định. Gọi thêm nữa chỉ tốn tiền.'},
    {ask: 'Mở ván mới, tắt trí nhớ rồi gọi công cụ ít nhất 6 lần.', ok: st => !st.mem && st.blind >= 6, say: 'Gọi mãi mà không chắc thêm. Quên kết quả cũ thì mỗi lần gọi giống như lần đầu.'}
  ],
  demo: [e => { while (e.st.log.length < 20 && Math.max(...PLAY.timloi.belief(e.st)) <= .8) e.press(PLAY.timloi.bugs[0]); }, e => { e.btn('fix'); }, e => { e.btn('new'); e.btn('mem'); K.seq(6).forEach(i => e.press(i % 4)); }]
};
PLAY.truyvet = {
  t: 'Truy ra bước làm hỏng lời giải',
  hook: 'Lời giải 8 bước này trượt. Bấm một chấm tròn để quay về đúng chỗ đó và cho mô hình viết nốt 8 lần. Khi đã đủ manh mối, bấm vào bước bạn cho là thủ phạm.',
  cases: [[5, .7], [3, .75], [7, .65], [2, .75]],
  make: () => ({game: 0, est: {}, used: 0, guess: 0}),
  V(st) { const [c, p] = this.cases[st.game % 4]; return K.seq(9, i => i === 8 ? 0 : i < c ? p : .1); },
  press(st, id) {
    if (st.guess) return; const i = +id.slice(1);
    if (id[0] === 'b') { st.guess = i; return; }
    if (st.est[i] !== undefined || st.used >= 5) return;
    const v = this.V(st)[i]; st.est[i] = K.sum(K.seq(8, k => pick(st.game * 31 + i, k, 1381) < v ? 1 : 0)); st.used++;
  },
  btn: [['new', 'Lời giải khác', st => { st.game++; st.est = {}; st.used = 0; st.guess = 0; }]],
  draw(st, h, zone) {
    const X = i => 40 + i * 40, V = this.V(st), c = this.cases[st.game % 4][0];
    return K.T(20, 22, 'số lần tới đích khi viết nốt 8 lần', {a: 'start', z: 13, c: 'd'}) + K.L(24, 120, 376, 120, 'd', {w: 1.5})
      + (st.guess ? K.P(V.map((v, i) => [X(i), 120 - 80 * v]), 'o', {w: 2.5}) : '')
      + K.seq(9, i => (st.est[i] === undefined ? '' : K.R(X(i) - 9, 120 - 80 * st.est[i] / 8, 18, 80 * st.est[i] / 8, 'b', {r: 3, o: .85}) + (st.guess ? '' : K.T(X(i), 112 - 80 * st.est[i] / 8, `${st.est[i]}/8`, {z: 12, w: 700})))
        + K.C(X(i), 142, 10, st.est[i] === undefined ? 's3' : 'b', {s: i === 8 ? 'r' : 'b'}) + (i < 8 && !st.guess ? zone('n' + i, X(i) - 16, 126, 32, 32, `Quay về sau bước ${i} và viết nốt`) : '')).join('')
      + K.seq(8, k => { const i = k + 1, on = st.guess && i === c, bad = st.guess === i && i !== c; return K.R(X(k) + 3, 176, 34, 34, on ? 'g' : bad ? 'r' : 's2', {r: 6, s: on ? 'g' : 'l', o: on || bad ? .8 : 1}) + K.T(X(k) + 20, 198, i, {w: 700}) + (st.guess ? '' : zone('b' + i, X(k) + 3, 176, 34, 34, 'Kết luận bước ' + i + ' là thủ phạm')); }).join('')
      + K.T(200, 236, st.guess ? 'đường cam: khả năng tới đích thật' : 'hàng ô: bước nào là thủ phạm?', {z: 13, c: 'd'}) + K.T(200, 262, `còn ${5 - st.used} lần quay lại`, {w: 700});
  },
  say(st) {
    const c = this.cases[st.game % 4][0], k = Object.keys(st.est).map(Number).sort((a, b) => a - b);
    if (st.guess) return st.guess === c ? `Đúng bước ${c}. Trước nó, viết tiếp thường tới đích; sau nó thì gần như hết cửa. Các bước khác không đáng bị phạt.` : `Không phải bước ${st.guess}. Khả năng tới đích chỉ rơi mạnh ở bước ${c}.`;
    if (!k.length) return 'Chấm đầu là lúc chưa viết gì, chấm cuối là lời giải đã trượt. Chấm viền xanh là chỗ quay lại được.';
    let drop = null; for (let i = 1; i < k.length; i++) { const d = (st.est[k[i]] - st.est[k[i - 1]]) / 8; if (d < -.3) drop = [k[i - 1], k[i], d]; }
    return drop ? `Từ chấm ${drop[0]} tới chấm ${drop[1]} khả năng tới đích đổi khoảng $${K.NM(drop[2])}$. Thủ phạm nằm trong các bước ${drop[0] + 1}${drop[1] > drop[0] + 1 ? ' tới ' + drop[1] : ''}.` : st.est[k.at(-1)] >= 4 ? `Sau bước ${k.at(-1)} vẫn còn nhiều cơ hội, nên thủ phạm đứng sau chỗ này.` : `Sau bước ${k[0]} đã khó tới đích, nên thủ phạm đứng ở chỗ này hoặc sớm hơn.`;
  },
  goals: [
    {ask: 'Dò hai chỗ sao cho khả năng tới đích ở chúng chênh nhau ít nhất một nửa.', ok: st => { const v = Object.values(st.est); return v.length > 1 && Math.max(...v) - Math.min(...v) >= 4; }, say: 'Chỗ rơi nằm giữa hai điểm ấy. Hiệu của hai cột chính là công của đoạn ở giữa.'},
    {ask: 'Chỉ đúng bước làm hỏng.', ok: st => st.guess === PLAY.truyvet.cases[st.game % 4][0], say: 'Bạn vừa chấm công cho một bước bằng cách so giá trị ngay trước và ngay sau nó.'},
    {ask: 'Mở lời giải khác và tìm ra thủ phạm với tối đa 3 lần quay lại.', ok: st => st.game > 0 && st.used <= 3 && st.guess === PLAY.truyvet.cases[st.game % 4][0], say: 'Chia đôi mỗi lần, ba lần là đủ cho tám bước. Chấm từng bước một thì đắt hơn nhiều.'}
  ],
  demo: [e => { e.press('n4'); e.press('n6'); }, e => { e.press('n5'); e.press('b5'); }, e => { e.btn('new'); e.press('n4'); e.press('n2'); e.press('n3'); e.press('b3'); }]
};
PLAY.tincay = {
  t: 'Cùng trung bình, khác độ tin cậy',
  hook: 'Năm cột là tỉ lệ làm đúng của agent trên năm nhiệm vụ. Kéo đỉnh cột lên xuống. Trung bình giữ nguyên mà hai thước đo bên phải vẫn có thể chạy ngược nhau.',
  make: () => ({p: [.8, .8, .7, .8, .7]}),
  stat(st) { const m = f => K.sum(st.p.map(f)) / 5; return {avg: m(p => p), any: m(p => 1 - (1 - p) ** 8), all: m(p => p ** 8)}; },
  drag: Object.fromEntries(K.seq(5, i => ['p' + i, (st, x, y) => { st.p[i] = Math.round(K.clamp((200 - y) / 150, 0, 1) * 20) / 20; }])),
  draw(st, h) {
    const s = this.stat(st), X = i => 48 + i * 46, Y = p => 200 - 150 * p, near = Math.abs(s.avg - .6) < .021;
    const m = (y, n, v, c) => K.T(276, y, n, {a: 'start', z: 13, c: 'd'}) + K.R(276, y + 8, 108, 12, 's3', {r: 6}) + K.R(276, y + 8, 108 * v, 12, c, {r: 6}) + K.T(276, y + 38, K.N(v, 3), {a: 'start', w: 700, z: 16});
    return K.L(20, 200, 260, 200, 'd', {w: 1.5}) + K.L(20, Y(s.avg), 260, Y(s.avg), near ? 'g' : 'o', {da: '5 4'}) + st.p.map((p, i) => K.R(X(i) - 14, Y(p), 28, 150 * p, 'b', {r: 4, o: .75}) + K.T(X(i), 230, K.N(100 * p, 0) + '%', {z: 13})).join('') + K.T(140, 256, `vạch ngang: trung bình ${K.N(100 * s.avg, 0)}%`, {z: 13, c: near ? 'g' : 'o', w: 700})
      + m(48, 'đúng ≥ 1 trong 8', s.any, 'g') + m(130, 'đúng cả 8 lần', s.all, 'p') + st.p.map((p, i) => h('p' + i, X(i), Y(p), {c: 'b', r: 9, hit: 22, label: 'Nhiệm vụ ' + (i + 1), val: K.N(100 * p, 0) + '%'})).join('');
  },
  say(st) { const s = this.stat(st), all = 'pass}^8', d = s.avg ** 8; return `Trung bình trên năm nhiệm vụ, $\\text{${all}=${K.NM(s.all, 3)}$. Nếu tính nhầm bằng cách lấy trung bình trước rồi mới mũ 8, bạn sẽ được $${K.NM(d, 3)}$.`; },
  goals: [
    {ask: 'Giữ trung bình quanh $60\\%$, đưa xác suất đúng cả 8 lần lên trên $0{,}5$.', ok: st => { const s = PLAY.tincay.stat(st); return Math.abs(s.avg - .6) < .021 && s.all > .5; }, say: 'Agent này làm chắc vài việc và bỏ hẳn vài việc. Người dùng biết việc nào giao được.'},
    {ask: 'Vẫn trung bình $60\\%$, giờ đưa xác suất đúng ít nhất một lần lên trên $0{,}99$.', ok: st => { const s = PLAY.tincay.stat(st); return Math.abs(s.avg - .6) < .021 && s.any > .99; }, say: 'Việc nào cũng có cửa, nhưng đúng liền tám lần chỉ còn dưới 5%. Cùng một trung bình, hai agent khác hẳn nhau.'},
    {ask: 'Không cột nào quá $95\\%$, mà xác suất đúng cả 8 lần vẫn trên $0{,}4$.', ok: st => Math.max(...st.p) < .951 && PLAY.tincay.stat(st).all > .4, say: 'Mọi việc đều phải quanh 90%. Độ tin cậy đòi hỏi cao hơn cảm giác rất nhiều.'}
  ],
  demo: [e => [1, 1, 1, 0, 0].forEach((p, i) => e.drag('p' + i, 0, 200 - 150 * p)), e => K.seq(5).forEach(i => e.drag('p' + i, 0, 110)), e => K.seq(5).forEach(i => e.drag('p' + i, 0, 65))]
};
PLAY.gianlan = {
  t: 'Làm cho một ý tưởng bình thường trông thật giỏi',
  hook: 'Phương pháp mới chỉ hơn baseline đúng 1 điểm. Bấm các ô để cho mỗi bên thêm lợi thế ngầm, rồi xem khoảng cách phình ra. Sau đó dọn lại cho công bằng.',
  f: [['Điểm xuất phát', 'bản 0', 'bản 1', 13], ['Số rollout', '1 lần', 'gấp đôi', 6], ['Báo điểm', 'trung bình', 'seed cao nhất', 4 * 1.163], ['Đề kiểm tra', 'đề mới', 'đề đã chỉnh', 5]],
  make: () => ({a: [0, 0, 0, 0], b: [0, 1, 0, 0], open: false}),
  tween: ['a', 'b'],
  gap(st) { return 1 + K.sum(this.f.map((f, i) => f[3] * (st.b[i] - st.a[i]))); },
  press(st, id) { const k = id[0], i = +id[1]; st[k][i] = st[k][i] ? 0 : 1; },
  btn: [['open', st => st.open ? 'Cất phần mổ xẻ' : 'Mổ xẻ hiệu số', st => { st.open = !st.open; }]],
  draw(st, h, zone) {
    const col = ['p', 'b', 'o', 'r'], base = 35, sc = arr => base + K.sum(arr.map((v, i) => v * this.f[i][3])), S = [sc(st.a), sc(st.b) + 1], X = v => 104 + v * 3.6;
    const cell = (k, x, i) => { const v = st[k][i], on = v > .5; return K.R(x, 32 + i * 36, 128, 30, on ? col[i] : 's2', {r: 7, s: on ? col[i] : 'l', o: on ? .3 : 1}) + K.R(x, 32 + i * 36, 128, 30, 'n', {r: 7, s: on ? col[i] : 'l'}) + K.T(x + 64, 52 + i * 36, this.f[i][on ? 2 : 1], {z: 13, w: on ? 700 : 400}) + zone(k + i, x, 32 + i * 36, 128, 30, `${this.f[i][0]} của ${k === 'a' ? 'baseline' : 'phương pháp mới'}`, {on}); };
    const stack = (arr, y, extra) => { let x = X(0), s = K.R(x, y, base * 3.6, 18, st.open ? 's3' : 'd', {r: 0}); x += base * 3.6; arr.forEach((v, i) => { const w = v * this.f[i][3] * 3.6; s += K.R(x, y, w, 18, st.open ? col[i] : 'd', {r: 0}); x += w; }); return s + (extra ? K.R(x, y, 3.6, 18, st.open ? 'g' : 'd', {r: 0}) : ''); };
    return K.T(178, 20, 'baseline', {w: 700, z: 13}) + K.T(318, 20, 'phương pháp mới', {w: 700, z: 13}) + this.f.map((f, i) => K.T(4, 52 + i * 36, f[0], {a: 'start', z: 13, c: 'd'}) + cell('a', 114, i) + cell('b', 254, i)).join('')
      + K.T(94, 204, 'baseline', {a: 'end', z: 13}) + stack(st.a, 190) + K.T(X(S[0]) + 6, 204, K.N(S[0], 1), {a: 'start', z: 13, w: 700}) + K.T(94, 230, 'mới', {a: 'end', z: 13}) + stack(st.b, 216, 1) + K.T(X(S[1]) + 6, 230, K.N(S[1], 1), {a: 'start', z: 13, w: 700})
      + K.T(200, 264, `báo cáo sẽ ghi: ${this.gap(st) < 0 ? '−' : '+'}${K.N(Math.abs(this.gap(st)), 1)} điểm`, {w: 700, z: 16});
  },
  say(st) { const g = this.gap(st), bad = this.f.filter((f, i) => st.a[i] !== st.b[i]).map(f => f[0].toLowerCase()); return bad.length ? `Hai bên còn lệch ở: ${bad.join(', ')}. Vì vậy hiệu $${K.NM(g, 1)}$ chưa nói được gì về phương pháp.` : 'Mọi điều kiện đã giống nhau. Hiệu còn lại đúng bằng công của phương pháp: $1$ điểm trong mô hình đồ chơi này.'; },
  goals: [
    {ask: 'Làm phương pháp mới “thắng” ít nhất 20 điểm.', ok: st => PLAY.gianlan.gap(st) >= 20, say: 'Phương pháp vẫn chỉ hơn 1 điểm. Phần còn lại là lợi thế bạn vừa cho nó.'},
    {ask: 'Khóa mọi điều kiện để hiệu số chỉ còn công của phương pháp.', ok: st => st.a.every((v, i) => v === st.b[i]), say: 'Còn đúng 1 điểm. Chú ý là hai bên cùng gấp đôi rollout cũng được, miễn là giống nhau.'},
    {ask: 'Giờ làm điều ngược lại: khiến phương pháp tốt hơn này bị báo là thua.', ok: st => PLAY.gianlan.gap(st) < 0, say: 'Một baseline được chăm kỹ hơn cũng làm phép so lệch. Lệch chiều nào cũng là lệch.'}
  ],
  demo: [e => ['b0', 'b2'].forEach(e.press), e => ['a0', 'a1', 'a2'].forEach(e.press), e => { e.press('b0'); e.btn('open'); }]
};
PLAY.thutu = {
  t: 'Mở ô nào trước?',
  hook: 'Sáu ô đang bị che. Số phần trăm là độ chắc của mô hình ở ô đó, thanh cam là mức phân vân. Bấm một ô để mở, và xem các ô còn lại đổi ra sao.',
  sol: [['đặt ẩn', 'cộng', '12', .3], ['vẽ hình', 'nhân', '12', .3], ['chia ô', 'cộng', '15', .2], ['thử số', 'nhân', '15', .2]],
  fill: {0: 'Ta', 2: 'rồi', 4: 'được'}, col: {1: 0, 3: 1, 5: 2},
  make: () => ({v: [0, 0, 0, 0, 0, 0], h: [0, 0, 0, 0, 0, 0], ord: [], run: false, game: 0}),
  dist(st, i) {
    if (i in this.fill) return {[this.fill[i]]: .99, '…': .01};
    const live = this.sol.filter(s => [1, 3, 5].every(j => !st.v[j] || s[this.col[j]] === st.v[j])), z = K.sum(live.map(s => s[3])), d = {};
    live.forEach(s => { const w = s[this.col[i]]; d[w] = (d[w] || 0) + s[3] / z; }); return d;
  },
  H(d) { return K.sum(Object.values(d).map(p => p > 0 ? -p * Math.log(p) : 0)); },
  press(st, id) {
    const i = +id; if (st.v[i]) return; const d = this.dist(st, i); let u = pick(st.game + 2, i, 9), w = null;
    for (const k in d) { if (w === null || u > 0) w = k; u -= d[k]; }
    st.h[i] = this.H(d); st.v[i] = i in this.fill ? this.fill[i] : w; st.ord.push(i);
  },
  btn: [
    ['easy', 'Mở ô chắc nhất', st => { const P = PLAY.thutu, a = K.seq(6).filter(i => !st.v[i]), top = i => Math.max(...Object.values(P.dist(st, i))); a.sort((x, y) => top(y) - top(x) || y - x); P.press(st, a[0]); }, st => st.ord.length < 6],
    ['new', 'Che lại hết', st => { st.v = [0, 0, 0, 0, 0, 0]; st.h = [0, 0, 0, 0, 0, 0]; st.ord = []; st.game++; }]
  ],
  draw(st, h, zone) {
    return K.seq(6, i => { const x = 8 + i * 65, d = this.dist(st, i), H = st.v[i] ? st.h[i] : this.H(d), top = Math.max(...Object.values(d)), n = st.ord.indexOf(i);
      return K.R(x, 60, 59, 54, st.v[i] ? 's2' : 's3', {r: 8, s: st.v[i] ? 'b' : 'd', da: st.v[i] ? '' : '5 4'}) + K.T(x + 29.5, 84, st.v[i] || '?', {w: 700, z: st.v[i] ? 14 : 18}) + (st.v[i] ? K.T(x + 29.5, 104, 'thứ ' + (n + 1), {z: 12, c: 'd'}) : K.T(x + 29.5, 105, K.N(100 * top, 0) + '%', {z: 13, c: 'd'}))
        + K.R(x + 18, 204 - 54 * H, 23, 54 * H, st.v[i] ? 'b' : 'o', {r: 3}) + K.T(x + 29.5, 222, K.N(H), {z: 13}) + (st.v[i] ? '' : zone(i, x, 60, 59, 54, 'Mở ô ' + (i + 1))); }).join('')
      + K.L(8, 204, 392, 204, 'd', {w: 1.5}) + K.T(8, 36, 'câu đang viết', {a: 'start', z: 13, c: 'd'}) + K.T(200, 250, 'cam: phân vân lúc này · xanh: phân vân lúc đã mở', {z: 13, c: 'd'});
  },
  say(st) {
    const left = 6 - st.ord.length, s = K.sum(st.h); if (!st.ord.length) return 'Ô “cách giải” phân vân nhất: có bốn hướng. Ô “đáp số” trông chắc hơn, vì chỉ có hai khả năng.';
    const i = st.ord.at(-1), w = ['chữ đệm', 'cách giải', 'chữ đệm', 'phép tính', 'chữ đệm', 'đáp số'][i];
    return left ? `Bạn vừa mở ô ${w} lúc nó còn phân vân $${K.NM(st.h[i])}$ nat. Các ô chưa mở đã tính lại theo chữ vừa hiện.` : `Mở xong. Tổng phân vân đã trả là $${K.NM(s)}$ nat, theo thứ tự nào cũng vậy. Khác nhau ở chỗ ô nào phải quyết định.`;
  },
  goals: [
    {ask: 'Tìm ngã rẽ: mở ô phân vân nhất trước tiên.', ok: st => st.ord[0] === 1, say: 'Mở đúng ngã rẽ thì hai ô phụ thuộc nó hết phân vân ngay. Cả câu được quyết định ở đó.'},
    {ask: 'Che lại, rồi mở hết theo kiểu “chắc trước, khó sau”.', ok: st => st.ord.length === 6 && st.h[1] < .01 && st.ord.indexOf(5) < st.ord.indexOf(1), say: 'Tới lượt ngã rẽ thì chẳng còn gì để chọn. Đáp số được đoán trước, cách giải chỉ viết cho khớp.'},
    {ask: 'Che lại, mở hết sao cho đáp số không còn phải đoán chút nào.', ok: st => st.ord.length === 6 && st.h[5] < .01 && st.h[1] > 1, say: 'Lần này toàn bộ quyết định nằm ở cách giải, đúng chỗ mà phần thưởng cần dạy.'}
  ],
  demo: [e => e.press(1), e => { e.btn('new'); K.seq(6).forEach(() => e.btn('easy')); }, e => { e.btn('new'); K.seq(6).forEach(i => e.press(i)); }]
};

}

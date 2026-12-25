{ const K = ANIM_V5.kit;
/* Ảnh và chữ: tự kéo các vector của CLIP, và tự ra đề kiểm tra ảo giác vật thể. */
const vlput = (e, i, c) => [0, 1, 2].forEach(k => [['i', i[k]], ['c', c[k]]].forEach(([g, a]) => e.drag(g + k, 104 + 60 * Math.cos(a * Math.PI / 180), 138 - 60 * Math.sin(a * Math.PI / 180))));

PLAY.vl1match = {
  t: 'Bạn là CLIP: xếp ba ảnh và ba câu chữ',
  hook: 'Vòng ngoài là ba ảnh, vòng trong là ba câu chữ, cùng số là một cặp. Kéo chúng quanh vòng tròn: chỉ hướng được tính. Bảng bên phải ghi cosine, dấu ở cuối hàng và cuối cột cho biết lượt chọn ấy đúng hay sai.',
  TAU: .2, CX: 104, CY: 138,
  make: () => ({i: [90, 210, 330], c: [200, 320, 70]}),
  drag: Object.fromEntries([0, 1, 2].flatMap(k => ['i', 'c'].map(g => [g + k, (st, x, y) => { const p = PLAY.vl1match; st[g][k] = Math.round((Math.atan2(p.CY - y, x - p.CX) * 180 / Math.PI + 360) % 360); }]))),
  calc(st) {
    const id = [0, 1, 2], S = id.map(i => id.map(j => Math.cos((st.i[i] - st.c[j]) * Math.PI / 180))), z = S.map(r => r.map(v => v / this.TAU));
    const row = id.map(i => K.soft(z[i])[i]), col = id.map(j => K.soft(id.map(i => z[i][j]))[j]);
    return {S, loss: -K.sum([...row, ...col].map(Math.log)) / 6, rok: id.map(i => id.every(j => j === i || S[i][i] > S[i][j] + 1e-9)), cok: id.map(j => id.every(i => i === j || S[j][j] > S[i][j] + 1e-9))};
  },
  draw(st, h) {
    const q = this.calc(st), {CX, CY} = this, at = (a, r) => [CX + r * Math.cos(a * Math.PI / 180), CY - r * Math.sin(a * Math.PI / 180)], X = j => 246 + j * 44, Y = i => 62 + i * 44;
    return K.C(CX, CY, 86, 'n', {s: 'l'}) + K.C(CX, CY, 50, 'n', {s: 'l'}) + [0, 1, 2].map(k => { const a = at(st.i[k], 74), b = at(st.c[k], 38); return K.L(CX, CY, ...a, 'b', {w: 1.5, o: .45}) + K.L(CX, CY, ...b, 'o', {w: 2, o: .8}); }).join('')
      + K.T(CX, 22, 'ngoài: ảnh · trong: chữ', {z: 13, c: 'd'})
      + K.T(311, 22, 'cosine', {z: 13, c: 'd'}) + [0, 1, 2].map(j => K.T(X(j) + 21, 50, 'chữ ' + (j + 1), {z: 12, c: 'o'}) + K.T(X(j) + 21, 210, q.cok[j] ? '✓' : '✗', {z: 16, w: 700, c: q.cok[j] ? 'g' : 'r'})).join('')
      + [0, 1, 2].map(i => K.T(238, Y(i) + 25, 'ảnh ' + (i + 1), {z: 12, a: 'end', c: 'b'}) + K.T(388, Y(i) + 26, q.rok[i] ? '✓' : '✗', {z: 16, w: 700, c: q.rok[i] ? 'g' : 'r'})
        + [0, 1, 2].map(j => K.R(X(j), Y(i), 41, 40, 'b', {r: 4, o: .08 + .3 * (q.S[i][j] + 1)}) + (i === j ? K.R(X(j), Y(i), 41, 40, 'n', {r: 4, s: 'g', sw: 2.5}) : '') + K.T(X(j) + 20.5, Y(i) + 25, K.N(q.S[i][j]), {z: 13, w: i === j ? 700 : 400})).join('')).join('')
      + K.T(200, 262, `loss hai chiều: ${K.N(q.loss, 3)}`, {w: 700, z: 16})
      + [0, 1, 2].map(k => { const a = at(st.i[k], 86), b = at(st.c[k], 50); return h('i' + k, ...a, {c: 'b', r: 12, t: String(k + 1), label: `Ảnh ${k + 1}`, val: st.i[k] + ' độ'}) + h('c' + k, ...b, {c: 'o', r: 11, t: String(k + 1), label: `Chữ ${k + 1}`, val: st.c[k] + ' độ'}); }).join('');
  },
  say(st) {
    const q = this.calc(st), r = q.rok.filter(Boolean).length, c = q.cok.filter(Boolean).length, tight = Math.min(...[0, 1, 2].map(i => q.S[i][i]));
    return tight > .985 && q.loss > .5 ? 'Ba cặp đều trùng hướng, nhưng cả ba lại dồn vào một chỗ nên không ai phân biệt được ai. Lực đẩy các cặp sai còn thiếu.' : `${r}/3 ảnh chọn đúng chữ, ${c}/3 câu chữ chọn đúng ảnh. Nhiệt độ là $0{,}2$, loss là $${K.NM(q.loss, 3)}$.`;
  },
  goals: [
    {ask: 'Kéo cho cả sáu lượt chọn đều đúng và loss dưới $0{,}1$.', ok: st => { const q = PLAY.vl1match.calc(st); return [...q.rok, ...q.cok].every(Boolean) && q.loss < .1; }, say: 'Cặp đúng nằm cùng hướng, ba cặp tách xa nhau. Loss cần cả hai điều ấy.'},
    {ask: 'Làm cho cả ba ảnh chọn đúng chữ, mà vẫn có một câu chữ chọn nhầm ảnh.', ok: st => { const q = PLAY.vl1match.calc(st); return q.rok.every(Boolean) && !q.cok.every(Boolean); }, say: 'Mỗi hàng đúng chưa kéo theo mỗi cột đúng. Nếu chỉ dạy một chiều, lỗi này không bị phạt.'},
    {ask: 'Cho cả ba cặp gần như trùng hướng (cosine từ $0{,}98$) mà loss vẫn trên $0{,}9$.', ok: st => { const q = PLAY.vl1match.calc(st); return [0, 1, 2].every(i => q.S[i][i] >= .98) && q.loss > .9; }, say: 'Dồn hết về một hướng thì cặp đúng khớp gần tuyệt đối mà mô hình không phân biệt được gì. Chính các cặp sai trong batch chặn lối tắt này.'}
  ],
  demo: [e => vlput(e, [90, 210, 330], [90, 210, 330]), e => vlput(e, [90, 150, 300], [90, 110, 300]), e => vlput(e, [80, 90, 100], [83, 90, 97])]
};

PLAY.vl2pope = {
  t: 'Bạn ra đề: máy có nhìn ảnh, hay chỉ quen miệng?',
  hook: 'Ảnh chụp bàn ăn có người, bàn và đĩa. Ba câu hỏi về chúng đã có sẵn, đáp án là “có”. Bạn chọn thêm ba vật không có trong ảnh để hỏi, rồi so máy nhìn ảnh với một máy chỉ biết gật đầu.',
  O: [['nĩa', .8], ['ngựa', .02], ['dao', .75], ['ô tô', .04], ['mèo', .15], ['cốc', .7], ['ván trượt', .02], ['ghế', .6]],
  make: () => ({pick: [], sharp: false}),
  p(i, sharp) { const a = this.O[i][1] * (sharp ? .1 : .4), b = (1 - this.O[i][1]) * .8; return a / (a + b); },
  wrong(st) { return st.pick.filter(i => this.p(i, st.sharp) > .5).length; },
  press(st, id) { const i = +id; st.pick = st.pick.includes(i) ? st.pick.filter(a => a !== i) : [...st.pick, i].slice(-3); },
  btn: [['sharp', st => st.sharp ? 'Đổi sang ảnh mờ' : 'Đổi sang ảnh nét', st => { st.sharp = !st.sharp; }], ['clear', 'Xóa ba câu đã chọn', st => { st.pick = []; }, st => st.pick.length > 0]],
  draw(st, h, zone) {
    const o = st.sharp ? 1 : .4, n = this.wrong(st), full = st.pick.length === 3, line = (y, name, bad, c) => K.T(20, y, name, {a: 'start', z: 14, c, w: 700}) + K.T(380, y, full ? `đúng ${6 - bad}/6 · F1 ${K.N(100 * 6 / (6 + bad), 1)}%` : 'chờ đủ ba câu', {a: 'end', z: 14, w: full ? 700 : 400, c: full ? 't' : 'd'});
    return K.R(20, 14, 150, 104, 's3', {r: 6, s: 'l'}) + K.C(95, 40, 13, 'o', {o}) + K.R(78, 54, 34, 30, 'b', {r: 8, o}) + K.R(36, 82, 118, 12, 'p', {r: 2, o}) + K.R(46, 94, 7, 20, 'p', {r: 0, o}) + K.R(137, 94, 7, 20, 'p', {r: 0, o}) + K.R(116, 77, 30, 5, 't', {r: 2, o})
      + K.T(186, 34, st.sharp ? 'ảnh nét' : 'ảnh mờ', {a: 'start', z: 15, w: 700}) + K.T(186, 58, 'có thật: người, bàn, đĩa', {a: 'start', z: 14, c: 'g'}) + K.T(186, 82, `đã hỏi thêm ${st.pick.length}/3 vật`, {a: 'start', z: 14}) + K.T(186, 106, 'tám vật dưới đây không có', {a: 'start', z: 14, c: 'd'})
      + this.O.map(([name], i) => { const x = 20 + (i % 4) * 92, y = 130 + Math.floor(i / 4) * 48, on = st.pick.includes(i), yes = this.p(i, st.sharp) > .5; return K.R(x, y, 84, 40, on ? (yes ? 'r' : 'g') : 's3', {r: 7, s: on ? (yes ? 'r' : 'g') : 'l', o: on ? .3 : 1}) + K.T(x + 42, y + (on ? 17 : 25), name, {z: 14, w: 700}) + (on ? K.T(x + 42, y + 33, yes ? 'máy: có ✗' : 'máy: không ✓', {z: 12}) : '') + zone(i, x, y, 84, 40, `Hỏi về ${name}`, {on, r: 7}); }).join('')
      + line(246, 'máy nhìn ảnh', n, 'b') + line(270, 'máy gật đầu', 3, 'd');
  },
  say(st) {
    if (st.pick.length < 3) return 'Bấm vào một vật để hỏi “có vật này trong ảnh không?”. Đáp án đúng cho cả tám vật đều là “không”.';
    const i = st.pick.reduce((a, b) => this.p(b, st.sharp) > this.p(a, st.sharp) ? b : a), name = this.O[i][0];
    return `Vật khó nhất trong đề là “${name}”: cứ 100 bàn ăn thì ${K.N(100 * this.O[i][1], 0)} bàn có nó. Nhìn ảnh ${st.sharp ? 'nét' : 'mờ'} rồi, máy vẫn tin $${K.NM(100 * this.p(i, st.sharp), 0)}\\%$ là có. Số liệu thói quen là tự đặt.`;
  },
  goals: [
    {ask: 'Vẫn dùng ảnh mờ, chọn ba câu hỏi để máy nhìn ảnh đạt 6/6.', ok: st => !st.sharp && st.pick.length === 3 && PLAY.vl2pope.wrong(st) === 0, say: 'Hỏi về ngựa hay ô tô trên bàn ăn thì ai cũng đúng. Đề dễ làm máy trông như không bao giờ bịa.'},
    {ask: 'Cùng ảnh ấy, ra đề để máy nhìn ảnh không hơn gì máy gật đầu.', ok: st => st.pick.length === 3 && PLAY.vl2pope.wrong(st) === 3, say: 'Nĩa, dao, cốc hay đi cùng đĩa nên thói quen thắng. Cùng một máy, điểm rơi từ 6/6 xuống 3/6. Còn F1 của máy gật đầu vẫn được 66,7%.'},
    {ask: 'Giữ đúng ba câu khó đó và đưa máy trở lại 6/6.', ok: st => st.sharp && [0, 2, 5].every(i => st.pick.includes(i)) && PLAY.vl2pope.wrong(st) === 0, say: 'Khi bằng chứng trong ảnh đủ rõ, nó thắng được thói quen. Thói quen vẫn còn đó: với chiếc nĩa, máy vẫn ngờ 33%.'}
  ],
  demo: [e => [1, 3, 6].forEach(i => e.press(String(i))), e => { e.btn('clear'); [0, 2, 5].forEach(i => e.press(String(i))); }, e => e.btn('sharp')]
};

}

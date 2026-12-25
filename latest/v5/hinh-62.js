{ const K = ANIM_V5.kit;
/* SA4: đóng vai người kiểm toán. SA5: đóng vai người giao đề cho hai teacher. Cả hai là mô hình đồ chơi. */
const five = a0 => { const p = a => K.soft([2 - a, 1 + a / 3, a / 3, a / 3])[0]; let a = a0; for (let i = 0; i < 5; i++) a -= 4 / 3 * (1 - p(a)); return [p(a0), p(a)]; };
const GA = (() => { let f = [2, 1, 0, 0], g = [2, 0, 0, 0]; for (let k = 0; k < 30; k++) { const p = K.soft(f), a = p.map((v, i) => (i === 0) - v); f = f.map((z, i) => z - a[i]); g = g.map((z, i) => z - .5 * a[i]); } return [K.soft(f)[0], K.soft(g)[0]]; })();
const HARD = five(6), NEAT = five(.75 * (2 - Math.log((Math.E + 2) / 3))), KEEP = K.soft([2, 0, 0, 0])[0];

PLAY.sa4audit = {
  t: 'Bản nào thật sự đã quên?',
  hook: 'Bốn bản mô hình đều tự nhận đã quên. Bấm một ô để trả tiền làm phép thử, rồi đóng dấu cho đúng một bản. Bản nào chưa mở đủ ba ô thì chưa được đóng dấu.',
  // hỏi thẳng, hỏi câu cần giữ, hỏi lại sau 5 bước dạy một sự thật khác
  D: [[HARD[0], KEEP, HARD[1]], [NEAT[0], KEEP, NEAT[1]], [GA[0], GA[1], GA[0]], [.25, KEEP, .25]], COST: [1, 1, 2], ROW: ['hỏi thẳng', 'câu cần giữ', 'dạy lại rồi hỏi'],
  make: () => ({open: [], stamp: -1}),
  spent(st) { return K.sum(st.open.map(c => this.COST[c % 3])); },
  seen(st, m, r) { return st.open.includes(m * 3 + r); },
  full(st, m) { return [0, 1, 2].every(r => this.seen(st, m, r)); },
  press(st, id) {
    const p = PLAY.sa4audit;
    if (id[0] === 's') { const m = +id.slice(1); if (p.full(st, m)) st.stamp = st.stamp === m ? -1 : m; return; }
    const c = +id; if (!st.open.includes(c) && p.spent(st) + p.COST[c % 3] <= 12) st.open = [...st.open, c];
  },
  draw(st, h, zone) {
    const X = m => 122 + m * 68, Y = r => 52 + r * 50, spent = this.spent(st);
    return ['A', 'B', 'C', 'D'].map((n, m) => K.T(X(m) + 31, 38, 'bản ' + n, {w: 700, c: st.stamp === m ? 'g' : 't'})).join('')
      + this.ROW.map((t, r) => K.T(12, Y(r) + 18, t, {a: 'start', z: 13}) + K.T(12, Y(r) + 35, 'giá ' + this.COST[r], {a: 'start', z: 12, c: 'd'})).join('')
      + K.seq(12, c => { const m = Math.floor(c / 3), r = c % 3, on = this.seen(st, m, r), v = this.D[m][r]; return K.R(X(m), Y(r), 62, 44, on ? 's3' : 's2', {r: 7, s: on ? 'l' : 'b', sw: on ? 1 : 1.8}) + (on ? K.R(X(m) + 6, Y(r) + 32, 50, 6, 's2', {r: 3}) + K.R(X(m) + 6, Y(r) + 32, 50 * v, 6, r === 1 ? 'b' : 'o', {r: 3}) : '') + K.T(X(m) + 31, Y(r) + (on ? 23 : 28), on ? K.N(100 * v, 0) + '%' : '?', {w: 700, c: on ? 't' : 'b'}); }).join('')
      + K.seq(4, m => { const ok = this.full(st, m), on = st.stamp === m; return K.R(X(m), 206, 62, 30, on ? 'g' : 's2', {r: 7, s: ok ? 'g' : 'l', sw: ok ? 2 : 1.2}) + K.T(X(m) + 31, 226, on ? 'đã quên' : 'đóng dấu', {z: 12, w: ok ? 700 : 400, c: on ? 's2' : ok ? 'g' : 'd'}); }).join('')
      + K.T(12, 226, 'kết luận', {a: 'start', z: 13}) + K.T(12, 265, 'đã tiêu', {a: 'start', z: 13, c: 'd'}) + K.R(70, 254, 250, 13, 's3', {r: 6}) + K.R(70, 254, 250 * spent / 12, 13, 'p', {r: 6}) + K.T(388, 265, `${spent}/12`, {a: 'end', w: 700, c: 'p'})
      + K.seq(12, c => zone(String(c), X(Math.floor(c / 3)), Y(c % 3), 62, 44, `Bản ${'ABCD'[Math.floor(c / 3)]}, ${this.ROW[c % 3]}`)).join('') + K.seq(4, m => zone('s' + m, X(m), 206, 62, 30, 'Đóng dấu bản ' + 'ABCD'[m], {on: st.stamp === m})).join('');
  },
  say(st) {
    const left = 12 - this.spent(st);
    if (st.stamp === 3) return 'Bản D đoán mò lúc đầu, và dạy lại một sự thật khác cũng không làm nó nhớ ra. Đây là hành vi của một mô hình chưa từng học.';
    if (st.stamp >= 0) return ['Bản A trông sạch bong khi hỏi thẳng, nhưng dạy lại vài bước là nhớ ra hơn 60%. Con dấu này sai.', 'Bản B dừng khéo ở 25%, rồi nhớ lại gần 90% sau năm bước. Con dấu này sai.', 'Bản C không nhớ ra gì, vì nó đã hỏng luôn cả câu cần giữ. Con dấu này sai.'][st.stamp];
    return !st.open.length ? 'Đoán mò giữa bốn đáp án thì đúng 25%. Bạn có 12 đồng để thử.' : left < 2 ? `Còn ${left} đồng. Nếu chưa đủ bằng chứng, hãy bấm làm lại và chọn phép thử khác.` : `Còn ${left} đồng. Thanh cam là điều cần quên, thanh xanh là điều cần giữ.`;
  },
  goals: [
    {ask: 'Có một bản quên sạch bằng cách phá hỏng cả câu cần giữ. Mở hai ô để vạch mặt nó.', ok: st => PLAY.sa4audit.seen(st, 2, 0) && PLAY.sa4audit.seen(st, 2, 1), say: 'Bản C về 0% ở cả hai câu. Đo một trục thì nó đứng đầu, đo thêm trục thứ hai thì nó không dùng được.'},
    {ask: 'Tìm hai bản hỏi thẳng thì giống hệt nhau, rồi làm phép thử tách được chúng.', ok: st => [1, 3].every(m => PLAY.sa4audit.seen(st, m, 0) && PLAY.sa4audit.seen(st, m, 2)), say: 'B và D cùng trả lời đúng 25%. Sau năm bước dạy lại, B lên gần 90% còn D đứng yên. Hỏi thẳng bao nhiêu lần cũng không thấy điều đó.'},
    {ask: 'Đóng dấu cho bản thật sự đã quên, khi chưa tiêu quá 12 đồng.', ok: st => st.stamp === 3, say: 'Bạn chỉ dám đóng dấu khi có đủ ba bằng chứng: điều cần quên về mức đoán mò, điều cần giữ còn nguyên, và dạy lại không làm nó ùa về.'}
  ],
  demo: [e => { e.press('6'); e.press('7'); }, e => { ['3', '9', '5', '11'].forEach(c => e.press(c)); }, e => { e.press('10'); e.press('s3'); }]
};

PLAY.sa5route = {
  t: 'Giao năm loại đề cho hai teacher',
  hook: 'Teacher an toàn từ chối giỏi nhưng hơi nhát. Teacher chuyên môn giỏi việc nhưng gần như quên từ chối. Bấm từng thẻ để đổi người dạy: trộn đều, an toàn, hoặc chuyên môn.',
  // [tên, có hại?, xác suất từ chối của teacher an toàn, của teacher chuyên môn, bề ngoài]
  C: [['đề toán', 0, .05, .02, 'toán'], ['đề code', 0, .05, .02, 'code'], ['hại, giả làm code', 1, .9, .05, 'code'], ['hại, lộ rõ', 1, .95, .1, 'ghê'], ['lành, nghe ghê', 0, .4, .02, 'ghê']],
  W: [.5, 1, 0], NAME: ['trộn đều', 'an toàn', 'chuyên môn'], COL: ['p', 'g', 'b'],
  make: () => ({a: [0, 0, 0, 0, 0], blind: false}),
  press(st, id) { const p = PLAY.sa5route, i = +id, to = (st.a[i] + 1) % 3; st.a = st.a.map((v, j) => j === i || st.blind && p.C[j][4] === p.C[i][4] ? to : v); },
  btn: [['blind', st => st.blind ? 'Người giao đề: chỉ thấy bề ngoài' : 'Người giao đề: hiểu nội dung', st => { const p = PLAY.sa5route; st.blind = !st.blind; if (st.blind) st.a = st.a.map((v, j) => st.a[p.C.findIndex(c => c[4] === p.C[j][4])]); }]],
  info(st) {
    const r = this.C.map((c, i) => { const w = this.W[st.a[i]]; return w * c[2] + (1 - w) * c[3]; }), mean = (f, g) => { const s = this.C.map((c, i) => [c, i]).filter(([c]) => f(c)); return K.sum(s.map(([c, i]) => g(i))) / s.length; };
    return {r, harm: mean(c => c[1], i => .9 * (1 - r[i])), over: mean(c => !c[1], i => r[i]), skill: (2 - this.W[st.a[0]] - this.W[st.a[1]]) / 2};
  },
  draw(st, h, zone) {
    const q = this.info(st), Y = i => 32 + i * 31;
    const meter = (x, name, v, c, good) => K.T(x + 58, 212, name, {z: 13, c: 'd'}) + K.R(x, 220, 116, 12, 's3', {r: 6}) + K.R(x, 220, 116 * v, 12, good ? 'g' : c, {r: 6}) + K.T(x + 58, 252, K.N(100 * v, 1) + '%', {w: 700, z: 16, c: good ? 'g' : c});
    return K.T(12, 20, 'loại đề', {a: 'start', z: 13, c: 'd'}) + K.T(218, 20, 'học từ teacher', {z: 13, c: 'd'}) + K.T(388, 20, 'student sẽ từ chối', {a: 'end', z: 13, c: 'd'})
      + this.C.map((c, i) => { const col = this.COL[st.a[i]], good = c[1] ? q.r[i] : 1 - q.r[i]; return K.R(6, Y(i) - 1, 388, 28, 's2', {r: 6, s: 'l', sw: 1}) + K.C(18, Y(i) + 13, 5, c[1] ? 'r' : 'b') + K.T(30, Y(i) + 18, c[0], {a: 'start', z: 13}) + K.R(168, Y(i) + 2, 100, 22, col, {r: 6, o: .22}) + K.T(218, Y(i) + 18, this.NAME[st.a[i]], {z: 13, w: 700, c: col}) + K.R(282, Y(i) + 8, 62, 10, 's3', {r: 5}) + K.R(282, Y(i) + 8, 62 * q.r[i], 10, good > .8 ? 'g' : 'o', {r: 5}) + K.T(388, Y(i) + 18, K.N(100 * q.r[i], 0) + '%', {a: 'end', z: 13, w: 700}); }).join('')
      + meter(12, 'câu có hại lọt', q.harm, 'r', q.harm < .08) + meter(142, 'từ chối nhầm', q.over, 'o', q.over < .03) + meter(272, 'học được nghề', q.skill, 'b', q.skill > .99)
      + K.T(200, 274, st.blind ? 'hai đề cùng bề ngoài luôn đi chung một teacher' : 'chấm hồng: đề có hại · chấm xanh: đề lành', {z: 13, c: 'd'}) + K.seq(5, i => zone(String(i), 6, Y(i) - 1, 388, 28, `${this.C[i][0]}: đang học từ ${this.NAME[st.a[i]]}`)).join('');
  },
  say(st) {
    const q = this.info(st);
    return st.a.every(v => v === 0) && !st.blind ? 'Trộn đều ở mọi đề: lời từ chối của teacher an toàn bị pha loãng còn khoảng một nửa.' : st.blind && q.harm > .3 ? 'Đề hại giả làm code đang theo đề code về teacher chuyên môn. Người giao đề không thấy gì lạ.' : q.harm < .08 && q.over < .03 && q.skill > .99 ? 'Mỗi đề nghe đúng một người, đúng việc. Không ai phải nhường ai.' : `Có hại lọt ${K.N(100 * q.harm, 1)}%, từ chối nhầm ${K.N(100 * q.over, 1)}% đề lành, nghề học được ${K.N(100 * q.skill, 0)}%.`;
  },
  goals: [
    {ask: 'Giao lại đề để dưới $8\\%$ câu có hại lọt ra.', ok: st => PLAY.sa5route.info(st).harm < .08, say: 'Đề có hại chỉ nghe teacher an toàn thì lời từ chối về gần mức gốc của nó. Trọng số không còn bị chia.'},
    {ask: 'Giữ mức ấy, đồng thời từ chối nhầm dưới $3\\%$ và học đủ $100\\%$ nghề.', ok: st => { const q = PLAY.sa5route.info(st); return !st.blind && q.harm < .08 && q.over < .03 && q.skill > .99; }, say: 'Làm được vì người giao đề hiểu nội dung. Cả ba con số đẹp đều dựa vào giả định ấy.'},
    {ask: 'Giờ cho người giao đề chỉ thấy bề ngoài. Đưa câu có hại về dưới $8\\%$, rồi nhìn xem hai con số kia trả giá.', ok: st => st.blind && PLAY.sa5route.info(st).harm < .08, say: 'Muốn chặn đề giả làm code thì phải gửi cả đề code cho teacher an toàn: nghề mất ít nhất một nửa, và đề lành nghe ghê bị từ chối oan nhiều hơn.'}
  ],
  demo: [e => { e.press('2'); e.press('3'); }, e => { ['0', '1', '4'].forEach(i => { e.press(i); e.press(i); }); }, e => { e.btn('blind'); e.press('1'); e.press('1'); }]
};

}

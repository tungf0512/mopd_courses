{ const K = ANIM_V5.kit;
/* Framework: chia dữ liệu và CartPole. */
PLAY.leaksplit = {
  t: 'Chia dữ liệu mà không tự lừa mình',
  hook: 'Mười hai dòng dữ liệu của năm khách, xếp theo tháng. Bấm vào một dòng để đưa nó sang test hoặc trả về train. Mô hình này nhớ mặt người quen rất giỏi, còn gặp người lạ chỉ đúng 60%.',
  C: 'ABACADCBAECD', // khách của tháng 1..12
  make: () => ({s: Array(12).fill(0), time: false, k: 0}),
  press(st, id) { const s = [...st.s]; s[id] = 1 - s[id]; st.s = s; },
  btn: [['rand', 'Rút ngẫu nhiên 4 dòng', st => { const r = K.rng(311 + 977 * ++st.k), s = Array(12).fill(0); r(); while (K.sum(s) < 4) s[Math.floor(r() * 12)] = 1; st.s = s; }], ['time', st => st.time ? 'Cần đoán: tháng sau' : 'Cần đoán: khách mới', st => { st.time = !st.time; }]],
  info(st) { const te = K.seq(12).filter(i => st.s[i]), tr = K.seq(12).filter(i => !st.s[i]), bad = te.filter(i => tr.some(j => st.time ? j > i : this.C[j] === this.C[i])); return {te, tr, bad, m: te.length ? (bad.length + .6 * (te.length - bad.length)) / te.length : null}; },
  draw(st, h, zone) {
    const q = this.info(st), col = {A: 'b', B: 'o', C: 'g', D: 'p', E: 't'}, bar = (y, s, v, c) => K.T(20, y + 13, s, {a: 'start', z: 13}) + K.R(176, y, 150, 16, 's3', {r: 4}) + K.R(176, y, 150 * (v || 0), 16, c, {r: 4}) + K.T(384, y + 13, v === null ? '–' : K.pc(v, 0), {a: 'end', z: 13, w: 700});
    return K.T(200, 22, st.time ? 'test phải nằm sau mọi dòng train' : 'không khách nào được ở cả hai bên', {w: 700, z: 14}) + K.seq(12, i => { const x = 16 + (i % 6) * 62, y = 36 + Math.floor(i / 6) * 74, t = st.s[i], bad = q.bad.includes(i); return K.R(x, y, 58, 62, t ? 's2' : 's3', {r: 8, s: bad ? 'r' : t ? 'o' : 'l', sw: t ? 3 : 1.5}) + K.C(x + 18, y + 21, 7, col[this.C[i]]) + K.R(x + 9, y + 30, 18, 11, col[this.C[i]], {r: 5}) + K.T(x + 42, y + 32, this.C[i], {w: 700, c: col[this.C[i]]}) + K.T(x + 29, y + 56, t ? 'test' : 'th. ' + (i + 1), {z: 12, c: t ? bad ? 'r' : 'o' : 'd'}) + zone(i, x, y, 58, 62, `Tháng ${i + 1}, khách ${this.C[i]}, đang ở ${t ? 'test' : 'train'}`, {on: !!t}); }).join('')
      + bar(192, 'điểm đo trên test', q.m, q.bad.length ? 'r' : 'g') + bar(220, 'điểm khi dùng thật', .6, 'b') + K.T(200, 262, `train ${q.tr.length} dòng · test ${q.te.length} dòng · rò rỉ ${q.bad.length}`, {z: 13, c: 'd'});
  },
  say(st) { const q = this.info(st); return !q.te.length ? 'Chưa có dòng test nào. Hãy hỏi: ngoài đời, lúc dự đoán thì mình đã biết những gì?' : q.bad.length ? st.time ? `Có ${q.bad.length} dòng test nằm trước một dòng train. Mô hình đang dùng tương lai để đoán quá khứ.` : `Có ${q.bad.length} dòng test là của người mô hình đã gặp trong train. Nó nhớ người, không phải hiểu quy luật.` : 'Test giờ giống tình huống thật, nên điểm đo khớp với điểm khi dùng.'; },
  goals: [
    {ask: 'Tạo một tập test ít nhất 3 dòng mà điểm đo lên 100%.', ok: st => { const q = PLAY.leaksplit.info(st); return !st.time && q.te.length >= 3 && q.m > .999; }, say: 'Điểm tuyệt đối, và hoàn toàn vô nghĩa. Người lạ tới thì nó vẫn chỉ đúng 60%.'},
    {ask: 'Chia lại cho khách mới: test từ 3 dòng, train từ 6 dòng, không rò rỉ.', ok: st => { const q = PLAY.leaksplit.info(st); return !st.time && q.te.length >= 3 && q.tr.length >= 6 && !q.bad.length; }, say: 'Phải chuyển trọn một khách sang test, không chuyển lẻ từng dòng. Điểm tụt về 60% là tin tốt, vì nó thật.'},
    {ask: 'Đổi sang bài đoán tháng sau, rồi chia lại với ít nhất 3 dòng test, không rò rỉ.', ok: st => { const q = PLAY.leaksplit.info(st); return st.time && q.te.length >= 3 && q.tr.length >= 6 && !q.bad.length; }, say: 'Lần này khách cũ ở cả hai bên lại hợp lệ, vì ngoài đời ta có quyền biết quá khứ của họ. Cách chia đi theo câu hỏi.'}
  ],
  demo: [e => { for (const i of [2, 6, 7]) e.press(i); }, e => { e.press(2); e.press(7); for (const i of [3, 10]) e.press(i); }, e => { for (const i of [3, 6, 10]) e.press(i); e.btn('time'); for (const i of [9, 10, 11]) e.press(i); }]
};
PLAY.cartpole = {
  t: 'Giữ cây cột đừng đổ',
  hook: 'Mỗi bước, agent chỉ được đẩy xe sang trái hoặc sang phải. Bấm nửa trái hay nửa phải của khung để đẩy. Khi đang dừng, mỗi lần bấm là một bước; bấm Chạy thì xe cứ tiếp tục bị đẩy theo hướng bạn chọn.',
  fresh: k => ({s: [0, 0, [.035, -.03, .025][k % 3], 0], n: 0, dir: 0, end: ''}),
  make: () => ({...PLAY.cartpole.fresh(0), k: 0, c: 0, auto: false, run: false}),
  step(st) { // đúng các hằng số của CartPole-v1, tích phân Euler với dt = 0,02 giây
    if (st.end) return; if (st.auto) { const [x, v, a, w] = st.s; st.dir = a + .25 * w + .03 * x + .06 * v > 0 ? 1 : -1; }
    const [x, v, a, w] = st.s, F = 10 * (st.dir || 1), c = Math.cos(a), s = Math.sin(a), t = (F + .05 * w * w * s) / 1.1, aa = (9.8 * s - c * t) / (.5 * (4 / 3 - .1 * c * c / 1.1)), xa = t - .05 * aa * c / 1.1;
    st.s = [x + .02 * v, v + .02 * xa, a + .02 * w, w + .02 * aa]; st.n++;
    if (Math.abs(st.s[0]) > 2.4 || Math.abs(st.s[2]) > 12 * Math.PI / 180) st.end = 'terminated'; else if (st.n >= 200) st.end = 'truncated'; if (st.end) st.run = false;
  },
  press(st, id) { if (st.end || st.auto) return; st.dir = id === 'L' ? -1 : 1; if (!st.run) this.step(st); },
  btn: [
    ['go', st => st.run ? 'Dừng' : 'Chạy', st => { st.run = !st.run; }, st => !st.end],
    ['auto', st => st.auto ? 'Để tôi lái' : 'Giao cho luật tự động', st => { st.auto = !st.auto; }, st => !st.end],
    ['new', 'Ván mới', st => { st.k++; Object.assign(st, PLAY.cartpole.fresh(st.k), {run: false}); }, st => st.n > 0]
  ],
  tick(st, dt) { st.c += dt * (st.auto ? 40 : 9); while (st.c >= 1 && st.run) { st.c--; this.step(st); } if (!st.run) st.c = 0; },
  draw(st, h, zone) {
    const [x, , a] = st.s, X = 200 + K.clamp(x, -2.45, 2.45) * 66, over = st.end === 'terminated', c = over ? 'r' : 'b', px = X + 104 * Math.sin(a), py = 182 - 104 * Math.cos(a);
    return K.T(200, 22, `bước ${st.n} / 200 · tổng reward ${st.n}`, {w: 700}) + K.R(40, 32, 320, 8, 's3', {r: 4}) + K.R(40, 32, 1.6 * st.n, 8, 'g', {r: 4}) + K.L(X, 182, X + 116 * Math.sin(.2094), 182 - 116 * Math.cos(.2094), 'l', {da: '3 4'}) + K.L(X, 182, X - 116 * Math.sin(.2094), 182 - 116 * Math.cos(.2094), 'l', {da: '3 4'}) + K.L(30, 212, 370, 212, 'd', {w: 2}) + [-1, 1].map(s => K.L(200 + s * 158, 196, 200 + s * 158, 218, 'r', {w: 3})).join('') + K.R(X - 28, 182, 56, 22, c, {r: 5}) + K.C(X - 16, 207, 5, 't') + K.C(X + 16, 207, 5, 't') + K.L(X, 182, px, py, 'o', {w: 8}) + K.C(X, 182, 4, 't')
      + (st.dir ? K.L(X + st.dir * 34, 193, X + st.dir * 62, 193, 'g', {w: 4, ar: 1}) : '') + (st.end ? K.T(200, 240, st.end, {w: 700, c: over ? 'r' : 'o'}) + K.T(200, 264, over ? 'mục tiêu cho V: 1 + 0 = 1' : 'mục tiêu cho V: 1 + 0,9 × 10 = 10', {z: 14}) : K.T(20, 246, '← bấm nửa trái', {a: 'start', z: 13, c: 'd'}) + K.T(380, 246, 'bấm nửa phải →', {a: 'end', z: 13, c: 'd'}) + K.T(200, 270, `góc nghiêng ${K.N(a * 180 / Math.PI, 1)}°, đổ khi quá 12°`, {z: 13, c: 'd'})) + zone('L', 12, 50, 182, 170, 'Đẩy xe sang trái') + zone('R', 206, 50, 182, 170, 'Đẩy xe sang phải');
  },
  say(st) { return st.end === 'terminated' ? 'Cột đổ hoặc xe ra khỏi đường: hết thật, sau đó không còn reward nào.' : st.end ? 'Cột vẫn đứng vững. Ta tắt máy vì hết giờ, còn tương lai thì vẫn đáng giá, ở đây giả sử $V(s\')=10$.' : st.auto ? 'Luật này chỉ nhìn góc nghiêng, tốc độ và vị trí rồi đẩy xe chạy về phía cột đang ngã.' : 'Muốn dựng cột dậy thì đẩy xe về phía cột đang nghiêng, đừng đợi nó nghiêng quá.'; },
  goals: [
    {ask: 'Tự tay giữ cột đứng được ít nhất 25 bước.', ok: st => !st.auto && st.n >= 25 && !st.end, say: 'Mỗi bước sống sót được 1 reward. Bạn vừa làm policy: nhìn trạng thái, chọn hành động.'},
    {ask: 'Giờ cứ để cột đổ và đọc cờ kết thúc.', ok: st => st.end === 'terminated', say: 'Cờ terminated báo tương lai bằng 0, nên mục tiêu của bước cuối chỉ còn reward vừa nhận.'},
    {ask: 'Mở ván mới, giao cho luật tự động và chạy tới bước 200.', ok: st => st.end === 'truncated', say: 'Cờ truncated chỉ báo ta ngừng quay phim. Coi nó như terminated thì mục tiêu lệch từ 10 xuống 1.'}
  ],
  demo: [e => { for (let i = 0; i < 26; i++) { const [x, v, a, w] = e.st.s; e.press(a + .25 * w + .03 * x + .06 * v > 0 ? 'R' : 'L'); } }, e => { for (let i = 0; i < 40; i++) e.press('L'); }, e => { e.btn('new'); e.btn('auto'); e.btn('go'); e.tick(6); }]
};

}

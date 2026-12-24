{ const K = ANIM_V5.kit;
/* Học ở đâu thì được: vùng chờ, mở rộng hay dồn lại, entropy, thưởng rỗng, critic cầm đáp án. */
PLAY.coach = {
  t: 'Bài nào tự luyện, bài nào cần thầy?',
  hook: 'Sáu bài, cột càng cao thì mô hình càng hay làm đúng. Bấm vào một bài để dành cho nó một lượt. Tự luyện thì mô hình phải tự làm đúng mới học được. Thầy kèm thì có lời giải sẵn, nhưng thầy chỉ rảnh hai lượt.',
  P0: [.01, .03, .1, .3, .6, .95], N: 'ABCDEF',
  make: () => ({z: [.01, .03, .1, .3, .6, .95].map(p => Math.log(p / (1 - p))), left: 18, teach: 2, mode: 0, solo: 0, last: -1, d: 0}),
  tween: ['z'],
  p: z => 1 / (1 + Math.exp(-z)), mix: p => 1 - p ** 8 - (1 - p) ** 8,
  press(st, id) {
    const i = +id, p = this.p(st.z[i]); if (!st.left || (st.mode && !st.teach)) return;
    st.z[i] += st.mode ? 2.5 * (1 - p) : 5 * p * (1 - p); st.left--; if (st.mode) st.teach--; else if (!i) st.solo++;
    st.last = i; st.d = this.p(st.z[i]) - p; if (st.mode && !st.teach) st.mode = 0;
  },
  btn: [['mode', st => st.mode ? `Đang gọi thầy (còn ${st.teach})` : 'Đang tự luyện', st => { st.mode = st.teach ? 1 - st.mode : 0; }, st => st.teach > 0]],
  draw(st, h, zone) {
    const X = i => 22 + i * 61, Y = v => 176 - v * 140;
    return K.L(16, Y(.5), 384, Y(.5), 'l', {da: '4 4', w: 1.5}) + K.L(16, 176, 384, 176, 'd', {w: 1.5})
      + st.z.map((z, i) => { const p = this.p(z), m = this.mix(p); return K.R(X(i), 36, 50, 140, 's3', {r: 6}) + K.R(X(i), Y(p), 50, Math.max(1, 176 - Y(p)), p > .5 ? 'g' : 'b', {r: 4}) + K.L(X(i), Y(this.P0[i]), X(i) + 50, Y(this.P0[i]), 'd', {w: 2, da: '3 3'}) + K.T(X(i) + 25, 28, K.pc(p < .1 ? Math.round(p * 1000) / 1000 : Math.round(p * 100) / 100), {z: 14, w: 700}) + K.T(X(i) + 25, 195, 'bài ' + this.N[i], {z: 13, c: 'd'})
        + K.R(X(i), 212, 50, 10, 's3', {r: 4}) + K.R(X(i), 212, 50 * m, 10, 'p', {r: 4}) + K.T(X(i) + 25, 238, K.pc(Math.round(m * 100) / 100), {z: 13, c: 'p'}) + zone(i, X(i) - 2, 14, 54, 186, `Bài ${this.N[i]}, làm đúng ${K.pc(p)}`, {on: st.last === i}); }).join('')
      + K.T(200, 256, 'tím: khả năng một nhóm 8 câu có cả đúng lẫn sai', {z: 13, c: 'p'}) + K.T(200, 274, `còn ${st.left} lượt · thầy còn ${st.teach} lượt`, {z: 13, w: 700});
  },
  say(st) { return st.last < 0 ? 'Lượt tự luyện đẩy logit thêm $5\\,p(1-p)$. Lượt có thầy đẩy thêm $2{,}5\\,(1-p)$, thiếu hẳn thừa số $p$.' : `Lượt vừa rồi làm bài ${this.N[st.last]} đổi $${K.NM(100 * st.d, 1)}$ điểm phần trăm.${st.d < .01 ? ' Tiền sinh và chấm vẫn tốn y như mọi lượt khác.' : ''}`; },
  goals: [
    {ask: 'Chỉ dùng tự luyện, đưa bài D vượt $80\\%$.', ok: st => PLAY.coach.p(st.z[3]) > .8, say: 'Hai lượt là xong. Bài nằm giữa dốc có cả câu đúng lẫn câu sai để so, nên học nhanh nhất.'},
    {ask: 'Cho bài A tự luyện ba lượt.', ok: st => st.solo >= 3, say: 'Ba lượt mà gần như chưa nhúc nhích. Không có câu đúng nào thì không có gì để thưởng.'},
    {ask: 'Đưa cả sáu bài lên trên $50\\%$ trước khi hết lượt.', ok: st => st.z.every(z => PLAY.coach.p(z) > .5), say: 'Thầy chỉ kéo bài ra khỏi vùng chờ. Đoạn còn lại mô hình tự leo được, nên hai lượt quý ấy phải dành cho hai bài khó nhất.'}
  ],
  demo: [e => { e.press(3); e.press(3); }, e => K.seq(3).forEach(() => e.press(0)), e => { e.btn('mode'); e.press(0); e.press(1); K.seq(4).forEach(() => e.press(0)); K.seq(2).forEach(() => e.press(1)); K.seq(4).forEach(() => e.press(2)); }]
};
PLAY.nets = {
  t: 'Giỏi hơn khi thử một lần, kém hơn khi thử nhiều',
  hook: 'Sáu bài toán, vạch xám là xác suất làm đúng của mô hình gốc. Kéo sáu chấm cam để tự vẽ mô hình sau khi học. Hai đường bên phải cho biết: nếu được thử k lần, trung bình bao nhiêu bài có ít nhất một lần đúng.',
  B: [.9, .5, .2, .05, .006, .002],
  make: () => ({q: [.9, .5, .2, .05, .006, .002]}),
  at: (a, k) => K.sum(a.map(p => 1 - (1 - p) ** k)) / 6,
  drag: Object.fromEntries(K.seq(6, i => ['q' + i, (st, x, y) => { st.q[i] = Math.pow(10, K.clamp((40 - y) / 56, -3, -.01)); }])),
  draw(st, h) {
    const X = i => 58 + i * 25, Y = p => 40 - 56 * Math.log10(p), KX = j => 232 + j * 18.5, KY = v => 208 - 168 * v, ks = K.seq(9, j => 2 ** j), a = ks.map(k => this.at(this.B, k)), b = ks.map(k => this.at(st.q, k));
    return [[1, '100%'], [.1, '10%'], [.01, '1%'], [.001, '0,1%']].map(g => K.L(48, Y(g[0]), 196, Y(g[0]), 'l', {w: 1}) + K.T(42, Y(g[0]) + 4, g[1], {a: 'end', z: 12, c: 'd'})).join('')
      + st.q.map((q, i) => K.L(X(i), Y(this.B[i]), X(i), Y(q), q > this.B[i] * 1.02 ? 'g' : q < this.B[i] * .98 ? 'r' : 'l', {w: 5}) + K.L(X(i) - 9, Y(this.B[i]), X(i) + 9, Y(this.B[i]), 'd', {w: 4})).join('') + K.T(122, 233, 'sáu bài, từ dễ tới khó', {z: 13, c: 'd'})
      + K.L(228, 208, 386, 208, 'd', {w: 1.5}) + K.L(228, 40, 228, 208, 'd', {w: 1.5}) + K.P(a.map((v, j) => [KX(j), KY(v)]), 'd', {w: 3, da: '6 4'}) + K.P(b.map((v, j) => [KX(j), KY(v)]), 'o', {w: 4}) + [0, 4, 8].map(j => K.T(KX(j), 226, 'k=' + ks[j], {z: 12, c: 'd'})).join('') + K.T(306, 24, 'có ít nhất một lần đúng', {z: 13, c: 'd'})
      + K.T(200, 252, `k=1: gốc ${K.pc(Math.round(a[0] * 100) / 100)}, sau khi học ${K.pc(Math.round(b[0] * 100) / 100)}`, {z: 14, w: 700, c: b[0] >= a[0] ? 'g' : 'r'}) + K.T(200, 272, `k=256: gốc ${K.pc(Math.round(a[8] * 100) / 100)}, sau khi học ${K.pc(Math.round(b[8] * 100) / 100)}`, {z: 14, w: 700, c: b[8] >= a[8] - .005 ? 'g' : 'r'})
      + st.q.map((q, i) => h('q' + i, X(i), Y(q), {c: 'o', r: 7, hit: 13, label: 'Bài ' + (i + 1), val: K.pc(q)})).join('');
  },
  say(st) { const b = K.seq(9, j => this.at(st.q, 2 ** j) - this.at(this.B, 2 ** j)), c = b.findIndex((v, j) => j && v < -.005 && b[0] > .005); return c > 0 ? `Mô hình sau khi học thắng ở $k=1$, nhưng từ khoảng $k=${2 ** c}$ thì mô hình gốc vượt lên.` : b[8] > .03 ? 'Đường cam nằm trên cả ở $k$ lớn: có những bài trước đây gần như không bao giờ ra, giờ đã ra.' : 'Bài dễ quyết định đầu bên trái của đường cong. Bài hiếm khi làm được quyết định đầu bên phải.'; },
  goals: [
    {ask: 'Làm cho mô hình thử một lần giỏi hơn gốc ít nhất 10 điểm.', ok: st => PLAY.nets.at(st.q, 1) - PLAY.nets.at(PLAY.nets.B, 1) >= .1, say: 'Nâng những bài vốn đã làm được một nửa là lời nhất ở lần thử đầu tiên.'},
    {ask: 'Giữ mức lời ấy, nhưng làm nó thua gốc ít nhất 5 điểm khi thử 256 lần.', ok: st => PLAY.nets.at(st.q, 1) - PLAY.nets.at(PLAY.nets.B, 1) >= .1 && PLAY.nets.at(st.q, 256) - PLAY.nets.at(PLAY.nets.B, 256) <= -.05, say: 'Hai lối đi hiếm bị quên, pass@1 không hề hay biết. Chỉ đo một lần thử thì bạn không thấy cái mất này.'},
    {ask: 'Giờ làm mô hình hơn gốc từ 5 điểm trở lên ở $k=256$.', ok: st => PLAY.nets.at(st.q, 256) - PLAY.nets.at(PLAY.nets.B, 256) >= .05, say: 'Phải nâng đúng những bài gần như không bao giờ ra. Tự mình thì hiếm khi gặp lời giải để học, nên người ta nhờ teacher.'}
  ],
  demo: [e => { e.drag('q1', 0, 43); e.drag('q2', 0, 52); }, e => { e.drag('q4', 0, 208); e.drag('q5', 0, 208); }, e => { e.drag('q4', 0, 125); e.drag('q5', 0, 125); }]
};
PLAY.praise = {
  t: 'Khen ai thì entropy giảm?',
  hook: 'Năm cách trả lời, chỉ D là đúng. Bấm vào một cột để khen nó một lần, tức là cộng 0,8 vào logit của nó. Đường nét đứt là ngưỡng: khen cột nằm trên ngưỡng thì entropy giảm, khen cột nằm dưới thì entropy tăng.',
  make: () => ({z: [.5, .25, .12, .08, .05].map(Math.log), hist: [], up: 0, last: -1}),
  tween: ['z'],
  p: st => K.soft(st.z), H: p => -K.sum(p.map(v => v > 0 ? v * Math.log(v) : 0)),
  press(st, id) { const a = this.H(this.p(st)); if (!st.hist.length) st.hist.push(a); st.z[+id] += .8; const b = this.H(this.p(st)); st.up = b > a ? st.up + 1 : 0; st.last = b - a; st.hist.push(b); if (st.hist.length > 16) st.hist.shift(); },
  draw(st, h, zone) {
    const p = this.p(st), H = this.H(p), X = i => 22 + i * 44, Y = v => 206 - v * 170, th = Math.exp(-H), hs = st.hist.length ? st.hist : [H], HX = i => 262 + i * 8, HY = v => 206 - v * 100;
    return K.L(16, 206, 240, 206, 'd', {w: 1.5}) + p.map((v, i) => K.R(X(i), 36, 36, 170, 's3', {r: 5}) + K.R(X(i), Y(v), 36, Math.max(1, 206 - Y(v)), i === 3 ? 'g' : 'b', {r: 4}) + K.T(X(i) + 18, 226, 'ABCDE'[i], {w: 700, c: i === 3 ? 'g' : 't'}) + K.T(X(i) + 18, 244, K.pc(Math.round(v * 100) / 100), {z: 12, c: 'd'}) + zone(i, X(i) - 2, 34, 40, 214, `Khen cách ${'ABCDE'[i]}, đang ${K.pc(v)}`)).join('')
      + K.L(16, Y(th), 240, Y(th), 'o', {da: '6 4', w: 2.5}) + K.T(128, 24, 'xác suất · nét đứt là ngưỡng', {z: 13, c: 'd'})
      + K.T(320, 24, 'entropy', {z: 13, c: 'd'}) + K.L(256, 206, 388, 206, 'd', {w: 1.5}) + K.L(256, HY(Math.log(5)), 388, HY(Math.log(5)), 'l', {da: '3 4', w: 1.5}) + (hs.length > 1 ? K.P(hs.map((v, i) => [HX(i), HY(v)]), 'p', {w: 3}) : '') + K.C(HX(hs.length - 1), HY(hs[hs.length - 1]), 5, 'p')
      + K.T(320, 230, K.N(H), {w: 700, z: 20, c: 'p'}) + K.T(200, 270, st.hist.length ? `lần khen vừa rồi: entropy ${st.last > 0 ? 'tăng' : 'giảm'} ${K.N(Math.abs(st.last))}` : 'chưa khen lần nào', {w: 700, c: !st.hist.length ? 'd' : st.last > 0 ? 'g' : 'r'});
  },
  say(st) { const p = this.p(st), th = Math.exp(-this.H(p)); return `Ngưỡng đang là $e^{-H}=${K.NM(th)}$. ${p[3] > th ? 'D đã vượt ngưỡng, nên khen tiếp D cũng làm entropy giảm.' : `D mới có $${K.NM(p[3])}$, nên khen D làm phân phối dàn ra.`}`; },
  goals: [
    {ask: 'Khen cho entropy tụt xuống dưới $0{,}8$.', ok: st => PLAY.praise.H(PLAY.praise.p(st)) < .8, say: 'Vài lần khen cột cao nhất là đủ. Mô hình trông tự tin hẳn lên, mà A thì vẫn là câu sai.'},
    {ask: 'Khen ba lần liên tiếp mà lần nào entropy cũng tăng.', ok: st => st.up >= 3, say: 'Khen token hiếm thì phân phối dàn ra. Hiệp phương sai giữa log xác suất và mức đẩy lúc này là số âm.'},
    {ask: 'Đưa D lên trên $70\\%$.', ok: st => PLAY.praise.p(st)[3] > .7, say: 'Entropy lên rồi lại xuống. Giảm entropy vì đã tìm ra câu đúng và giảm vì khen nhầm cho ra cùng một con số.'}
  ],
  demo: [e => K.seq(3).forEach(() => e.press(0)), e => K.seq(3).forEach(() => e.press(3)), e => K.seq(5).forEach(() => e.press(3))]
};
PLAY.shuffle = {
  t: 'Phát bốn ngôi sao: mô hình học được gì?',
  hook: 'Tám câu trả lời, bốn câu đúng (viền xanh), bốn câu có viết code (nhãn code). Mỗi lượt có đúng bốn ngôi sao. Bấm hai câu để đổi chỗ phần thưởng của chúng, rồi xem hai thanh tín hiệu bên dưới.',
  code: [1, 1, 1, 0, 1, 0, 0, 0],
  make: () => ({s: [1, 1, 1, 1, 0, 0, 0, 0], pick: -1, n: 0, a: 0, b: 0}),
  sig(st) { return [K.sum(st.s.slice(0, 4)) / 8 - .25, K.sum(st.s.map((v, i) => v * this.code[i])) / 8 - .25]; },
  press(st, id) { const i = +id; if (st.pick < 0) { st.pick = i; return; } [st.s[i], st.s[st.pick]] = [st.s[st.pick], st.s[i]]; st.pick = -1; },
  btn: [['rnd', 'Phát sao ngẫu nhiên', st => { const r = K.rng(311 + 17 * st.n), a = K.seq(8, i => [r(), i]).sort((x, y) => x[0] - y[0]); st.s = st.s.map(() => 0); a.slice(0, 4).forEach(v => { st.s[v[1]] = 1; }); st.pick = -1; const g = PLAY.shuffle.sig(st); st.n++; st.a += g[0]; st.b += g[1]; }]],
  draw(st, h, zone) {
    const g = this.sig(st), bar = (y, n, v, avg) => K.T(134, y + 5, n, {a: 'end', z: 13, c: 'd'}) + K.R(142, y - 9, 200, 18, 's3', {r: 5}) + K.R(v < 0 ? 242 + 400 * v : 242, y - 9, Math.abs(v) * 400, 18, v < 0 ? 'r' : 'g', {r: 3}) + K.L(242, y - 13, 242, y + 13, 't', {w: 2}) + (st.n ? K.C(242 + 400 * avg / st.n, y, 5, 'o') : '') + K.T(386, y + 5, (v > 0 ? '+' : '') + K.N(v, 3), {a: 'end', z: 13, w: 700});
    return st.s.map((v, i) => { const x = 16 + (i % 4) * 94, y = 12 + Math.floor(i / 4) * 78, ok = i < 4; return K.R(x, y, 86, 68, st.pick === i ? 's3' : 's2', {r: 9, s: st.pick === i ? 'o' : ok ? 'g' : 'l', sw: st.pick === i ? 4 : 2.5}) + K.T(x + 43, y + 28, v ? '★' : '·', {z: 22, c: v ? 'o' : 'd'}) + K.T(x + 43, y + 54, (ok ? 'đúng' : 'sai') + (this.code[i] ? ' · code' : ''), {z: 13, c: ok ? 'g' : 'd'}) + zone(i, x, y, 86, 68, `Câu ${i + 1}, ${ok ? 'đúng' : 'sai'}${this.code[i] ? ', có code' : ''}, ${v ? 'được thưởng' : 'không thưởng'}`, {on: st.pick === i}); }).join('')
      + bar(190, 'kéo về câu đúng', g[0], st.a) + bar(226, 'kéo về viết code', g[1], st.b) + K.T(200, 268, st.n ? `chấm cam: trung bình ${st.n} lần phát ngẫu nhiên` : 'luôn phát đủ 4 trên 8 sao', {z: 13, c: 'd'});
  },
  say(st) { const g = this.sig(st); return st.pick >= 0 ? 'Bấm thêm một câu nữa để đổi phần thưởng.' : Math.abs(g[0]) < 1e-9 && g[1] > .05 ? 'Phần thưởng không biết câu nào đúng, nhưng lại đang khen thói quen viết code.' : Math.abs(g[0]) < 1e-9 ? 'Một nửa số sao rơi vào câu đúng, một nửa rơi vào câu sai. Với chuyện đúng sai, bốn ngôi sao này không nói gì.' : `Tín hiệu là hiệp phương sai giữa phần thưởng và nhãn. Với câu đúng, nó đang là $${K.NM(g[0], 3)}$.`; },
  goals: [
    {ask: 'Vẫn phát đủ bốn sao, nhưng làm tín hiệu kéo về câu đúng bằng 0.', ok: st => Math.abs(PLAY.shuffle.sig(st)[0]) < 1e-9, say: 'Tỉ lệ được thưởng vẫn là 50%. Nhìn đồ thị phần thưởng thì không phân biệt được với lúc đầu.'},
    {ask: 'Giữ tín hiệu ấy bằng 0, mà vẫn kéo mô hình về phía viết code.', ok: st => { const g = PLAY.shuffle.sig(st); return Math.abs(g[0]) < 1e-9 && g[1] > .1; }, say: 'Thưởng không biết đúng sai vẫn dạy được một thói quen. Nếu thói quen đó vốn hay ra kết quả đúng, điểm sẽ tăng, và bạn dễ khen nhầm công thức.'},
    {ask: 'Phát sao ngẫu nhiên ít nhất tám lần, rồi nhìn hai chấm cam.', ok: st => st.n >= 8, say: 'Từng lần thì lệch bên này bên kia, tính trung bình thì về gần 0. Vậy khi thưởng ngẫu nhiên mà điểm vẫn tăng, hãy đi tìm chỗ thông tin rò vào.'}
  ],
  demo: [e => { e.press(2); e.press(5); e.press(3); e.press(6); }, e => { e.press(5); e.press(4); }, e => K.seq(8).forEach(() => e.btn('rnd'))]
};
PLAY.oracle = {
  t: 'Bạn làm critic: đọc bài viết dở mà đoán',
  hook: 'Sáu phép cộng, mô hình đang viết dở kết quả, còn thiếu chữ số cuối. Kéo chấm ở mỗi dòng: bên trái là chắc sai, bên phải là chắc đúng. Chốt xong thì lộ kết quả. Đáp án chỉ bạn được xem, mô hình thì không.',
  make: () => ({n: 0, v: K.seq(6, () => .5), key: false, rev: false, used: false}),
  rows(n) {
    for (let s = 0; ; s++) {
      const r = K.rng(4001 + 97 * n + 13 * s), a = K.seq(6, () => { const x = 120 + Math.floor(r() * 360), y = 120 + Math.floor(r() * 360), c = Math.floor((x + y) / 10), bad = r() < .5; return {x, y, sum: x + y, pre: bad ? c + (r() < .5 ? 1 : -1) : c, ok: bad ? 0 : 1}; }), k = K.sum(a.map(o => o.ok));
      if (k === 3) { if (n % 3 === 2) { const o = a.find(q => q.ok); o.ok = 0; o.slip = 1; } return a; }
    }
  },
  ev(st) { const R = this.rows(st.n).map(o => o.ok), va = x => { const m = K.sum(x) / 6; return K.sum(x.map(v => (v - m) ** 2)) / 6; }; return 1 - va(R.map((v, i) => v - st.v[i])) / va(R); },
  drag: Object.fromEntries(K.seq(6, i => ['v' + i, (st, x) => { if (!st.rev) st.v[i] = Math.round(K.clamp((x - 206) / 120, 0, 1) * 20) / 20; }])),
  btn: [['key', st => st.key ? 'Cất đáp án' : 'Cho critic xem đáp án', st => { st.key = !st.key; if (st.key && !st.rev) st.used = true; }], ['rev', 'Chốt, lộ kết quả', st => { st.rev = true; }, st => !st.rev], ['new', 'Bộ đề mới', st => { Object.assign(st, PLAY.oracle.make(), {n: st.n + 1, key: st.key, used: st.key}); }, st => st.rev]],
  draw(st, h) {
    const a = this.rows(st.n), e = this.ev(st), Y = i => 42 + i * 32;
    return K.T(90, 20, 'mô hình đang viết', {z: 13, c: 'd'}) + K.T(206, 20, 'sai', {z: 13, c: 'r'}) + K.T(326, 20, 'đúng', {z: 13, c: 'g'})
      + a.map((o, i) => K.T(16, Y(i) + 5, `${o.x} + ${o.y} = ${o.pre}${st.rev ? o.slip ? (o.sum + 1) % 10 : o.sum % 10 : '▢'}`, {a: 'start', z: 14}) + (st.key ? K.T(160, Y(i) + 5, o.sum, {z: 13, c: 'p', w: 700}) : '') + K.L(206, Y(i), 326, Y(i), 'l', {w: 4}) + (st.rev ? K.T(372, Y(i) + 5, o.ok ? 'đúng' : 'sai', {z: 13, w: 700, c: o.ok ? 'g' : 'r'}) : '')).join('')
      + K.T(200, 238, st.rev ? 'phần dao động mà bạn giải thích được' : 'chưa chốt', {z: 13, c: 'd'}) + K.T(200, 264, st.rev ? 'EV = ' + K.N(e) : 'EV = ?', {w: 700, z: 19, c: !st.rev ? 'd' : e >= .5 ? 'g' : e > 0 ? 'o' : 'r'})
      + a.map((o, i) => h('v' + i, 206 + 120 * st.v[i], Y(i), {c: 'p', r: 8, hit: 15, label: 'Lời đoán dòng ' + (i + 1), val: K.pc(st.v[i]) + ' là đúng'})).join('');
  },
  say(st) { const e = st.rev ? this.ev(st) : 0; return !st.rev ? st.key ? 'Số tím là kết quả đúng. Giờ bạn chỉ còn phải so chữ số, không phải cộng nữa.' : 'Muốn đoán đúng, bạn phải tự cộng. Critic thường cũng ở vào cảnh này: gần như phải tự giải bài.' : e < 0 ? 'Dưới 0 nghĩa là đoán bừa một con số chung cho mọi dòng còn hơn nghe critic này.' : e < .05 ? 'Mọi dòng một lời đoán như nhau thì không giải thích được gì.' : `Lời đoán của bạn giải thích được $${K.NM(100 * e, 0)}\\%$ dao động của kết quả.${st.n % 3 === 2 ? ' Có một dòng viết đúng tới đó rồi mới trượt ở chữ số cuối, xem đáp án cũng không lường được.' : ''}`; },
  goals: [
    {ask: 'Không xem đáp án. Tự nhẩm, kéo sáu lời đoán rồi chốt để có EV trên $0{,}3$.', ok: st => st.rev && !st.used && PLAY.oracle.ev(st) > .3, say: 'Nhẩm hàng chục của sáu phép cộng cũng mất công đấy. Critic phải làm việc ấy ở mọi token.'},
    {ask: 'Sang bộ đề mới, cho critic xem đáp án, và đạt EV từ $0{,}5$.', ok: st => st.rev && st.used && st.n >= 1 && PLAY.oracle.ev(st) >= .5, say: 'Cùng một người đoán mà việc dễ hẳn đi. Mô hình viết bài thì vẫn không thấy số tím, nên nó không học lệch.'},
    {ask: 'Giờ làm một critic có hại: đoán sao cho EV xuống dưới 0.', ok: st => st.rev && PLAY.oracle.ev(st) < -.01, say: 'Tự tin ngược còn tệ hơn không có critic. Trước khi dùng critic làm mốc, hãy nhìn EV của nó.'}
  ],
  demo: [e => { PLAY.oracle.rows(0).forEach((o, i) => e.drag('v' + i, o.ok ? 314 : 218, 0)); e.btn('rev'); }, e => { e.btn('new'); e.btn('key'); PLAY.oracle.rows(1).forEach((o, i) => e.drag('v' + i, o.ok ? 326 : 206, 0)); e.btn('rev'); }, e => { e.btn('new'); PLAY.oracle.rows(2).forEach((o, i) => e.drag('v' + i, o.ok ? 206 : 326, 0)); e.btn('rev'); }]
};

}

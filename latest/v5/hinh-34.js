{ const K = ANIM_V5.kit;
/* Chia ngân sách cho nhóm, ghép xác suất, hỏi teacher, trộn teacher, chấm đúng ô. */
PLAY.groupsplit = {
  t: 'Chia 48 lượt sinh thành nhóm',
  hook: 'Bạn chỉ đủ tiền sinh 48 câu. Kéo $G$ để chọn mỗi đề có mấy câu, kéo độ dễ của đề. Nhóm viền xanh có cả câu đúng lẫn câu sai nên GRPO học được. Nhóm xám thì không.',
  sizes: [2, 3, 4, 6, 12],
  make: () => ({g: 2, p: .3, k: 0}),
  drag: {
    g: (st, x) => { st.g = Math.round(K.clamp((x - 60) / 22, 0, 4)); },
    p: (st, x) => { st.p = Math.round(K.clamp((x - 236) / 110, .05, .95) * 20) / 20; }
  },
  btn: [['new', 'Sinh mẻ khác', st => { st.k++; }]],
  info(st) { const G = this.sizes[st.g], r = K.rng(911 + 5573 * st.k), v = K.seq(48, () => (r(), r() < st.p)), n = 48 / G, mixed = K.seq(n, j => { const s = K.sum(v.slice(j * G, j * G + G).map(Number)); return s > 0 && s < G; }), a = 1 - st.p ** G - (1 - st.p) ** G; return {G, v, n, mixed, a, live: mixed.filter(Boolean).length}; },
  draw(st, h) {
    const d = this.info(st), X = i => 32 + (i % 12) * 28, Y = i => 18 + Math.floor(i / 12) * 38;
    return K.seq(d.n, j => K.R(X(j * d.G) + 1, Y(j * d.G) - 1, 28 * d.G - 5, 32, 's3', {r: 8, s: d.mixed[j] ? 'g' : 'l', sw: d.mixed[j] ? 2.5 : 1.5})).join('') + d.v.map((v, i) => K.C(X(i) + 12.5, Y(i) + 15, 7.5, v ? 'g' : 's2', {s: v ? 'g' : 'd', sw: 2})).join('')
      + K.T(200, 188, `${d.live} trong ${d.n} nhóm dùng được`, {w: 700, z: 16}) + K.T(200, 208, `một nhóm: ${K.pc(Math.round(d.a * 1000) / 1000)} · trông đợi ${K.N(d.a * d.n, 1)} nhóm`, {z: 13, c: 'd'})
      + K.L(60, 240, 148, 240, 'l', {w: 4}) + this.sizes.map((g, i) => K.T(60 + i * 22, 266, String(g), {z: 12, c: i === st.g ? 't' : 'd', w: i === st.g ? 700 : 400})).join('') + K.T(24, 245, 'G', {a: 'start', w: 700}) + K.L(236, 240, 346, 240, 'l', {w: 4}) + K.T(291, 266, 'tỉ lệ làm đúng', {z: 12, c: 'd'}) + K.T(388, 245, K.pc(st.p), {a: 'end', z: 13, w: 700})
      + h('g', 60 + st.g * 22, 240, {c: 'o', r: 9, label: 'Số câu mỗi nhóm', val: String(d.G)}) + h('p', 236 + st.p * 110, 240, {c: 'p', r: 9, label: 'Tỉ lệ làm đúng của đề', val: K.pc(st.p)});
  },
  say(st) { const d = this.info(st); return `$G=${d.G}$: xác suất một nhóm có đủ đúng lẫn sai là $1-p^G-(1-p)^G=${K.NM(d.a)}$, và bạn ghé được $${d.n}$ đề.`; },
  goals: [
    {ask: 'Có ít nhất 11 nhóm dùng được trong một mẻ.', ok: st => PLAY.groupsplit.info(st).live >= 11, say: 'Đề vừa sức và nhóm nhỏ: rất nhiều đề, mỗi đề như một lần tung đồng xu xem có tín hiệu không.'},
    {ask: 'Đề khó, tỉ lệ đúng từ 10% trở xuống. Chọn $G$ để mỗi nhóm có hơn 60% cơ hội dùng được.', ok: st => st.p <= .1 && PLAY.groupsplit.info(st).a > .6, say: 'Phải dồn 12 câu cho một đề. Từng đề chắc ăn hơn, nhưng cả mẻ chỉ còn 4 đề.'},
    {ask: 'Vẫn đề khó như vậy. Tìm $G$ cho số nhóm dùng được trông đợi cao nhất.', ok: st => st.p <= .1 && st.g <= 1, say: 'Nhóm nhỏ. $G$ bằng 2 hay 3 cho đúng cùng một con số. Hai câu hỏi “mỗi đề có chắc không” và “cả mẻ được bao nhiêu đề” kéo bạn về hai phía, nên báo cáo phải ghi cả hai.'}
  ],
  demo: [e => { e.drag('p', 236 + 55, 0); for (let i = 0; i < 30 && PLAY.groupsplit.info(e.st).live < 11; i++) e.btn('new'); }, e => { e.drag('p', 236 + 11, 0); e.drag('g', 148, 0); }, e => { e.drag('g', 60, 0); }]
};
PLAY.ratiopick = {
  t: 'Ghép tỉ số cho đúng vai',
  hook: 'Bốn mô hình cùng chấm một token và cho bốn xác suất khác nhau. Bấm vào thẻ để đặt nó vào ô trống kế tiếp: tử một, mẫu một, tử hai, mẫu hai. Bấm vào ô đã đầy để lấy thẻ ra.',
  c: [['máy sinh', 'b', .2, 'b'], ['mốc cũ', 'o', .25, 'p'], ['đang học', 'p', .3, 'o'], ['teacher', 'q', .45, 'g']],
  make: () => ({s: [-1, -1, -1, -1]}),
  press(st, id) { if (id[0] === 's') st.s[+id[1]] = -1; else { const k = st.s.indexOf(-1); if (k >= 0) st.s[k] = +id[1]; } },
  btn: [['clear', 'Lấy hết thẻ ra', st => { st.s = [-1, -1, -1, -1]; }, st => st.s.some(x => x >= 0)]],
  key(st, k) { const [a, b] = [st.s[2 * k], st.s[2 * k + 1]]; return a < 0 || b < 0 ? '' : this.c[a][1] + '/' + this.c[b][1]; },
  mean: {'o/b': 'lệch giữa hai máy, có trước khi học', 'p/o': 'mô hình đã học được bao nhiêu, chỗ PPO đặt phép cắt', 'p/b': 'cả hai chuyện gộp làm một', 'q/p': 'teacher thích token này hơn student bao nhiêu, log của nó là tín hiệu OPD', 'b/o': 'tỉ số lộn ngược, sửa sai theo chiều sai', 'o/p': 'tỉ số lộn ngược', 'b/p': 'tỉ số lộn ngược', 'p/q': 'log của nó là một số hạng của reverse KL'},
  draw(st, h, zone) {
    const val = k => { const a = st.s[2 * k], b = st.s[2 * k + 1]; return a < 0 || b < 0 ? null : this.c[a][2] / this.c[b][2]; }, v = [val(0), val(1)], all = v[0] !== null && v[1] !== null ? v[0] * v[1] : v[0];
    const slot = (i, x, y) => { const c = st.s[i]; return K.R(x, y, 100, 36, c < 0 ? 's2' : 's3', {r: 8, s: c < 0 ? 'l' : this.c[c][3], sw: 2.5, da: c < 0 ? '5 4' : ''}) + K.T(x + 50, y + 23, c < 0 ? ['tử 1', 'mẫu 1', 'tử 2', 'mẫu 2'][i] : `${this.c[c][0]} ${K.N(this.c[c][2])}`, {z: 13, w: c < 0 ? 400 : 700, c: c < 0 ? 'd' : 't'}) + zone('s' + i, x, y, 100, 36, c < 0 ? 'Ô trống' : `Lấy thẻ ${this.c[c][0]} ra`); };
    return this.c.map((c, i) => K.R(14 + i * 94, 16, 88, 62, 's3', {r: 10, s: c[3], sw: 2.5}) + K.T(58 + i * 94, 40, c[0], {z: 13}) + K.T(58 + i * 94, 63, K.N(c[2]), {z: 17, w: 700, c: c[3]}) + zone('c' + i, 14 + i * 94, 16, 88, 62, `Thẻ ${c[0]}, xác suất ${K.N(c[2])}`)).join('')
      + slot(0, 24, 112) + slot(1, 24, 164) + slot(2, 160, 112) + slot(3, 160, 164) + K.L(20, 156, 128, 156, 't', {w: 2.5}) + K.L(156, 156, 264, 156, 't', {w: 2.5}) + K.T(142, 162, '×', {z: 18, w: 700}) + K.T(282, 162, '=', {z: 18, w: 700}) + K.T(338, 164, all === null ? '?' : K.N(all, 3), {z: 24, w: 700, c: all === null ? 'd' : 'g'})
      + [0, 1].map(k => K.T(74 + k * 136, 226, v[k] === null ? '' : 'bằng ' + K.N(v[k], 3), {z: 13, c: 'd'})).join('');
  },
  say(st) { const k = [0, 1].map(i => this.key(st, i)).filter(Boolean); return k.length ? k.map((x, i) => `${k.length > 1 ? (i ? 'Phân số hai: ' : 'Phân số một: ') : 'Phân số này: '}${this.mean[x] || (x[0] === x[2] ? 'một mô hình chia cho chính nó, luôn bằng 1' : 'hiếm khi cần tới trong một lần cập nhật')}.`).join(' ') : 'Mỗi xác suất là của một mô hình. Hỏi “chia ai cho ai” trước, rồi mới tính.'; },
  goals: [
    {ask: 'Chỉ dùng phân số một: ghép tỉ số đo độ lệch giữa máy huấn luyện và máy sinh, khi chưa học gì.', ok: st => PLAY.ratiopick.key(st, 0) === 'o/b' && st.s[2] < 0 && st.s[3] < 0, say: 'Mốc cũ chia cho máy sinh, bằng 1,25. Đây là phần IcePop và các cách sửa lệch nhìn vào.'},
    {ask: 'Lấy thẻ ra, rồi ghép tỉ số mà phép cắt của PPO cần: đã học đi được bao xa.', ok: st => PLAY.ratiopick.key(st, 0) === 'p/o' && st.s[2] < 0 && st.s[3] < 0, say: 'Đang học chia cho mốc cũ, bằng 1,2. Lệch giữa hai máy không lẫn vào đây, nên phép cắt chỉ phạt việc học.'},
    {ask: 'Dùng cả hai phân số để ra tỉ số “đang học chia cho máy sinh” bằng $1{,}5$, mà vẫn tách được hai chuyện trên.', ok: st => [PLAY.ratiopick.key(st, 0), PLAY.ratiopick.key(st, 1)].sort().join() === 'o/b,p/o', say: 'Mốc cũ triệt tiêu và 1,2 nhân 1,25 bằng 1,5. Tách ra như vậy, bạn cắt được phần học mà không đụng tới phần sửa lệch.'}
  ],
  demo: [e => { e.press('c1'); e.press('c0'); }, e => { e.btn('clear'); e.press('c2'); e.press('c1'); }, e => { e.press('c1'); e.press('c0'); }]
};
PLAY.askteacher = {
  t: 'Đoán phân phối của teacher',
  hook: 'Teacher giấu phân phối trên bốn token. Xin từng token như gọi một API chỉ trả chữ, rồi kéo bốn cột cho giống điều bạn đoán. Bấm nộp bài để lật kết quả.',
  qs: [[.45, .28, .18, .09], [.08, .5, .12, .3], [.3, .06, .4, .24]],
  make: () => ({k: 0, c: [0, 0, 0, 0], p: [.25, .25, .25, .25], soft: false, sub: false}),
  tween: ['p', 'c'],
  step: 5,
  drag: Object.fromEntries([0, 1, 2, 3].map(i => ['p' + i, (st, x, y) => { if (st.sub) return; const v = K.clamp((190 - y) / 230, .01, .94), rest = 1 - st.p[i]; st.p = st.p.map((q, j) => j === i ? v : q / rest * (1 - v)); }])),
  kl(st) { return K.sum(this.qs[st.k].map((q, i) => q * Math.log(q / Math.max(1e-6, st.p[i])))); },
  btn: [
    ['ask', 'Xin 5 token', st => { const n = K.sum(st.c), r = K.rng(77 + 919 * st.k + 131 * n), q = PLAY.askteacher.qs[st.k]; r(); for (let j = 0; j < 5; j++) { let u = r(), i = 0; while (i < 3 && u > q[i]) u -= q[i++]; st.c[i]++; } }, st => !st.sub && K.sum(st.c) < 100],
    ['soft', 'Xin nhãn mềm', st => { st.soft = true; }, st => !st.sub && !st.soft],
    ['sub', 'Nộp bài', st => { st.sub = true; }, st => !st.sub],
    ['next', 'Teacher khác', st => { Object.assign(st, PLAY.askteacher.make(), {k: (st.k + 1) % 3}); }]
  ],
  draw(st, h) {
    const X = i => 64 + i * 90, Y = p => 190 - 230 * p, n = K.sum(st.c), q = this.qs[st.k], show = st.soft || st.sub;
    return K.L(20, 190, 380, 190, 'd', {w: 1.5}) + st.p.map((p, i) => K.R(X(i) - 28, Y(p), 34, 230 * p, 'o', {r: 4, o: .85}) + (n > .5 ? K.R(X(i) + 10, Y(st.c[i] / n), 18, 230 * st.c[i] / n, 'b', {r: 3}) : '') + (show ? K.L(X(i) - 34, Y(q[i]), X(i) + 34, Y(q[i]), 'g', {w: 3, da: '6 4'}) : '') + K.T(X(i), 210, 'token ' + 'ABCD'[i], {z: 13}) + K.T(X(i), 228, n > .5 ? `thấy ${K.N(st.c[i], 0)}` : '', {z: 12, c: 'b'})).join('')
      + K.T(20, 20, 'cam: bạn đoán', {a: 'start', z: 13, c: 'o'}) + K.T(134, 20, 'xanh dương: đã thấy', {a: 'start', z: 13, c: 'b'}) + (show ? K.T(380, 20, 'vạch: teacher', {a: 'end', z: 13, c: 'g'}) : '') + K.T(200, 262, st.sub ? `KL(teacher, bạn) = ${K.N(this.kl(st), 3)}` : `đã xin ${K.N(n, 0)} token${st.soft ? ' và một nhãn mềm' : ''}`, {w: 700, z: 16, c: st.sub ? this.kl(st) < .1 ? 'g' : 'r' : 't'})
      + st.p.map((p, i) => h('p' + i, X(i) - 11, Y(p), {c: 'o', r: 9, label: 'Xác suất bạn đoán cho token ' + 'ABCD'[i], val: K.pc(p)})).join('');
  },
  say(st) { const n = K.sum(st.c); return st.sub ? this.kl(st) < .02 ? 'Gần như trùng khít.' : `Bạn còn cách teacher $${K.NM(this.kl(st), 3)}$ nat. Bấm “Teacher khác” để thử lại.` : st.soft ? 'Vạch xanh là toàn bộ phân phối tại vị trí này. Kéo bốn cột cam về đúng vạch.' : n ? `Mới có $${n}$ token, tỉ lệ bạn thấy còn lệch cỡ $${K.NM(50 / Math.sqrt(n), 0)}$ điểm phần trăm là chuyện thường.` : 'Bạn chưa biết gì, nên chia đều là lựa chọn hợp lý.'; },
  goals: [
    {ask: 'Xin ít nhất 10 token để xem teacher hay chọn gì.', ok: st => K.sum(st.c) >= 10, say: 'Mỗi token là một nhãn cứng: nó nói teacher đã chọn gì lần này, không nói teacher do dự ra sao.'},
    {ask: 'Không dùng nhãn mềm, nộp một phỏng đoán có KL dưới $0{,}05$.', ok: st => st.sub && !st.soft && PLAY.askteacher.kl(st) < .05, say: 'Được, nhưng phải xin nhiều token rồi để ý tỉ lệ. Trung bình của các nhãn cứng chính là nhãn mềm, chỉ là tới chậm.'},
    {ask: 'Sang teacher khác. Không xin token nào mà vẫn nộp được KL dưới $0{,}01$.', ok: st => st.sub && K.sum(st.c) === 0 && PLAY.askteacher.kl(st) < .01, say: 'Một nhãn mềm bằng hàng trăm nhãn cứng tại cùng một chỗ. Khi teacher cho xem logit, đừng chỉ lấy chữ.'}
  ],
  demo: [e => { e.btn('ask'); e.btn('ask'); }, e => { K.seq(12).forEach(() => e.btn('ask')); K.seq(8).forEach(() => PLAY.askteacher.qs[0].forEach((q, i) => e.drag('p' + i, 0, 190 - 230 * q))); e.btn('sub'); }, e => { e.btn('next'); e.btn('soft'); K.seq(8).forEach(() => PLAY.askteacher.qs[1].forEach((q, i) => e.drag('p' + i, 0, 190 - 230 * q))); e.btn('sub'); }]
};
PLAY.simplex = {
  t: 'Hai teacher, hai cái đáy',
  hook: 'Mỗi điểm trong tam giác là một cách chia xác suất cho ba token A, B, C. Độ cao của tấm lụa là loss tại chỗ ấy. Kéo quả bóng cam để tìm chỗ student ít tốn loss nhất, theo từng cách trộn. Hai chấm T1 và T2 cũng kéo được.',
  V: [[-1.9, -1.2], [1.9, -1.2], [0, 1.75]],
  xy(p) { return [0, 1].map(d => K.sum(p.map((v, i) => v * this.V[i][d]))); },
  inv(x, y) { const [a, b, c] = this.V, D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); let p = [((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / D, ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / D]; p.push(1 - p[0] - p[1]); p = p.map(v => Math.max(.01, v)); const s = K.sum(p); return p.map(v => v / s); },
  make: () => ({a: [.85, .01, .14], b: [.01, .85, .14], s: [.2, .2, .6], r: 0}),
  tween: ['r'],
  drag: { a: (st, p) => { st.a = PLAY.simplex.inv(p[0], p[1]); }, b: (st, p) => { st.b = PLAY.simplex.inv(p[0], p[1]); }, s: (st, p) => { st.s = PLAY.simplex.inv(p[0], p[1]); } },
  btn: [['side', st => st.r ? 'Xem mặt loss trộn forward KL' : 'Xem mặt loss trộn reverse KL', st => { st.r = st.r ? 0 : 1; }]],
  kl: (p, q) => K.sum(p.map((v, i) => v * Math.log(v / q[i]))),
  info(st) { const m = st.a.map((v, i) => (v + st.b[i]) / 2), g0 = st.a.map((v, i) => Math.sqrt(v * st.b[i])), z = K.sum(g0), g = g0.map(v => v / z); return {m, g, ff: (this.kl(st.a, m) + this.kl(st.b, m)) / 2, rf: -Math.log(z), fx: this.kl(m, st.s), rx: this.kl(st.s, g)}; },
  view: {at: [0, .1, .68], span: 5.35, yaw: -14, pitch: 42, floor: -.02},
  world(st, w) {
    const d = this.info(st), H = .8, hi = z => H * Math.min(3.2, z), over = K.mix(d.fx, d.rx, st.r), low = hi(K.mix(d.ff, d.rf, st.r)), loss = p => hi(K.mix(d.ff + this.kl(d.m, p), d.rf + this.kl(p, d.g), st.r)), at = (p, z = 0) => [...this.xy(p), z], E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], mesh = z => (a, b) => { const p = [(1 - b) * (1 - a), (1 - b) * a, b].map(v => .01 + .97 * v); return at(p, z(p)); };
    w.skin(mesh(() => 0), {n: [1, 1], wire: 0, c: 's3', o: .9}); w.line([...E, E[0]].map(p => at(p, .01)), 'd', {r: .016});
    E.forEach((p, i) => w.text(at(p), 'ABC'[i], {w: 700, z: 16, dy: i < 2 ? 15 : -19, dx: i === 2 ? -14 : 0}));
    if (low > .03) w.skin(mesh(() => low), {n: [1, 1], wire: 0, c: 'd', o: .2}); // mức sàn: không student nào xuống thấp hơn
    w.skin(mesh(loss), {n: [34, 26], c: 'g', c2: 'r', lo: low, hi: low + 1.5, o: .5, wire: 2});
    const s = at(st.s, loss(st.s)), pa = at(st.a, .06), pb = at(st.b, .06), done = over < .01;
    w.rod([s[0], s[1], 0], [s[0], s[1], low], .035, 'd', {tip: `Sàn $${K.NM(K.mix(d.ff, d.rf, st.r))}$: do hai teacher bất đồng, student không hạ được`}); if (!done) w.rod([s[0], s[1], low], s, .05, 'r', {tip: `Còn hạ được $${K.NM(over)}$`});
    w.dash(pa, pb, 'd', {r: .012}); w.grip('a', pa, {r: .12, c: 'b', label: 'Teacher một', val: st.a.map(v => K.pc(v)).join(', ')}); w.grip('b', pb, {r: .12, c: 'p', label: 'Teacher hai', val: st.b.map(v => K.pc(v)).join(', ')}); w.grip('s', w.add(s, [0, 0, .1]), {r: .14, c: 'o', label: 'Student', val: st.s.map(v => K.pc(v)).join(', ')});
    const out = pa[0] <= pb[0] ? 22 : -22; w.text(pa, 'T1', {c: 'b', w: 700, dy: 1, dx: -out}); w.text(pb, 'T2', {c: 'p', w: 700, dy: 1, dx: out});
    [['forward', d.ff, d.fx, st.r < .5], ['reverse', d.rf, d.rx, st.r >= .5]].forEach(([n, a, b, on], i) => w.hud(i ? 390 : 10, 290, `${n}: sàn ${K.N(a)}, hạ được ${K.N(b)}`, {a: i ? 'end' : 'start', z: 12, w: on ? 700 : 500, c: b < .01 ? 'g' : on ? 't' : 'd'}));
  },
  say(st) { const d = this.info(st), t = p => `A $${K.NM(100 * p[0], 0)}\\%$, B $${K.NM(100 * p[1], 0)}\\%$, C $${K.NM(100 * p[2], 0)}\\%$`; return `Student đang chia: ${t(st.s)}. ${d.fx < .01 && d.rx < .01 ? 'Hai đáy đang trùng nhau.' : d.fx < .01 ? 'Đây là trung bình cộng của hai teacher, đáy của trộn forward.' : d.rx < .01 ? 'Đây là trung bình nhân của hai teacher, đã chia lại cho tổng bằng 1. Nó là đáy của trộn reverse.' : 'Đoạn đỏ dưới quả bóng là phần còn hạ được, đoạn xám là sàn.'}`; },
  goals: [
    {ask: 'Giữ nguyên hai teacher. Lăn student tới đáy của trộn forward KL, tới khi hết đoạn đỏ.', ok: st => { const d = PLAY.simplex.info(st); return d.fx < .01 && d.ff > .3; }, say: 'Nó nằm ngay giữa đoạn nối T1 với T2. Student viết A và B nhiều ngang nhau, kể cả khi mỗi teacher ghét token của người kia.'},
    {ask: 'Bấm nút để đổi sang mặt loss của trộn reverse KL, rồi tìm đáy của nó.', ok: st => { const d = PLAY.simplex.info(st); return d.rx < .01 && d.fx > .1; }, say: 'Student dồn về C, token không ai thích nhất nhưng cả hai đều chịu được. Trung bình nhân tìm chỗ đồng thuận.'},
    {ask: 'Kéo hai teacher sao cho cả hai sàn xuống dưới $0{,}05$.', ok: st => { const d = PLAY.simplex.info(st); return d.ff < .05 && d.rf < .05; }, say: 'Sàn chỉ hết khi hai teacher gần như đồng ý. Loss đứng ở mức dương chưa chắc là do student yếu.'}
  ],
  demo: [e => { e.drag('s', [...PLAY.simplex.xy([.43, .43, .14]), 0]); }, e => { e.btn('side'); e.drag('s', [...PLAY.simplex.xy(PLAY.simplex.info(e.st).g), 0]); }, e => { e.drag('a', [...PLAY.simplex.xy([.4, .3, .3]), 0]); e.drag('b', [...PLAY.simplex.xy([.3, .4, .3]), 0]); }]
};
PLAY.shiftstrip = {
  t: 'Trượt bảng điểm cho khớp token',
  hook: 'Hàng trên là câu đã viết. Hàng dưới là dự đoán của teacher sau khi đọc tới từng vị trí. Kéo hàng dưới sang ngang cho mỗi dự đoán nằm dưới đúng token nó nói tới, rồi bấm chọn các token được tính loss.',
  tok: ['BOS', '2+3?', 'bằng', '5', 'EOS', 'PAD'],
  gu: [['2+3?', .02], ['bằng', .7], ['5', .9], ['EOS', .8], ['PAD', .5]],
  make: () => ({s: 0, m: [0, 0, 1, 1, 0, 1]}),
  drag: { s: (st, x) => { st.s = K.clamp(Math.round((x - 170) / 60), -1, 2); } },
  press(st, id) { st.m[id] = 1 - st.m[id]; },
  prob(st, i) { const g = this.gu[i - st.s]; return !g ? null : st.s === 1 ? g[1] : .01; },
  draw(st, h, zone) {
    const X = i => 20 + i * 60, dx = st.s * 60, right = [2, 3, 4], sum = K.sum(st.m.map((m, i) => m && this.prob(st, i) !== null ? Math.log(this.prob(st, i)) : 0));
    return this.tok.map((t, i) => K.R(X(i), 30, 54, 44, 's3', {r: 8, s: st.m[i] ? 'g' : 'l', sw: st.m[i] ? 3 : 1.5}) + K.T(X(i) + 27, 57, t, {z: 14, w: 700}) + K.T(X(i) + 27, 92, st.m[i] ? 'tính' : 'bỏ', {z: 12, c: st.m[i] ? 'g' : 'd'}) + zone(i, X(i), 30, 54, 44, `Token ${t}: ${st.m[i] ? 'đang tính' : 'đang bỏ'}`, {on: !!st.m[i]})).join('') + K.T(20, 20, 'câu đã viết', {a: 'start', z: 12, c: 'd'}) + K.T(20, 120, 'teacher đọc rồi đoán token kế tiếp', {a: 'start', z: 12, c: 'd'})
      + this.gu.map((g, i) => { const x = X(i) + dx; return x > 380 || x < -50 ? '' : K.R(x, 130, 54, 46, 's2', {r: 8, s: st.s === 1 ? 'g' : 'b', sw: 2}) + (x > 0 && x < 350 ? K.T(x + 27, 149, g[0], {z: 13}) + K.T(x + 27, 168, K.N(g[1]), {z: 13, c: 'b', w: 700}) : ''); }).join('') + K.L(50, 204, 350, 204, 'l', {w: 4})
      + K.T(200, 244, `log xác suất của các token được tính: ${K.N(sum)}`, {w: 700, z: 15}) + K.T(200, 268, st.s === 1 ? 'từng ô đang khớp' : 'teacher đang bị hỏi nhầm token', {z: 13, c: st.s === 1 ? 'g' : 'r'}) + h('s', 170 + dx, 204, {c: 'b', r: 11, label: 'Trượt hàng dự đoán', val: `lệch ${st.s} ô`});
  },
  say(st) { return st.s === 1 ? st.m.join() === '0,0,1,1,1,0' ? 'Dự đoán sau khi đọc “2+3?” chấm token “bằng”. Ba token student tự viết đều được tính, kể cả EOS.' : 'Đã khớp ô. Giờ xem token nào do student chọn: prompt không phải, PAD cũng không.' : st.s === 0 ? 'Dự đoán nằm dưới token vừa đọc. Teacher đã đọc token ấy rồi, nên con số này không nói gì về việc chọn nó.' : st.s === 2 ? 'Dịch hai lần: hàm của thư viện đã tự dịch, bạn lại dịch thêm. Chương trình vẫn chạy và vẫn in ra một con số.' : 'Dịch ngược chiều, dự đoán chạy ra trước cả token.'; },
  goals: [
    {ask: 'Trượt hàng dưới để mỗi dự đoán nằm dưới đúng token nó đoán.', ok: st => st.s === 1, say: 'Lệch đúng một ô: logit tại một vị trí chấm token đứng ngay sau nó.'},
    {ask: 'Chọn đúng những token do student tự quyết định.', ok: st => st.s === 1 && st.m.join() === '0,0,1,1,1,0', say: 'EOS được tính, vì dừng lại cũng là một lựa chọn. PAD chỉ để lấp chỗ.'},
    {ask: 'Gây ra lỗi “dịch hai lần” và nhìn con số in ra.', ok: st => st.s === 2, say: 'Không có báo lỗi nào, chỉ có một con số âm lớn. Vì vậy phải cài một token dễ nhận ra để thử trước khi tin.'}
  ],
  demo: [e => { e.drag('s', 230, 0); }, e => { e.press(4); e.press(5); }, e => { e.drag('s', 290, 0); }]
};

}

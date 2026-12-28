{ const K = ANIM_V5.kit;
/* OV2: đứng gác trước cửa teacher. OV3: tự cắt lại token phía teacher để hai bên khớp nhau. */
PLAY.ov2gate = {
  t: 'Bạn gác cửa teacher',
  hook: 'Mỗi ô là một câu student vừa viết, dài đúng theo số token. Xanh lá là câu đúng, hồng là câu sai. Bấm vào ô để gửi cho teacher đọc. Các hình nhỏ bên dưới cho thấy câu sai tụt khỏi câu đúng bao nhiêu.',
  S: [
    {n: 'A', y: [[300, 1], [400, 1], [300, 1], [400, 1]]},
    {n: 'B', y: [[400, 1], [500, 1], [500, 0, [.9, .9, .5, .9, .9]], [900, 0, [.9, .9, .7, .6, .5]]]},
    {n: 'C', y: [[900, 0], [1000, 0], [800, 0], [900, 0]]},
    {n: 'D', y: [[700, 1], [400, 0, [.9, .9, .8, .9, .85]], [800, 0, [.9, .8, .6, .5, .5]], [600, 0, [.9, .9, .6, .6, .6]]]}
  ],
  make: () => ({on: K.seq(16, () => 0), len: 900}),
  L(st, i, j) { return i === 1 && j === 3 ? st.len : this.S[i].y[j][0]; },
  drop(s) { let m = 0; const d = s.map(x => (m = Math.max(m, x)) - x); return {d, area: K.sum(d.slice(1).map((x, i) => (x + d[i]) / 2)) / (d.length - 1)}; },
  info(st) {
    const G = this, all = G.S.flatMap((g, i) => g.y.map((y, j) => ({k: i * 4 + j, i, j, ok: y[1], cost: 100 + G.L(st, i, j), area: y[2] ? G.drop(y[2]).area : 0}))), sent = all.filter(c => st.on[c.k]);
    const best = [1, 3].map(i => all.filter(c => c.i === i && !c.ok).sort((a, b) => b.area / b.cost - a.area / a.cost)[0]);
    return {all, sent, best, bill: K.sum(sent.map(c => c.cost)), full: K.sum(all.map(c => c.cost)), gate: sent.length > 0 && sent.every(c => (c.i === 1 || c.i === 3) && !c.ok)};
  },
  exact(st) { const f = this.info(st); return f.sent.length === 2 && f.best.every(b => st.on[b.k]); },
  X(st, i, j) { let x = 40; for (let n = 0; n < j; n++) x += this.L(st, i, n) * .0945 + 3; return x; },
  press(st, id) { st.on[+id] = 1 - st.on[+id]; },
  drag: {len: (st, x) => { const G = PLAY.ov2gate; st.len = K.clamp(Math.round((x - 11 - G.X(st, 1, 3)) / .0945 / 50) * 50, 500, 1300); }},
  btn: [['all', 'Gửi hết, như OPD thường', st => { st.on = K.seq(16, () => 1); }], ['none', 'Bỏ hết ra', st => { st.on = K.seq(16, () => 0); }]],
  draw(st, h, zone) {
    const G = this, f = G.info(st), {T, R, L, P, N} = K; let o = '', z = '';
    G.S.forEach((g, i) => { const y = 8 + i * 35; o += T(20, y + 20, g.n, {z: 15, w: 700});
      g.y.forEach((c, j) => { const n = G.L(st, i, j), k = i * 4 + j, w = n * .0945, x = G.X(st, i, j), on = st.on[k]; o += R(x, y, w, 29, c[1] ? 'g' : 'r', {r: 5, o: on ? .75 : .22, s: on ? 't' : undefined, sw: 2.5}) + T(x + w / 2, y + 19, N(n), {z: 12, w: on ? 700 : 400}); z += zone('' + k, x, y, w, 29, `Đề ${g.n}, câu ${c[1] ? 'đúng' : 'sai'} dài ${n} token`, {on: !!on}); }); });
    const xe = G.X(st, 1, 3) + st.len * .0945 + 11; z += h('len', xe, 57, {c: 'o', r: 7, label: 'Độ dài câu sai thứ hai của đề B', val: st.len + ' token'});
    let q = 0;
    [1, 3].forEach(i => G.S[i].y.forEach((c, j) => { if (c[1]) return; const x = 14 + q * 77, y = 170, W = 58, H = 52, s = c[2], on = st.on[i * 4 + j], m = s.map((_, n) => Math.max(...s.slice(0, n + 1))), pt = (v, n) => [x + n * W / 4, y + H - (v - .4) / .55 * H]; q++;
      o += (on ? R(x - 7, y - 4, W + 14, H + 26, 'o', {r: 6, o: .16}) : '') + P([...m.map(pt), ...s.map(pt).reverse()], 'none', {f: 'r', z: 1, o: .3, w: .1}) + P(m.map(pt), 'd', {w: 1.5, da: '3 3'}) + P(s.map(pt), 'r', {w: 2.5}) + L(x, y + H, x + W, y + H, 'd', {w: 1.2}) + T(x + W / 2, y + H + 16, `${G.S[i].n}${j + 1}: ${N(G.drop(s).area, 3)}`, {z: 12, w: on ? 700 : 400}); }));
    return o + T(200, 158, 'độ giống câu đúng, từ đầu tới cuối câu · số: diện tích bị tụt', {z: 12, c: 'd'}) + T(200, 268, `teacher đọc ${N(f.bill)} / ${N(f.full)} token = ${K.pc(f.bill / f.full)}`, {z: 14, w: 700, c: f.bill > f.full / 2 ? 'r' : 't'}) + z;
  },
  say(st) {
    const G = this, f = G.info(st), nm = c => G.S[c.i].n + (c.j + 1), v = c => `$${K.NM(c.area, 3)}/${K.NM(c.cost)}$`;
    if (!f.sent.length) return 'Chưa gửi câu nào, teacher ngồi không và student không học được gì.';
    if (f.sent.length === 16) return 'Đây là OPD thường: teacher đọc hết, kể cả đề mà student đã đúng cả bốn câu.';
    if (!f.gate) return 'Có câu nằm ngoài luật của SR-OPD: câu đúng, hoặc câu của đề không vừa đúng vừa sai.';
    const two = [1, 3].map(i => f.sent.filter(c => c.i === i)).find(a => a.length > 1); if (two) return `Đề ${G.S[two[0].i].n} đang gửi ${two.length} câu. SR-OPD chỉ gửi một: câu có diện tích chia cho số token lớn nhất.`;
    const miss = f.sent.find(c => !f.best.includes(c)); if (miss) { const b = f.best.find(x => x.i === miss.i); return `${nm(miss)} được ${v(miss)}, còn ${nm(b)} được ${v(b)}, cao hơn. Tính cả $100$ token của đề.`; }
    return `Câu đang gửi đều là câu có diện tích trên mỗi token cao nhất trong đề của nó: ${f.sent.map(c => `${nm(c)} được ${v(c)}`).join(', ')}.`;
  },
  goals: [
    {ask: 'Gửi ít nhất một câu của đề B và một câu của đề D, và chỉ gửi những câu mà SR-OPD được phép gửi.', ok: st => { const f = PLAY.ov2gate.info(st); return f.gate && [1, 3].every(i => f.sent.some(c => c.i === i)); }, say: 'Đề A không có câu sai để sửa, đề C không có câu đúng để so. Đề C có lẽ cần thầy nhất, và nó bị bỏ qua.'},
    {ask: 'Với B4 dài 900 token, gửi đúng một câu cho mỗi đề ấy: câu có diện tích trên mỗi token lớn nhất, tính cả 100 token của đề.', ok: st => st.len === 900 && PLAY.ov2gate.exact(st), say: 'B4 và D3. Teacher đọc $1\\,900$ trên $11\\,400$ token. Ở cả hai đề, câu dài thắng sát nút vì nó lạc lâu hơn.'},
    {ask: 'Kéo chốt cam cho B4 dài ra tới khi luật đổi ý ở đề B, rồi gửi đúng hai câu mà luật mới chọn.', ok: st => PLAY.ov2gate.info(st).best[0].j === 2 && PLAY.ov2gate.exact(st), say: 'B4 vẫn lạc y như cũ, chỉ đắt hơn. Luật này mua phần lạc trên mỗi token, nên lỗi nằm trong câu rất dài dễ bị bỏ lại.'}
  ],
  demo: [e => { e.press('6'); e.press('13'); }, e => { e.press('6'); e.press('13'); e.press('7'); e.press('14'); }, e => { const G = PLAY.ov2gate; e.drag('len', G.X({len: 900}, 1, 3) + 1200 * .0945 + 11, 57); e.press('7'); e.press('6'); }]
};

PLAY.ov3cuts = {
  t: 'Cắt lại cho hai bên khớp nhau',
  hook: 'Hàng trên là cách student cắt chữ, không đổi được. Bấm vào khe giữa hai chữ ở hàng dưới để thêm hoặc bỏ một nhát cắt của teacher. Hàng cuối là các nhóm: xanh lá là khớp 1:1, hồng là lệch và bị bỏ.',
  C: [...'là 1536 mét'.normalize('NFC')], A: [2, 3, 4, 5, 6, 7],
  make: () => ({t: [0, 1, 1, 0, 0, 1, 1, 0, 1, 0]}),
  cuts(st) { return st.t.map((v, i) => v ? i + 1 : 0).filter(Boolean); },
  info(st) {
    const G = this, n = G.C.length, b = G.cuts(st), both = [0, ...G.A.filter(x => b.includes(x)), n], cnt = (c, lo, hi) => c.filter(x => x > lo && x < hi).length + 1;
    const g = both.slice(1).map((hi, i) => { const lo = both[i], a = cnt(G.A, lo, hi), z = cnt(b, lo, hi); return {lo, hi, a, z, ok: a === 1 && z === 1}; }), one = g.filter(x => x.ok).length;
    return {g, one, a: G.A.length + 1, b: b.length + 1};
  },
  press(st, id) { st.t[+id] = 1 - st.t[+id]; },
  btn: [['reset', 'Về cách cắt trong bài', st => { st.t = [0, 1, 1, 0, 0, 1, 1, 0, 1, 0]; }]],
  draw(st, h, zone) {
    const G = this, {T, R, L, N} = K, W = 34, X = i => 13 + i * W, n = G.C.length, f = G.info(st), b = G.cuts(st);
    const row = (cuts, y, c) => { const e = [0, ...cuts, n]; return e.slice(1).map((hi, i) => R(X(e[i]) + 2, y, (hi - e[i]) * W - 4, 36, c, {r: 7, o: .3, s: c, sw: 1.5})).join('') + G.C.map((x, i) => T(X(i) + W / 2, y + 24, x === ' ' ? '␣' : x, {z: 17, w: 700, c: x === ' ' ? 'd' : 't'})).join(''); };
    return T(14, 20, `student: ${f.a} token`, {a: 'start', z: 13, c: 'b', w: 700}) + row(G.A, 28, 'b') + T(386, 90, `teacher: ${f.b} token`, {a: 'end', z: 13, c: 'o', w: 700}) + row(b, 98, 'o')
      + st.t.map((v, i) => K.C(X(i + 1), 143, 5, v ? 'o' : 's2', {s: 'o', sw: 1.5})).join('')
      + [...G.A.filter(x => b.includes(x))].map(x => L(X(x), 66, X(x), 96, 'g', {w: 2, da: '3 3'})).join('')
      + T(14, 176, 'nhóm nằm giữa hai ranh giới chung', {a: 'start', z: 13, c: 'd'}) + f.g.map(g => { const w = (g.hi - g.lo) * W; return R(X(g.lo) + 2, 184, w - 4, 34, g.ok ? 'g' : 'r', {r: 7, o: .4}) + T(X(g.lo) + w / 2, 206, `${g.a}:${g.z}`, {z: 13, w: 700}); }).join('')
      + T(200, 246, `phủ ${f.one}/${f.a} token student = ${K.pc(f.one / f.a)}`, {z: 15, w: 700, c: f.one / f.a > .7 ? 'g' : 't'}) + T(200, 268, `phủ ${f.one}/${f.b} token teacher = ${K.pc(f.one / f.b)}`, {z: 13, c: 'd'})
      + st.t.map((v, i) => zone('' + i, X(i + 1) - 15, 96, 30, 56, `Khe giữa chữ thứ ${i + 1} và ${i + 2}`, {on: !!v})).join('');
  },
  say(st) {
    const G = this, f = G.info(st), lost = f.g.filter(x => !x.ok).map(x => '“' + G.C.slice(x.lo, x.hi).join('').trim() + '”');
    return lost.length ? `Có ${f.g.length} nhóm, ${f.one} nhóm khớp. Student không được dạy gì ở: ${lost.join(', ')}.` : 'Mọi ranh giới đều chung. Lúc này hai bên cắt y như nhau, và mỗi token student đều có một token teacher để so.';
  },
  digit(st) { return this.info(st).g.some(x => !x.ok && this.C.slice(x.lo, x.hi).some(c => /\d/.test(c))); },
  goals: [
    {ask: 'Cắt lại phía teacher để cả 7 token của student đều nằm trong nhóm khớp.', ok: st => { const f = PLAY.ov3cuts.info(st); return f.one === f.a; }, say: 'Phải trùng mọi ranh giới. Với tokenizer thật bạn không được chọn nhát cắt, nên con số này luôn dưới $100\\%$.'},
    {ask: 'Giữ teacher đúng 7 token như student, nhưng không có nhóm nào khớp.', ok: st => { const f = PLAY.ov3cuts.info(st); return f.b === 7 && f.one === 0; }, say: 'Hai chuỗi dài bằng nhau mà không so được chỗ nào. Ghép token thứ nhất với token thứ nhất, thứ hai với thứ hai, là lỗi không báo lỗi.'},
    {ask: 'Đạt phủ từ 70% token student trở lên, mà ít nhất một chữ số của đáp số vẫn rơi vào nhóm lệch.', ok: st => { const f = PLAY.ov3cuts.info(st); return f.one / f.a >= .7 && PLAY.ov3cuts.digit(st); }, say: 'Tỉ lệ phủ trông đẹp, và phần bị bỏ lại nằm ngay trong đáp số. Hãy đo phủ riêng cho chữ số.'}
  ],
  demo: [e => { e.press('3'); e.press('4'); e.press('8'); }, e => { ['0', '7', '8', '9', '1', '3', '5', '6'].forEach(i => e.press(i)); }, e => { ['0', '7', '8', '9', '1', '5', '6'].forEach(i => e.press(i)); }]
};

}

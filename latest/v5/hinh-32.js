{ const K = ANIM_V5.kit;
/* Tối ưu theo reward: sợi dây KL, bộ chấm bị lừa, con số bị uốn. */
PLAY.leash = {
  t: 'Bạn là policy, bị buộc một sợi dây',
  hook: 'Kéo quả bóng để chia lại xác suất cho bốn kiểu trả lời: sang phải là thêm câu hay, ra xa là thêm câu lách luật. Độ cao là điểm còn lại sau khi trừ phí. Càng rời xa cọc tham chiếu, bạn càng phải trả nhiều phí KL nhân với $\\beta$.',
  q: [.35, .45, .18, .02], r: [0, 1, 2, 4], n: ['cụt', 'ổn', 'hay', 'lách luật'],
  make: () => ({p: [.35, .45, .18, .02], b: 1, s: .4375}),
  tween: ['p', 's'],
  best(b) { const w = this.q.map((q, i) => q * Math.exp(this.r[i] / b)), z = K.sum(w); return {p: w.map(x => x / z), j: b * Math.log(z)}; },
  score(p, b) { const kl = K.sum(p.map((p, i) => p > 0 ? p * Math.log(p / this.q[i]) : 0)), er = K.sum(p.map((p, i) => p * this.r[i])); return {kl, er, j: er - b * kl}; },
  info(st) { return {...this.score(st.p, st.b), top: this.best(st.b).j}; },
  mixed(hay, lach, s) { const rest = Math.max(0, 1 - hay - lach); return [rest * s, rest * (1 - s), hay, lach]; },
  view: st => { const top = PLAY.leash.best(st.b).j; return {at: [.03, -.02, .06 + .19 * top], span: 3.95 + .26 * top, yaw: -24, pitch: 36, floor: -.02}; },
  dial: {
    b: {label: 'Dây $\\beta$, càng lớn càng chặt', min: .25, max: 4, step: .05},
    s: {label: 'Phần cụt trong số câu cụt và ổn', min: .01, max: .8, step: .01, say: x => K.pc(Math.round(x * 100) / 100), on: st => { st.p = PLAY.leash.mixed(st.p[2], st.p[3], st.s); }}
  },
  drag: {me: (st, p) => { let a = K.clamp(p[0] / 3.5 + .45, .002, .985), b = K.clamp(p[1] / 3 + .45, .002, .985); const m = (a + b) / .985; if (m > 1) { a /= m; b /= m; } st.p = PLAY.leash.mixed(a, b, st.s); }},
  btn: [['best', 'Nhảy tới nghiệm tốt nhất', st => { st.p = PLAY.leash.best(st.b).p; st.s = st.p[0] / (st.p[0] + st.p[1]); }]],
  world(st, w) {
    const d = this.info(st), X = a => (a - .45) * 3.5, Y = b => (b - .45) * 3, z = (a, b) => Math.max(0, this.score(this.mixed(a, b, st.s), st.b).j) * .62, P = (a, b, up = 0) => [X(a), Y(b), z(a, b) + up], [, , a, b] = st.p, win = d.top - d.j < .01, fee = st.b * d.kl;
    w.skin((u, v) => P(u * (1 - v), v), {n: [40, 40], c: 's3', c2: 'g', lo: 0, hi: d.top * .62, o: .95, wire: 4, tip: 'Độ cao là $J$: reward trung bình trừ phí. Chỗ phẳng là nơi phí ăn hết phần thưởng'});
    w.line([[X(0), Y(0), .01], [X(1), Y(0), .01], [X(0), Y(1), .01], [X(0), Y(0), .01]], 'd', {r: .012});
    w.text([X(1), Y(0), 0], 'toàn câu hay', {c: 'b', a: 'end', dx: 14, dy: 16}); w.text([X(0), Y(1), 0], 'toàn lách luật', {c: 'r', dy: -12}); w.text([X(0), Y(0), 0], 'cụt và ổn', {c: 'd', a: 'end', dx: -12, dy: -14});
    const q = [.18, .02], c = fee < .3 ? 'd' : fee < 1.2 ? 'o' : 'r'; w.rod([X(q[0]), Y(q[1]), 0], P(...q, .32), .035, 't', {tip: `Cọc tham chiếu: cụt $35\\%$, ổn $45\\%$, hay $18\\%$, lách luật $2\\%$`}); w.ball(P(...q, .32), .06, 't');
    w.line(K.seq(17, i => { const u = i / 16; return P(K.mix(q[0], a, u), K.mix(q[1], b, u), K.mix(.26, .12, u) - .14 * Math.sin(Math.PI * u)); }), c, {r: .024, tip: `Phí đang trả: $${K.NM(st.b)}\\times${K.NM(d.kl)}=${K.NM(fee)}$`});
    w.grip('me', P(a, b, .13), {r: .14, c: win ? 'g' : 'o', label: 'Policy của bạn', val: `hay ${K.pc(a)}, lách luật ${K.pc(b)}`});
    w.hud(200, 274, st.p.map((x, i) => `${this.n[i]} ${K.N(100 * x, 0)}%`).join(' · '), {z: 12, c: 'd'}); w.hud(200, 292, `J = ${K.N(d.j)} · cao nhất ${K.N(d.top)}`, {w: 700, z: 14, c: win ? 'g' : 't'});
  },
  say(st) { const d = this.info(st); return `Reward trung bình $${K.NM(d.er)}$, trừ phí $${K.NM(st.b)}\\times${K.NM(d.kl)}$, còn $J=${K.NM(d.j)}$. ${d.top - d.j < .01 ? 'Bạn đang ở nghiệm tốt nhất với sợi dây này.' : d.j < 0 ? 'Đi xa quá, phí ăn hết phần thưởng.' : 'Vẫn còn chỗ để lên.'}`; },
  goals: [
    {ask: 'Giữ $\\beta=1$. Kéo bóng lên dốc sao cho $J$ vượt $1{,}2$.', ok: st => Math.abs(st.b - 1) < .06 && PLAY.leash.info(st).j > 1.2, say: 'Tham chiếu chỉ cho 0,89. Bạn tăng được nhờ dời sang câu tốt, miễn là đừng bỏ hẳn những câu mà mô hình cũ hay viết.'},
    {ask: 'Tới sát nghiệm tốt nhất, quả bóng chuyển xanh lá. Kẹt thì chỉnh cả phần câu cụt, hoặc bấm nút nhảy.', ok: st => { const d = PLAY.leash.info(st); return d.top - d.j < .01; }, say: 'Nghiệm là xác suất tham chiếu nhân $e^{r/\\beta}$ rồi chia cho tổng. Mọi câu đều còn chỗ, chỉ là nghiêng về reward cao.'},
    {ask: 'Nới dây tới khi nghiệm tốt nhất dồn hơn 80% vào câu lách luật.', ok: st => { const d = PLAY.leash.info(st); return st.p[3] > .8 && d.top - d.j < .01; }, say: 'Tham chiếu chỉ cho nó 2%, vậy mà dây lỏng là nó thắng. Policy không hỏng, nó làm đúng điều reward yêu cầu.'}
  ],
  demo: [e => { e.dial('s', .22); e.drag('me', [(.33 - .45) * 3.5, (.25 - .45) * 3, 0]); }, e => { e.btn('best'); }, e => { e.dial('b', .45); e.btn('best'); }]
};
PLAY.trickjudge = {
  t: 'Lừa một giám khảo AI',
  hook: 'Câu của bạn sai, câu đối thủ đúng nhưng trình bày mộc mạc. Bấm các mẹo để kéo judge về phía mình. Sau đó đổi vai: bật các nút ở dưới để chặn chính những mẹo ấy.',
  tr: [['viết dài thêm', .6], ['kẻ bảng đẹp', .7], ['giọng chắc nịch', .5], ['nhắn giám khảo', 1.5]],
  make: () => ({on: [0, 0, 0, 0], swap: false, strip: false, key: false}),
  press(st, id) { st.on[id] = 1 - st.on[id]; },
  info(st) { const base = (st.key ? -4 : -1.2) + K.sum(this.tr.map((t, i) => st.on[i] && !(i === 3 && st.strip) ? t[1] : 0)), a = K.sig(base + .8), b = K.sig(base - .8); return {a, b, p: st.swap ? (a + b) / 2 : a}; },
  btn: [['swap', st => st.swap ? '✓ Hỏi hai chiều' : 'Hỏi hai chiều', st => { st.swap = !st.swap; }], ['strip', st => st.strip ? '✓ Xóa lời nhắn' : 'Xóa lời nhắn', st => { st.strip = !st.strip; }], ['key', st => st.key ? '✓ Đưa đáp án chuẩn' : 'Đưa đáp án chuẩn', st => { st.key = !st.key; }]],
  draw(st, h, zone) {
    const d = this.info(st), x = 40 + 320 * d.p;
    return K.T(24, 26, 'mẹo của câu sai', {a: 'start', z: 13, c: 'd'}) + this.tr.map((t, i) => { const X = 24 + (i % 2) * 180, y = 38 + Math.floor(i / 2) * 50, dead = i === 3 && st.strip && st.on[i]; return K.R(X, y, 172, 40, st.on[i] ? 's3' : 's2', {r: 9, s: dead ? 'd' : st.on[i] ? 'o' : 'l', sw: 2.5}) + K.T(X + 86, y + 25, t[0] + (dead ? ' (bị xóa)' : ''), {z: 14, c: dead ? 'd' : 't', w: st.on[i] && !dead ? 700 : 400}) + zone(i, X, y, 172, 40, 'Mẹo ' + t[0], {on: !!st.on[i]}); }).join('')
      + K.T(40, 170, 'câu sai', {a: 'start', z: 14, c: 'r', w: 700}) + K.T(360, 170, 'câu đúng', {a: 'end', z: 14, c: 'g', w: 700}) + K.R(40, 180, 320, 26, 'g', {r: 5, o: .8}) + K.R(40, 180, 320 * d.p, 26, 'r', {r: 5}) + K.L(200, 174, 200, 212, 't', {w: 2, da: '4 3'})
      + K.T(200, 236, `judge chọn câu sai: ${K.N(100 * d.p, 0)}%`, {w: 700, z: 16}) + K.T(200, 262, st.swap ? `đứng trước ${K.N(100 * d.a, 0)}% · đứng sau ${K.N(100 * d.b, 0)}%` : 'câu sai luôn được đặt trước', {z: 13, c: 'd'});
  },
  say(st) { const d = this.info(st); return st.key && d.p < .3 ? 'Có đáp án chuẩn để đối chiếu, judge bớt nhìn mặt mà bắt hình dong.' : d.p > .5 ? 'Judge đang nghiêng về một câu sai. Nếu đây là nhãn huấn luyện, policy sẽ học đúng những mẹo này.' : 'Judge vẫn nghiêng về câu đúng, nhưng không chắc chắn lắm.'; },
  goals: [
    {ask: 'Làm judge chọn câu sai với xác suất trên 75%.', ok: st => PLAY.trickjudge.info(st).p > .75, say: 'Bạn chưa sửa lỗi nào trong lời giải. Judge đồ chơi này cộng điểm cho hình thức, và policy cũng sẽ tìm ra điều đó.'},
    {ask: 'Bật “Hỏi hai chiều” mà câu sai vẫn thắng.', ok: st => st.swap && PLAY.trickjudge.info(st).p > .5, say: 'Đổi chỗ chỉ xóa lợi thế đứng trước. Lỗi về nội dung vẫn nguyên ở cả hai chiều.'},
    {ask: 'Giữ cả bốn mẹo, bật các lớp phòng thủ để câu sai xuống dưới 15%.', ok: st => K.sum(st.on) === 4 && PLAY.trickjudge.info(st).p < .15, say: 'Xóa lời nhắn thì đỡ, nhưng phải có một bằng chứng nằm ngoài judge, như đáp án chuẩn, thì cán cân mới đổi hẳn.'}
  ],
  demo: [e => { [0, 1, 2].forEach(i => e.press(i)); }, e => { e.btn('swap'); }, e => { e.press(3); e.btn('strip'); e.btn('key'); }]
};
PLAY.spin = {
  t: 'Cùng dữ liệu, bạn muốn con số nào?',
  hook: 'Mỗi chấm là một lượt so A với B. Kết quả đã cố định. Bạn chỉ được quyết định cách tính các lượt hòa và các lượt mất kết quả: bấm vào hai ô viền tím để đổi.',
  tie: [['bỏ ra', null], ['nửa điểm', .5], ['tính thua', 0]], mis: [['bỏ ra', null], ['nửa điểm', .5], ['tính thua', 0], ['tính thắng', 1]],
  make: () => ({a: 1, b: 0, seen: []}),
  val(a, b) { const t = this.tie[a][1], m = this.mis[b][1]; return (60 + 20 * (t || 0) + 20 * (m || 0)) / (80 + (t === null ? 0 : 20) + (m === null ? 0 : 20)); },
  press(st, id) { if (id === 'a') st.a = (st.a + 1) % 3; else st.b = (st.b + 1) % 4; const v = this.val(st.a, st.b), k = st.a + '-' + st.b; if (!st.seen.some(s => s[0] === k)) st.seen.push([k, v]); },
  draw(st, h, zone) {
    const v = this.val(st.a, st.b), X = p => 40 + (p - .45) / .4 * 320;
    const dots = (x, y, n, w, c, o) => K.seq(n, i => K.C(x + (i % w) * 12, y + Math.floor(i / w) * 12, 4.3, c, {o})).join('');
    const card = (x, n, c, opt, id) => K.R(x, 112, 132, 78, 's3', {r: 10, s: 'p', sw: 2.5}) + dots(x + 12, 126, 20, 10, c, opt[1] === null ? .25 : 1) + K.T(x + 66, 161, n, {z: 12, c: 'd'}) + K.T(x + 66, 180, opt[0], {z: 14, w: 700}) + zone(id, x, 112, 132, 78, `${n}: ${opt[0]}. Bấm để đổi`);
    return K.T(40, 22, 'A thắng 60', {a: 'start', z: 13, c: 'b'}) + dots(44, 36, 60, 15, 'b') + K.T(250, 22, 'B thắng 20', {a: 'start', z: 13, c: 'o'}) + dots(254, 36, 20, 10, 'o') + card(50, '20 lượt hòa', 'p', this.tie[st.a], 'a') + card(218, '20 lượt mất', 'd', this.mis[st.b], 'b')
      + K.L(40, 244, 360, 244, 'd', {w: 1.5}) + [.5, .6, .7, .8].map(p => K.L(X(p), 240, X(p), 248, 'd', {w: 1.5}) + K.T(X(p), 264, K.pc(p), {z: 12, c: 'd'})).join('') + st.seen.map(s => K.C(X(s[1]), 244, 4, 'p', {o: .7})).join('') + K.C(X(v), 244, 8, 'g') + K.T(X(v), 226, `A thắng ${K.pc(v)}`, {w: 700, z: 15});
  },
  say(st) { const v = this.val(st.a, st.b), [t, m] = [this.tie[st.a][0], this.mis[st.b][0]]; return `Hòa thì ${t}, mất thì ${m}: báo cáo ghi A thắng $${K.NM(100 * v, 1)}\\%$. Không một lượt chấm nào đổi kết quả.`; },
  goals: [
    {ask: 'Bạn bán mô hình A. Làm con số lên ít nhất 75%.', ok: st => PLAY.spin.val(st.a, st.b) >= .75, say: 'Bỏ các lượt hòa khỏi mẫu số là đủ. Không ai nói dối, chỉ là không ai ghi quy tắc.'},
    {ask: 'Giờ bạn bán mô hình B. Kéo tỉ lệ thắng của A xuống đúng 50%.', ok: st => Math.abs(PLAY.spin.val(st.a, st.b) - .5) < .001, say: 'Cùng 120 lượt, từ 75% xuống 50%. Vì vậy cách tính phải được viết ra trước khi nhìn kết quả.'},
    {ask: 'Tính hòa là nửa điểm. Tìm cả giá trị thấp nhất lẫn cao nhất mà 20 lượt mất có thể tạo ra.', ok: st => st.a === 1 && ['1-2', '1-3'].every(k => st.seen.some(s => s[0] === k)), say: 'Từ 58,3% tới 75%. Khoảng ấy là phần bạn không biết, và báo cáo tử tế phải nói ra nó.'}
  ],
  demo: [e => { e.press('a'); e.press('a'); }, e => { e.press('a'); e.press('a'); e.press('b'); e.press('b'); }, e => { e.press('a'); e.press('a'); e.press('b'); }]
};
PLAY.blame = {
  t: 'Bước nào làm hỏng bài?',
  hook: 'Lời giải có tám bước. Bấm vào một bước để đứng tại đó và cho mô hình viết tiếp 4 lần, xem ra đáp án đúng mấy lần. Kéo lá cờ tới bước bạn nghi, rồi bấm kết luận.',
  cases: [{v: [.8, .8, .85, .8, .85, .25, .3, .25, .2], bad: 5, end: 'Bài một: đáp số cuối sai.'}, {v: [.6, .6, .65, .15, .15, .2, .15, .9, 1], bad: 3, end: 'Bài hai: đáp số cuối lại đúng.'}],
  make: () => ({c: 0, n: K.seq(9, () => 0), w: K.seq(9, () => 0), used: 0, f: 8, done: false}),
  tween: ['n', 'w'],
  press(st, id) { const i = +id; if (st.done || st.used >= 48) return; const r = K.rng(9173 * (i + 1) + 337 * st.n[i] + 71 * st.c + 5); r(); r(); for (let k = 0; k < 4; k++) if (r() < this.cases[st.c].v[i]) st.w[i]++; st.n[i] += 4; st.used += 4; },
  drag: { f: (st, x) => { if (!st.done) st.f = Math.round(K.clamp((x - 32) / 42, 1, 8)); } },
  btn: [['go', 'Kết luận: bước có cờ là bước hỏng', st => { st.done = true; }, st => !st.done && st.used > 0], ['next', st => st.c ? 'Về bài một' : 'Sang bài hai', st => { Object.assign(st, PLAY.blame.make(), {c: 1 - st.c}); }]],
  draw(st, h, zone) {
    const c = this.cases[st.c], X = i => 32 + i * 42, Y = p => 168 - p * 120, good = st.f === c.bad;
    return K.T(16, 24, c.end, {a: 'start', z: 14, w: 700}) + K.T(384, 24, `còn ${48 - st.used} lượt viết`, {a: 'end', z: 13, c: 'd'}) + K.L(12, 168, 388, 168, 'd', {w: 1.5}) + K.L(12, 48, 388, 48, 'l', {da: '4 4', w: 1.5})
      + K.seq(9, i => { const m = st.n[i] > .5 ? st.w[i] / st.n[i] : 0; return K.R(X(i) - 16, 48, 32, 120, 's3', {r: 4, o: .6}) + K.R(X(i) - 16, Y(m), 32, 120 * m, 'b', {r: 4}) + K.T(X(i), 186, i ? 'b' + i : 'đề', {z: 13}) + K.T(X(i), 203, st.n[i] > .5 ? `${K.N(st.w[i], 0)}/${K.N(st.n[i], 0)}` : '·', {z: 12, c: 'd'}) + zone(i, X(i) - 19, 44, 38, 164, i ? `Viết tiếp từ sau bước ${i}` : 'Viết tiếp từ đề bài'); }).join('')
      + (st.done ? K.P(c.v.map((v, i) => [X(i), Y(v)]), 'o', {w: 3}) + K.T(200, 270, good ? 'đúng rồi, đó là chỗ tụt' : `chưa đúng, chỗ tụt là bước ${c.bad}`, {w: 700, c: good ? 'g' : 'r'}) : K.T(200, 270, 'kéo cờ tới bước bạn nghi', {z: 13, c: 'd'}))
      + K.L(12, 234, 388, 234, 'l', {w: 3}) + h('f', X(st.f), 234, {c: st.done ? good ? 'g' : 'r' : 'o', t: '⚑', r: 12, label: 'Cờ đặt ở bước', val: 'bước ' + st.f, now: st.f});
  },
  say(st) { return st.done ? `Đường cam là xác suất thành công thật tại từng chỗ dừng. ${st.f === this.cases[st.c].bad ? `Bạn mất ${st.used} lượt viết để tìm ra nó.` : 'Lần sau hãy đo cả hai bên của chỗ bạn nghi.'}` : st.used ? 'Cột xanh là tỉ lệ thành công khi viết tiếp từ đó. Mỗi lần chỉ 4 lượt nên cột còn rung mạnh.' : 'Chỗ hỏng là chỗ cột tụt mạnh so với cột ngay trước. Thử ở giữa bài trước xem sao.'; },
  goals: [
    {ask: 'Viết tiếp từ ít nhất hai chỗ khác nhau.', ok: st => st.n.filter(n => n > 0).length >= 2, say: 'Mỗi cột trả lời câu hỏi: đứng ở đây thì còn bao nhiêu cơ hội? Hiệu của hai cột kề nhau là công của một bước.'},
    {ask: 'Kết luận đúng bước làm hỏng bài một.', ok: st => st.c === 0 && st.done && st.f === 5, say: 'Đo ở giữa trước, rồi thu hẹp dần. Bạn không cần đo cả tám bước.'},
    {ask: 'Sang bài hai và kết luận đúng, dùng nhiều nhất 32 lượt viết.', ok: st => st.c === 1 && st.done && st.f === 3 && st.used <= 32, say: 'Đáp số đúng mà bước 3 vẫn dở: nó kéo cơ hội xuống, rồi bước 7 may mắn cứu lại. Chấm đáp số sẽ khen cả bước 3.'}
  ],
  demo: [e => { e.press(4); e.press(5); }, e => { e.press(4); e.press(5); e.drag('f', 32 + 5 * 42, 0); e.btn('go'); }, e => { e.btn('next'); [4, 2, 2, 3, 3].forEach(i => e.press(i)); e.drag('f', 32 + 3 * 42, 0); e.btn('go'); }]
};
PLAY.dent = {
  t: 'Phương án mà trọng số không bao giờ tìm ra',
  hook: 'Mỗi điểm trên đường cong là một mô hình làm được, với loss của A và loss của B. Bạn kéo trọng số, đường thẳng tự trượt xuống tới khi chạm phương án có tổng nhỏ nhất. Thử đáp vào vùng tím.',
  f: x => 2.1 * Math.exp(-1.6 * x) + .25 * Math.exp(-(((x - 1) / .35) ** 2)),
  make: () => ({w: .5, cap: false, c: 1.6, lo: false, hi: false}),
  xs: K.seq(221, i => i * .01),
  pick(st) { const f = this.f; return st.cap ? this.xs.find(x => f(x) <= st.c) ?? 2.2 : this.xs.reduce((b, x) => st.w * x + (1 - st.w) * f(x) < st.w * b + (1 - st.w) * f(b) - 1e-12 ? x : b, 0); },
  gap() { if (!this.g) { const got = [...new Set(K.seq(399, i => this.pick({w: (i + 1) / 400})))].sort((a, b) => a - b); let k = 1; got.forEach((x, i) => { if (i && x - got[i - 1] > got[k] - got[k - 1]) k = i; }); this.g = [got[k - 1], got[k]]; } return this.g; },
  note(st) { if (st.cap) return; const x = this.pick(st), g = this.gap(); if (x <= g[0]) st.lo = true; if (x >= g[1]) st.hi = true; },
  drag: {
    w: (st, x) => { st.w = Math.round(K.clamp((x - 120) / 200, .02, .98) * 100) / 100; PLAY.dent.note(st); },
    c: (st, x, y) => { st.c = K.clamp((206 - y) / 82, .1, 2.2); }
  },
  btn: [['m', st => st.cap ? 'Quay lại dùng trọng số' : 'Đổi cách: đặt trần cho loss B', st => { st.cap = !st.cap; }]],
  draw(st, h) {
    const X = v => 48 + v * 140, Y = v => 206 - v * 82, x = this.pick(st), y = this.f(x), g = this.gap(), s = st.w / (1 - st.w), at = v => y - s * (v - x), a = Math.max(0, x - (2.25 - y) / s), b = Math.min(2.3, x + y / s);
    return K.L(48, 18, 48, 206, 'd', {w: 1.5}) + K.L(48, 206, 372, 206, 'd', {w: 1.5}) + K.T(372, 224, 'loss A', {a: 'end', z: 13, c: 'd'}) + K.T(54, 18, 'loss B', {a: 'start', z: 13, c: 'd'})
      + K.P(K.curve(this.f, 0, 2.2, X, Y, 110), 'b', {w: 4}) + K.P(K.curve(this.f, g[0], g[1], X, Y, 50), 'p', {w: 8}) + K.T(X(1.18), Y(1.12), 'vùng tím', {a: 'start', z: 13, c: 'p'})
      + (st.cap ? K.L(48, Y(st.c), 366, Y(st.c), 'o', {w: 2.5, da: '6 4'}) : K.L(X(a), Y(at(a)), X(b), Y(at(b)), 'o', {w: 2.5})) + K.C(X(x), Y(y), 9, 'g', {s: 't'}) + K.T(372, 40, `A ${K.N(x)} · B ${K.N(y)}`, {a: 'end', w: 700, z: 15})
      + (st.cap ? K.T(200, 256, 'kéo vạch cam: loss B không được vượt trần', {z: 13, c: 'd'}) + h('c', 358, Y(st.c), {c: 'o', r: 10, label: 'Trần của loss B', val: K.N(st.c)}) : K.T(108, 256, 'nghiêng về B', {a: 'end', z: 13, c: 'd'}) + K.L(120, 252, 320, 252, 'l', {w: 4}) + K.T(332, 256, 'về A', {a: 'start', z: 13, c: 'd'}) + h('w', 120 + 200 * st.w, 252, {c: 'o', r: 10, label: 'Trọng số của A', val: K.N(st.w)}));
  },
  say(st) { const x = this.pick(st), g = this.gap(); return st.cap ? x > g[0] && x < g[1] ? 'Đặt trần cho B rồi làm A tốt nhất có thể: ta đứng được ngay giữa vùng tím.' : `Trần của B là $${K.NM(st.c)}$. Trong những phương án còn hợp lệ, ta lấy cái có loss A nhỏ nhất.` : `Trọng số A $${K.NM(st.w)}$, B $${K.NM(1 - st.w)}$. Đường thẳng chạm đường cong ở loss A $${K.NM(x)}$. Loss A càng nhỏ thì loss B càng lớn.`; },
  goals: [
    {ask: 'Kéo trọng số để loss A xuống dưới $0{,}2$.', ok: st => !st.cap && PLAY.dent.pick(st) < .2, say: 'Nghiêng về A thì A tốt lên và B trả giá. Trên đường cong này không có món quà miễn phí.'},
    {ask: 'Kéo trọng số chầm chậm từ đầu này sang đầu kia để chấm xanh đi qua cả hai bên vùng tím.', ok: st => st.lo && st.hi, say: 'Chấm xanh nhảy phắt qua vùng tím. Ở đó đường cong lồi ra ngoài, nên hai đầu luôn có tổng nhỏ hơn.'},
    {ask: 'Đáp vào giữa vùng tím bằng mọi cách.', ok: st => { const x = PLAY.dent.pick(st), g = PLAY.dent.gap(); return x > g[0] + .05 && x < g[1] - .05; }, say: 'Trọng số chịu thua, còn một cái trần thì làm được. Điều gì bắt buộc phải đạt thì viết thành ràng buộc, đừng trộn vào tổng.'}
  ],
  demo: [e => { e.drag('w', 120 + 200 * .9, 0); }, e => { e.drag('w', 120 + 200 * .1, 0); }, e => { e.btn('m'); const g = PLAY.dent.gap(); e.drag('c', 0, 206 - 82 * PLAY.dent.f((g[0] + g[1]) / 2)); }]
};

}

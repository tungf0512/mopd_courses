{ const K = ANIM_V5.kit;
/* Hạ tầng và lịch chạy: rollout dở dang, gom teacher, máy hỏng, đồng bộ trọng số, siết ngân sách. */
PLAY.carry = {
  t: 'Bạn canh giờ: dừng lúc nào thì gom?',
  hook: 'Bốn đề, mỗi đề cần đủ hai câu trả lời mới được đem đi học. Bấm chạy, rồi bấm dừng khi bạn thấy đáng gom. Câu chưa xong được để dành cho vòng sau, hoặc bị bỏ để viết lại, tùy bạn chọn.',
  N: [[3, 14], [4, 5], [2, 6], [7, 22]],
  make: () => ({run: false, t: 0, at: K.seq(8, () => 0), got: [0, 0, 0, 0], stops: 0, keep: true, waste: 0, idle: 0, work: 0}),
  len(i) { return this.N[i >> 1][i & 1]; },
  collect(st) {
    st.run = false; st.stops++;
    K.seq(4, p => { if (st.at[2 * p] >= this.len(2 * p) && st.at[2 * p + 1] >= this.len(2 * p + 1) && !st.got[p]) st.got[p] = st.stops; });
    if (!st.keep) st.at.forEach((v, i) => { if (v < this.len(i)) { st.waste += v; st.at[i] = 0; } });
  },
  tick(st, dt) {
    const d = dt * 2.5; st.t += d;
    st.at.forEach((v, i) => { if (st.got[i >> 1]) return; if (v < this.len(i)) { st.at[i] = Math.min(this.len(i), v + d); st.work += d; } else st.idle += d; });
    if (st.at.every((v, i) => v >= this.len(i))) this.collect(st);
  },
  btn: [['go', st => st.run ? 'Dừng và gom' : st.stops ? 'Chạy tiếp' : 'Chạy', st => { if (st.run) PLAY.carry.collect(st); else st.run = true; }, st => st.run || st.got.some(g => !g)],
    ['keep', st => st.keep ? 'Câu dở: để dành' : 'Câu dở: bỏ, viết lại', st => { st.keep = !st.keep; }, st => !st.run],
    ['new', 'Lứa đề mới', st => { const k = st.keep; Object.assign(st, PLAY.carry.make(), {keep: k}); }, st => !st.run && st.stops > 0]],
  avg(st) { const g = K.seq(8).filter(i => st.got[i >> 1]).map(i => this.len(i)); return g.length ? K.sum(g) / g.length : 0; },
  draw(st) {
    const X = v => 78 + v * 13, col = ['b', 'g', 'o', 'p'];
    return K.seq(4, p => { const y = 18 + p * 47, g = st.got[p]; return K.T(16, y + 23, 'đề ' + 'PQRS'[p], {a: 'start', w: 700, c: col[p]}) + [0, 1].map(j => { const i = 2 * p + j, l = this.len(i), v = st.at[i], yy = y + j * 19, done = v >= l;
        return K.R(78, yy, 290, 14, 's3', {r: 3, o: .7}) + K.R(78, yy, v * 13, 14, col[p], {r: 3, o: g ? .35 : 1}) + (done ? K.L(X(l) + 1, yy - 1, X(l) + 1, yy + 15, 't', {w: 3}) : ''); }).join('') + (g ? K.T(386, y + 23, '✓', {a: 'end', w: 700, c: 'g', z: 17}) : ''); }).join('')
      + K.T(76, 226, 'đã học', {z: 13, c: 'd'}) + K.T(76, 248, `${st.got.filter(Boolean).length}/4 đề`, {w: 700}) + K.T(200, 226, 'dài trung bình', {z: 13, c: 'd'}) + K.T(200, 248, st.got.some(Boolean) ? K.N(this.avg(st), 1) + ' / ' + K.N(7.875, 1) : 'chưa có', {w: 700}) + K.T(324, 226, 'máy ngồi chờ', {z: 13, c: 'd'}) + K.T(324, 248, K.pc(Math.round(100 * st.idle / Math.max(1e-9, st.idle + st.work)) / 100), {w: 700})
      + K.T(200, 272, `đồng hồ ${K.N(st.t, 0)} · đã dừng ${st.stops} lần` + (st.waste > .5 ? ` · vứt ${K.N(st.waste, 0)} phần việc` : ''), {z: 13, c: 'd'});
  },
  say(st) { const g = st.got.filter(Boolean).length; return st.run ? 'Vạch trắng là câu đã viết xong. Máy của câu xong trước ngồi chờ cho tới khi bạn bấm dừng.' : !st.stops ? 'Không ai biết trước câu nào dài. Đề S có một câu dài hơn hẳn các câu khác.' : g === 4 ? `Đã học đủ bốn đề, độ dài trung bình đúng bằng $${K.NM(7.875, 1)}$ của cả lứa.` : `Các câu đã học dài trung bình $${K.NM(this.avg(st), 1)}$, còn cả lứa là $${K.NM(7.875, 1)}$. ${st.keep ? 'Phần đang dở sẽ được viết tiếp.' : 'Phần đang dở đã bị xóa, vòng sau phải viết lại từ đầu.'}`; },
  goals: [
    {ask: 'Dừng một lần duy nhất mà gom được từ hai đề trở lên, đồng hồ chưa quá 10.', ok: st => !st.run && st.stops === 1 && st.t <= 10 && st.got.filter(Boolean).length >= 2, say: 'Đề P có một câu xong rất sớm mà vẫn phải nằm chờ câu thứ hai. Dừng sinh và đủ điều kiện học là hai mốc khác nhau.'},
    {ask: 'Để dành câu dở, học đủ cả bốn đề với ít nhất ba lần dừng.', ok: st => st.keep && st.waste === 0 && st.stops >= 3 && st.got.every(Boolean), say: 'Câu dài nhất được viết qua nhiều vòng, và giữa các vòng trọng số có thể đã đổi. Vì vậy mỗi đoạn phải nhớ phiên bản đã viết ra nó.'},
    {ask: 'Mở lứa đề mới, chọn bỏ câu dở. Dừng ít nhất ba lần, cho đồng hồ qua 22, và xem đề S có bao giờ xong không.', ok: st => !st.keep && !st.run && st.stops >= 3 && st.t >= 22 && !st.got[3], say: 'Máy đã chạy đủ lâu để viết câu dài nhất, vậy mà nó vẫn chưa xong. Dữ liệu được học nghiêng hẳn về câu ngắn, dù bạn không hề cố ý lọc.'}
  ],
  demo: [e => { e.btn('go'); e.tick(2.6); e.btn('go'); }, e => { e.btn('go'); e.tick(3.4); e.btn('go'); e.btn('go'); e.tick(6); }, e => { e.btn('new'); e.btn('keep'); K.seq(4).forEach(() => { e.btn('go'); e.tick(2.8); e.btn('go'); }); }]
};
PLAY.headsort = {
  t: 'Xếp lại hàng để đỡ phải nạp teacher',
  hook: 'Tám mẫu, mỗi mẫu cần một teacher. GPU chỉ giữ được một bộ head, đổi teacher là phải nạp lại. Bấm hai lá để đổi chỗ chúng. Hai lá phải nằm cùng một lần cập nhật.',
  make: () => ({c: ['A', 'B', 'A', 'C', 'B', 'C', 'A', 'B'], pick: -1, no: false, slot: 1}),
  loads(st) { const mem = []; return st.c.map(t => { const k = mem.indexOf(t); if (k >= 0) { mem.splice(k, 1); mem.push(t); return 0; } mem.push(t); if (mem.length > st.slot) mem.shift(); return 1; }); },
  press(st, id) {
    const i = +id; st.no = false; if (st.pick < 0) { st.pick = i; return; }
    if ((st.pick < 4) !== (i < 4)) st.no = true; else [st.c[i], st.c[st.pick]] = [st.c[st.pick], st.c[i]];
    st.pick = -1;
  },
  btn: [['slot', st => st.slot > 1 ? 'GPU giữ 2 head' : 'GPU giữ 1 head', st => { st.slot = 3 - st.slot; }]],
  draw(st, h, zone) {
    const l = this.loads(st), n = K.sum(l), col = {A: 'b', B: 'o', C: 'g'}, X = i => 16 + i * 45 + (i > 3 ? 12 : 0);
    return K.T(104, 30, 'lần cập nhật 1', {z: 13, c: 'd'}) + K.T(296, 30, 'lần cập nhật 2', {z: 13, c: 'd'}) + K.L(200, 18, 200, 176, 'd', {da: '5 5'})
      + st.c.map((t, i) => K.R(X(i), 46, 40, 70, col[t], {r: 8, o: st.pick === i ? 1 : .8, s: st.pick === i ? 't' : 'n', sw: 3}) + K.T(X(i) + 20, 89, t, {w: 700, z: 22}) + (l[i] ? K.L(X(i) + 20, 150, X(i) + 20, 126, 'r', {ar: 1, w: 3}) + K.T(X(i) + 20, 168, 'nạp', {z: 12, c: 'r'}) : K.T(X(i) + 20, 146, 'có sẵn', {z: 12, c: 'g'})) + zone(i, X(i), 44, 40, 76, `Lá ${i + 1}, teacher ${t}`, {on: st.pick === i})).join('')
      + K.R(16, 194, 367 * n / 8, 16, 'r', {r: 5}) + K.R(16, 194, 367, 16, 'n', {r: 5, s: 'l'}) + K.T(200, 234, `${n} lần nạp · ít nhất ${K.N(n * 62.5, 1)} ms đọc head`, {w: 700}) + K.T(200, 260, `head chiếm ${st.slot} GiB · tổng KL mỗi lần cập nhật không đổi`, {z: 13, c: 'd'});
  },
  say(st) { return st.no ? 'Không được. Chuyển một mẫu sang lần cập nhật khác là đổi công thức huấn luyện, chứ không còn là đổi thứ tự cộng nữa.' : st.pick >= 0 ? `Đang cầm lá ${st.pick + 1}. Bấm một lá khác trong cùng lần cập nhật để đổi chỗ.` : 'Trong một lần cập nhật, cộng trước hay cộng sau cũng ra cùng một tổng. Bạn được tự do xếp lại ở đó.'; },
  goals: [
    {ask: 'Giảm từ 8 xuống còn 6 lần nạp.', ok: st => st.slot === 1 && K.sum(PLAY.headsort.loads(st)) <= 6, say: 'Mỗi cặp cùng teacher đứng cạnh nhau tiết kiệm một lần nạp, mà gradient không đổi.'},
    {ask: 'Vẫn một head, xuống còn 5 lần nạp.', ok: st => st.slot === 1 && K.sum(PLAY.headsort.loads(st)) <= 5, say: 'Mỗi lần cập nhật cần đủ ba teacher. Bạn bớt được lần thứ sáu nhờ để teacher cuối của lần 1 mở đầu lần 2.'},
    {ask: 'Cho GPU giữ 2 head và chỉ nạp 4 lần.', ok: st => st.slot === 2 && K.sum(PLAY.headsort.loads(st)) <= 4, say: 'Bớt một lần nạp, tốn thêm 1 GiB. Lúc nào cũng là đổi bộ nhớ lấy thời gian.'}
  ],
  demo: [e => { e.press(1); e.press(2); e.press(4); e.press(5); }, e => { e.press(6); e.press(7); }, e => e.btn('slot')]
};
PLAY.crash = {
  t: 'Bạn rút phích điện. Hỏng cái gì?',
  hook: 'Đây là tám việc nối nhau của một hệ thống RL. Kéo tia sét tới khoảnh khắc bạn muốn máy sập, rồi đọc xem sau khi bật lại thì chuyện gì bị lặp hoặc bị mất. Bấm ba ô dưới để bật bảo vệ.',
  E: ['token 1', 'token 2', 'token 3', 'gửi lệnh', 'máy chủ +1', 'nhận tin', 'học lô R', 'báo xong'],
  make: () => ({x: .5, g: [0, 0, 0]}),
  after(st) { const x = st.x, n = Math.min(3, Math.floor(x)); return {redo: st.g[0] ? 0 : x < 3 ? n : 0, count: x >= 5 && x < 6 && !st.g[1] ? 2 : 1, learn: x >= 7 && x < 8 && !st.g[2] ? 2 : 1}; },
  drag: {z: (st, x) => { st.x = K.clamp((x - 24) / 44, .1, 7.9); }},
  press(st, id) { st.g[+id] = 1 - st.g[+id]; },
  draw(st, h, zone) {
    const d = this.after(st), X = i => 24 + i * 44, x = X(st.x), G = ['nhật ký token', 'mã hành động', 'bản kê học'];
    const out = (i, n, v, bad) => { const a = 24 + i * 120; return K.R(a, 134, 112, 54, 's3', {r: 8, s: bad ? 'r' : 'l', sw: bad ? 3 : 1.5}) + K.T(a + 56, 154, n, {z: 12, c: 'd'}) + K.T(a + 56, 177, v, {w: 700, z: 16, c: bad ? 'r' : 'g'}); };
    return K.L(24, 78, 376, 78, 'd', {w: 2}) + this.E.map((t, i) => { const on = i + 1 <= st.x, y = i % 2 ? 120 : 103; return K.C(X(i + 1), 78, 7, on ? 'b' : 's3', {s: on ? 'b' : 'd'}) + K.T(Math.min(X(i + 1), 362), y, t, {z: 12, c: on ? 't' : 'd'}); }).join('')
      + K.P([[x + 4, 34], [x - 7, 56], [x + 1, 56], [x - 3, 76], [x + 10, 50], [x + 2, 50], [x + 9, 34]], 'r', {z: 1, f: 'r', w: 1})
      + out(0, 'phải viết lại', d.redo ? d.redo + ' token' : 'không', d.redo > 0) + out(1, 'bộ đếm ngoài đời', d.count, d.count > 1) + out(2, 'số lần học lô R', d.learn, d.learn > 1)
      + G.map((t, i) => { const a = 24 + i * 120, on = st.g[i]; return K.R(a, 212, 112, 40, on ? 'g' : 's2', {r: 9, s: on ? 'g' : 'd', o: on ? .5 : 1}) + K.T(a + 56, 237, (on ? '✓ ' : '') + t, {z: 13, w: on ? 700 : 400}) + zone(i, a, 212, 112, 40, 'Bảo vệ: ' + t, {on: !!on}); }).join('')
      + h('z', x, 26, {c: 'r', r: 9, label: 'Thời điểm máy sập', val: 'sau việc thứ ' + Math.floor(st.x)});
  },
  say(st) { const d = this.after(st), x = st.x; return d.count > 1 ? 'Máy chủ đã cộng rồi nhưng tin trả lời chưa về. Bật lại, agent không biết nên gửi lệnh lần nữa, và bộ đếm thành 2.' : d.learn > 1 ? 'Trainer đã học lô R nhưng chưa kịp báo. Bộ điều phối tưởng lô này chưa dùng nên gửi lại.' : d.redo ? 'Phần đã viết nằm trong bộ nhớ tạm nên mất hết. Câu dài hơn thì dễ gặp cảnh này hơn.' : x >= 5 && x < 6 ? 'Agent gửi lại cùng mã hành động. Máy chủ nhận ra mã cũ, trả lại kết quả cũ và không cộng thêm.' : x >= 7 ? 'Bản kê ghi trọng số và vị trí dữ liệu cùng một lúc, nên lô R không bị học lại.' : 'Sập ở đây thì chạy tiếp được, không có gì bị lặp.'; },
  goals: [
    {ask: 'Tìm khoảnh khắc sập làm bộ đếm ngoài đời thành 2.', ok: st => PLAY.crash.after(st).count === 2, say: 'Khe hở nằm giữa lúc việc đã làm và lúc người gửi biết là đã làm.'},
    {ask: 'Giữ nguyên chỗ sập ấy, bật đúng một bảo vệ để bộ đếm về lại 1.', ok: st => st.x >= 5 && st.x < 6 && K.sum(st.g) === 1 && PLAY.crash.after(st).count === 1, say: 'Nhật ký token không cứu được chỗ này. Phải có mã hành động ở phía máy chủ, nơi việc thật sự xảy ra.'},
    {ask: 'Bật cả nhật ký token lẫn mã hành động. Tìm chỗ sập vẫn gây ra lỗi.', ok: st => st.g[0] && st.g[1] && !st.g[2] && PLAY.crash.after(st).learn === 2, say: 'Cùng một kiểu khe hở, lần này ở phía trainer. Ba chữ phục hồi khác nhau cần ba thứ bảo vệ khác nhau.'}
  ],
  demo: [e => e.drag('z', 24 + 5.5 * 44, 0), e => e.press(1), e => { e.press(0); e.drag('z', 24 + 7.5 * 44, 0); }]
};
PLAY.syncclock = {
  t: 'Lúc nào thì đổi trọng số?',
  hook: 'Trainer cứ 3 giây lại có bản mới. Mỗi lần đổi trọng số, máy sinh phải ngừng 1,2 giây. Bấm chạy rồi tự canh: đổi ít quá thì dữ liệu cũ, đổi nhiều quá thì máy đứng.',
  make: () => ({run: false, t: 0, train: 0, gen: 0, stop: 0, log: [], acc: 0, fix: false}),
  gap(st) { return (st.fix ? .005 : .04) + .05 * (st.train - st.gen); },
  tick(st, dt) {
    st.t += dt; st.train = Math.floor(st.t / 3);
    if (st.stop > 0) { st.stop -= dt; if (st.stop <= 0) { st.stop = 0; st.gen = st.train; } }
    st.acc += dt; if (st.acc >= .2) { st.acc -= .2; st.log.push([this.gap(st), st.stop > 0 ? 1 : 0]); if (st.log.length > 100) st.log.shift(); }
  },
  m(st) { return {idle: st.log.length ? K.sum(st.log.map(a => a[1])) / st.log.length : 0, top: Math.max(0, ...st.log.map(a => a[0])), full: st.log.length >= 100}; },
  btn: [['run', st => st.run ? 'Tạm dừng' : 'Chạy', st => { st.run = !st.run; }], ['sync', 'Đổi trọng số', st => { st.stop = 1.2; }, st => st.run && st.stop <= 0], ['fix', st => st.fix ? 'Kernel đã khớp' : 'Vá cho hai engine khớp', st => { st.fix = true; }, st => !st.fix]],
  draw(st) {
    const d = this.m(st), X = i => 40 + i * 3.4, Y = v => 190 - Math.min(.42, v) * 300, n = st.log.length;
    return K.box(30, 16, 130, 40, 'trainer: bản ' + st.train, 'b', {z: 14}) + K.box(240, 16, 130, 40, 'máy sinh: bản ' + st.gen, st.stop > 0 ? 'r' : 'o', {z: 14}) + K.L(166, 36, 234, 36, st.stop > 0 ? 'r' : 'l', {ar: 1, w: 3})
      + st.log.map((a, i) => a[1] ? K.R(X(i), 74, 3.4, 116, 'r', {r: 0, o: .28}) : '').join('') + K.L(40, 190, 384, 190, 'd', {w: 1.5}) + K.L(40, 74, 40, 190, 'd', {w: 1.5}) + K.L(40, Y(.2), 384, Y(.2), 'g', {da: '5 4', w: 1.5}) + K.T(34, Y(.2) + 4, '0,2', {a: 'end', z: 12, c: 'g'})
      + (n > 1 ? K.P(st.log.map((a, i) => [X(i), Y(a[0])]), 'p', {w: 3}) : '') + K.T(212, 208, '20 giây gần nhất · vùng đỏ là lúc máy đứng', {z: 12, c: 'd'})
      + K.T(104, 236, 'độ lệch cao nhất', {z: 13, c: 'd'}) + K.T(104, 260, K.N(d.top, 3), {w: 700, z: 18, c: d.top <= .2 ? 'g' : 'r'}) + K.T(296, 236, 'thời gian máy đứng', {z: 13, c: 'd'}) + K.T(296, 260, K.pc(Math.round(d.idle * 100) / 100), {w: 700, z: 18, c: d.idle <= .2 ? 'g' : 'r'});
  },
  say(st) { const l = st.train - st.gen; return !st.t ? 'Mô hình đồ chơi: lệch nền giữa hai engine là $0{,}04$, mỗi bản chậm hơn cộng thêm $0{,}05$.' : st.stop > 0 ? 'Đang đổi trọng số. Cả cụm sinh câu đứng chờ.' : l > 3 ? `Máy sinh đang chậm ${l} bản. Câu nó viết ngày càng ít giống mô hình đang học.` : `Máy sinh chậm ${l} bản, độ lệch hiện là $${K.NM(this.gap(st), 3)}$.`; },
  goals: [
    {ask: 'Giữ đủ 20 giây với độ lệch không vượt $0{,}2$ và máy đứng không quá $20\\%$.', ok: st => { const d = PLAY.syncclock.m(st); return d.full && d.top <= .2 && d.idle <= .2; }, say: 'Cứ ba bản đổi một lần là vừa. Đổi mỗi bản thì máy đứng tới 40% thời gian.'},
    {ask: 'Cố tình đổi thật dày để máy đứng hơn $40\\%$ thời gian.', ok: st => { const d = PLAY.syncclock.m(st); return d.full && d.idle > .4; }, say: 'Độ lệch đẹp, nhưng gần nửa cụm máy không viết được chữ nào. Dữ liệu mới nhất cũng có giá của nó.'},
    {ask: 'Đưa độ lệch hiện tại xuống dưới $0{,}03$.', ok: st => st.t > 0 && PLAY.syncclock.gap(st) < .03, say: 'Đổi trọng số bao nhiêu lần cũng không qua được mức nền 0,04. Phần đó do hai engine tính khác nhau, phải vá engine mới hết.'}
  ],
  demo: [e => { e.btn('run'); K.seq(4).forEach(() => { e.tick(9.1); e.btn('sync'); }); }, e => K.seq(16).forEach(() => { e.tick(1.8); if (e.st.stop <= 0) e.btn('sync'); }), e => { e.tick(1.5); e.btn('fix'); e.btn('sync'); e.tick(1.25); }]
};
PLAY.tighten = {
  t: 'Siết ngân sách mà mô hình vẫn học được',
  hook: 'Đồi xanh là độ dài các câu mô hình đang viết. Kéo vạch cam để đặt ngân sách, rồi cho học một đợt. Vượt vạch thì điểm bị ghi đè thành −1. Muốn mô hình viết gọn, nên siết bao nhiêu mỗi lần?',
  make: () => ({mu: 100, b: 130, n: 0, d: 0, tr: [100]}),
  tween: ['mu'],
  acc: l => .9 * (1 - Math.exp(-Math.max(0, l) / 25)),
  q(mu, f) { const s = .2 * mu; let a = 0, w = 0; for (let i = 0; i < 81; i++) { const z = -3.2 + i * .08, p = Math.exp(-z * z / 2); a += p * f(mu + s * z, z); w += p; } return a / w; },
  train(st) { const r = l => l > st.b ? -1 : this.acc(l), m = this.q(st.mu, r), c = this.q(st.mu, (l, z) => (r(l) - m) * z), old = st.mu; st.mu = K.clamp(st.mu + .14 * st.mu * c, 12, 200); st.d = st.mu - old; st.n++; st.tr.push(st.mu); },
  drag: {b: (st, x) => { st.b = Math.round(K.clamp((x - 30) / 2.15, 5, 160)); }},
  btn: [['go', 'Học một đợt', st => PLAY.tighten.train(st), st => st.n < 20]],
  draw(st, h) {
    const X = l => 30 + l * 2.15, s = .2 * st.mu, g = l => Math.exp(-((l - st.mu) ** 2) / 2 / s / s), Y = v => 176 - v * 112, over = this.q(st.mu, l => l > st.b ? 1 : 0), acc = this.q(st.mu, this.acc), lo = Math.max(0, st.mu - 3 * s), hi = Math.min(165, st.mu + 3 * s), cut = K.clamp(st.b, lo, hi);
    const hill = (a, b, c, o) => b - a < .5 ? '' : K.P([[X(a), 176], ...K.curve(g, a, b, X, Y, 40), [X(b), 176]], c, {w: 1, z: 1, f: c, o});
    return hill(lo, cut, 'b', .75) + hill(cut, hi, 'r', .6) + K.L(30, 176, 385, 176, 'd', {w: 1.5}) + [0, 50, 100, 150].map(v => K.T(X(v), 194, v + '%', {z: 12, c: 'd'})).join('') + K.L(X(st.b), 40, X(st.b), 176, 'o', {w: 3}) + K.T(200, 212, 'số token so với lúc đầu', {z: 12, c: 'd'})
      + K.T(76, 238, 'độ dài', {z: 13, c: 'd'}) + K.T(76, 260, K.pc(Math.round(st.mu) / 100), {w: 700, z: 17}) + K.T(200, 238, 'làm đúng', {z: 13, c: 'd'}) + K.T(200, 260, K.pc(Math.round(acc * 1000) / 1000), {w: 700, z: 17, c: acc >= .7 ? 'g' : 'r'}) + K.T(324, 238, 'bị phạt −1', {z: 13, c: 'd'}) + K.T(324, 260, K.pc(Math.round(over * 100) / 100), {w: 700, z: 17, c: 'r'})
      + K.T(385, 20, `đợt ${st.n}`, {a: 'end', z: 13, c: 'd'}) + h('b', X(st.b), 34, {c: 'o', label: 'Ngân sách', val: st.b + '%'});
  },
  say(st) { const o = this.q(st.mu, l => l > st.b ? 1 : 0); return `${st.n ? `Đợt vừa rồi độ dài đổi $${K.NM(st.d, 1)}$ điểm. ` : ''}${o > .97 ? 'Gần như câu nào cũng bị −1. Mọi câu cùng điểm thì không câu nào được khen hơn câu nào.' : o < .03 ? 'Gần như không câu nào chạm vạch, nên không có lý do gì để viết gọn.' : 'Có câu lọt, có câu vượt. Chính sự khác nhau ấy dạy mô hình viết gọn.'}`; },
  goals: [
    {ask: 'Đưa độ dài xuống dưới $75\\%$.', ok: st => st.mu < 75, say: 'Vạch nằm giữa đồi thì mỗi đợt mô hình co lại được một đoạn. Bạn phải dời vạch theo nó.'},
    {ask: 'Siết thật gắt: đặt vạch sao cho học một đợt mà độ dài gần như đứng yên (dưới $0{,}5$ điểm).', ok: st => st.n > 0 && Math.abs(st.d) < .5 && st.b < st.mu * .6, say: 'Phạt tất cả cũng như không phạt ai. Ngân sách quá chặt làm mất tín hiệu, chứ không làm mô hình cố hơn.'},
    {ask: 'Đưa độ dài xuống $45\\%$ hoặc thấp hơn mà vẫn làm đúng từ $70\\%$, trong tổng cộng không quá 14 đợt.', ok: st => st.mu <= 45 && st.n <= 14 && PLAY.tighten.q(st.mu, PLAY.tighten.acc) >= .7, say: 'Siết từng nấc, mỗi nấc vừa đủ để khoảng một nửa số câu còn lọt. Xuống sâu hơn nữa thì độ chính xác bắt đầu rơi.'}
  ],
  demo: [e => { while (e.st.mu >= 75) { e.drag('b', 30 + e.st.mu * 2.15, 0); e.btn('go'); } }, e => { e.drag('b', 30 + 15 * 2.15, 0); e.btn('go'); }, e => { while (e.st.mu > 45) { e.drag('b', 30 + e.st.mu * 2.15, 0); e.btn('go'); } }]
};

}

{ const K = ANIM_V5.kit;
/* RL thực chiến: nhóm im lặng, đề như công tắc, một tham số hai phía, máy sinh lệch */
const rail = (h, id, y, name, u, val, o = {}) => K.L(140, y, 320, y, 'l', {w: 4}) + K.T(122, y + 5, name, {a: 'end', z: 13, c: 'd'}) + K.T(340, y + 5, val, {a: 'start', w: 700}) + h(id, 140 + 180 * u, y, {c: o.c || 'p', r: 9, label: o.label || name, val});
const railAt = x => K.clamp((x - 140) / 180, 0, 1);

PLAY.silence = {
  t: 'Phá sự im lặng của cả nhóm',
  hook: 'Mỗi hàng là tám câu trả lời cho một đề. Ô hồng là câu chép đáp án và bị phạt, ô xanh là câu làm thật. Hàng nào chỉ có một màu thì không dạy được gì. Hãy tìm cách làm mô hình bớt chép.',
  make: () => ({c: .97, c0: .97, n: 0, pen: 3, force: false}),
  tween: ['c'],
  quiet(st) { return st.force ? (1 - st.c) ** 7 : st.c ** 8 + (1 - st.c) ** 8; },
  groups(st) { const r = K.rng(4021 + st.n * 977); K.seq(5).forEach(() => r()); return K.seq(6, () => K.seq(8, i => { const u = r(); return st.force && i === 7 ? 0 : u < st.c ? 1 : 0; })); },
  drag: {c: (st, x) => { st.c = Math.round(K.clamp((x - 226) / 154, .02, .98) * 100) / 100; st.c0 = st.c; st.n = 0; }},
  btn: [
    ['pen', st => st.pen === 3 ? 'Phạt nặng gấp 10' : 'Phạt nhẹ lại', st => { st.pen = st.pen === 3 ? 30 : 3; }],
    ['force', st => st.force ? 'Thôi ép' : 'Ép một câu làm thật', st => { st.force = !st.force; }],
    ['go', 'Học một bước', st => { const pull = K.sum(PLAY.silence.groups(st).map(g => { const k = K.sum(g); return Math.sqrt(k * (8 - k)) / 8; })) / 6; st.c = K.sig(Math.log(st.c / (1 - st.c)) - 2.5 * pull); st.n++; }, st => st.n < 30 && st.c > .03]
  ],
  draw(st, h) {
    const g = this.groups(st), X = c => 226 + c * 154, Y = v => 168 - v * 118, f = c => st.force ? (1 - c) ** 7 : c ** 8 + (1 - c) ** 8, mixed = g.map(a => K.sum(a)).find(k => k > 0 && k < 8);
    return g.map((a, j) => { const k = K.sum(a), mute = k === 0 || k === 8; return a.map((v, i) => K.R(16 + i * 21, 42 + j * 24, 18, 18, v ? 'r' : 'g', {o: mute ? .28 : 1, ...(st.force && i === 7 ? {s: 't'} : {})})).join('') + (mute ? K.L(14, 51 + j * 24, 184, 51 + j * 24, 'd', {w: 1.5}) : ''); }).join('')
      + K.T(100, 28, `${g.filter(a => K.sum(a) % 8 === 0).length} trên 6 nhóm im lặng`, {z: 13, w: 700})
      + K.L(226, 168, 380, 168, 'd', {w: 1.5}) + K.P(K.curve(f, 0, 1, X, Y, 70), 'b') + K.T(303, 28, 'tỉ lệ nhóm im lặng', {z: 13, c: 'b'}) + K.T(303, 196, 'tỉ lệ câu chép', {z: 13, c: 'd'})
      + h('c', X(st.c), K.clamp(Y(f(st.c)), 50, 168), {c: 'o', label: 'Tỉ lệ câu chép', val: K.pc(st.c)})
      + K.T(200, 222, `chép ${K.pc(st.c)} · sau ${st.n} bước`, {w: 700, z: 16}) + K.T(200, 244, `điểm thô: chép −${st.pen}, làm thật 0`, {z: 13, c: 'd'})
      + K.T(200, 264, mixed ? `advantage (hàng ${g.findIndex(a => K.sum(a) === mixed) + 1}): chép −${K.N(Math.sqrt((8 - mixed) / mixed))}, làm thật +${K.N(Math.sqrt(mixed / (8 - mixed)))}` : 'advantage: bằng 0 ở mọi hàng', {z: 13, c: 'd'});
  },
  say(st) { return `Với tỉ lệ chép $${K.NM(100 * st.c, 0)}\\%$, trung bình cứ 100 nhóm thì $${K.NM(100 * this.quiet(st), 1)}$ nhóm im lặng. ${st.pen === 30 ? 'Mức phạt đã gấp mười, nhưng nhìn dòng advantage mà xem.' : 'Hàng bị gạch ngang không góp gì vào bước học.'}`; },
  goals: [
    {ask: 'Phạt nặng gấp 10 rồi học một bước. Dòng advantage có đổi vì mức phạt không?', ok: st => st.pen === 30 && st.n >= 1, say: 'Không. Nhóm chỉ có hai mức điểm, nên chia cho độ lệch chuẩn là mất luôn độ lớn của hình phạt.'},
    {ask: 'Kéo về ít nhất 96% chép, rồi xuống dưới 50% trong tối đa 5 bước.', ok: st => st.c0 >= .96 && st.n > 0 && st.n <= 5 && st.c < .5, say: 'Bạn đã đặt một câu làm thật vào mỗi nhóm. Có người để so thì bước nào cũng học được.'},
    {ask: 'Thôi ép. Tìm tỉ lệ chép mà chưa tới 1% số nhóm im lặng.', ok: st => !st.force && PLAY.silence.quiet(st) < .01, say: 'Phải ở gần một nửa. Quá dễ hay quá khó thì cả nhóm đều giống nhau, và nhóm giống nhau thì im.'}
  ],
  demo: [e => { e.btn('pen'); e.btn('go'); }, e => { e.drag('c', 226 + .97 * 154, 0); e.btn('force'); K.seq(5).forEach(() => { if (e.st.c >= .5) e.btn('go'); }); }, e => { e.btn('force'); e.drag('c', 303, 0); }]
};

PLAY.litwindows = {
  t: 'Thắp đèn cả tòa nhà với mười hai lượt dạy',
  hook: 'Mỗi cửa sổ là một đề, số trên đó là kết quả tám lần thử. Bấm một cửa sổ để dồn một lượt dạy vào đề ấy. Có đề sắp bật, có đề không bao giờ bật. Bạn sẽ dồn vào đâu?',
  p0: [.03, .5, 0, .95, 0, .35, .9, .02, .6, .97, .04, 0],
  make: () => ({u: Array(12).fill(0), m: Array(12).fill(0), left: 12, re: 0, tr: [4.36 / 12], last: -1}),
  p(st, i) { const a = this.p0[i]; return a ? K.sig(Math.log(a / (1 - a)) + 1.2 * st.u[i]) : 0; },
  seen(st, i) { const r = K.rng(311 + i * 7331 + st.u[i] * 577 + st.m[i] * 15013), p = this.p(st, i); K.seq(4).forEach(() => r()); return K.sum(K.seq(8, () => r() < p ? 1 : 0)); },
  mean(st) { return K.sum(K.seq(12, i => this.p(st, i))) / 12; },
  press(st, id) { if (!st.left) return; const i = +id; st.u[i]++; st.left--; st.last = i; st.tr.push(this.mean(st)); },
  btn: [['re', 'Đo lại, không dạy gì', st => { st.m = st.m.map(x => x + 1); st.re++; st.last = -1; }]],
  draw(st, h, zone) {
    const X = i => 252 + i * 10.5, Y = v => 180 - v * 150;
    return K.R(14, 22, 216, 176, 's3', {r: 6}) + K.seq(12, i => { const x = 22 + i % 4 * 51, y = 30 + Math.floor(i / 4) * 54, k = this.seen(st, i), dead = !st.left && !this.p0[i];
      return K.R(x, y, 46, 48, 's2', {r: 4, s: st.last === i ? 't' : 'l', sw: st.last === i ? 2.5 : 1.5}) + K.R(x + 3, y + 3, 40, 42, 'o', {r: 3, o: .06 + .5 * k / 8}) + K.T(x + 23, y + 29, k + '/8', {w: 700}) + (dead ? K.L(x + 6, y + 42, x + 40, y + 6, 'r', {w: 3}) : '') + zone(i, x, y, 46, 48, `Dạy đề ${i + 1}, đang đúng ${k} trên 8`); }).join('')
      + K.L(252, 180, 384, 180, 'd', {w: 1.5}) + K.L(252, 30, 252, 180, 'd', {w: 1.5}) + K.L(252, Y(.75), 384, Y(.75), 'r', {da: '5 4', w: 1.5}) + K.T(318, Y(.75) - 7, 'trần', {z: 12, c: 'r'}) + K.P(st.tr.map((v, i) => [X(i), Y(v)]), 'b', {w: 3}) + K.C(X(st.tr.length - 1), Y(st.tr.at(-1)), 5, 'b') + K.T(318, 198, 'số lượt đã dạy', {z: 12, c: 'd'})
      + K.seq(12, i => K.C(30 + i * 17, 222, 6, i < st.left ? 'o' : 's3')).join('') + K.T(240, 227, `còn ${st.left} lượt`, {a: 'start', z: 13, c: 'd'}) + K.T(200, 262, `tỉ lệ đúng trung bình: ${K.N(st.tr.at(-1))}`, {w: 700, z: 16});
  },
  say(st) { const i = st.last; if (!st.left) return 'Hết lượt. Các ô bị gạch là đề bất khả: đổ bao nhiêu lượt cũng không bật. Chúng đặt ra cái trần $0{,}75$.'; if (i < 0) return st.re ? 'Không ai học thêm gì, đường xanh đứng yên, vậy mà vài cửa sổ vẫn đổi sáng.' : 'Mỗi lượt dạy đẩy logit của đề lên một nấc bằng nhau. Nấc ấy đáng giá nhất khi đề đang ở quanh một nửa.'; const g = st.tr.at(-1) - st.tr.at(-2); return `Lượt vừa rồi nâng trung bình thêm $${K.NM(g, 3)}$. ${g < .001 ? 'Không nhích chút nào. Đề quá khó, hay đề hỏng?' : g > .01 ? 'Đáng tiền: đề này đang ở đoạn dốc.' : 'Ít quá. Đề này gần như chưa thấy câu đúng, hoặc đã giỏi sẵn.'}`; },
  goals: [
    {ask: 'Chọn một đề đang nửa sáng nửa tối và dạy cho tới khi nó đúng trên 85%.', ok: st => [1, 5, 8].some(i => PLAY.litwindows.p(st, i) > .85), say: 'Chỉ hai, ba lượt. Đề ở đoạn giữa bật lên rất nhanh.'},
    {ask: 'Đưa trung bình lên ít nhất $0{,}52$ trước khi hết 12 lượt.', ok: st => PLAY.litwindows.mean(st) >= .52, say: 'Bạn đã dồn lượt vào các đề sắp bật. Rải đều cho mọi cửa sổ thì phần lớn lượt rơi vào chỗ không còn gì để học hoặc không học được.'},
    {ask: 'Bấm “Đo lại” hai lần và tìm cửa sổ đổi sáng dù không được dạy.', ok: st => st.re >= 2, say: 'Đo bằng tám lần thử thì may rủi đủ làm một đề đứng yên trông như đang bật tắt.'}
  ],
  demo: [e => { e.press(1); e.press(1); }, e => { for (const i of [5, 5, 5, 8, 8, 10, 10, 10, 10]) e.press(i); }, e => { e.btn('re'); e.btn('re'); }]
};

PLAY.tugrope = {
  t: 'Hai đội kéo chung một sợi dây',
  hook: 'Mô hình chỉ có một tham số: nút dây lệch về A thì việc A giỏi lên, việc B kém đi đúng chừng ấy. Bạn chọn dữ liệu lấy bao nhiêu phần từ A, rồi cho nó học.',
  make: () => ({th: 0, s: .5, d: .8, t: 0, still: 0, tr: [], run: false}),
  score(st) { const a = K.sig(st.th); return {a, b: 1 - a, data: st.s * a + (1 - st.s) * (1 - a), real: st.d * a + (1 - st.d) * (1 - a)}; },
  drag: {s: (st, x) => { st.s = Math.round(railAt(x) * 20) / 20; }, d: (st, x) => { st.d = Math.round(railAt(x) * 20) / 20; }},
  tick(st, dt) { const v = this.score(st); st.th = K.clamp(st.th + dt * 4 * (2 * st.s - 1) * v.a * v.b, -4, 4); st.t += dt; st.still = st.s === .5 ? st.still + dt : 0; st.tr.push([st.t, v.data, v.real]); if (st.tr.length > 720) st.tr.shift(); },
  btn: [['run', st => st.run ? 'Tạm dừng' : 'Cho học', st => { st.run = !st.run; }]],
  draw(st, h) {
    const v = this.score(st), x = 200 - st.th * 32, f = 170 * v.a * v.b, t0 = Math.max(0, st.t - 12), X = t => 50 + (t - t0) / 12 * 320, Y = y => 176 - y * 84, pts = st.tr.filter((_, i) => i % 6 === 0 || i === st.tr.length - 1);
    return K.L(56, 46, 344, 46, 'd', {w: 5}) + K.L(200, 34, 200, 58, 'l', {w: 2}) + K.C(36, 46, 20, 'b') + K.C(364, 46, 20, 'o') + K.T(36, 51, 'A', {w: 700, c: 's2'}) + K.T(364, 51, 'B', {w: 700, c: 's2'}) + K.L(x, 70, x - f * st.s, 70, 'b', {ar: 1, w: 3}) + K.L(x, 70, x + f * (1 - st.s), 70, 'o', {ar: 1, w: 3}) + K.C(x, 46, 9, 'p')
      + K.T(110, 34, `A đúng ${K.pc(v.a)}`, {z: 13, c: 'b', w: 700}) + K.T(290, 34, `B đúng ${K.pc(v.b)}`, {z: 13, c: 'o', w: 700})
      + K.L(50, 92, 50, 176, 'd', {w: 1.5}) + K.L(50, 176, 380, 176, 'd', {w: 1.5}) + K.L(50, Y(.5), 380, Y(.5), 'l', {da: '4 4', w: 1.5}) + K.T(44, 96, '1', {a: 'end', z: 12, c: 'd'}) + K.T(44, 180, '0', {a: 'end', z: 12, c: 'd'})
      + K.P(pts.map(a => [X(a[0]), Y(a[1])]), 'g', {w: 2.5, da: '6 3'}) + K.P(pts.map(a => [X(a[0]), Y(a[2])]), 'r', {w: 3}) + K.T(60, 197, 'điểm trên dữ liệu ' + K.N(v.data), {a: 'start', z: 13, c: 'g', w: 700}) + K.T(378, 197, 'điểm khi dùng thật ' + K.N(v.real), {a: 'end', z: 13, c: 'r', w: 700})
      + rail(h, 's', 225, 'dữ liệu từ A', st.s, K.pc(st.s), {label: 'Phần dữ liệu lấy từ A'}) + rail(h, 'd', 258, 'dùng thật gặp A', st.d, K.pc(st.d), {c: 'r', label: 'Phần việc A khi dùng thật'});
  },
  say(st) { const v = this.score(st); return st.s === .5 ? 'Dữ liệu chia đôi: hai mũi tên luôn dài bằng nhau, nên tổng lực bằng 0 ở mọi vị trí của nút dây.' : v.real < .45 && v.data > .55 ? 'Đường xanh lá nói mô hình đang giỏi lên. Đường hồng, tức người dùng thật, nói ngược lại.' : `Dữ liệu nghiêng về ${st.s > .5 ? 'A' : 'B'} nên nút dây đi về phía ấy. Điểm khi dùng thật là $${K.NM(v.real)}$.`; },
  goals: [
    {ask: 'Để dữ liệu chia đôi 50/50 và cho học ít nhất 3 giây.', ok: st => st.still >= 3, say: 'Không nhúc nhích. Thêm dữ liệu 50/50 chỉ làm hai đội kéo mạnh ngang nhau.'},
    {ask: 'Đưa A lên đúng ít nhất 80%.', ok: st => K.sig(st.th) >= .8, say: 'Được, và B rơi xuống dưới 20%. Chung một tham số thì bên này được bao nhiêu, bên kia mất bấy nhiêu.'},
    {ask: 'Người dùng vẫn chủ yếu cần A. Hãy làm điểm trên dữ liệu vượt $0{,}6$ trong khi điểm khi dùng thật dưới $0{,}4$.', ok: st => { const v = PLAY.tugrope.score(st); return st.d > .5 && v.data > .6 && v.real < .4; }, say: 'Chỉ cần dữ liệu lệch nhầm phía. Bảng theo dõi báo tiến bộ, còn kỹ năng A vừa học đã bị quên.'}
  ],
  demo: [e => { e.btn('run'); e.tick(3.1); }, e => { e.drag('s', 320, 0); e.tick(4); }, e => { e.drag('s', 158, 0); e.tick(9); }]
};

PLAY.drifter = {
  t: 'Canh lúc máy sinh kéo mô hình trôi đi',
  hook: 'Mọi token đều được 1 điểm, nhưng máy sinh hơi thiên về token 3. Cho nó học và nhìn cột token 3. Score centering là cái phanh: bạn bật lúc nào?',
  make: () => ({z: [0, 0, 0, 0], e: .3, n: 0, cen: false, rew: false, hold: 0, acc: 0, run: false}),
  tween: ['z'],
  pq(st) { return {p: K.soft(st.z), q: K.soft([st.z[0], st.z[1], st.z[2] + st.e, st.z[3] - st.e])}; },
  one(st) { const {p, q} = this.pq(st), w = q.map((a, i) => a * (st.rew && !i ? 1.05 : 1)), m = K.sum(w); st.z = st.z.map((z, i) => z + w[i] - m * (st.cen ? q[i] : p[i])); st.n++; const b = K.soft(st.z)[2]; st.hold = st.cen && !st.rew && b > .4 && b < .5 ? st.hold + 1 : 0; },
  drag: {e: (st, x) => { st.e = Math.round(railAt(x) * 12) / 20; }},
  tick(st, dt) { st.acc += dt * 60; while (st.acc >= 1) { st.acc--; this.one(st); } },
  btn: [
    ['run', st => st.run ? 'Tạm dừng' : 'Cho học', st => { st.run = !st.run; }],
    ['cen', st => st.cen ? 'Tắt centering' : 'Bật centering', st => { st.cen = !st.cen; }],
    ['rew', st => st.rew ? 'Mọi token 1 điểm' : 'Token 1 hơn 0,05', st => { st.rew = !st.rew; }],
    ['zero', 'Về chia đều', st => { st.z = [0, 0, 0, 0]; st.n = 0; st.hold = 0; st.run = false; }]
  ],
  draw(st, h) {
    const {p, q} = this.pq(st), Y = v => 196 - v * 138;
    return K.R(214, Y(.5), 72, 15, 'g', {o: .22, r: 2}) + K.L(40, 196, 370, 196, 'd', {w: 1.5}) + K.seq(4, i => { const x = 54 + i * 80; return K.R(x, Y(p[i]), 36, 196 - Y(p[i]), i === 2 ? 'r' : i ? 'b' : 'g') + K.R(x + 40, Y(q[i]), 12, 196 - Y(q[i]), 'o', {o: .7, r: 2}) + K.T(x + 18, Y(p[i]) - 7, K.pc(p[i]), {z: 13, w: 700}) + K.T(x + 26, 216, `token ${i + 1}`, {z: 13, c: 'd'}); }).join('')
      + K.T(200, 24, `${st.n} bước · centering ${st.cen ? 'BẬT' : 'tắt'}`, {w: 700}) + rail(h, 'e', 250, 'máy sinh lệch', st.e / .6, K.N(st.e), {c: 'o', label: 'Độ lệch logit của máy sinh'});
  },
  say(st) { const {p} = this.pq(st); return `${st.rew ? 'Token 1 là câu tốt nhất, hơn các token khác $0{,}05$ điểm.' : 'Không ai được khen riêng, điểm nào cũng bằng 1.'} ${st.cen ? 'Phần trôi đã bị trừ đi, chỉ còn tín hiệu thật.' : st.e < .01 ? 'Máy sinh khớp trainer nên không có phần trôi.' : p[2] > .6 ? 'Vậy mà token 3 đã nuốt gần hết xác suất.' : 'Cột cam mảnh là máy sinh: nó luôn nhô hơn ở token 3, và mô hình đuổi theo.'}`; },
  goals: [
    {ask: 'Giữ mọi token 1 điểm và tắt centering. Để token 3 vượt 90%.', ok: st => !st.rew && !st.cen && K.soft(st.z)[2] > .9, say: 'Không câu nào hay hơn câu nào, mà mô hình vẫn sụp vào một token. Nó học thói quen của máy sinh.'},
    {ask: 'Về chia đều rồi chạy lại. Bật centering đúng lúc token 3 nằm trong dải xanh 40–50%, giữ thêm 150 bước.', ok: st => st.hold >= 150, say: 'Nó dừng đúng chỗ bạn phanh. Centering xóa phần trôi, nhưng không kéo mô hình quay về.'},
    {ask: 'Cho token 1 hơn $0{,}05$ điểm và đưa nó lên trên 75%.', ok: st => st.rew && K.soft(st.z)[0] > .75, say: 'Phần trôi hết che tín hiệu nên một lợi thế rất nhỏ cũng thắng. Tắt centering, token 1 sẽ chìm.'}
  ],
  demo: [e => { e.btn('run'); e.tick(6); }, e => { e.btn('zero'); e.btn('run'); while (K.soft(e.st.z)[2] < .43) e.tick(1 / 60); e.btn('cen'); e.tick(2.7); }, e => { e.btn('rew'); e.tick(10); }]
};

}

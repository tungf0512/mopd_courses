{ const K = ANIM_V5.kit;
/* Softmax bão hòa, softmax theo khối, tô mask, ALiBi, RoPE. */
PLAY.sleepyhead = {
  t: 'Head nhìn sai mà lại quá tự tin',
  hook: 'Head này đang dồn trọng số $p$ vào nhầm token, và việc học là kéo $p$ xuống. Kéo chấm cam để chọn điểm của token sai cao hơn token đúng bao nhiêu, rồi bấm học.',
  make: () => ({a: 6, a0: 6, n: 0, on: false}),
  p: (st, a = st.a) => K.sig(a / (st.on ? 4 : 1)),
  pull(st) { const p = this.p(st); return p * p * (1 - p) / (st.on ? 4 : 1); },
  drag: { a: (st, x) => { st.a = K.clamp(Math.round((x - 134) / 18 * 4) / 4, 0, 12); st.a0 = st.a; st.n = 0; } },
  tween: ['a'],
  btn: [['go', 'Học 20 bước', st => { const g = PLAY.sleepyhead; for (let i = 0; i < 20; i++) st.a = Math.max(-6, st.a - 14 * g.pull(st)); st.n += 20; }, st => st.n < 400], ['div', st => st.on ? 'Bỏ phép chia' : 'Chia điểm cho √16', st => { st.on = !st.on; st.a = st.a0; st.n = 0; }]],
  draw(st, h) {
    const X = a => 134 + 18 * a, Y = p => 186 - 150 * p, p = this.p(st), s = this.pull(st) * 14;
    return K.R(20, Y(.2), 360, 30, 'g', {r: 0, o: .14}) + K.T(376, Y(.2) + 20, 'đã sửa xong: p dưới 20%', {a: 'end', z: 12, c: 'g'}) + K.L(20, 186, 380, 186, 'd', {w: 1.5}) + K.L(134, 186, 134, 26, 'l', {da: '3 4'}) + K.T(26, 30, 'p', {a: 'start', z: 13, c: 'd'}) + K.P(K.curve(a => this.p(st, a), -6, 13, X, Y), 'b', {w: 3})
      + [-4, 0, 4, 8, 12].map(a => K.T(X(a), 204, a, {z: 12, c: 'd'})).join('') + K.T(200, 222, 'token sai hơn token đúng bao nhiêu điểm', {z: 13, c: 'd'}) + (st.n ? K.C(X(st.a0), Y(this.p(st, st.a0)), 6, 'n', {s: 'o'}) : '') + (s > .02 && st.a > -4.5 ? K.L(X(st.a), Y(p) - 22, X(st.a) - 12 - 60 * s, Y(p) - 22, 'g', {ar: 1, w: 3}) : '')
      + K.T(20, 258, `p = ${K.N(100 * p, 2)}%`, {a: 'start', z: 17, w: 700}) + K.T(380, 258, `đã học ${st.n} bước · bước tới dời ${K.N(s, 3)}`, {a: 'end', z: 13, c: 'd'}) + h('a', X(st.a), Y(p), {label: 'Chênh lệch điểm', val: K.N(st.a, 1)});
  },
  say(st) { const p = this.p(st), t = p * (1 - p); return p < .2 ? 'Head đã thôi nhìn nhầm chỗ.' : `Độ dốc của softmax ở đây là $p(1-p)\\approx ${K.NM(t, t < .01 ? 5 : 3)}$. ${t < .01 ? 'Đường cong gần như phẳng, nên tín hiệu sửa cũng gần như mất.' : 'Đường cong còn dốc nên head còn nghe được lời sửa.'}`; },
  goals: [
    {ask: 'Chưa chia gì cả. Chọn một chênh lệch từ 2 trở lên mà head vẫn học được, đưa $p$ xuống dưới $20\\%$.', ok: st => !st.on && st.a0 >= 2 && st.n > 0 && PLAY.sleepyhead.p(st) < .2, say: 'Chênh vài điểm thì đường cong còn dốc, sai vẫn sửa nhanh.'},
    {ask: 'Tìm chỗ mà học 100 bước, $p$ vẫn giảm chưa tới $1\\%$.', ok: st => !st.on && st.n >= 100 && PLAY.sleepyhead.p(st, st.a0) - PLAY.sleepyhead.p(st) < .01, say: 'Sai hoàn toàn mà gần như không có gradient. Loss vẫn cao, còn head thì ngủ.'},
    {ask: 'Giữ chênh lệch từ 8 điểm trở lên, tìm cách để head sửa xong trong 100 bước.', ok: st => st.a0 >= 8 && st.n > 0 && st.n <= 100 && PLAY.sleepyhead.p(st) < .2, say: 'Chia cho $\\sqrt{16}$ kéo điểm về lại vùng dốc. Phép chia không làm head thông minh hơn, nó chỉ giữ cho head còn học được.'}
  ],
  demo: [e => { e.drag('a', 134 + 54, 0); e.btn('go'); e.btn('go'); }, e => { e.drag('a', 134 + 18 * 9, 0); K.seq(5).forEach(() => e.btn('go')); }, e => { e.btn('div'); K.seq(5).forEach(() => e.btn('go')); }]
};
PLAY.vali = {
  t: 'Xếp hành lý mang sang khối sau',
  hook: 'Mỗi cột là một key: chiều cao là điểm số, số trên đầu là value. Khối xanh tính xong thì bị xóa, chỉ giữ lại những thẻ bạn chọn mang sang. Bấm chọn thẻ sao cho kết quả gộp vẫn đúng.',
  s: [.2, 1.2, .3, 2, .5, 3.1, 1, .4], v: [1, 4, 2, 0, 5, 9, 3, 6],
  card: {y: ['y', 'kết quả'], n: ['n', 'số key'], m: ['m', 'điểm cao nhất'], l: ['l', 'mẫu số'], u: ['u', 'tử số']},
  make: () => ({cut: 4, has: [], fit: []}),
  step: 44,
  half(a, b) { const s = this.s.slice(a, b), v = this.v.slice(a, b), m = Math.max(...s), l = K.sum(s.map(x => Math.exp(x - m))), u = K.sum(s.map((x, i) => Math.exp(x - m) * v[i])); return {m, l, u, y: u / l, n: b - a}; },
  parts(st) {
    const A = this.half(0, st.cut), B = this.half(st.cut, 8), all = this.half(0, 8).y, q = k => st.has.includes(k); let out;
    if (!q('y') && !q('u')) out = B.y;
    else { const l = q('l') ? A.l : null, y = q('y') ? A.y : l ? A.u / l : A.u; let wa = 1, wb = 1; if (l && q('m')) { wa = l * Math.exp(A.m - B.m); wb = B.l; } else if (l) { wa = l; wb = B.l; } else if (q('m')) { wa = Math.exp(A.m - B.m); } else if (q('n')) { wa = A.n; wb = B.n; } out = (wa * y + wb * B.y) / (wa + wb); if (q('u') && l && q('m')) out = (A.u * Math.exp(A.m - B.m) + B.u) / (wa + wb); }
    return {A, B, all, out, ok: Math.abs(out - all) < 1e-6};
  },
  note(st) { if (this.parts(st).ok) { if (!st.fit.includes(st.cut)) st.fit = [...st.fit, st.cut]; } else st.fit = []; },
  drag: { cut: (st, x) => { const c = K.clamp(Math.round((x - 24) / 44), 1, 7); if (c !== st.cut) { st.cut = c; PLAY.vali.note(st); } } },
  press(st, id) { if (st.has.includes(id)) st.has = st.has.filter(k => k !== id); else if (st.has.length < 3) st.has = [...st.has, id]; st.fit = []; this.note(st); },
  draw(st, h, zone) {
    const d = this.parts(st), X = i => 28 + i * 44;
    return this.s.map((s, i) => { const a = i < st.cut, c = a ? 'b' : 'o', H = 10 + 26 * s; return K.R(X(i), 132 - H, 34, H, c, {r: 4, o: a ? .45 : .9}) + K.T(X(i) + 17, 126 - H, this.v[i], {z: 14, w: 700}); }).join('') + K.L(20, 132, 380, 132, 'd', {w: 1.5}) + K.L(22 + 44 * st.cut, 24, 22 + 44 * st.cut, 140, 't', {w: 2, da: '4 4'})
      + K.T(22, 152, `khối trước: riêng nó ra ${K.N(d.A.y)}`, {a: 'start', z: 12, c: 'b'}) + K.T(380, 152, `khối sau: riêng nó ra ${K.N(d.B.y)}`, {a: 'end', z: 12, c: 'o'})
      + Object.keys(this.card).map((k, i) => { const on = st.has.includes(k), x = 20 + i * 73; return K.R(x, 164, 66, 56, on ? 'p' : 's3', {r: 8, s: on ? 'p' : 'l', o: on ? .35 : 1}) + K.T(x + 33, 186, k + ' = ' + K.N(d.A[k], 1), {z: 13, w: 700}) + K.T(x + 33, 208, k === 'm' ? 'cao nhất' : this.card[k][1], {z: 12, c: on ? 't' : 'd'}) + zone(k, x, 164, 66, 56, `Thẻ ${k}, ${this.card[k][1]}`, {on}); }).join('')
      + K.T(20, 252, 'gộp ra ' + K.N(d.out, 3), {a: 'start', z: 17, w: 700, c: d.ok ? 'g' : 'r'}) + K.T(380, 252, 'tính cả hàng ra ' + K.N(d.all, 3), {a: 'end', z: 14, c: 'g'}) + K.T(20, 272, `mang ${st.has.length}/3 thẻ`, {a: 'start', z: 12, c: 'd'}) + h('cut', 22 + 44 * st.cut, 20, {c: 't', r: 9, label: 'Chỗ cắt khối', val: st.cut + ' key ở khối trước'});
  },
  say(st) { const d = this.parts(st), q = k => st.has.includes(k); return d.ok ? 'Tử và mẫu của khối trước đã được đưa về cùng mốc với khối sau, nên cộng được.' : !q('y') && !q('u') ? 'Khối sau không biết khối trước từng thấy value nào.' : q('l') && !q('m') ? 'Có mẫu số nhưng thiếu mốc $m$: hai mẫu số đang đo bằng hai thước khác nhau.' : q('l') ? '' : 'Hai kết quả riêng đang được pha theo tỉ lệ đoán chừng, vì không biết mẫu số của khối trước.'; },
  goals: [
    {ask: 'Mang $y$ và $n$ rồi xem trung bình theo số key lệch bao nhiêu.', ok: st => st.has.includes('y') && st.has.includes('n') && !PLAY.vali.parts(st).ok, say: 'Khối nhiều key chưa chắc nặng hơn. Trọng số nằm ở tổng của $e^{s}$, không ở số key.'},
    {ask: 'Chọn ba thẻ, không có $y$, để kết quả đúng. Rồi dời chỗ cắt sang hai nơi khác, nó phải vẫn đúng.', ok: st => !st.has.includes('y') && st.fit.length >= 3, say: 'Bộ ba $(m,l,u)$ đúng ở mọi chỗ cắt. FlashAttention tính từng khối được là nhờ vậy.'},
    {ask: 'Giờ mang $y$ thay cho một thẻ mà vẫn đúng ở ba chỗ cắt.', ok: st => st.has.includes('y') && st.fit.length >= 3, say: '$y=u/l$, nên có $l$ thì $y$ và $u$ thay nhau được. Kết quả riêng vẫn dùng được, miễn là mang kèm mẫu số và mốc của nó.'}
  ],
  demo: [e => { e.press('y'); e.press('n'); }, e => { ['y', 'n', 'm', 'l', 'u'].forEach(k => e.press(k)); [3, 5].forEach(c => e.drag('cut', 24 + 44 * c, 0)); }, e => { e.press('u'); e.press('y'); [4, 6].forEach(c => e.drag('cut', 24 + 44 * c, 0)); }]
};
PLAY.whosees = {
  t: 'Ba chiếc mask hỏng, sửa giúp',
  hook: 'Mỗi hàng là một token đang đọc, mỗi cột là một token được đọc. Ô sáng là được nhìn. Bấm ô để bật hoặc tắt. Bên phải chỉ báo có bao nhiêu ô sai, không báo ô nào.',
  sets: [
    {name: 'Mask cho mô hình đoán từ kế tiếp', row: ['mèo', 'đuổi', 'chuột', 'qua'], col: ['mèo', 'đuổi', 'chuột', 'qua'], ok: (i, j) => j <= i, bug: () => 1},
    {name: 'Hai tài liệu A và B ghép chung một chuỗi', row: ['A1', 'A2', 'B1', 'B2'], col: ['A1', 'A2', 'B1', 'B2'], ok: (i, j) => j <= i && (i < 2) === (j < 2), bug: (i, j) => j <= i ? 1 : 0},
    {name: 'Cache đã có 0, 1, 2. Token mới: 3 và 4', row: ['vị trí 3', 'vị trí 4'], col: ['0', '1', '2', '3', '4'], ok: (i, j) => j <= i + 3, bug: (i, j) => j <= i ? 1 : 0}
  ],
  make: () => ({n: 0, m: PLAY.whosees.fresh(0), done: []}),
  fresh(n) { const q = this.sets[n]; return q.row.map((_, i) => q.col.map((_, j) => q.bug(i, j))); },
  bad(st) { const q = this.sets[st.n]; let leak = 0, blind = 0; st.m.forEach((r, i) => r.forEach((v, j) => { if (v && !q.ok(i, j)) leak++; if (!v && q.ok(i, j)) blind++; })); return {leak, blind}; },
  press(st, id) { const [i, j] = id.split('_').map(Number); if (!st.m[i] || st.m[i][j] === undefined) return; st.m[i][j] = 1 - st.m[i][j]; const b = this.bad(st); if (b.leak + b.blind === 0 && !st.done.includes(st.n)) st.done = [...st.done, st.n]; },
  btn: [['next', 'Sang mask kế', st => { st.n = (st.n + 1) % 3; st.m = PLAY.whosees.fresh(st.n); }]],
  draw(st, h, zone) {
    const q = this.sets[st.n], b = this.bad(st), W0 = q.col.length === 5 ? 36 : 43, X = j => 80 + j * W0, Y = i => 72 + i * 43, ok = b.leak + b.blind === 0;
    return K.T(200, 26, q.name, {z: 14, w: 700}) + q.col.map((s, j) => K.T(X(j) + W0 / 2 - 1, 62, s, {z: 12, c: 'd'})).join('') + q.row.map((s, i) => K.T(74, Y(i) + 25, s, {a: 'end', z: 13, c: 'b'}) + q.col.map((_, j) => K.R(X(j), Y(i), W0 - 3, 40, st.m[i][j] ? 'b' : 's3', {r: 5, s: st.m[i][j] ? 'b' : 'l', o: st.m[i][j] ? .8 : 1}) + zone(i + '_' + j, X(j), Y(i), W0 - 3, 40, `${s} ${st.m[i][j] ? 'đang được' : 'không được'} nhìn ${q.col[j]}`, {on: !!st.m[i][j], r: 5})).join('')).join('')
      + K.T(326, 100, 'nhìn trộm', {z: 13, c: 'd'}) + K.T(326, 130, b.leak + ' ô', {z: 20, w: 700, c: b.leak ? 'r' : 'g'}) + K.T(326, 166, 'bị bịt oan', {z: 13, c: 'd'}) + K.T(326, 196, b.blind + ' ô', {z: 20, w: 700, c: b.blind ? 'o' : 'g'}) + K.T(200, 266, ok ? 'mask này đúng rồi' : `mask ${st.n + 1}/3 · đã sửa xong ${st.done.length}`, {z: 14, w: 700, c: ok ? 'g' : 't'});
  },
  say(st) { const b = this.bad(st); return b.leak + b.blind === 0 ? 'Mọi hàng đều nhìn đúng những gì được phép.' : b.leak ? 'Nhìn trộm thì loss đẹp giả: mô hình đọc được thứ mà lúc dùng thật nó không có, hoặc thứ thuộc về chuỗi khác.' : 'Bịt oan thì chương trình vẫn chạy, shape vẫn đúng, chỉ là token quên mất phần đã đọc.'; },
  goals: [
    {ask: 'Mask đầu tiên đang mở toang. Sửa để không token nào thấy tương lai.', ok: st => st.done.includes(0), say: 'Còn lại một tam giác dưới, kể cả đường chéo: token được nhìn chính nó.'},
    {ask: 'Sang mask kế. Nó đã causal, nhưng B vẫn đọc được A. Chặn lại.', ok: st => st.done.includes(1), say: 'Hai tam giác nhỏ nằm trên đường chéo. Token đầu của B chỉ còn nhìn chính nó.'},
    {ask: 'Sang mask cuối: ai đó vẽ tam giác từ góc trái như với ma trận vuông. Sửa cho đúng vị trí thật.', ok: st => st.done.includes(2), say: 'Hàng đầu là vị trí 3 nên được nhìn từ 0 tới 3. Lỗi này không báo gì, chỉ làm mô hình đãng trí khi dùng cache.'}
  ],
  demo: [e => ['0_1', '0_2', '0_3', '1_2', '1_3', '2_3'].forEach(k => e.press(k)), e => { e.btn('next'); ['2_0', '2_1', '3_0', '3_1'].forEach(k => e.press(k)); }, e => { e.btn('next'); ['0_1', '0_2', '0_3', '1_2', '1_3', '1_4'].forEach(k => e.press(k)); }]
};
PLAY.farpenalty = {
  t: 'Ở xa thì phải nói to hơn',
  hook: 'Token đang đọc đứng ở mép phải. Cột cao là nội dung khớp nhiều. Đường đỏ là mức phạt theo khoảng cách: token nào nhô khỏi đường đỏ nhiều nhất thì được nghe nhiều nhất. Kéo độ dốc $m$ và kéo token cam.',
  make: () => ({m: 0, far: 8}),
  step: 32,
  score(st) { const s = K.seq(11, () => 0); s[2] = 2.2; s[st.far] = 3; return s; },
  w(st) { return K.soft(this.score(st).map((v, d) => v - st.m * d)); },
  drag: { far: (st, x) => { st.far = K.clamp(Math.round((366 - x) / 32), 3, 10); }, m: (st, x) => { st.m = K.clamp(Math.round((x - 90) / 11) / 10, 0, 2); } },
  draw(st, h) {
    const X = d => 366 - 32 * d, s = this.score(st), w = this.w(st), top = Math.max(...w), end = st.m > 0 ? Math.min(10.4, 92 / (26 * st.m)) : 10.4;
    return K.L(24, 122, 382, 122, 'd', {w: 1.5}) + s.map((v, d) => { const c = d === st.far ? 'o' : d === 2 ? 'b' : 'd'; return K.R(X(d) - 10, 122 - 26 * v - 3, 20, 26 * v + 3, c, {r: 3, o: .8}) + K.T(X(d), 138, d, {z: 12, c: 'd'}); }).join('') + K.L(X(0), 122, X(end), 122 - 26 * st.m * end, 'r', {w: 3}) + K.T(20, 20, 'nội dung và mức phạt', {a: 'start', z: 12, c: 'd'}) + K.T(20, 156, 'cách bao nhiêu token', {a: 'start', z: 12, c: 'd'})
      + K.L(24, 222, 382, 222, 'd', {w: 1.5}) + w.map((v, d) => K.R(X(d) - 10, 222 - 50 * v, 20, 50 * v, d === st.far ? 'o' : d === 2 ? 'b' : 'd', {r: 2}) + (v === top || d === st.far || d === 2 ? K.T(X(d), 216 - 50 * v, K.pc(Math.round(v * 100) / 100), {z: 12, w: 700}) : '')).join('') + K.T(20, 176, 'trọng số attention', {a: 'start', z: 12, c: 'd'})
      + K.L(90, 254, 310, 254, 'l', {w: 4}) + K.T(68, 258, 'độ dốc', {a: 'end', z: 13, c: 'r'}) + K.T(326, 258, 'm = ' + K.N(st.m, 1), {a: 'start', w: 700}) + h('m', 90 + 110 * st.m, 254, {c: 'r', r: 9, label: 'Độ dốc của mức phạt', val: K.N(st.m, 1)}) + h('far', X(st.far), 122 - 78, {c: 'o', r: 9, label: 'Token có nội dung khớp nhất', val: `cách ${st.far} token`});
  },
  say(st) { const d = st.far, a = 3 - st.m * d, b = 2.2 - st.m * 2; return `Token cam được $3-${K.NM(st.m, 1)}\\times${d}=${K.NM(a, 1)}$, token xanh được $2{,}2-${K.NM(st.m, 1)}\\times2=${K.NM(b, 1)}$. Trọng số của token cam nhỏ tới đâu cũng chưa bao giờ bằng 0.`; },
  goals: [
    {ask: 'Chỉ chỉnh độ dốc để token xanh ở gần được nghe nhiều hơn token cam ở xa.', ok: st => { const w = PLAY.farpenalty.w(st); return st.far === 8 && w[2] > w[8]; }, say: 'Nội dung không đổi, chỉ khoảng cách được tính tiền. Độ dốc nhỏ xíu đã đủ lật kết quả.'},
    {ask: 'Giữ độ dốc từ $0{,}3$ trở lên, đưa token cam lại gần cho tới khi nó thắng.', ok: st => { const w = PLAY.farpenalty.w(st); return st.m >= .3 && w[st.far] > Math.max(...w.filter((_, i) => i !== st.far)); }, say: 'Bias là thiên hướng, không phải lệnh cấm. Nội dung đủ mạnh vẫn vượt được mức phạt.'},
    {ask: 'Làm head thiển cận tới mức chỉ nghe chính nó: ô số 0 nhiều hơn mọi ô khác.', ok: st => { const w = PLAY.farpenalty.w(st); return w[0] > Math.max(...w.slice(1)); }, say: 'Dốc quá thì nội dung hết tiếng nói. ALiBi cho mỗi head một độ dốc riêng để có head nhìn gần, có head nhìn xa.'}
  ],
  demo: [e => e.drag('m', 90 + 110 * .3, 0), e => e.drag('far', 366 - 32 * 4, 0), e => e.drag('m', 90 + 110 * 1.5, 0)]
};
PLAY.ropedial = {
  t: 'Đánh lừa mặt đồng hồ',
  hook: 'Hai token đứng trên thước. Mỗi đồng hồ quay theo khoảng cách giữa chúng, nhanh chậm khác nhau. Kim mờ là góc lúc đầu, khi hai token cách nhau 5. Kéo hai token và xem kim nào nhận ra.',
  w: [.5, .1, .02],
  make: () => ({q: 15, k: 10}),
  step: 3,
  off(st, i) { const a = this.w[i] * (st.q - st.k - 5), r = a - 2 * Math.PI * Math.round(a / 2 / Math.PI); return Math.abs(r); },
  drag: { q: (st, x) => { st.q = K.clamp(Math.round((x - 20) / 3), 0, 120); }, k: (st, x) => { st.k = K.clamp(Math.round((x - 20) / 3), 0, 120); } },
  draw(st, h) {
    const d = st.q - st.k, X = v => 20 + 3 * v;
    return this.w.map((w, i) => { const x = 74 + i * 126, same = this.off(st, i) < .25, p = (a, r) => [x + r * Math.sin(a), 82 - r * Math.cos(a)], g = p(w * 5, 40), n = p(w * d, 40); return K.C(x, 82, 46, 's2', {s: same ? 'g' : 'l'}) + K.seq(12, j => { const a = p(j * Math.PI / 6, 42); return K.C(a[0], a[1], 1.5, 'd'); }).join('') + K.L(x, 82, g[0], g[1], 'd', {w: 6, o: .35}) + K.L(x, 82, n[0], n[1], same ? 'g' : 'o', {w: 3.5}) + K.C(x, 82, 4, 't') + K.T(x, 24, ['kim nhanh', 'kim vừa', 'kim chậm'][i], {z: 13, c: 'd'}) + K.T(x, 148, same ? 'trông như cũ' : 'thấy khác', {z: 13, w: 700, c: same ? 'g' : 'o'}); }).join('')
      + K.L(20, 206, 380, 206, 'l', {w: 4}) + K.seq(7, i => K.L(X(i * 20), 212, X(i * 20), 218, 'd') + K.T(X(i * 20), 232, i * 20, {z: 12, c: 'd'})).join('') + (d ? K.L(X(st.k), 184, X(st.q), 184, 'p', {w: 2, ar: Math.abs(d) > 4 ? 1 : 0}) : '') + K.T(200, 262, `query ở ${st.q}, key ở ${st.k}, cách nhau ${d}`, {w: 700, z: 14}) + h('k', X(st.k), 206, {c: 'g', t: 'k', label: 'Vị trí của key', val: st.k}) + h('q', X(st.q), 206, {c: 'b', t: 'q', label: 'Vị trí của query', val: st.q});
  },
  say(st) { const s = [0, 1, 2].filter(i => this.off(st, i) < .25).length, d = st.q - st.k; return d === 5 ? 'Khoảng cách vẫn là 5 nên cả ba kim đứng yên, dù hai token ở đâu trên thước.' : s === 0 ? 'Cả ba kim đều thấy khoảng cách đã đổi.' : `Khoảng cách đã đổi mà ${s} kim vẫn chỉ gần như chỗ cũ. Chỉ nhìn những kim ấy thì không biết là đã đổi.`; },
  goals: [
    {ask: 'Dời cả hai token đi ít nhất 10 vị trí mà không kim nào nhúc nhích.', ok: st => st.q - st.k === 5 && Math.abs(st.q - 15) >= 10, say: 'Góc chỉ phụ thuộc vào hiệu vị trí. Đó là lý do RoPE mang thông tin tương đối dù mỗi token tự xoay theo vị trí của nó.'},
    {ask: 'Đổi khoảng cách ít nhất 10 mà kim nhanh vẫn chỉ chỗ cũ.', ok: st => Math.abs(st.q - st.k - 5) >= 10 && PLAY.ropedial.off(st, 0) < .25, say: 'Kim nhanh đã đi trọn một vòng rồi về chỗ cũ. Nó tinh với khoảng cách gần, nhưng nhìn xa thì lẫn.'},
    {ask: 'Đánh lừa được cả kim nhanh lẫn kim vừa, với khoảng cách khác 5.', ok: st => st.q - st.k !== 5 && Math.abs(st.q - st.k - 5) > 6 && PLAY.ropedial.off(st, 0) < .25 && PLAY.ropedial.off(st, 1) < .25, say: 'Phải ra tới khoảng cách 68, và kim chậm vẫn tố giác. Nhiều tần số cùng lúc thì rất khó trùng hết.'}
  ],
  demo: [e => { e.drag('q', 20 + 3 * 45, 0); e.drag('k', 20 + 3 * 40, 0); }, e => e.drag('q', 20 + 3 * 58, 0), e => { e.drag('k', 20 + 3 * 20, 0); e.drag('q', 20 + 3 * 88, 0); }]
};

}

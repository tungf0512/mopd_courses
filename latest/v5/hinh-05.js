{ const K = ANIM_V5.kit;
/* Hệ thống LLM: đoán trước, chia trang, cắt cache, làm tròn, chia dây chuyền. */
PLAY.drafter = {
  t: 'Nháp bao nhiêu token thì vừa?',
  hook: 'Mô hình nháp viết trước, mô hình đích kiểm. Bấm một ô phía trước để nháp tới đúng ô đó. Ô viền xanh lá là đoạn dễ đoán, ô viền đỏ là đoạn khó.',
  N: 24, F: 8, // một lượt chấm của mô hình đích = 8 đơn vị, một token nháp = 1 đơn vị
  hard: [0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1],
  ok(i, turn) { const r = K.rng(977 * (i + 3) + 131 * turn); r(); r(); return r() < (this.hard[i] ? .3 : .93); },
  make: () => ({at: 0, cost: 0, how: [], turn: 0, last: null}),
  press(st, id) {
    const to = +id; if (to < st.at || to >= st.at + 8) return;
    const g = to - st.at + 1; let a = 0; while (a < g && this.ok(st.at + a, st.turn)) a++;
    const how = [...st.how]; for (let i = 0; i < a; i++) how[st.at + i] = 'g';
    if (st.at + a < this.N) how[st.at + a] = a < g ? 'r' : 'b';
    const go = Math.min(this.N, st.at + a + 1) - st.at; st.how = how; st.at += go; st.cost += g + this.F; st.turn++; st.last = {g, a, go, c: g + this.F};
  },
  btn: [['zero', 'Viết lại từ đầu', st => { Object.assign(st, PLAY.drafter.make()); }, st => st.turn > 0]],
  draw(st, h, zone) {
    const x = i => 32 + (i % 12) * 28, y = i => 66 + Math.floor(i / 12) * 48, full = this.F * st.at, top = 192;
    const row = (yy, n, v, c) => K.T(20, yy + 12, n, {a: 'start', z: 13, c: 'd'}) + K.R(150, yy, 190 * v / top, 15, c, {r: 4}) + K.T(156 + 190 * v / top, yy + 13, String(v), {a: 'start', z: 13, w: 700});
    return K.T(200, 28, st.at >= this.N ? 'xong 24 token' : `đã viết ${st.at} / 24 token sau ${st.turn} lượt`, {w: 700}) + K.seq(24, i => { const c = st.how[i], hot = i >= st.at && i < st.at + 8; return K.R(x(i) + 1, y(i), 26, 34, c || 's3', {r: 5, s: this.hard[i] ? 'r' : 'g', sw: hot ? 2.5 : 1, o: c ? .8 : hot ? 1 : .45}) + (c === 'r' ? K.T(x(i) + 14, y(i) + 22, '✎', {z: 14}) : c === 'b' ? K.T(x(i) + 14, y(i) + 22, '+1', {z: 12}) : '') + (hot ? K.T(x(i) + 14, y(i) + 22, String(i - st.at + 1), {z: 13, c: 'd'}) + zone(i, x(i), y(i) - 2, 28, 38, 'Nháp ' + (i - st.at + 1) + ' token') : ''); }).join('')
      + K.C(40, 178, 6, 'g') + K.T(50, 183, 'nhận', {a: 'start', z: 12, c: 'd'}) + K.C(112, 178, 6, 'r') + K.T(122, 183, 'bị từ chối, viết lại', {a: 'start', z: 12, c: 'd'}) + K.C(262, 178, 6, 'b') + K.T(272, 183, 'token thưởng', {a: 'start', z: 12, c: 'd'})
      + row(204, 'cách của bạn', st.cost, 'o') + row(232, 'đích viết một mình', full, 's3') + K.T(200, 272, 'chấm một lượt: 8 đơn vị · nháp một token: 1 đơn vị', {z: 12, c: 'd'});
  },
  say(st) {
    const l = st.last; if (!l) return 'Nháp càng dài thì càng được nhiều nếu trúng, nhưng sai ở đâu là mất hết phần sau chỗ đó.';
    return `Bạn nháp ${l.g}, đích nhận ${l.a}${l.a < l.g ? ' rồi sửa token kế tiếp' : ' và cho thêm một token thưởng'}. Lượt này tốn ${l.c} đơn vị cho ${l.go} token, còn đích viết một mình tốn ${8 * l.go}.`;
  },
  goals: [
    {ask: 'Có một lượt được nhận từ 5 token nháp trở lên.', ok: st => !!st.last && st.last.a >= 5, say: 'Trên đoạn dễ, một lượt chấm đi được một quãng dài. Mô hình đích vẫn kiểm từng token.'},
    {ask: 'Có một lượt nháp đắt hơn cả việc để đích viết một mình.', ok: st => !!st.last && st.last.c > 8 * st.last.go, say: 'Nháp dài vào đoạn khó: bị từ chối sớm, và công nháp phần sau bỏ đi hết.'},
    {ask: 'Viết lại từ đầu và xong 24 token với tối đa 80 đơn vị.', ok: st => st.at >= 24 && st.cost <= 80, say: 'Nháp dài chỗ dễ, nháp ngắn chỗ khó. Lúc nào cũng nháp 5 token thì mất 82 đơn vị.'}
  ],
  demo: [e => e.press(6), e => { [15, 18, 23].forEach(i => e.press(i)); }, e => { e.btn('zero'); [0, 9, 11, 19, 21, 22, 23].forEach(i => e.press(i)); }]
};
PLAY.kvpages = {
  t: 'Bạn là người phát ô nhớ',
  hook: 'Hai nhánh A và B dùng chung phần đầu câu. Mỗi lượt có một nhánh muốn ghi thêm một token. Bấm vào khối nhớ mà bạn cho nó ghi. Số ở góc là số nhánh đang dùng khối.',
  Q: 'ABAABBABAB',
  make: () => ({m: K.seq(8, i => i === 0 ? 'cccc' : i === 1 ? 'cc' : ''), a: [0, 1], b: [0, 1], i: 0, bad: false, note: 0}),
  press(st, id) {
    const k = +id, q = this.Q[st.i]; if (!q || st.bad) return;
    const me = q === 'A' ? 'a' : 'b', cur = st[me].at(-1), full = st.m[cur].length > 3, both = st.a.includes(cur) && st.b.includes(cur), m = [...st.m];
    if (k === cur && !full) { m[k] += me; if (both) { st.bad = true; st.note = 5; } else st.note = 1; }
    else if (!m[k] && (full || both)) { m[k] = full ? me : m[cur] + me; st[me] = full ? [...st[me], k] : [...st[me].slice(0, -1), k]; st.note = full ? 2 : 3; }
    else { st.note = m[k] ? 4 : 6; return; }
    st.m = m; st.i++;
  },
  btn: [['zero', 'Làm sạch bộ nhớ', st => { Object.assign(st, PLAY.kvpages.make()); }, st => st.i > 0]],
  draw(st, h, zone) {
    const q = this.Q[st.i], col = {a: 'b', b: 'o', c: 'p'}, chain = (n, c, y) => K.T(20, y, 'nhánh ' + n.toUpperCase(), {a: 'start', z: 13, w: 700, c}) + st[n].map((k, i) => K.R(100 + i * 42, y - 15, 34, 21, 's2', {s: c, r: 5}) + K.T(117 + i * 42, y, '#' + k, {z: 13}) + (i ? K.L(92 + i * 42, y - 5, 99 + i * 42, y - 5, c) : '')).join('');
    return K.T(200, 28, st.bad ? 'lịch sử hai nhánh đã lẫn vào nhau' : q ? `lượt ${st.i + 1}/10: nhánh ${q} muốn ghi 1 token` : 'xong 10 lượt, không ai lẫn vào ai', {w: 700, c: st.bad ? 'r' : q === 'A' ? 'b' : q === 'B' ? 'o' : 'g'})
      + st.m.map((s, k) => { const x = 20 + (k % 4) * 92, y = 46 + Math.floor(k / 4) * 74, n = (st.a.includes(k) ? 1 : 0) + (st.b.includes(k) ? 1 : 0), mix = st.bad && n === 2 && /[ab]/.test(s); return K.R(x, y, 84, 64, 's2', {s: mix ? 'r' : n === 2 ? 'p' : n ? 'd' : 'l', sw: mix ? 3 : 1.5, r: 8, da: n ? '' : '5 4'}) + K.T(x + 9, y + 18, '#' + k, {a: 'start', z: 12, c: 'd'}) + (n ? K.T(x + 75, y + 18, '×' + n, {a: 'end', z: 12, w: 700, c: n === 2 ? 'p' : 'd'}) : '') + K.seq(4, j => K.R(x + 9 + j * 17, y + 30, 14, 22, s[j] ? col[s[j]] : 's3', {r: 3})).join('') + zone(k, x, y, 84, 64, `Khối ${k}, ${s.length} trên 4 ô đã ghi`); }).join('')
      + chain('a', 'b', 222) + chain('b', 'o', 250) + K.T(380, 222, `${st.m.filter(Boolean).length} khối`, {a: 'end', w: 700}) + K.T(380, 250, 'tím: phần chung', {a: 'end', z: 12, c: 'p'});
  },
  say(st) {
    return ['Khối #1 còn hai ô trống, nhưng cả hai nhánh đang trỏ vào nó.', 'Ghi thẳng vào khối riêng của mình: rẻ nhất, không đụng tới ai.', 'Khối cuối đã đầy nên phải xin khối mới. Khối này nằm đâu cũng được, miễn bảng ghi lại.', 'Copy-on-write: chép phần chung sang khối mới rồi mới ghi. Khối cũ bớt đi một người dùng.', 'Khối đó không phải chỗ ghi tiếp của nhánh này. Hãy nhìn số khối cuối trong hàng của nó.', 'Nhánh kia cũng đang đọc khối này, nên giờ nó thấy một token mà nó chưa từng viết. Bấm Làm sạch bộ nhớ để thử lại.', 'Khối cuối của nhánh này còn ô trống và là của riêng nó. Chưa cần xin khối mới.'][st.note];
  },
  goals: [
    {ask: 'Cho hai nhánh ghi 4 lượt đầu mà không làm lẫn lịch sử của ai.', ok: st => st.i >= 4 && !st.bad, say: 'Lần ghi đầu vào khối dùng chung phải chép ra bản riêng. Từ đó mỗi nhánh có khối cuối của mình.'},
    {ask: 'Giờ cố tình phá: để hai lịch sử lẫn vào nhau.', ok: st => st.bad, say: 'Không có thông báo lỗi nào cả. Mô hình vẫn viết tiếp, chỉ là trên một ký ức sai.'},
    {ask: 'Làm lại từ đầu và ghi đủ 10 lượt sạch sẽ.', ok: st => st.i >= 10 && !st.bad, say: 'Tổng cộng 5 khối, thay vì 6 nếu mỗi nhánh cất riêng. Phần đầu chung dài hàng nghìn token thì khoảng cách ấy mới thật lớn.'}
  ],
  demo: [e => PLAY.kvpages.auto(e, 4), e => { e.btn('zero'); e.press(1); }, e => { e.btn('zero'); PLAY.kvpages.auto(e, 10); }],
  auto(e, n) { while (e.st.i < n) { const me = this.Q[e.st.i] === 'A' ? 'a' : 'b', cur = e.st[me].at(-1), both = e.st.a.includes(cur) && e.st.b.includes(cur); e.press(e.st.m[cur].length > 3 || both ? e.st.m.findIndex(s => !s) : cur); } }
};
PLAY.cutcache = {
  t: 'Cắt cache ở đâu?',
  hook: 'Hàng trên là những gì cache đang giữ, hàng dưới là câu sắp chạy. Bấm vào token cuối cùng trong cache mà bạn còn dám dùng lại, hoặc bấm Vứt hết.',
  Q: [
    {o: 'BOS|Bạn|là|trợ|lý|vui|tính', n: 'BOS|Bạn|là|trợ|lý|nghiêm|túc', c: 'cùng mô hình, cùng vị trí', a: 5, w: 'Token thứ 6 đổi, nên từ đó trở đi phải tính lại. Năm token trước không nhìn thấy nó.'},
    {o: 'BOS|xin| chào|bạn', n: 'BOS|xin ch|ào|bạn', c: 'nhìn trên màn hình thì y hệt', a: 1, w: 'Tokenizer cắt khác nhau, nên ID đã khác ngay từ token thứ hai.'},
    {o: 'BOS|hôm|nay|trời|đẹp', n: 'BOS|mai|nay|trời|đẹp', c: 'đoạn cuối giống hệt', a: 1, w: 'Đoạn cuối trông giống, nhưng key và value của nó đã mang dấu vết của token “hôm”.'},
    {o: 'BOS|hai|cộng|hai|bằng', n: 'BOS|hai|cộng|hai|bằng', c: 'trọng số vừa cập nhật: v1 → v2', a: 0, w: 'Token y nguyên mà vẫn hỏng: mọi key và value đều do bộ trọng số cũ tính ra.'},
    {o: 'BOS|hai|cộng|hai|bằng', n: 'BOS|hai|cộng|hai|bằng', c: 'dữ liệu dời từ khối 3 sang khối 9', a: 5, w: 'Chỉ đổi chỗ cất. Con số bên trong không đổi, vị trí trong câu cũng không đổi.'},
    {o: 'BOS|mèo|kêu|meo|meo|rồi|ngủ', n: 'BOS|mèo|kêu|meo|to', c: '4 token cuối là nháp, đích nhận 1 rồi sửa', a: 4, w: 'Giữ phần đầu và token nháp được nhận. Token sửa “to” chưa đi qua mô hình nên chưa có trong cache.'}
  ],
  make: () => ({i: 0, k: -1, done: [], miss: ''}),
  press(st, id) { if (st.done[st.i]) return; const k = +id, q = this.Q[st.i]; st.k = k; st.miss = k > q.a ? 'more' : k < q.a ? 'less' : ''; if (k === q.a) { const d = [...st.done]; d[st.i] = 1; st.done = d; } },
  btn: [['next', st => st.i < 5 ? 'Ca tiếp theo' : 'Về ca đầu', st => { st.i = (st.i + 1) % 6; st.k = -1; st.miss = ''; }, st => !!st.done[st.i]]],
  draw(st, h, zone) {
    const q = this.Q[st.i], o = q.o.split('|'), n = q.n.split('|'), w = 52, x = i => 200 - 7 * w / 2 + i * w, ok = st.done[st.i], keep = ok ? q.a : st.k;
    const cell = (s, i, y, c, f) => K.R(x(i) + 2, y, w - 4, 34, c, {r: 6, s: f, o: 1}) + K.T(x(i) + w / 2, y + 22, s, {z: 12});
    return K.seq(6, i => K.C(150 + i * 20, 22, 6, st.done[i] ? 'g' : 's3', {s: i === st.i ? 'o' : 'l'})).join('') + K.T(200, 56, q.c, {w: 700, c: 'p'}) + K.T(20, 88, 'cache đang giữ', {a: 'start', z: 12, c: 'd'})
      + o.map((s, i) => cell(s, i, 98, 's2', i < keep ? (ok || !st.miss ? 'g' : 'r') : 'l') + (keep > 0 && i < keep ? K.R(x(i) + 2, 98, w - 4, 34, ok ? 'g' : 'r', {r: 6, o: .25}) : '') + zone(i + 1, x(i) + 2, 98, w - 4, 34, `Giữ tới token ${i + 1}: ${s}`, {on: i < keep})).join('')
      + K.R(130, 146, 140, 30, 's2', {r: 8, s: st.k === 0 ? (ok ? 'g' : 'r') : 'd'}) + K.T(200, 166, 'Vứt hết', {z: 13}) + zone(0, 130, 146, 140, 30, 'Không dùng lại token nào', {on: st.k === 0})
      + K.T(20, 206, 'câu sắp chạy', {a: 'start', z: 12, c: 'd'}) + n.map((s, i) => cell(s, i, 214, 's3', 'l')).join('') + (keep >= 0 ? K.T(200, 272, `dùng lại ${keep}, tính lại ${Math.max(0, n.length - keep)}`, {z: 13, c: 'd'}) : '');
  },
  say(st) { const q = this.Q[st.i]; return st.done[st.i] ? q.w : st.miss === 'more' ? 'Giữ thừa rồi. Mô hình vẫn viết trôi chảy, nhưng dựa trên key và value không còn đúng.' : st.miss === 'less' ? 'Kết quả vẫn đúng, chỉ chậm hơn: bạn vừa bỏ đi phần còn dùng được.' : 'Hỏi từng token: nếu tính lại từ đầu, key và value của nó có ra đúng những con số cũ không?'; },
  goals: [
    {ask: 'Cắt đúng chỗ trong ca đầu tiên.', ok: st => !!st.done[0], say: 'Với attention nhân quả, thứ quyết định là đoạn đầu giống nhau dài nhất, tính theo ID.'},
    {ask: 'Giải xong bốn ca.', ok: st => K.sum(st.done.filter(Boolean)) >= 4, say: 'Nhìn giống nhau chưa đủ. ID, trọng số và mọi thứ đứng trước đều phải khớp.'},
    {ask: 'Giải cả sáu ca.', ok: st => K.sum(st.done.filter(Boolean)) >= 6, say: 'Giữ thiếu thì chậm mà vẫn đúng. Giữ thừa thì nhanh mà sai, và không ai báo cho bạn biết.'}
  ],
  demo: [e => e.press(5), e => { for (const k of [1, 1, 0]) { e.btn('next'); e.press(k); } }, e => { for (const k of [5, 4]) { e.btn('next'); e.press(k); } }]
};
PLAY.ulpruler = {
  t: 'Cây thước của số 16 bit',
  hook: 'Trọng số chỉ được đứng trên các vạch. Kéo đầu mũi tên để chọn bước cập nhật, bấm Cộng, rồi xem nó đáp xuống vạch nào.',
  U: {bf16: 7, fp16: 10}, W: .0234375,
  make: () => ({f: 'bf16', w0: 1, w: 1, m: 1, d: .0031, n: 0, master: false}),
  tween: ['w', 'm'],
  ulp(st) { return st.w0 * 2 ** -this.U[st.f]; },
  round(x, u) { const q = x / u, f = Math.floor(q), r = q - f; return (r > .5 || r === .5 && f % 2 ? f + 1 : f) * u; },
  drag: {d: (st, x) => { const a = PLAY.ulpruler, from = st.master ? st.m : st.w; st.d = K.clamp(Math.round(((x - 30) / 340 * a.W + st.w0 - from) * 1e4) / 1e4, .0001, .012); }},
  btn: [
    ['add', 'Cộng', st => { const a = PLAY.ulpruler, u = a.ulp(st); st.n++; if (st.master) { st.m += st.d; st.w = a.round(st.m, u); } else st.w = st.m = a.round(st.w + st.d, u); }, st => st.w + st.d < st.w0 + PLAY.ulpruler.W && st.m + st.d < st.w0 + PLAY.ulpruler.W],
    ['f', st => 'Kiểu số: ' + st.f, st => { st.f = st.f === 'bf16' ? 'fp16' : 'bf16'; st.w = st.m = st.w0; st.n = 0; }],
    ['w', st => 'Trọng số: ' + K.N(st.w0), st => { st.w0 = st.w0 === 1 ? .25 : 1; st.w = st.m = st.w0; st.n = 0; }],
    ['m', st => st.master ? 'Có bản gốc fp32' : 'Không có bản gốc', st => { st.master = !st.master; st.w = st.m = st.w0; st.n = 0; }]
  ],
  draw(st, h) {
    const X = v => 30 + (v - st.w0) / this.W * 340, u = this.ulp(st), k = Math.round(this.W / u), from = st.master ? st.m : st.w, tip = K.clamp(X(from + st.d), 34, 390);
    return K.T(200, 28, `${st.f} · sau ${st.n} lần cộng, trọng số = ${K.N(st.w, 5)}`, {w: 700}) + K.L(20, 150, 392, 150, 'd', {w: 2}) + K.seq(k + 1, i => K.L(X(st.w0 + i * u), k > 40 ? 143 : 136, X(st.w0 + i * u), k > 40 ? 157 : 164, 'd', {w: k > 40 ? 1 : 2})).join('')
      + K.T(30, 188, K.N(st.w0, 4), {z: 13, c: 'd'}) + K.T(370, 188, K.N(st.w0 + this.W, 4), {z: 13, c: 'd'}) + K.T(200, 208, `hai vạch liền nhau cách ${K.N(u, 5)}`, {z: 13, c: 'd'})
      + (st.master ? K.C(X(st.m), 104, 5, 'g') + K.T(30, 72, 'chấm xanh lá: bản gốc fp32', {a: 'start', z: 12, c: 'g'}) : '') + K.L(X(from), 104, tip, 104, 'o', {ar: 1, w: 3}) + K.L(tip, 104, tip, 136, 'l', {da: '4 4'}) + K.C(X(st.w), 150, 9, 'b') + h('d', tip, 104, {c: 'o', r: 9, label: 'Bước cập nhật', val: K.N(st.d, 4)})
      + K.T(200, 240, `bước cập nhật ${K.N(st.d, 4)} = ${K.N(st.d / u, 2)} khoảng vạch`, {w: 700, c: 'o'}) + K.T(200, 264, `đã cộng tổng cộng ${K.N(st.n * st.d, 4)}`, {z: 13, c: 'd'});
  },
  say(st) { const r = st.d / this.ulp(st); return st.master ? 'Bản gốc fp32 cộng dồn từng chút. Chấm xanh dương chỉ là bản sao được làm tròn từ nó.' : r < .5 ? 'Bước này ngắn hơn nửa khoảng vạch, nên cộng xong nó lại bị kéo về vạch cũ. Cộng bao nhiêu lần cũng vậy.' : `Bước này dài ${K.N(r, 2)} khoảng vạch. Trọng số nhích, nhưng chỉ đáp được xuống đúng một vạch.`; },
  goals: [
    {ask: 'Với bf16 và trọng số 1, cộng ít nhất 3 lần mà trọng số vẫn đứng yên.', ok: st => st.f === 'bf16' && st.w0 === 1 && !st.master && st.n >= 3 && st.w === 1, say: 'Quanh số 1, bf16 có vạch cách nhau 0,0078. Bước ngắn hơn một nửa khoảng ấy thì mất trắng.'},
    {ask: 'Giữ bước cập nhật dưới $0{,}0035$ và làm trọng số nhúc nhích, không dùng bản gốc fp32.', ok: st => !st.master && st.d < .0035 && st.w > st.w0, say: 'Vạch dày hơn khi trọng số nhỏ hơn, hoặc khi kiểu số có nhiều bit định trị hơn. Sai số làm tròn đi theo độ lớn của trọng số.'},
    {ask: 'Trở lại bf16, trọng số 1, bật bản gốc fp32 và cộng tới khi trọng số nhảy.', ok: st => st.f === 'bf16' && st.w0 === 1 && st.master && st.d < .0035 && st.w > 1, say: 'Các bước nhỏ được để dành trong bản gốc, tới khi đủ nửa khoảng vạch thì bf16 mới nhảy. Đó là lý do người ta trả thêm 4 byte mỗi tham số.'}
  ],
  demo: [e => { K.seq(3).forEach(() => e.btn('add')); }, e => { e.btn('w'); e.btn('add'); e.btn('add'); }, e => { e.btn('w'); e.btn('m'); e.btn('add'); e.btn('add'); e.btn('add'); }]
};
PLAY.layercut = {
  t: 'Xẻ 12 lớp cho 4 GPU',
  hook: 'Cột càng cao thì lớp ấy càng nặng. Kéo ba vách ngăn để chia lớp cho bốn GPU, rồi cắt batch thành nhiều mảnh. Bên dưới là lịch làm việc: chỗ trống là GPU đang ngồi chờ.',
  C: [2, 1, 3, 2, 4, 4, 1, 2, 2, 3, 5, 3], O: .2,
  make: () => ({c: [3, 6, 9], m: 1}),
  step: 28,
  plan(st) { // mỗi mảnh ở mỗi GPU tốn (tải / số mảnh) + 0,2 chi phí khởi động
    const e = [0, ...st.c, 12], load = K.seq(4, s => K.sum(this.C.slice(e[s], e[s + 1]))), d = load.map(v => v / st.m + this.O), t = []; let last = K.seq(st.m, () => 0);
    for (let s = 0; s < 4; s++) { const row = []; let free = 0; for (let j = 0; j < st.m; j++) { const a = Math.max(free, last[j]); free = a + d[s]; row.push([a, free]); } last = row.map(r => r[1]); t.push(row); }
    const T = last.at(-1); return {load, t, T, busy: 32 / 4 / T, max: Math.max(...load)};
  },
  drag: Object.fromEntries(K.seq(3, i => ['c' + i, (st, x) => { const c = [...st.c]; c[i] = Math.round(K.clamp((x - 32) / 28, (i ? c[i - 1] : 0) + 1, (i < 2 ? c[i + 1] : 12) - 1)); st.c = c; }])),
  btn: [['more', 'Cắt nhỏ gấp đôi', st => { st.m *= 2; }, st => st.m < 32], ['less', 'Gộp lại', st => { st.m /= 2; }, st => st.m > 1]],
  draw(st, h) {
    const p = this.plan(st), col = ['b', 'o', 'g', 'p'], own = i => st.c.filter(c => c <= i).length, X = v => 60 + v * 320 / 40, s = K.clamp(p.T, 0, 40);
    return K.T(200, 20, `${st.m} mảnh · xong sau ${K.N(p.T, 1)} · bận ${K.pc(p.busy)}`, {w: 700}) + this.C.map((v, i) => K.R(34 + i * 28, 104 - v * 14, 24, v * 14, col[own(i)], {r: 3, o: .85})).join('')
      + st.c.map((c, i) => K.L(32 + c * 28, 32, 32 + c * 28, 122, 't', {w: 2, da: '5 3'})).join('') + p.load.map((v, i) => K.R(16, 152 + i * 28, 40, 22, 's2', {s: v === p.max ? 'r' : 'l', r: 5}) + K.T(36, 168 + i * 28, K.N(v), {z: 13, w: 700, c: col[i]}) + K.R(60, 152 + i * 28, 322, 22, 's3', {r: 2, o: .6}) + p.t[i].map(q => K.R(X(q[0]) + .4, 153 + i * 28, Math.max(.8, X(q[1]) - X(q[0]) - .8), 20, col[i], {r: 1.5})).join('')).join('')
      + K.L(X(s), 148, X(s), 262, 'r', {w: 2}) + K.T(382, 276, 'thời gian →', {a: 'end', z: 12, c: 'd'}) + K.T(16, 276, 'tải mỗi GPU', {a: 'start', z: 12, c: 'd'}) + st.c.map((c, i) => h('c' + i, 32 + c * 28, 126, {c: 't', r: 8, label: 'Vách ngăn ' + (i + 1), val: 'sau lớp ' + c})).join('');
  },
  say(st) { const p = this.plan(st), k = p.load.indexOf(p.max); return st.m === 1 ? 'Chỉ một mảnh: lúc nào cũng chỉ có một GPU làm việc, ba GPU kia đứng nhìn.' : p.max > 8 ? `GPU ${k + 1} nặng nhất với tải ${p.max}. Cả dây chuyền phải đi theo nhịp của nó.` : st.m >= 32 ? 'Mảnh quá vụn: chi phí khởi động từng mảnh cộng lại đã ăn hết phần lợi.' : 'Tải đã đều. Chỗ trống còn lại nằm ở lúc đổ đầy và lúc xả hết dây chuyền.'; },
  goals: [
    {ask: 'Chia sao cho GPU nặng nhất chỉ gánh tải 8.', ok: st => PLAY.layercut.plan(st).max === 8, say: 'Tổng tải là 32, chia bốn được 8. Số lớp thì lệch nhau: 4, 2, 4 và 2. Cái cần đều là công việc.'},
    {ask: 'Giữ cách chia đều ấy, đưa tỉ lệ bận lên từ 60%.', ok: st => { const p = PLAY.layercut.plan(st); return p.max === 8 && p.busy >= .6; }, say: 'Nhiều mảnh thì bốn GPU cùng có việc. Phần chờ $p-1$ lượt vẫn còn đó, chỉ là nhỏ đi so với tổng.'},
    {ask: 'Cắt thành 32 mảnh và so thời gian với lúc nãy.', ok: st => st.m === 32, say: 'Thời gian tăng trở lại. Công thức $(p-1)/(m+p-1)$ bỏ qua chi phí của từng mảnh, còn máy thật thì không.'}
  ],
  demo: [e => { e.drag('c0', 32 + 4 * 28, 0); e.drag('c2', 32 + 10 * 28, 0); }, e => { K.seq(3).forEach(() => e.btn('more')); }, e => { e.btn('more'); e.btn('more'); }]
};

}

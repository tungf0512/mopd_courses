{ const K = ANIM_V5.kit;
/* Gọi công cụ: tự tay che token, và xếp lời gọi vào từng lượt. */
PLAY.tc1filter = {
  t: 'Bạn là bộ lọc đứng cạnh mô hình',
  hook: 'Mô hình đang viết dở một lời gọi, năm token đang chờ được chọn. Bấm vào token sai luật để che nó đi, và đừng che oan token đúng.',
  S: [
    {pre: '{"city":"Hà', tok: [[' Nội', .4], ['"}', .22], [' Nội","', .2], ['"]', .06], ['",', .12]]},
    {pre: '{"city":"Hà Nội","day":', tok: [['1', .35], ['"1"', .25], [' 1}', .15], ['1,', .1], ['mai', .15]]},
    {pre: '{"city":"Hà Nội","day":1', tok: [['}', .5], ['"}', .17], ['0}', .08], ['}}', .15], [',', .1]]}
  ],
  can: s => /^\{"city":"[^"]*("(,("(d(a(y("(:( ?(\d+\}?)?)?)?)?)?)?)?)?)?)?$/.test(s),
  make: () => ({k: 0, ban: [0, 0, 0, 0, 0], quick: false}),
  read(st) {
    const {pre, tok} = this.S[st.k], good = tok.map(([t]) => this.can(pre + t)), z = K.sum(tok.map(([, p], i) => st.ban[i] ? 0 : p));
    return {pre, tok, good, z, leak: z ? K.sum(tok.map(([, p], i) => st.ban[i] || good[i] ? 0 : p)) / z : 0, harsh: good.filter((g, i) => g && st.ban[i]).length};
  },
  clean(st) { const d = this.read(st); return d.z > 1e-9 && d.leak < 1e-9 && !d.harsh; },
  press(st, id) { const b = [...st.ban]; b[id] = 1 - b[id]; st.ban = b; },
  btn: [
    ['quick', 'Che nhanh: chỉ xem ký tự đầu', st => { const {pre, tok} = PLAY.tc1filter.S[st.k]; st.ban = tok.map(([t]) => PLAY.tc1filter.can(pre + t[0]) ? 0 : 1); st.quick = true; }],
    ['next', st => `Sang đoạn ${(st.k + 1) % 3 + 1}`, st => { st.k = (st.k + 1) % 3; st.ban = [0, 0, 0, 0, 0]; st.quick = false; }]
  ],
  draw(st, h, zone) {
    const d = this.read(st), Y = i => 62 + i * 32, shown = t => t.replace(/^ /, '␣');
    return K.R(10, 24, 380, 28, 's2', {s: 'l', r: 6}) + K.T(200, 15, `đoạn ${st.k + 1}/3 · city là chuỗi, day là số nguyên, không có trường khác`, {z: 12, c: 'd'}) + K.T(200, 43, d.pre + ' …', {z: 15, w: 700})
      + d.tok.map(([t, p], i) => { const b = st.ban[i], q = b || d.z < 1e-9 ? 0 : p / d.z, y = Y(i);
        return K.R(14, y, 96, 27, b ? 's2' : 's3', {s: b ? 'r' : 'l', r: 6, da: b ? '5 4' : ''}) + K.T(62, y + 18, shown(t), {w: 700, c: b ? 'd' : 't'}) + K.R(120, y + 5, 210 * q, 17, 'b') + K.T(120 + 210 * q + 8, y + 18, b ? 'đã che' : K.N(q * 100, 0) + '%', {a: 'start', z: 13, c: b ? 'r' : 't'}) + zone(String(i), 10, y - 1, 380, 29, `${b ? 'Bỏ che' : 'Che'} token ${t}`, {on: !!b}); }).join('')
      + [['khả năng viết hỏng', K.N(d.leak * 100, 0) + '%', d.leak > 1e-9 ? 'r' : 'g'], ['token bị che oan', d.harsh, d.harsh ? 'r' : 'g'], ['xác suất còn lại', K.N(d.z), 't']].map(([n, v, c], i) => K.T(68 + i * 132, 246, v, {z: 18, w: 700, c}) + K.T(68 + i * 132, 266, n, {z: 12, c: 'd'})).join('');
  },
  say(st) { const d = this.read(st); return d.z < 1e-9 ? 'Che hết thì không còn gì để chọn: ngõ cụt. Mô hình không viết tiếp được nữa.' : d.leak > 1e-9 && d.harsh ? 'Vừa còn token sai lọt qua, vừa có token đúng bị che. Đọc từng ký tự của mỗi token.' : d.leak > 1e-9 ? `Còn $${K.NM(d.leak * 100, 0)}\\%$ khả năng chọn phải token sai luật. Có token chỉ sai ở ký tự thứ hai.` : d.harsh ? 'Không còn token sai, nhưng bạn đã cấm một cách viết đúng. Mô hình phải đi đường vòng.' : `Sạch. Sau khi che còn lại $${K.NM(d.z)}$ xác suất, các thanh xanh là phân phối đã chia lại.`; },
  goals: [
    {ask: 'Đoạn 1: che hết token sai luật mà không che oan token nào.', ok: st => st.k === 0 && PLAY.tc1filter.clean(st), say: 'Đóng ngoặc lúc này là quên mất day. Còn token dài gồm cả “Nội”, dấu nháy và dấu phẩy thì vẫn đúng luật, dù trông rất lạ.'},
    {ask: 'Sang đoạn 2, bấm “Che nhanh”, rồi sửa cho tới khi sạch. Bộ lọc nhanh bỏ lọt token nào?', ok: st => st.k === 1 && st.quick && PLAY.tc1filter.clean(st), say: 'Token “1,” bắt đầu bằng chữ số nên lọt qua. Dấu phẩy phía sau mới là chỗ sai: hai trường đã đủ, không còn gì để viết thêm.'},
    {ask: 'Sang đoạn 3, che cho sạch, rồi đọc xác suất còn lại.', ok: st => st.k === 2 && PLAY.tc1filter.clean(st), say: 'Còn $0{,}58$. Mô hình đã muốn viết sai tới $42\\%$, mà nhìn đầu ra thì không ai biết. Vì thế con số này đáng được ghi lại.'}
  ],
  demo: [e => { e.press('1'); e.press('3'); }, e => { e.btn('next'); e.btn('quick'); e.press('3'); }, e => { e.btn('next'); e.press('1'); e.press('3'); e.press('4'); }]
};

PLAY.tc2plan = {
  t: 'Năm lời gọi, xếp vào mấy lượt?',
  hook: 'Mỗi hàng là một lời gọi, mỗi cột là một lượt. Bấm vào ô để dời lời gọi. Mũi tên nối từ lời gọi cho dữ liệu sang lời gọi cần dữ liệu ấy.',
  M: ['tìm mã khách', 'đơn hàng', 'điểm thưởng', 'tỉ giá', 'gửi thư'],
  E: [[0, 1], [0, 2], [1, 4], [2, 4], [3, 4]],
  make: () => ({at: [0, 0, 0, 0, 0], more: false}),
  read(st) { const e = st.more ? [...this.E, [1, 3]] : this.E, bad = e.filter(([a, b]) => st.at[a] >= st.at[b]); return {e, bad, made: new Set(bad.map(x => x[1])).size, turns: new Set(st.at).size}; },
  press(st, id) { const [r, c] = id.split('.').map(Number), a = [...st.at]; a[r] = c; st.at = a; },
  btn: [['more', st => st.more ? 'Tỉ giá đang phải chờ đơn hàng' : 'Tỉ giá đang độc lập', st => { st.more = !st.more; }]],
  draw(st, h, zone) {
    const d = this.read(st), X = c => 128 + c * 53, Y = r => 34 + r * 39, late = r => d.bad.some(x => x[1] === r);
    return K.seq(5, c => K.T(X(c) + 23, 22, `lượt ${c + 1}`, {z: 13, c: 'd'})).join('')
      + this.M.map((n, r) => K.T(116, Y(r) + 20, n, {a: 'end', z: 13, c: late(r) ? 'r' : 't'}) + K.seq(5, c => K.R(X(c), Y(r), 46, 30, 's2', {s: 'l', r: 6, sw: 1})).join('')).join('')
      + this.M.map((n, r) => K.R(X(st.at[r]), Y(r), 46, 30, late(r) ? 'r' : 'b', {r: 6, o: .85})).join('')
      + d.e.map(([a, b], i) => { const bad = st.at[a] >= st.at[b], x1 = X(st.at[a]) + (bad ? 9 + i * 6 : 40), x2 = X(st.at[b]) + (bad ? 9 + i * 6 : 8); return K.L(x1, Y(a) + 28, x2, Y(b) + 3, bad ? 'o' : 'g', {w: 2.5, ar: 1, da: bad ? '5 4' : ''}); }).join('')
      + this.M.map((n, r) => K.seq(5, c => zone(`${r}.${c}`, X(c), Y(r), 46, 30, `Đặt ${n} vào lượt ${c + 1}`, {on: st.at[r] === c})).join('')).join('')
      + K.T(105, 252, d.made, {z: 20, w: 700, c: d.made ? 'r' : 'g'}) + K.T(105, 271, 'lời gọi phải bịa tham số', {z: 12, c: 'd'}) + K.T(295, 252, d.turns, {z: 20, w: 700}) + K.T(295, 271, 'lượt mô hình phải viết', {z: 12, c: 'd'});
  },
  say(st) { const d = this.read(st); return d.made ? `Có $${d.made}$ lời gọi chạy khi dữ liệu nó cần chưa về. Mô hình vẫn viết được một lời gọi đúng schema, bằng cách bịa ra giá trị.` : `Không lời gọi nào phải bịa. Kế hoạch này dùng $${d.turns}$ lượt, mỗi lượt mô hình lại đọc cả ngữ cảnh một lần.`; },
  goals: [
    {ask: 'Dời các lời gọi để không cái nào phải bịa tham số.', ok: st => PLAY.tc2plan.read(st).made === 0, say: 'Mọi mũi tên đều đi sang phải. Lời gọi nào cũng có đủ dữ liệu khi tới lượt.'},
    {ask: 'Vẫn không bịa, nhưng xong trong 3 lượt.', ok: st => { const d = PLAY.tc2plan.read(st); return !st.more && !d.made && d.turns === 3; }, say: 'Không thể ít hơn 3, vì chuỗi mã khách, đơn hàng, gửi thư phải đi lần lượt. Mọi thứ khác đi ké được.'},
    {ask: 'Bấm nút để tỉ giá phải chờ đơn hàng. Tìm kế hoạch ngắn nhất mà vẫn không bịa.', ok: st => { const d = PLAY.tc2plan.read(st); return st.more && !d.made && d.turns === 4; }, say: 'Bốn lượt. Vẫn năm lời gọi, chỉ thêm một mũi tên mà chuỗi dài nhất tăng thêm một.'}
  ],
  demo: [e => { [0, 1, 2, 3, 4].forEach(r => e.press(`${r}.${r}`)); }, e => { [0, 1, 1, 0, 2].forEach((c, r) => e.press(`${r}.${c}`)); }, e => { e.btn('more'); [0, 1, 1, 2, 3].forEach((c, r) => e.press(`${r}.${c}`)); }]
};

}

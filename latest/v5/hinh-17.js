{ const K = ANIM_V5.kit;
/* Kim RoPE khi kéo dài ngữ cảnh, và ba cách đếm một mẻ dữ liệu. */
PLAY.slowhands = {
  t: 'Hãm kim nào thì đủ?',
  hook: 'Bốn kim RoPE, mỗi kim quay một tốc độ. Vùng xanh là những góc mô hình đã gặp khi học với 1000 token, vùng đỏ là góc chưa từng gặp. Kéo độ dài văn bản, rồi bấm vào kim để hãm nó 2 hoặc 4 lần.',
  P: [2 * Math.PI, 20 * Math.PI, 200 * Math.PI, 2000 * Math.PI],
  make: () => ({T: 1000, f: [1, 1, 1, 1]}),
  step: 8,
  bad(st, i) { const seen = Math.min(1, 1000 / this.P[i]), now = Math.min(1, st.T / this.P[i] / st.f[i]); return now > seen + 1e-9 ? now - seen : 0; },
  press(st, id) { const i = +id; st.f[i] = st.f[i] === 1 ? 2 : st.f[i] === 2 ? 4 : 1; },
  drag: { T: (st, x) => { st.T = K.clamp(Math.round((x - 40) / 8) * 100 + 500, 500, 4000); } },
  btn: [['all', 'Hãm cả bốn kim 4 lần', st => { st.f = [4, 4, 4, 4]; }], ['none', 'Thả hết', st => { st.f = [1, 1, 1, 1]; }, st => st.f.some(v => v > 1)]],
  draw(st, h, zone) {
    return this.P.map((P, i) => {
      const x = 54 + i * 97, y = 82, seen = Math.min(1, 1000 / P), turns = st.T / P / st.f[i], b = this.bad(st, i), p = (t, r) => [x + r * Math.sin(2 * Math.PI * t), y - r * Math.cos(2 * Math.PI * t)], pie = (a, z, c, o) => K.P([[x, y], ...K.seq(41, j => p(a + (z - a) * j / 40, 38)), [x, y]], 'n', {z: 1, f: c, o}), n = p(turns % 1, 36), deg = 360 / P / st.f[i];
      return K.C(x, y, 41, 's2', {s: b ? 'r' : 'l'}) + (seen >= 1 ? K.C(x, y, 38, 'g', {o: .3}) : pie(0, seen, 'g', .3)) + (b ? pie(seen, seen + b, 'r', .5) : '') + K.L(x, y, n[0], n[1], b ? 'r' : 't', {w: 3.5}) + K.C(x, y, 4, 't') + K.T(x, 28, 'kim ' + (i + 1), {z: 13, c: 'd'}) + K.T(x, 144, st.f[i] === 1 ? 'nguyên tốc' : `chậm ${st.f[i]} lần`, {z: 13, w: 700, c: st.f[i] > 1 ? 'p' : 't'}) + K.T(x, 164, `mỗi token ${K.N(deg, deg < 1 ? 2 : 0)}°`, {z: 12, c: 'd'}) + zone(i, x - 43, 38, 86, 112, `Kim ${i + 1}, ${st.f[i] === 1 ? 'nguyên tốc' : 'chậm ' + st.f[i] + ' lần'}${b ? ', có góc chưa gặp' : ''}`);
    }).join('') + K.L(40, 206, 320, 206, 'l', {w: 4}) + K.L(80, 197, 80, 215, 'g', {w: 3}) + K.T(80, 234, 'lúc học: 1000', {z: 12, c: 'g'}) + K.T(384, 211, K.N(st.T), {a: 'end', z: 14, w: 700}) + K.T(384, 230, 'token', {a: 'end', z: 12, c: 'd'}) + K.T(200, 264, this.P.some((_, i) => this.bad(st, i)) ? 'có kim đi vào góc chưa từng gặp' : 'mọi góc đều đã gặp lúc học', {z: 14, w: 700, c: this.P.some((_, i) => this.bad(st, i)) ? 'r' : 'g'}) + h('T', 40 + (st.T - 500) / 100 * 8, 206, {c: 't', label: 'Độ dài văn bản', val: K.N(st.T) + ' token'});
  },
  say(st) { return `Trong 1000 token, kim 1 quay khoảng 159 vòng, kim 3 khoảng $1{,}6$ vòng, kim 4 chưa tới một phần sáu vòng. ${st.f[0] > 1 ? `Bạn đã hãm kim 1: hai token cạnh nhau giờ chỉ lệch $${K.NM(360 / this.P[0] / st.f[0], 0)}^\\circ$ thay vì $57^\\circ$.` : ''}`; },
  goals: [
    {ask: 'Kéo dài văn bản tới khi có kim đi vào vùng chưa gặp.', ok: st => PLAY.slowhands.P.some((_, i) => PLAY.slowhands.bad(st, i)), say: 'Chỉ kim 4 gặp chuyện. Ba kim kia đã quay trọn vòng lúc học nên không còn góc nào lạ.'},
    {ask: 'Ở độ dài 4000, làm cho mọi góc đều nằm trong vùng đã gặp. Cách nào cũng được.', ok: st => st.T === 4000 && !PLAY.slowhands.P.some((_, i) => PLAY.slowhands.bad(st, i)), say: 'Hãm cả bốn kim là Position Interpolation: an toàn, nhưng kim 1 cũng bị hãm và khó phân biệt hai token cạnh nhau hơn.'},
    {ask: 'Vẫn ở 4000 và an toàn, nhưng chỉ hãm đúng một kim.', ok: st => st.T === 4000 && !PLAY.slowhands.P.some((_, i) => PLAY.slowhands.bad(st, i)) && st.f.filter(v => v > 1).length === 1, say: 'Kim nào đã quay đủ vòng thì để yên, kim nào chưa thì hãm. YaRN làm đúng ý này, với đoạn chuyển mềm ở giữa.'}
  ],
  demo: [e => e.drag('T', 40 + 280, 0), e => e.btn('all'), e => { e.btn('none'); e.press(3); e.press(3); }]
};
PLAY.batchmix = {
  t: 'Chia đều, nhưng đều theo cái gì?',
  hook: 'Tài liệu A dài 1000 token, tài liệu B dài 100 token. Bốc tài liệu vào mẻ và nhìn ba thanh bên dưới: cùng một mẻ mà đếm theo tài liệu, theo token hay theo loss ra ba tỉ lệ khác nhau.',
  make: () => ({a: 0, b: 0, w: 1}),
  step: 12,
  part(st) { const ta = 1000 * st.a, tb = 100 * st.b, r = (x, y) => x + y ? x / (x + y) : .5; return {doc: r(st.a, st.b), tok: r(ta, tb), loss: r(ta, tb * st.w), n: st.a + st.b}; },
  drag: { w: (st, x) => { st.w = K.clamp(Math.round((x - 150) / 12) + 1, 1, 15); } },
  btn: [['a', 'Bốc một A', st => { st.a++; }, st => st.a < 6], ['b', 'Bốc một B', st => { st.b++; }, st => st.b < 40], ['b5', 'Bốc năm B', st => { st.b = Math.min(40, st.b + 5); }, st => st.b < 40], ['zero', 'Đổ hết ra', st => { st.a = st.b = 0; }, st => st.a + st.b > 0]],
  draw(st, h) {
    const d = this.part(st);
    const bar = (y, s, v) => K.T(20, y + 15, s, {a: 'start', z: 13, c: 'd'}) + (d.n ? K.R(110, y, 220 * v, 20, 'b', {r: 0}) + K.R(110 + 220 * v, y, 220 * (1 - v), 20, 'o', {r: 0}) : K.R(110, y, 220, 20, 's3', {r: 0})) + K.L(220, y - 3, 220, y + 23, 't', {w: 1.5, da: '3 3'}) + K.T(384, y + 15, d.n ? 'A ' + K.pc(Math.round(v * 100) / 100) : '', {a: 'end', z: 14, w: 700});
    return K.T(20, 26, `A × ${st.a}`, {a: 'start', w: 700, c: 'b'}) + K.seq(st.a, i => K.R(70 + (i % 2) * 156, 14 + Math.floor(i / 2) * 18, 150, 13, 'b', {r: 3})).join('') + K.T(20, 90, `B × ${st.b}`, {a: 'start', w: 700, c: 'o'}) + K.seq(st.b, i => K.R(70 + (i % 20) * 15.6, 78 + Math.floor(i / 20) * 18, 13, 13, 'o', {r: 3})).join('')
      + bar(122, 'theo tài liệu', d.doc) + bar(154, 'theo token', d.tok) + bar(186, 'theo loss', d.loss) + K.L(150, 246, 318, 246, 'l', {w: 4}) + K.T(20, 240, 'mỗi token của B', {a: 'start', z: 13, c: 'd'}) + K.T(20, 256, 'được nhân', {a: 'start', z: 13, c: 'd'}) + K.T(384, 251, '× ' + st.w, {a: 'end', z: 16, w: 700, c: 'p'}) + h('w', 150 + 12 * (st.w - 1), 246, {c: 'p', label: 'Trọng số cho token của B', val: 'nhân ' + st.w});
  },
  say(st) { const d = this.part(st); return !d.n ? 'Vạch đứt ở giữa là mức 50%. Bắt đầu bốc đi.' : st.w > 1 ? `Nhân trọng số ${st.w} không thêm token nào của B. Nó chỉ làm mỗi token B đẩy mô hình mạnh gấp ${st.w} lần, nên cũng ồn hơn.` : `Mẻ này có $${K.NM(1000 * st.a + 100 * st.b)}$ token, trong đó B góp $${K.NM(100 * st.b)}$.`; },
  goals: [
    {ask: 'Bốc hai bên số tài liệu bằng nhau, mỗi bên ít nhất 2.', ok: st => st.a >= 2 && st.a === st.b, say: 'Tài liệu chia đôi, token thì $91\\%$ là của A. Câu “trộn 50/50” chưa đủ nghĩa nếu không nói đếm bằng gì.'},
    {ask: 'Không dùng trọng số, bốc sao cho số token hai bên gần bằng nhau.', ok: st => { const d = PLAY.batchmix.part(st); return st.w === 1 && d.n > 0 && Math.abs(d.tok - .5) <= .05; }, say: 'Phải bốc B nhiều gấp mười. Nếu kho B nhỏ thì bốc nhiều nghĩa là đọc đi đọc lại cùng vài tài liệu.'},
    {ask: 'Số tài liệu hai bên bằng nhau (ít nhất 2), nhưng phần loss phải chia đôi.', ok: st => { const d = PLAY.batchmix.part(st); return st.a >= 2 && st.a === st.b && Math.abs(d.loss - .5) <= .03; }, say: 'Trọng số sửa được tỉ lệ trong loss mà không đổi dữ liệu. Đổi lại, vài token B giờ quyết định nửa bước cập nhật.'}
  ],
  demo: [e => ['a', 'a', 'b', 'b'].forEach(k => e.btn(k)), e => ['b5', 'b5', 'b5', 'b', 'b', 'b'].forEach(k => e.btn(k)), e => { e.btn('zero'); ['a', 'a', 'b', 'b'].forEach(k => e.btn(k)); e.drag('w', 150 + 108, 0); }]
};

}

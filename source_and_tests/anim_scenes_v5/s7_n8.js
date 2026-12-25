/* Mỗi bài một cảnh riêng: nhãn ẩn và mức sàn, quyền phủ quyết, ba chiều của chi phí, điểm dừng và ván cược,
   ba khối dữ liệu, tấm ván giá, cái bập bênh. `calc` và `caps` dùng chung với bản 3D. */
const {T, R, C, L, P, N, NM, pc, mix, sum, seq, clamp, curve, axes, stage} = K;

/* MI3: không thấy nhãn thì mọi student đều đứng trên cùng một đường chéo của mặt loss */
SCENE.mi3label = {
  t: 'Student không thấy nhãn thì kẹt ở đâu?',
  q: 'Cùng một đề, nửa số lần teacher nói $0{,}9$, nửa còn lại nói $0{,}1$. Cho student học thật lâu, loss xuống được tới đâu?',
  a: v => v.m === 'hid' ? 'Kẹt ở $0{,}368$. Không thấy nhãn, student chỉ có một câu trả lời cho cả hai trường hợp, và câu tốt nhất là $0{,}5$. Học lâu hơn hay mô hình to hơn cũng không xuống thêm được.' : 'Về $0$. Thấy nhãn, student được phép trả lời hai kiểu: $0{,}9$ khi theo A, $0{,}1$ khi theo B. Gỡ nhãn lúc triển khai thì mức sàn $0{,}368$ quay lại ngay.',
  ctl: [['m', 'Nhãn “đang theo ai”', [['hid', 'không có trong prompt'], ['see', 'có trong prompt']]]],
  qa: .9, qb: .1, from: .2,
  loss(a, b) { const kl = (q, p) => q * Math.log(q / p) + (1 - q) * Math.log((1 - q) / (1 - p)); return (kl(this.qa, a) + kl(this.qb, b)) / 2; },
  /* Đi xuống dốc theo logit. `one`: hai trường hợp dùng chung một logit. */
  walk(a, b, one, n = 160, e = .8) {
    const S = this, lg = x => Math.log(x / (1 - x)), sg = z => 1 / (1 + Math.exp(-z)), out = [[a, b]]; let x = lg(a), y = lg(b);
    for (let i = 0; i < n; i++) { const g = (S.qa - sg(x)) / 2, h = (S.qb - sg(y)) / 2; x += e * (one ? g + h : g); y += e * (one ? g + h : h); out.push([sg(x), sg(y)]); }
    return out;
  },
  calc(m) { const S = this, one = m === 'hid', p1 = S.walk(S.from, S.from, one), e1 = one ? [.5, .5] : [S.qa, S.qb], p2 = one ? S.walk(.5, .5, false) : seq(161, i => e1.map(z => mix(z, .5, clamp(i / 24, 0, 1)))); return {one, p1, p2, e1, e2: one ? [S.qa, S.qb] : [.5, .5]}; },
  at(path, u) { const x = clamp(u, 0, 1) ** 2 * (path.length - 1), i = Math.min(path.length - 2, Math.floor(x)); return path[i].map((z, j) => mix(z, path[i + 1][j], x - i)); },
  caps: f => ['Cùng một đề, lúc theo teacher A đích là $0{,}9$, lúc theo teacher B đích là $0{,}1$. Student đang trả lời $0{,}2$ cho cả hai.',
    'Loss là trung bình KL của hai trường hợp. Nó bằng $0$ chỉ khi student nói $0{,}9$ lúc theo A và $0{,}1$ lúc theo B. Giờ nó đang là $0{,}591$.',
    f.one ? 'Prompt không ghi đang theo ai. Hai trường hợp trông giống hệt nhau, nên student buộc phải trả lời giống nhau.' : 'Prompt có ghi đang theo ai, nên student được phép trả lời hai kiểu. Lúc đầu nó chưa dùng nhãn, nhìn ngoài y như không thấy.',
    f.one ? 'Học mãi, student dừng ở $0{,}5$, chẳng giống thầy nào. Loss kẹt ở $0{,}368$, vì đi tiếp về phía thầy này là xa thầy kia.' : 'Học dần, hai câu trả lời tách nhau ra: $0{,}9$ khi theo A, $0{,}1$ khi theo B. Loss về $0$.',
    f.one ? 'Thêm nhãn vào prompt, cả lúc luyện lẫn lúc triển khai. Hai câu trả lời tách được ra và loss về $0$, mô hình không cần to hơn.' : 'Gỡ nhãn lúc triển khai: hai trường hợp lại giống hệt nhau. Tốt nhất cũng chỉ còn $0{,}5$ cho cả hai, và loss bật lên $0{,}368$.'],
  make(v) {
    const S = this, f = S.calc(v.m), X = [84, 176], Y = z => 206 - z * 152, GX = i => 254 + i * .4, GY = z => 206 - z * 210, all = [...f.p1, ...f.p2].map(z => S.loss(...z));
    return {caps: S.caps(f), draw(s) {
      const now = s(4) > 0 ? S.at(f.p2, s(4)) : S.at(f.p1, s(3)), tied = f.one ? s(2) * (1 - s(4)) : s(4), n = Math.round(160 * s(3) ** 2 + 160 * s(4) ** 2), l = S.loss(...now), g = s(1);
      return L(40, 206, 220, 206, 'd', {w: 1.5}) + L(40, Y(1), 220, Y(1), 'l', {w: 1, da: '3 4'}) + T(30, 210, '0', {c: 'd', z: 12}) + T(30, Y(1) + 4, '1', {c: 'd', z: 12}) + T(14, 20, 'câu trả lời P(Y = 1)', {a: 'start', c: 'd', z: 13})
        + ['khi theo A', 'khi theo B'].map((t, i) => T(X[i], 226, t, {z: 13, w: 700})).join('') + T(88, 250, '● teacher', {c: 'g', z: 13}) + T(172, 250, '● student', {c: 'b', z: 13})
        + (g > 0 ? [S.qa, S.qb].map((q, i) => L(X[i], Y(q), X[i], Y(now[i]), 'r', {w: 4, o: .5 * g})).join('') : '')
        + (tied > 0 ? L(X[0], Y(now[0]), X[1], Y(now[1]), 'b', {w: 5, o: .45 * tied}) : '')
        + [S.qa, S.qb].map((q, i) => C(X[i], Y(q), 9, 'g') + T(X[i] + (i ? 16 : -16), Y(q) + 5, N(q), {a: i ? 'start' : 'end', z: 13, w: 700, c: 'g'})).join('')
        + now.map((z, i) => C(X[i], Y(z), 7, 'b', {s: 's2', sw: 1.5})).join('') + (Math.abs(now[0] - now[1]) < .02 ? T(130, Y(now[0]) - 10, N(now[0]), {z: 14, w: 700, c: 'b'}) : '')
        + (g > 0 ? axes(254, 56, 132, 150, 'số bước học', '') + T(320, 40, 'loss = ' + N(l, 3), {z: 16, w: 700, c: l < .01 ? 'g' : 'r', o: g}) + (n ? P(all.slice(0, n + 1).map((z, i) => [GX(i), GY(z)]), 'r', {w: 2.5, o: g}) : '') + C(GX(n), GY(all[n]), 5, 'r', {o: g}) : '');
    }};
  }
};

/* KD6: một token, ba teacher, quyền phủ quyết */
SCENE.kd6veto = {
  t: 'Người phụ trách quyết, người phản đối mạnh phủ quyết',
  q: 'Đề toán, C-MOPD đang cho token này $+1$. Teacher code hạ xác suất của nó từ $0{,}08$ xuống $0{,}03$. Reward thành bao nhiêu?',
  a: v => { const f = SCENE.kd6veto.calc(+v.e); return f.r1 ? `Vẫn là $+1$. Log tỉ số của teacher code là $-1{,}2040$, chưa chạm $-\\epsilon=-${NM(f.e)}$, nên teacher toán vẫn được quyết.` : `Về $0$. Log tỉ số của teacher code thành $-1{,}2040$, vượt $-\\epsilon=-${NM(f.e)}$, nên nó phủ quyết. C-MOPD không cho $-1$: người phản đối chỉ chặn được, không quyết thay.`; },
  ctl: [['e', 'Ngưỡng phủ quyết', [['0.8', 'ε = 0,8'], ['0.5', 'ε = 0,5'], ['1.1', 'ε = 1,1'], ['1.4', 'ε = 1,4']]]],
  /* Luật ở KD6.19, teacher miền đứng đầu danh sách. */
  rule(l, e) { const o = l.slice(1); return Math.min(...l) > 0 ? 1 : Math.max(...l) < 0 ? -1 : l[0] > 0 && Math.min(...o) > -e ? 1 : l[0] < 0 && Math.max(...o) < e ? -1 : 0; },
  calc(e, c = .03) {
    const p = .1, l0 = [.25, .08, .12].map(x => Math.log(x / p)), l1 = [.25, c, .12].map(x => Math.log(x / p)), bin = l => sum(l.map(Math.sign)) / 3, avg = l => sum(l) / 3;
    return {e, c, l0, l1, r0: this.rule(l0, e), r1: this.rule(l1, e), bin: [bin(l0), bin(l1)], avg: [avg(l0), avg(l1)]};
  },
  sign: r => r > 0 ? '+1' : r < 0 ? '−1' : '0', third: x => Math.abs(x - 1) < 1e-9 ? '1' : Math.abs(x - 1 / 3) < 1e-9 ? '1/3' : Math.abs(x + 1 / 3) < 1e-9 ? '-1/3' : NM(x),
  caps(f) {
    const e = NM(f.e), c = f.l1[1], moved = Math.abs(f.c - .03) < 1e-9 ? 'hạ xuống' : 'đổi thành', r = ['$-1$', '$0$', '$+1$'][f.r1 + 1];
    return ['Một token trong đề toán. Student cho nó xác suất $0{,}10$. Teacher toán cho $0{,}25$, teacher code $0{,}08$, teacher chỉ dẫn $0{,}12$.',
      `Đổi ra log tỉ số so với student: $${f.l0.map(z => NM(z, 4)).join(';\\ ')}$. Dương là muốn tăng, âm là muốn giảm.`,
      `Teacher toán phụ trách và muốn tăng. Teacher code phản đối ở $-0{,}2231$, chưa chạm $-\\epsilon=-${e}$, nên C-MOPD cho $+1$.`,
      `Teacher code ${moved} $${NM(f.c)}$, log tỉ số thành $${NM(c, 4)}$. ${f.r1 === 1 ? (c > 0 ? 'Giờ cả ba cùng muốn tăng, reward là $+1$.' : `Vẫn chưa chạm $-${e}$, nên reward vẫn là $+1$.`) : `Nó đã chạm $-${e}$: teacher code phủ quyết, reward về ${r}.`}`,
      `Ba cách khác phản ứng khác hẳn. OPD định tuyến vẫn $0{,}9163$ vì chỉ nghe teacher toán. AvgBinary ${Math.abs(f.bin[1] - f.bin[0]) < 1e-9 ? 'vẫn' : 'thành'} $${this.third(f.bin[1])}$. AvgLogRatio đi từ $0{,}2918$ tới $${NM(f.avg[1], 4)}$${f.avg[1] < 0 ? ', lật sang giảm' : ''}.`];
  },
  make(v) {
    const S = this, f = S.calc(+v.e), X = [56, 118, 180], y0 = 132, U = 56, nm = ['toán', 'code', 'chỉ dẫn'], col = ['b', 'o', 'p'], q = ['0,25', '0,08', '0,12'];
    return {caps: S.caps(f), draw(s) {
      const l = f.l0.map((z, i) => mix(z, f.l1[i], s(3)) * s(1)), r = s(3) >= 1 ? f.r1 : f.r0, ye = y0 + f.e * U, e = s(4);
      const row = (y, n, val) => T(262, y, n, {a: 'start', z: 13, o: e}) + T(392, y, val, {a: 'end', z: 13, w: 700, o: e});
      return T(X[0], 14, 'phụ trách', {z: 12, c: 'b'}) + nm.map((n, i) => T(X[i] + (i ? 18 : 0), 30, n, {z: 13, w: 700, c: col[i]}) + T(X[i] + (i ? 18 : 0), 46, 'q = ' + (i === 1 && s(3) > .5 ? N(f.c) : q[i]), {z: 12, c: 'd'})).join('')
        + L(34, y0, 222, y0, 'd', {w: 1.5}) + T(28, y0 + 4, '0', {z: 12, c: 'd'})
        + l.map((z, i) => { const x = X[i] + (i ? 18 : 0) - 18; return R(x, z > 0 ? y0 - z * U : y0, 36, Math.abs(z) * U, col[i], {r: 3}) + (s(1) > .6 ? T(x + 18, z > 0 ? y0 - z * U - 6 : y0 - z * U + 15, N(z).replace('-', '−'), {z: 13, w: 700, o: s(1)}) : ''); }).join('')
        + (s(2) > 0 ? L(34, ye, 222, ye, 'r', {w: 1.5, da: '5 4', o: s(2)}) + T(228, ye + 4, '−ε', {a: 'start', z: 13, c: 'r', o: s(2)}) : '') + T(128, 252, 'student: p = 0,10', {z: 12, c: 'd'})
        + T(327, 30, 'reward', {z: 13, c: 'd'}) + (s(2) > 0 ? T(262, 70, 'C-MOPD', {a: 'start', z: 14, w: 700, o: s(2)}) + T(392, 72, S.sign(r), {a: 'end', z: 22, w: 700, c: r > 0 ? 'g' : r < 0 ? 'r' : 'd', o: s(2)}) : '')
        + (e > 0 ? L(262, 92, 392, 92, 'l', {w: 1, o: e}) + row(118, 'OPD định tuyến', N(f.l1[0])) + row(146, 'AvgBinary', S.third(f.bin[1]).replace('-', '−')) + row(174, 'AvgLogRatio', N(f.avg[1]).replace('-', '−')) : '');
    }};
  }
};

/* NE1: số token là thể tích của một cái hộp */
SCENE.ne1box = {
  t: 'Ít bước chưa chắc là ít việc',
  q: 'A: 30 bước, 128 prompt mỗi bước, câu dài 1.000 token. B: 100 bước, 32 prompt, câu dài 200 token. Bên nào sinh nhiều token hơn?',
  a: v => { const f = SCENE.ne1box.calc(+v.g), k = f.A.tok / f.B.tok; return Math.abs(k - 1) < 1e-9 ? `Bằng nhau: cả hai sinh $3\\,840\\,000$ token. Với ${f.g} câu mỗi prompt, 100 bước của B tốn đúng bằng 30 bước của A.` : k > 1 ? `A, gấp $${NM(k, 1)}$ lần: $3\\,840\\,000$ so với $${NM(f.B.tok, 0)}$ token. Số bước chỉ là một trong các thừa số.` : `B, gấp $${NM(1 / k, 2)}$ lần: $${NM(f.B.tok, 0)}$ so với $3\\,840\\,000$ token. Số câu mỗi prompt cũng là một thừa số.`; },
  ctl: [['g', 'Số câu mỗi prompt của B', [['1', '1 câu'], ['4', '4 câu'], ['6', '6 câu'], ['8', '8 câu']]]],
  calc(g) { const run = (s, b, g, l) => ({s, b, g, l, draws: s * b, per: g * l, tok: s * b * g * l, step: b * g * l}); return {g, A: run(30, 128, 1, 1000), B: run(100, 32, g, 200)}; },
  caps({A, B, g}) {
    const k = A.tok / B.tok;
    return ['A chạy 30 bước cập nhật, B chạy 100 bước. Đếm theo số bước thì A gọn hơn hẳn.',
      'Mỗi bước của A có 128 prompt, của B có 32. Cộng lại, A rút prompt $30\\times128=3\\,840$ lần, B rút $100\\times32=3\\,200$ lần.',
      `Mỗi prompt của A sinh 1 câu dài $1\\,000$ token. Mỗi prompt của B sinh ${g} câu dài 200 token, tức $${NM(B.per, 0)}$ token.`,
      `Nhân cả ba chiều: A sinh $3\\,840\\,000$ token, B sinh $${NM(B.tok, 0)}$ token. ${Math.abs(k - 1) < 1e-9 ? 'Hai bên bằng nhau.' : k > 1 ? `A ít bước hơn mà sinh gấp $${NM(k, 1)}$ lần.` : `B sinh gấp $${NM(1 / k, 2)}$ lần A.`}`,
      `Tách riêng một bước: một bước của A sinh $128\\,000$ token, một bước của B sinh $${NM(B.step, 0)}$. “Một bước” ở hai bên là hai lượng việc khác nhau.`];
  },
  make(v) {
    const S = this, f = S.calc(+v.g), rows = [['số bước cập nhật', 's'], ['prompt mỗi bước', 'b'], ['token mỗi prompt', 'per'], ['tổng số token sinh ra', 'tok']];
    return {caps: S.caps(f), draw(s) {
      return rows.map(([name, key], i) => { const y = 40 + i * 52, u = i ? s(i) : 1, top = Math.max(f.A[key], f.B[key]); if (!u) return '';
        return T(14, y - 18, name, {a: 'start', z: 13, c: 'd', o: u}) + [['A', 'b', f.A[key], y - 10], ['B', 'o', f.B[key], y + 6]].map(([n, c, z, yy]) => { const w = 262 * z / top * u; return T(24, yy + 10, n, {z: 13, w: 700, c, o: u}) + R(38, yy, w, 12, c, {r: 3}) + T(44 + w, yy + 10, N(z * u, 0), {a: 'start', z: 12, w: i === 3 ? 700 : 500, o: u}); }).join(''); }).join('')
        + (s(4) > 0 ? T(200, 249, `một bước: A sinh 128.000 token, B sinh ${N(f.B.step, 0)}`, {z: 13, w: 700, o: s(4)}) : '');
    }};
  }
};

/* NE3: điểm dừng dời theo lời hẹn phục hồi */
SCENE.ne3ridge = {
  t: 'Điểm dừng dời theo lời hẹn phục hồi',
  q: 'Biết trước cuối dây chuyền sẽ lấy lại được một phần toán đã mất. Công đoạn code nên dừng ở đâu so với mốc 95 cũ?',
  a: v => { const f = SCENE.ne3ridge.calc(+v.r); return `Muộn hơn, ở khoảng $n\\approx${N(f.n1, 0)}$. Mỗi đơn vị luyện thêm giờ chỉ mất $${NM(.06 * (1 - f.r), 3)}$ điểm toán, nên phần code được thêm còn bù nổi lâu hơn. Lãi lên $${NM(f.plan, 1)}$, nhưng nếu phục hồi hỏng thì chỉ còn $${NM(f.bust, 1)}$.`; },
  ctl: [['r', 'Phần toán lấy lại được', [['0.8', '80%'], ['0.5', '50%'], ['0.2', '20%']]]],
  gain: n => 20 * (1 - Math.exp(-n / 50)), star: r => 50 * Math.log(.4 / (.06 * (1 - r))),
  net(n, r) { return this.gain(n) - .06 * (1 - r) * n; },
  calc(r, n) { const S = this, n0 = S.star(0), n1 = n ?? S.star(r); return {r, n0, n1, own: n != null, top0: S.net(n0, 0), plan: S.net(n1, r), bust: S.net(n1, 0)}; },
  caps(f) {
    const S = this, n = N(f.n1, 0);
    return ['Luyện code $n$ đơn vị thì code tăng $20(1-e^{-n/50})$ điểm, càng về sau càng chậm. Toán thì mất đều $0{,}06n$ điểm.',
      'Lãi ròng là phần chênh giữa hai đường. Nó cao nhất ở $n\\approx95$: code $+17{,}0$, toán $-5{,}7$, lãi $11{,}3$.',
      `Giờ biết trước bước phục hồi cuối dây chuyền lấy lại được ${pc(f.r)} phần toán đã mất. Thiệt hại thật chỉ còn $${NM(.06 * (1 - f.r), 3)}n$.`,
      `${f.own ? 'Dừng ở' : 'Đỉnh lãi dời ra'} $n\\approx${n}$: code $+${NM(S.gain(f.n1), 1)}$, toán mất ròng $${NM(.06 * (1 - f.r) * f.n1, 1)}$, lãi $${NM(f.plan, 1)}$.`,
      `Nhưng đây là một lần đặt cược. Chạy tới ${n} mà không lấy lại được gì thì toán mất $${NM(.06 * f.n1, 1)}$, lãi còn $${NM(f.bust, 1)}$, so với $11{,}3$ nếu dừng ở 95.`];
  },
  make(v) {
    const S = this, f = S.calc(+v.r), X = n => 44 + n * 1.3, Y = z => 224 - z * 8.4;
    return {caps: S.caps(f), draw(s) {
      const sr = .06 * (1 - f.r * s(2)), sn = .06 * (1 - f.r * s(3)), n = mix(f.n0, f.n1, s(3)), z = S.gain(n) - sn * n, b = s(4);
      return axes(44, 34, 338, 190, 'n', 'điểm') + P(curve(S.gain, 0, 258, X, Y), 'b') + T(382, Y(S.gain(250)) - 9, 'code tăng', {a: 'end', z: 13, c: 'b'})
        + (s(2) > 0 ? L(X(0), Y(0), X(258), Y(.06 * 258), 'r', {w: 1.5, da: '4 4', o: .5}) : '') + L(X(0), Y(0), X(258), Y(sr * 258), 'r', {w: 2.5}) + T(X(215), Y(sr * 215) + (sr > .02 ? 20 : -10), 'toán mất', {z: 13, c: 'r'})
        + (b > 0 ? P(curve(m => S.net(m, 0), 0, 258, X, Y), 'g', {w: 1.5, da: '4 4', o: .7 * b}) : '')
        + (s(1) > 0 ? P(curve(m => S.gain(m) - sn * m, 0, 258, X, Y), 'g', {o: s(1)}) + L(X(n), Y(0), X(n), Y(z), 'g', {w: 1, da: '3 3', o: s(1)}) + C(X(n), Y(z), 7, 'g', {o: s(1)}) + T(X(n) + (s(3) > 0 ? 12 : 0), Y(z) + (s(3) > 0 ? 21 : -12), 'lãi ' + N(z, 1), {a: s(3) > 0 ? 'start' : 'middle', z: 13, w: 700, c: 'g', o: s(1)}) + T(X(n), 240, N(n, 0), {z: 12, w: 700, c: 'g', o: s(1)}) : '')
        + (b > 0 ? C(X(f.n0), Y(f.top0), 6, 's2', {s: 'g', o: b}) + T(X(f.n0) - 10, Y(f.top0) + 20, N(f.top0, 1), {a: 'end', z: 12, c: 'g', o: b}) + L(X(f.n1), Y(z), X(f.n1), Y(mix(z, f.bust, b)), 'r', {w: 2, ar: 1}) + C(X(f.n1), Y(mix(z, f.bust, b)), 7, 'r') + T(X(f.n1) + 12, Math.max(Y(f.bust) + 5, Y(z) + 38), N(mix(z, f.bust, b), 1), {a: 'start', z: 13, w: 700, c: 'r', o: b}) : '');
    }};
  }
};

/* DS1: logit, hidden state và head là ba mặt của một khối */
SCENE.ds1beam = {
  t: 'Ba khối dữ liệu, ba mặt của một khối hộp',
  q: 'Cất hidden state thay cho bảng logit, rồi nhân lại với head khi cần. Chỗ chứa cần có lúc dựng lại giảm bao nhiêu lần?',
  a: v => { const S = SCENE.ds1beam, f = S.calc(+v.n); return f.ratio > 1 ? `Chỉ $${NM(f.ratio, 1)}$ lần. Hidden state nhỏ hơn logit 32 lần thật, nhưng head 1 GiB phải có mặt lúc nhân: ${S.size(f.hid)} cộng 1 GiB, so với ${S.size(f.logit)}.` : `Không giảm. Với $${NM(f.N, 0)}$ vị trí, bảng logit chỉ nặng ${S.size(f.logit)}, còn hidden state cộng head là ${S.size(f.keep)}. Head không nhỏ đi khi chấm ít vị trí.`; },
  ctl: [['n', 'Số vị trí cần chấm', [['8', '8.192'], ['16', '16.384'], ['2', '2.048']]]],
  size: x => x >= 1024 ? `$${NM(x / 1024)}$ GiB` : `$${NM(x)}$ MiB`, word: x => x >= 1024 ? `${N(x / 1024)} GiB` : `${N(x)} MiB`,
  /* n là số vị trí tính theo nghìn (1.024). Dung lượng tính bằng MiB, với d = 4.096, V = 131.072, 2 byte mỗi số. */
  calc(n) { const logit = 256 * n, hid = 8 * n, head = 1024, ops = n * 2 ** 40, ex = Math.floor(Math.log10(ops)); return {n, N: n * 1024, logit, hid, head, keep: hid + head, ratio: logit / (hid + head), ops, ex, man: ops / 10 ** ex}; },
  caps(f) {
    const S = this;
    return [`Bảng logit của teacher có $N=${NM(f.N, 0)}$ vị trí, mỗi vị trí $V=131\\,072$ số, mỗi số 2 byte. Tổng cộng $NVb$ là ${S.size(f.logit)}.`,
      `Chỉ cất hidden state thì mỗi vị trí còn $d=4\\,096$ số. Khối này nặng ${S.size(f.hid)}, nhỏ hơn bảng logit đúng $V/d=32$ lần.`,
      'Muốn có lại logit phải nhân hidden state với head, một ma trận $d\\times V$ nặng $1$ GiB. Lúc nhân, head phải có mặt.',
      `Mỗi logit cần $d$ phép nhân và $d$ phép cộng. Dựng lại cả bảng tốn $2NdV\\approx${NM(f.man, 1)}\\times10^{${f.ex}}$ phép toán: ta đổi chỗ chứa lấy thời gian tính.`,
      f.ratio > 1 ? `Lúc dựng lại cần ${S.size(f.hid)} cộng $1$ GiB, so với ${S.size(f.logit)} của bảng logit. Giảm $${NM(f.ratio, 1)}$ lần, không phải 32 lần.` : `Lúc dựng lại cần ${S.size(f.hid)} cộng $1$ GiB, nhiều hơn cả ${S.size(f.logit)} của bảng logit. Chấm ít vị trí thì cất thẳng logit còn nhẹ hơn.`];
  },
  make(v) {
    const S = this, f = S.calc(+v.n), top = Math.max(f.logit, f.keep), W = z => 280 * z / top, up = {1: '¹', 2: '²', 3: '³'};
    return {caps: S.caps(f), draw(s) {
      const bar = (y, name, z, c, u) => u > 0 ? T(20, y - 7, name, {a: 'start', z: 13, c: 'd', o: u}) + R(20, y, W(z) * u, 16, c, {r: 3}) + T(26 + W(z) * u, y + 13, S.word(z), {a: 'start', z: 13, w: 700, o: u}) : '', e = s(4);
      return bar(34, 'bảng logit: N × V số', f.logit, 'b', 1) + bar(84, 'hidden state: N × d số', f.hid, 'g', s(1)) + bar(134, 'head: d × V số', f.head, 'o', s(2))
        + (s(3) > 0 ? T(20, 184, `dựng lại logit: ${N(f.man, 1)} × 10${String(f.ex).replace(/\d/g, x => up[x])} phép toán`, {a: 'start', z: 13, c: 'p', w: 700, o: s(3)}) : '')
        + (e > 0 ? T(20, 213, 'cần có lúc dựng lại', {a: 'start', z: 13, c: 'd', o: e}) + R(20, 220, W(f.hid) * e, 16, 'g', {r: 3}) + R(20 + W(f.hid) * e, 220, W(f.head) * e, 16, 'o', {r: 3}) + T(26 + W(f.keep) * e, 233, S.word(f.keep), {a: 'start', z: 13, w: 700, o: e}) + L(20 + W(f.logit), 206, 20 + W(f.logit), 242, 'b', {w: 2, da: '4 3', o: e}) : '');
    }};
  }
};

/* KC1: tấm ván giá chỉ tựa lên vài điểm của đường biên */
SCENE.kc1board = {
  t: 'Tấm ván giá không tựa lên mọi điểm',
  q: 'Cách low cho câu dễ, max cho câu khó nằm trên đường biên. Có giá $\\lambda$ nào khiến $Q-\\lambda C$ chọn đúng nó không?',
  a: v => { const S = SCENE.kc1board, f = S.calc(+v.l); return `Không. Với $\\lambda=${NM(f.l)}$, điểm thắng là ${f.win.map(i => f.pts[i].name).join(' và ')}. Cách low/max nằm dưới đoạn nối $(1{,}5;\\,0{,}8)$ với $(3;\\,0{,}875)$, nên giá nào cũng nhảy qua nó. Tung đồng xu giữa hai điểm ấy còn được $0{,}8375$ ở cùng chi phí trung bình.`; },
  ctl: [['l', 'Giá mỗi đơn vị chi phí', [['0.1', 'λ = 0,1'], ['0.03', 'λ = 0,03'], ['0.01', 'λ = 0,01'], ['0.4', 'λ = 0,4']]]],
  lv: ['low', 'high', 'max'], cost: [1, 3, 6], easy: [.8, .9, .92], hard: [.2, .8, .85],
  calc(l) {
    const S = this, pts = seq(9, i => { const e = Math.floor(i / 3), h = i % 3; return {e, h, c: .75 * S.cost[e] + .25 * S.cost[h], q: .75 * S.easy[e] + .25 * S.hard[h], tag: `${S.lv[e]}/${S.lv[h]}`, name: `${S.lv[e]} cho câu dễ, ${S.lv[h]} cho câu khó`}; });
    pts.forEach(p => { p.out = pts.some(o => o !== p && o.c <= p.c + 1e-9 && o.q >= p.q - 1e-9 && (o.c < p.c - 1e-9 || o.q > p.q + 1e-9)); });
    const sc = pts.map(p => p.q - l * p.c), best = Math.max(...sc), win = seq(9).filter(i => sc[i] > best - 1e-9);
    return {l, pts, best, win, edge: pts.filter(p => !p.out).sort((a, b) => a.c - b.c)};
  },
  caps(f) {
    const w = f.win.map(i => f.pts[i]);
    return ['Có chín cách gán mức cho câu dễ và câu khó. Mỗi cách là một điểm: càng sang phải càng đắt, càng lên cao càng tốt.',
      'Hai cách thua hẳn, vì có cách khác vừa rẻ hơn vừa tốt hơn. Bảy cách còn lại làm thành đường biên.',
      `Đặt giá $\\lambda=${NM(f.l)}$ cho mỗi đơn vị chi phí. Các điểm cùng nằm trên một tấm ván dốc $\\lambda$ thì có $Q-\\lambda C$ bằng nhau. Ta hạ ván từ trên xuống.`,
      w.length > 1 ? `Ván nằm lên hai điểm cùng lúc: ${w[0].tag} và ${w[1].tag}. Ở giá này hai cách hòa nhau, và ván đi qua phía trên điểm nằm giữa chúng.` : `Ván chạm một điểm trước tiên: ${w[0].name}, chi phí $${NM(w[0].c)}$, chất lượng $${NM(w[0].q, 4)}$.`,
      'Cách low cho câu dễ, max cho câu khó $(2{,}25;\\,0{,}8125)$ nằm trên đường biên, nhưng ván không bao giờ tựa lên nó. Phía trên nó, đoạn nối hai điểm bên cạnh đạt $0{,}8375$.'];
  },
  make(v) {
    const S = this, f = S.calc(+v.l), X = c => 38 + c * 55, Y = q => 232 - (q - .62) * 600, LM = f.pts[2], A = f.pts[1], B = f.pts[4];
    return {caps: S.caps(f), draw(s) {
      const b = f.best + .11 * (1 - s(3)), lo = clamp((.635 - b) / f.l, .15, 6.35), hi = clamp((.925 - b) / f.l, .15, 6.35), e = s(4), hit = s(3) === 1;
      return axes(38, 26, 340, 212, 'chi phí trung bình', 'chất lượng') + T(376, 226, 'tên điểm: mức câu dễ / mức câu khó', {a: 'end', z: 12, c: 'd'})
        + (s(1) > 0 ? P(f.edge.map(p => [X(p.c), Y(p.q)]), 'b', {w: 1.5, o: .4 * s(1)}) : '') + (e > 0 ? L(X(A.c), Y(A.q), X(B.c), Y(B.q), 'o', {w: 2, da: '5 4', o: e}) + L(X(2.25), Y(.8125), X(2.25), Y(.8375), 'r', {w: 2.5, o: e}) : '')
        + f.pts.map((p, i) => C(X(p.c), Y(p.q), hit && f.win.includes(i) ? 8 : 6, p.out ? 'd' : hit && f.win.includes(i) ? 'o' : 'b', {o: p.out ? 1 - .7 * s(1) : 1})).join('')
        + (s(2) > 0 && hi > lo ? L(X(lo), Y(f.l * lo + b), X(hi), Y(f.l * hi + b), 'o', {w: 3, o: s(2) * (1 - .6 * e)}) : '')
        + (hit ? f.win.map((i, j) => T(X(f.pts[i].c) + (j ? 10 : -10), Y(f.pts[i].q) + (j ? 20 : -12), f.pts[i].tag, {a: j ? 'start' : 'end', z: 13, w: 700, c: 'o'})).join('') : '')
        + (e > 0 ? C(X(2.25), Y(.8125), 11, 'n', {s: 'r', o: e}) + T(X(2.25) + 14, Y(.8125) + 22, 'low/max', {a: 'start', z: 13, w: 700, c: 'r', o: e}) + T(376, 198, 'đoạn nối, ở chi phí 2,25: 0,8375', {a: 'end', z: 12, w: 700, c: 'o', o: e}) : '');
    }};
  }
};

/* KC2: chặn một điểm, mốc trung bình dời, lực lên mọi token đổi theo */
SCENE.kc2seesaw = {
  t: 'Chặn một điểm, mọi lực đẩy đổi theo',
  q: 'Chặn điểm của token 1. Lực đẩy lên token 2, token không ai đụng tới, có đổi không?',
  a: v => { const f = SCENE.kc2seesaw.calc(+v.c); return `Có, và không theo cùng một tỉ lệ. Trung bình dời từ $-0{,}846$ lên $${NM(f.m, 3)}$, nên lực lên ba token còn ${f.keep.map(z => `$${NM(100 * z, 0)}\\%$`).join(', ')}. ${f.g[2] > f.g[1] ? 'Token 3 vượt lên trên token 2.' : 'Token 2 vẫn dẫn token 3.'} Nếu chặn chỉ là học chậm lại thì ba tỉ lệ phải bằng nhau.`; },
  ctl: [['c', 'Ngưỡng chặn', [['1', 'c = 1'], ['2', 'c = 2'], ['0.5', 'c = 0,5']]]],
  p: [.5, .3, .2], a: [.05 / .5, .45 / .3, .5 / .2].map(Math.log),
  calc(c) { const {p, a} = this, push = z => { const m = sum(z.map((x, i) => p[i] * x)); return [m, z.map((x, i) => p[i] * (x - m))]; }, ac = a.map(x => clamp(x, -c, c)), [m0, g0] = push(a), [m, g] = push(ac); return {c, p, a, ac, m0, g0, m, g, keep: g.map((x, i) => x / g0[i])}; },
  caps(f) {
    const v3 = z => `$(${z.map(x => NM(x, 3)).join(';\\ ')})$`, c = NM(f.c);
    return ['Student $p=(0{,}5;\\ 0{,}3;\\ 0{,}2)$, teacher $q=(0{,}05;\\ 0{,}45;\\ 0{,}5)$. Điểm của ba token là $a\\approx(-2{,}30;\\ 0{,}41;\\ 0{,}92)$.',
      `Chưa chặn, trung bình điểm là $${NM(f.m0, 3)}$. Lực đẩy lên mỗi token bằng $p_v\\,(a_v-\\mathbb E_p[a])$, ra ${v3(f.g0)}.`,
      f.ac[2] < f.a[2] ? `Chặn với $c=${c}$: token 1 bị nâng từ $-2{,}30$ lên $-${c}$, token 3 bị hạ từ $0{,}92$ xuống $${c}$. Token 2 không ai đụng tới.` : `Chặn với $c=${c}$: điểm của token 1 bị nâng từ $-2{,}30$ lên $-${c}$. Hai token kia không ai đụng tới.`,
      `Trung bình dời theo, từ $${NM(f.m0, 3)}$ lên $${NM(f.m, 3)}$. Mọi token giờ được so với mốc mới này.`,
      `Lực đẩy mới là ${v3(f.g)}, bằng ${f.keep.map(z => `$${NM(100 * z, 0)}\\%$`).join(', ')} lực cũ. ${f.g[2] > f.g[1] ? 'Token 3 vượt lên trên token 2, dù điểm của token 2 không hề đổi.' : 'Token 2 vẫn dẫn, nhưng ba token co theo ba tỉ lệ khác nhau.'}`];
  },
  make(v) {
    const S = this, f = S.calc(+v.c), X = a => 22 + (a + 2.6) * 40, lane = [62, 92, 122], col = ['b', 'o', 'p'], bx = [292, 326, 360], y0 = 122, U = 104;
    return {caps: S.caps(f), draw(s) {
      const at = f.a.map((z, i) => mix(z, f.ac[i], s(2))), m = mix(f.m0, f.m, s(3)), g = f.g0.map((z, i) => mix(z, f.g[i], s(4)) * s(1)), xm = X(m);
      return L(22, 148, 222, 148, 'd', {w: 1.5}) + [-2, -1, 0, 1, 2].map(z => L(X(z), 144, X(z), 152, 'd', {w: 1.5}) + T(X(z), 166, N(z).replace('-', '−'), {z: 12, c: 'd'})).join('') + T(122, 184, 'điểm a của token', {z: 12, c: 'd'})
        + (s(2) > 0 ? [-1, 1].map(d => L(X(d * f.c), 48, X(d * f.c), 148, 'r', {w: 1.5, da: '5 4', o: s(2)})).join('') + T(X(-f.c), 42, '−c', {z: 13, c: 'r', o: s(2)}) + T(X(f.c), 42, 'c', {z: 13, c: 'r', o: s(2)}) : '')
        + lane.map((y, i) => L(22, y, 222, y, 'l', {w: 1}) + (s(2) > 0 ? C(X(f.a[i]), y, 4, col[i], {o: .35}) : '') + C(X(at[i]), y, 6 + f.p[i] * 14, col[i]) + T(228, y + 5, 'token ' + (i + 1), {a: 'start', z: 13, w: 700, c: col[i]})).join('')
        + (s(1) > 0 ? L(xm, 48, xm, 148, 'g', {w: 2.5, o: s(1)}) + P([[xm, 148], [xm - 7, 136], [xm + 7, 136]], 'g', {f: 'g', z: 1, w: 1, o: s(1)}) + T(clamp(xm, 66, 176), 24, 'trung bình ' + N(m, 3).replace('-', '−'), {z: 13, w: 700, c: 'g', o: s(1)}) : '')
        + T(22, 248, 'chấm càng to, student càng hay viết token ấy', {a: 'start', z: 12, c: 'd'})
        + T(339, 20, 'lực đẩy lên logit', {z: 12, c: 'd'}) + L(286, y0, 392, y0, 'd', {w: 1.5})
        + g.map((z, i) => (s(4) > 0 ? R(bx[i], f.g0[i] > 0 ? y0 - f.g0[i] * U : y0, 26, Math.abs(f.g0[i]) * U, 'n', {s: 'd', sw: 1, da: '3 3', r: 2}) : '') + R(bx[i], z > 0 ? y0 - z * U : y0, 26, Math.abs(z) * U, col[i], {r: 2})
          + (s(1) > .6 ? T(bx[i] + 13, f.g0[i] > 0 ? y0 - f.g0[i] * U - 6 : y0 - f.g0[i] * U + 15, N(z).replace('-', '−'), {z: 12, w: 700, o: s(1)}) : '') + T(bx[i] + 13, f.g0[i] > 0 ? y0 + 16 : y0 - 8, String(i + 1), {z: 13, w: 700, c: col[i]})).join('');
    }};
  }
};

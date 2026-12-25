const {T, R, C, L, P, N, pc, NM, mix, sum, seq, curve, axes, stage} = K;

/* MG1: đi thẳng từ mạng P sang mạng kia trong không gian trọng số */
SCENE.mg1valley = {
  t: 'Đi thẳng từ mạng này sang mạng kia',
  q: 'Hai mạng làm bài tốt như nhau. Lấy trung bình trọng số, mạng ở giữa có còn tốt không?',
  a: v => v.m === 'perm' ? 'Không. Hai nơ-ron nằm ngược thứ tự nên trọng số triệt tiêu nhau, và loss gồ lên thành đồi.' : 'Còn. Hai mạng cùng gốc nằm trong một thung lũng, nên đường nối gần như phẳng.',
  ctl: [['m', 'Mạng ở đầu kia', [['same', 'fine-tune từ P'], ['perm', 'P đổi chỗ hai nơ-ron']]]],
  make(v) {
    const relu = z => Math.max(0, z), net = (p, x) => p[2] * relu(p[0] * x) + p[3] * relu(p[1] * x);
    const A = [1, -1, 1, 2], B = v.m === 'perm' ? [-1, 1, 2, 1] : [1.2, -.9, .9, 2.1], w = u => A.map((a, i) => mix(a, B[i], u));
    const loss = u => ((net(w(u), 1) - 1) ** 2 + (net(w(u), -1) - 2) ** 2) / 2, us = [0, .25, .5, .75, 1];
    const X = u => 40 + u * 190, Y = z => 206 - z * 60, end = v.m === 'perm' ? 'Q' : 'P2';
    return {
      caps: us.map(u => `${u === 0 ? 'Đứng ở mạng P' : u === 1 ? 'Tới mạng ' + end : 'Đi được ' + pc(u) + ' đường'}: $f(1)=${NM(net(w(u), 1))}$, $f(-1)=${NM(net(w(u), -1))}$, loss bằng $${NM(loss(u), 3)}$.`),
      draw(s) {
        const u = stage(us.map(z => [z]), s)[0], f = [net(w(u), 1), net(w(u), -1)], goal = [1, 2], H = z => z * 62;
        return axes(40, 44, 200, 162, '', 'loss trên đường nối') + T(40, 226, 'P') + T(230, 226, end) + T(135, 226, 'trung bình', {c: 'd', z: 13}) + L(135, 206, 135, 212, 'd')
          + P(curve(loss, 0, 1, X, Y), 'b', {o: .3}) + (u > 0 ? P(curve(loss, 0, u, X, Y), 'b') : '') + C(X(u), Y(loss(u)), 8, 'o')
          + T(322, 36, 'đầu ra của mạng', {c: 'd', z: 13}) + L(262, 206, 384, 206, 'd', {w: 1.5})
          + f.map((z, i) => { const x = 276 + i * 58; return R(x, 206 - H(z), 38, H(z), i ? 'p' : 'g') + L(x - 7, 206 - H(goal[i]), x + 45, 206 - H(goal[i]), 't', {da: '4 3'}) + T(x + 19, 206 - Math.max(H(z), H(goal[i])) - 7, N(z), {z: 13, w: 700}) + T(x + 19, 226, i ? 'f(−1)' : 'f(1)', {c: 'd', z: 13}); }).join('')
          + T(322, 248, 'vạch đứt: đáp án', {c: 'd', z: 12});
      }
    };
  }
};

/* MG2: ba task vector, sáu ô */
SCENE.mg2vote = {
  t: 'Ba vector, sáu ô, mỗi ô một cuộc bầu',
  q: 'Ở ô 2, việc 1 muốn âm còn hai việc kia muốn dương. Gộp xong, ô ấy thành bao nhiêu?',
  a: v => v.m === 'ties' ? 'Bằng $0{,}85$. Dấu dương thắng phiếu, rồi chỉ hai số dương được lấy trung bình.' : 'Bằng $0{,}37$. Số âm của việc 1 ăn bớt phần của hai việc kia.',
  ctl: [['m', 'Cách gộp', [['ties', 'TIES'], ['avg', 'trung bình thẳng']]]],
  make(v) {
    const V = [[.9, -.6, .5, .1, .1, -.2], [.7, .8, -.1, -.6, .1, .1], [-.1, .9, .1, .2, -.7, .4]], ties = v.m === 'ties';
    const cut = V.map(t => { const c = t.map(Math.abs).sort((a, b) => b - a)[2]; return t.map(x => Math.abs(x) >= c ? x : 0); });
    const sg = seq(6, i => sum(cut.map(t => t[i])) > 0 ? 1 : -1), win = (k, i) => cut[k][i] * sg[i] > 0;
    const out = seq(6, i => { if (!ties) return sum(V.map(t => t[i])) / 3; const z = cut.map(t => t[i]).filter(x => x * sg[i] > 0); return sum(z) / z.length; });
    const X = i => 78 + i * 54, U = 22, Y = [46, 94, 142];
    const keep = cut.map(t => { const e = sum(t.map((x, i) => x ? (out[i] - x) ** 2 : 0)); return Math.round(100 * Math.max(0, 1 - e / sum(t.map(x => x * x)))) / 100; });
    const last = `Phần giữ được: ${pc(keep[0])} ở việc 1, ${pc(keep[1])} ở việc 2, ${pc(keep[2])} ở việc 3.`, first = 'Mỗi hàng là một task vector sáu ô. Cột hướng lên là số dương, hướng xuống là số âm.';
    const bar = (x, y, z, c, o) => R(x, z > 0 ? y - z * U : y, 30, Math.max(1, Math.abs(z) * U), c, {r: 2, o});
    return {
      caps: ties ? [first, 'Cắt: mỗi hàng giữ 3 ô có độ lớn cao nhất, 3 ô còn lại về 0.', `Bầu dấu: ô 2 có $-0{,}6+0{,}8+0{,}9=${NM(sum(cut.map(t => t[1])))}$, nên dấu dương thắng.`, `Lấy trung bình các số cùng dấu thắng. Ô 2 thành $${NM(out[1])}$.`, last]
        : [first, `Cộng thẳng rồi chia 3. Ô 1 chỉ còn $${NM(out[0])}$ dù hai việc muốn $0{,}9$ và $0{,}7$.`, `Ô 2 còn $${NM(out[1])}$ vì số âm của việc 1 triệt tiêu một phần.`, last],
      draw(s) {
        const c1 = ties ? s(1) : 0, el = ties ? s(2) : 0, me = ties ? s(3) : s(1), col = ['b', 'o', 'p'], fin = ties ? s(4) : s(3);
        return R(X(1) - 9, 18, 48, 226, 's3', {r: 6}) + seq(6, i => T(X(i) + 15, 14, 'ô ' + (i + 1), {z: 12, c: 'd'})).join('')
          + V.map((t, k) => T(8, Y[k] + 5, 'việc ' + (k + 1), {a: 'start', z: 13, c: col[k]}) + (fin > 0 ? T(8, Y[k] + 20, 'giữ ' + pc(keep[k]), {a: 'start', z: 12, w: 700, c: col[k], o: fin}) : '') + L(72, Y[k], 388, Y[k], 'l', {w: 1}) + t.map((x, i) => bar(X(i), Y[k], cut[k][i] ? x : x * (1 - c1), col[k], ties && cut[k][i] && !win(k, i) ? 1 - .75 * el : 1)).join('')).join('')
          + (ties ? sg.map((g, i) => T(X(i) + 15, 184, g > 0 ? '+' : '−', {z: 18, w: 700, c: g > 0 ? 'g' : 'r', o: el})).join('') + T(8, 182, 'bầu dấu', {a: 'start', z: 13, c: 'd', o: el}) : '')
          + T(8, 221, 'bản gộp', {a: 'start', z: 13, c: 'g', o: me}) + L(72, 216, 388, 216, 'd', {w: 1.5, o: me}) + out.map((z, i) => bar(X(i), 216, z * me, 'g', 1) + T(X(i) + 15, z > 0 ? 233 : 210, N(z), {z: 12, w: 700, o: me})).join('');
      }
    };
  }
};

/* MG3: hai việc là hai đường thẳng trong mặt phẳng trọng số */
SCENE.mg3lines = {
  t: 'Hai việc, hai đường thẳng, một giao điểm',
  q: 'Trước khi chưng cất, điểm xuất phát này đã làm đúng cả hai việc chưa?',
  a: v => v.m === 'ties' ? 'Chưa. TIES trúng việc A nhưng việc B còn sai số $3{,}5$, hơn cả mô hình gốc.' : v.m === 'cong' ? 'Chưa. Cả hai việc còn sai số, vì hai vector lệch nhau và ăn vào phần của nhau.' : 'Chưa. Mô hình gốc sai ở cả hai việc.',
  ctl: [['m', 'Bắt đầu chưng cất từ', [['cong', 'bản cộng'], ['ties', 'bản TIES'], ['goc', 'mô hình gốc']]]],
  make(v) {
    const base = [1, 1], tA = [2, 0], tB = [-1.5, -1.5], w = {cong: [1.5, -.5], ties: [3, -.5], goc: [1, 1]}[v.m], name = {cong: 'bản cộng', ties: 'bản TIES', goc: 'chính mô hình gốc'}[v.m];
    const eA = p => p[0] - 3, eB = p => p[0] + p[1] + 1, walk = [w];
    for (let i = 0; i < 60; i++) { const p = walk.at(-1), a = .15 * eA(p), b = .15 * eB(p); walk.push([p[0] - a - b, p[1] - b]); }
    const marks = [0, 10, 25, 60], X = a => 56 + a * 38, Y = b => 62 - b * 38, spot = p => [X(p[0]), Y(p[1])], er = p => `việc A sai $${NM(Math.abs(eA(p)))}$, việc B sai $${NM(Math.abs(eB(p)))}$`;
    return {
      caps: [`Mỗi đường là mọi bộ trọng số làm đúng một việc. Gốc nằm ngoài cả hai: ${er(base)}.`, 'Fine-tune kéo gốc tới điểm gần nhất trên từng đường. Hai mũi tên là hai task vector.', `Điểm xuất phát là ${name}: ${er(w)}.`, ...marks.slice(1).map(n => `Sau ${n} bước học theo cả hai teacher: ${er(walk[n])}.`)],
      draw(s) {
        const g = stage(marks.map(z => [z]), i => i === 0 ? 1 : s(i + 2))[0], k = Math.floor(g), q = walk[k + 1] ? walk[k].map((z, i) => mix(z, walk[k + 1][i], g - k)) : walk[k];
        const now = base.map((z, i) => mix(z, w[i], s(2))), p = g > 0 ? q : now, tr = [...walk.slice(0, k + 1), q].map(spot), E = [Math.abs(eA(p)), Math.abs(eB(p))];
        return L(X(3), 14, X(3), 250, 'b', {w: 2.5}) + L(X(-1), Y(0), X(4), Y(-5), 'o', {w: 2.5}) + T(X(3) + 6, 24, 'việc A đúng', {a: 'start', z: 12, c: 'b'}) + T(8, 122, 'việc B', {a: 'start', z: 12, c: 'o'}) + T(8, 136, 'đúng', {a: 'start', z: 12, c: 'o'})
          + (s(1) > 0 ? L(X(1), Y(1), X(1 + tA[0] * s(1)), Y(1), 'b', {ar: 1, da: '5 3'}) + L(X(1), Y(1), X(1 + tB[0] * s(1)), Y(1 + tB[1] * s(1)), 'o', {ar: 1, da: '5 3'}) : '')
          + C(X(1), Y(1), 5, 'd') + T(X(1), Y(1) - 9, 'gốc', {z: 12, c: 'd'}) + C(...spot([3, -4]), 7, 's2', {s: 'g'}) + T(X(3) + 14, Y(-4) + 4, 'đúng cả hai', {a: 'start', z: 12, c: 'g'})
          + (g > 0 ? P(tr, 'p', {w: 2.5}) : '') + C(X(p[0]), Y(p[1]), 7, 'p')
          + T(321, 50, 'sai số', {z: 13, c: 'd'}) + L(272, 180, 370, 180, 'd', {w: 1.5}) + E.map((z, i) => R(282 + i * 46, 180 - z * 26, 32, z * 26, i ? 'o' : 'b', {r: 3}) + T(298 + i * 46, 174 - z * 26, N(z), {z: 13, w: 700}) + T(298 + i * 46, 197, i ? 'B' : 'A', {z: 13, c: 'd'})).join('');
      }
    };
  }
};

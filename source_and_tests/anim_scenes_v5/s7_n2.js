/* Mỗi bài một cảnh riêng: autograd, unigram, attention, KV cache. `calc` dùng chung với bản 3D. */
const {T, R, C, L, P, N, NM, pc, mix, sum, seq, clamp, soft, curve, stage} = K, neg = z => String(z).replace('-', '−');

/* BP3: quên xóa .grad */
SCENE.bp3bucket = {
  t: 'Quên xóa .grad: hai cuộc đi xuống dốc',
  q: 'Một vòng huấn luyện quên xóa .grad. Ngay sau bước hai, nó ở gần đáy hơn hay xa đáy hơn vòng làm đúng?',
  a: v => { const f = SCENE.bp3bucket.calc(+v.e), a = Math.abs(f.bad[2]), b = Math.abs(f.ok[2]); return `${Math.abs(a - b) < 1e-9 ? 'Cách đáy đúng bằng nhau' : a < b ? 'Gần đáy hơn' : 'Xa đáy hơn'}: $${NM(f.bad[2])}$ so với $${NM(f.ok[2])}$. ${a < b + 1e-9 ? 'Vì vậy nhìn một hai bước đầu thì chưa thấy lỗi. Lỗi lộ ra ở các bước sau.' : 'Với learning rate này, lỗi lộ ra ngay.'}`; },
  ctl: [['e', 'Learning rate', [['0.4', '0,4'], ['0.2', '0,2'], ['0.7', '0,7']]]],
  calc(e, x0 = 2) { const ok = [x0], bad = [x0], acc = [0]; for (let i = 0; i < 5; i++) { ok.push(ok[i] * (1 - e)); acc.push(acc[i] + bad[i]); bad.push(bad[i] - e * acc[i + 1]); } return {ok, bad, acc}; },
  caps: f => f.ok.map((x, i) => !i ? `Hai vòng huấn luyện cùng đứng ở $\\theta=${NM(x)}$ trên $L=\\tfrac12\\theta^2$. Gradient ở mỗi chỗ chính là $\\theta$.`
    : i === 1 ? `Bước 1: .grad của cả hai đều là $${NM(f.acc[1])}$, nên cùng tới $${NM(x)}$. Chưa có gì khác nhau.`
    : `Bước ${i}: bên quên xóa có .grad bằng $${NM(f.acc[i - 1])}${f.bad[i - 1] < 0 ? '-' : '+'}${NM(Math.abs(f.bad[i - 1]))}=${NM(f.acc[i])}$ và tới $${NM(f.bad[i])}$. Bên làm đúng tới $${NM(x)}$.`),
  make(v) {
    const f = this.calc(+v.e), X = a => 138 + a * 46, Y = b => 206 - b * 44;
    return {caps: this.caps(f), draw(s) {
      const a = stage(f.ok.map(z => [z]), s)[0], b = stage(f.bad.map(z => [z]), s)[0], A = stage(f.acc.map(z => [z]), s)[0], g = stage(f.ok.map((_, i) => [i ? f.ok[i - 1] : 0]), s)[0], hs = Math.min(26, 104 / Math.max(...f.acc.map(Math.abs))), H = z => z * hs, k = seq(6).filter(i => s(i) >= 1).length - 1;
      const bar = (x, z, c) => R(x, z > 0 ? 160 - H(z) : 160, 40, Math.abs(H(z)), c) + T(x + 20, z >= 0 ? 154 - H(z) : 174 - H(z), neg(N(z)), {z: 13, w: 700});
      return L(14, 206, 262, 206, 'd', {w: 1.5}) + T(138, 228, 'đáy', {c: 'd', z: 13}) + P(curve(z => z * z / 2, -2.6, 2.6, X, Y), 'l') + L(138, 206, 138, 212, 'd')
        + f.bad.map((z, i) => i < k ? C(X(z), Y(z * z / 2), 3.5, 'r', {o: .45}) : '').join('') + f.ok.map((z, i) => i < k ? C(X(z), Y(z * z / 2), 3.5, 'g', {o: .45}) : '').join('')
        + C(X(b), Y(b * b / 2), 9, 'r') + C(X(a), Y(a * a / 2), 6, 'g') + T(16, 252, '● quên xóa', {a: 'start', z: 13, c: 'r'}) + T(118, 252, '● xóa đúng lúc', {a: 'start', z: 13, c: 'g'})
        + T(338, 24, '.grad khi bước', {c: 'd', z: 13}) + L(280, 160, 394, 160, 'd', {w: 1.5}) + bar(290, A, 'r') + bar(344, g, 'g') + T(310, 252, 'quên', {z: 13, c: 'r'}) + T(364, 252, 'đúng', {z: 13, c: 'g'});
    }};
  }
};

/* TK3: học q bằng EM */
SCENE.tk3em = {
  t: 'Chia lần đếm, rồi học lại xác suất',
  q: 'Mảnh "ab" đang thua cách cắt [a, b]. Học lại $q$ từ kho chữ này nhiều vòng thì mảnh "ab" ra sao?',
  a: v => ({ab: 'Lớn dần rồi chiếm hết. Kho chữ chỉ có "ab", nên giữ nó thành một mảnh giải thích dữ liệu tốt nhất.', 3: 'Lớn dần rồi dừng ở $0{,}5$. "ab" hay gặp, nhưng "a" và "b" đứng riêng vẫn cần phần của mình.', 1: 'Nhỏ dần về 0. "a" và "b" đứng riêng đủ nhiều, nên hai mảnh lẻ lo được cả chữ "ab".'})[v.c],
  ctl: [['c', 'Kho chữ', [['ab', 'chỉ có "ab"'], ['3', '3 "ab", 1 "a", 1 "b"'], ['1', '1 "ab", 1 "a", 1 "b"']]]],
  corpus: {ab: [1, 0, 0], 3: [3, 1, 1], 1: [1, 1, 1]}, stops: [0, 0, 1, 3, 8, 30],
  calc(c, q0 = [.45, .45, .1]) {
    const [nx, na, nb] = this.corpus[c], q = [q0], cnt = []; const part = z => z[0] * z[1] / (z[2] + z[0] * z[1] || 1e-300);
    for (let i = 0; i < 30; i++) { const p = part(q[i]), n = [nx * p + na, nx * p + nb, nx * (1 - p)], t = sum(n); cnt.push(n); q.push(n.map(z => z / t)); }
    const N0 = nx + na + nb, H = z => ((z[2] + z[0] * z[1]) ** nx * z[0] ** na * z[1] ** nb) ** (1 / N0);
    return {q, cnt, part, H, nx, na, nb};
  },
  caps(f) {
    const q = f.q[0], p = f.part(q), st = this.stops, show = i => `$q(\\text{a})=${NM(f.q[i][0])}$, $q(\\text{b})=${NM(f.q[i][1])}$, $q(\\text{ab})=${NM(f.q[i][2])}$`;
    return [`Bắt đầu với $q(\\text{a})=${NM(q[0])}$, $q(\\text{b})=${NM(q[1])}$, $q(\\text{ab})=${NM(q[2])}$. Một mảnh nặng $${NM(q[2], 4)}$, hai mảnh nặng $${NM(q[0] * q[1], 4)}$.`,
      `Không biết "ab" thật ra cắt thế nào, ta chia một lần đếm: ${pc(p)} cho [a, b], ${pc(1 - p)} cho [ab].`,
      `Vòng 1: cộng các lần đếm rồi chia cho tổng. Bây giờ ${show(1)}.`, ...st.slice(3).map(i => `Sau ${i} vòng: ${show(i)}. Vòng nào cũng làm kho chữ dễ xảy ra hơn.`)];
  },
  make(v) {
    const f = this.calc(v.c), st = this.stops, h = x => f.H([(1 - x) / 2, (1 - x) / 2, x]), top = Math.max(...seq(101, i => h(i / 100))), X = a => 34 + a * 196, Y = b => 206 - b / top * 150;
    return {caps: this.caps(f), draw(s) {
      const q = stage(st.map(i => f.q[i]), s), p = f.part(f.q[0]), e = s(1) * (1 - s(2)), B = z => z * 120;
      return L(34, 206, 236, 206, 'd', {w: 1.5}) + L(34, 206, 34, 46, 'd', {w: 1.5}) + T(34, 34, 'xác suất của kho chữ', {a: 'start', c: 'd', z: 13}) + T(34, 224, '0', {c: 'd', z: 13}) + T(230, 224, '1', {c: 'd', z: 13}) + T(132, 246, 'q của mảnh "ab"', {c: 'd', z: 13})
        + P(curve(h, 0, 1, X, Y), 'b') + st.map((i, j) => j && s(j) === 1 ? C(X(f.q[i][2]), Y(h(f.q[i][2])), 3.5, 'o', {o: .5}) : '').join('') + C(X(q[2]), Y(h(q[2])), 8, 'o')
        + L(262, 206, 390, 206, 'd', {w: 1.5}) + q.map((z, i) => R(268 + i * 42, 206 - B(z), 32, B(z), ['g', 'g', 'o'][i]) + T(284 + i * 42, 200 - B(z), N(z), {z: 13, w: 700}) + T(284 + i * 42, 224, ['a', 'b', 'ab'][i], {z: 13})).join('') + T(326, 246, 'q hiện tại', {c: 'd', z: 13})
        + (e > .02 ? T(326, 26, `[a, b]: ${pc(p)}`, {c: 'g', z: 13, w: 700, o: e}) + T(326, 44, `[ab]: ${pc(1 - p)}`, {c: 'o', z: 13, w: 700, o: e}) : '');
    }};
  }
};

/* AT1: đầu ra nằm giữa các value */
SCENE.at1hull = {
  t: 'Đầu ra bị nhốt giữa các value',
  q: 'Cứ nâng mãi điểm số của key 2. Đầu ra có vượt qua được value của key 2 không?',
  a: 'Không. Trọng số không âm và cộng lại bằng 1, nên đầu ra chỉ tiến sát value 2. Muốn ra ngoài phải nhờ thứ khác, như phép chiếu, residual hay dropout.',
  ctl: [['m', 'Sau softmax còn gặp', [['wo', 'phép chiếu'], ['res', 'residual'], ['drop', 'dropout']]]],
  V: [[0, 0, 0], [2, 0, 0], [.8, 1.7, 0], [.9, .6, 1.6]], S: [0, Math.log(3), Math.log(2), Math.log(2)],
  calc(m, w0, up = 1.5) {
    const V = this.V, blend = w => [0, 1, 2].map(d => sum(w.map((z, j) => z * V[j][d]))), four = w0 || soft(this.S), n = w => w.map(z => z / sum(w));
    const W = [[1, 0, 0, 0], [.25, .75, 0, 0], [1 / 6, .5, 1 / 3, 0], four, n(four.map((z, j) => j === 1 ? z * Math.exp(up) : z))], O = W.map(blend), o = O[4];
    const kept = W[4].map((z, j) => j ? z / .7 : 0), out = m === 'wo' ? o.map(z => -.7 * z) : m === 'res' ? [o[0] + .3, o[1] - .2, o[2] + 1.3] : blend(kept);
    return {W: [...W, m === 'drop' ? kept : W[4]], O: [...O, out], up, gap: Math.hypot(...o.map((z, d) => z - V[1][d]))};
  },
  caps: (f, m) => ['Mỗi value là một điểm. Mới chỉ có key 1, nên đầu ra trùng với value 1.',
    'Thêm key 2, điểm số $0$ và $\\ln3$: trọng số là $\\tfrac14$ và $\\tfrac34$. Đầu ra nằm trên đoạn nối hai value, ở $1{,}5$.',
    'Thêm key 3 điểm $\\ln2$: đầu ra rời đoạn thẳng, nhưng vẫn nằm trong tam giác.',
    `Thêm key 4: đầu ra nằm trong khối bốn đỉnh. Trọng số là $${f.W[3].map(z => NM(z)).join(';\\ ')}$.`,
    `Cộng thêm $${NM(f.up, 1)}$ vào điểm của key 2: trọng số của nó lên $${NM(f.W[4][1], 3)}$. Đầu ra còn cách value 2 là $${NM(f.gap, 3)}$.`,
    m === 'wo' ? 'Qua một phép chiếu nhân với $-0{,}7$ (minh họa): đầu ra đổi hướng và rời hẳn khối value.' : m === 'res' ? 'Cộng thêm hidden state cũ (minh họa): tổng không còn là trung bình của các value nữa.' : `Dropout 30% xóa key 1, phần còn lại chia cho $0{,}7$. Tổng trọng số thành $${NM(sum(f.W[5]))}$ nên đầu ra lọt ra ngoài.`],
  make(v) {
    const f = this.calc(v.m), V = this.V, at = ([x, y, z]) => [112 + x * 72 - y * 10, 206 - y * 40 - z * 82], E = [[0, 1, 1], [0, 2, 2], [1, 2, 2], [0, 3, 3], [1, 3, 3], [2, 3, 3]];
    return {caps: this.caps(f, v.m), draw(s) {
      const o = at(stage(f.O, s)), w = stage(f.W, s), out = s(5);
      return E.map(([a, b, k]) => L(...at(V[a]), ...at(V[b]), 'b', {w: 1.8, o: .75 * s(k)})).join('') + V.map((z, j) => { const p = at(z), u = j ? s(j) : 1; return C(p[0], p[1], 6, 'b', {o: u}) + T(p[0] + [-14, 14, -14, 0][j], p[1] + [16, 16, 2, -12][j], j + 1, {z: 14, w: 700, c: 'b', o: u}); }).join('')
        + (out ? L(...at(f.O[4]), ...o, 'r', {da: '4 3', ar: 1}) : '') + C(o[0], o[1], 7.5, out > .5 ? 'r' : 'o') + T(346, 30, 'trọng số', {c: 'd', z: 13})
        + w.map((z, j) => { const u = j ? s(j) : 1, y = 50 + j * 36; return T(306, y + 14, j + 1, {z: 13, w: 700, c: 'b', o: u}) + R(316, y, 46 * z, 20, 'o', {o: u}) + T(320 + 46 * z, y + 15, N(z), {a: 'start', z: 12, o: u}); }).join('')
        + T(346, 212, 'tổng ' + N(sum(w)), {z: 13, w: 700, c: out && Math.abs(sum(w) - 1) > .01 ? 'r' : 't'}) + C(20, 246, 6, 'o') + T(32, 251, 'đầu ra', {a: 'start', z: 13, c: 'd'}) + C(96, 246, 6, 'b') + T(108, 251, 'value của từng key', {a: 'start', z: 13, c: 'd'});
    }};
  }
};

/* AT3: quét bảng attention từng khối */
SCENE.at3tile = {
  t: 'Quét cả bảng, chỉ giữ một khối',
  q: 'Cắt bảng attention thành khối, tính xong khối nào bỏ khối ấy. Số cặp query và key phải tính giảm mấy lần?',
  a: v => `Không giảm. Vẫn đủ 67 triệu cặp cho mỗi head. Thứ giảm là chỗ chứa: từ 128 MiB còn ${N(128 / v.q / v.k)} MiB.`,
  ctl: [['q', 'Cắt query', [['16', '16 khối'], ['8', '8 khối'], ['4', '4 khối']]], ['k', 'Cắt key', [['1', 'để cả hàng'], ['2', '2 khối'], ['4', '4 khối']]]],
  calc(v) { const q = +v.q, k = +v.k; return {q, k, mib: 128 / q / k, hq: 8192 / q, hk: 8192 / k, marks: [0, 1, Math.min(2, k), k, k * q / 2, k * q]}; },
  make(v) {
    const f = this.calc(v), {q, k} = f, X = 74, Y = 30, S = 200, w = S / k, h = S / q;
    return {
      f,
      caps: ['Mỗi hàng là một query, mỗi cột là một key: $8192\\times8192$ điểm số. Giữ cả bảng tốn 128 MiB cho một head.',
        `Chỉ tính khối đầu: ${f.hq} query với ${f.hk} key. Khối này nặng ${N(f.mib)} MiB.`,
        k > 1 ? 'Sang khối kế thì bỏ các điểm cũ. Mỗi query chỉ mang theo ba số $(m,l,u)$.' : 'Khối đã có đủ mọi key của các query này, nên mẫu số có ngay. Không phải mang gì theo.',
        `Đã qua hết key: lấy $u$ chia $l$, ghi đầu ra của ${f.hq} query, rồi quên luôn các điểm.`,
        'Các query sau làm y như vậy. Nửa bảng đã tính, bộ nhớ vẫn chỉ chứa một khối.',
        `Xong cả bảng: đủ 67 triệu cặp, không bớt cặp nào. Lúc đông nhất cũng chỉ giữ ${N(f.mib)} MiB.`],
      draw(s) {
        const p = stage(f.marks.map(z => [z]), s)[0], live = Math.max(0, Math.ceil(p - 1e-9) - 1), r = Math.floor(live / k), c = live % k, u = p ? p - live : 0, done = p >= k * (r + 1) - 1e-9 ? r + s(3) : r, m = p ? f.mib * u : 0;
        return R(X, Y, S, S, 's3', {r: 2, s: 'd'}) + (p ? R(X, Y, S, r * h, 'b', {r: 0, o: .22}) + R(X, Y + r * h, c * w, h, 'b', {r: 0, o: .22}) + R(X + c * w, Y + r * h, w * u, h, 'o', {r: 0}) : '')
          + seq(q - 1, i => L(X, Y + (i + 1) * h, X + S, Y + (i + 1) * h, 'l', {w: 1})).join('') + seq(k - 1, i => L(X + (i + 1) * w, Y, X + (i + 1) * w, Y + S, 'l', {w: 1})).join('')
          + T(X + S / 2, 20, 'key', {c: 'd', z: 13}) + T(X - 8, Y + S / 2, 'query', {c: 'd', z: 13, a: 'end'}) + R(X + S + 10, Y, 14, S, 's3', {r: 2}) + R(X + S + 10, Y, 14, done * h, 'g', {r: 2}) + T(X + S + 17, 248, 'đầu ra', {c: 'g', z: 12})
          + R(334, 60, 34, 150, 's3', {r: 3, s: 'l'}) + R(334, 210 - 150 * m / 128, 34, 150 * m / 128, 'o', {r: 1}) + T(351, 34, 'đang giữ', {c: 'd', z: 13}) + T(351, 51, N(m) + ' MiB', {z: 13, w: 700, c: 'o'}) + T(351, 228, 'cả bảng', {c: 'd', z: 12}) + T(351, 243, '128 MiB', {c: 'd', z: 12});
      }
    };
  }
};

/* TF2: gradient qua softmax là độ lệch nhân sức nặng của quả cân */
SCENE.tf2tray = {
  t: 'Mâm cân của softmax',
  q: 'Key nặng nhất hàng có nhận gradient theo điểm số lớn nhất không?',
  a: v => ({ba: 'Không. Key 1 nặng nhất nhưng đứng gần trung bình, nên nhận ít nhất. Gradient là trọng số nhân với độ lệch.', hai: 'Không có chuyện ấy. Hai key nặng bằng nhau mà gradient trái dấu, vì chúng lệch về hai phía của trung bình.', giong: 'Không. Mọi value nằm đúng ở trung bình, độ lệch bằng 0, nên nặng mấy cũng nhận 0.', mot: 'Không. Key duy nhất nặng trọn 1, nhưng nó chính là trung bình, nên gradient bằng 0.'})[v.m],
  ctl: [['m', 'Hàng attention', [['ba', 'ba key'], ['hai', 'hai key như bài'], ['giong', 'value giống nhau'], ['mot', 'chỉ còn một key']]]],
  base: {ba: [[1, 1.2], [0, -1], [3, -.6]], hai: [[0, 0], [2, 0]], giong: [[1.5, 0], [1.5, 0], [1.5, 0]], mot: [[1, 1.2], [0, -1], [3, -.6]]},
  calc(m, V = this.base[m], ang = 0) {
    const S = m === 'hai' ? [0, 0] : [Math.log(2), 0, 0], vis = V.map((_, j) => m !== 'mot' || j === 2), sm = z => { const e = z.map((x, j) => vis[j] ? Math.exp(x) : 0), t = sum(e); return e.map(x => x / t); }, tidy = z => Math.abs(z) < 1e-9 ? 0 : z;
    const p = sm(S), g = [Math.cos(ang), Math.sin(ang)], along = z => tidy(z[0] * g[0] + z[1] * g[1]), mean = w => [0, 1].map(d => sum(w.map((z, j) => z * V[j][d]))), y = mean(p), arm = V.map(z => tidy(along(z) - along(y))), D = p.map((z, j) => tidy(z * arm[j])), p2 = sm(S.map((z, j) => z - 2 * D[j]));
    return {V, vis, p, g, y, arm, D, p2, y2: mean(p2), along, flat: D.every(z => !z)};
  },
  caps(f, m) {
    const on = f.V.map((_, j) => j).filter(j => f.vis[j]), list = (z, d = 2) => on.map(j => NM(z[j], d)).join(';\\ '), Y = NM(f.along(f.y));
    return [`Mỗi quả cân là một key: đặt ở chỗ value của nó, nặng bằng trọng số. ${m === 'mot' ? 'Mask chỉ chừa lại key 3.' : `Trọng số là $${list(f.p)}$.`}`,
      'Mâm chỉ thăng bằng khi kê đúng trung bình có trọng số. Chỗ kê ấy chính là đầu ra của attention.',
      `Dọc theo gradient $G$ mà phía sau gửi về, trung bình ở $${Y}$. Các key lệch khỏi nó: $${list(f.arm)}$.`,
      `Nhân độ lệch với trọng số, ra gradient theo điểm số: $${list(f.D, 3)}$. ${on.length > 1 ? 'Cộng lại luôn bằng 0.' : 'Không có gì để sửa.'}`,
      f.flat ? 'Điểm số nhận gradient 0 nên trọng số đứng yên, đầu ra cũng đứng yên. Query và key không học được gì ở đây.' : `Bước ngược gradient, learning rate 2 (minh họa): trọng số thành $${list(f.p2)}$. Đầu ra lùi tới $${NM(f.along(f.y2))}$.`,
      `Riêng value nhận thẳng $p_jG$, tức $${list(f.p)}$ lần $G$. ${f.flat ? 'Nên V vẫn học dù Q và K đứng im.' : 'Key nào được đọc nhiều thì value của nó học nhiều.'}`];
  },
  make(v) {
    const f = this.calc(v.m), X = a => 62 + a * 92, same = v.m === 'giong', col = ['b', 'p', 'o'];
    return {caps: this.caps(f, v.m), draw(s) {
      const p = f.p.map((z, j) => mix(z, f.p2[j], s(4))), y = mix(f.along(f.y), f.along(f.y2), s(4)), px = mix(1.5, y, s(1)), H = z => z * 78; let h = 0;
      return L(24, 130, 376, 130, 't', {w: 4}) + P([[X(px), 134], [X(px) - 12, 156], [X(px) + 12, 156], [X(px), 134]], 'g', {w: 2.5}) + (s(1) ? T(X(px), 174, 'đầu ra', {z: 13, c: 'g', w: 700, o: s(1)}) : '')
        + f.V.map((z, j) => { if (!f.vis[j]) return ''; const x = X(z[0]), b = 130 - (same ? h : 0), t = H(p[j]); h += t; return R(x - 15, b - t, 30, t, col[j], {r: 3}) + (same ? T(x + 22, b - t / 2 + 5, `key ${j + 1}: ${N(p[j])}`, {z: 13, a: 'start', c: col[j]}) : T(x, b - t - 8, `key ${j + 1}: ${N(p[j])}`, {z: 13, c: col[j], w: 700})); }).join('')
        + (s(2) ? L(300, 26, 350, 26, 'r', {ar: 1, w: 3, o: s(2)}) + T(290, 31, 'G', {a: 'end', w: 700, c: 'r', o: s(2)}) : '')
        + (s(3) ? T(12, 200, 'gradient theo điểm số', {a: 'start', z: 13, c: 'd', o: s(3)}) + f.V.map((z, j) => f.vis[j] ? T(same ? 60 + j * 110 : X(z[0]), 222, `${f.D[j] > 0 ? '+' : ''}${neg(N(f.D[j], 3))}`, {w: 700, z: 16, c: col[j], o: s(3)}) : '').join('') : '')
        + (s(5) ? T(12, 250, 'gradient theo value: ' + f.V.map((_, j) => j).filter(j => f.vis[j]).map(j => N(f.p[j]) + '·G').join('   '), {a: 'start', z: 13, o: s(5)}) : '');
    }};
  }
};

/* KV1: đã chọn khác với đã xử lý */
SCENE.kv1loop = {
  t: 'Đã chọn chưa phải là đã xử lý',
  q: 'Prefill xong prompt, ta vừa chọn được token mới $y_0$. Lúc này cache dài bao nhiêu?',
  a: v => `Đúng ${v.p}, bằng số token của prompt. $y_0$ mới được chọn, chưa đi qua lớp nào nên chưa để lại key và value nào.`,
  ctl: [['p', 'Prompt dài', [['3', '3 token'], ['2', '2 token'], ['5', '5 token']]], ['y', 'Token mới đầu tiên', [['tok', 'token thường'], ['eos', 'EOS']]]],
  caps(p, eos) {
    return [`Prompt có ${p} token đang chờ ở cửa. Cache của cả bốn lớp còn trống.`, `Prefill: cả prompt đi qua bốn lớp, mỗi token để lại một key và một value ở mỗi lớp. Cache dài ${p}.`,
      `Logit ở token cuối cho ta chọn $y_0$${eos ? ', và nó là EOS' : ''}. Đã chọn thêm một token, nhưng cache vẫn dài ${p}.`,
      eos ? 'Gặp EOS thì câu dừng. Engine có thể không cần đưa nó qua mô hình.' : `Đưa $y_0$ vào ở vị trí ${p}. Ở mỗi lớp, query của nó đọc key cũ, rồi nó để lại key và value của mình. Cache dài ${p + 1}.`,
      eos ? `Sổ ghi cuối cùng: câu có ${p + 1} token kể cả EOS, còn cache chỉ có ${p}.` : `Chọn tiếp $y_1$: câu đã có ${p + 2} token, cache vẫn dài ${p + 1}. Hai bộ đếm lại lệch nhau một.`];
  },
  make(v) {
    const p = +v.p, eos = v.y === 'eos', X = i => 96 + i * 44, Y = l => 158 - l * 32;
    return {caps: this.caps(p, eos), draw(s) {
      const col = (i, u) => seq(4, l => { const a = clamp(u * 4 - l, 0, 1); return a ? R(X(i) - 16, Y(l), 15, 22, 'b', {r: 3, o: a}) + R(X(i) + 1, Y(l), 15, 22, 'g', {r: 3, o: a}) : ''; }).join('');
      const feed = eos ? 0 : s(3), y1 = eos ? 0 : s(4), chosen = p + (s(2) >= 1 ? 1 : 0) + (y1 >= 1 ? 1 : 0), done = (s(1) >= 1 ? p : 0) + (feed >= 1 ? 1 : 0), chip = (i, t, c, o) => R(X(i) - 17, 196, 34, 24, 's2', {s: c, o, r: 6}) + T(X(i), 213, t, {z: 13, c, w: 700, o});
      return seq(4, l => R(74, Y(l) - 3, 314, 28, 's3', {r: 4}) + T(66, Y(l) + 16, 'lớp ' + (l + 1), {a: 'end', z: 13, c: 'd'})).join('') + seq(p, i => col(i, s(1)) + chip(i, 'x' + '₀₁₂₃₄'[i], 't')).join('') + (feed ? col(p, feed) : '')
        + (s(2) ? chip(p, eos ? 'EOS' : 'y₀', 'o', s(2)) : '') + (y1 ? chip(p + 1, 'y₁', 'o', y1) : '') + R(12, 22, 12, 14, 'b', {r: 3}) + T(29, 34, 'key', {a: 'start', z: 13}) + R(62, 22, 12, 14, 'g', {r: 3}) + T(79, 34, 'value', {a: 'start', z: 13})
        + T(196, 34, `câu dài: ${chosen}`, {z: 14, w: 700, c: 'o'}) + T(320, 34, `cache dài: ${done}`, {z: 14, w: 700, c: 'b'}) + T(66, 213, 'token', {a: 'end', z: 13, c: 'd'}) + seq(p + 2, i => T(X(i), 242, i, {z: 13, c: 'd'})).join('') + T(66, 242, 'vị trí', {a: 'end', z: 13, c: 'd'});
    }};
  }
};

/* KV2: beam search đổi nhánh, cache phải đổi theo ở mọi lớp */
SCENE.kv2beam = {
  t: 'Đổi nhánh thì đổi cả ký ức, ở mọi lớp',
  q: 'Nhánh mới 0 đi tiếp từ nhánh cũ 2. Nếu quên sắp lại cache, nó đọc ký ức của nhánh cũ nào?',
  a: 'Của nhánh cũ 0. Nó viết tiếp câu của nhánh cũ 2 mà đọc key, value của câu khác. Chương trình không báo lỗi, câu văn chỉ hỏng dần.',
  ctl: [['m', 'Cách sắp cache', [['quen', 'quên hẳn'], ['lop1', 'chỉ sắp lớp 1'], ['du', 'sắp mọi lớp']]]],
  calc(m, par = [2, 0, 2]) { const src = (l, i) => m === 'du' || m === 'lop1' && !l ? par[i] : i, bad = seq(4, l => seq(3, i => src(l, i) !== par[i])), n = bad.flat().filter(Boolean).length; return {par, src, bad, n}; },
  caps: (f, m) => ['Ba nhánh cũ, mỗi nhánh một màu. Lớp nào cũng giữ key và value của cả ba nhánh.',
    `Chấm điểm xong, danh sách cha là $[${f.par.join(', ')}]$. Câu chữ của ba nhánh mới được chép theo danh sách ấy.`,
    m === 'du' ? 'Cache cũng được sắp theo đúng danh sách cha, ở cả bốn lớp.' : m === 'lop1' ? 'Chỉ lớp 1 được sắp theo cha. Ba lớp còn lại giữ nguyên thứ tự cũ.' : 'Cache bị bỏ quên: hàng nào vẫn nằm yên ở hàng ấy.',
    'Mỗi nhánh viết thêm một token và ghi key, value của riêng mình. Hai nhánh cùng cha từ đây tách ra.',
    f.n ? `Có ${f.n} trên 12 hàng cache không khớp với câu đang viết. Không dòng lỗi nào hiện ra.` : 'Cả 12 hàng cache đều khớp với câu đang viết.'],
  make(v) {
    const f = this.calc(v.m), col = ['b', 'o', 'p'], Y = i => 62 + i * 52, X = l => 202 + l * 48;
    return {f, caps: this.caps(f, v.m), draw(s) {
      return T(52, 30, 'nhánh cũ', {z: 13, c: 'd'}) + T(150, 30, 'câu mới', {z: 13, c: 'd'}) + seq(4, l => T(X(l) + 18, 30, 'lớp ' + (l + 1), {z: 13, c: 'd'})).join('')
        + seq(3, i => R(18, Y(i), 68, 32, col[i], {o: .85}) + T(52, Y(i) + 21, 'nhánh ' + i, {z: 13, w: 700})).join('')
        + f.par.map((p, i) => s(1) ? L(88, Y(p) + 16, mix(88, 122, s(1)), mix(Y(p), Y(i), s(1)) + 16, col[p], {ar: 1}) + R(126, Y(i), 48, 32, col[p], {o: .85 * s(1)}) + T(150, Y(i) + 21, 'mới ' + i, {z: 13, w: 700, o: s(1)}) : '').join('')
        + seq(4, l => seq(3, i => { const p = f.src(l, i), y = mix(Y(p), Y(i), s(2)); return (s(2) < 1 ? R(X(l), Y(i), 32, 32, col[i], {o: .8 * (1 - s(2))}) : '') + (s(2) ? R(X(l), y, 32, 32, col[p], {o: .8 * s(2)}) : '') + (s(3) ? R(X(l) + 34, Y(i), 7, 32 * s(3), col[f.par[i]], {r: 2}) : '') + (s(4) && f.bad[l][i] ? R(X(l) - 2, Y(i) - 2, 36, 36, 'n', {s: 'r', sw: 3, o: s(4)}) + T(X(l) + 16, Y(i) + 22, '✗', {c: 'r', w: 700, z: 17, o: s(4)}) : ''); }).join('')).join('')
        + T(200, 240, s(4) ? f.n ? `${f.n} hàng cache lệch khỏi câu` : 'mọi hàng đều khớp' : 'mỗi màu là lịch sử của một nhánh cũ', {z: 14, w: s(4) ? 700 : 500, c: s(4) ? f.n ? 'r' : 'g' : 'd'});
    }};
  }
};

/* KV3: cache xoay vòng và quay lui */
SCENE.kv3ring = {
  t: 'Lùi bộ đếm, key cũ có quay về không?',
  q: 'Cả đoạn nháp bị từ chối. Chỉ đặt độ dài về 6 thì token đúng ở vị trí 6 có đủ key để nhìn không?',
  a: v => { const f = SCENE.kv3ring.calc(v); return f.lost.length ? `Thiếu. Nó cần key ở vị trí 3, 4, 5, mà key ${f.lost.join(' và ')} đã bị token nháp ghi đè. Lùi bộ đếm không làm dữ liệu hiện về.` : 'Đủ. Các token nháp chỉ ghi đè lên key đã ra khỏi cửa sổ, nên key 3, 4, 5 còn nguyên.'; },
  ctl: [['d', 'Số token nháp', [['3', '3'], ['2', '2'], ['1', '1']]], ['r', 'Số ô của vòng', [['4', '4 ô'], ['5', '5 ô'], ['6', '6 ô']]]],
  calc(v) { const d = +v.d, r = +v.r, end = 5 + d, over = seq(d, i => 6 + i - r).filter(p => p >= 0), lost = [3, 4, 5].filter(p => p + r <= end); return {d, r, end, over, lost, need: d + 3, held: seq(6).filter(p => p + r > 5)}; },
  make(v) {
    const f = this.calc(v), {d, r} = f, A = p => -Math.PI / 2 + p % r / r * 2 * Math.PI, at = (p, R0) => [128 + R0 * Math.cos(A(p)), 132 + R0 * Math.sin(A(p))], say = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' và ' + a.at(-1) : String(a[0]);
    return {
      f,
      caps: [`Cửa sổ nhìn 4 token, vòng có ${r} ô. Vị trí $p$ nằm ở ô $p$ chia ${r} lấy dư. Đã xử lý 0 tới 5, vòng đang giữ ${say(f.held)}.`,
        `Đọc thử ${d} token nháp từ vị trí 6. Key của chúng đè lên ${f.over.length ? 'key ' + say(f.over) : 'ô trống'}.`,
        'Cả đoạn nháp bị từ chối. Ta đặt độ dài về 6, và chỉ con số ấy lùi lại.',
        `Token đúng ở vị trí 6 cần key 3, 4, 5. ${f.lost.length ? `Key ${say(f.lost)} không còn nữa.` : 'Cả ba còn nguyên.'}`,
        `Đọc nháp ${d} token với cửa sổ 4 thì vòng cần ít nhất $4+${d}-1=${f.need}$ ô. Vòng này có ${r} ô, ${r >= f.need ? 'nên lùi an toàn' : 'nên phải chụp lại hoặc ghi tạm ra chỗ khác'}.`],
      draw(s) {
        const n = s(1) * d, last = z => { let b = -1; for (let p = 0; p < 6 + Math.floor(n + 1e-9); p++) if (p % r === z) b = p; return b; }, gone = s(2), look = s(3);
        return C(128, 132, 82, 'n', {s: 'l', sw: 34}) + seq(r, z => { const p = last(z), q = at(z, 82), g = at(z, 116), nap = p > 5, c = p < 0 ? 's2' : nap ? 'r' : 'b'; return C(q[0], q[1], 19, 's2', {s: c === 's2' ? 'l' : c, sw: 3, o: nap ? 1 - .55 * gone : 1}) + (p >= 0 ? T(q[0], q[1] + 6, p, {w: 700, z: 17, c, o: nap ? 1 - .5 * gone : 1}) : '') + T(g[0], g[1] + 4, 'ô ' + z, {z: 12, c: 'd'}); }).join('')
          + T(128, 128, 'độ dài', {z: 13, c: 'd'}) + T(128, 150, 6 + Math.round(n * (1 - gone)), {z: 20, w: 700}) + T(326, 60, 'vị trí 6 cần nhìn', {z: 13, c: 'd', o: look})
          + [3, 4, 5].map((p, i) => { const ok = !f.lost.includes(p); return R(272 + i * 38, 76, 32, 32, 's2', {s: ok ? 'g' : 'r', sw: 2.5, o: look}) + T(288 + i * 38, 98, p, {w: 700, z: 16, c: ok ? 'g' : 'r', o: look}) + T(288 + i * 38, 126, ok ? 'còn' : 'mất', {z: 13, c: ok ? 'g' : 'r', o: look}); }).join('')
          + T(326, 176, `vòng có ${r} ô`, {z: 14, w: 700, o: s(4)}) + T(326, 198, `cần ít nhất ${f.need} ô`, {z: 14, w: 700, c: r >= f.need ? 'g' : 'r', o: s(4)}) + C(274, 238, 6, 'b') + T(285, 243, 'đã nhận', {a: 'start', z: 12, c: 'd'}) + C(342, 238, 6, 'r') + T(353, 243, 'nháp', {a: 'start', z: 12, c: 'd'});
      }
    };
  }
};

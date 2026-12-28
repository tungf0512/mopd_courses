{ const K = ANIM_V5.kit;
/* Sân chơi của OV5 và OV6. */

PLAY.ov5relay = {
  t: 'Sáu buổi luyện cho người thầy',
  hook: 'Bạn luyện một teacher trong sáu buổi, mỗi buổi chọn tự giải hoặc nối bài. Ô vuông là mọi tiền tố của student: phần trái viết đúng, phần phải viết sai. Diện tích xanh lá là tỉ lệ nối bài thành công. Kéo vạch để đổi mức sai của student.',
  X0: 20, W: 220, Y1: 214, H: 168,
  make: () => ({n: 0, m: 0, e: .4, c: .7, r: .15}),
  tween: ['c', 'r'],
  /* Mô hình đồ chơi: mỗi buổi thêm lấp 40% khoảng còn lại tới mức trần. */
  set(st) { st.c = .7 + .25 * (1 - .6 ** st.n); st.r = .15 + .55 * (1 - .6 ** st.m); },
  val(st) { const c = .7 + .25 * (1 - .6 ** st.n), r = .15 + .55 * (1 - .6 ** st.m); return {c, r, p: (1 - st.e) * c + st.e * r}; },
  drag: {e: (st, x) => { const p = PLAY.ov5relay; st.e = K.clamp(Math.round((1 - (x - p.X0) / p.W) * 20) / 20, .05, .7); }},
  btn: [
    ['solo', 'Một buổi tự giải', st => { st.n++; PLAY.ov5relay.set(st); }, st => st.n + st.m < 6],
    ['relay', 'Một buổi nối bài', st => { st.m++; PLAY.ov5relay.set(st); }, st => st.n + st.m < 6],
    ['reset', 'Xóa các buổi đã luyện', st => { st.n = 0; st.m = 0; PLAY.ov5relay.set(st); }, st => st.n + st.m > 0]
  ],
  draw(st, h) {
    const {X0, W, Y1, H} = this, v = this.val(st), xs = X0 + W * (1 - st.e), yc = Y1 - H * st.c, yr = Y1 - H * st.r, big = (y, name, a, c) => K.T(262, y, name, {a: 'start', z: 13, c: 'd'}) + K.T(262, y + 24, K.N(a, 3), {a: 'start', z: 20, w: 700, c});
    return K.R(X0, Y1 - H, W, H, 's3', {r: 2}) + K.R(X0, yc, xs - X0, Y1 - yc, 'g', {r: 2, o: .8}) + K.R(xs, yr, X0 + W - xs, Y1 - yr, 'g', {r: 2, o: .8}) + K.R(xs, Y1 - H, X0 + W - xs, H, 'r', {r: 2, o: .12})
      + K.L(X0, yc, X0 + W, yc, 'b', {da: '5 4', w: 2}) + K.T(X0 + 4, yc - 7, 'mức tự giải', {a: 'start', z: 12, c: 'b'})
      + K.L(xs, Y1 - H - 8, xs, Y1 + 6, 't', {w: 2.5}) + K.T(X0, Y1 + 19, 'trò viết đúng ' + K.pc(1 - st.e), {a: 'start', z: 12, c: 'd'}) + K.T(X0 + W, Y1 + 19, 'sai ' + K.pc(st.e), {a: 'end', z: 12, c: 'r', w: 700})
      + big(56, 'tự giải', v.c, 'b') + big(112, 'nối bài', v.p, 'g') + K.T(262, 168, 'cứu bài sai ' + K.N(v.r, 2), {a: 'start', z: 13, c: 'd'}) + K.T(262, 190, 'hụt ' + K.N(v.c - v.p, 3), {a: 'start', z: 13, c: 'd'})
      + K.seq(6, i => K.R(X0 + i * 37, 248, 33, 20, i < st.n ? 'b' : i < st.n + st.m ? 'o' : 's3', {r: 4, s: 'l'})).join('') + K.T(262, 263, `${st.n} tự giải · ${st.m} nối bài`, {a: 'start', z: 12, w: 700})
      + h('e', xs, Y1 - H - 10, {c: 't', r: 9, label: 'Student viết sai bao nhiêu phần tiền tố', val: K.pc(st.e)});
  },
  say(st) { const v = this.val(st); return st.n + st.m === 0 ? 'Chưa luyện buổi nào. Gặp tiền tố đúng thầy làm khá, gặp tiền tố sai thầy chỉ cứu được $15\\%$.' : `Tự giải $${K.NM(v.c, 3)}$, nối bài $${K.NM(v.p, 3)}$. ${st.n + st.m < 6 ? `Còn ${6 - st.n - st.m} buổi.` : 'Đã dùng hết sáu buổi.'} Đây là mô hình đồ chơi.`; },
  goals: [
    {ask: 'Student sai 40%. Dồn cả sáu buổi vào tự giải rồi so hai con số bên phải.', ok: st => st.n === 6 && st.m === 0 && st.e === .4, say: 'Thầy tự giải trên $0{,}93$ mà nối bài chỉ khoảng $0{,}62$. Phần tiền tố sai hầu như không được luyện tới.'},
    {ask: 'Vẫn với student sai 40%, chia lại sáu buổi để nối bài vượt $0{,}76$.', ok: st => st.n + st.m === 6 && st.e === .4 && PLAY.ov5relay.val(st).p > .76, say: 'Buổi nào cũng lời ít dần, nên phải chia. Khoảng một nửa cho mỗi loại, và thầy này tự giải kém hơn thầy ở nhiệm vụ trước.'},
    {ask: 'Giờ student chỉ còn sai 10%. Chia sáu buổi sao cho nối bài vượt $0{,}87$.', ok: st => st.n + st.m === 6 && st.e === .1 && PLAY.ov5relay.val(st).p > .87, say: 'Lần này phần lớn buổi lại nên dành cho tự giải. Cách luyện tốt nhất đổi theo student, nên khi student tiến bộ, câu trả lời cũ có thể hết đúng.'}
  ],
  demo: [
    e => { for (let i = 0; i < 6; i++) e.btn('solo'); },
    e => { e.btn('reset'); for (let i = 0; i < 3; i++) { e.btn('solo'); e.btn('relay'); } },
    e => { e.drag('e', 218, 40); e.btn('reset'); for (let i = 0; i < 4; i++) e.btn('solo'); e.btn('relay'); e.btn('relay'); }
  ]
};

PLAY.ov6route = {
  t: 'Đi quá thầy thì thầy im',
  hook: 'Mặt phẳng ghi log xác suất của hai token đã đổi bao nhiêu so với mô hình gốc. Mỗi thầy là một điểm, vạch đứt đi qua thầy là chỗ thầy ngừng được nghe. Kéo student và xem ai còn quyền dạy.',
  M: ['toán', 'code', 'chỉ dẫn'], C: ['b', 'o', 'p'], Q: [[.6, 2.4], [2.2, 1.5], [2.3, -.7]],
  make: () => ({x: 1.5, y: .4}),
  tween: ['x', 'y'],
  px: x => 66 + x * 50, py: y => 196 - y * 50,
  info(st) {
    const c = this.Q.map(([a, b]) => { const d = [a - st.x, b - st.y], n = Math.hypot(a, b) * Math.hypot(...d); return n < 1e-9 ? 0 : (a * d[0] + b * d[1]) / n; }), k = c.map(z => z > 1e-6 ? z : 0), t = K.sum(k), w = k.map(z => t ? z / t : 0);
    return {c, w, on: w.filter(z => z > 0).length, move: [0, 1].map(i => K.sum(w.map((z, j) => z * (this.Q[j][i] - [st.x, st.y][i]))))};
  },
  drag: {s: (st, x, y) => { const r = z => Math.round(z * 10) / 10; let a = K.clamp(r((x - 66) / 50), -1, 4), b = K.clamp(r((196 - y) / 50), -1.4, 3.2); if (Math.hypot(a, b) < .19) a = b = 0; st.x = a; st.y = b; }},
  btn: [['step', 'Học một bước theo lời đã trộn', st => { const m = PLAY.ov6route.info(st).move; st.x = K.clamp(st.x + .5 * m[0], -1, 4); st.y = K.clamp(st.y + .5 * m[1], -1.4, 3.2); }, st => PLAY.ov6route.info(st).on > 0]],
  draw(st, h) {
    const {px, py, Q, C, M} = this, f = this.info(st), X = px(st.x), Y = py(st.y);
    // Vạch dừng: vuông góc với hướng của thầy, đi qua chính thầy; cắt gọn trong khung.
    const gate = ([a, b], i) => { const n = Math.hypot(a, b), u = [-b / n, a / n], pts = K.seq(121, j => { const t = (j - 60) * .1; return [px(a + u[0] * t), py(b + u[1] * t)]; }).filter(([x, y]) => x > 10 && x < 276 && y > 30 && y < 268); return pts.length > 1 ? K.L(...pts[0], ...pts.at(-1), C[i], {da: '6 5', w: 1.5, o: .6}) : ''; };
    return K.L(10, py(0), 276, py(0), 'l', {w: 1.5}) + K.L(px(0), 30, px(0), 268, 'l', {w: 1.5}) + K.T(276, py(0) - 7, 'token A', {a: 'end', z: 12, c: 'd'}) + K.T(px(0), 22, 'token B', {z: 12, c: 'd'})
      + Q.map(gate).join('') + Q.map((q, i) => f.w[i] ? K.L(X, Y, K.mix(X, px(q[0]), .92), K.mix(Y, py(q[1]), .92), C[i], {ar: 1, w: 1.5 + 6 * f.w[i], o: .75}) : '').join('')
      + K.C(px(0), py(0), 6, 't') + K.T(px(0) - 10, py(0) + 18, 'gốc', {a: 'end', z: 12, c: 'd'})
      + Q.map((q, i) => K.C(px(q[0]), py(q[1]), 8, C[i], {o: f.w[i] ? 1 : .4}) + K.T(px(q[0]) + [10, 15, 13][i], py(q[1]) + [-10, 4, 20][i], M[i], {a: 'start', z: 13, w: 700, c: C[i]})).join('')
      + K.T(292, 40, 'được nghe', {a: 'start', z: 13, c: 'd'}) + Q.map((q, i) => { const y = 58 + i * 62; return K.T(292, y + 8, M[i], {a: 'start', z: 13, w: 700, c: C[i]}) + K.R(292, y + 15, 96, 12, 's3', {r: 5}) + K.R(292, y + 15, 96 * f.w[i], 12, C[i], {r: 5}) + K.T(292, y + 42, f.w[i] ? K.pc(f.w[i]) : 'im lặng', {a: 'start', z: 13, c: f.w[i] ? 't' : 'r'}); }).join('')
      + h('s', X, Y, {c: 'g', r: 11, t: 'S', label: 'Student', val: `token A ${K.N(st.x, 1)}, token B ${K.N(st.y, 1)}`});
  },
  say(st) {
    const f = this.info(st), mute = this.M.filter((_, i) => !f.w[i]);
    return Math.hypot(st.x, st.y) < .01 ? 'Student đang ở đúng mô hình gốc. Mọi thầy muốn đẩy nó theo đúng hướng mình đã học.' : !f.on ? 'Không thầy nào được nghe. Vị trí này bị bỏ qua trong loss.' : mute.length ? `Student đã qua vạch của thầy ${mute.join(' và thầy ')}. Lời sửa của thầy ấy lúc này kéo ngược hướng thầy đã học.` : 'Student chưa qua vạch nào, nên cả ba thầy đều được nghe, nặng nhẹ theo cosine.';
  },
  goals: [
    {ask: 'Đưa student tới chỗ ba thầy được nghe ngang nhau, mỗi người một phần ba.', ok: st => PLAY.ov6route.info(st).w.every(z => Math.abs(z - 1 / 3) < .004), say: 'Ở mô hình gốc, hướng sửa trùng khít hướng chuyên môn của từng thầy. Router lúc này chỉ là chia đều.'},
    {ask: 'Làm đúng một thầy im lặng, hai thầy kia vẫn được nghe.', ok: st => PLAY.ov6route.info(st).on === 2, say: 'Qua vạch nghĩa là hình chiếu của student lên hướng của thầy đã dài hơn chính thầy. Phần thầy ấy dạy được, student đã có đủ.'},
    {ask: 'Tìm chỗ cả ba cùng im lặng.', ok: st => PLAY.ov6route.info(st).on === 0, say: 'Student đi quá cả ba. Loss bỏ qua vị trí này, nên không ai kéo nó về. Đi quá xa có tốt hay không thì router chẳng biết.'}
  ],
  demo: [e => e.drag('s', 66, 196), e => e.drag('s', 66 + 2.6 * 50, 196), e => e.drag('s', 66 + 3.6 * 50, 196 - 2.6 * 50)]
};

}

/* OV10: hai token dừng. Student quen dừng bằng A, teacher quen dừng bằng B. Chấm từng token thì mất luôn thói quen dừng. */
const {T, R, C, L, P, N, NM, sum, seq, mix} = K;
const ease = u => u * u * (3 - 2 * u);

SCENE.ov10eos = {
  t: 'Hai token dừng, một ý muốn dừng',
  q: 'Câu trả lời đã xong. Student và teacher đều muốn dừng, nhưng mỗi bên quen một token dừng khác nhau. Học theo teacher một lúc, student còn biết dừng không?',
  a: v => { const c = SCENE.ov10eos.calc(v), e = c.path[40]; return v.m === 'sum' ? `Còn. Khi A và B được tính là một hành động, việc dừng nhận điểm $${c.sg}$ và xác suất dừng giữ ở $${NM(e.stop)}$.` : e.stop < .5 ? `Không. Token A bị chê $${c.sg}$ khi vừa bắt đầu, còn token B thì student hầu như không bao giờ viết. Xác suất dừng rơi từ $0{,}8$ xuống $${NM(e.stop, 3)}$.` : `Còn, vì teacher này cũng hay dùng token A. Xác suất dừng ở cuối là $${NM(e.stop)}$.`; },
  ctl: [['m', 'Cách chấm việc dừng', [['raw', 'chấm riêng từng token'], ['list', 'thêm B vào danh sách dừng'], ['sum', 'gộp A và B làm một']]],
    ['a', 'Teacher dành cho token A', [['0.001', '0,001'], ['0.3', '0,3'], ['0.9', '0,9']]]],
  calc(v) {
    const a = +v.a, q = [a, Math.max(.9 - a, 1e-4), .1], one = v.m === 'sum', Q = one ? [.9, .1] : q, n = Q.length;
    let z = (one ? [.8, .2] : [.8, 1e-11, .2]).map(Math.log); const path = [];
    for (let t = 0; t <= 40; t++) {
      const m = Math.max(...z), e = z.map(x => Math.exp(x - m)), S = sum(e), p = e.map(x => x / S), r = p.map((x, i) => Math.log(Q[i] / x)), mean = sum(p.map((x, i) => x * r[i]));
      const stop = v.m === 'list' ? p[0] + p[1] : p[0]; path.push({stop, go: p[n - 1], extra: (1 - stop) / stop});
      z = z.map((x, i) => x + .5 * p[i] * (r[i] - mean));
    }
    const score = Math.log(one ? .9 / .8 : a / .8);
    return {a, b: .9 - a, one, path, score, sg: (score < 0 ? '-' : '+') + NM(Math.abs(score))};
  },
  caps(v, c) {
    const e = c.path[40], down = e.stop < .79;
    return [`Số minh họa. Student dừng với xác suất $0{,}8$ và luôn dừng bằng token A. Teacher muốn dừng hơn, tổng cộng $0{,}9$, trong đó dành $${NM(c.a, 3)}$ cho A.`,
      c.one ? `Gộp A và B thành một hành động “dừng” rồi mới so: $\\ln(0{,}9/0{,}8)=${c.sg}$. Teacher khen việc dừng.` : `${v.m === 'list' ? 'B giờ cũng làm máy ngừng sinh câu, nhưng điểm của A không đổi' : 'Student vừa viết A, và chỉ A được chấm'}: $\\ln(${NM(c.a, 3)}/0{,}8)=${c.sg}$.${c.score < -1 ? ' Teacher muốn dừng, mà token này thì nó chê.' : ''}`,
      `Sau 40 bước học theo điểm ấy, xác suất dừng của student ${down ? 'rơi từ' : 'đi từ'} $0{,}8$ ${down ? 'xuống' : 'tới'} $${NM(e.stop, e.stop < .1 ? 3 : 2)}$.${!c.one && c.b > .01 ? ' Token B của student vẫn gần như bằng $0$.' : ''}`,
      `Đáp án đã viết xong mà student còn viết thừa trung bình $${NM(e.extra, e.extra < 1 ? 2 : 0)}$ token rồi mới dừng.${e.extra > 5 ? ' Lúc đầu con số ấy chỉ là $0{,}25$.' : ''}`];
  },
  make(v) {
    const c = SCENE.ov10eos.calc(v), B = 142, H = 92, X = t => 236 + t * 3.7, Y = p => B - p * H, pts = c.path.map((e, t) => [X(t), Y(e.stop)]);
    return {c, caps: SCENE.ov10eos.caps(v, c), draw(s) {
      const g = c.one ? ease(s(1)) : 0, k = Math.round(40 * s(2)), now = c.path[k], x = [mix(24, 48, g), mix(78, 48, g), 132], e = now.extra, n = Math.min(114, Math.round(e)), o3 = s(3);
      const col = (cx, h0, h, c1, o) => R(cx, B - h0 - Math.max(h, 1.5), 18, Math.max(h, 1.5), c1, {r: 2, o});
      return R(18, 11, 10, 10, 'o', {r: 2}) + T(32, 20, 'student', {a: 'start', z: 12, c: 'o', w: 700}) + R(100, 11, 10, 10, 'b', {r: 2}) + T(114, 20, 'teacher', {a: 'start', z: 12, c: 'b', w: 700})
        + L(14, B, 184, B, 'd', {w: 1.5})
        + col(x[0], 0, now.stop * H, 'o') + (g < .99 ? col(x[1], 0, 0, 'o', 1 - g) : '') + col(x[2], 0, now.go * H, 'o')
        + col(x[0] + 20, 0, c.a * H, 'b') + col(x[1] + 20, c.a * H * g, c.b * H, 'b') + col(x[2] + 20, 0, .1 * H, 'b')
        + (g < .5 ? T(x[0] + 19, B + 17, 'dừng: A', {z: 12, w: 700}) + T(x[1] + 21, B + 17, 'dừng: B', {z: 12, w: 700}) : T(x[0] + 19, B + 17, 'dừng', {z: 12, w: 700})) + T(x[2] + 19, B + 17, 'viết tiếp', {z: 12, w: 700})
        + (v.m === 'list' && s(1) ? L(x[1] - 3, B + 22, x[1] + 45, B + 22, 'g', {w: 3, o: s(1)}) : '')
        + (s(1) ? T(x[0] + 19, 44, (c.score < 0 ? '−' : '+') + N(Math.abs(c.score)), {z: 15, w: 700, c: c.score < 0 ? 'r' : 'g', o: s(1)}) : '')
        + T(310, 20, 'xác suất student dừng', {z: 12, c: 'd'}) + L(236, B, 388, B, 'd', {w: 1.5}) + L(236, B, 236, 40, 'd', {w: 1.5}) + T(230, Y(1) + 4, '1', {a: 'end', z: 12, c: 'd'}) + T(230, B + 4, '0', {a: 'end', z: 12, c: 'd'}) + T(312, B + 17, 'bước học, 0 tới 40', {z: 12, c: 'd'})
        + C(X(0), Y(.8), 4, 'o') + (k ? P(pts.slice(0, k + 1), 'o', {w: 3}) + C(pts[k][0], pts[k][1], 4.5, 'o') + (s(2) === 1 ? T(388, Y(now.stop) - 10, N(now.stop, now.stop < .1 ? 3 : 2), {a: 'end', w: 700, c: 'o'}) : '') : '')
        + (o3 ? R(14, 178, 58, 17, 'g', {r: 3}) + T(43, 191, 'đáp án', {z: 12, w: 700, c: 's2'}) + seq(Math.round(n * o3), i => R(80 + (i % 38) * 8, 180 + Math.floor(i / 38) * 13, 6, 9, 'r', {r: 1.5})).join('') + (n < 1 ? T(80, 191, 'rồi dừng', {a: 'start', z: 12, c: 'g', w: 700}) : '') + T(200, 244, `viết thừa trung bình ${N(e, e < 1 ? 2 : 0)} token`, {w: 700, c: e > 5 ? 'r' : 'g', o: o3}) : '');
    }};
  }
};

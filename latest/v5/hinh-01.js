{ const K = ANIM_V5.kit;
/* Khoảng cách giữa hai phân phối, tự tay kéo. */
PLAY.klhill = {
  t: 'Đặt một quả đồi lên hai quả đồi',
  hook: 'Teacher có hai đỉnh, student chỉ được một. Kéo đỉnh đồi cam để dời nó, kéo chấm bên sườn để làm nó rộng hay hẹp, rồi xem hai số KL cãi nhau.',
  make: () => ({m: .6, s: 1}),
  step: 4,
  parts: (() => { const n = 241, xs = K.seq(n, i => -6 + i * .05), g = (x, m, z) => Math.exp(-((x - m) ** 2) / 2 / z / z) / z / 2.506628, p = xs.map(x => .5 * g(x, -2, .6) + .5 * g(x, 2, .6));
    return st => { const q = xs.map(x => g(x, st.m, st.s)), kl = (a, b) => K.sum(a.map((v, i) => v > 1e-12 ? v * Math.log(v / Math.max(b[i], 1e-300)) * .05 : 0)); return {xs, p, q, f: kl(p, q), r: kl(q, p)}; }; })(),
  drag: {
    m: (st, x) => { st.m = K.clamp((x - 200) / 42, -3.4, 3.4); },
    s: (st, x) => { st.s = K.clamp((x - 200) / 42 - st.m, .4, 3); }
  },
  draw(st, h) {
    const d = this.parts(st), X = x => 200 + x * 42, Y = y => 200 - y * 235, top = 1 / st.s / 2.506628, side = K.clamp(X(st.m + st.s), 20, 380);
    const meter = (y, n, v, c) => K.T(22, y + 10, n, {a: 'start', z: 13, c: 'd'}) + K.R(112, y, 200, 12, 's3', {r: 6}) + K.R(112, y, 200 * Math.min(1, v / 5), 12, c, {r: 6}) + K.T(322, y + 11, v > 99 ? '> 99' : K.N(v), {a: 'start', z: 14, w: 700});
    return K.L(20, 200, 380, 200, 'd', {w: 1.5}) + K.P(d.xs.map((x, i) => [X(x), Y(d.p[i])]).filter(a => a[0] >= 20 && a[0] <= 380), 'b', {w: 3, f: 'rgba(132,166,230,.18)'}) + K.P(d.xs.map((x, i) => [X(x), Y(d.q[i])]).filter(a => a[0] >= 20 && a[0] <= 380), 'o', {w: 3})
      + K.T(60, 62, 'teacher', {c: 'b', z: 13}) + K.T(60, 80, 'student', {c: 'o', z: 13}) + meter(222, 'Forward KL', d.f, 'b') + meter(248, 'Reverse KL', d.r, 'o')
      + h('s', side, Y(top * .6065), {c: 'p', r: 8, label: 'Độ rộng của student', val: 'độ lệch chuẩn ' + K.N(st.s)}) + h('m', X(st.m), Math.max(22, Y(top)), {c: 'o', label: 'Vị trí của student', val: 'tâm ở ' + K.N(st.m)});
  },
  say(st) { const d = this.parts(st); return d.r < .8 ? 'Reverse KL hài lòng: student đứng gọn trong một đỉnh. Nhưng đỉnh bên kia bị bỏ quên, nên forward KL tăng vọt.' : d.f < .65 ? 'Forward KL hài lòng: cả hai đỉnh đều được phủ. Đổi lại, student đặt nhiều xác suất vào khoảng trống ở giữa.' : `Student đang có tâm $${K.NM(st.m)}$ và độ lệch chuẩn $${K.NM(st.s)}$. Thử kéo thêm và nhìn hai thanh.`; },
  goals: [
    {ask: 'Đưa reverse KL xuống dưới $0{,}75$.', ok: st => PLAY.klhill.parts(st).r < .75, say: 'Bạn phải bỏ hẳn một đỉnh. Đó là kiểu “chọn một” của reverse KL.'},
    {ask: 'Giờ đưa forward KL xuống dưới $0{,}6$.', ok: st => PLAY.klhill.parts(st).f < .6, say: 'Bạn phải giãn ra để phủ cả hai, kể cả khoảng trống ở giữa. Đó là kiểu “phủ hết” của forward KL.'},
    {ask: 'Tìm một chỗ mà cả hai KL đều dưới $1{,}6$.', ok: st => { const d = PLAY.klhill.parts(st); return d.f < 1.6 && d.r < 1.6; }, say: 'Tìm được, nhưng không số nào ở mức tốt nhất. Một quả đồi không thể chiều lòng cả hai.'}
  ],
  demo: [e => { e.drag('m', 284, 0); e.drag('s', 309, 0); }, e => { e.drag('m', 200, 0); e.drag('s', 288, 0); }, e => { e.drag('m', 200, 0); e.drag('s', 278, 0); }]
};

}

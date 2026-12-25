{ const K = ANIM_V5.kit;
/* Cùng một gradient, đổi cái thước đo độ dài bước là đổi luôn bước tốt nhất. */
PLAY.op4ruler = {
  t: 'Đổi thước, bước tốt nhất đổi theo',
  hook: 'Mũi tên cam chỉ chiều loss giảm nhanh, tính theo hai hướng của ma trận. Kéo chấm xanh để chọn bước đi trong vùng cho phép, sao cho loss giảm nhiều nhất. Bấm nút để đổi thước.',
  make: () => ({gx: 3, gy: .1, dx: .3, dy: .75, sq: false}),
  tween: ['dx', 'dy'],
  O: [128, 142], U: 82, V: 32,
  fit(st) { if (st.sq) { st.dx = K.clamp(st.dx, -1, 1); st.dy = K.clamp(st.dy, -1, 1); } else { const r = Math.hypot(st.dx, st.dy); if (r > 1) { st.dx /= r; st.dy /= r; } } },
  drop(st) { return st.gx * st.dx + st.gy * st.dy; },
  most(st) { return st.sq ? Math.abs(st.gx) + Math.abs(st.gy) : Math.hypot(st.gx, st.gy); },
  best(st) { return this.drop(st) >= .995 * this.most(st); },
  drag: {
    step: (st, x, y) => { const p = PLAY.op4ruler; st.dx = (x - p.O[0]) / p.U; st.dy = (p.O[1] - y) / p.U; p.fit(st); },
    grad: (st, x, y) => { const p = PLAY.op4ruler, r = v => Math.round(v * 20) / 20; st.gx = r(K.clamp((x - p.O[0]) / p.V, .5, 3.3)); st.gy = r(K.clamp((p.O[1] - y) / p.V, -3.3, 3.3)); }
  },
  btn: [['sq', st => st.sq ? 'Thước: giá trị kỳ dị lớn nhất' : 'Thước: độ dài thông thường', st => { st.sq = !st.sq; PLAY.op4ruler.fit(st); }]],
  draw(st, h) {
    const [ox, oy] = this.O, U = this.U, X = ox + U * st.dx, Y = oy - U * st.dy, m = this.most(st), d = this.drop(st), ok = this.best(st), w = K.clamp(d / m, 0, 1), n = Math.hypot(st.gx, st.gy), tx = 26 * st.gy / n, ty = 26 * st.gx / n;
    return K.L(16, oy, 240, oy, 'l', {w: 1}) + K.L(ox, 30, ox, 254, 'l', {w: 1}) + K.T(ox, 22, 'hướng yếu', {z: 12, c: 'd'}) + K.T(16, oy + 128, 'trục ngang: hướng mạnh', {a: 'start', z: 12, c: 'd'})
      + (st.sq ? K.R(ox - U, oy - U, 2 * U, 2 * U, 'b', {o: .14}) + K.P([[ox - U, oy - U], [ox + U, oy - U], [ox + U, oy + U], [ox - U, oy + U], [ox - U, oy - U]], 'b', {w: 2}) : K.C(ox, oy, U, 'b', {o: .14}) + K.P(K.seq(61, i => [ox + U * Math.cos(i * Math.PI / 30), oy + U * Math.sin(i * Math.PI / 30)]), 'b', {w: 2}))
      + K.L(X - tx, Y - ty, X + tx, Y + ty, 'd', {w: 2, da: '5 4'})
      + K.L(ox, oy, ox + this.V * st.gx, oy - this.V * st.gy, 'o', {w: 3, ar: 1}) + K.L(ox, oy, X, Y, 'b', {w: 3})
      + h('grad', ox + this.V * st.gx, oy - this.V * st.gy, {c: 'o', r: 8, label: 'Gradient', val: `${K.N(st.gx)} và ${K.N(st.gy)}`}) + h('step', X, Y, {c: 'b', r: 9, label: 'Bước đi', val: `${K.N(st.dx)} và ${K.N(st.dy)}`})
      + K.T(262, 50, 'loss giảm', {a: 'start', z: 13, c: 'd'}) + K.T(262, 76, K.N(d, 3), {a: 'start', z: 20, w: 700, c: ok ? 'g' : 't'}) + K.R(262, 86, 122, 12, 's3', {r: 5}) + K.R(262, 86, 122 * w, 12, ok ? 'g' : 'b', {r: 5}) + K.T(262, 116, 'tốt nhất ' + K.N(m, 3), {a: 'start', z: 13, c: 'd'})
      + K.T(262, 160, 'bước đi được', {a: 'start', z: 13, c: 'd'}) + K.T(262, 180, 'mạnh ' + K.N(st.dx, 2), {a: 'start', z: 14, w: 700}) + K.T(262, 200, 'yếu ' + K.N(st.dy, 2), {a: 'start', z: 14, w: 700})
      + K.T(262, 232, `gradient ${K.N(st.gx)} · ${K.N(st.gy)}`, {a: 'start', z: 13, c: 'o'});
  },
  say(st) {
    const v = `Bước này làm loss giảm $${K.NM(this.drop(st), 3)}$.`;
    return this.best(st) ? st.sq ? `${v} Trong hình vuông, chỗ tốt nhất là một góc: cả hai hướng đi hết mức.` : `${v} Trong hình tròn, chỗ tốt nhất nằm ngay trên mũi tên cam.` : `${v} Vạch đứt nối những bước làm loss giảm bằng nhau. Đẩy nó theo chiều mũi tên cam tới khi sắp rời vùng xanh.`;
  },
  goals: [
    {ask: 'Với thước thông thường (hình tròn), tìm bước làm loss giảm nhiều nhất cho gradient $(3;\\,0{,}1)$.', ok: st => !st.sq && st.gx === 3 && st.gy === .1 && PLAY.op4ruler.best(st), say: 'Bước tốt nhất nằm dọc theo gradient, nên hướng yếu gần như không được đi. Đó là SGD.'},
    {ask: 'Đổi sang thước giá trị kỳ dị (hình vuông), giữ nguyên gradient, rồi tìm lại bước tốt nhất.', ok: st => st.sq && st.gx === 3 && st.gy === .1 && PLAY.op4ruler.best(st) && st.dy > .9, say: 'Loss giảm $3{,}1$ ở góc hình vuông. Hướng yếu đi hết mức như hướng mạnh. Đó là bước $UV^\\top$ của Muon.'},
    {ask: 'Giữ hình vuông. Kéo mũi tên cam cho phần yếu thành số âm nhỏ, từ $-0{,}4$ tới $-0{,}05$, rồi tìm lại bước tốt nhất.', ok: st => st.sq && st.gx >= 2 && st.gy >= -.4 && st.gy <= -.05 && PLAY.op4ruler.best(st) && st.dy < -.9, say: 'Gradient chỉ nhích một chút mà bước tốt nhất nhảy từ góc trên xuống góc dưới. Nếu phần yếu là nhiễu, thước này khuếch đại nhiễu.'}
  ],
  demo: [e => e.drag('step', 210, 139), e => { e.btn('sq'); e.drag('step', 210, 60); }, e => { e.drag('grad', 224, 148); e.drag('step', 210, 224); }]
};

}

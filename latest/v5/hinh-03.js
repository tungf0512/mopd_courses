{ const K = ANIM_V5.kit;
/* Lấy mẫu và thử vận may. */
PLAY.slots = {
  t: 'Ba máy, hai mươi đồng xu',
  hook: 'Mỗi máy trả thưởng 1 điểm với một xác suất riêng mà bạn không biết. Bấm vào máy để kéo. Bạn sẽ thử thêm máy lạ, hay ở lại với máy đang trông có vẻ tốt?',
  p: [.35, .55, .75],
  make: () => ({n: [0, 0, 0], w: [0, 0, 0], left: 20, seed: [11, 5, 21], last: null}),
  tween: ['n', 'w'],
  press(st, id) {
    const i = +id; if (!st.left) return;
    const r = K.rng(st.seed[i] * 7919 + st.n[i] * 104729); r();
    const win = r() < this.p[i] ? 1 : 0; st.n[i]++; st.w[i] += win; st.left--; st.last = [i, win];
  },
  draw(st, h, zone) {
    const total = K.sum(st.w);
    return K.seq(3, i => { const x = 30 + i * 120, m = st.n[i] > .01 ? st.w[i] / st.n[i] : 0, on = st.last && st.last[0] === i;
      return K.R(x, 40, 100, 150, 's3', {r: 12, s: on ? (st.last[1] ? 'g' : 'r') : 'l', sw: on ? 3 : 1.5}) + K.T(x + 50, 64, 'máy ' + 'ABC'[i], {w: 700}) + K.R(x + 30, 80, 40, 78, 's2', {r: 4}) + K.R(x + 30, 158 - 78 * m, 40, 78 * m, 'b', {r: 4})
        + (st.left ? '' : K.L(x + 24, 158 - 78 * this.p[i], x + 76, 158 - 78 * this.p[i], 'o', {w: 3})) + K.T(x + 50, 180, st.n[i] > .5 ? `${K.N(st.w[i], 0)} / ${K.N(st.n[i], 0)}` : 'chưa thử', {z: 13, c: 'd'}) + zone(i, x, 40, 100, 150, 'Kéo máy ' + 'ABC'[i]); }).join('')
      + K.seq(20, i => K.C(29 + i * 18, 222, 6, i < st.left ? 'o' : 's3')).join('') + K.T(200, 258, `còn ${st.left} xu · được ${K.N(total, 0)} điểm`, {w: 700});
  },
  say(st) {
    const tried = st.n.filter(x => x > 0).length;
    if (!st.left) return `Hết xu, bạn được ${K.sum(st.w)} điểm. Vạch cam là xác suất thật của từng máy: 35%, 55% và 75%.`;
    if (!st.last) return 'Cột xanh là tỉ lệ thắng bạn đã thấy. Lúc này bạn chưa biết gì cả.';
    return `Máy ${'ABC'[st.last[0]]} vừa ${st.last[1] ? 'trả 1 điểm' : 'không trả gì'}. ${tried < 3 ? 'Vẫn còn máy bạn chưa thử lần nào.' : 'Vài lượt kéo chưa đủ để chắc máy nào tốt hơn.'}`;
  },
  goals: [
    {ask: 'Thử cả ba máy, mỗi máy ít nhất 2 lần.', ok: st => Math.min(...st.n) >= 2, say: 'Bạn vừa trả giá cho thông tin. Đó là phần khám phá.'},
    {ask: 'Dùng hết 20 xu và được ít nhất 12 điểm.', ok: st => !st.left && K.sum(st.w) >= 12, say: 'Bạn đã tìm ra máy tốt đủ sớm rồi ở lại với nó.'}
  ],
  demo: [e => { for (const i of [0, 0, 1, 1, 2, 2]) e.press(i); }, e => { while (e.st.left) e.press(2); }]
};
PLAY.darts = {
  t: 'Ném phi tiêu để đo số $\\pi$',
  hook: 'Ném ngẫu nhiên vào hình vuông rồi đếm số mũi rơi trong cung tròn. Tỉ lệ ấy nhân 4 ra gần $\\pi$. Bạn nghĩ cần bao nhiêu mũi để đúng tới một chữ số thập phân?',
  make: () => ({n: 0, hit: 0, pts: [], tr: [], run: false, acc: 0, r: K.rng(20261)}),
  throw(st, k) {
    for (let i = 0; i < k && st.n < 4000; i++) { const x = st.r(), y = st.r(); st.n++; if (x * x + y * y < 1) st.hit++; st.pts.push([x, y]); if (st.pts.length > 260) st.pts.shift(); if (st.n % 10 === 0) st.tr.push([st.n, 4 * st.hit / st.n]); }
    if (st.n >= 4000) st.run = false;
  },
  tick(st, dt) { st.acc += dt * 260; const k = Math.floor(st.acc); st.acc -= k; if (k) this.throw(st, k); },
  btn: [['ten', 'Ném 10 mũi', st => PLAY.darts.throw(st, 10), st => st.n < 4000 && !st.run], ['run', st => st.run ? 'Dừng tay' : 'Ném liên tục', st => { st.run = !st.run && st.n < 4000; }, st => st.n < 4000]],
  draw(st) {
    const X = x => 20 + x * 180, Y = y => 210 - y * 180, est = st.n ? 4 * st.hit / st.n : 0, gx = n => 236 + 144 * Math.min(1, n / Math.max(200, st.n)), gy = v => 120 - K.clamp(v - Math.PI, -.75, .75) * 100;
    return K.R(20, 30, 180, 180, 's3', {r: 0, s: 'l'}) + K.P(K.curve(x => Math.sqrt(Math.max(0, 1 - x * x)), 0, 1, X, Y, 80), 'b', {w: 2}) + st.pts.map(p => K.C(X(p[0]), Y(p[1]), 2.2, p[0] ** 2 + p[1] ** 2 < 1 ? 'b' : 'r', {o: .8})).join('')
      + K.L(236, 40, 236, 200, 'd', {w: 1.5}) + K.L(236, 120, 380, 120, 'g', {da: '5 4', w: 1.5}) + K.T(380, 112, 'π', {a: 'end', c: 'g'}) + K.P(st.tr.filter((_, i) => i % Math.ceil(st.tr.length / 90) === 0).map(a => [gx(a[0]), gy(a[1])]), 'o', {w: 2}) + K.T(308, 216, 'số mũi đã ném', {c: 'd', z: 13})
      + K.T(110, 236, st.n ? `${st.hit} / ${st.n} mũi trong cung` : 'chưa ném mũi nào', {z: 13, c: 'd'}) + K.T(200, 266, st.n ? 'ước lượng: ' + K.N(est, 3) : 'ước lượng: ?', {w: 700, z: 17});
  },
  say(st) { return st.n < 10 ? 'Mỗi mũi chỉ cho một bit thông tin: trong hay ngoài.' : `Sau ${st.n} mũi, sai số chuẩn khoảng $${K.NM(1.642 / Math.sqrt(st.n), 3)}$. Muốn nó giảm một nửa, bạn phải ném gấp bốn.`; },
  goals: [
    {ask: 'Ném ít nhất 100 mũi.', ok: st => st.n >= 100, say: 'Đường cam vẫn lắc mạnh. Một trăm mũi mà sai số chuẩn còn khoảng 0,16.'},
    {ask: 'Đưa sai số chuẩn xuống dưới $0{,}04$.', ok: st => 1.642 / Math.sqrt(Math.max(1, st.n)) < .04, say: 'Phải gần 1700 mũi. Sai số giảm theo căn bậc hai, nên thêm một chữ số đúng tốn gấp 100 lần.'}
  ],
  demo: [e => { K.seq(10).forEach(() => e.btn('ten')); }, e => { e.btn('run'); e.tick(8); }]
};

}

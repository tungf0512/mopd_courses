{ const K = ANIM_V5.kit;
/* Tối ưu hóa, tự tay lái. */
PLAY.driver = {
  t: 'Bạn là gradient descent',
  hook: 'Thả quả bóng ở đâu tùy bạn, rồi tự chọn learning rate và bấm từng bước. Mục tiêu là đáy thung lũng, càng ít bước càng tốt.',
  make: () => ({x: -2.6, lr: .3, n: 0, path: [-2.6]}),
  tween: ['x'],
  f: x => x * x / 2,
  drag: {
    ball: (st, x) => { st.x = K.clamp((x - 200) / 52, -3.4, 3.4); st.n = 0; st.path = [st.x]; },
    lr: (st, x) => { st.lr = Math.round(K.clamp((x - 90) / 220 * 2.4, .05, 2.4) * 20) / 20; }
  },
  btn: [['go', 'Bước một bước', st => { st.x = K.clamp(st.x * (1 - st.lr), -6, 6); st.n++; st.path.push(st.x); }, st => Math.abs(st.x) < 5 && st.n < 40]],
  draw(st, h) {
    const X = x => 200 + x * 52, Y = y => 196 - y * 25, bx = K.clamp(st.x, -3.6, 3.6), tip = K.clamp(st.x * (1 - st.lr), -3.6, 3.6);
    return K.P(K.curve(this.f, -3.6, 3.6, X, Y), 'd') + st.path.slice(0, -1).map(p => Math.abs(p) < 3.6 ? K.C(X(p), Y(this.f(p)), 3.5, 'o', {o: .55}) : '').join('')
      + (Math.abs(st.x) > .04 && Math.abs(st.x) < 5 ? K.L(X(bx), 212, X(tip), 212, 'g', {ar: 1}) : '') + K.T(200, 24, `sau ${st.n} bước · loss ${K.N(this.f(st.x), 3)}`, {w: 700})
      + K.L(90, 246, 310, 246, 'l', {w: 4}) + K.T(80, 251, 'learning rate', {a: 'end', z: 12, c: 'd'}) + K.T(326, 251, K.N(st.lr), {a: 'start', w: 700})
      + h('lr', 90 + st.lr / 2.4 * 220, 246, {c: 'p', label: 'Learning rate', val: K.N(st.lr), r: 9}) + h('ball', X(bx), Y(this.f(bx)), {c: 'b', label: 'Vị trí quả bóng', val: K.N(st.x)});
  },
  say(st) { const k = 1 - st.lr; return Math.abs(st.x) >= 5 ? 'Bóng văng ra ngoài rồi. Mỗi bước nó nhảy qua đáy và đáp xuống xa hơn chỗ cũ. Kéo bóng về để thử lại.' : `Mỗi bước nhân khoảng cách tới đáy với $1-\\eta=${K.NM(k)}$. ${k > .001 ? 'Bóng lăn cùng phía và chậm dần.' : k < -1.001 ? 'Bóng nhảy qua đáy rồi đi xa thêm.' : k < -.999 ? 'Bóng nhảy qua nhảy lại mãi, không gần thêm.' : k < -.001 ? 'Bóng nhảy qua đáy nhưng vẫn gần lại.' : 'Bóng tới đáy ngay trong một bước.'}`; },
  goals: [
    {ask: 'Đưa loss xuống dưới $0{,}01$ trong tối đa 5 bước.', ok: st => st.n > 0 && st.n <= 5 && PLAY.driver.f(st.x) < .01, say: 'Tốt. Bước vừa sức thì khoảng cách co lại rất nhanh.'},
    {ask: 'Kéo bóng ra xa đáy rồi tới đáy chỉ trong một bước.', ok: st => st.n === 1 && Math.abs(st.path[0]) > 1 && PLAY.driver.f(st.x) < .001, say: 'Learning rate bằng 1 chia độ cong, và độ cong ở đây là 1. Đó chính là bước Newton.'},
    {ask: 'Cố tình làm bóng văng ra khỏi thung lũng.', ok: st => Math.abs(st.x) >= 5, say: 'Vượt quá 2 là mỗi bước đi xa hơn bước trước. Loss của bạn mà vọt lên như thế, hãy nghi learning rate trước.'}
  ],
  demo: [e => { e.drag('lr', 90 + .8 / 2.4 * 220, 0); K.seq(4).forEach(() => e.btn('go')); }, e => { e.drag('ball', 100, 0); e.drag('lr', 90 + 220 / 2.4, 0); e.btn('go'); }, e => { e.drag('ball', 100, 0); e.drag('lr', 310, 0); K.seq(5).forEach(() => e.btn('go')); }]
};

}

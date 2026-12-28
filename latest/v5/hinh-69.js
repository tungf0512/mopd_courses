{ const K = ANIM_V5.kit;
/* Chia phần phạt của một câu sai cho bốn token. Tổng bị bộ chấm khóa ở −4. */
PLAY.ov9blame = {
  t: 'Câu sai: ai phải chịu?',
  hook: 'Bộ chấm nói câu này sai, bốn token cùng chịu tổng $-4$. Kéo từng cột để chia phần phạt; kéo một cột thì ba cột kia tự bù. Dưới tên token là xác suất của student rồi của teacher.',
  P: [.5, .8, .01, .6], Q: [.8, .4, .0001, .9], G: [1, .2, .5, .3], H: [.6, .95, 1, .95], LO: -4.2, HI: 1.8, Y0: 122, U: 25,
  make: () => ({w: [-1, -1, -1, -1], by: 'even', test: false}),
  tween: ['w'],
  solve(w) { return this.P.reduce((s, p, i) => { const x = K.sig(Math.log(p / (1 - p)) + 2 * w[i] * (1 - p)); return s * (x * this.G[i] + (1 - x) * this.H[i]); }, 1); },
  teacher(lam) { const a = this.P.map((p, i) => 2 * (1 - p) * (this.Q[i] - p)), m = K.sum(a) / 4; return a.map(x => -1 + lam * (x - m)); },
  drag: Object.fromEntries([0, 1, 2, 3].map(i => ['w' + i, (st, x, y) => { const g = PLAY.ov9blame; let d = K.clamp((g.Y0 - y) / g.U, g.LO, g.HI) - st.w[i]; st.w.forEach((z, j) => { if (j !== i) d = K.clamp(d, 3 * (z - g.HI), 3 * (z - g.LO)); }); st.w = st.w.map((z, j) => j === i ? z + d : z - d / 3); st.by = 'hand'; }])),
  btn: [['even', 'Chia đều', st => { st.w = [-1, -1, -1, -1]; st.by = 'even'; }], ['ra2', 'Theo teacher, λ = 2', st => { st.w = PLAY.ov9blame.teacher(2); st.by = 'ra2'; }], ['ra10', 'Theo teacher, λ = 10', st => { st.w = PLAY.ov9blame.teacher(10); st.by = 'ra10'; }], ['test', st => st.test ? 'Giấu kết quả rẽ nhánh' : 'Rẽ nhánh để đo', st => { st.test = !st.test; }]],
  draw(st, h) {
    const X = i => 74 + i * 84, Y = z => this.Y0 - z * this.U, S = x => (x > .05 ? '+' : x < -.05 ? '−' : '') + K.N(Math.abs(x), 1), B = u => 90 + u * 480, now = this.solve(st.w), mark = (u, c) => K.L(B(u), 236, B(u), 258, c, {w: 2.5});
    return K.L(34, this.Y0, 380, this.Y0, 'd', {w: 1.5}) + st.w.map((z, i) => K.T(X(i), 18, 'token ' + (i + 1), {z: 13, w: 700}) + K.T(X(i), 35, `${K.N(this.P[i], 2)} → ${K.N(this.Q[i], 4)}`, {z: 12, c: 'd'}) + (st.test ? K.T(X(i), 52, this.G[i] > this.H[i] ? 'bước tốt' : 'bước hỏng', {z: 12, w: 700, c: this.G[i] > this.H[i] ? 'g' : 'r'}) : '')
      + K.R(X(i) - 12, Math.min(this.Y0, Y(z)), 24, Math.max(1, Math.abs(z) * this.U), z > 0 ? 'g' : 'r', {r: 3, o: .75}) + K.T(X(i) + 17, Y(z) + 5, S(z), {a: 'start', z: 13, w: 700}) + h('w' + i, X(i), Y(z), {c: 'o', r: 9, label: 'Điểm của token ' + (i + 1), val: S(z)})).join('')
      + K.T(8, 252, 'giải đúng', {a: 'start', z: 13, c: 'd'}) + K.R(B(0), 240, 240, 14, 's3', {r: 4}) + K.R(B(0), 240, Math.max(1, Math.min(.5, now) * 480), 14, 'b', {r: 4}) + mark(this.solve([-1, -1, -1, -1]), 't') + mark(this.solve(this.teacher(10)), 'p') + K.T(340, 252, K.pc(now), {a: 'start', w: 700, z: 14}) + K.T(200, 273, 'vạch trái: chia đều · vạch tím: teacher, λ = 10', {z: 12, c: 'd'});
  },
  say(st) { const up = st.w.filter(z => z > .05).length; return `Tổng vẫn là $${K.NM(K.sum(st.w), 1)}$. ${up ? `Có ${up} token được khen trong một câu sai. ` : ''}Trong mô hình đồ chơi này, sau khi cập nhật student giải đúng ${K.pc(this.solve(st.w))}, so với ${K.pc(this.solve([0, 0, 0, 0]))} lúc đầu.`; },
  goals: [
    {ask: 'Tự tay kéo token bị teacher hạ từ $0{,}8$ xuống $0{,}4$ tới dưới $-2{,}5$. Ba token kia đi đâu?', ok: st => st.by === 'hand' && st.w[1] < -2.5, say: 'Ba token kia nhích lên, vì tổng đã bị khóa. Phép trừ trung bình trong câu làm đúng việc này: phạt thêm người này là bớt phạt người khác.'},
    {ask: 'Làm cho hai token được khen, dù cả câu bị chấm sai.', ok: st => st.w.filter(z => z > .05).length >= 2, say: 'Residual Advantage cho phép chuyện này khi $\\lambda$ lớn: chỉ tổng được giữ, dấu của từng token thì không. OPDVR thì cấm hẳn.'},
    {ask: 'Teacher đã nhầm ở một token. Rẽ nhánh để tìm ra nó, rồi kéo tay cho tỉ lệ giải đúng vượt $32\\%$.', ok: st => st.by === 'hand' && PLAY.ov9blame.solve(st.w) > .32, say: 'Teacher thích token 4, nhưng chính nó làm hỏng câu. Tổng đúng không bảo đảm phần chia đúng: teacher nhầm ở đâu thì phần phạt lệch ở đó.'}
  ],
  demo: [e => e.drag('w1', 158, 122 + 3 * 25), e => e.btn('ra10'), e => { e.btn('even'); e.btn('test'); e.drag('w1', 158, 122 + 3 * 25); e.drag('w3', 326, 122 + 3 * 25); e.drag('w1', 158, 122 + 3 * 25); }]
};

}

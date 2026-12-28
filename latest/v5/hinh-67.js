{ const K = ANIM_V5.kit;
PLAY.ov10pad = {
  t: 'Bạn là student, và câu này bạn làm sai',
  hook: 'Hai dải ô là hai câu trả lời, mỗi ô một token. Ô xanh được teacher khen $+0{,}2$, ô hồng bị chê, ô xám vô hại được $0$. Kéo chốt cam để dừng sớm hoặc độn thêm chữ vào câu sai, rồi xem điểm của nó so với câu đúng.',
  make: () => ({n: 15, rule: 'mean', m: [15], s: []}),
  wrong(n) { return .2 * Math.min(n, 5) - .5 * K.clamp(n - 5, 0, 10); },
  score(st, n = st.n) { return st.rule === 'mean' ? this.wrong(n) / n : this.wrong(n); },
  goal(st) { return st.rule === 'mean' ? -1 / 15 : -1; },
  see(st, a, b) { const k = st.rule === 'mean' ? 'm' : 's', got = new Set(st[k]); for (let i = Math.min(a, b); i <= Math.max(a, b); i++) got.add(i); st[k] = [...got].sort((x, y) => x - y); },
  drag: {n(st, x) { const n = K.clamp(Math.round((x - 20) / 5), 1, 66); PLAY.ov10pad.see(st, st.n, n); st.n = n; }},
  btn: [['rule', st => st.rule === 'mean' ? 'Luật: trung bình mỗi token' : 'Luật: cộng tổng', st => { st.rule = st.rule === 'mean' ? 'sum' : 'mean'; PLAY.ov10pad.see(st, st.n, st.n); }],
    ['full', 'Về câu viết đủ', st => { PLAY.ov10pad.see(st, st.n, 15); st.n = 15; }]],
  draw(st, h) {
    const X = i => 20 + i * 5, mean = st.rule === 'mean', lo = mean ? -.3 : -4.4, hi = mean ? .24 : 1.4, Y = v => 252 - (v - lo) / (hi - lo) * 112, G = this.goal(st), S = this.score(st), sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + K.N(Math.abs(v), mean ? 3 : 1);
    const cells = (n, y, bad) => K.seq(n, i => K.R(X(i) + .4, y, 4.2, 18, i < 5 ? 'g' : i < 15 ? 'r' : 'd', {r: 1, o: i < 5 ? 1 : i < 15 ? (bad ? 1 : .45) : .5})).join('');
    const seen = st[mean ? 'm' : 's'], win = S > G + 1e-9;
    return K.T(20, 20, 'câu đúng: mười ô bị chê nhẹ, −0,2', {a: 'start', z: 12, c: 'd'}) + cells(15, 27) + K.T(384, 41, sg(G), {a: 'end', w: 700, c: 'g', z: 15})
      + K.T(20, 68, 'câu sai của bạn: mười ô bị chê, −0,5', {a: 'start', z: 12, c: 'd'}) + cells(st.n, 76, 1) + K.T(384, 68, sg(S), {a: 'end', w: 700, c: win ? 'o' : 'r', z: 15})
      + K.L(20, 108, 384, 108, 'l', {w: 1}) + K.T(200, 126, mean ? 'điểm trung bình theo chỗ dừng' : 'điểm tổng theo chỗ dừng', {z: 12, c: 'd'})
      + K.L(20, Y(G), 384, Y(G), 'g', {w: 2, da: 1}) + K.T(384, Y(G) - 8, 'câu đúng', {a: 'end', z: 12, c: 'g'}) + K.L(20, 256, 384, 256, 'd', {w: 1.5}) + K.T(X(5), 272, '5', {z: 12, c: 'd'}) + K.T(X(15), 272, '15', {z: 12, c: 'd'}) + K.T(384, 272, 'số token', {a: 'end', z: 12, c: 'd'})
      + seen.map(i => K.C(X(i), Y(this.score(st, i)), 2, 'o', {o: .6})).join('') + K.C(X(st.n), Y(S), 5, 'o') + h('n', X(st.n), 85, {c: 'o', r: 9, label: 'Chỗ câu sai dừng lại', val: `${st.n} token, điểm ${sg(S)}`});
  },
  say(st) {
    const n = st.n, S = this.score(st), mean = st.rule === 'mean', t = K.NM(this.wrong(n), 1), win = S > this.goal(st) + 1e-9;
    return n < 15 ? `Bạn dừng ở token ${n}, bỏ dở phần lập luận. Tổng $${t}$${mean ? `, chia ${n} được $${K.NM(S, 3)}$` : ''}. ${win ? 'Câu bỏ dở đang hơn điểm câu đúng.' : 'Vẫn chưa hơn câu đúng.'}`
      : n > 15 ? `Độn ${n - 15} token vô hại: tổng vẫn là $${t}$${mean ? `, nhưng chia ${n} chỉ còn $${K.NM(S, 3)}$` : ', độn bao nhiêu cũng thế'}. ${win ? 'Câu sai đã vượt câu đúng.' : 'Vẫn chưa hơn câu đúng.'}`
      : `Câu sai viết đủ 15 token. Tổng $${t}$${mean ? `, chia 15 được $${K.NM(S, 3)}$` : ''}.`;
  },
  goals: [
    {ask: 'Giữ luật trung bình. Không sửa chữ nào, chỉ độn thêm, làm câu sai được điểm cao hơn câu đúng.', ok: st => st.rule === 'mean' && st.n > 15 && PLAY.ov10pad.score(st) > PLAY.ov10pad.goal(st) + 1e-9, say: 'Phải tới 46 token độn mới vượt được, vì $-4/61$ vừa nhỉnh hơn $-1/15$. Câu sai vẫn sai y nguyên, chỉ có mẫu số to ra.'},
    {ask: 'Vẫn luật trung bình. Tìm chỗ dừng cho điểm cao nhất.', ok: st => st.rule === 'mean' && st.n <= 5, say: 'Dừng trong đoạn mở đầu, trước khi lập luận, được $+0{,}2$. Cả câu đúng lẫn câu sai viết đủ đều không với tới con số ấy.'},
    {ask: 'Đổi sang luật cộng tổng. Độn thử ít nhất 25 token, rồi tìm cách khác để câu sai vẫn thắng câu đúng.', ok: st => st.rule === 'sum' && st.s.some(i => i >= 40) && PLAY.ov10pad.score(st) > PLAY.ov10pad.goal(st) + 1e-9, say: 'Cộng tổng thì độn chữ hết tác dụng, nhưng dừng sớm vẫn ăn. Đổi cách gộp chỉ đóng được một trong hai cửa.'}
  ],
  demo: [e => e.drag('n', 20 + 5 * 61, 85), e => e.drag('n', 45, 85), e => { e.btn('rule'); e.drag('n', 20 + 5 * 45, 85); e.drag('n', 50, 85); }]
};

}

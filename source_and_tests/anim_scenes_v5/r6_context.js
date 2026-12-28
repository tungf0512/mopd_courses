// OV7, OV8 · ngữ cảnh của teacher. Xác suất là số đồ chơi, giống trong lab ov_self_distill.py và ov_agents.py.
const {T, R, C, L, N, NM, mix, sum, seq, stage} = K;
const F = (x, d = 2) => String(N(x, d)).replace('-', '−'), sgn = x => (x > 0 ? '+' : '') + F(x), sgm = x => (x > 0 ? '+' : '') + NM(x);

SCENE.ov7ceil = {
  t: 'Hạ trần xuống, token nào còn được kéo?',
  q: 'Teacher muốn chữ “Đầu” nhất. Khi số hạng của “Đầu” trong loss chạm trần, “Đầu” còn được kéo lên không?',
  a: v => +v.t > 1.339 ? 'Ở mức này trần còn cao hơn số hạng $1{,}34$ của “Đầu”, nên nó vẫn được kéo đủ lực $+0{,}65$.' : 'Không. Theo công thức lấy min, chạm trần rồi thì số hạng ấy là hằng số, đạo hàm bằng 0. “Đầu” chỉ còn nhích rất nhẹ do softmax chia lại xác suất.',
  ctl: [['t', 'Trần cho mỗi số hạng', [['1.5', '1,5 (không cắt ai)'], ['0.3', '0,3'], ['0.05', '0,05']]]],
  calc(v) {
    const G = [['mở câu', ['Ta', 'Đầu', 'Vậy'], [.8, .15, .05], [.1, .8, .1]], ['phép tính', ['102', '92', 'khác'], [.5, .45, .05], [.7, .25, .05]], ['dấu câu', ['.', ',', 'khác'], [.95, .04, .01], [.97, .02, .01]]], tau = +v.t;
    const term = G.map(([, , p, q]) => q.map((b, i) => b * Math.log(b / p[i]))), cut = term.map(r => r.map(x => Math.min(x, tau))), hit = term.map(r => r.map(x => x >= tau));
    const push = G.map(([, , p, q], g) => { const keep = q.map((b, i) => hit[g][i] ? 0 : b), s = sum(keep); return p.map((a, i) => keep[i] - a * s); });
    return {G, tau, term, cut, hit, push, loss: cut.map(sum), force: push.map(r => sum(r.map(Math.abs)))};
  },
  make(v) {
    const {G, tau, term, cut, hit, push, loss, force} = SCENE.ov7ceil.calc(v), X = (g, i) => 40 + g * 124 + i * 36, Y = z => 136 - z * 70;
    const frames = [G.map(g => g[2]), G.map(g => g[3]), term, cut, push].map(m => m.flat()), n = hit.flat().filter(Boolean).length, lead = force.indexOf(Math.max(...force));
    return {
      caps: [
        'Student chỉ đọc đề. Ta dừng ở ba vị trí trong câu của nó; mỗi cột là xác suất của một token.',
        'Teacher đọc thêm lời giải. “Đầu” từ 15% lên 80%, “102” từ 50% lên 70%.',
        `Mỗi token góp $q\\ln(q/p)$ vào loss. Riêng “Đầu” góp $${NM(term[0][1])}$, cả ba token của phép tính cộng lại chỉ $${NM(sum(term[1]))}$.`,
        n ? `Trần $${NM(tau)}$ cắt ${n} số hạng. Loss ở vị trí mở câu còn $${NM(loss[0])}$, ở phép tính $${NM(loss[1])}$.` : `Trần $${NM(tau)}$ cao hơn mọi số hạng nên không cắt ai.`,
        `Lực lên logit: “Đầu” $${sgm(push[0][1])}$, “102” $${sgm(push[1][0])}$. Vị trí ${G[lead][0]} đẩy mạnh nhất, tổng $${NM(force[lead])}$.`
      ],
      draw(s) {
        const u = stage(frames, s), up = s(3) * (1 - s(4)), last = s(4);
        const bar = (a, i) => {
          const z = u[a * 3 + i], H = Math.max(1.5, Math.abs(z) * 70), gone = hit[a][i], col = last > .5 ? (z >= 0 ? 'g' : 'r') : gone && s(3) > .5 ? 'o' : 'b';
          return (gone && up ? R(X(a, i) - 12, Y(term[a][i]), 24, term[a][i] * 70, 's3', {s: 'l', da: '3 3', o: up, r: 3}) : '') + R(X(a, i) - 12, z >= 0 ? Y(z) : Y(0), 24, H, col, {r: 3, o: .85})
            + T(X(a, i), z >= 0 ? Y(z) - 6 : Y(z) + 14, last > .5 ? sgn(z) : F(z), {z: 12, w: 700}) + T(X(a, i), 213, G[a][1][i], {z: 13, c: a === 0 && i === 1 ? 'o' : 't', w: a === 0 && i === 1 ? 700 : 400});
        };
        return T(16, 22, last > .5 ? 'lực đẩy lên logit' : s(2) > .5 ? 'phần góp vào loss' : s(1) > .5 ? 'xác suất của teacher' : 'xác suất của student', {a: 'start', z: 13, c: 'd'})
          + G.map((g, a) => L(X(a, 0) - 18, Y(0), X(a, 2) + 18, Y(0), 'd', {w: 1.5}) + g[1].map((_, i) => bar(a, i)).join('') + T(X(a, 1), 232, g[0], {z: 13, c: 'd'}) + T(X(a, 1), 251, 'tổng lực ' + N(force[a]), {z: 13, w: 700, c: a === lead ? 'g' : 'd', o: last})).join('')
          + (up ? L(12, Y(tau), 388, Y(tau), 'o', {w: 2, da: '6 4', o: up}) + T(388, 22, 'trần ' + N(tau), {z: 13, w: 700, c: 'o', a: 'end', o: up}) : '');
      }
    };
  }
};

SCENE.ov8pull = {
  t: 'Bốn lượt, và những đoạn suy nghĩ kéo teacher đi',
  q: 'Ở lượt 2 và lượt 4, student phạm đúng một lỗi: mở lại ngăn kéo trống. Teacher chấm lượt 4 thế nào so với lượt 2?',
  a: v => v.m === 's' || +v.k === 0 ? 'Y như lượt 2, đều $-2{,}48$. Teacher chỉ dựa vào việc đã xảy ra nên không bị kéo.' : 'Nhẹ hơn. Mỗi đoạn suy nghĩ cũ kéo teacher thêm một chút về phía student, và tới lượt 4 đã có ba đoạn.',
  ctl: [['m', 'Teacher đọc', [['h', 'đủ lịch sử'], ['s', 'giấu suy nghĩ cũ']]], ['k', 'Mỗi đoạn suy nghĩ kéo', [['0.3', '30%'], ['0.1', '10%'], ['0', '0%']]]],
  calc(v) {
    const A = ['mở ngăn kéo', 'mở lại', 'vào bếp', 'mở lại'], p = [.5, .6, .2, .6], clean = [.4, .05, .5, .05], k = +v.k, lam = seq(4, i => v.m === 's' ? 0 : Math.min(1, k * i));
    const q = seq(4, i => (1 - lam[i]) * clean[i] + lam[i] * p[i]), log = (x, i) => Math.log(x / p[i]);
    return {A, p, clean, k, lam, q, score: q.map(log), pure: clean.map(log)};
  },
  make(v) {
    const {A, p, clean, lam, q, score, pure} = SCENE.ov8pull.calc(v), X = i => 58 + i * 95, Y0 = 130, H = 104, S0 = 164, S = 20;
    return {
      caps: [
        'Màu xanh dương là xác suất student chọn hành động nó đã làm. Chưa lượt nào được chấm.',
        ...seq(4, i => `Lượt ${i + 1}: ${lam[i] ? `teacher đã đọc ${i} đoạn suy nghĩ cũ, bị kéo từ $${NM(clean[i])}$ tới $${NM(q[i], 3)}$` : `teacher cho hành động này $${NM(q[i])}$`}. Điểm $${sgm(score[i])}$.`),
        `Cộng bốn lượt được $${NM(sum(score))}$. Teacher không bị kéo sẽ cho $${NM(sum(pure))}$.`
      ],
      draw(s) {
        const col = (a, i) => {
          const u = s(i + 1), t = mix(clean[i], q[i], u), z = score[i] * u;
          return T(X(i), 22, 'lượt ' + (i + 1), {z: 13, c: 'd'}) + T(X(i), 40, a, {z: 13, w: 700, c: i === 1 || i === 3 ? 'r' : 't'})
            + R(X(i) - 30, Y0 - p[i] * H, 26, p[i] * H, 'b', {r: 3, o: .85}) + T(X(i) - 17, Y0 - p[i] * H - 5, N(p[i]), {z: 12})
            + (u ? R(X(i) + 4, Y0 - t * H, 26, t * H, 'o', {r: 3, o: .3 + .6 * u}) + T(X(i) + 17, Y0 - t * H - 5, N(t, 3), {z: 12, c: 'o', w: 700, o: u}) : '')
            + (v.m === 'h' ? seq(i, j => C(X(i) - 6 * (i - 1) + j * 12, Y0 + 10, 4, 'p', {o: u})).join('') : '')
            + (u ? R(X(i) - 14, z < 0 ? S0 : S0 - z * S, 28, Math.max(1.5, Math.abs(z) * S), z < 0 ? 'r' : 'g', {r: 3, o: .85}) + T(X(i), z < 0 ? S0 - z * S + 16 : S0 + 17, sgn(z), {z: 13, w: 700, c: z < 0 ? 'r' : 'g', o: u}) : '');
        };
        return L(16, Y0, 388, Y0, 'd', {w: 1.5}) + L(16, S0, 388, S0, 'l', {w: 1.5}) + A.map(col).join('')
          + T(16, 253, 'xanh: student · cam: teacher', {z: 12, c: 'd', a: 'start'})
          + (s(5) ? T(388, 253, 'cộng lại ' + F(sum(score)), {z: 14, w: 700, c: 'r', a: 'end', o: s(5)}) : v.m === 'h' ? T(388, 253, 'chấm tím: suy nghĩ cũ', {z: 12, c: 'p', a: 'end'}) : '');
      }
    };
  }
};

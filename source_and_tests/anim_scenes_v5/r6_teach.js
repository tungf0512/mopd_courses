const {T, R, N, NM, mix, sum, seq, clamp} = K;

/* OV5: ba vị trí, hai phân phối trên sáu token. Đếm ứng viên chung khác với cộng xác suất chung. */
SCENE.ov5fit = {
  t: 'Chung mấy ứng viên, chung bao nhiêu xác suất?',
  q: 'Ở vị trí 3, student và teacher chỉ chung 1 trong 3 ứng viên hàng đầu, ít nhất trong ba vị trí. Nếu cộng xác suất nằm trên ứng viên chung thì chỗ nào thấp nhất?',
  a: v => +v.x > .551 ? 'Vị trí 2. Nó chung hai ứng viên, nhưng mỗi bên chỉ đặt $0{,}55$ xác suất vào hai ứng viên ấy.' : +v.x < .549 ? `Vị trí 3. Ở đây token A chỉ còn giữ $${NM(+v.x)}$ xác suất mỗi bên, thấp hơn $0{,}55$ của vị trí 2.` : 'Vị trí 2, và vị trí 3 cũng thấp y như vậy: phần chung đều giữ $0{,}55$ xác suất.',
  ctl: [['x', 'Xác suất của A ở vị trí 3', [['0.9', '0,9'], ['0.4', '0,4']]]],
  calc(v) {
    const x = clamp(+v.x, .4, .95), r = 1 - x, tail = [.5, .3, .1, .06, .04].map(z => z * r);
    const S = [[.5, .3, .1, .05, .03, .02], [.4, .3, .15, .1, .03, .02], [x, ...tail]], Q = [[.8, .12, .05, .01, .01, .01], [.3, .05, .25, .35, .03, .02], [x, ...[...tail].reverse()]];
    const top = p => seq(6, i => i).sort((a, b) => p[b] - p[a]).slice(0, 3), H = p => -sum(p.map(z => z * Math.log(z)));
    const rows = S.map((p, t) => { const a = top(p), b = top(Q[t]), both = a.filter(i => b.includes(i)); return {a, b, both, ps: sum(both.map(i => p[i])), pq: sum(both.map(i => Q[t][i])), gap: Math.abs(H(p) - H(Q[t]))}; });
    const m = Math.min(...rows.map(r => r.ps)), low = rows.map(r => r.ps < m + 1e-6);
    const mean = f => sum(rows.map(f)) / 3;
    return {x, S, Q, rows, low, caps: ['Ba tiền tố do student viết. Ở mỗi chỗ, hai bên cho xác suất trên sáu token từ A đến F.',
      'Mỗi bên khoanh ba token mình thích nhất.',
      `Ứng viên chung: ${rows.map(z => z.both.length + '/3').join(', ')}. Trung bình độ trùng là $${NM(mean(z => z.both.length / 3), 3)}$.`,
      `Cộng xác suất trên phần chung, phía student: $${rows.map(z => NM(z.ps)).join('$, $')}$. Thấp nhất ở vị trí ${low[1] && low[2] ? '2 và 3' : low[2] ? 3 : 2}.`,
      `Khoảng cách entropy: $${rows.map(z => NM(z.gap)).join('$, $')}$. Vị trí 1 trùng trọn vẹn mà lại khác nhau nhiều nhất về độ chắc chắn.`]};
  },
  make(v) {
    const {S, Q, rows, low, caps} = SCENE.ov5fit.calc(v), X = t => 70 + t * 130, Y = i => 34 + i * 22, U = 44;
    return {caps, draw(s) {
      return rows.map((r, t) => {
        const x = X(t);
        return T(x, 20, 'vị trí ' + (t + 1), {z: 13, w: 700}) + seq(6, i => {
          const both = r.both.includes(i), g = both ? s(2) : 0, y = Y(i), dim = both ? 1 : mix(1, .35, s(2));
          const bar = (p, side, on) => { const w = Math.max(1.5, p * U); return (on && s(1) ? R(side < 0 ? x - 11 - U - 2 : x + 9, y - 2, U + 4, 18, 's3', {r: 3, s: g > .5 ? 'g' : side < 0 ? 'b' : 'o', sw: 1.5, o: s(1) * (both ? 1 : mix(1, .55, s(2)))}) : '') + R(side < 0 ? x - 11 - w : x + 11, y, w, 14, side < 0 ? 'b' : 'o', {r: 2, o: dim}); };
          return (g ? R(x - 9, y - 2, 18, 18, 'g', {r: 4, o: .35 * g}) : '') + T(x, y + 12, 'ABCDEF'[i], {z: 13, w: g > .5 ? 700 : 400}) + bar(S[t][i], -1, r.a.includes(i)) + bar(Q[t][i], 1, r.b.includes(i));
        }).join('')
          + T(x, 184, 'chung ' + r.both.length + '/3', {z: 14, w: 700, c: 'g', o: s(2)})
          + T(x, 206, N(r.ps) + ' · ' + N(r.pq), {z: 14, w: 700, c: low[t] ? 'r' : 't', o: s(3)})
          + T(x, 228, 'cách ' + N(r.gap), {z: 13, w: t ? 400 : 700, c: t ? 'd' : 'p', o: s(4)});
      }).join('')
        + T(200, 252, s(4) ? 'hàng dưới cùng: khoảng cách entropy' : s(3) ? 'xác suất chung: của student · của teacher' : s(1) ? 'có khung: thuộc ba token hàng đầu của bên ấy' : 'xanh dương: student · cam: teacher', {z: 12, c: 'd'});
    }};
  }
};

/* OV6: bốn checkpoint của một lần chạy, mười hai bài. Gọi ai dạy trước? */
SCENE.ov6pool = {
  t: 'Bốn checkpoint cũ, gọi ai dạy trước?',
  q: 'Student là C3, checkpoint giỏi nhất, giải được 8 trên 12 bài. Nên gọi checkpoint nào dạy trước?',
  a: v => v.m === 'cov' ? 'C1. Nó kém điểm nhất, nhưng giải được ba trong bốn bài mà student còn thiếu.' : 'C1. Luật theo điểm lại gọi C2, và C2 chỉ thêm được một bài student chưa biết.',
  ctl: [['m', 'Luật gọi thầy', [['cov', 'theo phần bù'], ['acc', 'theo điểm cao']]]],
  Q: [[1, 2, 3, 9, 10, 11], [1, 2, 3, 4, 5, 8, 9], [1, 2, 3, 4, 5, 6, 7, 8], [1, 2, 4, 5, 6, 7, 12]],
  /* Sau vòng một student học được những bài trong got; đó là giả định của ví dụ. */
  calc(v) {
    const Q = SCENE.ov6pool.Q, all = seq(12, i => i + 1), cov = v.m === 'cov', P0 = Q[2], pick = g => g.indexOf(Math.max(...g));
    const gain = (P, w) => Q.map(q => sum(q.filter(x => !P.includes(x)).map(x => w[x] ?? 1))), g1 = gain(P0, {}), first = cov ? pick(g1) : pick(Q.map((q, i) => i === 2 ? -1 : q.length));
    const got = cov ? [9, 10] : [9], P1 = [...P0, ...got], w = Object.fromEntries(all.filter(x => !P1.includes(x)).map(x => [x, Q[first].includes(x) ? 1 : 1.5])), g2 = gain(P1, cov ? w : {}), second = cov ? pick(g2) : first, union = all.filter(x => Q.some(q => q.includes(x)));
    return {Q, cov, P0, P1, g1, g2, first, second, got, w, union, caps: ['Bốn checkpoint của cùng một lần chạy, xếp theo thời gian. Mỗi ô được tô là một bài giải được. C3 điểm cao nhất nên thành student.',
      `Gộp mọi thời điểm lại: ${union.length} trên 12 bài từng có checkpoint giải được. Riêng C3 chỉ có ${P0.length}.`,
      'Student còn thiếu bốn bài: 9, 10, 11 và 12.',
      cov ? `Đếm bài bù được: C1 có ${g1[0]}, C2 có ${g1[1]}, C4 có ${g1[3]}. Gọi C1, dù nó chỉ giải được 6 bài.` : `Theo điểm thì C2 và C4 cùng 7 bài, lấy bản đứng trước là C2. Nó chỉ bù được ${g1[1]} bài.`,
      cov ? 'Giả sử student học được bài 9 và 10. C1 không giải được bài 12 nên trọng số bài ấy lên $1{,}5$, và C4 được gọi tiếp.' : 'Giả sử student học được bài 9. Theo điểm thì vẫn gọi C2, mà C2 không còn gì để bù.']};
  },
  make(v) {
    const {Q, cov, P0, P1, g1, g2, first, second, got, w, union, caps} = SCENE.ov6pool.calc(v), X = x => 66 + (x - 1) * 22.5, Y = i => 30 + i * 30;
    return {caps, draw(s) {
      const late = s(4) > .5, now = late ? P1 : P0, called = late ? second : first, g = late ? g2 : g1, miss = x => !now.includes(x);
      return seq(12, i => T(X(i + 1) + 10, 19, i + 1, {z: 12, c: 'd'})).join('') + (s(3) ? R(4, Y(called) - 5, 392, 30, 's3', {r: 7, s: 'g', sw: 2.5, o: s(3)}) : '')
        + (s(2) ? [9, 10, 11, 12].map(x => R(X(x) - 1.25, 25, 22.5, 193, 'r', {r: 4, o: (miss(x) ? .16 : .04) * s(2)})).join('') : '')
        + Q.map((q, i) => T(12, Y(i) + 15, 'C' + (i + 1), {a: 'start', z: 14, w: 700, c: i === 2 ? 'b' : 't'}) + seq(12, j => { const x = j + 1, y = q.includes(x), help = y && i !== 2 && miss(x) && s(3) > .5; return R(X(x), Y(i), 20, 20, y ? help ? 'g' : i === 2 ? 'b' : 'd' : 's2', {r: 3, s: y ? undefined : 'l', o: y && !help ? .7 : 1}); }).join('')
          + (s(3) && i !== 2 ? T(386, Y(i) + 15, '+' + N(g[i], 1), {a: 'end', z: 14, w: 700, c: g[i] ? 'g' : 'd', o: s(3)}) : T(386, Y(i) + 15, q.length + ' bài', {a: 'end', z: 13, c: 'd'}))).join('')
        + T(12, 169, 'hợp', {a: 'start', z: 13, c: 'p', o: s(1)}) + union.map((x, i) => R(X(x), 154, 20, 20, 'p', {r: 3, o: clamp(s(1) * 13 - i, 0, 1) * .85})).join('') + T(386, 169, union.length + ' bài', {a: 'end', z: 13, c: 'p', w: 700, o: s(1)})
        + T(8, 207, 'student', {a: 'start', z: 13, c: 'b', o: s(2)}) + (s(2) ? seq(12, j => { const x = j + 1, add = got.includes(x) && late, y = P0.includes(x) || add; return R(X(x), 192, 20, 20, y ? add ? 'g' : 'b' : 's2', {r: 3, s: y ? undefined : 'l', o: s(2)}); }).join('') : '')
        + (late && cov ? [11, 12].map(x => T(X(x) + 10, 207, N(w[x], 1), {z: 12, w: 700})).join('') : '') + T(386, 207, now.length + ' bài', {a: 'end', z: 13, c: 'b', w: 700, o: s(2)})
        + T(200, 244, s(3) ? 'bên phải: phần bù cho student' + (late && cov ? ', đã nhân trọng số' : '') : 'mỗi cột là một bài, mỗi hàng là một checkpoint', {z: 12, c: 'd'});
    }};
  }
};

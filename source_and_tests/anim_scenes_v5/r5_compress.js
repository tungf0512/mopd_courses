/* Nén mô hình: một ngoại lai kéo giãn thang chia, thung lũng sai số đầu ra của GPTQ, điểm Wanda. */
const {T, R, C, L, P, N, NM, sum, seq, mix} = K;

SCENE.qz1stretch = {
  t: 'Một con số làm hỏng năm con số khác',
  q: 'Đổi trọng số đầu từ 0,70 thành 2,80, vẫn 4 bit và chung một thang chia. Năm trọng số còn lại rơi vào mấy vạch khác nhau?',
  a: v => v.m === 'a' ? 'Khi chưa có ngoại lai, năm trọng số ấy dùng bốn vạch. Hãy bật ngoại lai lên để thấy chỉ còn ba.' : v.m === 'b' ? 'Ba vạch: −1, 0 và 1. Chúng không đổi giá trị, chỉ là các vạch đã giãn ra gấp bốn.' : 'Chung một thang thì chỉ còn ba vạch. Tách riêng thang cho ba số dưới, chúng lại nằm sát vạch của mình.',
  ctl: [['m', 'Sáu trọng số', [['a', 'không có ngoại lai'], ['b', 'ngoại lai 2,80, chung thang'], ['c', 'ngoại lai 2,80, hai thang']]]],
  make(v) {
    const w = [v.m === 'a' ? .7 : 2.8, -.33, .18, -.06, .56, .22], groups = v.m === 'c' ? [[0, 1, 2], [3, 4, 5]] : [[0, 1, 2, 3, 4, 5]];
    const step = []; groups.forEach(g => { const d = Math.max(...g.map(i => Math.abs(w[i]))) / 7; g.forEach(i => { step[i] = d; }); });
    const back = w.map((x, i) => step[i] * Math.floor(x / step[i] + .5)), mse = sum(w.map((x, i) => (x - back[i]) ** 2)) / 6;
    const X = x => 78 + (x + .5) * 90, Y = i => 52 + i * 27, ds = groups.map(g => step[g[0]]), used = new Set(w.map((x, i) => Math.round(back[i] / step[i])).slice(1)).size;
    return {
      caps: [
        `Sáu trọng số, số lớn nhất là $${NM(w[0], 2)}$. Mỗi hàng là một số trên cùng trục.`,
        ds.length > 1 ? `Hai thang riêng: ba hàng trên có $\\Delta=${NM(ds[0], 2)}$, ba hàng dưới có $\\Delta=${NM(ds[1], 2)}$.` : `Vạch thứ 7 phải chạm số lớn nhất, nên $\\Delta=${NM(w[0], 2)}/7=${NM(ds[0], 2)}$.`,
        ds.length > 1 ? 'Mỗi số nhảy về vạch gần nhất của nhóm mình.' : `Mỗi số nhảy về vạch gần nhất. Năm số dưới dùng ${used} vạch khác nhau.`,
        `Sai số bình phương trung bình là $${NM(mse, 5)}$. Đoạn hồng là phần bị mất của từng số.`
      ],
      draw(s) {
        let o = T(200, 22, 'vạch đứng: chỗ duy nhất được phép đứng', {z: 13, c: 'd', o: s(1)});
        groups.forEach(g => { const d = step[g[0]], y0 = Y(g[0]) - 12, y1 = Y(g.at(-1)) + 12; for (let k = -7; k <= 7; k++) { const x = k * d; if (x >= -.5 && x <= 2.95) o += L(X(x), y0, X(x), y1, k ? 'b' : 't', {w: k ? 1 : 2, o: s(1) * (k ? .55 : .8)}); } });
        w.forEach((x, i) => {
          const p = mix(x, back[i], s(2));
          o += T(28, Y(i) + 5, N(x, 2), {z: 13, w: 700, c: i || v.m === 'a' ? 't' : 'o'}) + (s(3) > 0 ? L(X(x), Y(i), X(mix(x, back[i], s(3))), Y(i), 'r', {w: 5, o: .8}) : '') + C(X(x), Y(i), 4, 'd', {o: .5}) + C(X(p), Y(i), 6, i || v.m === 'a' ? 'b' : 'o');
        });
        return o + T(200, 226, ds.length > 1 ? `Δ = ${N(ds[0], 2)} và ${N(ds[1], 2)}` : `Δ = ${N(ds[0], 2)}`, {w: 700, c: 'b', o: s(1)}) + T(200, 249, `sai số trung bình ${N(mse, 5)}`, {w: 700, c: 'r', o: s(3)});
      }
    };
  }
};

SCENE.qz2valley = {
  t: 'Điểm gần nhất chưa phải điểm tốt nhất',
  q: 'Trọng số thật là (1,4; 2,4), phải đưa về một điểm nguyên. Điểm nào làm đầu ra của lớp lệch ít nhất trên hai mẫu của bài?',
  a: 'Điểm (1; 3). Nó xa hơn trên giấy nhưng nằm dọc theo đáy thung lũng, nơi hai lỗi làm tròn bù nhau. Sai số đầu ra là 0,08, so với 2,08 của (1; 2).',
  ctl: [['m', 'Cách làm tròn', [['g', 'GPTQ: tròn một số rồi bù'], ['n', 'mỗi số về vạch gần nhất']]]],
  make(v) {
    const w = [1.4, 2.4], H = [[5, 3], [3, 2]], err = p => { const a = w[0] - p[0], b = w[1] - p[1]; return H[0][0] * a * a + 2 * H[0][1] * a * b + H[1][1] * b * b; };
    const grid = [[1, 2], [2, 2], [1, 3], [2, 3]], X = x => 40 + (x - .4) * 100, Y = y => 222 - (y - 1.45) * 98, inside = p => p[0] >= .45 && p[0] <= 2.5 && p[1] >= 1.5 && p[1] <= 3.4;
    const th = Math.atan2(2 * H[0][1], H[0][0] - H[1][1]) / 2, c = Math.cos(th), q = Math.sin(th), l1 = 3.5 + Math.sqrt(11.25), l2 = 3.5 - Math.sqrt(11.25);
    const ring = level => { const runs = [[]]; seq(241, i => { const t = i / 240 * 2 * Math.PI, a = Math.sqrt(level / l1) * Math.cos(t), b = Math.sqrt(level / l2) * Math.sin(t), p = [w[0] + a * c - b * q, w[1] + a * q + b * c]; if (inside(p)) runs.at(-1).push([X(p[0]), Y(p[1])]); else if (runs.at(-1).length) runs.push([]); }); return runs.filter(r => r.length > 1); };
    const rings = [.08, .68, 2.08].map(ring), shift = (w[0] - 1) * H[0][1] / H[1][1], mid = [1, w[1] + (v.m === 'g' ? shift : 0)], end = [1, Math.floor(mid[1] + .5)];
    return {
      caps: [
        'Chấm cam là trọng số thật. Bốn chấm xám là bốn điểm nguyên quanh nó.',
        'Mỗi đường cong nối những điểm có cùng sai số đầu ra $d^\\top Hd$. Chúng dẹt vì hai đầu vào gần cùng hướng.',
        `Làm tròn số thứ nhất: $1{,}4$ thành $1$. Lúc này sai số là $${NM(err([1, 2.4]), 2)}$.`,
        v.m === 'g' ? `GPTQ dịch số thứ hai thêm $${NM(shift, 1)}$, từ $2{,}4$ lên $${NM(mid[1], 1)}$, để về lại đáy thung lũng.` : 'Số thứ hai được làm tròn một mình, không ai báo cho nó biết số thứ nhất vừa bị hụt.',
        `Dừng ở $(1;\\,${end[1]})$, sai số đầu ra $${NM(err(end), 2)}$.`
      ],
      draw(s) {
        const p1 = [mix(w[0], 1, s(2)), w[1]], now = [p1[0], mix(mix(w[1], mid[1], s(3)), end[1], s(4))];
        let o = L(40, 226, 250, 226, 'd', {w: 1.5}) + L(40, 226, 40, 30, 'd', {w: 1.5}) + T(145, 253, 'trọng số thứ nhất', {z: 13, c: 'd'}) + [1, 2].map(k => T(X(k), 238, k, {z: 12, c: 'd'})).join('') + [2, 3].map(k => T(28, Y(k) + 4, k, {z: 12, c: 'd'})).join('') + T(12, 18, 'trọng số thứ hai', {z: 13, c: 'd', a: 'start'});
        rings.forEach((r, i) => r.forEach(run => { o += P(run, i ? 'b' : 'g', {w: i ? 1.8 : 3, o: s(1) * (i ? .6 : 1)}); }));
        grid.forEach(p => { o += C(X(p[0]), Y(p[1]), 6, 'd', {o: .6}); });
        o += (s(2) > 0 ? L(X(w[0]), Y(w[1]), X(p1[0]), Y(p1[1]), 'o', {w: 2.5, da: '4 3'}) : '') + (s(3) > 0 ? L(X(1), Y(w[1]), X(1), Y(now[1]), 'p', {w: 2.5, da: '4 3'}) : '') + C(X(w[0]), Y(w[1]), 5, 'o', {o: .45}) + C(X(now[0]), Y(now[1]), 8, 'o');
        o += T(268, 50, 'điểm', {z: 13, c: 'd', a: 'start'}) + T(388, 50, 'sai số', {z: 13, c: 'd', a: 'end'});
        grid.forEach((p, i) => { const hit = s(4) > .9 && p[0] === end[0] && p[1] === end[1], y = 78 + i * 30; o += (hit ? R(260, y - 19, 134, 27, 'o', {o: .18, r: 6}) : '') + T(268, y, `(${p[0]}; ${p[1]})`, {a: 'start', w: hit ? 700 : 400}) + T(388, y, N(err(p), 2), {a: 'end', w: 700, c: err(p) < .1 ? 'g' : 't', o: s(1)}); });
        return o + T(327, 212, 'chấm cam đang có', {z: 13, c: 'd'}) + T(327, 234, `sai số ${N(err(now), 2)}`, {w: 700, c: 'o'});
      }
    };
  }
};

SCENE.qz3wanda = {
  t: 'Bỏ số nhỏ nhất, hay bỏ số ít việc nhất?',
  q: 'Phải bỏ hai trong bốn trọng số 0,9; −0,5; 0,3; 0,1. Chuẩn đầu vào của chúng là 0,2; 1; 2; 8. Có nên giữ 0,9 không?',
  a: v => v.m === 'w' ? 'Không. Đầu vào của nó gần như im lặng, nên bỏ nó chỉ làm đầu ra lệch 0,18. Bỏ số 0,1 thì lệch tới 0,80.' : 'Không, dù cách này lại giữ nó. Giữ 0,9 và bỏ 0,1 làm sai số đầu ra lên 1,00. Chuyển sang Wanda thì còn 0,28.',
  ctl: [['m', 'Chấm điểm bằng', [['w', 'Wanda: độ lớn × đầu vào'], ['a', 'chỉ độ lớn']]]],
  make(v) {
    const w = [.9, -.5, .3, .1], n = [.2, 1, 2, 8], hit = w.map((x, i) => Math.abs(x) * n[i]), score = v.m === 'w' ? hit : w.map(Math.abs);
    const cut = [0, 1, 2, 3].sort((a, b) => score[a] - score[b]).slice(0, 2), err = sum(cut.map(i => hit[i] ** 2)), Y = i => 66 + i * 38, names = cut.slice().sort().map(i => '$' + NM(w[i], 1) + '$').join(' và ');
    return {
      caps: [
        'Bốn trọng số. Cột xanh là độ lớn của từng số.',
        'Cột tím là chuẩn của đầu vào đi qua mỗi trọng số, đo trên câu mẫu.',
        `Nhân hai cột được cột cam: phần mỗi trọng số góp vào đầu ra. Số $${NM(.9, 1)}$ chỉ góp $${NM(hit[0], 2)}$.`,
        `${v.m === 'w' ? 'Bỏ hai số có tích nhỏ nhất' : 'Bỏ hai số có độ lớn nhỏ nhất'}: ${names}.`,
        `Sai số đầu ra bình phương là $${NM(err, 2)}$, tổng bình phương hai cột cam bị bỏ.`
      ],
      draw(s) {
        let o = T(100, 30, 'độ lớn', {z: 13, c: 'b'}) + T(212, 30, 'đầu vào', {z: 13, c: 'p', o: s(1)}) + T(325, 30, 'góp vào đầu ra', {z: 13, c: 'o', o: s(2)});
        w.forEach((x, i) => {
          const y = Y(i), off = cut.includes(i) ? 1 - .72 * s(3) : 1;
          o += T(28, y + 5, N(x, 1), {w: 700, o: off}) + R(56, y - 9, 80 * Math.abs(x), 18, 'b', {r: 3, o: off}) + R(168, y - 9, 8.5 * n[i] * s(1), 18, 'p', {r: 3, o: off}) + T(172 + 8.5 * n[i], y + 5, N(n[i], 1), {z: 13, a: 'start', o: off * s(1)});
          o += R(280, y - 9, 85 * hit[i] * s(2), 18, 'o', {r: 3, o: off}) + T(286 + 85 * hit[i], y + 5, N(hit[i], 2), {z: 13, a: 'start', w: 700, o: off * s(2)});
          if (cut.includes(i) && s(3) > 0) o += L(8, y, 8 + 134 * s(3), y, 'r', {w: 2.5});
        });
        return o + T(200, 240, `sai số đầu ra bình phương: ${N(err, 2)}`, {w: 700, c: 'r', o: s(4)});
      }
    };
  }
};

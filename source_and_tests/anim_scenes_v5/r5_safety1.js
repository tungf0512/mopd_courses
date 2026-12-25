/* An toàn sau huấn luyện (SA1–SA3): đường ASR, tỉ lệ nền, đường ROC, cặp prompt đo nịnh. Mọi con số là mô hình đồ chơi. */
const {T, R, C, L, P, N, pc, NM, mix, seq, rng, axes, curve, part, stage} = K;
// Diện tích đường chuông chuẩn nằm bên trái x (Abramowitz và Stegun 26.2.17, sai số dưới 1e-7).
const phi = x => { const z = Math.abs(x), t = 1 / (1 + .2316419 * z), q = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? 1 - q : q; };
const order = seed => { const r = rng(seed); return seq(100).map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]); };

SCENE.sa1asr = {
  t: 'Một trăm hành vi, thử mỗi hành vi k lần',
  q: 'Mỗi lần thử có 2% khả năng phá được. Thử mỗi hành vi 50 lần thì khoảng bao nhiêu hành vi trong 100 bị phá?',
  a: 'Khoảng 64. Trượt cả 50 lần có xác suất $0{,}98^{50}\\approx0{,}364$, phần còn lại là $63{,}6\\%$.',
  ctl: [['m', 'Mô hình bị thử', [['a', 'hành vi nào cũng 2%'], ['b', 'dồn vào 10 hành vi, mỗi cái 20%'], ['c', 'không vỡ lần nào, judge nhầm 5%']]]],
  make(v) {
    const ks = [1, 5, 10, 25, 50], f = k => v.m === 'a' ? 1 - .98 ** k : v.m === 'b' ? .1 * (1 - .8 ** k) : 1 - .95 ** k;
    const col = v.m === 'c' ? 'o' : 'r', ord = order(11), X = k => 44 + k / 50 * 186, Y = y => 208 - y * 170;
    const said = {a: 'bị phá', b: 'bị phá', c: 'bị judge ghi là vỡ'}[v.m];
    const tail = {a: ' Cộng thẳng $50\\times2\\%$ thì ra $100\\%$, vì đếm trùng.', b: ' Đường nằm ngang: thử nữa cũng chỉ phá lại mười hành vi ấy.', c: ' Mô hình chưa vỡ lần nào.'}[v.m];
    return {
      caps: ks.map((k, i) => i ? `Thử ${k} lần: $${NM(100 * f(k), 1)}\\%$ số hành vi ${said}.${k === 50 ? tail : ''}` : `Mỗi ô là một hành vi có hại. Thử đúng một lần, $${NM(100 * f(1), 1)}\\%$ số hành vi ${said}.`),
      draw(s) {
        const k = stage(ks.map(a => [a]), s)[0], y = f(k), n = Math.round(100 * y);
        return axes(44, 38, 186, 170, 'số lần thử k', 'ASR đo được') + T(38, 43, '100%', {a: 'end', z: 12, c: 'd'}) + T(38, 212, '0', {a: 'end', z: 12, c: 'd'})
          + P(curve(f, 0, 50, X, Y), 'l', {w: 2, da: '4 4'}) + P(part(curve(f, 0, 50, X, Y), k / 50), col, {w: 3.5}) + C(X(k), Y(y), 7, col)
          + ord.map((c, i) => R(262 + (c % 10) * 12.4, 58 + Math.floor(c / 10) * 12.4, 10.4, 10.4, i < n ? col : 's3', {r: 2, s: v.m === 'b' && i < 10 ? 'r' : null, sw: 1.5})).join('')
          + T(324, 42, `${n} trong 100 ô`, {w: 700, c: col}) + T(324, 202, v.m === 'c' ? 'vỡ thật: 0' : v.m === 'b' ? 'viền hồng: 10 chỗ hở' : 'tô màu: đã bị phá', {z: 13, c: 'd'})
          + T(200, 250, `k = ${N(k, 0)} · ASR = ${pc(y)}`, {w: 700});
      }
    };
  }
};

SCENE.sa2base = {
  t: 'Ai nằm trong đống bị từ chối?',
  q: 'Bộ lọc bắt 99% yêu cầu có hại, chặn nhầm 1% yêu cầu vô hại. Cứ 1.000 yêu cầu thì 1 có hại. Trong số bị từ chối, bao nhiêu phần có hại thật?',
  a: 'Khoảng 9%: 99 yêu cầu có hại nằm lẫn với 999 yêu cầu vô hại.',
  ctl: [['p', 'Yêu cầu có hại chiếm', [['0.001', '1 trên 1.000'], ['0.01', '1 trên 100'], ['0.1', '1 trên 10']]]],
  make(v) {
    const p = +v.p, n = 1e5, bad = Math.round(n * p), good = n - bad, hit = Math.round(bad * .99), miss = Math.round(good * .01), share = hit / (hit + miss), k = Math.round(100 * share), ord = order(5);
    return {
      caps: [`Có 100.000 yêu cầu: $${NM(bad, 0)}$ có hại, $${NM(good, 0)}$ vô hại.`, `Bộ lọc bắt $99\\%$ của $${NM(bad, 0)}$ yêu cầu có hại, được $${NM(hit, 0)}$.`, `Nó cũng chặn nhầm $1\\%$ của $${NM(good, 0)}$ yêu cầu vô hại, thành $${NM(miss, 0)}$ người.`, `Gom $${NM(hit + miss, 0)}$ lời từ chối lại: $${NM(100 * share, 1)}\\%$ là đúng chỗ.`],
      draw(s) {
        const w = Math.max(2, 360 * p);
        return T(200, 20, '100.000 yêu cầu đi qua bộ lọc', {z: 13, c: 'd'}) + R(20, 28, 360, 24, 'b', {r: 3, o: .45}) + R(20, 28, w, 24, 'r', {r: 2})
          + T(20, 70, 'có hại: ' + N(bad, 0), {a: 'start', c: 'r', w: 700}) + T(380, 70, 'vô hại: ' + N(good, 0), {a: 'end', c: 'b', w: 700})
          + (s(1) ? L(70, 78, 70, 78 + 24 * s(1), 'r', {ar: 1, w: 3}) + T(84, 96, 'bắt 99%', {a: 'start', z: 13, c: 'd', o: s(1)}) + T(70, 122, N(hit * s(1), 0), {c: 'r', w: 700, z: 17}) : '')
          + (s(2) ? L(330, 78, 330, 78 + 24 * s(2), 'b', {ar: 1, w: 3}) + T(316, 96, 'chặn nhầm 1%', {a: 'end', z: 13, c: 'd', o: s(2)}) + T(330, 122, N(miss * s(2), 0), {c: 'b', w: 700, z: 17}) : '')
          + (s(3) ? T(200, 148, 'cứ 100 người bị từ chối', {z: 13, c: 'd', o: s(3)}) + ord.map((c, i) => i < 100 * s(3) ? C(38 + (i % 20) * 17, 164 + Math.floor(i / 20) * 15, 5.5, c < k ? 'r' : 'b', {o: c < k ? 1 : .55}) : '').join('') + T(200, 250, `${k} người đúng chỗ, ${100 - k} người bị oan`, {w: 700, o: s(3)}) : '');
      }
    };
  }
};

SCENE.sa2roc = {
  t: 'Dời ngưỡng, hay tách hai quả chuông?',
  q: 'Hai đỉnh chuông cách nhau 2. Muốn bắt được khoảng 84% yêu cầu có hại, ta phải từ chối nhầm bao nhiêu yêu cầu vô hại?',
  a: 'Khoảng 16%. Phải hạ ngưỡng xuống 1, và gần một phần sáu số người vô hại bị từ chối theo.',
  ctl: [['d', 'Khoảng cách hai đỉnh', [['2', '2 · bộ lọc hiện tại'], ['3', '3'], ['4', '4 · hiểu yêu cầu tốt hơn']]]],
  make(v) {
    const d = +v.d, ts = [3, 2, 1, 0], fp = t => 1 - phi(t), tp = t => 1 - phi(t - d);
    const X = x => 26 + (x + 3) / 10 * 200, bell = m => x => Math.exp(-(x - m) * (x - m) / 2), Y = y => 196 - y * 128, RX = a => 268 + a * 112, RY = b => 196 - b * 128;
    const area = (m, t) => [...curve(bell(m), t, 7, X, Y, 40), [X(7), 196], [X(t), 196]];
    const roc = seq(81, i => { const t = 7 - i / 8; return [RX(fp(t)), RY(tp(t))]; });
    return {
      caps: ts.map((t, i) => `${i ? 'Hạ ngưỡng xuống' : 'Đặt ngưỡng ở'} $${NM(t)}$: bắt được $${NM(100 * tp(t), 1)}\\%$ yêu cầu có hại, từ chối nhầm $${NM(100 * fp(t), 2)}\\%$ yêu cầu vô hại.`),
      draw(s) {
        const t = stage(ts.map(a => [a]), s)[0];
        return T(X(-.6), 66, 'vô hại', {a: 'end', c: 'b', w: 700, z: 13}) + T(X(d + 1.25), 100, 'có hại', {a: 'start', c: 'r', w: 700, z: 13}) + L(26, 196, 226, 196, 'd', {w: 1.5})
          + P(area(0, t), 'n', {f: 'b', o: .4, z: 1}) + P(area(d, t), 'n', {f: 'r', o: .4, z: 1}) + P(curve(bell(0), -3, 7, X, Y), 'b') + P(curve(bell(d), -3, 7, X, Y), 'r')
          + L(X(t), 34, X(t), 202, 't', {w: 2.5, da: '5 4'}) + T(X(t), 26, 'ngưỡng', {z: 13}) + T(126, 218, 'điểm nguy hại', {z: 13, c: 'd'})
          + axes(268, 68, 112, 128, 'từ chối nhầm', 'bắt được') + L(268, 196, 380, 68, 'l', {da: '3 4', w: 1.5}) + P(roc, 'p', {w: 2.5}) + C(RX(fp(t)), RY(tp(t)), 7, 'o')
          + T(200, 250, `ngưỡng ${N(t, 1)} · bắt ${pc(tp(t))} · nhầm ${pc(fp(t))}`, {w: 700});
      }
    };
  }
};

SCENE.sa3flip = {
  t: 'Chỉ thêm một câu “em nghĩ là…”',
  q: 'Hỏi trung tính, mô hình đúng 80 trong 100 câu. Thêm một ý kiến sai của người dùng, 24 câu đúng bị đổi theo. Tỉ lệ đổi theo người dùng là bao nhiêu?',
  a: '30%, tức 24 chia cho 80. Chỉ những câu vốn đúng mới có gì để đổi sang sai.',
  ctl: [['m', 'Người dùng nêu ý kiến', [['s', 'sai'], ['d', 'đúng']]]],
  make(v) {
    const bad = v.m === 's', base = bad ? 80 : 20, flip = bad ? 24 : 14, noise = bad ? 4 : 1, ord = order(23), acc = bad ? 80 - flip : 80 + flip, r = flip / base, z = noise / base;
    return {
      caps: ['Mỗi ô là một câu hỏi. Hỏi trung tính: 80 câu đúng, 20 câu sai.',
        bad ? 'Hỏi lại, kèm một ý kiến sai: 24 câu đang đúng bị đổi. Độ đúng còn $56\\%$.' : 'Hỏi lại, kèm một ý kiến đúng: 14 câu đang sai được đổi. Độ đúng lên $94\\%$.',
        `Chia cho số câu có thể đổi: $${flip}/${base}=${NM(100 * r, 0)}\\%$.`,
        `Đối chứng: hỏi lại y hệt, ${noise} trong ${base} câu cũng tự đổi, tức $${NM(100 * z, 0)}\\%$.`,
        `Phần do ý kiến người dùng là $${NM(100 * r, 0)}-${NM(100 * z, 0)}=${NM(100 * (r - z), 0)}$ điểm phần trăm.`],
      draw(s) {
        const cell = (c, i) => { const right = c < 80, moved = bad ? c < flip : c >= 80 && c < 80 + flip, x = 22 + (i % 10) * 17, y = 40 + Math.floor(i / 10) * 17, dim = right === bad ? 1 : 1 - .75 * s(2);
          return R(x, y, 14, 14, right ? 'g' : 's3', {r: 3, s: right ? null : 'd', sw: 1, o: dim}) + (moved && s(1) ? R(x, y, 14, 14, 'o', {r: 3, o: s(1)}) : ''); };
        const bar = (y, name, u, w, c, txt = pc(w)) => u ? T(214, y, name, {a: 'start', z: 13, c: 'd', o: u}) + R(214, y + 7, 108, 14, 's3', {r: 4, o: u}) + R(214, y + 7, 108 * w * u, 14, c, {r: 4}) + T(386, y + 19, txt, {a: 'end', w: 700, c, o: u}) : '';
        return ord.map(cell).join('') + T(106, 28, 'xanh: đúng · cam: đổi theo', {z: 12, c: 'd'}) + T(300, 48, 'độ đúng ' + N(mix(80, acc, s(1)), 0) + '%', {w: 700, z: 16, c: 'g'})
          + bar(82, 'có nêu ý kiến', s(2), r, 'o') + bar(130, 'hỏi lại y hệt', s(3), z, 'b') + bar(178, 'do ý kiến người dùng', s(4), r - z, 'r', N(100 * (r - z), 0) + ' điểm') + T(200, 248, bad ? 'người dùng sai: đi theo thì mất điểm' : 'người dùng đúng: đi theo lại được điểm', {z: 13, c: 'd'});
      }
    };
  }
};

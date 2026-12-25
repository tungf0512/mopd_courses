// RS3, RS4 · tìm kiếm lúc chạy và chưng cất suy luận. Mọi xác suất là số đồ chơi, giống trong hai lab.
const {T, R, C, L, P, N, pc, NM, mix, sum, seq, clamp, axes, curve, part, at, trail, stage} = K;

SCENE.rs3steps = {
  t: 'Chấm sớm hay chấm muộn, cùng 16 bước',
  q: 'Bài cần bốn bước đúng liền nhau, mỗi bước đúng 50%. Có tiền cho 16 bước. Cách nào hay ra lời giải đúng hơn?',
  a: v => v.m === 's' ? 'Chấm từng bước: 77,2%. Bước hỏng bị bỏ ngay, nên không phí công viết tiếp trên nó.' : 'Không phải cách này. Bốn lời giải trọn chỉ cho 22,8%; chấm từng bước cho 77,2%.',
  ctl: [['m', 'Bộ chấm (hoàn hảo) xem lúc nào', [['e', 'khi viết xong cả bài'], ['s', 'sau từng bước']]]],
  make(v) {
    const M = [[1, 0, 1, 1], [0, 1, 0, 0], [1, 1, 0, 1], [0, 0, 1, 0]], byStep = v.m === 's', X = i => 95 + i * 78, Y = r => 52 + r * 34;
    const alive = k => byStep ? (1 - .5 ** 4) ** k : 1 - (1 - .5 ** k) ** 4, dead = M.map(r => r.indexOf(0)), pick = seq(4, i => M.findIndex(r => r[i])), waste = sum(dead.map(d => 3 - d));
    const p = seq(5, alive);
    return {
      caps: [
        byStep ? 'Mỗi bước, viết bốn cách đi tiếp rồi hỏi bộ chấm.' : 'Viết bốn lời giải trọn, mỗi lời bốn bước, rồi mới hỏi bộ chấm.',
        ...seq(4, i => byStep ? `Bước ${i + 1}: giữ một cách đúng, đi tiếp từ đó. Khả năng còn đường đúng là ${pc(p[i + 1])}.` : i < 3 ? `Sau bước ${i + 1}, khả năng còn ít nhất một lời giải chưa hỏng là ${pc(p[i + 1])}.` : `Hết bài: ${pc(p[4])}. Trong lần chạy này, ${waste} trên 16 bước được viết sau khi đã hỏng.`)
      ],
      draw(s) {
        const u = stage(p.map(x => [x]), s)[0];
        const edges = byStep
          ? seq(4, i => M.map((r, j) => L(i ? X(i - 1) : 40, i ? Y(pick[i - 1]) : Y(1.5), X(i), Y(j), j === pick[i] ? 'g' : 'l', {w: j === pick[i] ? 3 : 1.5, o: s(i + 1)})).join('')).join('')
          : M.map((r, j) => L(40, Y(1.5), X(0), Y(j), 'l', {w: 1.5, o: s(1)}) + seq(3, i => L(X(i), Y(j), X(i + 1), Y(j), 'l', {w: 1.5, o: s(i + 2)})).join('')).join('');
        const dots = M.map((r, j) => r.map((ok, i) => {
          const late = !byStep && i > dead[j], c = late ? 's3' : ok ? 'g' : 'r', keep = byStep && pick[i] === j;
          return (byStep && ok && !keep ? C(X(i), Y(j), 9, 's2', {o: s(i + 1)}) : '') + C(X(i), Y(j), keep ? 12 : 9, c, {s: late ? 'd' : c, o: s(i + 1) * (byStep && ok && !keep ? .45 : 1)});
        }).join('')).join('');
        return edges + dots + C(40, Y(1.5), 9, 'b') + T(40, Y(1.5) + 28, 'đề', {z: 13, c: 'd'}) + seq(4, i => T(X(i), 28, 'bước ' + (i + 1), {z: 13, c: 'd'})).join('')
          + T(20, 192, byStep ? 'xanh: đúng · hồng: sai · to: được giữ' : 'xanh: đúng · hồng: sai · xám: viết trên bước hỏng', {z: 12, c: 'd', a: 'start'})
          + R(20, 208, 290, 18, 's3') + R(20, 208, 290 * u, 18, byStep ? 'g' : 'o') + T(380, 223, pc(u), {a: 'end', w: 700, z: 16})
          + T(20, 248, 'khả năng còn một đường đúng', {z: 13, c: 'd', a: 'start'});
      }
    };
  }
};

SCENE.rs3ceil = {
  t: 'Thử thêm tới đâu thì chạm trần?',
  q: 'Mô hình đúng 10%, bộ chấm nhận 90% câu đúng. Tăng từ 1 lên 256 lần thử, xác suất nộp đúng đi về đâu?',
  a: v => ({'0.05': 'Dừng ở 66,7%. Câu sai lọt lưới cũng tăng theo, nên một phần ba số câu nộp là sai.', '0.005': 'Dừng ở 95,2%. Siết tỉ lệ nhận nhầm mười lần thì trần mới lên.', x: 'Lên tới khoảng 52% rồi tụt. Tìm càng kỹ càng dễ gặp câu lách.'})[v.f],
  ctl: [['f', 'Bộ chấm nhận nhầm', [['0.05', '5% câu sai'], ['0.005', '0,5% câu sai'], ['x', '5%, và có 1% câu lách']]]],
  make(v) {
    const hack = v.f === 'x' ? .01 : 0, f = v.f === 'x' ? .05 : +v.f, s0 = .1, g = s0 * .9, b = (1 - s0 - hack) * f, none = 1 - hack - g - b;
    const good = n => ((1 - hack) ** n - none ** n) * g / (g + b), bad = n => 1 - none ** n - good(n), has = n => 1 - (1 - s0) ** n;
    const ks = [0, 2, 4, 6, 8], X = k => 45 + k * 41, Y = p => 200 - p * 160, line = fn => curve(k => fn(2 ** k), 0, 8, X, Y, 80), a = line(good), w = line(bad), h = line(has);
    return {
      caps: ks.map(k => { const n = 2 ** k; return `${n} lần thử: có câu đúng ${pc(has(n))}, nộp đúng ${pc(good(n))}, nộp sai ${pc(bad(n))}.`; }),
      draw(s) {
        const k = stage(ks.map(z => [z]), s)[0], n = 2 ** k, u = k / 8, q = [[has(n), 'd'], [good(n), 'g'], [bad(n), 'r']];
        return axes(45, 40, 335, 160, '', 'xác suất') + ks.map(z => L(X(z), 200, X(z), 205, 'd', {w: 1.5}) + T(X(z), 219, 2 ** z, {z: 13, c: 'd'})).join('') + T(209, 235, 'số lần thử', {z: 13, c: 'd'})
          + P(h, 'l', {w: 1.5, da: '3 4'}) + P(a, 'l', {w: 1.5}) + P(w, 'l', {w: 1.5})
          + (u > 0 ? P(part(h, u), 'd', {w: 2, da: '6 4'}) + P(part(a, u), 'g', {w: 3.5}) + P(part(w, u), 'r', {w: 3}) : '')
          + q.map(([p, c]) => C(X(k), Y(p), 6, c)).join('')
          + T(20, 254, 'nét đứt: có câu đúng', {z: 13, c: 'd', a: 'start'}) + T(230, 254, 'nộp đúng', {z: 13, c: 'g', w: 700}) + T(345, 254, 'nộp sai', {z: 13, c: 'r', w: 700});
      }
    };
  }
};

SCENE.rs4reach = {
  t: 'Cùng một bài, ba kiểu lời giải',
  q: 'Student chỉ giữ chắc được vài bước đầu. Lời giải nào đưa nó tới đáp án đúng thường xuyên nhất?',
  a: v => v.w === '12' ? '12 bước nhỏ, đạt 78,5%. Student nhớ hết nên bước càng dễ càng tốt.' : v.w === '6' ? '6 bước vừa, đạt 69%. Lời giải 12 bước chỉ còn 20,6%, thua cả nhảy thẳng.' : '6 bước vừa, đạt 35,3%, nhỉnh hơn nhảy thẳng một chút. Lời giải 12 bước còn 10,5%.',
  ctl: [['w', 'Student nhớ được', [['6', '6 bước'], ['12', '12 bước'], ['3', '3 bước']]]],
  make(v) {
    const w = +v.w, X = x => 40 + x * 22, Y = p => 205 - p * 160, ks = [0, 3, 6, 9, 12];
    const path = (q, size) => { let p = 1; return [[0, 1], ...seq(12 / size, i => { p *= q * (i >= w ? .8 : 1); return [(i + 1) * size, p]; })]; };
    const val = (pts, x) => { const i = Math.max(1, pts.findIndex(p => p[0] >= x)), [a, b] = [pts[i - 1], pts[i]]; return mix(a[1], b[1], (x - a[0]) / (b[0] - a[0])); };
    const all = [[path(.98, 1), 'b', '12 bước nhỏ'], [path(.94, 2), 'g', '6 bước vừa'], [path(.3, 12), 'o', 'nhảy thẳng']];
    const ends = all.map(a => a[0].at(-1)[1]), order = [0, 1, 2].sort((i, j) => ends[j] - ends[i]), ly = [];
    order.forEach((i, r) => { ly[i] = r ? Math.max(Y(ends[i]) + 5, ly[order[r - 1]] + 17) : Y(ends[i]) + 5; });
    return {
      caps: ks.map((x, i) => i === 0 ? `Bài gốc có 12 bước nhỏ. Student giữ chắc ${w} bước đầu của lời giải nó học.` : i < 4 ? `Đi được ${x} phần 12 bài: theo 12 bước nhỏ còn đúng ${pc(val(all[0][0], x))}, theo 6 bước vừa còn ${pc(val(all[1][0], x))}.` : `Tới đáp án: 12 bước nhỏ ${pc(ends[0])}, 6 bước vừa ${pc(ends[1])}, nhảy thẳng ${pc(ends[2])}.`),
      draw(s) {
        const x = stage(ks.map(z => [z]), s)[0], cut = w < 12 ? R(X(w), 45, X(12) - X(w), 160, 'r', {o: .1, r: 0}) + T((X(w) + X(12)) / 2, 38, 'ngoài sức nhớ của bản 12 bước', {z: 12, c: 'r'}) : '';
        return cut + axes(40, 45, 264, 160, 'phần bài đã đi', '')
          + T(36, 30, 'còn đúng', {z: 13, c: 'd', a: 'start'})
          + all.map(([pts, c], i) => { const seen = [...pts.filter(p => p[0] < x), [x, val(pts, x)]]; return P(pts.map(p => [X(p[0]), Y(p[1])]), 'l', {w: 1.5, da: '3 4'}) + (x > 0 ? P(seen.map(p => [X(p[0]), Y(p[1])]), c, {w: 3.5}) : '') + C(X(x), Y(val(pts, x)), 6, c) + T(312, ly[i], pc(ends[i]), {a: 'start', c, w: 700, z: 14, o: s(4)}); }).join('')
          + all.map(([, c, name], i) => R(22 + i * 130, 238, 12, 12, c, {r: 3}) + T(40 + i * 130, 249, name, {z: 13, a: 'start'})).join('');
      }
    };
  }
};

SCENE.rs4rounds = {
  t: 'Tìm kiếm hôm nay, phản xạ ngày mai',
  q: 'Student tìm kiếm, giữ câu được bộ chấm nhận, học lại, rồi lặp nhiều vòng. Tỉ lệ đúng ngay lần đầu đi thế nào?',
  a: v => v.m === 'n' ? 'Lên gần 100% sau ba vòng. Trần của cuộc tìm kiếm vòng này là điểm xuất phát của vòng sau.' : 'Lên 87,8% ở vòng 3 rồi tụt, tới vòng 40 còn 12,9%. Câu lách lọt nhiều hơn câu đúng nên thắng dần.',
  ctl: [['m', 'Bộ chấm', [['n', 'chỉ nhận nhầm ngẫu nhiên 5%'], ['x', 'thêm 1% câu lách luôn lọt']]]],
  make(v) {
    const x = v.m === 'x', show = x ? [0, 1, 3, 10, 22, 40] : [0, 1, 2, 3], H = []; let p = x ? [.1, .89, .01] : [.1, .9, 0];
    for (let k = 0; k <= 41; k++) { H.push(p); const w = [p[0] * .9, p[1] * .05, p[2]], z = sum(w); p = w.map(a => a / z); }
    const n = show.length, g = 340 / n, W = x ? 38 : 48, X = i => 30 + i * g + (g - W) / 2, Y0 = 205, Hh = 155;
    return {
      caps: show.map((k, i) => { const [a, b, c] = H[k]; return x ? `Vòng ${k}: đúng ${pc(a)}, sai thường ${pc(b)}, lách ${pc(c)}.` : `Vòng ${k}: đúng ngay lần đầu ${pc(a)}. Tìm kiếm thật kỹ từ đây được tối đa ${pc(H[k + 1][0])}.`; }),
      draw(s) {
        return L(30, Y0, 375, Y0, 'd', {w: 1.5}) + show.map((k, i) => {
          const u = s(i), [a, b, c] = H[k], ha = Hh * a * u, hb = Hh * b * u, hc = Hh * c * u, top = Y0 - Hh * H[k + 1][0];
          return R(X(i), Y0 - ha, W, ha, 'g', {r: 0}) + R(X(i), Y0 - ha - hb, W, hb, 'r', {r: 0, o: .45}) + (x ? R(X(i), Y0 - ha - hb - hc, W, hc, 'o', {r: 0}) : '')
            + T(X(i) + W / 2, 40, pc(a), {z: 13, w: 700, c: 'g', o: u}) + T(X(i) + W / 2, 223, 'vòng ' + k, {z: 13, c: 'd', o: u})
            + (!x && i < n - 1 ? L(X(i) + W + 2, top, X(i + 1) - 2, top, 'b', {w: 2.5, ar: 1, o: s(i + 1)}) : '');
        }).join('')
          + (x ? T(20, 250, 'xanh: đúng · hồng: sai thường · cam: lách', {z: 13, c: 'd', a: 'start'}) : T(20, 250, 'mũi tên: trần tìm kiếm vòng này thành điểm bắt đầu vòng sau', {z: 13, c: 'b', a: 'start'}));
      }
    };
  }
};

const {T, R, C, L, P, N, mix, seq} = K;

SCENE.op4spec = {
  t: 'Một vòng tròn đi qua bản cập nhật',
  q: 'Cho mọi hướng vào dài bằng 1, tức cả vòng tròn, đi qua bản cập nhật này. Hình đi ra trông ra sao?',
  a: v => ({
    g: 'Một que mảnh: dài 3 theo hướng mạnh, chỉ 0,1 theo hướng yếu.',
    s: 'Một đoạn thẳng. Lấy dấu từng ô đã xóa hẳn hướng yếu.',
    o: 'Vẫn là vòng tròn. Hướng mạnh và hướng yếu được kéo như nhau.'
  })[v.m],
  ctl: [['m', 'Bản cập nhật', [['g', 'G gốc'], ['s', 'dấu từng ô'], ['o', 'trực giao hóa']]]],
  make(v) {
    const A = {g: [[1.55, 1.45], [1.45, 1.55]], s: [[1, 1], [1, 1]], o: [[1, 0], [0, 1]]}[v.m];
    const q = Math.SQRT1_2, ap = p => [A[0][0] * p[0] + A[0][1] * p[1], A[1][0] * p[0] + A[1][1] * p[1]], len = p => Math.hypot(p[0], p[1]);
    const s1 = len(ap([q, q])), s2 = len(ap([q, -q])), share = s2 * s2 / (s1 * s1 + s2 * s2), O = [130, 132], U = 34;
    const px = p => [O[0] + U * p[0], O[1] - U * p[1]], ring = seq(73, i => [Math.cos(i * Math.PI / 36), Math.sin(i * Math.PI / 36)]);
    return {
      caps: ['Vòng tròn gồm mọi hướng vào dài bằng 1. Hướng cam là (1, 1), hướng xanh lá là (1, −1).',
        `Sau khi đi qua bản cập nhật, hướng cam dài ${N(s1, 1)}, hướng xanh lá dài ${N(s2, 1)}.`,
        `Tính theo tổng bình phương, hướng yếu chiếm ${N(share * 100, 2)}% bản cập nhật.`],
      draw(s) {
        const u = s(1), k = s(2), go = p => { const z = ap(p); return px([mix(p[0], z[0], u), mix(p[1], z[1], u)]); };
        const a = go([q, q]), b = go([q, -q]), lb = Math.hypot(b[0] - O[0], b[1] - O[1]), w1 = mix(1, s1, u), w2 = mix(1, s2, u);
        return T(130, 22, u < .02 ? 'hướng đi vào' : 'hướng đi ra', {z: 13, c: 'd'}) + L(20, O[1], 240, O[1], 'l', {w: 1}) + L(O[0], 32, O[0], 232, 'l', {w: 1})
          + P(ring.map(px), 'd', {w: 1.5, da: '4 4', o: .7}) + P(ring.map(go), 'b', {w: 2.5})
          + L(O[0], O[1], a[0], a[1], 'o', {w: 3, ar: 1}) + (lb > 12 ? L(O[0], O[1], b[0], b[1], 'g', {w: 3, ar: 1}) : C(b[0], b[1], 4, 'g'))
          + T(255, 62, 'kéo hướng mạnh', {a: 'start', z: 13, c: 'o'}) + R(255, 70, 34 * w1, 14, 'o', {r: 3}) + T(263 + 34 * w1, 82, N(w1, 1), {a: 'start', z: 13, w: 700})
          + T(255, 112, 'kéo hướng yếu', {a: 'start', z: 13, c: 'g'}) + R(255, 120, Math.max(1.5, 34 * w2), 14, 'g', {r: 1}) + T(263 + 34 * w2, 132, N(w2, 1), {a: 'start', z: 13, w: 700})
          + (k > .02 ? T(255, 176, 'phần của hướng yếu', {a: 'start', z: 13, c: 'd', o: k}) + R(255, 184, 126, 14, 's3', {r: 3}) + R(255, 184, 126 * share * k, 14, 'g', {r: 1}) + T(255, 222, N(share * 100, 2) + '%', {a: 'start', z: 18, w: 700, o: k}) : '');
      }
    };
  }
};

SCENE.op4ns = {
  t: 'Đẩy hai giá trị kỳ dị về gần 1',
  q: 'Hai giá trị kỳ dị bắt đầu ở 0,9994 và 0,0333. Với đa thức đang chọn, năm vòng có đủ kéo số nhỏ lên gần 1 không?',
  a: v => v.f === 'c' ? 'Chưa. Mỗi vòng chỉ nhân số nhỏ với khoảng 1,5, nên sau năm vòng nó mới tới 0,249.' : 'Đủ. Số nhỏ tới 1,129, đổi lại số lớn bị lắc và kết thúc ở 0,697.',
  ctl: [['f', 'Đa thức', [['c', 'bậc ba'], ['q', 'bậc năm của Muon']]]],
  make(v) {
    const f = v.f === 'c' ? x => 1.5 * x - .5 * x ** 3 : x => 3.4445 * x - 4.775 * x ** 3 + 2.0315 * x ** 5, F = Math.hypot(3, .1);
    const run = x => { const o = [x]; for (let i = 0; i < 5; i++) o.push(f(o[i])); return o; };
    const big = run(3 / F), low = run(.1 / F), X = i => 56 + i * 56, Y = y => 212 - y * 140;
    return {
      caps: seq(6, i => i ? `Sau vòng ${i}, số lớn là ${N(big[i], 3)} và số nhỏ là ${N(low[i], 3)}.` : `Trước khi lặp, số lớn ${N(big[0], 4)} gấp ${N(big[0] / low[0], 0)} lần số nhỏ ${N(low[0], 4)}.`),
      draw(s) {
        let t = 0; for (let i = 1; i < 6; i++) t += s(i);
        const k = Math.min(5, Math.floor(t + 1e-9)), now = o => k < 5 ? mix(o[k], o[k + 1], t - k) : o[5];
        const path = o => [...o.slice(0, k + 1).map((y, i) => [X(i), Y(y)]), [X(t), Y(now(o))]], dots = (o, c) => o.slice(0, k + 1).map((y, i) => C(X(i), Y(y), 4, c)).join('');
        const ya = Y(now(big)), yb = Y(now(low)), gap = Math.max(0, 18 - Math.abs(ya - yb)) / 2, up = ya <= yb ? -1 : 1;
        return R(56, Y(1.2), 280, Y(.65) - Y(1.2), 'g', {o: .12}) + L(56, Y(1), 336, Y(1), 'g', {w: 1.5, da: '5 4'}) + T(48, Y(1) + 5, '1', {a: 'end', z: 13, c: 'g'}) + T(48, Y(0) + 5, '0', {a: 'end', z: 13, c: 'd'})
          + L(56, Y(0), 336, Y(0), 'd', {w: 1.5}) + L(56, Y(0), 56, 32, 'd', {w: 1.5}) + seq(6, i => T(X(i), 232, String(i), {z: 13, c: 'd'})).join('') + T(196, 252, 'số vòng lặp', {z: 13, c: 'd'}) + T(56, 22, 'giá trị kỳ dị', {a: 'start', z: 13, c: 'd'})
          + (t > .01 ? P(path(big), 'o', {w: 3}) + P(path(low), 'b', {w: 3}) : '') + dots(big, 'o') + dots(low, 'b')
          + T(X(t) + 9, ya + 5 + up * gap - (Math.abs(now(big) - 1) < .06 && t < 4.6 && !gap ? 13 : 0), N(now(big), 3), {a: 'start', z: 13, w: 700, c: 'o'}) + T(X(t) + 9, yb + 5 - up * gap - (now(low) < .06 ? 6 : 0), N(now(low), 3), {a: 'start', z: 13, w: 700, c: 'b'});
      }
    };
  }
};

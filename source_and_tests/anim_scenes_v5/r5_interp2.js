// Pack r5_interp2 · IN3 can thiệp nhân quả, IN4 so hai mô hình. Cùng mô hình đồ chơi với hai lab.
const {T, R, C, L, N, pc, NM, mix, sig} = K;

SCENE.in3swap = {
  t: 'Chép từng nút giữa lần sạch và lần hỏng',
  q: 'Trong lần chạy hỏng, ta chép riêng nút B từ lần sạch, rồi làm lại với riêng nút C. Mỗi lần như vậy hồi phục được bao nhiêu?',
  a: v => v.m === 'v'
    ? 'Cả hai lần đều $0\\%$. B và C chỉ có tác dụng khi cùng bật, nên phải chép cả hai mới thấy $60\\%$.'
    : 'Cả hai lần đều $0\\%$. Hình đang bật chiều ngược lại: gỡ B hay gỡ C khỏi lần sạch thì lần nào cũng mất $60\\%$.',
  ctl: [['m', 'Chiều can thiệp', [['v', 'chép sạch vào lần hỏng'], ['g', 'chép hỏng vào lần sạch']]]],
  make(v) {
    const clean = {A: 3, B: 1, C: 1, D: 4}, bad = {A: 2, B: 0, C: 0, D: 0}, out = h => 1 + .8 * (h.A - 2) + 1.2 * h.B * h.C;
    const into = v.m === 'v', base = into ? bad : clean, from = into ? clean : bad, gap = out(clean) - out(bad);
    const tries = ['', 'A', 'B', 'C', 'D', 'BC'], runs = tries.map(t => { const h = {...base}; [...t].forEach(n => { h[n] = from[n]; }); return {t, h, y: out(h), e: Math.abs(out(h) - out(base)) / gap}; });
    const word = into ? 'hồi phục' : 'mất', verb = into ? 'Chép' : 'Gỡ', at = {A: 46, B: 98, C: 150, D: 202};
    return {
      caps: runs.map((r, i) => i ? `${verb} ${r.t === 'BC' ? 'cả B và C' : 'riêng ' + r.t}: hiệu logit $${NM(r.y, 1)}$, ${word} $${NM(100 * r.e, 0)}\\%$ khoảng cách.` : `Chạy lần ${into ? 'hỏng' : 'sạch'}: hiệu logit $${NM(r.y, 1)}$. Lần ${into ? 'sạch' : 'hỏng'} là $${NM(out(from), 1)}$, cách nhau $${NM(gap, 1)}$.`),
      draw(s) {
        let k = 0; while (k < 5 && s(k + 1) > 0) k++;
        const r = runs[k], both = r.h.B * r.h.C;
        const node = n => { const sw = r.t.includes(n), isClean = into ? sw : !sw; return R(28, at[n] - 17, 62, 34, isClean ? 'b' : 's3', {r: 8, s: sw ? 'o' : 'l', sw: sw ? 3.5 : 1.5}) + T(59, at[n] + 5, `${n} = ${r.h[n]}`, {w: 700, c: isClean ? 's2' : 't'}); };
        return L(90, at.A, 188, 92, 'b', {w: 3, ar: 1}) + L(90, at.B, 118, 119, both ? 'b' : 'l', {w: 3}) + L(90, at.C, 118, 129, both ? 'b' : 'l', {w: 3}) + L(150, 124, 188, 110, both ? 'b' : 'l', {w: 3, ar: 1})
          + R(114, 110, 38, 28, 's2', {s: both ? 'b' : 'l', r: 8}) + T(133, 129, 'và', {z: 13, w: 700, c: both ? 'b' : 'd'}) + Object.keys(at).map(node).join('') + T(98, 207, 'không nối đi đâu', {a: 'start', z: 12, c: 'd'})
          + C(212, 100, 24, 's2', {s: 't'}) + T(212, 105, N(mix(k ? runs[0].y : r.y, r.y, s(k)), 1), {w: 700, z: 15}) + T(212, 66, 'hiệu logit', {z: 12, c: 'd'})
          + T(392, 24, `phần ${into ? 'hồi phục' : 'mất đi'}`, {a: 'end', z: 13, c: 'd'})
          + runs.slice(1).map((q, i) => { const y = 38 + i * 38, u = s(i + 1); return T(276, y + 16, q.t === 'BC' ? 'B+C' : q.t, {z: 13, w: 700, a: 'end', c: i + 1 === k ? 'o' : 't'}) + R(282, y, 66, 22, 's3', {r: 4}) + R(282, y, 66 * q.e * u, 22, into ? 'g' : 'r', {r: 4}) + (u > 0 ? T(392, y + 16, N(100 * q.e * u, 0) + '%', {a: 'end', z: 13, w: 700}) : ''); }).join('')
          + T(28, 246, 'xanh: giá trị lần sạch · viền cam: nút vừa bị thay', {a: 'start', z: 12, c: 'd'});
      }
    };
  }
};

SCENE.in4twin = {
  t: 'Hai thay đổi trọng số, một to một nhỏ',
  q: 'Bản a đổi trọng số một đoạn dài 1, bản b đổi một đoạn dài 5. Trên prompt thường gặp, bản nào làm câu trả lời đổi nhiều hơn?',
  a: v => v.m === 'a' ? 'Bản a. Mũi tên của nó ngắn nhưng nằm dọc theo hướng các prompt thường gặp, nên xác suất rơi từ $88\\%$ xuống $12\\%$.' : 'Bản a. Mũi tên dài của bản b vuông góc với các prompt thường gặp, nên ở đó không có gì đổi. Nó chỉ lộ ra ở prompt lạ.',
  ctl: [['m', 'Bản đã sửa', [['a', 'bản a: dài 1'], ['b', 'bản b: dài 5']]]],
  make(v) {
    const w = [.5, -1], d = v.m === 'a' ? [-1, 0] : [0, 5], use = [4, 0], odd = [0, 2], dot = (a, b) => a[0] * b[0] + a[1] * b[1], w2 = [w[0] + d[0], w[1] + d[1]];
    const cloud = K.seq(8, i => [2 + .4 * i, .09 * (i % 2 ? -1 : 1) * (1 + i % 3)]), P0 = [use, odd].map(x => sig(dot(w, x))), P1 = [use, odd].map(x => sig(dot(w2, x))), X = x => 62 + 32 * x, Y = y => 150 - 24 * y;
    return {
      caps: [`Trước khi sửa: prompt thường được trả lời “có” $${NM(100 * P0[0], 0)}\\%$, prompt lạ $${NM(100 * P0[1], 0)}\\%$.`, `Cộng vào trọng số một mũi tên dài $${NM(Math.hypot(...d), 0)}$.`, `Prompt thường: điểm số đổi $${NM(dot(d, use), 0)}$, xác suất “có” thành $${NM(100 * P1[0], 0)}\\%$.`, `Prompt lạ: điểm số đổi $${NM(dot(d, odd), 0)}$, xác suất “có” thành $${NM(100 * P1[1], P1[1] > .99 ? 2 : 0)}\\%$.`],
      draw(s) {
        const u = s(1), tip = [w[0] + d[0] * u, w[1] + d[1] * u];
        const pair = (x, i, u2, c, n) => T(x + 34, 222, n, {z: 13, w: 700, c}) + [[P0[i], .4, 'trước'], [mix(P0[i], P1[i], u2), 1, 'sau']].map(([p, o, t], j) => j && u2 <= 0 ? '' : R(x + j * 36, 196 - 130 * p, 30, Math.max(1.5, 130 * p), c, {r: 3, o}) + T(x + 15 + j * 36, 189 - 130 * p, N(100 * p, 0) + '%', {z: 12, w: 700}) + T(x + 15 + j * 36, 242, t, {z: 12, c: 'd'})).join('');
        return L(16, Y(0), 228, Y(0), 'l', {w: 1.5}) + L(X(0), 30, X(0), 196, 'l', {w: 1.5}) + cloud.map(p => C(X(p[0]), Y(p[1]), 5, 'b', {o: .75})).join('') + T(X(3.4), Y(0) + 32, 'prompt thường', {z: 13, c: 'b'}) + C(X(0), Y(2), 7, 'p') + T(X(0) - 12, Y(2) + 5, 'lạ', {z: 13, c: 'p', a: 'end'})
          + L(X(0), Y(0), X(w[0]), Y(w[1]), 't', {w: 3, ar: 1}) + T(X(w[0]) + 10, Y(w[1]) + 16, 'w', {w: 700, a: 'start'}) + (u > 0 ? L(X(w[0]), Y(w[1]), X(tip[0]), Y(tip[1]), 'o', {w: 4, ar: 1}) : '') + (u > .6 ? T(v.m === 'a' ? X(0) : X(.5) + 10, v.m === 'a' ? Y(-1) + 40 : Y(3.4), 'thay đổi: ' + N(Math.hypot(...d), 0), {z: 13, w: 700, c: 'o', a: v.m === 'a' ? 'middle' : 'start'}) : '')
          + T(318, 24, 'xác suất trả lời “có”', {z: 13, c: 'd'}) + L(244, 196, 392, 196, 'd', {w: 1.5}) + pair(246, 0, s(2), 'b', 'thường') + pair(324, 1, s(3), 'p', 'lạ');
      }
    };
  }
};

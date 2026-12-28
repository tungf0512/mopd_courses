/* OV1: một chỗ đứng, ba token, một núm được vặn. OV11: lịch sử của ai, student viết lượt nào. */
const {T, R, L, N, NM, mix, sum, seq, clamp, soft, rng} = K;
const ease = u => u * u * (3 - 2 * u);

SCENE.ov1knobs = {
  t: 'Vặn một núm, student dừng ở đâu?',
  q: 'Student cho “30” chỉ $5\\%$, teacher cho $30\\%$. Ta chỉ so hai token student thích nhất, “51” và “41”. Học mãi ở đúng chỗ này thì “30” về đâu?',
  a: v => { const e = SCENE.ov1knobs.calc(v).end[2]; return v.m === 'top2' ? `Tụt còn $${NM(e * 100, 1)}\\%$. “30” không có mặt trong phép so nên không ai kéo nó lên, còn hai token kia lấn chỗ.` : v.m === 'ctx' ? 'Lên tới $70\\%$, vì teacher đã xem lời giải viết theo lối $30+21$.' : v.m === 'fwd' ? 'Lên tới $30\\%$, đúng như teacher. Forward KL đi đường khác nhưng tới cùng một đích.' : 'Lên tới $30\\%$, đúng như teacher. So đủ ba token thì đích là teacher.'; },
  ctl: [['m', 'Núm được vặn', [['rev', 'chưa vặn gì'], ['top2', '② chỉ so hai token'], ['fwd', '③ forward KL'], ['ctx', '⑤ thầy xem lời giải']]]],
  names: ['51', '41', '30'], p0: [.55, .4, .05],
  /* q0: chỗ đứng khác của teacher, khi người học kéo nó trong bản 3D. */
  calc(v, q0) {
    const p0 = SCENE.ov1knobs.p0, m = v.m, q = q0 || (m === 'ctx' ? [.25, .05, .7] : [.6, .1, .3]);
    const kl = (a, b) => sum(a.map((x, i) => x > 0 ? x * Math.log(x / b[i]) : 0));
    const two = x => { const s = x[0] + x[1]; return [x[0] / s, x[1] / s]; };
    const loss = p => m === 'fwd' ? kl(q, p) : m === 'top2' ? kl(two(p), two(q)) : kl(p, q);
    const pull = p => {
      if (m === 'fwd') return p.map((x, i) => q[i] - x);
      const a = m === 'top2' ? two(p) : p, b = m === 'top2' ? two(q) : q, d = kl(a, b), g = a.map((x, i) => -x * (Math.log(x / b[i]) - d));
      return m === 'top2' ? [...g, 0] : g;
    };
    let z = p0.map(Math.log); const path = [soft(z)];
    for (let i = 0; i < 400; i++) { const g = pull(soft(z)); z = z.map((x, k) => x + g[k]); path.push(soft(z)); }
    const g0 = pull(p0), five = path[5], end = path[400], sg = z => (z > 0 ? '+' : '') + NM(z, 3), pct = z => NM(z * 100, 1) + '\\%';
    const caps = ['Student vừa viết “$17\\times3=$” và đang phân vân: $55\\%$ “51”, $40\\%$ “41”, $5\\%$ “30” để tách thành $30+21$.',
      q0 ? `Bạn vừa đổi teacher. Nó muốn $${q.map(pct).join('$, $')}$.` : m === 'ctx' ? 'Teacher đã xem lời giải mẫu. Nó muốn $25\\%$, $5\\%$ và tới $70\\%$ cho “30”.' : 'Teacher đứng cùng chỗ ấy và muốn $60\\%$, $10\\%$, $30\\%$.',
      m === 'top2' ? `Lực kéo “51” là $${sg(g0[0])}$, kéo “41” là $${sg(g0[1])}$. “30” nằm ngoài phép so nên nhận đúng $0$.` : `Lực kéo “51”, “41”, “30” lần lượt là $${sg(g0[0])}$, $${sg(g0[1])}$, $${sg(g0[2])}$.` + (g0[0] < 0 ? ' Đáp án đúng “51” lại bị kéo xuống.' : ''),
      `Sau năm bước, “30” ở mức $${pct(five[2])}$ và “51” ở mức $${pct(five[0])}$.`,
      m === 'top2' ? `Học rất lâu: $${end.map(pct).join('$, $')}$. Tỉ số giữa “51” và “41” đúng như teacher, còn “30” thì không ai kéo.` : `Học rất lâu: $${end.map(pct).join('$, $')}$. Student dừng ở đúng chỗ của teacher.`];
    return {m, q, p0, loss, pull, path, five, end, g0, caps};
  },
  make(v) {
    const S = SCENE.ov1knobs, c = S.calc(v), {q, g0, path} = c, X = i => 56 + i * 112, B = 206, H = z => z * 172, col = ['g', 'r', 'o'];
    const at = (a, b) => { const i = a + 395 * b * b, j = Math.min(399, Math.floor(i)), u = clamp(i - j, 0, 1); return path[j].map((x, k) => mix(x, path[j + 1][k], u)); };
    return {
      caps: c.caps,
      draw(s) {
        const now = at(5 * s(3), ease(s(4)));
        return T(200, 22, '17 × 3 = ?', {z: 16, w: 700}) + L(26, B, 374, B, 'd', {w: 1.5})
          + now.map((x, i) => { const out = c.m === 'top2' && i === 2 && s(2) > .5, y = B - H(x), o2 = s(2) * (1 - s(3)), f = g0[i] * 160 * s(2), mark = B - H(q[i]), top = s(1) && mark <= y + 1 && mark > y - 24 ? mark : y;
            return R(X(i), y, 50, H(x), col[i], {r: 4, o: out ? .4 : 1}) + T(X(i) + 25, B + 19, '“' + S.names[i] + '”', {w: 700, z: 15}) + T(X(i) + 25, top - 8, N(x * 100, s(3) ? 1 : 0) + '%', {z: 13, w: 700})
              + (s(1) ? L(X(i) - 8, B - H(q[i]), X(i) + 58, B - H(q[i]), 'b', {w: 3, o: s(1)}) : '')
              + (o2 && Math.abs(f) > 3 ? L(X(i) + 78, 128, X(i) + 78, 128 - f, f > 0 ? 'g' : 'r', {w: 4, ar: 1, o: o2}) : '')
              + (o2 ? T(X(i) + 78, g0[i] < 0 ? 118 : 146, (g0[i] > 0 ? '+' : g0[i] < 0 ? '−' : '') + N(Math.abs(g0[i]), 2), {z: 12, c: 'd', o: o2}) : ''); }).join('')
          + (s(1) ? T(200, 250, 'cột: student · vạch xanh dương: teacher muốn', {z: 12, c: 'd', o: s(1)}) : '');
      }
    };
  }
};

SCENE.ov11prefix = {
  t: 'Lịch sử của ai, lượt mới của ai?',
  q: 'Mỗi hàng là một lần student được dạy trong một việc sáu lượt. Khi nó học ở lượt 6, phần lịch sử đứng trước có chắc còn là thứ teacher quen không?',
  a: v => { const c = SCENE.ov11prefix.calc(v); return c.own ? `Không chắc. Mỗi lượt lạc với xác suất $${NM(c.e)}$ thì trước lượt 6, lịch sử chỉ còn nguyên với xác suất $${NM(c.keep(5))}$.` : 'Chắc. Lịch sử là đoạn cắt từ một phiên có sẵn, student chỉ viết lượt cuối.'; },
  ctl: [['m', 'Lịch sử lấy từ', [['own', 'student tự đi'], ['tea', 'phiên của teacher'], ['sft', 'bài mẫu SFT']]], ['e', 'Xác suất lạc ở mỗi lượt', [['0.2', '0,2'], ['0.1', '0,1'], ['0.3', '0,3']]]],
  calc(v) {
    const e = +v.e, own = v.m === 'own', r = rng(11), U = seq(6, () => seq(6, () => r()));
    // lost[i]: lượt đầu tiên hàng i đi lạc, hoặc 6 nếu cả hàng không lạc.
    const lost = U.map(a => { const k = a.findIndex(x => x < e); return k < 0 ? 6 : k; });
    const cell = (i, j) => own ? {stu: true, graded: true, off: j > lost[i], slip: j === lost[i]} : j > i ? null : {stu: j === i, graded: j === i, off: false, slip: false};
    const all = seq(6, i => seq(6, j => cell(i, j))).flat().filter(Boolean);
    return {e, own, lost, cell, keep: k => (1 - e) ** k, graded: all.filter(c => c.graded).length, borrowed: all.filter(c => !c.stu).length, off: all.filter(c => c.graded && c.off).length};
  },
  make(v) {
    const c = SCENE.ov11prefix.calc(v), X = j => 74 + j * 50, Y = i => 42 + i * 29, tea = v.m === 'tea', src = tea ? 'teacher' : 'bài mẫu', cs = tea ? 'b' : 'p';
    return {
      caps: c.own ? ['Một việc cần sáu lượt. Mỗi hàng là một lần student được dạy, mỗi cột là một lượt.', 'Student tự đi cả sáu hàng. Không ai viết hộ.', `Ở mỗi lượt nó lạc với xác suất $${NM(c.e)}$ (minh họa). Đã lạc thì mọi lượt sau đều đứng trên lịch sử lạ.`, `Teacher chấm cả $${c.graded}$ lượt, trong đó $${c.off}$ lượt nằm sau chỗ lạc.`, `Trước lượt 6, lịch sử còn nguyên với xác suất $(1-${NM(c.e)})^5=${NM(c.keep(5))}$. Bù lại, student được tập trên chính chỗ rối của mình.`]
        : ['Một việc cần sáu lượt. Mỗi hàng là một lần student được dạy, mỗi cột là một lượt.', `Lấy một phiên sáu lượt của ${src}, cắt thành sáu đoạn lịch sử. Đoạn thứ $k$ dừng ngay trước lượt $k$.`, 'Từ mỗi đoạn, student chỉ viết đúng một lượt mới. Nó không chép lượt có sẵn.', `Teacher chấm $${c.graded}$ lượt mới. $${c.borrowed}$ lượt mượn chỉ làm bối cảnh.`, 'Lịch sử trước lượt 6 chắc chắn là đường quen. Bù lại, student không được tập gỡ chỗ rối do chính nó gây ra.'],
      draw(s) {
        const e1 = s(1), e2 = s(2), e3 = s(3), e4 = s(4);
        return seq(6, j => T(X(j) + 20, 30, 'lượt ' + (j + 1), {z: 12, c: 'd'})).join('') + seq(6, i => T(62, Y(i) + 16, 'lần ' + (i + 1), {z: 12, c: 'd', a: 'end'})).join('')
          + (e4 ? R(X(5) - 6, Y(0) - 5, 52, 177, 'o', {r: 6, o: .35 * e4}) : '')
          + seq(6, i => seq(6, j => {
            const z = c.cell(i, j), base = R(X(j), Y(i), 40, 22, 's3', {r: 4}); if (!z) return base;
            const o = c.own ? clamp(e1 * 6 - j, 0, 1) : z.stu ? clamp(e2 * 6 - i, 0, 1) : clamp(e1 * 6 - j, 0, 1), bad = c.own ? e2 : 0;
            return base + (o ? R(X(j), Y(i), 40, 22, z.stu ? 'g' : cs, {r: 4, o: o * (z.stu ? 1 : .5)}) : '') + (z.off && bad ? R(X(j), Y(i), 40, 22, 'r', {r: 4, o: bad}) : '') + (z.slip && bad ? T(X(j) + 20, Y(i) + 15, 'lạc', {z: 12, w: 700, c: 's2', o: bad}) : '')
              + (z.graded && e3 ? L(X(j) + 4, Y(i) + 19, X(j) + 4 + 32 * e3, Y(i) + 19, 't', {w: 2.5}) : '');
          }).join('')).join('')
          + (e1 ? T(200, 233, c.own ? 'xanh lá: student viết' + (e2 ? ' · hồng: viết sau chỗ lạc' : '') : `${tea ? 'xanh dương' : 'tím'}: mượn từ ${src}` + (e2 ? ' · xanh lá: student viết' : ''), {z: 12, c: 'd', o: e1}) : '') + (e3 ? T(200, 250, 'gạch chân: lượt được teacher chấm', {z: 12, c: 'd', o: e3}) : '');
      }
    };
  }
};

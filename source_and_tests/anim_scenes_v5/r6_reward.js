const {T, R, L, N, NM, mix, sum} = K;

/* OV9: cùng bốn token, đổi phán quyết và cách ghép. Bốn cặp xác suất là số của ví dụ tính tay. */
SCENE.ov9verdict = {
  t: 'Bốn token, một phán quyết, hai cách ghép',
  q: 'Teacher chê token 2 (student cho $0{,}8$, teacher chỉ cho $0{,}4$). Với phán quyết và cách ghép đang chọn, token 2 nhận điểm gì?',
  a: v => v.m === 'opdvr' ? v.r === 'dung' ? 'Bằng $0$. Câu đúng mà teacher chê là trái dấu, nên cổng đóng.' : 'Bị phạt $-0{,}69$. Câu sai và teacher cũng chê, hai bên cùng dấu nên cổng mở.'
    : v.r === 'dung' ? 'Vẫn được khen $+0{,}50$, nhưng ít nhất trong bốn token. Teacher chỉ chia lại phần của câu.' : 'Bị phạt $-1{,}50$, nặng nhất trong bốn token. Tổng của câu vẫn là $-4$.',
  ctl: [['m', 'Cách ghép', [['opdvr', 'OPDVR'], ['ra', 'Residual Advantage, λ = 2']]], ['r', 'Bộ chấm nói', [['dung', 'câu đúng'], ['sai', 'câu sai']]]],
  /* two: xác suất [student, teacher] của token 2, để bản 3D kéo được. */
  calc(v, two = [.8, .4]) {
    const p = [.5, two[0], .01, .6], q = [.8, two[1], .0001, .9], sgn = v.r === 'dung' ? 1 : -1, lam = 2, ra = v.m === 'ra';
    const lr = (a, b) => Math.log(b / a), gap = (a, b) => 2 * (1 - a) * (b - a), mean = sum(p.map((a, i) => gap(a, q[i]))) / 4;
    const gate = (a, b) => sgn * Math.max(0, sgn * lr(a, b)), share = (a, b) => sgn + lam * (gap(a, b) - mean);
    const opd = p.map((a, i) => lr(a, q[i])), label = p.map((a, i) => (ra ? share : gate)(a, q[i])), off = opd.map(x => x * sgn < 0), S = x => (x > 0 ? '+' : '') + NM(x), bad = off.map((o, i) => o ? i + 1 : 0).filter(Boolean);
    const total = sum(label), size = label.map(Math.abs), worst = size.indexOf(Math.max(...size)), word = sgn > 0 ? 'câu đúng' : 'câu sai';
    const caps = ['Dưới tên mỗi token là xác suất student cho nó, rồi tới xác suất teacher cho nó.',
      `OPD thường so hai số ấy bằng log: $${opd.map(S).join(';\\;')}$. Nó chưa hỏi câu đúng hay sai.`,
      ...ra ? [`Bộ chấm nói ${word}: mỗi token nhận $${sgn > 0 ? '+1' : '-1'}$, cả câu nhận $${S(4 * sgn)}$.`, `Teacher chia lại quanh mức ấy: $${label.map(S).join(';\\;')}$. Ai lên thì có người xuống.`, `Cộng bốn token: $${S(total)}$. Teacher chia thế nào thì tổng vẫn vậy.`]
        : [`Bộ chấm nói ${word}. ${bad.length ? `Token ${bad.join(' và ')} đang ${sgn > 0 ? 'bị phạt' : 'được khen'}, trái với phán quyết.` : 'Không token nào trái với phán quyết.'}`, 'Cổng đóng ở token trái dấu, cho $0$. Token còn lại giữ nguyên độ lớn của teacher.', `Cộng bốn token: $${S(total)}$. Riêng token ${worst + 1} góp $${S(label[worst])}$.`]];
    return {p, q, sgn, ra, lr, gate, share, opd, label, off, total, caps, word};
  },
  make(v) {
    const c = this.calc(v), {p, q, sgn, ra, opd, label, off, total} = c, X = i => 112 + i * 80, Y0 = 98, U = 25, S = x => Math.abs(x) < .005 ? '0' : (x > 0 ? '+' : '−') + N(Math.abs(x), 2);
    return {
      caps: c.caps,
      draw(s) {
        const val = i => mix(ra ? mix(opd[i], sgn, s(2)) : opd[i], label[i], s(3)) * s(1), ver = s(2), col = sgn > 0 ? 'g' : 'r';
        const bar = i => {
          const z = val(i), h = Math.abs(z) * U, flag = !ra && off[i] && ver > 0, ghost = !ra && off[i] && s(3) > 0, g = Math.abs(opd[i]) * U, up = opd[i] > 0;
          return (ghost ? R(X(i) - 21, up ? Y0 - g : Y0, 42, g, 's3', {r: 3, s: 'l', da: '4 3', o: s(3)}) : '')
            + (h > .4 ? R(X(i) - 21, z > 0 ? Y0 - h : Y0, 42, h, z > 0 ? 'g' : 'r', {r: 3, o: flag ? 1 - .5 * ver : 1}) : '')
            + (ghost && s(3) > .5 ? T(X(i), up ? Y0 + 16 : Y0 - 8, 'tắt: 0', {z: 13, w: 700}) : T(X(i), ra ? (z > 0 ? Y0 + 17 : Y0 - 8) : z > .005 ? Y0 - h - 6 : Y0 + h + 15, S(z), {z: 13, w: 700}))
            + (flag && !ghost ? T(X(i), up ? Y0 + 16 : Y0 - 8, 'trái dấu', {z: 12, c: 'o', w: 700, o: ver}) : '');
        };
        return T(8, 38, 'student', {a: 'start', z: 12, c: 'd'}) + T(8, 52, '→ teacher', {a: 'start', z: 12, c: 'd'})
          + p.map((a, i) => T(X(i), 20, 'token ' + (i + 1), {z: 13, w: 700}) + T(X(i), 40, `${N(a, 2)} → ${N(q[i], 4)}`, {z: 12, c: 'd'})).join('')
          + L(76, Y0, 392, Y0, 'd', {w: 1.5})
          + (ver > 0 ? T(8, 130, 'bộ chấm:', {a: 'start', z: 12, c: 'd', o: ver}) + T(8, 147, c.word, {a: 'start', z: 13, w: 700, c: col, o: ver}) : '')
          + (s(1) > 0 ? p.map((_, i) => bar(i)).join('') : '')
          + (ra && ver > 0 ? L(76, Y0 - sgn * U, 392, Y0 - sgn * U, 'p', {w: 1.5, da: '5 4', o: ver}) : '')
          + (s(4) > 0 ? T(200, 252, 'tổng cả câu: ' + S(total), {z: 15, w: 700, c: total > 0 ? 'g' : 'r', o: s(4)}) : '');
      }
    };
  }
};

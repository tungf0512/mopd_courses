/* OV2: sáu token và núm β của DIAL-OPD. OV3: phép sửa sáu thành phố, chọn trước hay nhìn trước.
   `calc` dùng chung với bản 3D. Mọi số là ví dụ tự đặt trong bài. */
const {T, R, C, L, P, N, NM, mix, sum, seq, clamp} = K;

SCENE.ov2dial = {
  t: 'Vặn β, hai token nào được giữ?',
  q: 'Chỉ giữ hai token có điểm $s_\\beta=|r|^{1-\\beta}\\,|q-p|^{\\beta}$ cao nhất. Với $\\beta$ đang chọn, đó là hai token nào?',
  a: v => { const f = SCENE.ov2dial.calc(+v.b), k = f.keep.join(' và '); return k === 'E và F' ? `${k}. Chỉ nhìn tỉ số thì E lọt vào, dù cả student lẫn teacher đều cho nó dưới $1\\%$.` : k === 'A và F' ? `${k}. Nhân thêm độ lớn của xác suất thì E rơi xuống, còn F ở lại: student cho $0{,}5$ một thứ teacher coi là vô lý.` : `${k}. $\\beta$ quá lớn thì F cũng rớt, dù đó là chỗ teacher phản đối dữ nhất.`; },
  ctl: [['b', 'Núm β', [['0', 'β = 0'], ['1', 'β = 1'], ['2', 'β = 2']]]],
  TOK: {A: [.08, .8], B: [1e-4, .002], C: [.6, .3], D: [.9, .85], E: [.004, .00002], F: [.5, 1e-6]},
  score(p, q, b) { const r = Math.abs(Math.log(q / p)); return r < 1e-9 ? 0 : r ** (1 - b) * Math.abs(q - p) ** b; },
  calc(b) {
    const S = this, id = Object.keys(S.TOK), pts = id.map(k => S.TOK[k].map(Math.log10)), s = id.map(k => S.score(...S.TOK[k], b)), r = id.map(k => Math.log(S.TOK[k][1] / S.TOK[k][0])), top = [...s].sort((x, y) => y - x);
    return {b, id, pts, s, r, max: top[0], cut: top[1], keep: id.filter((_, i) => s[i] >= top[1])};
  },
  caps(f) {
    const e = f.s[4];
    return ['Sáu token student đã viết. Càng sang phải student càng tin, càng lên cao teacher càng tin. Ô mờ là nơi cả hai cho dưới $1\\%$: B và E nằm trong đó.',
      '$|r|$ đo xem token lệch khỏi đường chéo, nơi hai bên đồng ý, bao xa. F xa nhất, $13{,}12$. E đứng thứ hai, $5{,}30$.',
      f.b < .05 ? 'Với $\\beta=0$, hệ số nhân bằng $1$, nên điểm vẫn là $|r|$. Token hiếm và token thường được cân như nhau.' : `Nhân với $L^{\\beta}$, $\\beta=${NM(f.b, 1)}$. $L$ nhỏ khi cả $p$ lẫn $q$ nhỏ, nên điểm của E từ $5{,}30$ xuống $${NM(e, e < .01 ? 4 : 2)}$.`,
      `Hai điểm cao nhất là ${f.keep.join(' và ')}. Chỉ hai token này đi vào loss, bốn token kia vẫn nằm trong câu nhưng không được học.`];
  },
  make(v) {
    const S = this, f = S.calc(+v.b), f0 = S.calc(0), X = l => 226 + l * 29, Y = l => 24 - l * 29, lab = {A: [-13, 4], B: [-12, 4], C: [13, 14], D: [13, 0], E: [0, 20], F: [14, 4]};
    return {caps: S.caps(f), draw(s) {
      const g = s(3), m = s(2);
      return R(X(-6.5), Y(-2), 4.5 * 29, 4.5 * 29, 's3', {r: 2, o: .8}) + T(X(-6.3), Y(-6.2), 'cả hai dưới 1%', {a: 'start', z: 12, c: 'd'})
        + L(X(-6.5), Y(-6.5), X(0), Y(-6.5), 'd', {w: 1.5}) + L(X(-6.5), Y(-6.5), X(-6.5), Y(0), 'd', {w: 1.5}) + L(X(-6.5), Y(-6.5), X(0), Y(0), 'l', {w: 1.5, da: '4 4'})
        + T(X(0), 232, 'student tin hơn →', {a: 'end', z: 12, c: 'd'}) + T(X(-6.5) + 6, 32, '↑ teacher tin hơn', {a: 'start', z: 12, c: 'd'})
        + f.id.map((k, i) => { const [a, b] = f.pts[i], on = f.keep.includes(k), c = g > .5 ? (on ? 'o' : 'd') : 'b'; return (s(1) > 0 ? L(X(a), Y(b), X(a), mix(Y(b), Y(a), s(1)), f.r[i] > 0 ? 'g' : 'r', {w: 2.5, o: .7 * (on ? 1 : 1 - .7 * g)}) : '') + C(X(a), Y(b), on ? 6 + 2 * g : 6, c, {s: 's2', sw: 1.5}) + T(X(a) + lab[k][0], Y(b) + lab[k][1], k, {z: 14, w: 700, c: g > .5 && !on ? 'd' : 't'}); }).join('')
        + T(262, 24, s(2) > 0 ? 'điểm, β = ' + N(f.b, 1) : '|r|', {a: 'start', z: 13, c: 'd', o: s(1)})
        + f.id.map((k, i) => { const w = mix(f0.s[i] / f0.max, f.s[i] / f.max, m), val = m > .5 ? f.s[i] : f0.s[i], y = 40 + i * 30, on = f.keep.includes(k); return T(262, y + 14, k, {z: 14, w: 700, o: s(1)}) + R(276, y + 2, Math.max(1, 66 * w) * s(1), 16, g > .5 ? (on ? 'o' : 'd') : 'b', {r: 3, o: on ? 1 : 1 - .6 * g}) + T(394, y + 15, N(val, val < .01 ? 4 : 2), {a: 'end', z: 13, w: on && g > .5 ? 700 : 400, o: s(1)}); }).join('')
        + (g > 0 ? T(328, 240, 'giữ ' + f.keep.join(' và '), {z: 15, w: 700, c: 'o', o: g}) : '');
    }};
  }
};

SCENE.ov3aim = {
  t: 'Chỉ được đẩy hai thành phố',
  q: '“Thủ đô của Úc là…” Phép sửa chỉ được đụng vào hai token. Với cách chọn đang bật, lực lớn nào bị bỏ sót?',
  a: v => v.m === 'look' ? 'Không sót lực lớn nào. Tính phép sửa trên cả sáu thành phố trước, ta thấy ngay Melbourne cần hạ nhất, Canberra cần nâng nhất. Cosine với phép sửa đầy đủ là $0{,}975$.' : v.m === 'teacher' ? 'Bỏ sót lực đẩy Melbourne xuống. Teacher chỉ cho Melbourne $0{,}05$ nên nó không có mặt trong top-2 của teacher. Cosine còn $0{,}360$.' : 'Bỏ sót lực kéo Canberra lên. Student chỉ cho Canberra $0{,}08$ nên nó không có mặt trong top-2 của student. Tệ hơn, Sydney lại được kéo lên. Cosine $0{,}615$.',
  ctl: [['m', 'Chọn hai token bằng cách', [['teacher', 'top-2 của teacher'], ['student', 'top-2 của student'], ['look', 'nhìn hết rồi chọn']]]],
  CITY: ['Sydney', 'Melbourne', 'Perth', 'Canberra', 'Brisbane', 'Hobart'], P: [.5, .25, .1, .08, .05, .02], Q: [.3, .05, .05, .5, .06, .04],
  fix(p, q) { const r = p.map((x, i) => Math.log(x / q[i])), d = sum(p.map((x, i) => x * r[i])); return p.map((x, i) => x * (r[i] - d)); },
  cos(a, b) { return sum(a.map((x, i) => x * b[i])) / Math.sqrt(sum(a.map(x => x * x)) * sum(b.map(x => x * x))); },
  calc(m) {
    const S = this, full = S.fix(S.P, S.Q), rank = z => seq(6).sort((i, j) => z[j] - z[i]), keep = m === 'look' ? [rank(full)[0], rank(full)[5]] : rank(m === 'teacher' ? S.Q : S.P).slice(0, 2);
    const M = sum(full.filter(x => x > 0)), cut = z => { const t = sum(keep.map(i => z[i])); return keep.map(i => z[i] / t); }, part = m === 'look' ? [M, -M] : S.fix(cut(S.P), cut(S.Q)), out = seq(6, i => keep.includes(i) ? part[keep.indexOf(i)] : 0);
    return {m, full, keep, out, cos: S.cos(out, full)};
  },
  caps(f) {
    const S = this, [a, b] = f.keep.map(i => S.CITY[i]);
    return ['Student (xanh dương) tin Sydney nhất. Teacher (xanh lá) tin Canberra nhất, thứ mà student chỉ cho $0{,}08$.',
      'Phép sửa đầy đủ trên cả sáu token: Melbourne bị đẩy xuống $0{,}263$, Canberra được kéo lên $0{,}191$. Sydney gần như đứng yên, $0{,}023$.',
      f.m === 'look' ? `Đã thấy hết sáu lực rồi mới chọn: mỗi chiều lấy lực lớn nhất, được ${a} và ${b}.` : `Chọn theo xác suất của ${f.m}: ${a} và ${b}. Bốn token kia bị cắt trước khi ta biết chúng cần sửa bao nhiêu.`,
      `Phép sửa còn lại: ${a} ${f.out[f.keep[0]] > 0 ? 'xuống' : 'lên'}, ${b} ${f.out[f.keep[1]] > 0 ? 'xuống' : 'lên'}, mỗi bên $${NM(Math.abs(f.out[f.keep[0]]), 3)}$. Cosine với phép sửa đầy đủ là $${NM(f.cos, 3)}$.`];
  },
  make(v) {
    const S = this, f = S.calc(v.m), X = i => 52 + i * 61, y0 = 186, U = 172;
    const bar = (i, z, w, c, o) => R(X(i) - w / 2, z > 0 ? y0 : y0 + z * U, w, Math.max(1, Math.abs(z) * U), c, o);
    return {caps: S.caps(f), draw(s) {
      return S.CITY.map((n, i) => { const off = s(2) > 0 && !f.keep.includes(i), dim = {o: off ? 1 - .7 * s(2) : 1};
          return (s(2) > 0 && !off ? R(X(i) - 29, 6, 58, 232, 'o', {o: .13 * s(2), r: 8}) : '')
            + R(X(i) - 20, 88 - S.P[i] * 120, 18, S.P[i] * 120, 'b', {r: 3, ...dim}) + R(X(i) + 2, 88 - S.Q[i] * 120, 18, S.Q[i] * 120, 'g', {r: 3, ...dim})
            + T(X(i) - 13, 83 - S.P[i] * 120, N(S.P[i]), {z: 12, c: 'd', ...dim}) + T(X(i) + 14, 83 - S.Q[i] * 120, N(S.Q[i]), {z: 12, c: 'd', ...dim}) + T(X(i), 105, n, {z: 12, w: 700, ...dim}); }).join('')
        + L(22, 88, 388, 88, 'l', {w: 1}) + (s(1) > 0 ? L(22, y0, 388, y0, 'd', {w: 1.5, o: s(1)}) + T(388, 150, '↑ kéo lên', {a: 'end', z: 12, c: 'd', o: s(1)}) + T(388, 222, '↓ đẩy xuống', {a: 'end', z: 12, c: 'd', o: s(1)}) : '')
        + f.full.map((z, i) => s(1) > 0 ? bar(i, z * s(1), 26, s(3) > 0 ? 'none' : z > 0 ? 'r' : 'g', s(3) > 0 ? {s: 'd', da: '3 3', sw: 1.2, r: 2} : {r: 2, o: s(2) > 0 && !f.keep.includes(i) ? 1 - .6 * s(2) : 1}) : '').join('')
        + (s(3) > 0 ? f.keep.map(i => { const z = mix(f.full[i], f.out[i], s(3)); return bar(i, z, 16, z > 0 ? 'r' : 'g', {r: 2}); }).join('') + T(22, 254, 'cosine ' + N(f.cos, 3), {a: 'start', z: 15, w: 700, c: f.cos > .9 ? 'g' : 'r', o: s(3)}) : '');
    }};
  }
};

/* Toán nền: nghiệm của hệ, ridge, ràng buộc, lát cắt điều kiện, độ mịn, entropy của câu, momentum, checkpoint. */
const {T, R, C, L, P, N, pc, NM, mix, sum, seq, clamp, curve, axes, stage} = K;

/* LA1: mỗi phương trình là một mặt phẳng trong không gian ba ẩn. */
SCENE.la1meet = {
  t: 'Hai phương trình là hai mặt phẳng',
  q: 'Hệ có $x_1+2x_2=3$ và $x_3=4$: hai phương trình, ba ẩn. Mọi nghiệm hợp lại thành hình gì?',
  a: 'Một đường thẳng. Đầu vào có 3 chiều, hạng bằng 2, nên còn đúng 1 chiều được đi tự do.',
  ctl: [['e', 'Phương trình thứ hai', [['line', 'x₃ = 4'], ['same', '2x₁ + 4x₂ = 6'], ['none', '2x₁ + 4x₂ = 8']]]],
  make(v) {
    const m = v.e, X = (a, b) => 62 + a * 43 + b * 30, Y = (b, c) => 222 - b * 24 - c * 30, pt = (a, b, c) => [X(a, b), Y(b, c)];
    const wall = (r, lo = -1.1, hi = 1.6, top = 5) => [pt(r - 2 * lo, lo, 0), pt(r - 2 * hi, hi, 0), pt(r - 2 * hi, hi, top), pt(r - 2 * lo, lo, top)], flat = [pt(-.4, -1.3, 4), pt(5.4, -1.3, 4), pt(5.4, 1.7, 4), pt(-.4, 1.7, 4)];
    const pick = (l, s, n) => m === 'line' ? l : m === 'same' ? s : n;
    return {
      caps: ['Ba ẩn là ba trục. Khi chưa có phương trình nào, mọi điểm trong không gian đều được phép.',
        'Phương trình một, $x_1+2x_2=3$, chỉ giữ lại một mặt phẳng. Nó không nhắc tới $x_3$ nên mặt này dựng đứng.',
        pick('Phương trình hai, $x_3=4$, giữ lại một mặt phẳng khác, nằm ngang.', 'Phương trình hai, $2x_1+4x_2=6$, là phương trình một nhân đôi. Mặt phẳng của nó trùng khít mặt cũ.', 'Phương trình hai, $2x_1+4x_2=8$, có vế trái nhân đôi nhưng vế phải lệch. Mặt phẳng của nó song song với mặt cũ.'),
        pick('Nghiệm phải nằm trên cả hai mặt, nên chúng là đường giao: $(3-2t,\\,t,\\,4)$.', 'Nghiệm phải nằm trên cả hai mặt, mà hai mặt là một. Cả mặt phẳng đều là nghiệm.', 'Nghiệm phải nằm trên cả hai mặt, mà hai mặt không gặp nhau. Hệ vô nghiệm.'),
        pick('$(5,-1,4)$, $(3,0,4)$ và $(1,1,4)$ đều cho $Ax=(3,4)$. Mỗi lần đi thêm $(-2,1,0)$, đầu ra không nhúc nhích.', 'Đi theo $(-2,1,0)$ hay theo $(0,0,1)$, đầu ra vẫn là $(3,6)$. Có hai hướng tự do.', 'Khử Gauss cũng nói vậy: hàng hai trừ hai lần hàng một cho $0=2$.'),
        pick('Dời đường ấy song song về gốc, ta được hạt nhân. Số chiều của nó là $3-2=1$.', 'Dời mặt ấy song song về gốc, ta được hạt nhân. Hạng chỉ bằng 1 nên nó có $3-1=2$ chiều.', 'Hạng bằng 1 nên hạt nhân vẫn có $3-1=2$ chiều. Có hướng tự do, nhưng không có điểm nào để xuất phát.')],
      draw(s) {
        const o = pt(0, 0, 0), n0 = s(5);
        let h = L(...o, ...pt(6, 0, 0), 'd', {ar: 1, w: 1.5}) + L(...o, ...pt(0, 2, 0), 'd', {ar: 1, w: 1.5}) + L(...o, ...pt(0, 0, 5.6), 'd', {ar: 1, w: 1.5}) + T(334, 227, 'x₁', {c: 'd'}) + T(134, 168, 'x₂', {c: 'd'}) + T(46, 60, 'x₃', {c: 'd'});
        if (s(1)) h += P(wall(3), 'b', {f: 'b', z: 1, o: .32 * s(1), w: 1.5});
        if (s(2)) h += P(m === 'line' ? flat : wall(m === 'same' ? 3 : 4), 'o', {f: 'o', z: 1, o: .3 * s(2), w: 1.5});
        if (s(3)) h += m === 'line' ? L(...pt(5.2, -1.1, 4), ...pt(mix(5.2, -.2, s(3)), mix(-1.1, 1.6, s(3)), 4), 'g', {w: 4}) : m === 'same' ? P(wall(3), 'g', {z: 1, w: 4, o: s(3)}) : T(300, 60, 'không gặp nhau', {c: 'r', w: 700, o: s(3)});
        if (m !== 'none' && s(4)) h += [-1, 0, 1].map(t => C(...pt(3 - 2 * t, t, m === 'line' ? 4 : 2.4), 5.5 * s(4), 'r')).join('');
        if (n0) h += (m === 'line' ? L(...pt(2.2, -1.1, 0), ...pt(-1.4, .7, 0), 'p', {w: 4, o: n0}) : P(wall(0, -1.1, .6, 4), 'p', {z: 1, w: 2, o: n0, da: '5 4'})) + T(m === 'line' ? 160 : 210, 254, 'hạt nhân', {c: 'p', w: 700, o: n0});
        return h;
      }
    };
  }
};

/* LA2: vô số nghiệm nằm dọc một lòng máng, ridge bẻ máng thành bát. */
SCENE.la2ridge = {
  t: 'Vô số đáy, thêm phạt thì còn một',
  q: 'Phương trình $x_1+x_2=2$ có vô số nghiệm. Thêm phạt ridge với $\\lambda=2$, đáy của loss nằm ở đâu?',
  a: 'Ở $(\\tfrac12,\\tfrac12)$. Khoản phạt kéo mọi hệ số về phía 0, nên dự đoán chỉ còn 1 trong khi đích là 2.',
  ctl: [['l', 'Độ mạnh của phạt', [['2', 'λ = 2'], ['0.5', 'λ = 0,5'], ['8', 'λ = 8']]]],
  make(v) {
    const l = +v.l, m = 2 / (2 + l), X = a => 78 + a * 72, Y = b => 206 - b * 66, S = [[-.3, .9], [2.1, -.5], [1.9, 1.5]], E = S.map(([a, b]) => { const d = (2 - a - b) / 2; return [a + d, b + d]; });
    return {
      caps: ['Mỗi điểm là một cặp hệ số $(x_1,x_2)$. Loss là $\\tfrac12(x_1+x_2-2)^2$, chỉ hỏi tổng có bằng 2 không.',
        'Thả ba viên bi ở ba chỗ. Cả ba lăn tới loss bằng 0, nhưng dừng ở ba cặp hệ số khác nhau.',
        'Trong mọi điểm có loss bằng 0, điểm gần gốc nhất là $(1,1)$. Pseudoinverse chọn điểm này.',
        `Thêm $\\tfrac{\\lambda}{2}\\|x\\|^2$ với $\\lambda=${NM(l)}$. Giờ chỉ còn một đáy, tại $x_1=x_2=\\frac{2}{2+\\lambda}=${NM(m)}$, và ba viên bi cùng về đó.`,
        `Dự đoán ở đáy mới là $${NM(2 * m)}$, hụt đích $${NM(2 - 2 * m)}$. Ridge đang giải một bài toán khác.`],
      draw(s) {
        const pos = E.map((e, i) => stage([S[i], e, e, [m, m], [m, m]], s)), ring = seq(61, i => { const t = mix(-.42, 2.05, i / 60); return [X(Math.SQRT2 * Math.cos(t) * s(2)), Y(Math.SQRT2 * Math.sin(t) * s(2))]; });
        return axes(X(-.6), 14, 240, Y(-.6) - 14, '', '') + T(284, 238, 'x₁', {c: 'd'}) + T(20, 24, 'x₂', {c: 'd'}) + L(X(-.5), Y(2.5), X(2.5), Y(-.5), 'b', {w: 5, o: 1 - .65 * s(3)}) + T(214, 34, 'vạch xanh: loss bằng 0', {c: 'b', z: 13, o: 1 - s(3)})
          + C(X(0), Y(0), 4, 't') + T(X(0) - 12, Y(0) + 16, '0', {c: 'd'}) + (s(2) ? P(ring, 'd', {w: 1.5, da: '4 4', o: 1 - .6 * s(3)}) + C(X(1), Y(1), 6 * s(2), 'g') + T(X(1) + 14, Y(1) - 8, '(1; 1)', {a: 'start', c: 'g', o: s(2)}) : '')
          + pos.map(p => C(X(p[0]), Y(p[1]), 7, 'o')).join('')
          + (s(4) ? L(322, 206, 392, 206, 'd', {w: 1.5}) + L(328, 86, 388, 86, 't', {da: '4 3'}) + T(358, 78, 'đích 2', {z: 13}) + R(340, 206 - 120 * m * s(4), 36, 120 * m * s(4), 'o') + T(358, 226, N(2 * m), {w: 700, c: 'o', o: s(4)}) : '');
      }
    };
  }
};

/* CA2: điểm thấp nhất trên một con đường có gradient khác 0. */
SCENE.ca2path = {
  t: 'Thấp nhất trên con đường, chưa phải đáy bát',
  q: 'Ta chỉ được đi trên đường $x+y=1$. Ở điểm thấp nhất của $x^2+y^2$ trên đường ấy, gradient bằng bao nhiêu?',
  a: 'Bằng $(1,1)$, khác 0. Nó vuông góc với đường, nên không hướng nào được phép đi còn dốc xuống.',
  ctl: [['c', 'Con đường', [['1', 'x + y = 1'], ['1.6', 'x + y = 1,6'], ['0', 'x + y = 0']]]],
  make(v) {
    const c = +v.c, h = c / 2, X = a => 200 + a * 78, Y = b => 134 - b * 78, d0 = .8, zero = Math.abs(c) < 1e-9, pt = (a, b) => `(${NM(a)};\\,${NM(b)})`;
    return {
      caps: [`Loss là $x^2+y^2$, đáy ở gốc. Nhưng ta bị buộc phải đi trên đường $x+y=${NM(c)}$.`,
        `Bóng bắt đầu ở $${pt(h + d0, h - d0)}$, nơi loss bằng $${NM((h + d0) ** 2 + (h - d0) ** 2)}$. Nó chỉ được trượt dọc theo đường.`,
        `Dốc xuống nhất là hướng $-\\nabla f=${pt(-2 * (h + d0), -2 * (h - d0))}$. Một phần của nó nằm dọc theo đường, nên bóng còn trượt được.`,
        zero ? 'Bóng dừng ở $(0;\\,0)$. Đường này đi qua đúng đáy bát, nên gradient bằng 0.' : `Bóng dừng ở $${pt(h, h)}$. Gradient là $${pt(c, c)}$, khác 0, nhưng vuông góc với đường.`,
        zero ? 'Ràng buộc chẳng phải giữ gì cả: $\\nabla f+\\lambda(1,1)=0$ với $\\lambda=0$.' : `Sườn dốc kéo bóng, ràng buộc giữ lại bằng một lực vừa khít: $\\nabla f+\\lambda(1,1)=0$ với $\\lambda=${NM(-c)}$.`,
        zero ? 'Bỏ ràng buộc, bóng vẫn nằm yên. Nó đã ở đáy từ trước.' : 'Bỏ ràng buộc, bóng lăn tiếp về gốc. Tới đó gradient mới bằng 0.'],
      draw(s) {
        const d = mix(d0, 0, s(3)), p = [mix(h + d, 0, s(5)), mix(h - d, 0, s(5))], g = [-2 * p[0], -2 * p[1]], q = .33;
        return [.35, .7, 1.05, 1.4].map(r => C(X(0), Y(0), r * 78, 'n', {s: 'b', sw: 1.5, o: .55})).join('') + C(X(0), Y(0), 4, 'g') + T(X(0) - 18, Y(0) + 18, 'đáy', {c: 'g', z: 13})
          + L(X(h - .86), Y(h + .86), X(h + 1.2), Y(h - 1.2), 'p', {w: 3, o: 1 - .7 * s(5)})
          + (s(2) && Math.hypot(...g) > .1 ? L(X(p[0]), Y(p[1]), X(p[0] + g[0] * q * s(2)), Y(p[1] + g[1] * q * s(2)), 'r', {ar: 1, w: 3}) : '') + (s(4) && !s(5) && !zero ? L(X(p[0]), Y(p[1]), X(p[0] - g[0] * q * s(4)), Y(p[1] - g[1] * q * s(4)), 'g', {ar: 1, w: 3}) : '')
          + C(X(p[0]), Y(p[1]), 8, 'o') + (s(2) ? T(6, 238, 'đỏ: hướng dốc xuống', {a: 'start', c: 'r', z: 13, o: s(2) * (1 - s(5))}) : '') + (s(4) ? T(6, 255, 'xanh: lực giữ của ràng buộc', {a: 'start', c: 'g', z: 13, o: s(4) * (1 - s(5))}) : '');
      }
    };
  }
};

/* PB3: cắt đồi mật độ rồi phóng lát cắt lên cho diện tích bằng 1. */
SCENE.pb3slice = {
  t: 'Cắt ngọn đồi rồi phóng lát cắt',
  q: 'Cắt đồi ở $X=2$, chỗ đã rất thấp, rồi phóng cho diện tích bằng 1. So với lát giữa đồi, lát này rộng hay hẹp?',
  a: 'Rộng y như lát giữa đồi, chỉ dời tâm. Đồi thấp nghĩa là $X=2$ hiếm gặp, không có nghĩa là $Y$ khó đoán hơn.',
  ctl: [['x', 'Cắt ở đâu', [['2', 'X = 2'], ['1', 'X = 1'], ['0', 'X = 0']]], ['r', 'Tương quan', [['0.6', 'ρ = 0,6'], ['0.8', 'ρ = 0,8'], ['0', 'ρ = 0']]]],
  make(v) {
    const x = +v.x, r = +v.r, sd = Math.sqrt(1 - r * r), phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI), fx = phi(x), cond = (y, a) => phi((y - r * a) / sd) / sd, ref = Math.abs(x) < .05 ? 1.5 : 0;
    const X = y => 297 + y * 29, Y = z => 206 - z * 250, A = y => 96 + y * 27, B = a => 122 - a * 27;
    return {
      caps: [`Độ cao của đồi là mật độ chung của $X$ và $Y$, hai biến Gaussian có tương quan $\\rho=${NM(r)}$ (số minh họa). Thể tích cả đồi bằng 1.`,
        `Một dải rộng $0{,}1$ quanh $X=${NM(x)}$ chứa xác suất khoảng $${NM(fx * .1, 4)}$. Dải càng mỏng, số này càng gần 0.`,
        `Cắt đúng tại $X=${NM(x)}$. Lát cắt có diện tích $f_X(${NM(x)})=${NM(fx, 3)}$, chưa bằng 1.`,
        `Chia mọi độ cao trên lát cho $${NM(fx, 3)}$. Diện tích thành 1, và đó là mật độ của $Y$ khi biết $X=${NM(x)}$.`,
        `Phóng thêm lát ở $X=${NM(ref)}$ để so: tâm ở $${NM(r * ref)}$ và $${NM(r * x)}$, còn độ lệch chuẩn đều là $${NM(sd)}$.`],
      draw(s) {
        const ell = q => P(seq(49, i => { const t = i / 48 * 2 * Math.PI, a = Math.cos(t) * q, b = r * a + sd * Math.sin(t) * q; return [A(b), B(a)]; }), 'b', {w: 1.5, z: 1, f: 'b', o: .26}), k = mix(fx, 1, s(3)), m = 60;
        return T(96, 20, 'đồi nhìn từ trên', {c: 'd', z: 13}) + [2.6, 2, 1.4, .8].map(ell).join('') + (s(1) ? R(A(-3), B(x) - 3 + 2 * s(2), 6 * 27, 6 - 4 * s(2), 'o', {o: s(1), r: 0}) + T(96, 222, `cắt ở X = ${N(x)}`, {c: 'o', z: 13, o: s(1)}) : '') + T(96, 242, 'ngang: Y · dọc: X', {c: 'd', z: 12})
          + axes(204, 30, 186, 176, 'Y', '') + (s(4) ? P(curve(y => cond(y, ref), -3, 3, X, Y, m), 'd', {da: '5 4', o: s(4)}) : '') + (s(2) ? P([[X(-3), Y(0)], ...curve(y => cond(y, x) * k, -3, 3, X, Y, m), [X(3), Y(0)]], 'n', {f: 'o', o: .3 * s(2)}) + P(curve(y => cond(y, x) * k, -3, 3, X, Y, m), 'o', {o: s(2)}) + T(X(0), 248, `diện tích ${N(k, 3)}`, {c: 'o', w: 700, o: s(2)}) : '');
      }
    };
  }
};

/* IT7: chia đôi mọi ô thì trả thêm một bit. */
const cdf = z => { const a = Math.abs(z) / Math.SQRT2, t = 1 / (1 + .3275911 * a), e = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-a * a); return z >= 0 ? (1 + e) / 2 : (1 - e) / 2; };
const cells = (d, k) => { const w = 2 ** -k, len = d === 'half' ? .5 : 1; return d === 'norm' ? seq(Math.round(12 / w), i => cdf(-6 + i * w + w) - cdf(-6 + i * w)) : seq(Math.round(len / w), () => w / len); };
const bits = (d, k) => -sum(cells(d, k).map(p => p > 1e-15 ? p * Math.log2(p) : 0));
SCENE.it7halve = {
  t: 'Mỗi lần chia đôi ô, trả thêm một bit',
  q: 'Ta ghi một số thực bằng số thứ tự ô chứa nó. Chia đôi mọi ô một lần nữa thì cần thêm bao nhiêu bit?',
  a: 'Khoảng 1 bit, với mọi phân phối đủ trơn. Chia đôi là hỏi thêm một câu: nửa trái hay nửa phải?',
  ctl: [['d', 'Phân phối', [['one', 'đều trên (0; 1)'], ['half', 'đều trên (0; ½)'], ['norm', 'chuẩn tắc']]]],
  make(v) {
    const d = v.d, H = [1, 2, 3, 4].map(k => bits(d, k)), h = d === 'norm' ? Math.log2(2 * Math.PI * Math.E) / 2 : d === 'half' ? -1 : 0, X = i => 42 + i * 70, U = d === 'norm' ? 21 : 33, base = 172;
    const cap = (k, i) => { const n = cells(d, k).length, size = `Ô rộng $1/${2 ** k}$: `; return size + (d === 'norm' ? `trung bình cần $${NM(H[i])}$ bit để ghi số thứ tự ô${i ? `, hơn lần trước $${NM(H[i] - H[i - 1])}$` : ''}.` : n === 1 ? 'cả phân phối nằm gọn trong một ô, không cần bit nào.' : `có ${n} ô đều nhau, cần $${NM(H[i])}$ bit để ghi số thứ tự ô.`); };
    const end = h < 0 ? ' Số âm: ở cùng độ mịn, phân phối này cần bớt đúng 1 bit so với đoạn dài 1.' : h ? ' Phần còn lại, $\\log_2\\frac1\\Delta$, là giá của độ mịn.' : ' Đoạn dài đúng 1 là mốc 0.';
    return {
      caps: [...[1, 2, 3, 4].map(cap), `Lùi ngược từng bậc 1 bit về ô rộng 1, nơi độ mịn không tốn gì, ta đọc được $h=${NM(h, 3)}$ bit.${end}`],
      draw(s) {
        return T(8, 20, 'số bit để ghi số thứ tự ô', {a: 'start', c: 'd', z: 13}) + L(30, base, 390, base, 'd', {w: 1.5}) + H.map((z, i) => { const u = i ? s(i) : 1, x = X(i + 1); return R(x, base - z * U * u, 54, z * U * u, 'b', {r: 3}) + T(x + 27, base - z * U - 7, N(z), {w: 700, o: u}) + T(x + 27, 232, '1/' + 2 ** (i + 1), {c: 'd', o: u}); }).join('')
          + (s(4) ? (h < 0 ? R(X(0), base, 54, -h * U * s(4), 'r', {r: 3}) : R(X(0), base - h * U * s(4), 54, h * U * s(4), 'o', {r: 3})) + T(X(0) + 27, h < 0 ? base - 7 : base - h * U - 7, 'h = ' + N(h), {w: 700, c: h < 0 ? 'r' : 'o', o: s(4)}) + T(X(0) + 27, 232, '1', {c: 'd', o: s(4)}) : '') + T(200, 253, 'bề rộng ô', {c: 'd', z: 13});
      }
    };
  }
};

/* IT8: từng vị trí đều khó đoán, cả câu lại dễ. */
SCENE.it8echo = {
  t: 'Vị trí nào cũng năm mươi năm mươi',
  q: 'Chữ đầu là một lần tung đồng xu, năm chữ sau chép y nguyên chữ ấy. Entropy của cả câu 6 chữ bằng bao nhiêu?',
  a: 'Bằng $\\ln2$. Sau chữ đầu không còn gì mới, dù đứng riêng ở vị trí nào ta cũng thấy hai mặt ngang nhau.',
  ctl: [['s', 'Chữ sau chép chữ trước', [['1', 'luôn chép'], ['0.9', 'chép 90%'], ['0.5', 'tung lại (50%)']]]],
  make(v) {
    const q = +v.s, H1 = q > .9999 ? 0 : -(q * Math.log(q) + (1 - q) * Math.log(1 - q)), l2 = Math.log(2), H = l2 + 5 * H1, X = t => 34 + t * 58, count = t => q > .9999 ? 2 : 2 ** t;
    const step = t => seq(2 ** t, i => { let p = .5, y = 112; for (let j = 0; j < t; j++) { y += ((i >> j) & 1 ? 1 : -1) * 42 / 2 ** j; if (j) p *= ((i >> j) & 1) === ((i >> (j - 1)) & 1) ? q : 1 - q; } return {i, p, y}; }), lv = seq(6, t => step(t + 1));
    return {
      caps: ['Chữ đầu tiên là một lần tung đồng xu: ngửa hoặc sấp, mỗi mặt $\\tfrac12$. Entropy là $\\ln2\\approx0{,}693$ nat.',
        `Đứng riêng ở từng vị trí, ta luôn thấy ngửa $\\tfrac12$, sấp $\\tfrac12$. Cộng rời 6 vị trí được $6\\ln2\\approx${NM(6 * l2, 3)}$ nat.`,
        `Giờ đi theo từng câu. Sau 3 chữ có ${count(3)} đường đi được.`, `Sau 6 chữ có ${count(6)} câu${q > .9999 ? ', y như lúc đầu' : q > .501 ? ', nhưng câu nào ít đổi mặt thì có nhiều xác suất hơn' : ', câu nào cũng ngang nhau'}.`,
        `Entropy thật của cả câu là $\\ln2+5\\times${NM(H1, 3)}=${NM(H, 3)}$ nat, tương đương ${N(Math.exp(H), 1)} câu ngang nhau. Cộng rời thì ra $${NM(6 * l2, 3)}$.`],
      draw(s) {
        const on = t => t === 0 ? 1 : t < 3 ? s(2) : s(3); let h = '';
        lv.forEach((a, t) => a.forEach(n => { const u = on(t); if (n.p < 1e-6 || !u) return; const from = t ? lv[t - 1][n.i & (2 ** t - 1)].y : 112; h += L(X(t), from, mix(X(t), X(t + 1), u), mix(from, n.y, u), (n.i >> t) & 1 ? 'o' : 'b', {w: Math.max(.6, Math.sqrt(n.p) * 9)}); }));
        return h + seq(6, t => { const u = t ? s(1) : 1; return R(X(t + 1) - 14, 206, 13, 26 * u, 'b', {r: 1}) + R(X(t + 1) + 1, 206, 13, 26 * u, 'o', {r: 1}) + T(X(t + 1), 248, t + 1, {c: 'd', z: 13}); }).join('') + T(6, 222, 'từng', {a: 'start', c: 'd', z: 12}) + T(6, 236, 'vị trí', {a: 'start', c: 'd', z: 12})
          + (s(4) ? T(6, 14, `cả câu: ${N(H, 3)}`, {a: 'start', c: 'g', w: 700, o: s(4)}) + T(394, 14, `cộng rời: ${N(6 * l2, 3)}`, {a: 'end', c: 'r', w: 700, o: s(4)}) : '');
      }
    };
  }
};

/* OP1: số bước phải chờ theo độ cong và β. */
const wait = (a, b) => { const t = 1 + b - a, D = t * t - 4 * b, r = D < 0 ? Math.sqrt(b) : (Math.abs(t) + Math.sqrt(D)) / 2; return r < 1e-9 ? 1 : Math.log(100) / -Math.log(r); };
SCENE.op1wait = {
  t: 'Nhớ lâu hơn, chờ lâu hơn hay ngắn hơn?',
  q: 'Khe núi có vách dốc ($\\eta\\lambda=0{,}1$) và lòng thoải ($\\eta\\lambda=0{,}001$). Thêm momentum $\\beta=0{,}9$, hướng nào về đáy nhanh hơn trước?',
  a: 'Chỉ lòng khe, nhanh hơn chừng 11 lần. Vách dốc lắc qua lại nên chậm đi khoảng 2 lần.',
  ctl: [['b', 'Trí nhớ β', [['0.9', 'β = 0,9'], ['0.5', 'β = 0,5'], ['0.99', 'β = 0,99']]]],
  make(v) {
    const b = +v.b, a = [.1, .001], w0 = a.map(x => wait(x, 0)), w = a.map(x => wait(x, b)), n = z => N(Math.round(z)), X = d => 52 + d * 160, Y = z => 214 - (Math.log10(z) - 1) * 62, far = z => -Math.log10(1 - z), osc = (1 + b - a[0]) ** 2 < 4 * b;
    const vs = (x, y) => Math.abs(x / y - 1) < .02 ? 'như cũ' : x < y ? `nhanh hơn ${N(y / x, 1)} lần` : `chậm hơn ${N(x / y, 1)} lần`;
    return {
      caps: [`Chưa có momentum. Muốn khoảng cách tới đáy còn $1/100$, vách dốc cần ${n(w0[0])} bước, lòng khe cần ${n(w0[1])} bước.`,
        'Cho $\\beta$ tăng dần: thời gian chờ của mỗi hướng hạ tới một chỗ trũng rồi tăng trở lại. Hai chỗ trũng không trùng nhau.',
        `Lòng khe với $\\beta=${NM(b)}$: ${n(w[1])} bước, ${vs(w[1], w0[1])}.`,
        `Vách dốc với cùng $\\beta$: ${n(w[0])} bước, ${vs(w[0], w0[0])}.${osc ? ' Hai nghiệm $r$ là số phức nên nó vừa co vừa lắc.' : ''}`,
        `Phải đợi hướng chậm nhất, nên cả khe cần ${n(Math.max(...w))} bước, thay cho ${n(w0[1])} khi không có momentum.`],
      wait: w,
      draw(s) {
        const col = ['o', 'b'], u = [s(3), s(2)], pts = a.map((x, i) => [X(far(b * u[i])), Y(wait(x, b * u[i]))]);
        return axes(52, 28, 330, 186, '', 'số bước phải chờ') + [10, 100, 1000].map(z => T(46, Y(z) + 5, N(z), {a: 'end', c: 'd', z: 12}) + L(52, Y(z), 382, Y(z), 'l', {w: 1})).join('') + [0, .9, .99].map(z => T(X(far(z)), 232, N(z), {c: 'd', z: 13})).join('') + T(200, 252, 'β, càng phải nhớ càng lâu', {c: 'd', z: 13})
          + (s(1) ? a.map((x, i) => P(curve(z => wait(x, 1 - 10 ** -z), 0, 2.02 * s(1), X, Y, 90), col[i], {o: .75})).join('') : '') + pts.map((p, i) => C(...p, 7, col[i])).join('') + T(140, 62, 'lòng khe', {c: 'b', a: 'start', z: 13}) + T(140, 200, 'vách dốc', {c: 'o', a: 'start', z: 13})
          + (s(4) ? T(380, 46, `chờ ${n(Math.max(...w))} bước`, {a: 'end', w: 700, c: 'g', o: s(4)}) : '');
      }
    };
  }
};

/* BP1: kết quả nào nằm trong bộ nhớ, từ lúc nào tới lúc nào. Mỗi thanh: [tầng, lúc vào, lúc bỏ]. */
const life = v => {
  const n = 64, all = v === 'all', g = all ? 1 : +v, keep = [], redo = []; let t = n;
  if (all) { seq(n, i => keep.push([i, i + 1, n + 2 * (n - i)])); t = 3 * n; }
  else for (let j = n / g - 1; j >= 0; j--) { const t0 = t, a = j * g; seq(g, i => redo.push([a + i, t0 + i + 1, t0 + g + 2 * (g - i)])); t += 3 * g; keep.push([a, a + 1, t]); }
  return {keep, redo, end: t, all, g, m: n / g, count: x => [...keep, ...redo].filter(b => x >= b[1] && x < b[2]).length, first: all ? n + 32 : n + g, peak: all ? n : n / g + g};
};
SCENE.bp1ckpt = {
  t: 'Mỗi kết quả nằm trong bộ nhớ bao lâu?',
  q: 'Mạng 64 tầng, cứ 8 tầng lưu một mốc. Bộ nhớ đông nhất vào lúc nào?',
  a: 'Đầu lượt về, lúc tính lại đoạn cuối: 8 mốc vẫn còn đủ, cộng 8 tầng vừa tính lại là 16.',
  ctl: [['s', 'Cách lưu', [['all', 'lưu mọi tầng'], ['8', 'mốc cách 8 tầng'], ['4', 'mốc cách 4 tầng'], ['16', 'mốc cách 16 tầng']]]],
  make(v) {
    const f = life(v.s), X = t => 46 + t / 256 * 340, Y = l => 142 - l * 1.9, Z = c => 236 - c * 1.05, now = [12, 64, f.first, 160, f.end];
    return {
      caps: ['Lượt đi chạy từ tầng 1 lên tầng 64. Lượt về sẽ đi ngược lại, và tầng nào cũng cần mượn lại số của lượt đi.',
        f.all ? 'Hết lượt đi. Kết quả của cả 64 tầng đều đang nằm chờ, và đây là lúc bộ nhớ đông nhất.' : `Hết lượt đi. Chỉ có ${f.m} mốc nằm chờ, các tầng khác đã bỏ.`,
        f.all ? 'Lượt về đi từ tầng 64 xuống. Dùng xong tầng nào thì bỏ tầng ấy, nên bộ nhớ vơi dần.' : `Lượt về cần ${f.g} tầng cuối, nên phải chạy lại đoạn ấy từ mốc gần nhất. Lúc này có ${f.m} mốc cộng ${f.g} tầng, tổng là ${f.peak}.`,
        f.all ? 'Những tầng đầu phải nằm chờ lâu nhất, vì lượt về tới chúng sau cùng.' : `Xong đoạn nào thì bỏ cả đoạn lẫn mốc của nó. Đoạn sau lại tính lại ${f.g} tầng, nhưng số mốc đã ít đi.`,
        f.all ? 'Tổng công là 3 đơn vị: lượt đi 1, lượt về 2. Đỉnh bộ nhớ là 64.' : `Đỉnh bộ nhớ là ${f.peak} thay cho 64. Đổi lại phải chạy thêm một lượt đi: 4 đơn vị công thay cho 3.`],
      draw(s) {
        const t = stage(now.map(z => [z]), s)[0], bar = (b, c) => b[1] < t ? L(X(b[1]), Y(b[0]), X(Math.min(t, b[2])), Y(b[0]), c, {w: c === 'o' ? 2.4 : 1.4}) : '', pts = seq(257, i => i).filter(z => z <= t).map(z => [X(z), Z(f.count(z))]);
        return axes(46, 16, 342, 128, '', '') + T(40, 28, '64', {a: 'end', c: 'd', z: 12}) + T(40, 144, '1', {a: 'end', c: 'd', z: 12}) + T(20, 86, 'tầng', {c: 'd', z: 12}) + f.redo.map(b => bar(b, 'b')).join('') + f.keep.map(b => bar(b, f.all ? 'b' : 'o')).join('') + L(X(t), 14, X(t), 240, 'r', {w: 1.5, da: '4 3'})
          + axes(46, 166, 342, 72, '', '') + P(pts, 'g') + T(22, 200, 'đang', {c: 'd', z: 12}) + T(22, 214, 'giữ', {c: 'd', z: 12}) + T(388, 254, 'thời gian', {a: 'end', c: 'd', z: 12}) + (s(1) ? T(378, 184, `đỉnh ${s(2) || f.all ? f.peak : f.m}`, {a: 'end', c: 'g', w: 700, o: s(1)}) : '');
      }
    };
  }
};

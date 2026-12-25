/* Sampling, decoding, chấm likelihood và SFT: mỗi bài một cảnh riêng. `calc` là phần số, bản 3D dùng lại. */
const {T, R, C, L, P, N, pc, NM, mix, sum, seq, clamp, curve, rng, sig} = K;
const ease = u => u * u * (3 - 2 * u);

/* SD1: đặt giới hạn, bỏ câu bị cắt, câu ngắn bỗng phổ biến hơn */
SCENE.sd1limit = {
  t: 'Bỏ câu bị cắt, câu ngắn phình ra',
  q: 'Giới hạn 2 token. Bỏ hết câu bị cắt đi, câu rỗng chiếm bao nhiêu phần trong nhóm còn lại?',
  a: 'Chiếm 62,5%, dù trong tất cả các câu nó chỉ có 40%. Nhóm bị bỏ toàn là câu dài, nên câu ngắn nặng ký hơn hẳn.',
  ctl: [['L', 'Giới hạn số token', [['2', '2 token'], ['3', '3 token'], ['6', '6 token']]]],
  calc(v) {
    const n = Math.round(+v.L), left = seq(n + 1, i => .6 ** i), stop = seq(n, i => .4 * .6 ** i), many = left.map(x => Math.round(100 * x));
    return {n, left, stop, many, group: seq(n, i => many[i] - many[i + 1]), cut: left[n], done: 1 - left[n], share: .4 / (1 - left[n])};
  },
  make(v) {
    const d = SCENE.sd1limit.calc(v), H = 150, B = 214, X = i => 24 + i * 38;
    return {
      caps: ['Cho 100 câu cùng xuất phát. Ở mỗi lần chọn, $40\\%$ số câu đang viết dở sẽ chọn EOS và dừng.', 'Lần chọn đầu tiên: 40 câu dừng ngay. Đó là những câu rỗng.',
        d.n > 1 ? `Số còn lại viết thêm chữ $A$ rồi chọn tiếp. ${d.n > 2 ? 'Cứ mỗi lần lại bớt đi $40\\%$.' : 'Lần hai có $0{,}6\\times0{,}4=24\\%$ dừng.'}` : 'Giới hạn là 1 token nên không có lần chọn thứ hai.',
        `Chạm giới hạn ${d.n} token: $0{,}6^{${d.n}}=${NM(100 * d.cut, 1)}\\%$ số câu bị cắt ngang khi chưa kịp dừng.`,
        `Bỏ nhóm bị cắt: câu rỗng chiếm $${NM(.4)}/${NM(d.done, 3)}=${NM(100 * d.share, 1)}\\%$ nhóm còn lại, thay vì $40\\%$.`],
      draw(s) {
        const drop = s(4), t = i => i === 0 ? s(1) : clamp(s(2) * (d.n - 1) - i + 1, 0, 1), seen = i => i === 0 ? 1 : t(i - 1), k = mix(1, 1 / d.done, drop);
        let y = B, out = L(16, B, 296, B, 'd', {w: 1.5});
        seq(d.n, i => { const h = d.left[i] * H, a = d.stop[i] * H; if (!seen(i)) return; out += R(X(i), B - h, 28, h, 's3', {r: 2, o: seen(i)}) + R(X(i), B - h, 28, a, i ? 'g' : 'b', {r: 2, o: t(i)}) + (t(i) > .5 ? T(X(i) + 14, B - h - 6, pc(d.stop[i]), {z: 12, w: 700, c: i ? 'g' : 'b'}) : '') + T(X(i) + 14, B + 16, i + 1, {z: 12, c: 'd', o: seen(i)}); });
        if (s(3)) out += R(X(d.n), B - d.cut * H, 28, d.cut * H, 'r', {r: 2, o: s(3) * (1 - .75 * drop)}) + (s(3) > .5 ? T(X(d.n) + 14, B - d.cut * H - 6, pc(d.cut), {z: 12, w: 700, c: 'r', o: 1 - .6 * drop}) : '');
        out += T(16, 248, 'lần chọn thứ mấy', {a: 'start', z: 12, c: 'd'}) + (s(3) ? T(X(d.n) + 14, B + 16, 'cắt', {z: 12, c: 'r', o: s(3)}) : '');
        if (s(3)) {
          d.stop.forEach((x, i) => { const h = x * H * k; y -= h; out += R(330, y, 44, Math.max(.5, h - 1), i ? 'g' : 'b', {r: 1, o: s(3)}); });
          out += R(330, y - d.cut * H * (1 - drop), 44, d.cut * H * (1 - drop), 'r', {r: 1, o: s(3)}) + T(352, B - .4 * H * k / 2 + 5, pc(.4 * k), {z: 12, w: 700, c: 's2', o: s(3)}) + T(352, B + 16, 'câu rỗng', {z: 12, c: 'b', o: s(3)}) + T(352, 50, drop > .5 ? 'câu tự dừng' : 'tất cả câu', {z: 12, c: 'd', o: s(3)});
        }
        return out;
      }
    };
  }
};

/* SD2: hiếm ở một bước, thường ở một câu dài */
SCENE.sd2rare = {
  t: 'Một phần nghìn trong câu nghìn token',
  q: 'Một token có xác suất 0,1% ở mỗi bước. Viết câu dài 1000 token, bao nhiêu phần số câu gặp nó ít nhất một lần?',
  a: 'Khoảng 63%. Trung bình mỗi câu gặp đúng một lần, nhưng gần 37% số câu không gặp lần nào.',
  ctl: [['p', 'Thứ hiếm gặp', [['1', 'một token, 0,1%'], ['5', 'cả cái đuôi, 0,5%']]], ['n', 'Số token mỗi câu', [['1000', '1000'], ['200', '200'], ['20', '20']]]],
  calc(v) {
    // Lần gặp đầu đặt theo phân vị của phân phối chờ, nên số câu gặp khớp với công thức. Các lần sau gieo ngẫu nhiên.
    const n = +v.n, p = +v.p / 1000, r = rng(8), wait = () => -Math.log(1 - .999999 * r()), hits = seq(100, k => { const l = [-Math.log(1 - (k + .5) / 100)]; while (l.at(-1) < 5.2) l.push(l.at(-1) + wait()); return l; });
    const place = seq(100, i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const rows = hits.map((l, k) => ({at: place[k], pos: l.map(x => x / p).filter(x => x <= n)})), order = rows.map((q, i) => i).sort((a, b) => rows[a].pos.length - rows[b].pos.length || rows[a].at - rows[b].at); order.forEach((i, j) => { rows[i].rank = j; });
    const none = (1 - p) ** n, count = [0, 1, 2, 3].map(g => rows.filter(q => g === 3 ? q.pos.length > 2 : q.pos.length === g).length);
    return {n, p, rows, none, any: 1 - none, mean: n * p, count, top: Math.max(...rows.map(q => q.pos.length))};
  },
  make(v) {
    const d = SCENE.sd2rare.calc(v), X = a => 34 + a / 1000 * 250, name = +v.p === 1 ? 'token hiếm' : 'token vô lý', q = NM(1 - d.p, 3);
    return {
      caps: [`Có 100 câu, mỗi câu dài ${N(d.n)} token. Ở mỗi bước, xác suất gặp ${name} là $${NM(d.p, 3)}$.`, `Viết xong, trung bình mỗi câu gặp $${NM(d.n)}\\times${NM(d.p, 3)}=${NM(d.mean)}$ lần.`,
        `Xếp lại theo số lần gặp: $${q}^{${d.n}}\\approx${NM(100 * d.none, 1)}\\%$ số câu không gặp lần nào.`, `Vậy $1-${q}^{${d.n}}\\approx${NM(100 * d.any, 1)}\\%$ số câu gặp ít nhất một lần. Những câu gặp nhiều lần kéo trung bình lên.`],
      draw(s) {
        const g = ease(s(2)), now = d.n * s(1), Y = q => 26 + 2.1 * mix(q.at, 99 - q.rank, g);
        let y = 26 + 210, o = L(X(0), 242, X(1000), 242, 'd', {w: 1.5}) + T(X(0), 256, 'token 1', {z: 12, c: 'd', a: 'start'}) + T(X(1000), 256, 'token 1000', {z: 12, c: 'd', a: 'end'});
        d.rows.forEach(q => { const lit = s(3) * (q.pos.length ? 1 : 0); o += L(X(0), Y(q), X(d.n), Y(q), lit > .5 ? 'b' : 'd', {w: 1, o: .35}) + q.pos.filter(a => a <= now).map(a => C(X(a), Y(q), 1.7, 'r')).join(''); });
        if (s(2) > .6) d.count.forEach((c, i) => { const a = y, b = y - c * 2.1; y = b; if (!c) return; o += L(292, a - 1, 292, b + 1, i ? 'b' : 'd', {w: 3}) + (c > 5 ? T(300, (a + b) / 2 + 4, ['không lần nào', 'một lần', 'hai lần', 'từ ba lần'][i], {a: 'start', z: 12, w: i ? 500 : 700, c: i ? 'b' : 't'}) : ''); });
        return o + T(34, 16, '100 câu, mỗi câu một hàng', {a: 'start', z: 12, c: 'd'}) + (s(3) > .5 ? T(392, 16, 'có gặp: ' + pc(d.any), {a: 'end', z: 13, w: 700, c: 'b'}) : '');
      }
    };
  }
};

/* SD3: mọi phân phối ba token nằm trong một tam giác, temperature đi trên đó */
SCENE.sd3dome = {
  t: 'Temperature leo lên ngọn đồi entropy',
  q: 'Token C đã bị cấm. Tăng temperature lên thật cao thì phân phối tiến tới đâu?',
  a: 'Tới A và B mỗi bên một nửa. C có xác suất 0 thì temperature nào cũng không kéo nó sống lại.',
  ctl: [['m', 'Token được phép', [['all', 'cả A, B, C'], ['ban', 'cấm C']]]],
  calc(v, p = [.6, .3, .1]) {
    const ban = v.m === 'ban', base = ban ? [p[0] / (p[0] + p[1]), p[1] / (p[0] + p[1]), 0] : p, at = t => { const l = base.map(x => x > 0 ? Math.log(x) / t : -Infinity), m = Math.max(...l), e = l.map(x => x === -Infinity ? 0 : Math.exp(x - m)), z = sum(e); return e.map(x => x / z); };
    const H = q => sum(q.map(x => x > 1e-12 ? -x * Math.log(x) : 0)), stops = [p, at(1), at(.3), at(3), at(1e6)];
    // Đi đều theo 1/tau, nên điểm chạy đúng trên đường của temperature.
    const now = s => s(4) ? at(1 / mix(1 / 3, 1e-6, s(4))) : s(3) ? at(1 / mix(1 / .3, 1 / 3, s(3))) : s(2) ? at(1 / mix(1, 1 / .3, s(2))) : p.map((x, i) => mix(x, base[i], s(1)));
    return {ban, base, at, H, stops, now, p};
  },
  make(v) { return SCENE.sd3dome.film(SCENE.sd3dome.calc(v)); },
  film(d) {
    const S = q => `(${q.map(x => NM(x)).join(';\\,')})`, V = [[24, 206], [214, 206], [119, 42]], xy = q => [sum(q.map((x, i) => x * V[i][0])), sum(q.map((x, i) => x * V[i][1]))], c = d.stops;
    return {
      caps: [`Ba xác suất cộng lại bằng 1, nên mỗi phân phối là một điểm trong tam giác. Điểm này là $${S(d.p)}$.`,
        d.ban ? `Cấm C rồi chia lại: điểm trượt ra cạnh AB, thành $${S(c[1])}$, entropy $${NM(d.H(c[1]), 3)}$ nat.` : `Đo độ phân tán của nó bằng entropy: $${NM(d.H(c[1]), 3)}$ nat.`,
        `Hạ temperature xuống $0{,}3$: phân phối dồn về một phía, thành $${S(c[2])}$. Entropy là $${NM(d.H(c[2]), 3)}$.`, `Nâng temperature lên $3$: điểm quay lại rồi đi quá chỗ cũ, tới $${S(c[3])}$. Entropy lên $${NM(d.H(c[3]), 3)}$.`,
        d.ban ? 'Temperature lớn vô cùng: dừng ở giữa cạnh AB. Entropy tối đa chỉ là $\\ln2\\approx0{,}693$, và C vẫn bằng 0.' : 'Temperature lớn vô cùng: mọi token bằng nhau. Entropy đạt tối đa, $\\ln3\\approx1{,}099$.'],
      draw(s) {
        const q = d.now(s), way = seq(41, i => xy(d.at(1 / mix(1 / .3, 1e-6, i / 40)))), h = d.H(q), B = 206;
        const tau = s(4) ? 1 / mix(1 / 3, 1e-6, s(4)) : s(3) ? 1 / mix(1 / .3, 1 / 3, s(3)) : 1 / mix(1, 1 / .3, s(2));
        return P(V, 'd', {z: 1, f: 's2', w: 1.5}) + (s(2) ? P(way, 'o', {w: 2, o: .35 + .3 * s(2), da: '4 4'}) : '') + V.map((p, i) => T(p[0] + (i === 1 ? 4 : i ? 0 : -4), p[1] + (i === 2 ? -8 : 18), 'ABC'[i], {w: 700, c: d.ban && i === 2 && s(1) > .5 ? 'r' : 'b'})).join('') + C(...xy([1 / 3, 1 / 3, 1 / 3]), 3, 'd') + C(...xy(q), 7, 'o')
          + L(246, B, 390, B, 'd', {w: 1.5}) + q.map((x, i) => R(252 + i * 34, B - x * 130, 24, x * 130, 'b', {r: 3}) + T(264 + i * 34, B - x * 130 - 6, N(x), {z: 12, w: 700}) + T(264 + i * 34, B + 18, 'ABC'[i], {z: 13, c: 'd'})).join('')
          + (s(1) ? R(362, B - h * 118, 24, h * 118, 'g', {r: 3, o: s(1)}) + T(374, B - h * 118 - 6, N(h), {z: 12, w: 700, c: 'g', o: s(1)}) + T(371, B + 18, 'entropy', {z: 12, c: 'g', o: s(1)}) : '') + (s(2) ? T(119, 246, 'temperature ' + (tau > 60 ? 'rất lớn' : N(tau, 1)), {c: 'o', w: 700}) : '');
      }
    };
  }
};

/* SD5: hai nhánh, một cây cầu rộng và một cây cầu hẹp */
SCENE.sd5bridge = {
  t: 'Cầu rộng, cầu hẹp',
  q: 'Đi nhánh A thì 90% viết xong hợp lệ, đi nhánh B chỉ 10%. Ta cấm token sai ở từng bước. Trong các câu viết ra, B chiếm bao nhiêu?',
  a: 'Vẫn 50%. Cấm từng bước chỉ hỏi còn đường nào không, chẳng hỏi đường ấy rộng hay hẹp. Trong các câu hợp lệ của chính mô hình, B chỉ có 10%.',
  ctl: [['m', 'Cách bảo đảm hợp lệ', [['free', 'viết tự do, bỏ câu hỏng'], ['mask', 'cấm ở từng bước']]], ['b', 'Khả năng viết xong hợp lệ nếu đi B', [['0.1', '0,1'], ['0.5', '0,5'], ['0.9', '0,9']]]],
  calc(v) { const mask = v.m === 'mask', lanes = [9, Math.round(10 * v.b)], ok = lanes.map(l => mask ? 50 : 5 * l), all = ok[0] + ok[1]; return {mask, lanes, ok, all, share: ok.map(x => x / all)}; },
  make(v) {
    const d = SCENE.sd5bridge.calc(v), b = NM(d.lanes[1] / 10), nm = 'AB', dot = (j, x, y) => [x + (j % 10) * 9, y + Math.floor(j / 10) * 11];
    return {
      caps: ['Có 100 câu đứng trước ngã rẽ: nhánh A hoặc nhánh B.', 'Hai nhánh có xác suất bằng nhau, nên mỗi nhánh nhận 50 câu.',
        d.mask ? `Từng bước, token sai bị cấm. Câu nào sắp hỏng cũng bị nắn vào lối còn mở, dù ở B chỉ mở ${d.lanes[1]} trên 10 lối.` : `Mô hình viết tự do. Nhánh A hỏng ${50 - d.ok[0]} câu, nhánh B hỏng ${50 - d.ok[1]} câu.`,
        d.mask ? `Không câu nào bị bỏ, nên B vẫn chiếm $50\\%$. Trong các câu hợp lệ của mô hình, B chỉ có $${NM(100 * 5 * d.lanes[1] / (45 + 5 * d.lanes[1]), 1)}\\%$.` : `Trong ${d.all} câu hợp lệ, B chiếm $\\frac{0{,}5\\times${b}}{0{,}5\\times0{,}9+0{,}5\\times${b}}=${NM(100 * d.share[1], 1)}\\%$.`],
      draw(s) {
        const a = ease(s(1)), g = ease(s(2)), Y = [40, 152];
        return [0, 1].map(i => T(172, Y[i] - 10, `nhánh ${nm[i]}`, {z: 13, w: 700, c: i ? 'o' : 'b', o: a}) + R(158, Y[i] - 2, 28, 62, 's3', {r: 3, o: a}) + seq(10, l => R(160, Y[i] + l * 6, 24, 4, l < d.lanes[i] ? 'g' : d.mask ? 'd' : 'r', {r: 1, o: a * (l < d.lanes[i] ? 1 : .3)})).join('')
          + seq(50, j => { const bad = !d.mask && j >= d.ok[i], p0 = dot(j + i * 50, 24, 60), p1 = dot(j, 58, Y[i] + 4), p2 = bad ? [165 + (j % 3) * 6, Y[i] + 28] : dot(j, 206, Y[i] + 4), p = g ? p1.map((x, z) => mix(x, p2[z], g)) : p0.map((x, z) => mix(x, p1[z], a)); return C(p[0], p[1], 3.4, bad && g > .3 ? 'r' : a < .15 ? 'd' : i ? 'o' : 'b', {o: bad ? 1 - g : 1}); }).join('')
          + (s(3) ? T(306, Y[i] + 22, `${d.ok[i]} câu`, {a: 'start', z: 13, o: s(3)}) + T(306, Y[i] + 42, pc(d.share[i]), {a: 'start', z: 17, w: 700, c: i ? 'o' : 'b', o: s(3)}) : '')).join('') + (a > .5 ? T(172, 236, 'xanh: lối viết hợp lệ', {z: 12, c: 'g', o: a}) : '');
      }
    };
  }
};

/* SD6: lợi ích kỳ vọng là thể tích */
SCENE.sd6mbr = {
  t: 'Nộp câu nào thì được nhiều điểm nhất?',
  q: 'Sự thật là A, B, C với xác suất 0,4; 0,35; 0,25. B và C giống nhau 0,9, A thì khác hẳn. Nên nộp câu nào?',
  a: 'Nộp B. Khi sự thật là B ta được trọn điểm, khi sự thật là C ta vẫn được 0,9. Cộng lại là $0{,}575$, hơn hẳn $0{,}4$ của A.',
  ctl: [['s', 'B và C giống nhau', [['0.9', '0,9'], ['0.5', '0,5'], ['0.1', '0,1']]]],
  calc(v) { const s = +v.s, q = [.4, .35, .25], u = [[1, 0, 0], [0, 1, s], [0, s, 1]], U = u.map(r => sum(r.map((x, i) => x * q[i]))), top = Math.max(...U), win = U.map(x => top - x < 1e-9); return {s, q, u, U, top, win, who: 'ABC'.split('').filter((_, i) => win[i])}; },
  make(v) {
    const d = SCENE.sd6mbr.calc(v), H = 130, B = 206, X = i => 22 + i * 126, W = 104, c = ['b', 'o', 'p'], x0 = r => sum(d.q.slice(0, r)) * W, s = NM(d.s);
    return {
      caps: ['Mỗi khung là một câu ta có thể nộp. Trong khung, ba dải là ba sự thật có thể xảy ra, dải nào dễ xảy ra hơn thì rộng hơn.', 'Nộp trúng sự thật thì được trọn 1 điểm.', `B và C giống nhau $${s}$: nộp câu này mà sự thật là câu kia thì vẫn được $${s}$ điểm.`,
        `Gộp điểm theo xác suất: $U(A)=0{,}4$; $U(B)=0{,}35+${s}\\times0{,}25=${NM(d.U[1], 3)}$; $U(C)=0{,}25+${s}\\times0{,}35=${NM(d.U[2], 3)}$.`,
        d.who.length > 1 ? `${d.who.join(' và ')} hòa nhau, cùng được $${NM(d.top, 3)}$ điểm. Luật hòa sẽ quyết định.` : d.who[0] === 'A' ? 'A thắng: B và C khác nhau quá nên không đỡ được cho nhau.' : `Nộp ${d.who[0]}, dù A là câu có xác suất cao nhất.`],
      draw(S) {
        const g = ease(S(3));
        return d.u.map((r, a) => R(X(a), B - H, W, H, 's2', {r: 2, s: 'l'}) + r.map((x, i) => { const t = a === i ? S(1) : S(2), low = sum(r.slice(0, i).map((z, j) => z * d.q[j])) * H; return x * t < .001 ? '' : R(X(a) + mix(x0(i), 0, g), B - mix(0, low, g) - mix(x * t, x * d.q[i], g) * H, mix(d.q[i] * W, W, g) - 1, Math.max(.6, mix(x * t, x * d.q[i], g) * H - .8), c[i], {r: 1}); }).join('')
          + (g < .5 ? d.q.map((z, i) => T(X(a) + x0(i) + z * W / 2, B + 16, 'ABC'[i], {z: 12, c: c[i]})).join('') : T(X(a) + W / 2, B - d.U[a] * H - 7, N(d.U[a], 3), {w: 700, c: S(4) > .5 && d.win[a] ? 'g' : 't'}) + (S(4) > .5 && d.win[a] ? R(X(a) - 3, B - H - 3, W + 6, H + 6, 'n', {s: 'g', sw: 2.5}) : '')) + T(X(a) + W / 2, 60, 'nộp ' + 'ABC'[a], {w: 700})).join('') + T(200, 246, g < .5 ? 'dải ngang: sự thật · độ cao: điểm nhận được' : 'điểm trung bình khi nộp mỗi câu', {z: 12, c: 'd'});
      }
    };
  }
};

/* SD8: trọng số trải ra sàn, chỗ không có mẫu thì vẫn trống */
SCENE.sd8weight = {
  t: 'Trọng số lấp được chỗ nào?',
  q: 'Top-2 đã cắt token C, nên trong mẫu không có C. Nhân trọng số $\\pi/q$ thì có ước lượng được xác suất gặp C không?',
  a: 'Không. Chẳng có mẫu C nào để nhân, nên ước lượng luôn là 0 trong khi đáp án là 0,1. Thêm bao nhiêu mẫu cũng vậy.',
  ctl: [['c', 'Phần $q$ chừa cho C (%)', [['0', '0%: top-2 đã cắt C'], ['1', '1%'], ['10', '10%: q trùng π']]]],
  calc(v) { const c = Math.round(+v.c), n = [200 - 2 * c, 100 - c, 3 * c], pi = [180, 90, 30], w = n.map((x, i) => x ? pi[i] / x : 0); return {c, n, pi, w, est: c ? .1 : 0, got: c ? 300 : 270}; },
  make(v) {
    const d = SCENE.sd8weight.calc(v), c = ['b', 'g', 'r'], U = 15.5, B = 206, X = i => 32 + i / 300 * 336, at = (l, i) => sum(l.slice(0, i)), w = d.w.map(x => NM(x));
    return {
      caps: ['Chia sàn thành 300 ô theo $\\pi=(0{,}6;\\,0{,}3;\\,0{,}1)$: 180 ô cho A, 90 ô cho B, 30 ô cho C.', `Sinh 300 mẫu từ $q$: ${d.n[0]} mẫu A, ${d.n[1]} mẫu B, ${d.n[2] || 'không có'} mẫu C${d.n[2] ? '' : ' nào'}. Đây là số minh họa, lấy đúng bằng kỳ vọng.`,
        `Nhân trọng số $\\pi/q$: mỗi mẫu A nặng $${w[0]}$, mỗi mẫu B nặng $${w[1]}$, ${d.c ? `mỗi mẫu C nặng $${w[2]}$` : 'còn C không có mẫu nào để nhân'}.`,
        d.c ? `Trải trọng số ra, mỗi ô nhận đúng 1: cả 300 ô kín chỗ. Ước lượng cho C là $30/300=0{,}1$${d.c < 5 ? `, nhưng dựa cả vào ${d.n[2]} mẫu` : ''}.` : 'Trải trọng số ra, mỗi ô nhận đúng 1: chỉ kín 270 ô. Phần của C vẫn trống, ước lượng là 0 thay vì $0{,}1$.'],
      draw(s) {
        const g = ease(s(3)), up = ease(s(2)), a = s(1);
        return L(32, B, 368, B, 'd', {w: 1.5}) + d.pi.map((x, i) => R(X(at(d.pi, i)), B + 5, x / 300 * 336 - 2, 9, c[i], {r: 2, o: .55}) + T(X(at(d.pi, i) + x / 2), B + 30, `${'ABC'[i]} ${pc(x / 300)}`, {z: 12, c: c[i]})).join('') + T(32, 254, 'dải dưới: phần mà π dành cho mỗi token', {a: 'start', z: 12, c: 'd'})
          + (a ? d.n.map((x, i) => { if (!x) return ''; const l = mix(at(d.n, i), at(d.pi, i), g), m = mix(x, d.pi[i], g), h = mix(mix(1, d.w[i], up), 1, g) * U * a; return R(X(l), B - h, m / 300 * 336 - 1.5, h, c[i], {r: 1}) + (up > .5 && g < .5 ? T(clamp(X(l + m / 2), 40, 360), B - h - 7, '× ' + N(d.w[i]), {z: 12, w: 700, c: c[i]}) : ''); }).join('') : '')
          + (g > .5 ? T(200, 40, `ước lượng cho C: ${N(d.est)}`, {z: 16, w: 700, c: d.c ? 'g' : 'r'}) + (d.c ? '' : R(X(270), B - U, 33, U, 'n', {s: 'r', da: '3 3', r: 1}) + T(X(285), B - U - 8, 'trống', {z: 12, w: 700, c: 'r'})) : '');
      }
    };
  }
};

/* LM2: 2 và 32 gộp thành 8, vì 2 × 32 = 8 × 8 */
SCENE.lm2tiles = {
  t: '2 và 32 gộp lại thành mấy?',
  q: 'Hai tài liệu có cùng số token, perplexity 2 và 32. Perplexity của cả hai gộp lại là bao nhiêu?',
  a: 'Bằng 8. Hai token ghép nhau có $2\\times32=64$ khả năng, và $64=8\\times8$. Số 17 tương ứng với tận 289 khả năng.',
  ctl: [['m', 'Độ dài hai tài liệu', [['hai', 'dài bằng nhau'], ['ba', 'bài dễ dài gấp ba']]]],
  make(v) {
    const ba = v.m === 'ba', c = 11, sq = (x, y, col, o) => R(x, y, c - 1.5, c - 1.5, col, {r: 1.5, o});
    return {
      caps: ['Perplexity 2 nghĩa là ở mỗi token, mô hình phân vân như đang chọn đều giữa 2 khả năng. Bài khó thì giữa 32.', ba ? 'Ba token bài dễ đi cùng một token bài khó: $2\\times2\\times2\\times32=256$ khả năng.' : 'Một token bài dễ đi cùng một token bài khó: $2\\times32=64$ khả năng.',
        ba ? 'Muốn một con số chung cho cả bốn token, ta xếp lại cho bốn chiều bằng nhau: $4\\times4\\times4\\times4=256$.' : 'Muốn một con số chung cho cả hai token, ta xếp lại cho hai cạnh bằng nhau: $8\\times8=64$.',
        ba ? 'Trung bình cộng là $(3\\times2+32)/4=9{,}5$. Nó đòi $9{,}5^4\\approx8145$ khả năng, gấp 32 lần số thật.' : 'Trung bình cộng là $17$. Nó đòi $17\\times17=289$ khả năng, gấp hơn 4 lần số thật.',
        ba ? 'Tính bằng bit cho gọn: $(3\\times1+5)/4=2$ bit mỗi token, nên perplexity gộp là $2^2=4$.' : 'Tính bằng bit cho gọn: $(1+5)/2=3$ bit mỗi token, nên perplexity gộp là $2^3=8$.'],
      draw(s) {
        const g = ease(s(2)), n = ba ? 256 : 64, rows = n / 32, one = s(1), side = ba ? 16 : 8, out = [];
        seq(n, i => {
          const x = i % 32, y = Math.floor(i / 32), p0 = [24 + x * c, 96 + y * c + (ba ? 4 * Math.floor(y / 2) : 0)], k = [i % side, Math.floor(i / side)], gap = z => ba ? 5 * Math.floor(z / 4) : 0, p1 = [(ba ? 30 : 40) + k[0] * c + gap(k[0]), (ba ? 34 : 48) + k[1] * c + gap(k[1])];
          if (y && !one) return; out.push(sq(mix(p0[0], p1[0], g), mix(96 + (p0[1] - 96) * one, p1[1], g), g > .5 ? 'g' : 'o', y ? one : 1));
        });
        return out.join('') + (g < .4 ? T(24, 86, 'bài khó: 32 khả năng', {a: 'start', z: 13, c: 'o'}) + (one < .5 ? seq(2, i => sq(24, 150 + i * c, 'b')).join('') + T(42, 164, 'bài dễ: 2 khả năng', {a: 'start', z: 13, c: 'b'}) : T(24, 230, `tất cả: ${rows} × 32 = ${n} khả năng`, {a: 'start', w: 700})) : '')
          + (g > .9 ? T(ba ? 250 : 40, ba ? 60 : 162, ba ? '4 × 4 × 4 × 4' : '8 × 8 = 64', {a: 'start', w: 700, c: 'g', z: 15}) : '')
          + (s(3) ? ba ? T(250, 100, 'thử 9,5: cần', {a: 'start', z: 13, c: 'r', o: s(3)}) + T(250, 118, '8145 khả năng', {a: 'start', z: 13, w: 700, c: 'r', o: s(3)}) : R(190, 24, 17 * c, 17 * c, 'r', {o: .18 * s(3), r: 2}) + R(190, 24, 17 * c, 17 * c, 'n', {s: 'r', o: s(3), r: 2}) + T(190 + 17 * c / 2, 122, '17 × 17 = 289', {w: 700, c: 'r', o: s(3)}) : '')
          + (s(4) ? T(ba ? 250 : 40, ba ? 160 : 200, `gộp lại: ${ba ? 4 : 8}`, {a: 'start', w: 700, z: 18, c: 'g', o: s(4)}) : '');
      }
    };
  }
};

/* SF1: câu hỏi bị che loss nhưng vẫn đứng trên một con dốc */
SCENE.sf1slope = {
  t: 'Che loss ở câu hỏi, dốc vẫn còn',
  q: 'Loss ở phần câu hỏi đã bị che hết. Học một bước, biểu diễn $u$ của câu hỏi có đổi không?',
  a: 'Có. Câu trả lời đọc $u$ qua $z=wu$, nên loss của câu trả lời vẫn dốc theo $u$ và đẩy $u$ từ $1$ lên $1{,}2689$.',
  ctl: [['w', 'Câu trả lời đọc câu hỏi mạnh cỡ nào ($w$)', [['1', 'w = 1'], ['0', 'w = 0'], ['-1', 'w = −1']]]],
  calc(v, u0 = 1) { const w = +v.w, loss = (u, b = w) => Math.log(1 + Math.exp(-b * u)), grad = u => -w * sig(-w * u), walk = [u0]; seq(10, () => walk.push(walk.at(-1) - grad(walk.at(-1)))); return {w, u0, loss, grad, walk, prob: u => sig(w * u), at: s => { const t = s(5) * 9 + s(4), k = Math.min(9, Math.floor(t)); return mix(walk[k], walk[k + 1], t - k); }}; },
  make(v) { return SCENE.sf1slope.film(SCENE.sf1slope.calc(v)); },
  film(d) {
    const {w, u0} = d, z = NM(w), g = d.grad(u0), X = a => 200 + a * 58, Y = b => 206 - b * 42, still = !w || Math.abs(g) < 1e-9;
    return {
      caps: [`Biểu diễn của câu hỏi là một số, đang là $u=${NM(u0)}$. Câu trả lời đọc nó qua $z=wu$ với $w=${z}$.`, 'Che loss ở câu hỏi: phần này bằng 0 với mọi $u$. Mặt đất phẳng lì, tự nó không đẩy $u$ đi đâu.',
        `Câu trả lời thì được chấm: loss là $-\\log\\sigma(wu)=${NM(d.loss(u0), 3)}$. ${still ? 'Với $w=0$, nó như nhau ở mọi $u$.' : 'Nó thay đổi khi $u$ thay đổi.'}`, `Độ dốc theo $u$ là $-w\\,\\sigma(-z)=${NM(g, 4)}$. ${still ? 'Phẳng, vì câu trả lời không hề đọc câu hỏi.' : 'Nó khác 0, dù câu hỏi không bị chấm.'}`,
        still ? `Học một bước: $u$ vẫn là $${NM(d.walk[1], 4)}$, xác suất đúng vẫn là $${NM(d.prob(d.walk[1]))}$.` : `Học một bước với learning rate 1: $u$ thành $${NM(d.walk[1], 4)}$, xác suất đúng từ $${NM(d.prob(u0))}$ lên $${NM(d.prob(d.walk[1]))}$.`,
        still ? 'Học mười bước cũng thế: không có đường đọc thì không có đường cho gradient về.' : `Sau mười bước: $u=${NM(d.walk[10])}$, xác suất đúng là $${NM(d.prob(d.walk[10]))}$. Suốt đoạn đường này câu hỏi vẫn bị che loss.`],
      draw(s) {
        const u = d.at(s), y = d.loss(u), dir = -Math.sign(g) * 46 * Math.min(1, Math.abs(d.grad(u)) * 2 + .3), lift = s(2);
        return L(56, 206, 384, 206, 'd', {w: 1.5}) + T(384, 224, 'biểu diễn câu hỏi u', {a: 'end', z: 12, c: 'd'}) + (s(1) ? L(58, 206, 380, 206, 'b', {w: 4, o: .6 * s(1)}) + T(58, 224, 'loss của câu hỏi: 0', {a: 'start', z: 12, c: 'b', o: s(1)}) : '')
          + (lift ? P(curve(a => d.loss(a), -2.4, 3.1, X, b => 206 - (206 - Y(b)) * lift).filter(p => p[1] > 28), 'o') + T(200, 18, 'loss của câu trả lời', {z: 12, c: 'o', o: lift}) : '') + L(X(u), 206, X(u), mix(206, Y(y), lift), 'd', {w: 1.5, da: '3 3'}) + C(X(u), mix(206, Y(y), lift), 8, 'g') + C(X(u), 206, 4, 't')
          + (s(3) && Math.abs(g) > 1e-9 ? L(X(u), Y(y) - 20, X(u) + dir * s(3), Y(y) - 20, 'g', {ar: 1, w: 3}) : '') + T(200, 250, `u = ${N(u)} · xác suất đúng ${N(d.prob(u))}`, {w: 700});
      }
    };
  }
};

/* KL và các loss sở thích, mỗi bài một cảnh riêng: PG4, DP2, DP3, DP4, IP1, IP2, SP1. `calc` là phần số, bản 3D dùng lại. */
const {T, R, C, L, P, N, pc, NM, mix, sum, seq, clamp, curve, sig, stage} = K;
const ease = u => u * u * (3 - 2 * u), sp = z => Math.log(1 + Math.exp(z)), n4 = z => NM(z, 4), fit = (pts, lo, hi) => pts.filter(p => p[1] >= lo && p[1] <= hi);

/* PG4: chữ p đứng ở hai chỗ, trong công thức và trong batch. Mỗi chỗ là một đường đạo hàm. */
SCENE.pg4paths = {
  t: 'Chữ $p$ đứng ở hai chỗ',
  q: 'Ước lượng này cho đúng giá trị KL. Backward thẳng qua nó trên batch đã lấy, có ra đúng độ dốc của KL không?',
  a: v => { const d = SCENE.pg4paths.calc(v); return d.same ? 'Ở đây thì có, nhưng chỉ vì $p$ trùng $q$: KL đang ở đáy nên mọi độ dốc đều bằng 0.' : d.k1 ? `Không. Batch đứng yên cho độ dốc trung bình bằng $0$, trong khi KL thật dốc $${n4(d.all)}$. Cả độ dốc nằm ở chỗ batch lẽ ra phải đổi theo policy.` : `Không. Batch đứng yên chỉ thấy $p-q=${n4(d.gx)}$, còn KL thật dốc $${n4(d.all)}$. Phần lệch nằm ở chỗ batch lẽ ra phải đổi theo policy.`; },
  ctl: [['m', 'Ước lượng', [['k1', 'k1'], ['k3', 'k3']]], ['p', 'Policy cho A', [['0.5', '50%'], ['0.2', '20%'], ['0.8', '80%, trùng q']]]],
  calc(v) {
    const k1 = v.m === 'k1', q = [.8, .2], p0 = +v.p, x0 = Math.log(p0 / (1 - p0)), pr = x => [sig(x), 1 - sig(x)], ell = (x, a) => Math.log(pr(x)[a] / q[a]), est = (x, a) => k1 ? ell(x, a) : q[a] / pr(x)[a] - 1 + ell(x, a);
    // Lf(x, y): công thức dùng policy x, batch lấy từ policy y. Đường chéo x = y là KL thật.
    const Lf = (x, y) => sum(pr(y).map((m, a) => m * est(x, a))), D = x => sum(pr(x).map((m, a) => m * ell(x, a))), same = Math.abs(p0 - .8) < 1e-9;
    const all = same ? 0 : p0 * (ell(x0, 0) - D(x0)), gx = k1 || same ? 0 : p0 - q[0];
    return {k1, q, p0, x0, pr, Lf, D, kl: D(x0), all, gx, gy: all - gx, same};
  },
  make(v) {
    const d = SCENE.pg4paths.calc(v), X = x => 40 + (x + 1.6) / 4.1 * 215, Y = z => 176 - z * 70, name = d.k1 ? 'k_1' : 'k_3';
    return {
      caps: [`Policy cho A xác suất $${NM(100 * d.p0, 0)}\\%$, tham chiếu cho $80\\%$. Lấy batch từ chính policy rồi tính trung bình của $${name}$: ra $${n4(d.kl)}$, đúng bằng KL.`,
        d.same ? 'KL thật: policy nhích thì batch cũng được lấy lại theo policy mới. Ở đây $p$ trùng $q$ nên KL đang ở đáy, độ dốc bằng $0$.' : `KL thật: policy nhích thì batch cũng phải được lấy lại theo policy mới. Đi như thế, độ dốc theo logit của A là $${n4(d.all)}$.`,
        d.same ? 'Backward trên batch đã lấy: batch đứng yên, chỉ công thức nhích. Ở đáy thì nó cũng thấy độ dốc $0$.' : d.k1 ? 'Backward trên batch đã lấy: batch đứng yên, chỉ công thức nhích. Mỗi mẫu đòi hạ log-xác suất của chính nó, hai nhóm kéo ngược nhau, nên độ dốc là $0$.' : `Backward trên batch đã lấy: batch đứng yên, chỉ công thức nhích. Độ dốc nó thấy là $p-q=${n4(d.gx)}$.`,
        d.same ? 'Đường còn lại, đi theo chiều của batch, ở đây cũng phẳng: $0+0=0$.' : `Phần bị bỏ quên là độ dốc theo chiều của batch: $${n4(d.gy)}$. Cộng hai đường: $${n4(d.gx)}+(${n4(d.gy)})=${n4(d.all)}$.`,
        `Nhân mỗi mẫu với $w=p/\\mu$ và cho gradient chạy qua cả $w$: batch vẫn đứng yên mà độ dốc đã đủ $${n4(d.all)}$.`],
      draw(s) {
        const e = ease(s(4)), cut = x => mix(d.Lf(x, d.x0), d.D(x), e), g = mix(d.gx, d.all, e), px = X(d.x0), py = Y(d.kl), tan = (m, c, o) => { const h = .75; return L(X(d.x0 - h), Y(d.kl - m * h), X(d.x0 + h), Y(d.kl + m * h), c, {w: 2, da: '5 4', o}); };
        const row = (y, name, z, c, o) => T(332, y - 9, name, {z: 12, c, o}) + L(332, y - 3, 332, y + 11, 'd', {w: 1, o}) + R(Math.min(332, 332 + z * 150), y, Math.abs(z) * 150, 8, c, {r: 2, o}) + T(332, y + 25, N(z, 4).replace('-', '−'), {z: 12, w: 700, o});
        return L(40, Y(0), 255, Y(0), 'd', {w: 1.5}) + L(40, 28, 40, 244, 'd', {w: 1.5}) + [.2, .5, .8].map(p => { const x = X(Math.log(p / (1 - p))); return L(x, Y(0) - 3, x, Y(0) + 3, 'd', {w: 1.5}) + T(x, 258, pc(p), {z: 12, c: 'd'}); }).join('') + T(46, 22, 'trung bình của ước lượng', {a: 'start', z: 12, c: 'd'})
          + (s(1) ? P(fit(curve(d.D, -1.6, 2.5, X, Y), 28, 246), 'b', {o: s(1)}) + tan(d.all, 'b', s(1)) + T(X(2.5), Y(d.D(2.5)) - 8, 'KL thật', {a: 'end', z: 12, c: 'b', o: s(1)}) : '')
          + (s(2) ? P(fit(curve(cut, -1.6, mix(-1.6, 2.5, s(2)), X, Y), 28, 246), 'r') + tan(g, 'r', s(2)) : '') + C(px, py, 7, 'o')
          + T(332, 34, 'độ dốc tại chấm', {z: 12, c: 'd'}) + (s(1) ? row(64, 'KL thật', d.all, 'b', s(1)) : '') + (s(2) ? row(126, e > .5 ? 'batch có trọng số' : 'batch đứng yên', g, 'r', s(2)) : '') + (s(3) ? row(188, 'bị bỏ quên', d.gy * (1 - e), 'p', s(3)) : '');
      }
    };
  }
};

/* DP2: hệ số đẩy c = β·σ(−βδ) theo β. Với δ = 0 là đường thẳng, với δ > 0 lên rồi xuống. */
SCENE.dp2ridge = {
  t: 'Hai vai của $\\beta$ trong hệ số đẩy',
  q: 'Một cặp đã có $\\delta=3$. Tăng $\\beta$ từ $0{,}1$ lên $1$ rồi lên $2$, hệ số đẩy của cặp ấy đổi ra sao?',
  a: v => { const d = SCENE.dp2ridge.calc(v), [a, b, c] = d.three.map(d.fmt); return d.kind === 0 ? `Tăng dần: $${a}$, $${b}$, $${c}$. ${d.d ? 'Cặp này mới nhỉnh hơn tham chiếu một chút, nên thừa số $\\beta$ đứng ngoài vẫn thắng.' : 'Ở $\\delta=0$ phần chưa tin luôn là một nửa, nên $c=\\beta/2$.'}` : `Lên rồi xuống: $${a}$, $${b}$, $${c}$. Thừa số $\\beta$ đứng ngoài tăng, nhưng $\\sigma(-\\beta\\delta)$ tụt nhanh hơn vì cặp bão hòa sớm.`; },
  ctl: [['d', 'Khoảng cách δ', [['3', 'δ = 3'], ['1', 'δ = 1'], ['0', 'δ = 0']]]],
  M0: 1.2784645,  // nghiệm của m·σ(m) = 1: đỉnh của c nằm ở βδ = M0
  calc(v) {
    const d = +v.d, c = b => b * sig(-b * d), bs = [.1, 1, 2], three = bs.map(c), M0 = SCENE.dp2ridge.M0, top = d > 0 ? M0 / d : Infinity, fmt = z => NM(z, z < .01 ? 5 : 4);
    return {d, c, bs, three, top, peak: d > 0 ? M0 * sig(-M0) / d : Infinity, kind: three[2] > three[1] ? 0 : three[1] > three[0] ? 2 : 1, fmt, own: 1.2 * Math.max(...seq(45, i => c(i * .05)))};
  },
  make(v) {
    const d = SCENE.dp2ridge.calc(v), X = b => 46 + b / 2.2 * 330, dl = NM(d.d), un = b => sig(-b * d.d);
    return {
      caps: [`Một cặp đang có $\\delta=${dl}$. Hệ số đẩy của nó là $c=\\beta\\,\\sigma(-\\beta\\delta)$. Ta thử ba giá trị $\\beta$.`,
        ...d.bs.map((b, i) => `$\\beta=${NM(b)}$: phần chưa tin nhãn là $\\sigma(${NM(-b * d.d)})=${NM(100 * un(b), 2)}\\%$, nhân với $${NM(b)}$, được $c=${d.fmt(d.three[i])}$.`),
        d.d === 0 ? 'Nối cả đường: với $\\delta=0$ phần chưa tin luôn là một nửa, nên $c=\\beta/2$. Một đường thẳng đi lên, không có đỉnh.' : d.top > 2.2 ? `Nối cả đường: $c$ còn đang lên. Đỉnh của nó nằm ở chỗ $\\beta\\delta\\approx1{,}28$, tức tận $\\beta\\approx${NM(d.top)}$.` : `Nối cả đường: $c$ lên tới đỉnh $${NM(d.peak, 3)}$ ở $\\beta\\approx${NM(d.top)}$ rồi tụt. Đỉnh luôn nằm ở chỗ $\\beta\\delta\\approx1{,}28$.`,
        'Mọi $\\delta$ cạnh nhau: tại $\\delta=0$ là dốc thẳng $\\beta/2$. Cặp càng xếp đúng rõ thì đỉnh càng thấp và càng lùi về phía $\\beta$ nhỏ.'],
      draw(s) {
        const top = mix(d.own, Math.max(d.own, .62), ease(s(5))), Y = c => 214 - c / top * 168, fam = [0, 1, 2, 3].filter(z => z !== d.d), line = (z, c, o, w) => P(fit(curve(b => b * sig(-b * z), 0, 2.2, X, Y), 40, 215), c, {o, w});
        return L(46, 214, 384, 214, 'd', {w: 1.5}) + L(46, 34, 46, 214, 'd', {w: 1.5}) + T(384, 232, 'β', {a: 'end', z: 13, c: 'd'}) + T(52, 28, 'hệ số đẩy c', {a: 'start', z: 12, c: 'd'}) + [0, 1, 2].map(b => T(X(b), 232, N(b), {z: 12, c: 'd'})).join('')
          + (s(5) ? fam.map(z => line(z, 'd', .55 * s(5), 1.8) + (() => { const b = z ? Math.min(2.05, 1.7 / z + .25) : .62 * top * 2, y = Y(b * sig(-b * z)); return y > 46 ? T(X(b) + (z ? 5 : -8), y - 6, 'δ = ' + z, {a: z ? 'start' : 'end', z: 12, c: 'd', o: s(5)}) : ''; })()).join('') : '')
          + (s(4) ? P(fit(curve(d.c, 0, 2.2 * s(4), X, Y), 40, 215), 'b') : '')
          + (s(4) > .9 && d.top <= 2.2 ? C(X(d.top), Y(d.peak), 5, 'g') + (s(5) < .5 ? T(X(d.top), Y(d.peak) - 22, 'đỉnh ' + N(d.peak, 3), {z: 12, c: 'g', w: 700}) : '') : '')
          + d.bs.map((b, i) => { const u = s(i + 1), y = Y(d.three[i] * u); return u ? L(X(b), 214, X(b), y, 'o', {w: 2}) + C(X(b), y, 5, 'o') + (s(5) < .5 ? T(X(b) + (i ? 0 : 6), y - 9, N(d.three[i], d.three[i] < .01 ? 5 : 4), {z: 12, w: 700, o: u, a: i ? 'middle' : 'start'}) : '') : ''; }).join('');
      }
    };
  }
};

/* DP3: cộng là xếp chồng, chia độ dài là san đều trên chiều dài câu. Câu ngắn san ra vẫn cao. */
SCENE.dp3pour = {
  t: 'Cộng thì chồng lên, chia thì san ra',
  q: 'Tính theo tổng, câu được chọn đang thắng với hiệu $+0{,}5$. Đổi sang chia mỗi câu cho độ dài của nó, hiệu ấy thành bao nhiêu?',
  a: v => ({1: 'Thành $-0{,}5$. Câu ba token san ra chỉ còn $0{,}5$ mỗi token, câu một token vẫn giữ $1$. Dấu đảo ngược.', 2: 'Thành đúng $0$. Hai câu san ra cùng còn $0{,}5$ mỗi token, và cặp này thôi không dạy được gì.', 3: 'Thành $+0{,}167$, tức $0{,}5/3$. Hai câu dài bằng nhau nên chia độ dài chỉ như đổi $\\beta$, dấu giữ nguyên.'})[SCENE.dp3pour.calc(v).n],
  ctl: [['n', 'Câu bị loại dài', [['1', '1 token'], ['2', '2 token'], ['3', '3 token']]]],
  calc(v) {
    // Tổng 1,5 và 1 là của DP3.4. Cách chia cho từng token là minh họa.
    const n = clamp(Math.round(+v.n), 1, 3), w = [.7, .5, .3], l = [[1], [.6, .4], [.5, .3, .2]][n - 1], mw = .5, ml = 1 / n;
    return {n, w, l, sw: 1.5, sl: 1, mw, ml, ds: .5, dm: Math.abs(mw - ml) < 1e-9 ? 0 : mw - ml};
  },
  make(v) {
    const d = SCENE.dp3pour.calc(v), U = 62, B = 204, sg = z => (z > 0 ? '+' : '') + NM(z, 3), sn = z => (z > 0 ? '+' : z < 0 ? '−' : '') + N(Math.abs(z), 3), col = z => z > 0 ? 'g' : z < 0 ? 'r' : 'd';
    return {
      caps: ['Mỗi khối là một token. Độ cao là log-ratio của token ấy: điểm của mô hình đang học trừ điểm của tham chiếu. Tổng mỗi câu lấy từ DP3.4, cách chia cho từng token là minh họa.',
        'Cộng: xếp chồng các khối. Câu được chọn cao $1{,}5$, câu bị loại cao $1$. Hiệu là $+0{,}5$, câu được chọn đang thắng.',
        'Chia cho độ dài: san chồng khối ra cho đều trên cả chiều dài câu. Câu được chọn dài ba token nên chỉ còn cao $1{,}5/3=0{,}5$.',
        d.n === 1 ? 'Câu bị loại chỉ có một token nên san ra vẫn cao $1$. Hiệu thành $0{,}5-1=-0{,}5$: dấu đã đảo.' : d.n === 2 ? 'Câu bị loại dài hai token nên còn $1/2=0{,}5$. Hiệu thành đúng $0$.' : 'Câu bị loại cũng dài ba token nên còn $1/3\\approx0{,}333$. Hiệu là $0{,}167$, vẫn dương.',
        `Với $\\beta=0{,}1$: margin theo tổng là $${sg(.05)}$, theo trung bình là $${sg(.1 * d.dm)}$. ${d.dm < 0 ? 'Cùng một mô hình, cùng một cặp, hai cách tính kể hai chuyện ngược nhau.' : d.dm ? 'Hai câu dài bằng nhau thì chia độ dài chỉ như đổi $\\beta$ thành $\\beta/3$.' : 'Theo trung bình, cặp này trông như mô hình chưa hề phân biệt hai câu.'}`],
      draw(s) {
        const e = [ease(s(1)), ease(s(2)), ease(s(3))], xs = [24, 112], cs = ['b', 'o'], rows = [d.w, d.l], sums = [d.sw, d.sl], means = [d.mw, d.ml]; let o = L(14, B, 392, B, 'd', {w: 1.5});
        rows.forEach((r, q) => {
          let base = 0; r.forEach((h, i) => { const x = xs[q] + i * 26, tx = 214 + q * 40, u = e[0]; o += R(x, B - h * U, 22, h * U, cs[q], {r: 2, o: .28}) + R(mix(x, tx, u), B - h * U - mix(0, base * U, u), mix(22, 30, u), h * U - (u > .98 ? .8 : 0), cs[q], {r: 2}); base += h; });
          const m = means[q], lv = q ? e[2] : e[1];
          if (lv) o += L(xs[q] - 4, B - m * U, xs[q] + r.length * 26, B - m * U, 't', {da: '4 3', w: 1.8, o: lv}) + R(310 + q * 40, B - m * U * lv, 30, m * U * lv, cs[q], {r: 2}) + (lv > .6 ? T(325 + q * 40, B - m * U - 7, N(m, 3), {z: 12, w: 700}) : '');
          if (e[0] > .6) o += T(229 + q * 40, B - sums[q] * U - 7, N(sums[q]), {z: 12, w: 700});
          o += T(xs[q] + r.length * 13 - 2, B + 16, q ? 'bị loại' : 'được chọn', {z: 12, c: cs[q]});
        });
        const fin = s(4);
        return o + T(102, 24, 'từng token', {z: 12, c: 'd'}) + T(249, 24, 'cộng', {z: 12, c: 'd', o: Math.max(.3, e[0])}) + T(345, 24, 'chia độ dài', {z: 12, c: 'd', o: Math.max(.3, e[1])})
          + (e[0] > .6 ? T(249, B + 16, 'hiệu ' + sn(d.ds), {z: 12, w: 700, c: 'g'}) : '') + (e[2] > .6 ? T(345, B + 16, 'hiệu ' + sn(d.dm), {z: 12, w: 700, c: col(d.dm)}) : '')
          + (fin ? T(249, B + 36, 'm = ' + sn(.05), {z: 12, c: 'g', o: fin}) + T(345, B + 36, 'm = ' + sn(.1 * d.dm), {z: 12, c: col(d.dm), o: fin}) + T(102, B + 36, 'margin với β = 0,1', {z: 12, c: 'd', o: fin}) : '');
      }
    };
  }
};

/* DP4: điểm của câu là độ cao. Cặp đã so là thanh cứng giữ một hiệu. Mảnh không ai nối thì trôi lên xuống tự do. */
SCENE.dp4float = {
  t: 'Hai mảnh, một mảnh trôi tự do',
  q: 'Nhân xác suất của cả D và E lên 8 lần rồi chuẩn hóa lại. Loss trên các cặp đã so có nhận ra thay đổi ấy không?',
  a: v => { const d = SCENE.dp4float.calc(v); return !d.cd ? `Không. Ba hiệu điểm y nguyên nên loss vẫn $0{,}4055$ ở cả ba cặp, dù mảnh D–E đã đi từ $30\\%$ tới $${NM(100 * d.share(d.d), 1)}\\%$.` : d.move === 0 ? 'Lần này thì không: cặp C–D lệch đúng bằng lúc đầu, chỉ đổi phía, nên loss của nó vẫn $0{,}752$.' : `Có. Ba cặp cũ vẫn $0{,}4055$, nhưng cặp C–D nối hai mảnh nên loss của nó ${d.move > 0 ? 'tăng' : 'giảm'} từ $0{,}752$ ${d.move > 0 ? 'lên' : 'xuống'} $${NM(d.lcd(d.d), 3)}$.`; },
  ctl: [['e', 'Dữ liệu', [['no', 'chưa ai so hai mảnh'], ['cd', 'thêm cặp C hòa D']]], ['d', 'Mảnh D–E', [['3', 'nhân 8'], ['1', 'nhân 2'], ['-3', 'chia 8']]]],
  calc(v) {
    // Trọng số trong mỗi mảnh: bên thắng gấp đôi bên thua. d là số lần gấp đôi của cả mảnh D–E. Cặp C–D có nửa số phiếu cho mỗi bên (minh họa).
    const d = +v.d, cd = v.e === 'cd', raw = z => [4, 2, 1, 2 * 2 ** z, 2 ** z], pi = z => { const r = raw(z), t = sum(r); return r.map(x => x / t); }, share = z => 3 * 2 ** z / (7 + 3 * 2 ** z);
    const lcd = z => { const m = -Math.log(2 * 2 ** z); return (sp(-m) + sp(m)) / 2; }, df = lcd(d) - lcd(0);
    return {d, cd, raw, pi, share, lcd, one: Math.log(1.5), move: !cd || Math.abs(df) < 1e-9 ? 0 : Math.sign(df), k: 2 ** d};
  },
  make(v) {
    const d = SCENE.dp4float.calc(v), kk = d.k >= 1 ? `nhân với $${NM(d.k)}$` : `chia cho $${NM(1 / d.k)}$`, X = [58, 108, 158, 252, 312], Y = z => 150 - z * 24, pcs = z => NM(100 * z, 1) + '\\%';
    return {
      caps: ['Năm câu trả lời, ba cặp đã được so: A với B, B với C, D với E. Độ cao của mỗi câu là điểm của nó, tức $\\log(\\pi/q)$. Hình tròn càng to thì xác suất càng lớn.',
        `Mỗi cặp chỉ ấn định một hiệu điểm: bên thắng gấp đôi bên thua, nên margin là $\\ln2$ và loss là $0{,}4055$.${d.cd ? ' Cặp C–D có số phiếu chia đôi (minh họa), loss $0{,}752$.' : ''} Mảnh D–E đang giữ $30\\%$.`,
        d.d === 0 ? 'Để nguyên mảnh D–E ở chỗ cũ. Hãy kéo nó lên hoặc xuống để xem dữ liệu có phản đối không.' : `Dời cả mảnh D–E: xác suất của D và E cùng ${kk}. ${d.cd ? `Ba cặp cũ vẫn $0{,}4055$, còn cặp C–D ${d.move ? `đổi từ $0{,}752$ thành $${NM(d.lcd(d.d), 3)}$` : 'vẫn $0{,}752$, chỉ lệch sang phía kia'}.` : 'Ba hiệu điểm không đổi, nên loss vẫn $0{,}4055$ ở cả ba cặp.'}`,
        `Chuẩn hóa lại cho tổng bằng 1: mảnh D–E giờ chiếm $${pcs(d.share(d.d))}$, mảnh A–B–C còn $${pcs(1 - d.share(d.d))}$.`,
        d.cd ? `Có cặp nối hai mảnh thì chỉ một độ cao là tốt nhất: D ngang C, tức mảnh D–E còn một nửa lúc đầu, loss của cặp ấy là $\\ln2\\approx0{,}693$.${Math.abs(d.d + 1) < 1e-9 ? ' Bạn đang đứng đúng chỗ đó.' : ''}` : 'Không cặp nào nối hai mảnh, nên dữ liệu không nói được mảnh nào phải cao hơn. Mọi độ cao của mảnh D–E đều khớp dữ liệu như nhau.'],
      draw(s) {
        const z = d.d * ease(s(2)), tot = mix(1, sum(d.raw(z)) / 10, ease(s(3))), m = d.raw(z).map(x => x / 10 / tot), h = [2, 1, 0, 1 + z, z], r = m.map(x => 4 + 24 * Math.sqrt(x)), edge = (i, j, c, o = {}) => L(X[i], Y(h[i]), X[j], Y(h[j]), c, {w: 3, ...o});
        const lc = d.lcd(z), sh = sum(m.slice(3)) / sum(m);
        return L(346, 34, 346, 246, 'l', {w: 1.5, da: '3 4'}) + R(36, Y(0) + 28, 146, 6, 's3', {r: 3}) + R(226, Y(z) + 28, 112, 6, 'p', {r: 3, o: .55})
          + edge(0, 1, 'd') + edge(1, 2, 'd') + edge(3, 4, 'd') + (d.cd ? edge(2, 3, lc > .7 ? 'r' : 'g', {da: '6 4'}) : '')
          + m.map((x, i) => C(X[i], Y(h[i]), r[i], i < 3 ? 'b' : 'p') + T(X[i], Y(h[i]) + 4, 'ABCDE'[i], {z: 12, w: 700, c: 's2'})).join('')
          + (s(1) ? T(18, 22, `loss mỗi cặp đã so: ${N(d.one, 4)}` + (d.cd ? ` · cặp C–D: ${N(lc, 3)}` : ''), {a: 'start', z: 12, w: 700, o: s(1)}) : '') + T(382, 256, `mảnh D–E giữ ${pc(sh)}`, {a: 'end', z: 12, c: 'p', w: 700}) + T(18, 256, 'cao hơn: điểm lớn hơn', {a: 'start', z: 12, c: 'd'});
      }
    };
  }
};

/* IP1: IPO lấy thẳng tỉ lệ thắng làm điểm, nên dù cả làng chọn A, policy tối ưu vẫn dưới 100%. */
SCENE.ip1ceiling = {
  t: 'Cả làng chọn A, IPO vẫn chừa phần cho B',
  q: 'Giả sử $100\\%$ người chấm đều thích A hơn B. Policy tối ưu của IPO sẽ nói A bao nhiêu phần?',
  a: v => { const d = SCENE.ip1ceiling.calc(v); return `Dưới $100\\%$: với $\\tau=${NM(d.tau)}$ là $\\sigma(1/(2\\tau))\\approx${NM(100 * d.edge, 1)}\\%$. Điểm của IPO là tỉ lệ thắng nên hai câu chênh nhau nhiều nhất $1/2$, và phí KL giữ lại một phần cho B.`; },
  ctl: [['p', 'Người thích A', [['0.8', '80%'], ['1', '100%'], ['0.6', '60%']]], ['tau', 'Giá của KL', [['1', 'τ = 1'], ['0.5', 'τ = 0,5'], ['0.25', 'τ = 0,25']]]],
  calc(v) {
    const p = clamp(+v.p, .5, 1), tau = +v.tau, ipo = z => sig((z - .5) / tau);
    return {p, tau, ga: .25 + p / 2, gb: .75 - p / 2, gap: p - .5, ipo, now: ipo(p), edge: ipo(1), all: p > 1 - 1e-9};
  },
  make(v) {
    const d = SCENE.ip1ceiling.calc(v), X = p => 50 + (p - .5) / .5 * 230, Y = z => 212 - (z - .5) / .5 * 164, pp = z => NM(100 * z, 1) + '\\%', lg = Math.log(d.p / (1 - d.p));
    return {
      caps: [`Hai câu A và B. Đối thủ và tham chiếu đều chia đôi. Có $${NM(100 * d.p, 0)}\\%$ người chấm thích A hơn. Policy tối ưu sẽ nói A bao nhiêu phần?`,
        `IPO chấm bằng tỉ lệ thắng trung bình: $g(A)=\\tfrac12(0{,}5)+\\tfrac12(${NM(d.p)})=${NM(d.ga, 3)}$, còn $g(B)=${NM(d.gb, 3)}$. Hai điểm chênh nhau $${NM(d.gap)}$.`,
        `Policy tối ưu là $\\sigma(${NM(d.gap)}/\\tau)$. Với $\\tau=${NM(d.tau)}$, mô hình nói A $${pp(d.now)}$${d.now < d.p - .005 ? `, thấp hơn hẳn $${NM(100 * d.p, 0)}\\%$` : ''}.`,
        d.all ? 'DPO với $\\beta=1$ lấy $\\operatorname{logit}(1)$ làm hiệu điểm, tức vô hạn. Nó đòi nói A đúng $100\\%$.' : `DPO với $\\beta=1$ lấy $\\operatorname{logit}(${NM(d.p)})=${NM(lg, 3)}$ làm hiệu điểm, nên nói A đúng $${NM(100 * d.p, 0)}\\%$.`,
        `Cho tỉ lệ người thích chạy tới $100\\%$: hiệu điểm của IPO dừng ở $1/2$, nên policy dừng ở $\\sigma(1/(2\\tau))=${pp(d.edge)}$. DPO thì lên thẳng $100\\%$.`,
        'Mọi $\\tau$ cạnh nhau: hạ $\\tau$ thì IPO mạnh dạn hơn, nhưng ở chỗ cả làng chọn A nó vẫn không chạm $100\\%$.'],
      draw(s) {
        const x = X(d.p), u = [ease(s(2)), ease(s(3))], yi = Y(mix(.5, d.now, u[0])), yd = Y(mix(.5, d.p, u[1])), far = d.p > .93, bar = (i, g, c, name) => R(334 + i * 30, 212 - g * 110 * s(1), 22, g * 110 * s(1), c, {r: 3}) + T(345 + i * 30, 228, name, {z: 12, c: 'd'}) + (s(1) > .6 ? T(345 + i * 30, 206 - g * 110, N(g, 3), {z: 12, w: 700}) : '');
        return L(50, 212, 290, 212, 'd', {w: 1.5}) + L(50, 40, 50, 212, 'd', {w: 1.5}) + L(50, Y(1), 290, Y(1), 'd', {w: 1.2, da: '3 4'}) + T(44, Y(1) + 4, '100%', {a: 'end', z: 12, c: 'd'}) + T(44, 216, '50%', {a: 'end', z: 12, c: 'd'}) + T(50, 230, '50%', {z: 12, c: 'd'}) + T(280, 230, '100%', {z: 12, c: 'd'}) + T(166, 248, 'phần người chấm thích A', {z: 12, c: 'd'}) + T(56, 30, 'policy nói A', {a: 'start', z: 12, c: 'd'})
          + (s(5) ? [.25, .5, 1, 2].filter(t => t !== d.tau).map(t => P(curve(p => sig((p - .5) / t), .5, 1, X, Y), 'd', {o: .55 * s(5), w: 1.8}) + T(294, Y(sig(.5 / t)) + 4, 'τ = ' + N(t), {a: 'start', z: 12, c: 'd', o: s(5)})).join('') : '')
          + (s(4) ? P(curve(d.ipo, .5, mix(.5, 1, s(4)), X, Y), 'b') + P(curve(p => p, .5, mix(.5, 1, s(4)), X, Y), 'o') : '')
          + (s(4) > .9 && !far ? T(294, Y(d.edge) + 4, s(5) > .5 ? 'τ = ' + N(d.tau) : pc(d.edge), {a: 'start', z: 12, w: 700, c: 'b'}) : '') + (s(4) > .9 && s(5) > .5 && far ? T(294, Y(d.edge) + 4, 'τ = ' + N(d.tau), {a: 'start', z: 12, w: 700, c: 'b'}) : '')
          + L(x, 212, x, Math.min(yi, yd), 'l', {w: 1.5}) + (u[1] ? C(x, yd, 6, 'o') : '') + C(x, yi, 6, 'b')
          + (s(5) >= .5 ? '' : d.p < .55 ? (u[0] > .6 ? T(x + 10, 198, u[1] > .6 ? 'cả hai 50%' : 'IPO 50%', {a: 'start', z: 12, w: 700, c: 'b'}) : '')
            : (u[1] ? T(x - 9, yd - 6, 'DPO ' + pc(d.p), {a: 'end', z: 12, w: 700, c: 'o', o: u[1]}) : '') + (u[0] > .6 ? T(x + (d.p > .85 ? -9 : 9), yi + 16, 'IPO ' + pc(d.now), {a: d.p > .85 ? 'end' : 'start', z: 12, w: 700, c: 'b'}) : ''))
          + (s(1) && s(5) < .5 ? L(326, 212, 392, 212, 'd', {w: 1.5}) + bar(0, d.ga, 'b', 'g(A)') + bar(1, d.gb, 'p', 'g(B)') + T(359, 56, 'tỉ lệ thắng', {z: 12, c: 'd', o: s(1)}) : '');
      }
    };
  }
};

/* IP2: ba khoảng cách không tự do, vì h_AC = h_AB + h_BC. Đích nằm ngoài tầm, chỗ tốt nhất là chỗ gần đích nhất. */
SCENE.ip2plane = {
  t: 'Ba cặp, một đích không với tới',
  q: 'Ba nhãn không hề mâu thuẫn: A hơn B, B hơn C, A hơn C. IPO có đưa được cả ba khoảng cách về đúng mức đích $0{,}5$ không?',
  a: v => v.m === 'vong' ? 'Không. Với vòng tròn, mọi bước đi đều làm tổng phần lệch lớn thêm, nên chỗ tốt nhất là đứng yên tại tham chiếu, loss $0{,}25$.' : 'Không. Khoảng cách cộng được, nên $h_{AC}=h_{AB}+h_{BC}$. Chỗ tốt nhất là $1/3$, $1/3$, $2/3$: hai cặp thiếu $1/6$, một cặp thừa $1/6$, loss $1/36$.',
  ctl: [['m', 'Nhãn thứ ba', [['thang', 'A hơn C'], ['vong', 'C hơn A, thành vòng']]]],
  calc(v) {
    const ring = v.m === 'vong', goal = [.5, .5, ring ? -.5 : .5], at = (a, b) => [a, b, a + b], best = (.5 + goal[2]) / 3, loss = (a, b) => sum(at(a, b).map((x, i) => (x - goal[i]) ** 2)) / 3;
    return {ring, goal, at, best, loss, stops: [[0, 0], [0, 0], [.5, .5], [best, best], [best, best]]};
  },
  make(v) {
    const d = SCENE.ip2plane.calc(v), X = z => 200 + z * 150, x0 = 150, U = 150, rows = [132, 170, 208], names = ['A–B', 'B–C', 'A–C'], lo = (a, b) => NM(d.loss(a, b), 3);
    return {
      caps: d.ring ? ['Ba nhãn thành vòng: A hơn B, B hơn C, C hơn A. Với $\\tau=1$, IPO muốn $h_{AB}=h_{BC}=0{,}5$ và $h_{AC}=-0{,}5$.',
        'Xuất phát từ tham chiếu: cả ba khoảng cách bằng $0$, mỗi cặp lệch $0{,}5$. Loss trung bình là $0{,}25$.',
        'Thử chiều hai cặp đầu: $h_{AB}=h_{BC}=0{,}5$. Khoảng cách cộng được, nên $h_{AC}=1$ trong khi nhãn đòi $-0{,}5$. Loss vọt lên $0{,}75$.',
        'Chỗ tốt nhất hóa ra là đứng yên: ba khoảng cách đều bằng $0$, policy giữ nguyên tham chiếu, loss $0{,}25$.',
        'Phần lệch $(\\tfrac12;\\tfrac12;-\\tfrac12)$ vuông góc với mọi hướng policy đi được. Bước nào cũng chỉ làm loss tăng.']
        : ['Ba nhãn: A hơn B, B hơn C, A hơn C. Với $\\tau=1$, IPO muốn cả ba khoảng cách $h_{AB}$, $h_{BC}$, $h_{AC}$ cùng bằng $0{,}5$.',
          'Xuất phát từ tham chiếu: cả ba khoảng cách bằng $0$, mỗi cặp thiếu $0{,}5$. Loss trung bình là $0{,}25$.',
          `Thử chiều hai cặp đầu: $h_{AB}=h_{BC}=0{,}5$. Khoảng cách cộng được, nên $h_{AC}=1$, thừa $0{,}5$. Loss còn $1/12\\approx${lo(.5, .5)}$.`,
          `Chỗ thỏa hiệp tốt nhất: ba khoảng cách là $1/3$, $1/3$, $2/3$. Hai cặp đầu thiếu $1/6$, cặp cuối thừa $1/6$, loss là $1/36\\approx${lo(1 / 3, 1 / 3)}$.`,
          'Phần lệch $(\\tfrac16;\\tfrac16;-\\tfrac16)$ vuông góc với mọi hướng policy đi được. Nhích kiểu nào thì loss cũng tăng.'],
      draw(s) {
        const [a, b] = stage(d.stops, s), h = d.at(a, b), sc = [a, 0, -b], col = ['b', 't', 'p'], word = z => Math.abs(z) < .005 ? 'đúng đích' : (z < 0 ? 'thiếu ' : 'thừa ') + N(Math.abs(z), 3);
        return L(40, 62, 360, 62, 'd', {w: 1.5}) + T(360, 84, 'điểm cao hơn', {a: 'end', z: 12, c: 'd'}) + T(40, 84, 'điểm của ba câu', {a: 'start', z: 12, c: 'd'})
          + [1, 0, 2].map(i => C(X(sc[i]) , 62, 8, col[i]) + T(X(sc[i]) + (Math.abs(a) + Math.abs(b) < .12 ? [18, 0, -18][i] : 0), 44, 'ABC'[i], {z: 13, w: 700, c: col[i]})).join('')
          + L(x0, 108, x0, 222, 'd', {w: 1.2}) + T(x0 + d.goal[0] * U, 106, 'đích 0,5', {z: 12, c: 'g'}) + (d.ring ? T(x0 - .5 * U, 196, 'đích −0,5', {z: 12, c: 'g'}) : '')
          + h.map((z, i) => T(22, rows[i] + 4, names[i], {a: 'start', z: 13, w: 700}) + R(Math.min(x0, x0 + z * U), rows[i] - 7, Math.abs(z) * U, 14, i === 2 ? 'o' : 'b', {r: 3}) + L(x0 + d.goal[i] * U, rows[i] - 12, x0 + d.goal[i] * U, rows[i] + 12, 'g', {w: 3})
            + (s(1) ? T(392, rows[i] + 4, word(z - d.goal[i]), {a: 'end', z: 12, c: Math.abs(z - d.goal[i]) < .005 ? 'g' : 'r', o: s(1)}) : '')).join('')
          + (s(1) ? T(200, 250, 'loss trung bình: ' + N(d.loss(a, b), 3), {z: 13, w: 700, o: s(1)}) : '');
      }
    };
  }
};

/* SP1: tăng biên γ là dời cả đường trọng số sang phải. Cặp đã đúng nhưng chưa rõ được nâng nhiều nhất. */
SCENE.sp1gamma = {
  t: 'Biên $\\gamma$ nâng cặp nào nhiều nhất',
  q: 'Tăng biên $\\gamma$ từ $0$ lên $2$ trong khi mô hình đứng yên. Cặp nào bị đẩy thêm nhiều nhất?',
  a: v => { const d = SCENE.sp1gamma.calc(v); return `Cặp đã xếp đúng nhưng chưa rõ, quanh $\\beta d=1$: trọng số của nó từ $0{,}269$ lên $0{,}731$. Cặp bạn đang theo dõi, $\\beta d=${NM(d.x)}$, thêm được $${NM(d.gain(d.x), 3)}$.`; },
  ctl: [['x', 'Cặp đang theo dõi', [['0.8', 'đúng sít sao, βd = 0,8'], ['-3', 'sai nặng, βd = −3'], ['3', 'đúng rất rõ, βd = 3']]]],
  G: [0, .6, 2],
  calc(v) {
    const x = Math.round(+v.x * 100) / 100, w = (z, g) => sig(g - z), other = Math.abs(x + 3) < .05 ? .8 : -3;
    return {x, w, other, mine: SCENE.sp1gamma.G.map(g => w(x, g)), ref: SCENE.sp1gamma.G.map(g => w(other, g)), gain: z => w(z, 2) - w(z, 0)};
  },
  make(v) {
    const d = SCENE.sp1gamma.calc(v), G = SCENE.sp1gamma.G, X = z => 40 + (z + 4) / 8 * 320, Y = z => 210 - z * 160, n3 = z => NM(z, 3), kind = d.x <= 0 ? 'mô hình đang xếp sai' : 'mô hình đã xếp đúng';
    return {
      caps: [`Mỗi cặp đứng ở một chỗ theo $\\beta d$: bên trái là cặp xếp sai, bên phải là cặp xếp đúng. Độ cao là trọng số gradient $\\sigma(-m)$. Với $\\gamma=0$, cặp $\\beta d=${NM(d.x)}$ (${kind}) có trọng số $${n3(d.mine[0])}$.`,
        `Đặt biên $\\gamma=0{,}6$: cả đường cong dời sang phải $0{,}6$. Trọng số của cặp ấy thành $${n3(d.mine[1])}$.`,
        `Tăng tới $\\gamma=2$: trọng số thành $${n3(d.mine[2])}$, ${d.mine[2] / d.mine[0] > 1.5 ? `gấp $${NM(d.mine[2] / d.mine[0], 1)}$ lần lúc đầu` : `chỉ thêm $${n3(d.mine[2] - d.mine[0])}$`}.`,
        `So với cặp $\\beta d=${NM(d.other)}$: ba trọng số là $${d.ref.map(n3).join('$, $')}$. ${d.other < 0 ? 'Gần như không đổi, vì cặp xếp sai nặng vốn đã bị đẩy gần hết cỡ.' : 'Cặp đúng sít sao này được nâng hơn gấp đôi.'}`,
        'Phần chênh giữa $\\gamma=0$ và $\\gamma=2$ dày nhất ở $\\beta d=1$, thêm $0{,}462$. Biên dồn sức vào những cặp đã đúng nhưng chưa rõ.'],
      draw(s) {
        const g = stage(G.map(z => [z]), s)[0], cv = (z, c, o, w) => P(curve(t => d.w(t, z), -4, 4, X, Y), c, {o, w}), cs = ['b', 'o', 'p'], dot = (z, list, c, o) => list.map((h, i) => (i === 0 || s(i) > .98) ? C(X(z), Y(h), 3.5, c, {o: o * .6}) : '').join('');
        const lab = i => T(390, 46 + i * 16, 'γ = ' + N(G[i]), {a: 'end', z: 12, c: cs[i], w: 700}), cur = d.w(d.x, g), e = s(4);
        return L(40, 210, 360, 210, 'd', {w: 1.5}) + L(40, 38, 40, 210, 'd', {w: 1.5}) + L(X(0), 206, X(0), 214, 'd', {w: 1.5}) + T(X(0), 228, '0', {z: 12, c: 'd'}) + T(44, 228, 'xếp sai', {a: 'start', z: 12, c: 'd'}) + T(360, 228, 'xếp đúng', {a: 'end', z: 12, c: 'd'}) + T(200, 250, 'βd của từng cặp', {z: 12, c: 'd'}) + T(46, 30, 'trọng số gradient', {a: 'start', z: 12, c: 'd'})
          + (e ? P([...curve(t => d.w(t, 0), -4, 4, X, Y), ...curve(t => d.w(t, 2), -4, 4, X, Y).reverse()], 'g', {z: 1, f: 'g', o: .22 * e, w: .5}) + L(X(1), Y(d.w(1, 0)), X(1), Y(d.w(1, 2)), 'g', {w: 2.5, o: e}) + T(X(1) + 7, Y(.731) - 8, '+0,462', {a: 'start', z: 12, w: 700, c: 'g', o: e}) : '')
          + cv(0, 'b', 1, 2.5) + lab(0) + (s(1) ? cv(G[1] * s(1), 'o', 1, 2.5) + (s(1) > .9 ? lab(1) : '') : '') + (s(2) ? cv(mix(G[1], G[2], s(2)), 'p', 1, 2.5) + (s(2) > .9 ? lab(2) : '') : '')
          + (s(3) ? L(X(d.other), 210, X(d.other), Y(d.ref[2]), 'd', {w: 1.5, da: '3 3', o: s(3)}) + dot(d.other, d.ref, 't', s(3)) + C(X(d.other), Y(d.ref[2]), 5, 't', {o: s(3)}) : '')
          + L(X(d.x), 210, X(d.x), Y(cur), 'r', {w: 1.5}) + dot(d.x, d.mine, 'r', 1) + C(X(d.x), Y(cur), 6, 'r') + (e < .5 || Math.abs(d.x - 1) > .9 ? T(X(d.x) + (d.x > 2.4 ? -9 : 9), Y(cur) - 7, N(cur, 3), {a: d.x > 2.4 ? 'end' : 'start', z: 12, w: 700, c: 'r'}) : '');
      }
    };
  }
};

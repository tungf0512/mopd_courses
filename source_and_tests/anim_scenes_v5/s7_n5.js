/* Mỗi bài một cảnh riêng: reward trung bình, mô hình môi trường, điểm từng bước, lọc dữ liệu, surrogate, phép cắt, advantage theo nhóm. `calc` và `caps` dùng chung với bản 3D. */
const {T, R, C, L, P, N, NM, pc, mix, sum, seq, clamp, curve, stage} = K;
const ease = u => u * u * (3 - 2 * u), sgn = z => (z < 0 ? '−' : '') + N(Math.abs(z));

/* R16: lợi thế lúc xuất phát cộng dồn thành bias */
SCENE.r16bias = {
  t: 'Lợi thế lúc xuất phát cộng dồn tới đâu',
  q: 'Hai người cùng vận hành một hệ chạy mãi. A nhận lúc hệ đang ở trạng thái có thưởng, B nhận lúc ở trạng thái không thưởng. Về lâu dài, khoảng cách tổng điểm của họ ra sao?',
  a: v => { const f = SCENE.r16bias.calc(+v.p); return f.lam ? `Nó dừng ở $${NM(f.gap)}$. Mỗi bước, phần chênh nhân với $${NM(f.lam)}$, nên cộng hết lại chỉ được $3/(1-${NM(f.lam)})$. Tốc độ kiếm điểm của hai người thì như nhau.` : 'Nó dừng ở $3$ ngay sau bước đầu. Với hệ này, đang ở trạng thái nào thì bước sau cũng nhảy như nhau, nên chỗ xuất phát bị quên ngay.'; },
  ctl: [['p', 'Xác suất ở lại s₁', [['0.6', '0,6'], ['0.8', '0,8'], ['0.2', '0,2']]]],
  marks: [0, 1, 2, 3, 12],
  calc(p) {
    const lam = Math.round((p - .2) * 1e6) / 1e6, d1 = .2 / (1.2 - p), g = 3 * d1, gap = 3 / (1 - lam), z = n => 1 - lam ** n;
    const off = t => { const k = Math.floor(t + 1e-9); return t - k < 1e-9 ? z(k) : mix(z(k), z(k + 1), t - k); }, cum = (a, t) => g * t + (a - d1) * gap * off(t);
    return {p, lam, d1, g, gap, off, cum};
  },
  caps(f) {
    const {lam, gap, g, d1, p} = f;
    return ['Người A nhận hệ lúc nó ở $s_1$, nơi mỗi bước được 3 điểm. Người B nhận lúc nó ở $s_0$, được 0 điểm. Cả hai theo cùng một policy.',
      'Bước 1: A được 3 điểm, B được 0. Khoảng cách là $3$.',
      `Bước 2: A còn ở $s_1$ với xác suất $${NM(p)}$, B tới được đó với xác suất $0{,}2$. Chênh $${NM(lam)}\\times3=${NM(3 * lam)}$ điểm, khoảng cách thành $${NM(3 + 3 * lam)}$.`,
      `Bước 3: phần chênh lại nhân với $${NM(lam)}$, còn $${NM(3 * lam * lam)}$ điểm. Khoảng cách là $${NM(gap * f.off(3))}$.`,
      `Sau 12 bước: A có $${NM(f.cum(1, 12))}$ điểm, B có $${NM(f.cum(0, 12))}$. Cả hai cùng leo $${NM(g)}$ điểm mỗi bước, còn khoảng cách đứng ở $${NM(gap * f.off(12))}$.`,
      `Trừ gain $g=${NM(g)}$ ở mỗi bước thì hai đường nằm ngang: A ở $${NM((1 - d1) * gap)}$, B ở $${NM(-d1 * gap)}$. Đó là bias $h$ với mốc trung bình bằng 0, và hiệu của chúng là $${NM(gap)}$.`];
  },
  make(v) {
    const f = this.calc(+v.p), M = this.marks, top = f.cum(1, 12);
    return {caps: this.caps(f), draw(s) {
      const t = stage(M.map(z => [z]), s)[0], e = ease(s(5)), sc = mix(150 / top, 92 / f.gap, e), y0 = mix(206, 158, e), X = z => 44 + z * 17, Y = (a, z) => y0 - (f.cum(a, z) - e * f.g * z) * sc;
      const ts = [...seq(49, i => i / 4).filter(z => z < t - 1e-9), t], line = a => ts.map(z => [X(z), Y(a, z)]), gn = f.gap * f.off(t), hb = 130 * gn / f.gap;
      return L(44, 28, 44, 240, 'd', {w: 1.5}) + L(44, y0, 256, y0, 'd', {w: 1.5}) + T(256, y0 + 16, 'bước', {a: 'end', c: 'd', z: 12}) + T(50, 24, e > .5 ? 'tổng điểm, đã trừ g mỗi bước' : 'tổng điểm', {a: 'start', c: 'd', z: 13})
        + (s(4) > 0 ? L(X(0), y0, X(12), y0 - (1 - e) * f.g * 12 * sc, 'd', {w: 1.2, da: '4 4', o: s(4)}) : '')
        + (t > 0 ? P(line(1), 'o') + P(line(0), 'b') + L(X(t), Y(0, t), X(t), Y(1, t), 'r', {w: 1.5, da: '3 3'}) : '')
        + C(X(t), Y(1, t), 7, 'o') + C(X(t), Y(0, t), 7, 'b') + T(X(t) + 12, Y(1, t) - 8, 'A', {c: 'o', w: 700, a: 'start'}) + T(X(t) + 12, Y(0, t) + 16, 'B', {c: 'b', w: 700, a: 'start'})
        + (e > 0 ? T(250, Y(1, 12) - 12, 'h = ' + sgn((1 - f.d1) * f.gap), {a: 'end', c: 'o', z: 13, w: 700, o: e}) + T(250, Y(0, 12) + 22, 'h = ' + sgn(-f.d1 * f.gap), {a: 'end', c: 'b', z: 13, w: 700, o: e}) : '')
        + T(334, 28, 'khoảng cách', {c: 'd', z: 13}) + L(296, 206, 372, 206, 'd', {w: 1.5}) + (s(4) > 0 ? L(300, 76, 368, 76, 't', {da: '4 3', w: 1.5, o: s(4)}) + T(334, 68, 'trần ' + N(f.gap), {c: 'd', z: 12, o: s(4)}) : '')
        + R(312, 206 - hb, 44, hb, 'r', {r: 3}) + T(334, 226, N(gn), {z: 15, w: 700, c: 'r'});
    }};
  }
};

/* O8: MOPO phạt điểm, MOReL dựng hàng rào, và cả hai chỉ tốt bằng bộ đo bất định */
SCENE.o8fence = {
  t: 'Phạt điểm hay dựng rào quanh chỗ mô hình đoán lố',
  q: 'Mô hình tin B đáng 9 điểm, ngoài đời B chỉ đáng 1. Sau khi thêm phần bi quan dựa trên bộ đo bất định, planner có bỏ được B không?',
  a: v => { const f = SCENE.o8fence.calc(v.m, v.u); return v.u === 'blind' ? `Không. Các mô hình trong nhóm cùng tin B tốt nên bộ đo chỉ báo $0{,}05$ ở mọi nơi. ${v.m === 'mopo' ? 'A và B cùng bị trừ $0{,}5$, B vẫn cao hơn.' : 'Không nơi nào vượt ngưỡng, nên không có hàng rào nào.'} Planner vẫn nhận $1$ điểm.` : `Có. Bộ đo thấy B lạ, nên ${v.m === 'mopo' ? `B bị trừ còn $${NM(f.vB)}$, thấp hơn A` : 'B bị rào lại thành vùng xấu'}. Planner quay về A và nhận $6$ điểm.`; },
  ctl: [['m', 'Cách bi quan', [['mopo', 'MOPO: trừ điểm'], ['morel', 'MOReL: dựng rào']]], ['u', 'Bộ đo bất định', [['true', 'thấy đúng chỗ lạ'], ['blind', 'cả nhóm cùng sai']]]],
  A: [-1.15, 0], B: [1.2, 0],
  calc(m, un, lam = 1, th = .5) {
    const {A, B} = this, bump = (x, y, c) => Math.exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / .5), model = (x, y) => 6 * bump(x, y, A) + 9 * bump(x, y, B), real = (x, y) => 6 * bump(x, y, A) + bump(x, y, B);
    const unc = (x, y) => un === 'blind' ? .05 : .8 * ease(clamp((Math.hypot(x - A[0], y - A[1]) - .75) / 1.3, 0, 1));
    const pess = (x, y) => m === 'mopo' ? Math.max(0, model(x, y) - lam * 10 * unc(x, y)) : unc(x, y) > th ? 0 : model(x, y), r2 = z => Math.round(z * 100) / 100;
    const vA = r2(m === 'mopo' ? 6 - lam * 10 * unc(...A) : unc(...A) > th ? 0 : 6), vB = r2(m === 'mopo' ? 9 - lam * 10 * unc(...B) : unc(...B) > th ? 0 : 9), pick = vB > vA ? 'B' : 'A';
    return {model, real, unc, pess, vA, vB, pick, got: pick === 'B' ? 1 : 6, lam, th, fenced: unc(...B) > th};
  },
  caps(f, m, un) {
    return ['Mô hình môi trường học từ dữ liệu cũ. Các chấm là nơi dữ liệu đã ghé: quanh A thì dày, quanh B thì không có. Mô hình tin A đáng $6$ điểm và B đáng $9$. Địa hình là minh họa, hai đỉnh mang đúng số của bài.',
      'Planner leo tới chỗ cao nhất trong mô hình: B, $9$ điểm. Nó không tính sai phép nào.',
      'Ngoài đời B chỉ đáng $1$ điểm, nên planner nhận $1$ thay vì $6$. Phép max đã tìm đúng chỗ mô hình đoán lố.',
      un === 'blind' ? 'Đo độ bất định bằng độ bất đồng trong một nhóm mô hình. Cả nhóm cùng tin B tốt nên không ai cãi ai: bộ đo báo $0{,}05$ ở mọi nơi, kể cả B.' : 'Giả sử bộ đo bất định thấy đúng chỗ lạ: sai số TV bằng $0$ quanh A và lên tới $0{,}8$ ở B.',
      m === 'mopo' ? `MOPO trừ $${NM(10 * f.lam)}\\times$ độ bất định khỏi điểm của mô hình: A còn $${NM(f.vA)}$, B còn $${NM(f.vB)}$.` : `MOReL rào mọi nơi có độ bất định trên $${NM(f.th)}$. ${f.fenced ? 'B nằm trong rào: bước vào là rơi xuống trạng thái xấu, ở đây tính $0$ điểm.' : 'B không vượt ngưỡng, nên không có hàng rào nào quanh nó.'}`,
      f.pick === 'A' ? 'Planner leo lại, và lần này dừng ở A. Ngoài đời nó nhận $6$ điểm.' : `Planner vẫn leo lên B, và ngoài đời vẫn chỉ nhận $1$ điểm. ${un === 'blind' ? 'Công thức không sai, chỉ con số bất định đưa vào là sai.' : m === 'mopo' ? 'Hệ số phạt còn quá nhẹ.' : 'Ngưỡng đặt quá cao nên B vẫn được coi là đã biết.'}`];
  },
  make(v) {
    const f = this.calc(v.m, v.u), {A, B} = this, X = x => 200 + x * 80, Y = z => 208 - z * 16.5, dots = [-2.05, -1.8, -1.62, -1.45, -1.3, -1.18, -1.05, -.92, -.8, -.62, -.45, -.25];
    const edge = v.m === 'morel' && f.fenced ? seq(200, i => -2.3 + i * .023).find(x => f.unc(x, 0) > f.th) : null;
    return {caps: this.caps(f, v.m, v.u), draw(s) {
      const pen = ease(s(4)), h = x => mix(f.model(x, 0), f.pess(x, 0), pen), go = ease(s(1)), back = ease(s(5)), px = mix(mix(0, B[0], go), f.pick === 'A' ? A[0] : B[0], back), val = z => mix(z[0], z[1], pen);
      return L(12, 208, 388, 208, 'd', {w: 1.5}) + dots.map(x => C(X(x), 214, 2.5, 'd')).join('') + T(X(-1.15), 232, 'dữ liệu cũ', {c: 'd', z: 12})
        + (s(3) > 0 ? seq(46, i => { const x = -2.3 + i * .1; return R(X(x), 240, 8.4, 8, 'r', {r: 0, o: s(3) * (.06 + f.unc(x + .05, 0))}); }).join('') + T(388, 236, 'độ bất định', {a: 'end', c: 'r', z: 12, o: s(3)}) : '')
        + (pen > 0 ? P(curve(x => f.model(x, 0), -2.3, 2.3, X, Y, 90), 'b', {o: .28, w: 2}) : '') + P(curve(h, -2.3, 2.3, X, Y, 90), pen > .5 ? 'o' : 'b')
        + (s(2) > 0 ? P(curve(x => f.real(x, 0), -2.3, 2.3, X, Y, 90), 'g', {da: '5 4', w: 2, o: s(2)}) + T(X(B[0]), Y(1) - 7, 'thật: 1', {c: 'g', z: 13, w: 700, o: s(2)}) : '')
        + (edge !== null && pen > 0 ? L(X(edge), 208, X(edge), 208 - 150 * pen, 'r', {w: 3}) + T(X(edge) - 6, 52, 'hàng rào', {a: 'end', c: 'r', z: 12, w: 700, o: pen}) : '')
        + T(X(A[0]), Y(val([6, f.vA])) - 21, 'A: ' + N(val([6, f.vA])), {w: 700, z: 14}) + T(X(B[0]), Y(Math.max(val([9, f.vB]), s(2) ? 2 : 0)) - 21, 'B: ' + N(val([9, f.vB])), {w: 700, z: 14})
        + C(X(px), Y(h(px)) - 7, 7, 'r') + (go < .05 ? T(X(0), Y(h(0)) - 20, 'planner', {c: 'r', z: 12}) : '');
    }};
  }
};

/* RM6: cùng điểm từng bước, ba cách gộp */
SCENE.rm6pool = {
  t: 'Ba cách gộp điểm, ba mái nhà khác nhau',
  q: 'Lời giải A có một bước rất chắc và một bước đáng ngờ. Lời giải B đều đều $0{,}70$ ở cả hai bước. Cách gộp đang chọn sẽ lấy bài nào?',
  a: v => { const f = SCENE.rm6pool.calc(v.m, +v.b); return `${f.win === 'A' ? 'Bài A' : f.win === 'B' ? 'Bài B' : 'Hai bài ngang nhau'}: A được $${NM(f.sA, 4)}$, B được $${NM(f.sB, 4)}$. ${{mean: 'Trung bình để bước mạnh bù cho bước yếu.', min: 'Điểm nhỏ nhất chấm bài theo mắt xích yếu nhất.', prod: 'Tích phạt bước yếu, nhưng vẫn cộng công cho bước mạnh.'}[v.m]}`; },
  ctl: [['m', 'Cách gộp', [['mean', 'trung bình'], ['min', 'nhỏ nhất'], ['prod', 'tích']]], ['b', 'Bước yếu của A', [['0.51', '0,51'], ['0.45', '0,45'], ['0.3', '0,30']]]],
  rule: {mean: (x, y) => (x + y) / 2, min: (x, y) => Math.min(x, y), prod: (x, y) => x * y}, name: {mean: 'trung bình', min: 'nhỏ nhất', prod: 'tích'},
  level: {mean: c => [[2 * c - 1, 1], [1, 2 * c - 1]], min: c => [[c, 1], [c, c], [1, c]], prod: c => seq(41, i => { const x = mix(c, 1, i / 40); return [x, c / x]; })},
  calc(m, b, a1 = .99) {
    const r4 = z => Math.round(z * 1e6) / 1e6, one = k => { const sA = r4(this.rule[k](a1, b)), sB = r4(this.rule[k](.7, .7)); return {sA, sB, win: Math.abs(sA - sB) < 1e-9 ? '=' : sA > sB ? 'A' : 'B'}; };
    const all = {mean: one('mean'), min: one('min'), prod: one('prod')};
    return {...all[m], all, a1, b, m, split: new Set(Object.values(all).map(z => z.win)).size > 1};
  },
  caps(f) {
    const {a1, b, m, all} = f, x = NM(a1), y = NM(b), who = z => z === '=' ? 'hòa' : z;
    return [`Mỗi lời giải có hai điểm từng bước: A là $[${x};\\,${y}]$, B là $[0{,}70;\\,0{,}70]$. Phải gộp thành một số thì mới so được.`,
      {mean: 'Gộp bằng trung bình: hai bước góp như nhau, bước mạnh bù được cho bước yếu.', min: 'Gộp bằng điểm nhỏ nhất: cả bài chỉ mạnh bằng mắt xích yếu nhất.', prod: 'Gộp bằng tích: đó là xác suất cả hai bước cùng đúng, nếu mỗi điểm là xác suất có điều kiện.'}[m],
      `Điểm gộp của A: $${{mean: `(${x}+${y})/2`, min: `\\min(${x};\\,${y})`, prod: `${x}\\times${y}`}[m]}=${NM(f.sA, 4)}$.`,
      `Điểm gộp của B: $${NM(f.sB, 4)}$.`,
      `Mọi lời giải nằm trên đường mức đi qua B thì ngang điểm với B. A nằm ${f.win === 'A' ? 'ở phía cao hơn, nên A được chọn' : f.win === 'B' ? 'ở phía thấp hơn, nên B được chọn' : 'đúng trên đường ấy, nên hai bài hòa'}.`,
      `Vẽ đường mức của cả ba cách gộp qua B. Với A này: trung bình chọn ${who(all.mean.win)}, nhỏ nhất chọn ${who(all.min.win)}, tích chọn ${who(all.prod.win)}. ${f.split ? 'A đang đứng ở vùng nằm giữa các đường, nơi ba cách gộp chia phe.' : 'Ở đây cả ba cùng một ý.'}`];
  },
  make(v) {
    const S = this, f = S.calc(v.m, +v.b), X = a => 36 + a * 168, Y = b => 204 - b * 168, col = {mean: 'b', min: 'o', prod: 'p'};
    return {caps: S.caps(f), draw(s) {
      const lv = (k, o, w) => P(S.level[k](S.rule[k](.7, .7)).map(([a, b]) => [X(a), Y(b)]), col[k], {o, w}), hA = 150 * f.sA * ease(s(2)), hB = 150 * f.sB * ease(s(3));
      return R(X(0), Y(1), 168, 168, 's3', {r: 2}) + T(X(.5), 222, 'điểm bước 1', {c: 'd', z: 12}) + T(X(0), 28, 'điểm bước 2', {a: 'start', c: 'd', z: 12})
        + (s(5) > 0 ? ['mean', 'min', 'prod'].filter(k => k !== v.m).map(k => lv(k, s(5) * .9, 2)).join('') + ['mean', 'min', 'prod'].map((k, i) => T(36 + [0, 76, 150][i], 244, S.name[k], {a: 'start', c: col[k], z: 12, w: 700, o: s(5)})).join('') : '')
        + (s(4) > 0 ? lv(v.m, s(4), 3.5) : '')
        + C(X(.7), Y(.7), 7, 'g') + T(X(.7) - 12, Y(.7) + 5, 'B', {w: 700, c: 'g', a: 'end'}) + C(X(f.a1), Y(f.b), 7, 'r') + T(X(f.a1) + 11, Y(f.b) + 5, 'A', {w: 700, c: 'r', a: 'start'})
        + T(310, 28, S.name[v.m], {c: col[v.m], z: 13, w: 700, o: s(1)}) + L(250, 204, 372, 204, 'd', {w: 1.5})
        + R(268, 204 - hA, 36, hA, 'r', {r: 3}) + R(322, 204 - hB, 36, hB, 'g', {r: 3}) + T(286, 222, 'A', {c: 'r', w: 700}) + T(340, 222, 'B', {c: 'g', w: 700})
        + (s(2) > 0 ? T(286, 196 - hA, N(f.sA * ease(s(2)), 4), {z: 12, w: 700}) : '') + (s(3) > 0 ? T(340, 196 - hB, N(f.sB * ease(s(3)), 4), {z: 12, w: 700}) : '')
        + (s(4) > 0 ? T(310, 246, f.win === '=' ? 'hai bài hòa' : `chọn ${f.win}`, {w: 700, c: f.win === 'A' ? 'r' : f.win === 'B' ? 'g' : 'd', o: s(4)}) : '');
    }};
  }
};

/* HF5: bộ lọc đổi tỉ lệ đề, và cái giá của việc thử lại */
SCENE.hf5retry = {
  t: 'Lọc rồi thử lại: đề khó teo đi và ngốn lượt sinh',
  q: 'Hai nhóm đề chia đều 50/50. Câu trả lời của nhóm dễ qua lọc $90\\%$ số lần, của nhóm khó $10\\%$. Lọc xong, nhóm khó còn chiếm bao nhiêu phần dữ liệu?',
  a: v => { const f = SCENE.hf5retry.calc(+v.k); return `Còn ${pc(f.share)}. ${f.K === 1 ? 'Không ai chủ ý bỏ đề khó, nhưng chỉ $10\\%$ câu của chúng qua được lọc.' : `Thử tới ${f.K} lần thì kéo lại được một phần, đổi bằng khoảng ${N(f.ch, 0)} lượt sinh cho 100 đề khó, và vẫn còn ${N(f.left, 1)} đề trắng tay.`}`; },
  ctl: [['k', 'Số lần thử tối đa', [['1', '1 lần'], ['3', '3 lần'], ['10', '10 lần']]]],
  calc(K, zh = .1, ze = .9) {
    const keptAt = (z, n) => 100 * (1 - (1 - z) ** n), ke = keptAt(ze, K), kh = keptAt(zh, K);
    return {K, zh, ze, keptAt, ke, kh, share: kh / (ke + kh), left: 100 - kh, ce: ke / ze, ch: kh / zh, wait: (z, j) => 100 * (1 - z) ** (j - 1)};
  },
  caps(f) {
    const {K} = f;
    return ['Có 100 đề dễ và 100 đề khó, chia đều 50/50. Câu trả lời cho đề dễ qua lọc $90\\%$ số lần, cho đề khó chỉ $10\\%$.',
      'Lượt 1: mỗi đề sinh một câu. Tính trung bình, ta giữ được 90 câu của đề dễ và 10 câu của đề khó. Dữ liệu lúc này là 90/10.',
      K === 1 ? 'Không thử lại: 10 đề dễ và 90 đề khó hết lượt, lặng lẽ rời khỏi dữ liệu.' : `Thử lại tới lượt ${K}. Mỗi lượt, số đề khó còn chờ chỉ vơi đi $10\\%$, còn đề dễ vơi tới $90\\%$.`,
      `Dữ liệu sau lọc: ${N(f.ke, 1)} đề dễ và ${N(f.kh, 1)} đề khó, tức đề khó chiếm ${pc(f.share)}. Còn ${N(f.left, 1)} đề khó trắng tay.`,
      `Hóa đơn: 100 đề dễ tốn ${N(f.ce, 0)} lượt sinh, 100 đề khó tốn ${N(f.ch, 0)} lượt. Muốn giữ đúng 50/50, mỗi đề khó cần trung bình $1/0{,}1=10$ lượt.`];
  },
  make(v) {
    const f = this.calc(+v.k), K = f.K;
    return {caps: this.caps(f), draw(s) {
      const n = ease(s(1)) + (K - 1) * s(2), slot = 232 / Math.max(K, 6), bw = Math.min(15, slot * .4), ke = f.keptAt(f.ze, n), kh = f.keptAt(f.zh, n), tot = ke + kh || 1, bill = s(4);
      const bar = (j, z, c, dx) => { const live = clamp(n - (j - 1), 0, 1), w = f.wait(z, j), x = 44 + (j - 1) * slot + dx; return (j === 1 || n > j - 1 ? R(x, 150 - w, bw, w, c, {r: 1, o: .3 + .3 * bill}) + R(x, 150 - w, bw, w * z * live, c, {r: 1}) : ''); };
      return L(40, 150, 284, 150, 'd', {w: 1.5}) + T(44, 30, 'số đề còn chờ ở mỗi lượt', {a: 'start', c: 'd', z: 12}) + seq(K, i => bar(i + 1, f.ze, 'g', 0) + bar(i + 1, f.zh, 'o', bw + 1)).join('')
        + T(44 + slot * .4, 166, 'lượt 1', {c: 'd', z: 12}) + (K > 2 && n > K - 1 ? T(44 + (K - 1) * slot + bw, 166, 'lượt ' + K, {c: 'd', z: 12}) : '')
        + T(300, 62, 'đề dễ', {a: 'start', c: 'g', z: 13, w: 700}) + T(300, 80, 'đề khó', {a: 'start', c: 'o', z: 13, w: 700}) + T(300, 104, 'phần đậm:', {a: 'start', c: 'd', z: 12}) + T(300, 119, 'câu được giữ', {a: 'start', c: 'd', z: 12})
        + (bill > 0 ? T(300, 140, `${N(f.ce, 0)} và ${N(f.ch, 0)} lượt`, {a: 'start', z: 12, w: 700, o: bill}) : '')
        + T(44, 190, 'dữ liệu sau lọc', {a: 'start', c: 'd', z: 12}) + R(44, 198, 312, 26, 's3', {r: 3})
        + (n > 0 ? R(44, 198, 312 * ke / tot, 26, 'g', {r: 3}) + R(44 + 312 * ke / tot, 198, 312 * kh / tot, 26, 'o', {r: 3}) + T(356, 190, 'đề dễ ' + pc(ke / tot), {a: 'end', z: 13, w: 700, c: 'g'}) + T(356, 242, 'đề khó ' + pc(kh / tot), {a: 'end', z: 13, w: 700, c: 'o'}) : T(200, 216, 'chưa có câu nào', {c: 'd', z: 12}))
        + (s(3) > 0 ? T(44, 242, `trắng tay: ${N(f.left, 1)} đề khó`, {a: 'start', z: 12, c: 'r', o: s(3)}) : '');
    }};
  }
};

/* PG1: surrogate là mặt phẳng tiếp xúc của return thật */
SCENE.pg1plane = {
  t: 'Surrogate là mặt phẳng, return thật là mặt cong',
  q: 'Policy rời $x=u=0{,}5$ để tới một điểm mới trên cây Go và Success. So với con số surrogate báo, return thật cao hơn, thấp hơn hay đúng bằng?',
  a: v => { const f = SCENE.pg1plane.calc(+v.x, +v.u); return Math.abs(f.gap) < 1e-9 ? `Đúng bằng: cả hai là $${NM(f.J, 4)}$. Chỉ một xác suất rời khỏi $0{,}5$ nên tần suất ghé bước hai và chất lượng ở bước hai không cùng đổi.` : `${f.gap < 0 ? 'Thấp hơn' : 'Cao hơn'}: surrogate báo $${NM(f.L, 4)}$, return thật là $${NM(f.J, 4)}$. ${f.L > .25 && f.J < .25 ? 'Surrogate vượt mốc $0{,}25$ trong khi return thật tụt xuống dưới mốc.' : `Phần chênh đúng bằng $(x-0{,}5)(u-0{,}5)=${NM(f.gap, 4)}$.`}`; },
  ctl: [['x', 'Xác suất Go', [['0.9', '0,9'], ['0.8', '0,8'], ['0.5', '0,5']]], ['u', 'Xác suất Success', [['0.2', '0,2'], ['0.8', '0,8'], ['0.5', '0,5']]]],
  calc(x, u) { const r = z => Math.round(z * 1e6) / 1e6; return {x, u, J: r(x * u), L: r((x + u) / 2 - .25), gap: r((x - .5) * (u - .5))}; },
  caps(f) {
    const x = NM(f.x), u = NM(f.u);
    return [`Mỗi policy là một cặp: $x$ là xác suất Go, $u$ là xác suất Success. Policy cũ đứng ở $x=u=0{,}5$ với return $0{,}25$. Policy mới là $x=${x}$, $u=${u}$.`,
      'Surrogate chỉ dùng số liệu của policy cũ, nên nó là một mặt phẳng: xác suất nào tăng $0{,}1$ thì nó cộng thêm $0{,}05$.',
      `Đi tới policy mới trên mặt phẳng ấy, surrogate báo $(${x}+${u})/2-0{,}25=${NM(f.L, 4)}$.`,
      'Return thật là $J=xu$, một mặt cong. Tại policy cũ, nó chạm mặt phẳng và có cùng độ dốc.',
      `Tại policy mới, return thật là $${x}\\times${u}=${NM(f.J, 4)}$. Phần chênh so với surrogate là $(${x}-0{,}5)(${u}-0{,}5)=${NM(f.gap, 4)}$.`,
      'Hai mặt gặp nhau dọc hai đường $x=0{,}5$ và $u=0{,}5$: chỉ đổi một xác suất thì surrogate đúng tuyệt đối. Càng xa hai đường ấy, hai mặt càng tách nhau.'];
  },
  make(v) {
    const f = this.calc(+v.x, +v.u), dx = f.x - .5, du = f.u - .5, Jt = t => (.5 + t * dx) * (.5 + t * du), Lt = t => .25 + t * (dx + du) / 2, X = t => 42 + t * 188, Y = z => 212 - z * 190, mx = a => 290 + a * 92, my = b => 148 - b * 92;
    return {caps: this.caps(f), draw(s) {
      const t = ease(s(2)), e4 = ease(s(4)), up = Lt(1) >= Jt(1);
      return L(42, 22, 42, 250, 'd', {w: 1.5}) + L(42, Y(0), 240, Y(0), 'd', {w: 1.5}) + T(50, 26, 'return', {a: 'start', c: 'd', z: 12}) + T(48, 246, 'policy cũ', {a: 'start', c: 'd', z: 12}) + T(240, 246, 'policy mới', {a: 'end', c: 'd', z: 12})
        + L(42, Y(.25), 240, Y(.25), 'd', {da: '3 4', w: 1.2}) + T(33, Y(.25) + 4, '0,25', {a: 'end', c: 'd', z: 12})
        + (s(3) > 0 ? P(curve(Jt, 0, 1, X, Y, 40), 'g', {o: s(3)}) : '') + (s(1) > 0 ? L(X(0), Y(.25), X(1), Y(Lt(1)), 'o', {w: 2.5, o: s(1)}) : '')
        + (e4 > 0 && Math.abs(f.gap) > .004 ? L(X(1) + 9, Y(Lt(1)), X(1) + 9, Y(mix(Lt(1), Jt(1), e4)), 'r', {w: 2}) + T(mx(.5), 188, 'chênh ' + sgn(f.gap), {c: 'r', z: 13, w: 700, o: e4}) : '')
        + C(X(0), Y(.25), 6, 'd') + (s(1) > 0 ? C(X(t), Y(Lt(t)), 7, 'o') : '') + (s(2) >= 1 ? T(X(1) - 10, Y(Lt(1)) + (up ? -10 : 20), 'surrogate ' + N(f.L, 4), {a: 'end', c: 'o', z: 12, w: 700}) : '')
        + (e4 > 0 ? C(X(1), Y(Jt(1)), 7, 'g', {o: e4}) + T(X(1) - 10, Y(Jt(1)) + (up ? 20 : -10), 'thật ' + N(f.J, 4), {a: 'end', c: 'g', z: 12, w: 700, o: e4}) : '')
        + R(mx(0), my(1), 92, 92, 's3', {r: 2}) + L(mx(.5), my(1), mx(.5), my(0), s(5) > .5 ? 't' : 'd', {w: 1 + 2 * s(5)}) + L(mx(0), my(.5), mx(1), my(.5), s(5) > .5 ? 't' : 'd', {w: 1 + 2 * s(5)})
        + L(mx(.5), my(.5), mx(f.x), my(f.u), 'o', {w: 2}) + C(mx(.5), my(.5), 4, 'd') + C(mx(f.x), my(f.u), 6, 'r') + T(mx(.5), 166, 'x: xác suất Go', {c: 'd', z: 12}) + T(mx(.5), 48, 'u: xác suất Success', {c: 'd', z: 12})
        + (s(5) > 0 ? T(mx(.5), 212, 'trên hai đường đậm:', {z: 12, o: s(5)}) + T(mx(.5), 227, 'surrogate không sai', {z: 12, w: 700, o: s(5)}) : '');
    }};
  }
};

/* PG2: vùng phẳng của phép cắt không giữ được policy */
SCENE.pg2mesa = {
  t: 'Vùng phẳng không phải hàng rào',
  q: 'Cả hai mẫu đã vào vùng phẳng của phép cắt, gradient bằng 0. Policy còn trôi xa hơn được không, và KL khi ấy thế nào?',
  a: 'Trôi được, và KL lớn bao nhiêu cũng được. Phép cắt chỉ thôi đẩy, nó không kéo policy về. Một bước optimizer dài hay momentum còn sót là đủ đưa policy đi tiếp, trong khi mục tiêu vẫn đứng yên.',
  ctl: [['e', 'Biên cắt ε', [['0.2', '0,2'], ['0.1', '0,1'], ['0.3', '0,3']]]],
  calc(e) {
    const edge = Math.round((1 + e) * 5e5) / 1e6, obj = p => Math.min(2 * p - 1, e), kl = p => .5 * Math.log(.5 / p) + .5 * Math.log(.5 / (1 - p));
    return {e, edge, obj, kl, stops: [.5, edge, .7, .9, .9999, .9999]};
  },
  caps(f) {
    const e = NM(f.e);
    return ['Bandit hai hành động, reward $[2;0]$, advantage $[+1;-1]$. Policy cũ chọn đều, nên xác suất của hành động tốt là $p=0{,}5$. Mục tiêu đã cắt bằng $0$ và còn dốc lên.',
      `Gradient đẩy $p$ lên $${NM(f.edge, 3)}$. Hai tỉ số thành $${NM(1 + f.e)}$ và $${NM(1 - f.e)}$, vừa chạm biên, và mục tiêu bằng $${e}$.`,
      `Một bước optimizer dài đưa $p$ tới $0{,}7$. Mục tiêu vẫn là $${e}$ và gradient của cả hai mẫu bằng $0$. KL so với policy cũ đã là $${NM(f.kl(.7), 3)}$ nat.`,
      `Momentum còn sót đẩy tiếp tới $p=0{,}9$. Mục tiêu vẫn $${e}$, KL lên $${NM(f.kl(.9), 3)}$ nat.`,
      `Tới $p=0{,}9999$: mục tiêu vẫn $${e}$, còn KL là $${NM(f.kl(.9999))}$ nat và còn tăng mãi.`,
      'Trên vùng phẳng, phép cắt không đẩy tới mà cũng không kéo về. Thứ giữ policy ở gần phải đến từ chỗ khác: bước đi ngắn, dừng sớm theo KL, hay một khoản phạt KL.'];
  },
  make(v) {
    const f = this.calc(+v.e), X = p => 44 + (p - .3) / .7 * 316, Yo = z => 92 - z * 120, Yk = z => 238 - z * 19;
    return {caps: this.caps(f), draw(s) {
      const p = stage(f.stops.map(z => [z]), s)[0], far = s(2) > 0;
      return L(44, Yo(0), 364, Yo(0), 'd', {w: 1}) + T(44, 30, 'mục tiêu đã cắt', {a: 'start', c: 'b', z: 13, w: 700}) + P(curve(f.obj, .3, 1, X, Yo, 140), 'b')
        + (s(1) > 0 ? R(X(f.edge), Yo(f.e) - 14, X(1) - X(f.edge), 10, 'g', {r: 2, o: .5 * s(1)}) + T((X(f.edge) + X(1)) / 2, Yo(f.e) - 20, 'vùng phẳng', {c: 'g', z: 12, w: 700, o: s(1)}) : '')
        + C(X(p), Yo(f.obj(p)), 7, 'o') + T(X(p), Yo(f.obj(p)) + 22, N(f.obj(p)), {z: 13, w: 700, c: 'o'})
        + L(44, Yk(0), 364, Yk(0), 'd', {w: 1.5}) + T(44, 168, 'KL so với policy cũ (nat)', {a: 'start', c: 'r', z: 13, w: 700})
        + (p > .5 ? P(curve(f.kl, .5, p, X, Yk, 80), 'r') : '') + C(X(p), Yk(f.kl(p)), 7, 'r') + (far ? T(X(p) - 12, Yk(f.kl(p)) - 6, N(f.kl(p), 3), {a: 'end', z: 13, w: 700, c: 'r'}) : '')
        + [.5, f.edge, 1].map((z, i) => L(X(z), Yk(0), X(z), Yk(0) + 5, 'd') + T(X(z), 256, N(z, 3), {c: 'd', z: 12})).join('') + T(364, 126, 'p: xác suất của hành động tốt', {a: 'end', c: 'd', z: 12});
    }};
  }
};

/* PG3: chia độ lệch chuẩn bẻ hướng gradient */
SCENE.pg3duel = {
  t: 'Ba trận đấu tay đôi dựng nên gradient của nhóm',
  q: 'Lấy nhóm hai câu rồi tính advantage theo cách đang chọn. Hành động giữa, với số điểm của nó, bị đẩy xuống, đứng yên hay được đẩy lên?',
  a: v => { const f = SCENE.pg3duel.calc(v.m, +v.r), z = f.tot[1]; return v.m === 'std' ? `Đứng yên. Nó thắng câu 0 điểm một trận, thua câu 10 điểm một trận. Sau khi chia độ lệch chuẩn, trận nào cũng chỉ là $+1$ và $-1$, nên hai trận bù nhau vừa hết, dù nó ${f.r < f.mean ? 'kém' : 'hơn'} trung bình $${NM(f.mean)}$.` : `${Math.abs(z) < 1e-9 ? 'Đứng yên' : z < 0 ? 'Bị đẩy xuống' : 'Được đẩy lên'}. Chỉ trừ trung bình thì mỗi trận nặng theo đúng số điểm hơn kém: thắng ${N(f.r)} điểm, thua ${N(10 - f.r)} điểm. Hướng trùng với gradient thô.`; },
  ctl: [['m', 'Advantage', [['std', 'chia độ lệch chuẩn'], ['mean', 'chỉ trừ trung bình']]], ['r', 'Reward của hành động giữa', [['1', '1 điểm'], ['9', '9 điểm']]]],
  pairs: [[0, 1], [1, 2], [0, 2]],
  calc(m, r) {
    const Rw = [0, r, 10], mean = (10 + r) / 3, raw = Rw.map(x => (x - mean) / 3), w = this.pairs.map(([a, b]) => m === 'std' ? 2 / 18 : (Rw[b] - Rw[a]) / 18);
    const duel = this.pairs.map(([a, b], i) => seq(3, j => j === b ? w[i] : j === a ? -w[i] : 0)), tot = seq(3, j => sum(duel.map(d => d[j]))), dot = (a, b) => sum(a.map((x, i) => x * b[i]));
    const best = dot(raw, tot) / dot(tot, tot), miss = t => Math.hypot(...raw.map((x, i) => x - t * tot[i]));
    return {m, r, Rw, mean, raw, w, duel, tot, best, miss, den: m === 'std' ? 9 : 18, bent: miss(best) > 1e-6};
  },
  frac(z, den) { const n = Math.round(z * den); return n ? `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${den}}` : '0'; },
  caps(f) {
    const {r, m, mean} = f, fr = (v, d) => `[${v.map(z => this.frac(z, d)).join(';\\,')}]`, std = m === 'std', dir = r < mean ? 'xuống' : 'lên';
    return [`Policy chọn đều ba hành động có reward $[0;\\,${r};\\,10]$. Mỗi hành động có một logit, và gradient cho biết logit nào bị đẩy lên, logit nào bị đẩy xuống.`,
      `Gradient thô là $${fr(f.raw, 9)}$. Hành động giữa được ${r} điểm, ${Math.abs(r - mean) < 1e-9 ? 'đúng bằng' : r < mean ? 'kém' : 'hơn'} trung bình $${NM(mean)}$${Math.abs(r - mean) < 1e-9 ? ', nên đứng yên' : `, nên bị đẩy ${dir}`}.`,
      std ? `Nhóm hai câu. Trận "0 điểm gặp ${r} điểm": hơn nhau ${r} điểm, nhưng chia độ lệch chuẩn xong thì câu thắng nhận đúng $+1$, câu thua $-1$.` : `Nhóm hai câu. Trận "0 điểm gặp ${r} điểm": câu thắng hơn ${r} điểm, và mũi tên dài theo đúng ${r} điểm ấy.`,
      std ? `Trận "${r} điểm gặp 10 điểm": hành động giữa thua, nhận $-1$. Thắng một trận, thua một trận, bù nhau vừa hết.` : `Trận "${r} điểm gặp 10 điểm": hành động giữa thua ${10 - r} điểm, ${10 - r > r ? 'nhiều hơn hẳn' : 10 - r < r ? 'ít hơn hẳn' : 'đúng bằng'} ${r} điểm vừa thắng.`,
      `Trận "0 điểm gặp 10 điểm" ${std ? 'cũng chỉ là $+1$ và $-1$' : 'nặng nhất, 10 điểm'}. Cộng ba trận, gradient của nhóm là $${fr(f.tot, f.den)}$.`,
      std ? (f.bent ? `Kéo dài bao nhiêu thì mũi tên này cũng không trùng gradient thô: hành động giữa đứng yên thay vì bị đẩy ${dir}. Phép chia cho mọi trận nặng như nhau, nên hướng đã đổi.` : 'Riêng lần này hai mũi tên cùng hướng, vì hai trận của hành động giữa vốn đã cân nhau. Đổi reward đi một chút là chúng lệch nhau ngay.')
        : 'Nhân đôi lên là trùng khít gradient thô. Trừ trung bình chỉ làm gradient ngắn đi theo $(G-1)/G=1/2$, còn hướng giữ nguyên.'];
  },
  make(v) {
    const S = this, f = S.calc(v.m, +v.r), col = ['p', 'o', 'g'], rows = [78, 128, 178], names = ['0 điểm', f.r + ' điểm', '10 điểm'], s1 = 54 / Math.max(...f.raw.map(Math.abs)), s2 = 52 / Math.max(...f.w), cx1 = 150, cx2 = 294;
    const tx = (z, den) => { const n = Math.round(z * den); return n ? `${n < 0 ? '−' : '+'}${Math.abs(n)}/${den}` : '0'; };
    return {caps: S.caps(f), draw(s) {
      return T(cx1, 36, 'gradient thô', {c: 'b', z: 13, w: 700, o: s(1)}) + T(cx2, 36, 'nhóm hai câu', {c: 'r', z: 13, w: 700, o: Math.max(s(2), .001)}) + L(cx1, 50, cx1, 200, 'd', {w: 1}) + L(cx2, 50, cx2, 200, 'd', {w: 1})
        + rows.map((y, j) => { const a = f.raw[j] * s1 * ease(s(1)), now = sum(f.duel.map((d, i) => d[j] * ease(s(i + 2))));
          return T(12, y + 5, names[j], {a: 'start', z: 13, w: j === 1 ? 700 : 400}) + R(a < 0 ? cx1 + a : cx1, y - 9, Math.abs(a), 18, 'b', {r: 2}) + (s(1) > 0 ? T(cx1 + (f.raw[j] < 0 ? 8 : -8), y + 5, tx(f.raw[j], 9), {a: f.raw[j] < 0 ? 'start' : 'end', z: 12, w: 700, o: s(1)}) : '')
            + f.duel.map((d, i) => { const z = d[j] * s2 * ease(s(i + 2)); return z ? R(z < 0 ? cx2 + z : cx2, y - 13 + [0, 9, 18][i], Math.max(1.5, Math.abs(z)), 8, col[i], {r: 1}) : ''; }).join('')
            + (s(2) > 0 ? T(388, y + 5, tx(now, f.den), {a: 'end', z: 12, w: 700, c: 'r'}) : ''); }).join('')
        + (s(2) > 0 ? ['0 gặp ' + f.r, f.r + ' gặp 10', '0 gặp 10'].map((n, i) => T(100 + i * 98, 226, n, {c: col[i], z: 12, w: 700, o: s(i + 2)})).join('') : '')
        + (s(5) > 0 ? T(200, 250, v.m === 'mean' ? 'cùng hình dạng, dài bằng một nửa' : f.bent ? 'hình dạng đã khác: hành động giữa đứng yên' : 'lần này hai hình dạng trùng nhau', {z: 13, w: 700, o: s(5)}) : '');
    }};
  }
};

/* Mỗi bài một cảnh riêng: chỗ tạm dừng, ngưỡng sai số, mốc so sánh, lambda theo độ dài, chặng của TEMPO,
   nhiều câu hỏi, bảng checkpoint, nhãn one-hot. `calc` và `caps` dùng chung với bản 3D. */
const {T, R, C, L, P, N, NM, pc, mix, sum, seq, clamp, rng, curve, axes, stage} = K;
const sgn = (z, d = 2) => (z > 1e-9 ? '+' : z < -1e-9 ? '-' : '') + NM(Math.abs(z), d), sg = (z, d = 1) => (z > 1e-9 ? '+' : z < -1e-9 ? '−' : '') + N(Math.abs(z), d);

/* KC3: tạm nghỉ không phải là kết thúc */
SCENE.kc3pause = {
  t: 'Tạm nghỉ mà ghi là kết thúc',
  q: 'Hệ thống tạm dừng giữa nhiệm vụ để gom dữ liệu, còn phần thưởng nằm ở cuối. Với cách ghi lần dừng đang chọn, bước ngay trước chỗ dừng được dạy mục tiêu bằng bao nhiêu?',
  a: v => { const f = SCENE.kc3pause.calc(v.f, +v.p), ok = NM(f.V[f.p - 1], 3); return v.f === 'end' ? `Bằng $0$. Cờ "kết thúc" xóa số hạng tương lai, nên một bước tốt bị dạy là vô giá trị. Đáng ra mục tiêu phải là $0{,}9\\times${NM(f.V[f.p], 3)}=${ok}$.` : `Bằng $\\gamma$ nhân giá trị còn lại: $0+0{,}9\\times${NM(f.V[f.p], 3)}=${ok}$. Nhiệm vụ còn tiếp diễn nên số hạng tương lai được giữ.`; },
  ctl: [['f', 'Lần dừng được ghi là', [['end', 'kết thúc'], ['pause', 'tạm nghỉ']]], ['p', 'Dừng sau', [['3', 'bước 3'], ['2', 'bước 2'], ['1', 'bước 1']]]],
  calc(flag, p) {
    const g = .9, V = seq(4, i => g ** (3 - i)), rows = [[...V]], hit = [null], end = flag === 'end';
    for (let j = 1; j <= 3; j++) { const r = [...rows[j - 1]], i = p - j; if (i >= 0) r[i] = j === 1 && end ? 0 : g * r[i + 1]; rows.push(r); hit.push(i >= 0 ? i : null); }
    return {g, V, rows, hit, end, p, lost: rows[3].filter((z, i) => Math.abs(z - V[i]) > 1e-9).length};
  },
  caps(f) {
    const {V, rows, p, end} = f, n = z => NM(z, 3);
    const sweep = j => { const i = p - j; if (i < 0) return end ? `Trước bước 1 không còn bước nào, nên lỗi dừng lan ở đây. Đã có ${p} bước bị dạy sai.` : 'Trước bước 1 không còn bước nào để tính thêm.'; return end ? `Critic đã học số $0$ ấy. Lượt học kế, bước ${i + 1} nhìn sang bước ${i + 2}: $0{,}9\\times0=0$. Lỗi lan ngược thêm một bước.` : `Lượt học kế, bước ${i + 1} nhìn sang bước ${i + 2}: $0{,}9\\times${n(rows[j - 1][i + 1])}=${n(rows[j][i])}$. Vẫn đúng.`; };
    return [`Nhiệm vụ có bốn bước, chỉ bước 4 mang về phần thưởng $1$, và $\\gamma=0{,}9$. Hệ thống tạm dừng sau bước ${p} để gom dữ liệu.`,
      `Critic cho sẵn (minh họa) biết giá trị đúng của bốn bước: $0{,}729$; $0{,}81$; $0{,}9$; $1$. Ngay sau chỗ dừng, giá trị còn lại là $${n(V[p])}$.`,
      end ? `Ghi nhầm là kết thúc: số hạng tương lai bị xóa, mục tiêu của bước ${p} thành $0+0=0$ thay vì $${n(V[p - 1])}$.` : `Ghi là tạm nghỉ: mục tiêu của bước ${p} giữ số hạng tương lai, $0+0{,}9\\times${n(V[p])}=${n(V[p - 1])}$.`,
      sweep(2), sweep(3),
      end ? `Một lá cờ sai làm ${p} bước tốt bị dạy là vô giá trị. Các bước sau chỗ dừng thuộc đoạn kế tiếp nên không bị đụng tới.` : 'Cả bốn bước giữ đúng giá trị. Lần tạm nghỉ không để lại dấu vết nào trong mục tiêu.'];
  },
  make(v) {
    const f = this.calc(v.f, +v.p), X = i => 62 + i * 82, H = z => z * 128, B = 196;
    return {caps: this.caps(f), draw(s) {
      const row = stage([f.V.map(() => 0), f.V, f.rows[1], f.rows[2], f.rows[3], f.rows[3]], s), wx = X(f.p) - 13, k = [2, 3, 4].filter(i => s(i) >= 1).length;
      return L(30, B, 380, B, 'd', {w: 1.5}) + seq(4, i => { const bad = Math.abs(row[i] - f.V[i]) > 1e-3 && s(2) > 0;
        return (s(1) > 0 ? R(X(i), B - H(f.V[i]), 56, H(f.V[i]), 'n', {s: 'd', da: '4 3', r: 2, o: s(1)}) : '') + R(X(i), B - H(row[i]), 56, Math.max(bad ? 3 : 0, H(row[i])), bad ? 'r' : 'b', {r: 2})
          + (s(1) > 0 ? T(X(i) + 28, B - Math.max(H(row[i]), bad ? H(f.V[i]) : 0) - 7, N(row[i], 3), {z: 13, w: 700, c: bad ? 'r' : 't', o: s(1)}) : '') + T(X(i) + 28, B + 18, 'bước ' + (i + 1), {z: 13, c: 'd'}); }).join('')
        + T(X(3) + 28, B + 36, 'thưởng 1', {z: 13, c: 'o', w: 700}) + L(wx, 30, wx, B + 8, f.end ? 'r' : 'g', {w: 3, da: '6 4'}) + T(wx, 22, f.end ? 'dừng, ghi "kết thúc"' : 'dừng, ghi "tạm nghỉ"', {z: 13, w: 700, c: f.end ? 'r' : 'g', a: f.p === 3 ? 'end' : 'middle'})
        + T(34, B + 36, k ? `sau ${k} lượt học` : 'trước khi học', {a: 'start', z: 12, c: 'd'}) + (s(1) > 0 ? T(34, B + 54, 'khung nét đứt: giá trị đúng', {a: 'start', z: 12, c: 'd', o: s(1)}) : '');
    }};
  }
};

/* VR2: ngưỡng tuyệt đối cộng ngưỡng tương đối */
SCENE.vr2tol = {
  t: 'Gần đúng tới đâu thì được nhận',
  q: 'Đáp án đúng là $0$, câu trả lời là $0{,}0000001$. Với quy tắc sai số đang chọn, câu này có được nhận không?',
  a: v => ({r: 'Không. Chỉ còn rtol thì ngưỡng là $0{,}001\\times0=0$, nên lệch một phần mười triệu cũng bị loại. Quanh số $0$, chính atol giữ cho phép so có nghĩa.', both: 'Có, nhờ $\\mathrm{atol}=0{,}01$. Phần tương đối $0{,}001\\times0$ bằng $0$ ở đây, nên nếu bỏ atol thì câu này bị loại.', a: 'Có, vì ngưỡng tuyệt đối $0{,}01$ không phụ thuộc đáp án. Đổi lại, ở đáp án $100$ nó loại cả câu $100{,}1$.'})[v.m],
  ctl: [['m', 'Quy tắc sai số', [['both', 'atol + rtol'], ['a', 'chỉ atol'], ['r', 'chỉ rtol']]]],
  preset: {both: [.01, .001], a: [.01, 0], r: [0, .001]},
  tests: [[0, 1e-7], [100, .1], [100, .2]],
  calc(atol, rtol) { const thr = a => atol + rtol * Math.abs(a), pass = this.tests.map(([a, e]) => e <= thr(a) * (1 + 1e-9) + 1e-15); return {atol, rtol, thr, pass, n: pass.filter(Boolean).length}; },
  caps(f) {
    const {atol, rtol, thr, pass} = f, n = z => NM(z, 7), yes = b => b ? 'được nhận' : 'bị loại', touch = Math.abs(thr(100) - .1) < 1e-9;
    return ['Hai đáp án: $0$ và $100$. Ba câu trả lời lệch khỏi đáp án một ít: $0{,}0000001$ ở đáp án $0$; $100{,}1$ và $100{,}2$ ở đáp án $100$.',
      atol && rtol ? `Ngưỡng cho phép là $\\mathrm{atol}+\\mathrm{rtol}\\,|a|$ với $\\mathrm{atol}=${n(atol)}$ và $\\mathrm{rtol}=${n(rtol)}$: một phần cố định, một phần lớn theo đáp án.` : atol ? `Chỉ có $\\mathrm{atol}=${n(atol)}$: ngưỡng như nhau ở mọi đáp án.` : rtol ? `Chỉ có $\\mathrm{rtol}=${n(rtol)}$: ngưỡng bằng độ lớn của đáp án nhân với $${n(rtol)}$.` : 'Cả hai ngưỡng bằng $0$: chỉ câu trùng khít đáp án mới được nhận.',
      `Tại đáp án $0$, ngưỡng là $${n(thr(0))}$. Câu lệch $0{,}0000001$ ${yes(pass[0])}.`,
      `Tại đáp án $100$, ngưỡng là $${n(thr(100))}$. Câu $100{,}1$ ${touch ? 'vừa chạm ngưỡng nên vẫn được nhận' : yes(pass[1])}, câu $100{,}2$ ${yes(pass[2])}.`,
      `Được nhận ${f.n} trên 3 câu. ` + (!pass[0] ? 'Thiếu atol, ngưỡng thắt lại thành $0$ ở đáp án $0$, và câu gần đúng nhất bị loại.' : !rtol ? `Thiếu rtol, ngưỡng không lớn theo đáp án: ở một triệu nó vẫn là $${n(atol)}$, lệch nửa đơn vị cũng bị loại.` : pass[2] ? 'Ngưỡng đã rộng tới mức câu $100{,}2$ cũng qua.' : 'Quanh $0$ có atol giữ, đáp án càng lớn thì rtol càng nới.')];
  },
  make(v) {
    const f = this.calc(...this.preset[v.m]), X = a => 200 + a * .8, Y = d => 208 - d * 560, ts = this.tests;
    return {caps: this.caps(f), draw(s) {
      const u = s(1), roof = [-200, 0, 200].map(a => [X(a), Y(f.thr(a) * u)]), shown = [s(2), s(3), s(3)];
      return L(40, 208, 368, 208, 'd', {w: 1.5}) + L(40, 28, 40, 208, 'd', {w: 1.5}) + T(46, 24, 'độ lệch so với đáp án', {a: 'start', z: 13, c: 'd'}) + T(X(0), 226, 'đáp án 0', {z: 13, c: 'd'}) + T(X(100), 226, 'đáp án 100', {z: 13, c: 'd'}) + T(X(-200), 226, 'đáp án −200', {a: 'start', z: 13, c: 'd'}) + T(368, 226, '200', {a: 'end', z: 13, c: 'd'})
        + (u > 0 ? P([[X(-200), 208], ...roof, [X(200), 208]], 'n', {f: 'g', z: 1, o: .22 * u}) + P(roof, 'g', {w: 3, o: u}) + T(X(-130), Y(f.thr(-150) * u) - 8, 'ngưỡng', {a: 'start', z: 13, c: 'g', w: 700, o: u}) : '')
        + ts.map(([a, e], i) => { const c = shown[i] === 1 ? (f.pass[i] ? 'g' : 'r') : 'b', y = Math.min(Y(e), 203); return L(X(a), 208, X(a), y, 'l', {w: 1}) + C(X(a), y, 6.5, c)
          + (i ? T(X(a) + 11, y + 4, ['', '100,1', '100,2'][i], {a: 'start', z: 13, w: 700, c}) : T(40, 246, 'chấm ở đáp án 0: lệch 0,0000001', {a: 'start', z: 12, w: 700, c})); }).join('')
        + T(368, 24, 'dưới ngưỡng thì được nhận', {a: 'end', z: 12, c: 'd'});
    }};
  }
};

/* VR4: trừ mốc không đổi trung bình */
SCENE.vr4base = {
  t: 'Trừ mốc: trung bình đứng yên, dao động đổi',
  q: 'Câu đúng có xác suất $0{,}2$. Trừ một mốc khỏi phần thưởng, chẳng hạn $0{,}5$, thì gradient trung bình đổi ra sao so với lúc không trừ?',
  a: v => { const f = SCENE.vr4base.calc(+v.b); return `Không đổi, vẫn là $0{,}16$. Với mốc $${NM(f.b)}$, phần của câu đúng là $${NM(f.p * f.gR, 3)}$ và phần của câu sai là $${NM((1 - f.p) * f.gW, 3)}$, cộng lại như cũ. Thứ thay đổi là độ dao động: độ lệch chuẩn của một mẫu là $${NM(f.sd, 3)}$.`; },
  ctl: [['b', 'Mốc b', [['0.5', '0,5'], ['0', '0'], ['0.8', '0,8'], ['0.2', '0,2']]]],
  calc(b, p = .2) { const gR = (1 - b) * (1 - p), gW = b * p; return {b, p, gR, gW, mean: p * gR + (1 - p) * gW, sd: Math.sqrt(p * (1 - p)) * Math.abs(gR - gW)}; },
  caps(f) {
    const {b, gR, gW} = f, n = z => NM(z, 3);
    return ['Bài toán hai lựa chọn: câu đúng có xác suất $0{,}2$ và được $1$ điểm, câu sai được $0$. Score của câu đúng là $0{,}8$, của câu sai là $-0{,}2$.',
      'Chưa trừ mốc: mỗi mẫu đúng cho $1\\times0{,}8=0{,}8$, mỗi mẫu sai cho $0$.',
      b ? `Trừ mốc $${n(b)}$: mẫu đúng còn $(1-${n(b)})\\times0{,}8=${n(gR)}$, mẫu sai thành $(0-${n(b)})\\times(-0{,}2)=${n(gW)}$.` : 'Mốc đang là $0$ nên chưa có gì đổi: mẫu đúng vẫn cho $0{,}8$, mẫu sai vẫn cho $0$.',
      `Trung bình theo xác suất: $0{,}2\\times${n(gR)}+0{,}8\\times${n(gW)}=0{,}16$. Phần câu đúng mất đi đúng bằng phần câu sai góp thêm.`,
      f.sd < 1e-9 ? 'Mẫu đúng và mẫu sai cùng cho $0{,}16$. Mẫu nào cũng bằng trung bình, nên độ dao động bằng $0$.' : `Hai loại mẫu cách nhau $${n(Math.abs(gR - gW))}$, nên độ lệch chuẩn của một mẫu là $${n(f.sd)}$. Trung bình thì vẫn $0{,}16$.`];
  },
  make(v) {
    const f = this.calc(+v.b), X = p => 46 + p * 250, Y = g => 208 - g * 200;
    return {caps: this.caps(f), draw(s) {
      const b = f.b * s(2), z = SCENE.vr4base.calc(b), up = s(1), hR = z.gR * up, hW = z.gW * up, m = s(3), e = s(4);
      return L(46, 208, 300, 208, 'd', {w: 1.5}) + L(46, 30, 46, 208, 'd', {w: 1.5}) + T(52, 20, 'một mẫu cho bao nhiêu', {a: 'start', z: 13, c: 'd'})
        + R(X(0), Y(hR), X(.2) - X(0), hR * 200, 'g', {r: 0}) + R(X(.2), Y(hW), X(1) - X(.2), Math.max(up ? 2 : 0, hW * 200), 'r', {r: 0})
        + T(X(.1), 226, 'đúng 0,2', {z: 13, c: 'g', w: 700}) + T(X(.6), 226, 'sai 0,8', {z: 13, c: 'r', w: 700})
        + (up > 0 ? T(X(.1), Y(hR) - 7, N(z.gR, 3), {z: 13, w: 700, o: up}) + T(X(.72), Y(hW) - 7, N(z.gW, 3), {z: 13, w: 700, o: up}) : '')
        + (m > 0 ? L(X(0), Y(.16), X(1) + 8, Y(.16), 't', {da: '5 4', o: m}) + T(392, 84, 'trung bình 0,16', {a: 'end', z: 13, w: 700, o: m}) + T(392, 104, `${N(.2 * z.gR, 3)} + ${N(.8 * z.gW, 3)}`, {a: 'end', z: 13, c: 'd', o: m}) : '')
        + T(392, 60, 'mốc b = ' + N(b), {a: 'end', z: 14, w: 700, c: 'b'})
        + (e > 0 ? T(392, 128, 'lệch chuẩn ' + N(z.sd, 3), {a: 'end', z: 13, w: 700, c: 'o', o: e}) : '') + T(392, 246, 'bề ngang: xác suất', {a: 'end', z: 12, c: 'd'});
    }};
  }
};

/* U14: lambda cố định quên phần thưởng ở câu dài */
SCENE.u14reach = {
  t: 'Phần thưởng về tới token đầu còn bao nhiêu',
  q: 'Với $\\lambda=0{,}99$ cố định, phần bất ngờ ở cuối một câu dài 1.000 token về tới token đầu còn khoảng bao nhiêu?',
  a: v => { const f = SCENE.u14reach.calc(+v.a); return `Gần như bằng $0$: $0{,}99^{1000}\\approx4{,}3\\cdot10^{-5}$. Cho $\\lambda$ lớn dần theo độ dài với $\\alpha=${NM(f.a)}$ thì token đầu giữ được khoảng $${NM(100 * f.keep, 0)}\\%$, dù câu dài hay ngắn.`; },
  ctl: [['a', 'α', [['0.4', '0,4 (BPCO)'], ['1.1', '1,1 (gần Le Critique)'], ['1.5', '1,5 (SAO)']]]],
  Ls: [250, 500, 1000, 2000],
  calc(a) { const Ls = this.Ls, lam = Ls.map(l => 1 - 1 / (a * l)); return {a, Ls, lam, fix: Ls.map(l => .99 ** l), ada: Ls.map((l, i) => lam[i] ** l), keep: Math.exp(-1 / a)}; },
  caps(f) {
    return ['Bốn câu trả lời dài 250, 500, 1.000 và 2.000 token. Phần bất ngờ về phần thưởng chỉ xuất hiện ở token cuối.',
      'Với $\\lambda=0{,}99$ cố định, lùi về mỗi token là nhân thêm $0{,}99$. Cách cuối câu 100 token chỉ còn $37\\%$.',
      'Về tới token đầu: câu 250 token còn $8{,}1\\%$, câu 1.000 token còn $0{,}0043\\%$, câu 2.000 token coi như bằng $0$.',
      `Đổi sang $\\lambda=1-\\frac{1}{\\alpha L}$ với $\\alpha=${NM(f.a)}$: câu càng dài thì $\\lambda$ càng gần $1$, từ $${NM(f.lam[0], 5)}$ ở câu 250 token tới $${NM(f.lam[3], 5)}$ ở câu 2.000 token.`,
      `Giờ token đầu của cả bốn câu đều giữ từ $${NM(100 * f.ada[0], 1)}\\%$ tới $${NM(100 * f.ada[3], 1)}\\%$, sát mức $e^{-1/\\alpha}\\approx${NM(100 * f.keep, 1)}\\%$. Độ dài không còn quyết định nữa.`];
  },
  make(v) {
    const f = this.calc(+v.a), X = t => 62 + t * .143, B = r => 66 + r * 50, H = 36;
    return {caps: this.caps(f), draw(s) {
      const back = s(1), m = s(3), lab = s(2);
      return f.Ls.map((l, r) => { const from = l * (1 - back), h = t => mix(.99 ** (l - t), f.lam[r] ** (l - t), m), pts = seq(41, i => { const t = mix(from, l, i / 40); return [X(t), B(r) - H * h(t)]; }), first = mix(f.fix[r], f.ada[r], m);
        return L(X(0), B(r), X(l), B(r), 'd', {w: 1.5}) + (back > 0 ? P([[X(from), B(r)], ...pts, [X(l), B(r)]], m > .5 ? 'g' : 'r', {f: m > .5 ? 'g' : 'r', z: 1, w: 1.5, o: .8}) : '') + C(X(l), B(r), 5, 'o')
          + T(X(l) + 9, B(r) + 4, N(l, 0), {a: 'start', z: 12, c: 'd'}) + (lab > 0 ? T(X(0) - 6, B(r) - 2, first < .0005 ? '≈ 0%' : N(100 * first, first < .01 ? 2 : 1) + '%', {a: 'end', z: 12, w: 700, c: first > .01 ? 't' : 'r', o: lab}) : ''); }).join('')
        + T(62, 246, 'token đầu', {a: 'start', z: 12, c: 'd'}) + T(X(2000), 246, 'chấm cam: phần thưởng ở token cuối', {a: 'end', z: 12, c: 'o'})
        + (m > 0 ? T(390, 22, 'λ theo độ dài, α = ' + N(f.a), {a: 'end', z: 13, w: 700, c: 'g', o: m}) : T(390, 22, back > 0 ? 'λ = 0,99 cố định' : '', {a: 'end', z: 13, w: 700, c: 'r'}));
    }};
  }
};

/* U17: dừng giữa chừng và hỏi critic */
SCENE.u17halt = {
  t: 'Dừng sau một chặng: nghe critic hay chờ điểm cuối',
  q: 'Tám rollout cùng xuất phát và mới chạy xong một chặng của nhiệm vụ 40 vòng. Muốn biết rollout nào đi tốt hơn, tín hiệu nào sát với advantage thật hơn?',
  a: v => { const [c, e] = SCENE.u17halt.corr[v.H]; return `Lời đoán của critic tại điểm dừng. Với $H=${v.H}$, phép thử trong bài cho tương quan $${NM(c, 3)}$ khi nghe critic và $${NM(e, 3)}$ khi chờ điểm cuối, vì ${40 - v.H} vòng còn lại đầy may rủi mà điểm cuối gánh trọn.`; },
  ctl: [['H', 'Độ dài chặng H', [['5', '5 vòng'], ['10', '10 vòng'], ['20', '20 vòng'], ['30', '30 vòng']]]],
  corr: {5: [.436, .257], 10: [.575, .37], 20: [.738, .555], 30: [.808, .758]},
  world() {
    if (this.W) return this.W;
    const C = [[1]]; for (let n = 1; n <= 40; n++) C.push(seq(n + 1, k => (C[n - 1][k - 1] || 0) + (C[n - 1][k] || 0)));
    const tail = (m, k) => k <= 0 ? 1 : k > m ? 0 : sum(C[m].slice(k)) / 2 ** m, val = (n, g) => tail(40 - n, 24 - g), r = rng(75);
    const paths = seq(8, () => { const p = [0]; for (let n = 0; n < 40; n++) p.push(p[n] + (r() < .5 ? 1 : 0)); return p; });
    return this.W = {val, paths, win: paths.map(p => p[40] >= 24), v0: val(0, 0)};
  },
  calc(H) {
    const w = this.world(), at = w.paths.map(p => w.val(H, p[H])), order = seq(8).sort((a, b) => at[b] - at[a]), lead = order[0], nwin = w.win.filter(Boolean).length, rank = order.map(i => w.win[i]);
    return {...w, H, at, order, lead, nwin, late: rank.indexOf(true), last: rank.lastIndexOf(true)};
  },
  caps(f) {
    const {H, at, lead, win, nwin, late, last} = f, [c, e] = this.corr[H], lo = Math.min(...at), hi = Math.max(...at);
    return [`Nhiệm vụ 40 vòng, mỗi vòng tốt với xác suất $0{,}5$, thành công nếu có ít nhất 24 vòng tốt. Lúc xuất phát, xác suất thành công là $${NM(f.v0, 3)}$.`,
      `Tám rollout cùng xuất phát, mỗi cái chạy $H=${H}$ vòng rồi dừng lại (minh họa).`,
      `Tại điểm dừng, giá trị thật của mỗi rollout là xác suất thành công từ chỗ nó đứng: thấp nhất $${NM(lo, 3)}$, cao nhất $${NM(hi, 3)}$. Critic đoán con số này.`,
      `Nếu chạy tiếp ${40 - H} vòng để lấy điểm cuối: ${nwin} rollout thành công, ${8 - nwin} thất bại. Điểm cuối chỉ là $0$ hoặc $1$.`,
      (!win[lead] ? `Rollout đứng cao nhất ở vòng ${H} rốt cuộc vẫn trượt, còn một rollout thành công lúc ấy chỉ đứng thứ ${late + 1}.` : last > nwin - 1 ? `Rollout dẫn đầu ở vòng ${H} về đích, nhưng rollout thành công còn lại lúc ấy chỉ đứng thứ ${last + 1}.` : `Ở đây thứ hạng ở vòng ${H} khớp với kết cục.`) + ` Phép thử trong bài (nhiễu critic $0{,}15$): tương quan với advantage thật là $${NM(c, 3)}$ khi nghe critic, $${NM(e, 3)}$ khi chờ điểm cuối.`];
  },
  make(v) {
    const f = this.calc(+v.H), X = n => 44 + n * 8.1, Y = d => 140 - d * 11.5, D = (p, n) => p[n] - n / 2;
    return {caps: this.caps(f), draw(s) {
      const n1 = f.H * s(1), n2 = n1 + (40 - f.H) * s(3), done = s(3) === 1, seen = s(2);
      return L(X(0), Y(0), X(40), Y(0), 'l', {w: 1}) + L(X(0), Y(3.5), X(40), Y(3.5), 'g', {w: 1.5, da: '5 4'}) + T(X(0), 38, 'lên trên: nhiều vòng tốt', {a: 'start', z: 12, c: 'd'}) + T(X(40), Y(9) - 6, 'thành công', {a: 'end', z: 12, c: 'g', w: 700})
        + L(X(40), Y(4), X(40), Y(9), 'g', {w: 5}) + L(X(40), Y(-8), X(40), Y(3.4), 'd', {w: 5, o: .5}) + L(X(f.H), 24, X(f.H), 234, 'o', {w: 2.5, da: '6 4'}) + T(X(f.H), 18, 'dừng ở vòng ' + f.H, {z: 13, w: 700, c: 'o', a: f.H > 25 ? 'end' : 'middle'})
        + f.paths.map((p, i) => { const k = Math.floor(n2 + 1e-9), pts = seq(k + 1, n => [X(n), Y(D(p, n))]); if (k < 40) pts.push([X(n2), Y(mix(D(p, k), D(p, k + 1), n2 - k))]); const c = done ? (f.win[i] ? 'g' : 'd') : 'b';
          return P(pts, c, {w: i === f.lead ? 3 : 1.6, o: done && !f.win[i] ? .6 : 1}) + C(...pts.at(-1), 4.5, c) + (seen > 0 && s(1) === 1 ? C(X(f.H), Y(D(p, f.H)), 4, 'o', {o: seen}) : ''); }).join('')
        + (seen > 0 ? T(X(f.H) + (f.H > 25 ? -8 : 8), Y(D(f.paths[f.lead], f.H)) - 9, 'giá trị ' + N(f.at[f.lead], 3), {a: f.H > 25 ? 'end' : 'start', z: 13, w: 700, c: 'o', o: seen}) : '')
        + T(X(0), 246, 'vòng 0', {a: 'start', z: 12, c: 'd'}) + T(X(40), 246, 'vòng 40', {a: 'end', z: 12, c: 'd'}) + T(X(20), 246, 'vạch xanh: cơ hội hơn một nửa', {z: 12, c: 'g'});
    }};
  }
};

/* SY2: hỏi nhiều câu thì dễ báo động nhầm */
SCENE.sy2floors = {
  t: 'Hỏi nhiều câu, nhìn xuyên các tầng',
  q: 'Mỗi kiểm định chỉ báo nhầm $5\\%$ số lần, và không điều nào có hiệu ứng thật. Hỏi cả một loạt câu như vậy, khả năng có ít nhất một báo động nhầm ra sao?',
  a: v => { const f = SCENE.sy2floors.calc(+v.M, v.m); return v.m === 'bonf' ? `Không vượt quá $5\\%$. Mỗi câu chỉ được dùng $0{,}05/${f.M}=${NM(f.per, 5)}$, nên cả loạt ${f.M} câu báo nhầm với xác suất khoảng $${NM(f.exact, 4)}$.` : `Lớn dần theo số câu hỏi. Với ${f.M} câu độc lập, nó là $1-0{,}95^{${f.M}}\\approx${NM(f.exact, 4)}$: không còn là $5\\%$, và cũng không phải ${f.M} lần $5\\%$.`; },
  ctl: [['M', 'Số câu hỏi', [['20', '20'], ['10', '10'], ['5', '5'], ['2', '2']]], ['m', 'Mức cho mỗi câu', [['raw', '5% mỗi câu'], ['bonf', '5% chia đều']]]],
  calc(M, mode) {
    const G = 400, bonf = mode === 'bonf', per = bonf ? .05 / M : .05, r = rng(11 + M), free = seq(G).map(i => [r(), i]).sort((a, b) => a[0] - b[0]).map(z => z[1]), hit = [], first = Array(G).fill(0), layers = [], U = [0];
    for (let j = 1; j <= M; j++) {
      const nj = bonf ? Math.round(20 * j / M) - Math.round(20 * (j - 1) / M) : 20, want = Math.round(G * (1 - (1 - per) ** j)), neu = clamp(want - hit.length, 0, Math.min(nj, free.length)), cells = [], old = [...hit];
      for (let i = 0; i < neu; i++) { const c = free.pop(); cells.push(c); hit.push(c); first[c] = j; }
      for (let i = neu; i < nj && old.length; i++) cells.push(old.splice(Math.floor(r() * old.length), 1)[0]);
      layers.push({cells, neu}); U.push(hit.length);
    }
    const stops = [...new Set([1, Math.ceil(M / 2), M])];
    return {M, bonf, per, exact: 1 - (1 - per) ** M, layers, U, first, stops, G, total: sum(layers.map(l => l.cells.length))};
  },
  caps(f) {
    const {M, U, stops, bonf, per} = f, n1 = f.layers[0].cells.length;
    return ['Mỗi ô là một lần làm lại cả nghiên cứu, 400 lần tất cả (minh họa), và không điều nào có hiệu ứng thật. Ô nào dính ít nhất một báo động nhầm thì bị tô.',
      ...stops.map(j => j === 1 ? `Câu hỏi thứ nhất báo nhầm ở ${n1} trên 400 ô, tức $${NM(100 * n1 / 400, 2)}\\%$ số lần.` : `Hỏi tới câu thứ ${j}: mỗi câu thêm vài ô mới, đã có ${U[j]} ô dính báo động.`),
      bonf ? `Mỗi câu chỉ được dùng $0{,}05/${M}=${NM(per, 5)}$. Cả ${M} câu có ${f.total} báo động, nên số ô dính không thể quá ${f.total}, tức $5\\%$. Ở đây là ${U[M]} ô, công thức cho $${NM(f.exact, 4)}$.` : `Cả ${M} câu có ${f.total} báo động, nhưng ${f.total - U[M]} cái rơi trùng ô, nên chỉ ${U[M]} trên 400 ô bị dính. Công thức cho $1-0{,}95^{${M}}\\approx${NM(f.exact, 4)}$.`];
  },
  make(v) {
    const f = this.calc(+v.M, v.m), S = 9, X = c => 26 + (c % 20) * S, Y = c => 40 + Math.floor(c / 20) * S;
    return {caps: this.caps(f), draw(s, k) {
      const st = f.stops, i = clamp(k - 1, 0, st.length - 1), j1 = k ? st[i] : 0, j0 = k > 1 ? st[Math.min(i, k - 2)] : 0, u = k && k <= st.length ? s(k) : 1, now = k > st.length ? f.M : j1, was = k > st.length ? f.M : j0, cnt = Math.round(mix(f.U[was], f.U[now], u));
      return R(22, 36, 20 * S + 8, 20 * S + 8, 's3', {r: 4}) + seq(400, c => { const h = f.first[c]; return R(X(c) + 1, Y(c) + 1, S - 2, S - 2, h && h <= was ? 'r' : 's2', {r: 1}) + (h > was && h <= now ? R(X(c) + 1, Y(c) + 1, S - 2, S - 2, 'o', {r: 1, o: u}) : ''); }).join('')
        + T(116, 238, '400 lần làm lại', {z: 12, c: 'd'}) + seq(f.M, j => { const y = 212 - (j + 1) * (168 / f.M), on = j < now, h = Math.max(3, 168 / f.M - 3); return R(246, y, 46, h, on ? (j >= was ? 'o' : 'r') : 's3', {r: 2, o: on && j >= was ? Math.max(.2, u) : 1}); }).join('')
        + T(269, 232, 'các câu hỏi', {z: 12, c: 'd'}) + T(345, 96, `${cnt}`, {z: 30, w: 700, c: cnt ? 'r' : 'd'}) + T(345, 118, 'trên 400 ô', {z: 13, c: 'd'}) + T(345, 146, pc(cnt / 400), {z: 16, w: 700}) + T(345, 180, now ? `đã hỏi ${now} câu` : 'chưa hỏi câu nào', {z: 12, c: 'd'}) + (k > st.length ? T(345, 204, `cộng dồn: ${f.total}`, {z: 12, c: 'o', w: 700, o: s(k)}) : '');
    }};
  }
};

/* MR8: bảng checkpoint nhân với nhiệm vụ, hai cách đo */
SCENE.mr8table = {
  t: 'Một bảng điểm, hai cây thước',
  q: 'Điểm của nhiệm vụ A qua ba lần kiểm tra là 70, 90 rồi 80. Học thêm việc khác đã giúp A hay làm A quên?',
  a: v => v.m === 'b' ? 'Cả hai, tùy mốc. So với điểm ngay sau khi học, A được $+10$. So với đỉnh 90, A đã quên 10 điểm. Hai con số đo hai quãng đường khác nhau.' : 'Ở bảng này A đi 80, 73, 61 nên chỉ có quên: mất 19 điểm, lấy mốc nào cũng vậy, vì đỉnh nằm ngay lúc vừa học.',
  ctl: [['m', 'Bảng điểm', [['b', 'A lên rồi xuống'], ['a', 'bảng trong bài']]]],
  tables: {a: [[80], [73, 76], [61, 72, 82]], b: [[70], [90, 76], [80, 72, 82]]},
  calc(m, mid) {
    const R0 = this.tables[m].map(r => [...r]); if (mid !== undefined) R0[1][0] = mid;
    const col = d => seq(3 - d, i => R0[d + i][d]), peak = [0, 1].map(d => Math.max(...col(d))), at = [0, 1].map(d => d + col(d).indexOf(peak[d])), F = [0, 1].map(d => peak[d] - R0[2][d]), B = [0, 1].map(d => R0[2][d] - R0[d][d]);
    return {R: R0, peak, at, F, B, Fm: (F[0] + F[1]) / 2, Bm: (B[0] + B[1]) / 2, worst: Math.min(...R0[2])};
  },
  caps(f) {
    const {R: r, F, B, peak} = f, go = (a, b) => b > a ? `lên ${b}` : b < a ? `tụt còn ${b}` : `giữ ${b}`;
    return [`Mỗi hàng là một nhiệm vụ, đi sang phải là qua từng lần kiểm tra sau mỗi giai đoạn học. Vừa học xong A, A đạt ${r[0][0]} điểm.`,
      `Học xong B: B đạt ${r[1][1]}, còn A ${go(r[0][0], r[1][0])}.`,
      `Học xong C: C đạt ${r[2][2]}, B ${go(r[1][1], r[2][1])}, A ${go(r[1][0], r[2][0])}.`,
      `Ảnh hưởng ngược lấy mốc là điểm ngay sau khi học: A được $${r[2][0]}-${r[0][0]}=${sgn(B[0])}$, B được $${r[2][1]}-${r[1][1]}=${sgn(B[1])}$, trung bình $${sgn(f.Bm, 1)}$.`,
      `Mức quên lấy mốc là đỉnh từng đạt: A quên $${peak[0]}-${r[2][0]}=${F[0]}$, B quên $${peak[1]}-${r[2][1]}=${F[1]}$, trung bình $${NM(f.Fm, 1)}$.`,
      B[0] > 0 && F[0] > 0 ? 'Cùng một hàng A: so với lúc vừa học thì tốt lên, so với đỉnh thì đã quên. Hai con số đo hai quãng đường khác nhau, nên báo cáo phải ghi mốc.' : F[0] === -B[0] ? `Ở bảng này đỉnh của A nằm ngay lúc vừa học, nên mức quên đúng bằng ảnh hưởng ngược đổi dấu. Điểm thấp nhất ở cuối là ${f.worst}.` : 'Đỉnh của A nằm ở giữa đường, nên mức quên lớn hơn phần tụt so với lúc vừa học. Ảnh hưởng ngược không nhìn thấy đỉnh ấy.'];
  },
  make(v) {
    const f = this.calc(v.m), X = t => 72 + t * 80, Y = d => 44 + d * 56, nm = 'ABC', col = ['b', 'o', 'g'];
    return {caps: this.caps(f), draw(s) {
      const bw = s(3), fg = s(4);
      return seq(3, t => T(X(t) + 35, 34, 'sau ' + nm[t], {z: 13, c: 'd', o: t ? Math.max(.35, s(t)) : 1})).join('') + seq(3, d => T(58, Y(d) + 29, nm[d], {a: 'end', z: 16, w: 700, c: col[d]})).join('')
        + seq(3, d => seq(3, t => { if (t < d) return R(X(t), Y(d), 70, 46, 's3', {r: 4, o: .5}); const z = f.R[t][d], on = t ? s(t) : 1, diag = t === d && d < 2, pk = t === f.at[d] && d < 2, fin = t === 2 && d < 2;
          return R(X(t), Y(d), 70, 46, 's2', {s: fg > 0 && pk ? 'p' : bw > 0 && (diag || fin) ? 't' : 'l', sw: (fg > 0 && pk) || (bw > 0 && (diag || fin)) ? 3 : 1.5, r: 4}) + (on > 0 ? R(X(t) + 6, Y(d) + 40 - (z - 30) * .5 * on, 14, (z - 30) * .5 * on, col[d], {r: 2}) + T(X(t) + 44, Y(d) + 30, String(z), {z: 16, w: 700, o: on}) : '')
            + (fg > 0 && pk ? T(X(t) + 66, Y(d) + 13, 'đỉnh', {a: 'end', z: 12, c: 'p', w: 700, o: fg}) : ''); }).join('')).join('')
        + (bw > 0 ? T(X(2) + 80, Y(0) + 20, sg(f.B[0]), {a: 'start', z: 14, w: 700, c: f.B[0] >= 0 ? 'g' : 'r', o: bw}) + T(X(2) + 80, Y(1) + 20, sg(f.B[1]), {a: 'start', z: 14, w: 700, c: f.B[1] >= 0 ? 'g' : 'r', o: bw}) : '')
        + (fg > 0 ? T(X(2) + 80, Y(0) + 40, 'quên ' + f.F[0], {a: 'start', z: 13, w: 700, c: 'p', o: fg}) + T(X(2) + 80, Y(1) + 40, 'quên ' + f.F[1], {a: 'start', z: 13, w: 700, c: 'p', o: fg}) : '')
        + (bw > 0 ? T(26, 232, `ảnh hưởng ngược: ${sg(f.Bm)}`, {a: 'start', z: 13, w: 700, o: bw}) : '') + (fg > 0 ? T(374, 232, `mức quên từ đỉnh: ${N(f.Fm, 1)}`, {a: 'end', z: 13, w: 700, c: 'p', o: fg}) : '')
        + T(200, 252, bw > 0 ? 'viền đậm: điểm vừa học xong và điểm cuối' : 'số liệu ví dụ', {z: 12, c: 'd'});
    }};
  }
};

/* MR11: một mẫu của teacher là một nhãn one-hot */
SCENE.mr11onehot = {
  t: 'Chỉ có chữ: trung bình các nhãn one-hot',
  q: 'API chỉ trả về chữ, mỗi lần gọi cho một token của teacher. Lấy trung bình các nhãn one-hot của nhiều lần gọi, điểm trung bình ấy tiến về đâu?',
  a: v => v.m === 'greedy' ? 'Về đỉnh A. API luôn trả token mạnh nhất, nên mọi nhãn dồn vào một điểm và không còn nói gì về phần còn lại của $q$.' : 'Về đúng phân phối $q=(0{,}5;\\,0{,}3;\\,0{,}2)$ của teacher. Tần suất nói hộ con số mà API không nói, nên học theo các nhãn này là ước lượng forward KL.',
  ctl: [['m', 'API trả về', [['sample', 'token lấy mẫu theo q'], ['greedy', 'token mạnh nhất']]]],
  q0: [.5, .3, .2], p0: [.4, .4, .2], draws: [0, 1, 0, 2, 0, 1, 0, 0, 1, 2], stops: [0, 1, 3, 10],
  calc(m, p = this.p0) {
    const seqn = m === 'greedy' ? this.draws.map(() => 0) : this.draws, means = this.stops.map(n => n ? [0, 1, 2].map(a => seqn.slice(0, n).filter(x => x === a).length / n) : null), tgt = means[3], grad = p.map((x, a) => x - tgt[a]), path = [[...p]];
    let z = p.map(Math.log); for (let i = 0; i < 80; i++) { const cur = K.soft(z); z = z.map((x, a) => x - .25 * (cur[a] - tgt[a])); path.push(K.soft(z)); }
    return {m, p, seqn, means, tgt, grad, path, q: this.q0, loss: (pp, t) => sum(t.map((x, a) => x > 0 ? x * Math.log(x / Math.max(pp[a], 1e-6)) : 0))};
  },
  caps(f) {
    const tri = z => `(${z.map(x => NM(x)).join(';\\,')})`, nm = 'ABC', gr = f.grad.map(x => Math.round(x * 1000) / 1000), up = gr.map((x, a) => x < 0 ? nm[a] : '').join(''), down = gr.map((x, a) => x > 0 ? nm[a] : '').join(''), g = f.m === 'greedy';
    return [`Mỗi điểm trong tam giác là một phân phối trên ba token A, B, C. Student đang ở $p=${tri(f.p)}$. Teacher nằm sau API, ta không thấy phân phối của nó.`,
      'Gọi một lần, teacher trả về A. Nhãn one-hot của nó là đỉnh A, tức $(1;\\,0;\\,0)$.',
      g ? 'Gọi ba lần vẫn là A, A, A. Trung bình các nhãn không rời đỉnh A.' : `Gọi ba lần được A, B, A. Trung bình ba nhãn là $${tri(f.means[2])}$.`,
      g ? 'Mười lần vẫn toàn A. Trung bình là $(1;\\,0;\\,0)$, chẳng nói gì về phần còn lại của $q$.' : `Đủ mười lần: 5 lần A, 3 lần B, 2 lần C. Trung bình các nhãn là $${tri(f.tgt)}$, đúng bằng $q$ mà API không hề nói ra.`,
      `Gradient trung bình của cross-entropy là $p$ trừ trung bình nhãn: $(${gr.map(x => sgn(x)).join(';\\,')})$.${up ? ` ${[...up].join(', ')} cần tăng.` : ''}${down ? ` ${[...down].join(', ')} cần giảm.` : ''}`,
      g ? 'Học theo các nhãn ấy, student trượt về đỉnh A và dồn gần hết xác suất vào một token. Đổi API là đổi luôn thứ student học.' : 'Học theo các nhãn ấy, student trượt về điểm trung bình, tức về $q$. Đây là forward KL, tính được mà không cần xác suất nào của teacher.'];
  },
  make(v) {
    const f = this.calc(v.m), stops = this.stops, E = [[70, 214], [330, 214], [200, 34]], xy = p => [0, 1].map(d => sum(p.map((x, a) => x * E[a][d]))), nm = 'ABC';
    return {caps: this.caps(f), draw(s) {
      const n = Math.round(stage(stops.map(z => [z]), s)[0]), cnt = [0, 1, 2].map(a => f.seqn.slice(0, n).filter(x => x === a).length), ms = f.means.slice(1).map(xy), mean = s(1) > 0 ? stage(ms, i => s(i + 1)) : null, go = s(5) * 80, st = xy(f.path[Math.floor(go)]);
      return P([...E, E[0]], 'd', {w: 1.5, f: 's3'}) + E.map((e, a) => T(e[0] + [-12 - cnt[a], 12 + cnt[a], 0][a], e[1] + [5, 5, -10 - cnt[a]][a], nm[a] + (cnt[a] ? ' ×' + cnt[a] : ''), {a: ['end', 'start', 'middle'][a], z: 14, w: 700, c: cnt[a] ? 'o' : 't'}) + C(e[0], e[1], 3 + cnt[a], cnt[a] ? 'o' : 'd')).join('')
        + (s(3) === 1 ? C(...xy(f.q), 9, 'n', {s: 'g', sw: 2.5}) + T(xy(f.q)[0] - 13, xy(f.q)[1] - 10, 'q của teacher', {a: 'end', z: 12, c: 'g'}) : '')
        + (mean ? C(...mean, 6, 'o') + (s(4) > 0 && s(5) < 1 ? L(...xy(f.p), ...[0, 1].map(d => mix(xy(f.p)[d], mean[d], .55 * s(4))), 'b', {ar: 1, w: 2.5}) : '') : '')
        + (go > 0 ? P(f.path.slice(0, Math.floor(go) + 1).map(xy), 'b', {w: 2, o: .6}) : '') + C(...st, 7, 'b') + T(st[0] + 12, st[1] - 9, 'student', {a: 'start', z: 12, c: 'b', w: 700})
        + T(392, 246, n ? `chấm cam: trung bình của ${n} nhãn` : 'chưa gọi lần nào', {a: 'end', z: 12, c: 'd'});
    }};
  }
};

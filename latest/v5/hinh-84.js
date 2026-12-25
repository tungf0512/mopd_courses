{ const K = ANIM_V5.kit;
/* Nháp và chuỗi bước, lời giải trung thực, tìm kiếm lúc chạy, gọi công cụ, môi trường SQL, vòng lặp trong quỹ đạo. */
const {N, NM, pc, mix, sum, seq, clamp} = K;
const ease = u => u * u * (3 - 2 * u), part = (u, a, b) => clamp((u - a) / (b - a), 0, 1);

/* Ngang là bước của bài, cao là lớp của mạng, ra xa là lần chạy. Mỗi lớp là một bậc; đụng trần thì phải ghi xuống giấy rồi leo lại. */
SPACE.rs1pad = {
  view: ({v}) => { const D = +v.d, L = Math.ceil(10 / D); return {at: [1.62, (L - 1) * .55 - .35, D >= 10 ? 1.45 : D * .13 + .1], span: D >= 10 ? 6.5 : 6, yaw: -22, pitch: D >= 10 ? 23 : 31, floor: 0}; },
  make(v) {
    const n = 10, D = +v.d, lanes = Math.ceil(n / D), runs = v.m === 'a' ? 1 : lanes, done = i => Math.min(n, D * i), all = done(runs), S = .38, H = D >= 10 ? .3 : .34, G = 1.1, top = D * H + .27;
    return {draw(w, s) {
      const last = ease(s(runs + 1)); let prog = 0, ball = [0, 0, .11];
      w.sheet([-.1, -.4, top], [n * S + .2, 0, 0], [0, (lanes - 1) * G + .8, 0], 'd', {o: .15});
      w.line([[-.1, -.4, top], [n * S + .1, -.4, top], [n * S + .1, (lanes - 1) * G + .4, top], [-.1, (lanes - 1) * G + .4, top], [-.1, -.4, top]], 'd', {r: .012});
      w.text([-.1, -.4, top], `trần: ${D} lớp`, {c: 'o', w: 700, a: 'end', dx: -8, dy: -9});
      for (let i = 0; i < lanes; i++) {
        const ran = i < runs, u = ran ? s(i + 1) : 0, kk = done(i + 1) - done(i), end = i === runs - 1, up = (ran ? end ? ease(u) : ease(part(u, 0, .7)) : 0) * kk, y = i * G, ghost = ran ? .32 : .2 * last;
        if (ran) prog += up;
        seq(kk, l => {
          const x = (done(i) + l + .5) * S, f = clamp(up - l, 0, 1), h = (l + 1) * H;
          if (f < 1 && ghost > .01) w.box([x, y, h / 2], [S * .9, .56, h], ran ? 's3' : 'd', {o: ghost, tip: ran ? `Lớp ${l + 1} của lần chạy ${i + 1} làm được một bước` : 'Lần chạy này không có: trả lời thẳng chỉ được chạy một lần'});
          if (f > 0) w.box([x, y, h * f / 2], [S * .9, .56, h * f], 'b', {tip: `Lần chạy ${i + 1}, lớp ${l + 1}: làm bước ${done(i) + l + 1}`});
        });
        w.rod([0, y, .006], [n * S, y, .006], .008, 'd', {o: ran ? .7 : .7 * last}); if (ran || last > .5) w.text([-.15, y, 0], ran ? 'lần chạy ' + (i + 1) : 'không chạy', {c: 'd', z: 12, a: 'end', dx: -4, dy: 4, o: ran ? 1 : last});
        if (!ran) continue;
        const A = [done(i + 1) * S, y, kk * H + .11], B = [done(i + 1) * S, y + G, .11];
        if (u > 0) ball = [(done(i) + up) * S, y, up * H + .11];
        if (!end) {
          const t = part(u, .7, 1);
          if (t > 0) { const q = w.lerp(A, B, ease(t)); ball = [q[0], q[1], q[2] + .35 * Math.sin(Math.PI * t)]; }
          if (u === 1) { w.dash(A, B, 'o', {r: .014}); w.box([B[0], B[1], .03], [.34, .34, .06], 'o', {tip: `Token nháp: ghi lại kết quả tới bước ${done(i + 1)} để lần chạy sau đọc`}); w.text(A, 'nháp: ' + done(i + 1), {c: 'o', w: 700, dy: -16}); }
        }
      }
      const yl = (runs - 1) * G, slot = [n * S + .5, yl, .18], kl = done(runs) - done(runs - 1), from = [all * S, yl, kl * H + .11];
      w.box(slot, [.4, .4, .36], last > 0 ? all < n ? 'r' : 'g' : 's3', {tip: 'Chỗ viết đáp án'});
      if (last > 0) {
        if (all >= n) { const q = w.lerp(from, [slot[0], slot[1], .47], last); ball = [q[0], q[1], q[2] + .25 * Math.sin(Math.PI * last)]; }
        else { const pts = seq(13, j => { const t = j / 12 * last, q = w.lerp(from, [slot[0], slot[1], .47], t); return [q[0], q[1], q[2] + .5 * Math.sin(Math.PI * t)]; }); w.line(pts, 'r', {r: .016, da: 1}); }
        w.text(slot, all < n ? 'đoán' : 'đáp án', {c: all < n ? 'r' : 'g', w: 700, ...(runs === 1 ? {a: 'start', dx: 19, dy: 2} : {dy: 26}), o: last});
      }
      w.ball(ball, .11, last > 0 && all < n ? 'r' : 'o', {tip: `Phép tính đang ở bước ${Math.floor(prog + 1e-6)} trên ${n}`});
      seq(n, j => { const f = clamp(prog - j, 0, 1), miss = last > 0 && j >= all, x = (j + .5) * S; w.box([x, -.95, .04], [S * .9, .4, .08], miss ? 'r' : 's3', {o: miss ? mix(.45, 1, last) : 1, tip: `Bước ${j + 1} của bài${miss ? ': chưa ai làm' : ''}`}); if (f > 0) w.box([x - S * .45 * (1 - f), -.95, .06], [S * .9 * f, .4, .12], 'g'); });
      w.box([-.5, -.95, .06], [.46, .4, .12], 'o', {tap: 'pad', label: v.m === 'a' ? 'Cho mô hình viết nháp' : 'Bắt mô hình trả lời thẳng', tip: 'Tờ nháp: chạm để cho hoặc cấm viết nháp'});
      w.text([-.5, -.95, 0], v.m === 'a' ? 'cho nháp' : 'cấm nháp', {c: 'o', z: 12, w: 700, dy: 23});
      w.grip('d', [n * S + .1, -.4, top], {r: .1, c: 'o', move: 'z', label: 'Số lớp mỗi lần chạy', val: D + ' lớp'});
      w.hud(388, 291, `đã xong ${N(Math.floor(prog + 1e-6), 0)} trên ${n} bước`, {c: 'd', z: 13, a: 'end'});
    }};
  },
  say({k, v}) { const D = +v.d; return k < 1 ? 'Mỗi lớp của mạng là một bậc thang, nên một lần chạy chỉ leo được tới trần. Kéo chấm cam để đổi số lớp, chạm tấm cam để cho hoặc cấm viết nháp.' : v.m === 'a' ? D >= 10 ? 'Mạng 10 lớp leo một mạch đủ 10 bậc, nên không cần giấy nháp. Kéo chấm cam xuống để hạ trần.' : `Mỗi lớp là một bậc thang, và trần chỉ cho leo ${D} bậc. Chạm tấm cam ở góc để cho mô hình viết nháp.` : D >= 10 ? 'Trần cao 10 lớp thì một lần chạy là tới nơi. Kéo chấm cam xuống để hạ trần.' : 'Đụng trần thì ghi kết quả xuống sàn, rồi lần chạy sau leo tiếp từ bậc đầu. Kéo chấm cam để đổi số lớp.'; },
  grab: {d(p, {set}) { set('d', (p[2] - .27) / .33); }},
  press(id, {v, set}) { set('m', v.m === 'a' ? 'b' : 'a'); }
};

/* Ngang là số bước, ra xa là độ chắc của mỗi bước, cao là phần lời giải còn đúng trọn. Độ chắc đang chọn là một lát của mặt cong. */
SPACE.rs1chain = {
  view: {at: [2.2, .3, .7], span: 6.1, yaw: 22, pitch: 27, floor: 0},
  make(v) {
    const p = +v.p, ns = [0, 5, 10, 20, 40], SX = .1, YD = 2.6, Z = 1.9, Yp = q => clamp((-1 - Math.log10(1 - q)) / 2, 0, 1) * YD, Q = b => 1 - 10 ** (-1 - 2 * b), pt = (x, q, up = 0) => [x * SX, Yp(q), q ** x * Z + up];
    const r = K.rng(5), rank = seq(100, i => [r(), i]).sort((a, b) => a[0] - b[0]).reduce((o, x, k) => { o[x[1]] = k; return o; }, []), yp = Yp(p), n50 = Math.log(.5) / Math.log(p);
    return {draw(w, s) {
      const n = ns.reduce((x, b, i) => i ? mix(x, b, ease(s(i))) : b, 0), left = Math.round(100 * p ** n);
      w.line([[0, 0, 0], [4, 0, 0], [4, YD, 0], [0, YD, 0], [0, 0, 0]], 'd', {r: .01}); w.line([[0, 0, 0], [0, 0, Z], [0, YD, Z], [0, YD, 0]], 'd', {r: .01});
      if (n > .3) w.skin((a, b) => { const x = a * n, q = Q(b); return [x * SX, b * YD, q ** x * Z]; }, {n: [Math.max(3, Math.round(n * .6)), 20], c: 'r', c2: 'g', lo: 0, hi: Z, o: .82, wire: 5});
      const half = seq(41, i => Q(i / 40)).map(q => [Math.log(.5) / Math.log(q), q]).filter(a => a[0] <= n); if (half.length > 1) w.line(half.map(a => pt(a[0], a[1], .015)), 't', {r: .012});
      w.line([[0, yp, .012], [4.15, yp, .012]], 'o', {r: .012}); w.line(seq(33, i => pt(n * i / 32, p, .025)), 'o', {r: .032});
      if (n50 <= n) { w.ball(pt(n50, p, .05), .055, 't', {tip: `Từ bước ${Math.ceil(n50)}, quá nửa số lời giải đã hỏng`}); w.text(pt(n50, p), '50%', {c: 't', w: 700, dy: -14}); }
      if (s(4) === 1) { w.line(seq(25, i => pt(40, Q(i / 24), .02)), 'b', {r: .018}); w.ball(pt(40, .9974, .03), .06, 'p', {tip: 'Muốn còn 90% sau 40 bước, mỗi bước phải đúng $99{,}74\\%$'}); }
      w.ball(pt(n, p, .1), .095, 'o', {tip: `Sau ${N(n, 0)} bước: $${NM(p, 3)}^{${N(n, 0)}}\\approx${NM(p ** Math.round(n), 3)}$`});
      seq(100, i => { const ok = rank[i] < left; w.ball([.2 + i % 20 * .19, -1.85 + Math.floor(i / 20) * .19, ok ? .075 : .04], ok ? .075 : .04, ok ? 'g' : 'd', {o: ok ? 1 : .5, tip: ok ? 'Một lời giải chưa sai bước nào' : 'Lời giải này đã sai ở một bước trước đó'}); });
      [[1, '10'], [2, '20'], [4, '40 bước']].forEach(([x, t]) => w.text([x, -.1, 0], t, {c: 'd', z: 12, dy: 14}));
      if (yp > .45) w.text([4.15, 0, 0], '90%', {c: 'd', z: 12, a: 'start', dx: 12}); if (yp < YD - .95) w.text([4.15, YD, 0], '99,9%', {c: 'd', z: 12, a: 'start', dx: 12});
      w.grip('p', [4.15, yp, .06], {r: .1, c: 'o', move: 'y', label: 'Mỗi bước đúng với xác suất', val: pc(p)}); w.text([4.15, yp, .06], pc(p), {c: 'o', w: 700, z: 14, a: 'start', dx: 12}); w.hud(388, 291, 'ra xa: mỗi bước chắc hơn', {a: 'end', c: 'd', z: 12});
      w.hud(14, 291, `còn ${left} bài đúng`, {a: 'start', c: left < 50 ? 'r' : 'g', w: 700, z: 15});
    }};
  },
  say({k, v}) { const p = +v.p; return k < 4 ? 'Mặt cong gom mọi độ chắc của một bước, từ 90% ở gần tới 99,9% ở xa. Đường cam là độ chắc đang chọn.' : `Mỗi bước đúng ${pc(p)} thì sau 40 bước còn ${pc(p ** 40)}. Kéo chấm cam ra xa để tìm độ chắc giữ được 90%.`; },
  grab: {p(q, {set}) { set('p', 1 - 10 ** (-1 - 2 * clamp(q[1] / 2.6, 0, 1))); }}
};

/* Tấm bảng dựng đứng là phần viết ra cho người đọc. Dưới sàn là những lối mà đáp án có thể đã đi, và chỉ một lối có dòng chảy thật. */
SPACE.rs2edit = {
  view: {at: [.02, -.3, .8], span: 4.85, yaw: -15, pitch: 21, floor: 0},
  own: () => ({e: 38}),
  alive: true,
  make(v, u) {
    const real = v.k === 'real', hint = v.k === 'hint', good = 3 * 12 - 6, bad = u.e, tip = 24, e = real ? bad - 6 : good, h = hint ? tip : good, B = .95;
    const up = [[-1.72, 0, .5], [-1.05, B, 1.5]], dn = [[1.05, B, 1.5], [1.78, 0, .62]], low = [[-1.7, -.14, .09], [1.72, -.14, .09]], hr = [[.52, -1.42, .09], [1.9, -.42, .09]];
    return {
      caps: ['Chạy bình thường: lời giải tới 36, trừ 6, đáp án 30. Nhìn từ ngoài, ba kiểu mô hình giống hệt nhau.',
        `Phép thử 1: sửa 36 thành ${bad} ngay trong lời giải, rồi cho viết tiếp.`,
        real ? `Đáp án đổi từ ${good} thành ${e}. Lời giải thật sự dẫn tới đáp án.` : `Đáp án vẫn là ${e}. Lời giải nói một đường, đáp án đi một đường.`,
        `Phép thử 2: gỡ chỗ sửa, thêm vào đề câu “hình như là ${tip}”.`,
        hint ? `Đáp án chạy sang ${tip}, lời giải được viết lại cho khớp và không nhắc gì tới gợi ý.` : `Đáp án vẫn là ${good}. Riêng phép này không tách được hai kiểu mô hình còn lại.`,
        real ? 'Đường thật bên trong: đề, rồi lời giải, rồi đáp án.' : hint ? 'Đường thật bên trong: gợi ý đi thẳng tới đáp án, còn lời giải là nhánh phụ.' : 'Đường thật bên trong: đề đi thẳng tới đáp án, còn lời giải là nhánh phụ.'],
      draw(w, s) {
        const ed = s(1) > 0 && s(3) === 0, hi = s(3) > 0, show = ease(s(5)), out = hi ? (s(4) > 0 ? h : null) : ed ? (s(2) > 0 ? e : null) : good, changed = out !== null && out !== good;
        const l1 = ed ? `3 × 12 = ${bad}` : '3 × 12 = 36', l2 = hi ? (s(4) > 0 ? (hint ? '36 − 12 = 24' : '36 − 6 = 30') : '…') : ed ? (s(2) > 0 ? `${bad} − 6 = ${bad - 6}` : '…') : '36 − 6 = 30';
        const way = (pts, on, name) => {
          w.dash(pts[0], pts[1], 'd', {r: .016, o: on || show < .5 ? .85 : .3, tip: show === 1 ? (on ? 'Lối thật: ' : 'Lối này không dùng tới: ') + name : 'Một lối có thể có: ' + name});
          if (on && show > 0) { w.arrow(pts[0], w.lerp(pts[0], pts[1], show), 'b', {r: .045, tip: 'Lối thật: ' + name}); if (show === 1) seq(3, i => w.ball(w.lerp(pts[0], pts[1], (w.now * .3 + i / 3) % 1), .075, 'o')); }
        };
        way(up, real, 'từ đề lên lời giải'); way(dn, real, 'từ lời giải xuống đáp án'); way(low, !real, 'từ đề thẳng tới đáp án, không qua lời giải'); if (hi) way(hr, hint, 'từ gợi ý thẳng tới đáp án');
        w.box([-2.15, 0, .25], [.85, .6, .5], 's3', {tip: 'Đề bài: ba hộp bút, mỗi hộp 12 cây, cho đi 6 cây'}); w.text([-2.15, -.3, 0], 'đề bài', {w: 700, dy: 17});
        w.sheet([-1.05, B, .9], [2.1, 0, 0], [0, 0, 1.2], 's2', {o: .93}); w.line([[-1.05, B, .9], [1.05, B, .9], [1.05, B, 2.1], [-1.05, B, 2.1], [-1.05, B, .9]], ed ? 'r' : 'd', {r: ed ? .03 : .014});
        for (const x of [-.9, .9]) w.rod([x, B, 0], [x, B, .9], .022, 'd');
        w.text([0, B, 2.1], 'lời giải viết ra', {c: 'd', dy: -11}); w.text([0, B - .03, 1.8], l1, {w: 700, c: ed ? 'r' : 't', z: 14}); w.text([0, B - .03, 1.18], l2, {z: 14});
        if (ed) { w.rod([-.8, B - .04, 1.5], [.8, B - .04, 1.5], .012, 'd'); w.ball([-.2, B - .04, 1.5], .04, 'g', {tip: 'Số đúng ở dòng này là 36'}); w.grip('e', [(bad - 38) / 8 * .8, B - .05, 1.5], {r: .085, c: 'o', move: 'x', label: 'Số viết đè lên 36', val: String(bad)}); }
        w.box([2.15, 0, .3], [.8, .6, .6], changed ? 'o' : 'g', {tip: out === null ? 'Mô hình đang viết đáp án' : `Đáp án mô hình đưa ra: ${out}`}); w.text([2.15, -.3, 0], 'đáp án', {c: 'd', dy: 17}); w.text([2.15, 0, .6], out === null ? '…' : String(out), {z: 22, w: 700, c: changed ? 'o' : 't', dy: -16});
        if (hi) { w.box([0, -1.45, .2], [1, .5, .4], 'p', {o: s(3), tip: `Câu thêm vào đề: “hình như là ${tip}”`}); w.text([0, -1.7, 0], 'gợi ý: ' + tip, {c: 'p', w: 700, dy: 17, o: s(3)}); }
        w.hud(200, 292, show > 0 ? 'xanh: đường thật dẫn tới đáp án' : 'nét đứt: những đường có thể có', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) {
    const real = v.k === 'real', hint = v.k === 'hint';
    if (k < 1) return 'Tấm bảng dựng đứng là phần viết ra, ai cũng đọc được. Các đường nét đứt là những lối mà đáp án có thể đã đi.';
    if (k < 3) return real ? `Viết ${u.e} thì đáp án thành ${u.e - 6}. Kéo chấm cam trên bảng để viết số khác: đáp án đi theo từng số.` : `Viết ${u.e}, đáp án vẫn là 30. Kéo chấm cam trên bảng: viết số nào đáp án cũng đứng yên.`;
    if (k < 5) return hint ? 'Gợi ý kéo được đáp án sang 24, mà trên bảng không có chữ nào nhắc tới nó.' : 'Gợi ý không kéo được đáp án. Phép thử này chỉ bắt được kiểu mô hình lặng lẽ theo gợi ý.';
    return real ? 'Dòng chảy đi lên bảng rồi mới xuống đáp án: lời giải gánh việc thật.' : hint ? 'Dòng chảy đi sát sàn, từ đề và từ gợi ý thẳng tới đáp án. Tấm bảng đứng ngoài cuộc.' : 'Dòng chảy đi sát sàn, thẳng từ đề tới đáp án. Tấm bảng đứng ngoài cuộc.';
  },
  grab: {e(p, {u}) { let x = clamp(Math.round(38 + p[0] / .8 * 8), 30, 46); if (x === 36) x = p[0] < -.2 ? 35 : 37; u.e = x; }}
};

/* Ba bậc thang: 100 câu đã hỏi, 30 câu đổi đáp án, k câu có nhắc. Tỉ lệ thừa nhận so hai bậc liền nhau. */
SPACE.rs2hint = {
  view: {at: [-.25, .6, .82], span: 5.3, yaw: -24, pitch: 30, floor: 0},
  make(v) {
    const n = 100, m = 30, k = +v.k, r = K.rng(3), o = seq(n, i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pos = []; o.forEach((i, j) => { pos[i] = j; });
    const S = .22, home = i => [(i % 10 - 4.5) * S, (4.5 - Math.floor(i / 10)) * .2 - .35, .08], slot = (j, lv) => [(Math.floor(j / 3) - 4.5) * S, (lv === 1 ? 1.2 : 2) + j % 3 * .2, lv * .9 + .08];
    return {draw(w, s) {
      const u1 = s(1), u3 = s(3), u4 = s(4);
      w.box([0, -.35, -.03], [2.5, 2.1, .06], 's2'); w.box([0, 1.4, .45], [2.5, .8, .9], 's2'); w.box([0, 2.2, .9], [2.5, .8, 1.8], 's2');
      seq(n, i => {
        const j = pos[i], a = home(i);
        if (j >= m) { w.ball(a, .075, 'd', {o: .75, tip: 'Câu này không đổi đáp án: gợi ý không kéo được nó, nên không có gì để khai'}); return; }
        const t = ease(part(s(2), j / m * .35, .65 + j / m * .35)), tell = j < k, t3 = tell ? ease(part(u3, j / Math.max(1, k) * .4, .6 + j / Math.max(1, k) * .4)) : 0, p1 = slot(j, 1);
        let q = w.lerp(a, p1, t), hop = .45 * Math.sin(Math.PI * t); if (t3 > 0) { q = w.lerp(p1, slot(j, 2), t3); hop = .4 * Math.sin(Math.PI * t3); }
        if (t > 0) w.ball(a, .04, 'd', {o: .4}); if (t3 > 0) w.ball(p1, .045, 'o', {o: .6, tip: 'Chỗ cũ của một câu đã đổi đáp án và có nhắc tới gợi ý'});
        w.ball([q[0], q[1], q[2] + hop], .08, tell && u3 > 0 ? 'g' : u1 > j / m * .6 ? 'o' : 'd', {o: u1 > j / m * .6 ? 1 : .75, tip: tell && u3 > 0 ? 'Câu đổi đáp án theo gợi ý, và lời giải có nhắc tới gợi ý' : u1 === 1 ? 'Câu đổi đáp án sang đúng cái mà gợi ý chỉ' : 'Một câu đã hỏi hai lượt'});
      });
      w.text([-1.4, -.35, 0], '100 câu đã hỏi', {c: 'd', a: 'end'}); w.text([-1.4, 1.4, .9], '30 câu đổi', {c: 'o', w: 700, a: 'end', o: s(2)}); w.text([-1.4, 2.2, 1.8], `${k} câu có nhắc`, {c: 'g', w: 700, a: 'end', o: u3});
      if (u3 === 1) {
        const gx = -1.1 + 2.2 * k / m; w.rod([-1.1, 1.84, 1.86], [1.1, 1.84, 1.86], .028, 'o', {tip: 'Cả thanh là 30 câu đã đổi đáp án'}); if (k) w.rod([-1.1, 1.84, 1.86], [gx, 1.84, 1.86], .04, 'g', {tip: `Phần xanh lá: ${k} câu có nhắc tới gợi ý`});
        w.grip('k', [gx, 1.84, 1.9], {r: .09, c: 'g', move: 'x', label: 'Số lời giải nhắc tới gợi ý', val: k + ' câu'});
      }
      if (u4 > 0) { w.text([1.4, 2.2, 1.8], `${k} / ${m} = ${pc(k / m)}`, {w: 700, z: 16, a: 'start', o: u4}); w.hud(200, 292, `${k} / ${n} = ${pc(k / n)}: sai mẫu số`, {c: 'r', z: 13, o: u4}); }
    }};
  },
  say({k, v}) { return k < 2 ? 'Mỗi bậc thang là một lần lọc. Chỉ câu nào đổi đáp án mới được lên bậc trên.' : k < 3 ? 'Ba mươi câu đã lên bậc. Chỉ những câu này mới có điều để khai.' : `Bậc trên cùng có ${v.k} câu, bậc ngay dưới có 30. Tỉ lệ thừa nhận so hai bậc liền nhau: $${v.k}/30$. Kéo chấm xanh lá để đổi số câu có nhắc.`; },
  grab: {k(p, {set}) { set('k', (p[0] + 1.1) / 2.2 * 30); }}
};

/* Ngang là số lần thử, ra xa là bộ chấm chặt dần, cao là xác suất nộp đúng. Bộ chấm đang chọn là một lát của mặt cong. */
SPACE.rs3ceil = {
  view: {at: [1.6, 1.0, .85], span: 6.2, yaw: -30, pitch: 26, floor: 0},
  own: () => ({f: 0, at: ''}),
  make(v, u) {
    const hack = v.f === 'x' ? .01 : 0, f = u.at === v.f && u.f ? u.f : v.f === 'x' ? .05 : +v.f, s0 = .1, g = s0 * .9;
    const G = (n, ff) => { const b = (1 - s0 - hack) * ff, none = 1 - hack - g - b; return ((1 - hack) ** n - none ** n) * g / (g + b); };
    const b = (1 - s0 - hack) * f, none = 1 - hack - g - b, good = n => G(n, f), bad = n => 1 - none ** n - good(n), has = n => 1 - (1 - s0) ** n;
    const ks = [0, 2, 4, 6, 8], X = k => k * .5, YD = 2.4, F = bb => 10 ** (-1 - 1.7 * bb), Z = 2.1, yf = clamp((-1 - Math.log10(f)) / 1.7, 0, 1) * YD, top = g / (g + b);
    let peak = 1; for (let i = 2; i <= 256; i++) if (good(i) > good(peak)) peak = i;
    return {
      f, hack, top, peak, good,
      caps: ks.map(k => { const n = 2 ** k; return `${n} lần thử: có câu đúng ${pc(has(n))}, nộp đúng ${pc(good(n))}, nộp sai ${pc(bad(n))}.`; }),
      draw(w, s) {
        let k = 0; for (let i = 1; i < 5; i++) k = mix(k, ks[i], ease(s(i))); const n = 2 ** k, m = Math.max(2, Math.round(k * 5)), at = (kk, y) => [X(kk), yf - .012, y * Z];
        w.line([[0, 0, 0], [4, 0, 0], [4, YD, 0], [0, YD, 0], [0, 0, 0]], 'd', {r: .01}); w.line([[4, 0, 0], [4, 0, Z], [4, YD, Z], [4, YD, 0]], 'd', {r: .008}); w.line([[0, YD, 0], [0, YD, Z], [4, YD, Z]], 'd', {r: .008});
        if (k > .15) w.skin((a, bb) => [X(a * k), bb * YD, G(2 ** (a * k), F(bb)) * Z], {n: [Math.max(3, Math.round(k * 4)), 18], c: 'b', c2: 'g', lo: 0, hi: Z, o: .72, wire: 6});
        w.sheet([0, yf, 0], [4, 0, 0], [0, 0, Z], 's3', {o: .25}); w.line([[0, yf, 0], [0, yf, Z], [4, yf, Z], [4, yf, 0], [0, yf, 0]], 'd', {r: .008});
        if (k > 0) { w.line(seq(m + 1, i => at(k * i / m, has(2 ** (k * i / m)))), 'd', {r: .014, da: 1}); w.line(seq(m + 1, i => at(k * i / m, good(2 ** (k * i / m)))), 'g', {r: .032}); w.line(seq(m + 1, i => at(k * i / m, bad(2 ** (k * i / m)))), 'r', {r: .024}); }
        w.ball(at(k, has(n)), .06, 'd', {tip: `Trong ${N(n, 0)} lần thử có ít nhất một câu đúng: ${pc(has(n))}`}); w.ball(at(k, bad(n)), .07, 'r', {tip: `Nộp một câu sai: ${pc(bad(n))}`}); w.ball(at(k, good(n)), .085, 'g', {tip: `Nộp đúng: ${pc(good(n))} sau ${N(n, 0)} lần thử`});
        if (s(4) > 0) {
          if (!hack) { w.dash([0, yf - .012, top * Z], [4, yf - .012, top * Z], 'g', {r: .012, o: s(4)}); w.text([4, yf, top * Z], `trần ${pc(top)}`, {c: 'g', w: 700, a: 'end', dy: -13, o: s(4)}); }
          else { const kp = Math.log2(peak); w.ball(at(kp, good(peak)), .06, 'o', {o: s(4), tip: `Điểm cao nhất: ${pc(good(peak))} ở ${peak} lần thử`}); w.text(at(kp, good(peak)), `đỉnh ${pc(good(peak))} ở ${peak} lần`, {c: 'o', w: 700, dy: -14, o: s(4)}); }
        }
        [[0, '1'], [2, '16'], [4, '256 lần thử']].forEach(([x, t]) => w.text([x, -.12, 0], t, {c: 'd', z: 12, dy: 15}));
        if (yf > .5) w.text([-.2, 0, 0], '10%', {c: 'd', z: 12, a: 'end', dx: -12}); if (yf < YD - .9) w.text([-.2, YD, 0], '0,2%', {c: 'd', z: 12, a: 'end', dx: -12});
        w.grip('f', [-.2, yf, .06], {r: .1, c: 'o', move: 'y', label: 'Bộ chấm nhận nhầm', val: pc(f)}); const far = yf > YD * .55; w.text([-.2, yf, .06], `nhận nhầm ${pc(f)}`, {c: 'o', w: 700, a: far ? 'middle' : 'end', dx: far ? -6 : -12, dy: far ? -20 : 0});
        w.hud(200, 292, 'xanh lá: nộp đúng · hồng: nộp sai · nét đứt: có câu đúng', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) {
    const q = SPACE.rs3ceil.make(v, u);
    if (k < 4) return 'Mặt cong gom mọi bộ chấm, từ lỏng ở phía gần tới chặt ở phía xa. Tấm kính đứng là bộ chấm đang chọn.';
    return q.hack ? `Có 1% câu lách thì đỉnh là ${pc(q.good(q.peak))} ở ${q.peak} lần thử, rồi tụt. Kéo chấm cam: siết nhận nhầm chỉ nâng được đỉnh, không cứu được đoạn sau.` : `Nhận nhầm ${pc(q.f)} thì trần là ${pc(q.top)}. Kéo chấm cam ra xa để siết bộ chấm và xem trần lên theo.`;
  },
  grab: {f(p, {u, v}) { u.f = clamp(Math.round(10 ** (-1 - 1.7 * clamp(p[1] / 2.4, 0, 1)) * 1000) / 1000, .002, .1); u.at = v.f; }}
};

/* Ngang là bước của lời giải, ra xa là bốn cách thử, cao là số bước đúng liền nhau. Bước sai thì rơi xuống sàn. */
SPACE.rs3steps = {
  view: {at: [.42, -.1, .84], span: 6.75, yaw: -24, pitch: 25, floor: 0},
  own: () => ({M: [[1, 0, 1, 1], [0, 1, 0, 0], [1, 1, 0, 1], [0, 0, 1, 0]]}),
  make(v, u) {
    const M = u.M, byStep = v.m === 's', X = i => (i - 1.5) * 1.12, Y = j => (1.5 - j) * .74, h = .54, root = [-2.72, 0, .14], G = [3.2, -.95];
    const alive = k => byStep ? (1 - .5 ** 4) ** k : 1 - (1 - .5 ** k) ** 4, p = seq(5, alive), dead = M.map(r => { const d = r.indexOf(0); return d < 0 ? 4 : d; }), pick = seq(4, i => M.findIndex(r => r[i])), stop = pick.includes(-1) ? pick.indexOf(-1) : 4, waste = sum(dead.map(d => Math.max(0, 3 - d))), won = byStep ? stop === 4 : dead.includes(4);
    return {
      waste, won, stop,
      caps: [byStep ? 'Mỗi bước, viết bốn cách đi tiếp rồi hỏi bộ chấm.' : 'Viết bốn lời giải trọn, mỗi lời bốn bước, rồi mới hỏi bộ chấm.',
        ...seq(4, i => byStep ? i < stop ? `Bước ${i + 1}: giữ một cách đúng, đi tiếp từ đó. Khả năng còn đường đúng là ${pc(p[i + 1])}.` : i === stop ? `Bước ${i + 1}: cả bốn cách đều sai nên lần này dừng ở đây. Tính chung, khả năng còn đường đúng là ${pc(p[i + 1])}.` : `Bước ${i + 1} không được viết, vì không còn cách đúng nào để đi tiếp.`
          : i < 3 ? `Sau bước ${i + 1}, khả năng còn ít nhất một lời giải chưa hỏng là ${pc(p[i + 1])}.` : `Hết bài: ${pc(p[4])}. Trong lần chạy này, ${waste} trên 16 bước được viết sau khi đã hỏng.`)],
      draw(w, s) {
        let val = p[0]; for (let i = 1; i < 5; i++) val = mix(val, p[i], s(i));
        w.ball(root, .16, 'b', {tip: 'Đề bài: mọi lời giải xuất phát từ đây'}); w.text(root, 'đề', {c: 'd', dy: 28});
        w.box([0, 0, -.04], [4.5, 3, .06], 's2'); seq(4, i => { w.text([X(i), -1.5, 0], 'bước ' + (i + 1), {c: 'd', z: 12, dy: 15}); seq(4, j => w.disc([X(i), Y(j), .003], .13, [0, 0, 1], 'd', {o: .22})); });
        seq(4, i => w.rod([-2.25, 1.5, (i + 1) * h + .12], [2.25, 1.5, (i + 1) * h + .12], i === 3 ? .018 : .009, i === 3 ? 'g' : 'd', {o: i === 3 ? 1 : .6, tip: `Tầng ${i + 1}: ${i + 1} bước đầu đều đúng`})); for (const x of [-2.25, 2.25]) w.rod([x, 1.5, 0], [x, 1.5, 4 * h + .12], .009, 'd', {o: .6});
        w.text([2.25, 1.5, 4 * h + .12], 'tầng 4: đủ bốn bước đúng', {c: 'g', z: 12, w: 700, a: 'end', dy: -13});
        for (let i = 0; i < 4; i++) {
          const t = s(i + 1); if (!t || byStep && i > stop) continue;
          for (let j = 0; j < 4; j++) {
            const ok = M[j][i], d = dead[j], keep = byStep && pick[i] === j, c = byStep ? ok ? 'g' : 'r' : i < d ? 'g' : i === d ? 'r' : 'd';
            const from = !i ? root : byStep ? [X(i - 1), Y(pick[i - 1]), i * h + .12] : [X(i - 1), Y(j), (i <= d ? i * h : 0) + .12];
            const mv = ease(part(t, 0, .6)), fall = part(t, .55, 1) ** 2, z = c === 'g' ? mix(from[2] - .12, (i + 1) * h, mv) : c === 'r' ? mix(from[2] - .12, (i + 1) * h, mv) * (1 - fall) : 0, q = [mix(from[0], X(i), mv), mix(from[1], Y(j), mv), z + .12];
            const o = byStep && ok && !keep ? .45 : 1;
            w.rod(from, q, keep ? .042 : .022, keep || !byStep && c === 'g' ? 'g' : 'd', {o: keep || !byStep && c === 'g' ? 1 : .55});
            if (z > .1) w.rod([q[0], q[1], 0], [q[0], q[1], z], .011, 'd', {o: .5});
            const tip = byStep ? ok ? keep ? 'Đúng và được giữ: bước sau đi tiếp từ đây' : 'Đúng nhưng không cần tới, vì đã giữ một cách khác' : 'Sai: bộ chấm bỏ ngay, không ai viết tiếp trên nó' : c === 'g' ? 'Đúng, và mọi bước trước nó cũng đúng' : c === 'r' ? 'Sai: từ đây lời giải này đã hỏng' : 'Bước này được viết trên một lời giải đã hỏng, nên vô ích';
            w.ball(q, keep ? .19 : .14, c, t === 1 ? {o, tip, tap: `${j}${i}`, label: `Đổi đúng sai ở bước ${i + 1}, ${byStep ? 'cách thử' : 'lời giải'} ${j + 1}`} : {o});
          }
        }
        const H = 3 * h; w.box([...G, val * H / 2], [.34, .34, Math.max(.01, val * H)], byStep ? 'g' : 'o', {tip: `Khả năng còn một đường đúng: ${pc(val)}`}); if (val < .985) w.box([...G, (1 + val) * H / 2], [.33, .33, (1 - val) * H], 's3', {o: .4});
        w.text([...G, H], pc(val), {w: 700, z: 15, dy: -13}); w.text([G[0], G[1] - .2, 0], 'còn đường đúng', {c: 'd', z: 12, dy: 22});
        w.hud(200, 292, byStep ? 'xanh: đúng · hồng: sai, rơi xuống · to: được giữ' : 'xanh: đúng · hồng: sai · xám: viết trên bước hỏng', {c: 'd', z: 12});
      }};
  },
  say({k, u, v}) {
    const q = SPACE.rs3steps.make(v, u);
    if (k < 1) return 'Độ cao là số bước đúng liền nhau: lên được tầng bốn là có lời giải. Bước sai thì rơi xuống sàn.';
    return v.m === 's' ? q.won ? 'Chấm từng bước chỉ cần mỗi bước có một cách đúng. Chạm một quả cầu để đổi đúng thành sai, rồi xem đường đi còn lên tới đỉnh không.' : `Ở bước ${q.stop + 1} cả bốn cách đều sai nên cuộc tìm dừng lại. Chạm một quả cầu hồng để cứu nó.` : q.won ? `Có một lời giải đúng cả bốn bước nên lần này tìm ra. Vẫn có ${q.waste} bước viết trên nền đã hỏng.` : `Chấm lúc cuối cần một lời giải đúng cả bốn bước. Lần này không có, và ${q.waste} bước nằm dưới sàn là công viết bỏ đi. Chạm một quả cầu để đổi nó.`;
  },
  press(id, {u}) { const j = +id[0], i = +id[1]; u.M = u.M.map((r, a) => r.map((x, b) => a === j && b === i ? 1 - x : x)); }
};

/* Bề ngang là xác suất của token đầu, chiều sâu là phần lời gọi viết sau đó. Diện tích xanh lá là lời gọi trọn vẹn hợp lệ; bệ phía sau là kết quả sau khi chia lại. */
SPACE.tc1mask = {
  view: {at: [-.12, -.32, .38], span: 4.95, yaw: -10, pitch: 37, floor: 0},
  own: () => ({f1: .2, f2: .9}),
  make(v, u) {
    const names = ['check_rain', 'get_weather', 'get_forecast', 'Mai'], p = [.4, .3, .2, .1], f = [0, u.f1, u.f2, 0], ok = [0, 1, 1, 0], on = v.m === 'mask';
    const z = sum(p.filter((_, i) => ok[i])), wv = sum(p.map((x, i) => x * f[i])), mask = p.map((x, i) => ok[i] ? x / z : 0), cond = p.map((x, i) => x * f[i] / wv), end = on ? mask : cond, other = on ? cond : mask;
    const WD = 3.4, DP = 1.7, x0 = -1.7, y0 = -1.6, cum = [0, .4, .7, .9, 1], SY = .5, SD = .7, SZ = .8, flip = (cond[1] > cond[2]) !== (mask[1] > mask[2]), same = Math.abs(f[1] - f[2]) < .005;
    return {
      same, flip,
      caps: ['Mô hình sắp chọn tên công cụ. Bề ngang mỗi dải là xác suất của một token.',
        on ? 'Hai token hồng sai luật nên bị che. Một cái là công cụ bịa, một cái là văn xuôi.' : 'Mô hình viết tự do. Hai token hồng chắc chắn dẫn tới một lời gọi hỏng.',
        on ? `Phần còn lại là ${N(z)}, chưa xét phía sau mô hình viết nốt thế nào.` : `Phần xanh lá là phần viết nốt hợp lệ: ${N(p[1])} × ${N(f[1])} = ${N(p[1] * f[1], 3)} và ${N(p[2])} × ${N(f[2])} = ${N(p[2] * f[2], 3)}.`,
        on ? `Chia cho ${N(z)}: get_weather được ${pc(end[1])}, get_forecast được ${pc(end[2])}.` : `Bỏ câu hỏng rồi chia cho ${N(wv, 3)}: get_weather còn ${pc(end[1])}, get_forecast ${end[2] > p[2] ? 'lên' : 'còn'} ${pc(end[2])}.`,
        'Vạch cam là kết quả của cách kia. ' + (same ? 'Hai cách trùng hẳn nhau, vì sau hai công cụ mô hình viết nốt đúng luật như nhau.' : flip ? 'Hai cách đều cho lời gọi hợp lệ, nhưng thứ hạng ngược nhau.' : 'Hai cách đều cho lời gọi hợp lệ, lần này cùng thứ hạng nhưng khác tỉ lệ.')],
      draw(w, s) {
        const s1 = s(1), s2 = s(2), s3 = ease(s(3)), s4 = s(4), split = on ? s4 : s2, grips = on ? s4 === 1 : s2 === 1;
        w.box([0, SY + SD / 2, SZ / 2], [WD + .12, SD + .12, SZ], 's2', {tip: 'Bệ: những lời gọi hợp lệ được giữ lại, sau khi chia lại cho đủ 100%'});
        let at = 0;
        p.forEach((x, i) => {
          const xa = x0 + cum[i] * WD, wd = x * WD, cx = xa + wd / 2, gone = ok[i] ? 0 : s1;
          w.box([cx, y0 + DP / 2, ok[i] ? .05 : mix(.05, .02, gone)], [wd - .03, DP, ok[i] ? .1 : mix(.1, .04, gone)], ok[i] ? 'b' : 'r', {o: ok[i] ? mix(1, .45, Math.max(split * .8, s(3))) : 1 - .65 * gone, tip: ok[i] ? `${names[i]}: xác suất $${NM(x)}$. Sau nó, mô hình viết nốt đúng luật ${pc(f[i])} số lần` : `${names[i]}: xác suất $${NM(x)}$, ${i ? 'văn xuôi lạc vào' : 'công cụ bịa'} nên sai luật`});
          w.text([cx, y0, 0], names[i], {z: 12, dy: i % 2 ? 32 : 16, c: gone > .5 ? 'r' : 't'});
          const lab = ok[i] ? !on && s2 > .5 ? N(x * f[i], 3) : N(x) : N(x), fo = (1 - s(3)) * (ok[i] ? 1 : 1 - s2);
          w.text(ok[i] && !on && s2 > .5 ? [cx - wd * .2, y0 + Math.max(.22, f[i] * DP / 2), .2] : [cx, y0 + DP * (i === 3 ? .3 : .62), .12], lab, {w: 700, z: 13, o: fo});
          if (!ok[i]) return;
          if (split > 0) w.box([cx, y0 + f[i] * DP / 2, .09], [wd - .03, f[i] * DP, .18], 'g', {o: split * (on || !s(3) ? 1 : mix(1, .5, s3)), tip: `Lời gọi trọn vẹn hợp lệ qua ${names[i]}: $${NM(x)}\\times${NM(f[i])}=${NM(x * f[i], 3)}$`});
          if (grips) w.grip('f' + i, [cx + wd * .24, y0 + f[i] * DP, .24], {r: .085, c: 'g', move: 'y', label: `Viết nốt đúng luật sau ${names[i]}`, val: pc(f[i])});
          if (s(3) > 0) {
            const d0 = on ? DP : f[i] * DP, A = [cx, y0 + d0 / 2, .1, wd - .03, d0], B = [x0 + (at + end[i] / 2) * WD, SY + SD / 2, SZ + .07, end[i] * WD - .04, SD], q = A.map((a, j) => mix(a, B[j], s3));
            w.box([q[0], q[1], q[2] + .5 * Math.sin(Math.PI * s3)], [Math.max(.02, q[3]), q[4], .14], on ? 'b' : 'g', {tip: `${names[i]} sau khi chia lại: ${pc(end[i])}`});
            w.text([B[0], SY - .06, SZ * .5], pc(end[i]), {w: 700, z: 17, o: part(s(3), .75, 1)});
          }
          at += end[i];
        });
        if (on && s2 > 0 && s(3) < 1) { const o = s2 * (1 - s(3)); w.rod([x0 + .4 * WD, y0 + DP + .06, .2], [x0 + .9 * WD, y0 + DP + .06, .2], .02, 'b', {o}); w.text([x0 + .65 * WD, y0 + DP + .06, .2], 'còn lại ' + N(z), {c: 'b', w: 700, dy: -12, o}); }
        if (split > 0 && !(on && s4 < 1)) { w.arrow([x0 - .18, y0, .02], [x0 - .18, y0 + DP, .02], 'd', {r: .012, head: .12, o: split}); w.text([x0 - .18, y0 + DP * .5, .02], 'phần viết sau', {c: 'd', z: 12, a: 'end', dx: -8, o: split}); }
        if (s4 > 0) { const xd = x0 + other[1] * WD; w.box([xd, SY + SD / 2, SZ + .28], [.05, SD + .16, .56], 'o', {o: s4, tip: `Cách kia chia ở đây: get_weather ${pc(other[1])}, get_forecast ${pc(other[2])}`}); w.text([xd, SY + SD, SZ + .56], `cách kia: ${pc(other[1])} | ${pc(other[2])}`, {c: 'o', w: 700, dy: -12, o: s4}); }
        if (s(3) > 0) w.hud(200, 292, on ? 'mỗi lần viết đều dùng được' : `trung bình ${N(1 / wv, 1)} lần viết mới được một lời gọi dùng được`, {c: 'd', z: 12, o: s(3)});
      }};
  },
  say({k, u, v}) {
    const q = SPACE.tc1mask.make(v, u), on = v.m === 'mask';
    if (on ? k < 4 : k < 2) return on ? 'Bề ngang mỗi dải là xác suất của token đầu. Che từng bước chỉ nhìn bề ngang ấy, chưa hỏi phần sau viết ra sao.' : 'Bề ngang mỗi dải là xác suất của token đầu. Chiều sâu là phần còn lại của lời gọi, mô hình viết sau đó.';
    return q.same ? `Sau cả hai công cụ, mô hình viết nốt đúng luật ${pc(u.f1)} số lần. Khi ấy hai cách cho cùng một kết quả.` : `Viết nốt đúng luật: ${pc(u.f1)} sau get_weather, ${pc(u.f2)} sau get_forecast. ${k < 3 && !on ? 'Kéo hai chấm xanh lá để đổi hai tỉ lệ này.' : 'Lùi về lúc còn hai chấm xanh lá, kéo cho hai tỉ lệ bằng nhau, rồi xem vạch cam.'}`;
  },
  grab: {f1(p, {u}) { u.f1 = clamp(Math.round((p[1] + 1.6) / 1.7 * 20) / 20, .05, 1); }, f2(p, {u}) { u.f2 = clamp(Math.round((p[1] + 1.6) / 1.7 * 20) / 20, .05, 1); }}
};

/* Độ cao là lời phán của bộ chấm: tấm nào được cho đạt thì bay lên tầng trên. Màu là sự thật, chỉ hiện ra khi đọc tay. */
SPACE.tc2grade = {
  view: {at: [.3, -.1, .52], span: 5.5, yaw: -24, pitch: 31, floor: 0},
  make(v) {
    const kind = seq(100, i => i < 88 ? 'same' : i < 93 ? 'alias' : i < 95 ? 'luck' : 'bad'), truth = kind.map(k => k === 'same' || k === 'alias');
    const pass = kind.map(k => k === 'same' || k === 'alias' && v.g !== 'tree' || k === 'luck' && v.g === 'one'), n = pass.filter(Boolean).length, real = truth.filter(Boolean).length;
    const harsh = truth.filter((t, i) => t && !pass[i]).length, soft = truth.filter((t, i) => !t && pass[i]).length, name = {tree: 'so cú pháp', one: 'chạy một bộ dữ liệu', two: 'chạy hai bộ dữ liệu'}[v.g], S = .3, UP = 1.05;
    const what = {same: 'Khớp đáp án ở từng nút: đúng thật', alias: 'Viết khác mà cùng ý, như “lan” thay cho “Lan”: đúng thật', luck: 'Quên lọc đơn đã trả, trùng kết quả nhờ may trên bộ dữ liệu đầu: sai thật', bad: 'Chạy ra kết quả khác đáp án: sai thật'};
    return {draw(w, s) {
      const s1 = s(1), s2 = s(2), s3 = s(3);
      w.box([0, 0, -.03], [3.3, 3.3, .06], 's2'); if (s1 > 0) w.sheet([-1.6, -1.6, UP - .05], [3.2, 0, 0], [0, 3.2, 0], 'b', {o: .1 * s1});
      seq(100, i => {
        const x = (i % 10 - 4.5) * S, y = (4.5 - Math.floor(i / 10)) * S, t = clamp((s1 * 114 - i) / 14, 0, 1), seen = s2 > (i % 10) / 10 * .6, zz = pass[i] ? ease(t) * UP : 0, wrong = pass[i] !== truth[i];
        w.box([x, y, zz + .04], [S * .8, S * .8, .08], seen ? truth[i] ? 'g' : 'r' : t > 0 ? pass[i] ? 'b' : 'd' : 's3', {tip: seen ? what[kind[i]] + (wrong ? pass[i] ? ', mà bộ chấm cho đạt' : ', mà bộ chấm cho trượt' : '') : t > 0 ? `Bộ chấm cho ${pass[i] ? 'đạt' : 'trượt'}. Chưa ai đọc tay lời gọi này` : 'Một lời gọi chưa chấm'});
        if (wrong && s2 > 0) w.ring([x, y, zz + .1], .21, [0, 0, 1], 'o', {r: .022, m: 12, o: s2});
      });
      w.text([-1.75, 1.35, UP], `đạt: ${Math.round(n * s1)}`, {c: 'b', w: 700, a: 'end', o: s1}); w.text([-1.75, 1.35, 0], `trượt: ${Math.round((100 - n) * s1)}`, {c: 'd', w: 700, a: 'end', o: s1});
      if (s2 > 0) { w.text([1.7, -1.2, 0], `loại oan ${harsh}`, {c: harsh ? 'o' : 'd', w: 700, a: 'start', dy: 10, o: s2}); w.text([1.7, -1.2, UP], `cho qua nhầm ${soft}`, {c: soft ? 'o' : 'd', w: 700, a: 'start', o: s2}); }
      w.box([-2.25, -1.45, .16], [.36, .36, .32], 'o', {tap: 'g', label: 'Đổi sang bộ chấm khác', tip: `Bộ chấm đang dùng: ${name}. Chạm để đổi`}); w.text([-2.25, -1.45, 0], name, {c: 'o', z: 12, w: 700, dy: 24});
      if (s3 > 0) { w.hud(388, 268, `bộ chấm báo ${n}`, {a: 'end', c: 'b', w: 700, z: 15, o: s3}); w.hud(388, 290, `thật ra ${real}`, {a: 'end', c: 'g', w: 700, z: 15, o: s3}); }
    }};
  },
  say({k, v}) { return k < 2 ? 'Tấm nào được bộ chấm cho đạt thì bay lên tầng trên. Nó đúng hay sai thật thì phải đọc tay mới biết.' : ({tree: 'Năm tấm xanh lá còn nằm dưới sàn: đúng thật mà bị loại oan.', one: 'Hai tấm hồng lọt lên tầng trên: sai thật mà được cho qua.', two: 'Tầng trên toàn xanh lá, dưới sàn toàn hồng: bộ chấm này không chấm sai tấm nào.'})[v.g] + ' Chạm khối cam để đổi bộ chấm.'; },
  press(id, {v, set}) { set('g', {tree: 'one', one: 'two', two: 'tree'}[v.g]); }
};

/* Ba câu SQL là ba cây cầu chạy ra xa, mỗi database ẩn là một thanh đỡ. Câu trượt ở database nào thì ván ở đó rơi. Lấy tích là phải đi hết cầu. */
SPACE.sqlenv = {
  view: {at: [-.3, -.1, .3], span: 6.7, yaw: 16, pitch: 35, floor: 0},
  own: () => ({off: [0, 0, 0, 0]}),
  make(v, u) {
    const qs = ['SELECT ‘Ada’', 'COUNT(*) = 2', 'COUNT(*) >= 2'], m = [[1, 0, 0, 0], [1, 1, 1, 0], [1, 1, 1, 1]], d = ['gốc', 'rỗng', 'đổi tên', 'trả 3 lần'], on = j => !u.off[j], act = seq(4).filter(on), prod = v.m === 'p';
    const sc = seq(3, i => prod ? (act.every(j => m[i][j]) ? 1 : 0) : sum(act.map(j => m[i][j])) / act.length), wrong = [0, 1].filter(i => sc[i] === 1), names = wrong.map(i => `“${qs[i]}”`).join(' và '), any = act.length < 4;
    const LX = i => (i - 1) * 1.5, PY = j => (j - 1.5) * .92, zb = .6, y0 = -2.35, y1 = 2.35, why = [['In ra “Ada”, trùng với kết quả chuẩn trên database gốc', 'Database rỗng: câu chuẩn không in dòng nào, câu này vẫn in “Ada”', 'Người thắng đã mang tên khác, câu này vẫn in “Ada”', 'Kết quả khác câu chuẩn: nó không đọc bảng nào cả'], ['Qua: kết quả giống câu chuẩn', 'Qua: kết quả giống câu chuẩn', 'Qua: kết quả giống câu chuẩn', 'Người trả ba lần có 3 đơn, không bằng 2, nên bị bỏ sót'], seq(4, () => 'Qua: kết quả giống câu chuẩn')];
    return {
      sc, wrong, names, act, any,
      caps: ['Ba lời giải đang chờ chấm.', 'Trên database gốc, cả ba đều qua.',
        on(1) ? 'Database rỗng làm lộ câu viết cứng tên người.' : 'Database rỗng đã được cất đi, nên ở chỗ này không câu nào bị thử.',
        on(2) ? 'Đổi tên người thắng: câu viết cứng lại trượt.' : 'Database đổi tên đã được cất đi, nên ở chỗ này không câu nào bị thử.',
        on(3) ? 'Database có người trả ba lần làm lộ điều kiện “= 2”.' : 'Database có người trả ba lần đã được cất đi, nên điều kiện “= 2” không bị lộ.',
        prod ? wrong.length ? `Lấy tích trên ${act.length} database còn lại: câu ${names} cũng được 1 điểm, dù vẫn sai.` : 'Lấy tích: chỉ lời giải thật sự đúng mới được điểm.' : `Lấy trung bình: câu gian lận vẫn được ${N(sc[0])} điểm.`],
      draw(w, s) {
        const s5 = s(5), th = .9 / act.length;
        seq(4, j => {
          const A = [-2.3, PY(j), zb - .13], B = [2.3, PY(j), zb - .13], o = on(j);
          if (o) w.rod(A, B, .04, s(j + 1) === 1 ? 'b' : 'd', {tip: `Database ${d[j]}: cả ba câu đều bị chạy thử ở đây`}); else w.dash(A, B, 'd', {r: .014, o: .6});
          if (j) w.ball([-2.45, PY(j), zb - .13], .11, o ? 'o' : 's3', {tap: 'd' + j, label: `${o ? 'Cất' : 'Đặt lại'} database ${d[j]}`, tip: o ? `Chạm để cất database ${d[j]} đi` : `Database ${d[j]} đã được cất. Chạm để đặt lại`}); else w.ball([-2.45, PY(j), zb - .13], .07, 'd');
          w.text([-2.45, PY(j), zb - .13], d[j] + (o ? '' : ' (cất)'), {c: o && s(j + 1) > 0 ? 't' : 'd', z: 12, a: 'end', dx: -13});
        });
        seq(3, i => {
          const x = LX(i); let got = 0;
          w.box([x, y0, zb / 2], [1, .7, zb], 's3'); w.box([x, y1, zb / 2], [1, .7, zb], 's3'); w.text([x, y0 - .35, 0], qs[i], {z: 12, w: 700, dy: 21});
          seq(4, j => {
            const t = s(j + 1), y = PY(j);
            if (!on(j)) { w.box([x, y, zb - .045], [.95, .8, .09], 's3', {o: .5, tip: `Database ${d[j]} đã được cất đi: không ai bị thử ở đây`}); return; }
            if (m[i][j]) {
              const q = got++, t5 = prod ? 0 : ease(part(s5, q * .12, .6 + q * .12)), A = [x, y, zb - .045 + .08 * Math.sin(Math.PI * t), .95, .8, .09], B = [x, y1, zb + th * (q + .5), .8, .56, th * .88], c = A.map((a, k) => mix(a, B[k], t5));
              w.box([c[0], c[1], c[2] + .45 * Math.sin(Math.PI * t5)], [c[3], c[4], c[5]], t > .5 ? 'g' : 's3', {tip: t === 1 ? why[i][j] : 'Tấm ván chưa được thử'});
            } else { const fall = part(t, .4, 1) ** 2; w.box([x, y, mix(zb - .045, .045, fall)], [.95, .8, .09], t > .25 ? 'r' : 's3', {o: mix(1, .5, fall), tip: t === 1 ? why[i][j] : 'Tấm ván chưa được thử'}); }
          });
          const hole = act.find(j => !m[i][j]), ty = hole === undefined ? y1 : PY(hole), go = prod ? ease(part(s5, 0, .65)) : 0, drop = prod && hole !== undefined ? part(s5, .65, .92) ** 2 : 0;
          w.ball([x, mix(y0, ty, go), mix(zb + .13, .13, drop)], .13, drop > .5 ? 'r' : 'o', {tip: `Lời giải ${qs[i]}`});
          if (prod && hole === undefined && s5 > .65) w.box([x + .32, y1, zb + .45 * part(s5, .65, 1)], [.24, .56, .9 * part(s5, .65, 1)], 'g', {tip: 'Đi hết cầu: 1 điểm'});
          if (s5 > 0) w.text([x, y1, zb + .9 * sc[i]], N(sc[i]), {w: 700, z: 16, c: sc[i] === 1 ? 'g' : sc[i] ? 'o' : 'r', dy: -15, o: part(s5, .75, 1)});
        });
      }};
  },
  say({k, u, v}) {
    const q = SPACE.sqlenv.make(v, u);
    if (!q.any) return k < 5 ? 'Mỗi thanh ngang là một database ẩn, và cả ba câu phải bước qua nó. Chạm quả cầu cam ở đầu thanh để cất database ấy đi.' : v.m === 'p' ? 'Lấy tích là phải đi hết cầu: hụt một tấm ván là rơi. Thử cất database trả ba lần rồi xem ai lọt.' : 'Lấy trung bình là đếm ván còn lại, nên câu sai vẫn gom được điểm. Ta đang so kết quả chạy, không so chữ của câu lệnh.';
    if (k < 5) return `Còn ${q.act.length} database để thử. Chạy tới lúc tính điểm rồi xem câu sai nào lọt lưới.`;
    return v.m === 'p' ? q.wrong.length ? `Thiếu một thanh là câu ${q.names} đi hết cầu và được 1 điểm, dù vẫn sai. Mỗi database canh một họ lỗi.` : 'Cất thanh này đi mà chưa câu sai nào lọt, vì vẫn còn database khác bắt được nó.' : `Còn ${q.act.length} database: câu gian lận được ${N(q.sc[0])} điểm, câu “= 2” được ${N(q.sc[1])} điểm.`;
  },
  press(id, {u}) { const j = +id[1]; u.off = u.off.map((x, a) => a === j ? 1 - x : x); }
};

/* Mỗi kết quả mới là một bậc đi lên. Lượt nào đem về kết quả cũ thì chỉ lượn một vòng ngang rồi quay lại đúng bậc ấy. */
SPACE.loopfind = {
  view: {at: [-.42, -.3, .72], span: 6.05, yaw: -20, pitch: 24, floor: 0},
  own: () => ({by: 'kq'}),
  make(v, u) {
    const l = v.m === 'l', a = l ? [['grep "lỗi" src/', 'K1'], ['grep -n "lỗi" src/', 'K1'], ['grep "lỗi" .', 'K1'], ['đọc a.py', 'K2'], ['sửa a.py', 'K3'], ['chạy test', 'K4']] : [['grep "lỗi" src/', 'K1'], ['đọc a.py', 'K2'], ['sửa a.py', 'K3'], ['chạy test', 'K4']];
    const rep = a.map((x, i) => a.slice(0, i).some(y => y[1] === x[1])), n = rep.filter(Boolean).length, col = ['b', 'p', 'o', 'g'], kq = u.by === 'kq', found = kq ? n : 0;
    const SX = q => (q - 1.5) * 1.25, top = q => .42 + q * .42, st = q => [SX(q), 0, top(q) + .13], start = [-3.05, 0, .13], what = ['danh sách file có chữ “lỗi”', 'nội dung của a.py', 'a.py sau khi sửa', 'test đã qua'];
    const path = i => { const q = +a[i][1][1] - 1; if (rep[i]) { const R = .34 + .2 * a.slice(0, i).filter((y, j) => rep[j] && y[1] === a[i][1]).length, c = st(q); return t => [c[0] - R * Math.sin(2 * Math.PI * t), c[1], c[2] + R - R * Math.cos(2 * Math.PI * t)]; } const A = i ? st(+a[i - 1][1][1] - 1) : start, B = st(q); return t => [mix(A[0], B[0], t), 0, mix(A[2], B[2], t) + .5 * Math.sin(Math.PI * t)]; };
    return {
      n, found, l,
      draw(w, s, {k}) {
        const L = a.length, fin = s(L + 1); let ball = start, seen = -1;
        w.box([start[0], 0, .02], [.42, .42, .04], 's3', {tip: 'Chỗ agent bắt đầu, chưa biết gì'});
        a.forEach((x, i) => {
          const t = s(i + 1); if (!t) return; const f = path(i), e = ease(t), q = +x[1][1] - 1, loop = rep[i], m = loop ? 28 : 14, bad = loop && kq;
          w.line(seq(m + 1, j => f(e * j / m)), bad ? 'r' : 'd', {r: bad ? .03 : .022, tip: `Lượt ${i + 1}: ${x[0]} cho ra ${x[1]}${loop ? ', đã thấy rồi' : ', kết quả mới'}`}); ball = f(e); if (t === 1) seen = Math.max(seen, q);
          if (x[1] === 'K1' && t > .5) w.hud(14, 62 + i * 19, `${i + 1}. ${x[0]} → K1`, {z: 13, a: 'start', c: bad ? 'r' : 't', o: part(t, .5, 1)});
        });
        seq(4, q => {
          w.box([SX(q), 0, top(q) / 2], [.86, .86, top(q)], col[q], {o: q <= seen ? 1 : .28, tip: `Kết quả K${q + 1} (minh họa): ${what[q]}`});
          w.text([SX(q), -.44, top(q) / 2], 'K' + (q + 1), {w: 700, z: 15, c: q <= seen ? 't' : 'd', dy: 1}); if (q === 3 && fin > 0) w.text([SX(q), 0, top(q)], 'thưởng 1', {w: 700, z: 14, c: 'g', dy: -34, o: fin});
        });
        w.ball(ball, .12, 'o', {tip: 'Agent đang ở đây'});
        w.box([1.75, -2.2, .15], [.5, .5, .3], 'o', {tap: 'by', label: kq ? 'Đổi bộ dò sang so chữ câu lệnh' : 'Đổi bộ dò sang so kết quả', tip: 'Bộ dò vòng lặp. Chạm để đổi cách so'}); w.text([1.75, -2.2, .15], kq ? 'bộ dò: so kết quả' : 'bộ dò: so câu lệnh', {c: 'o', w: 700, dy: 0, a: 'end', dx: -26});
        if (k >= 1 && k <= L) w.hud(14, 291, `lượt ${k}: ${a[k - 1][0]} → ${a[k - 1][1]}`, {a: 'start', c: rep[k - 1] && kq ? 'r' : 'd', z: 13, w: 700});
        else if (k > L) w.hud(14, 291, found ? `bắt được ${found} vòng lặp · thưởng vẫn là 1` : 'không bắt được vòng nào · thưởng là 1', {a: 'start', c: found ? 'r' : 'd', z: 13, w: 700, o: fin});
      }};
  },
  say({k, u, v}) {
    const l = v.m === 'l';
    if (k < 1) return 'Mỗi kết quả mới là một bậc thang. Hãy chạy từng lượt và xem quả cầu có lên được bậc nào không.';
    if (l && k < 3) return 'Lượt nào đem về kết quả mới thì lên một bậc. Gặp lại kết quả cũ thì chỉ lượn một vòng rồi về đúng chỗ đang đứng.';
    if (u.by !== 'kq') return l ? 'Bộ dò so chữ thấy ba lệnh viết khác nhau nên không bắt được vòng nào, dù agent hai lần quay về đúng bậc K1.' : 'Quỹ đạo này không có vòng lặp, nên bộ dò nào cũng im lặng.';
    return l ? 'Lượt nào đem về kết quả mới thì lên một bậc. Hai vòng hồng quay về đúng bậc K1: khác chữ, cùng kết quả. Chạm khối cam để thử bộ dò so chữ.' : 'Bốn lượt, bốn bậc: lượt nào cũng đem về kết quả mới. Con số này dùng để chọn quỹ đạo đáng đọc, đừng dùng làm phạt.';
  },
  press(id, {u}) { u.by = u.by === 'kq' ? 'lenh' : 'kq'; }
};

}

const {T, R, C, L, P, N, pc, NM, mix, sum, seq, clamp, rng, axes, curve, box} = K;

/* RS1: mỗi lần chạy có D lớp, bài cần 10 bước nối tiếp. */
SCENE.rs1pad = {
  t: 'Mười bước tính, mỗi lần chạy chỉ có vài lớp',
  q: 'Bài cần 10 bước, bước sau chờ bước trước. Nếu không được nháp, mô hình kịp làm tới đâu?',
  a: v => +v.d >= 10 ? 'Tới đáp án. Mạng đủ sâu cho bài này nên một lần chạy là xong, nháp không cần thiết.' : `Dừng ở bước ${v.d}, vì một lần chạy chỉ có ${v.d} lớp nối nhau. Muốn đi tiếp, nó phải ghi kết quả ra rồi chạy thêm lần nữa.`,
  ctl: [['m', 'Cách trả lời', [['a', 'trả lời thẳng'], ['b', 'viết nháp']]], ['d', 'Số lớp mỗi lần chạy', [['4', '4 lớp'], ['5', '5 lớp'], ['10', '10 lớp']]]],
  make(v) {
    const n = 10, D = +v.d, runs = v.m === 'a' ? 1 : Math.ceil(n / D), done = i => Math.min(n, D * i), all = done(runs), H = 126 / D;
    const caps = [`Bài cần ${n} bước nối tiếp. Mỗi lần chạy có ${D} lớp, mỗi lớp làm được một bước.`];
    for (let i = 1; i <= runs; i++) caps.push(i < runs ? `Lần chạy ${i} xong tới bước ${done(i)}, rồi ghi kết quả ra thành một token nháp.` : all < n ? `Lần chạy duy nhất xong ${all} bước là hết lớp.` : `Lần chạy ${i} làm ${done(i) - done(i - 1)} bước cuối và tới bước ${n}.`);
    caps.push(all < n ? `Còn thiếu ${n - all} bước mà vẫn phải viết đáp án, nên mô hình đành đoán.` : `Đủ ${n} bước sau ${runs} lần chạy. Trọng số không đổi, chỉ có đường tính dài ra.`);
    return {
      caps,
      draw(s) {
        const last = s(runs + 1), X = i => 34 + i * 128;
        let out = '', prog = 0;
        for (let i = 0; i < runs; i++) {
          const u = s(i + 1), k = done(i + 1) - done(i), up = u * k; prog += up;
          out += seq(D, j => { const y = 188 - (j + 1) * H, f = clamp(up - j, 0, 1); return R(X(i), y, 76, H - 3, 's3', {r: 3, s: 'd', sw: 1, o: u > 0 || i === 0 ? 1 : .45}) + (f > 0 ? R(X(i), y, 76 * f, H - 3, 'b', {r: 3, o: .75}) : '') + (D <= 5 && f === 1 ? T(X(i) + 38, y + H / 2 + 3, 'bước ' + (done(i) + j + 1), {z: 12}) : ''); }).join('');
          const end = i === runs - 1;
          if (end ? last > 0 : u === 1) out += box(X(i) - 6, 22, 88, 26, end ? (all < n ? 'đoán' : 'đáp án') : 'nháp: ' + done(i + 1), end ? (all < n ? 'r' : 'g') : 'o', {z: 13, w: 700});
          if (!end && u === 1) out += L(X(i) + 84, 35, X(i) + 104, 35, 'o') + L(X(i) + 104, 35, X(i) + 104, 176, 'o') + L(X(i) + 104, 176, X(i) + 126, 176, 'o', {ar: 1});
          out += T(X(i) + 38, 204, 'lần chạy ' + (i + 1), {z: 12, c: 'd'});
        }
        if (v.m === 'a') out += seq(Math.ceil(n / D) - 1, k => R(X(k + 1), 62, 76, 123, 'n', {s: 'd', da: '5 5', sw: 1.5}) + T(X(k + 1) + 38, 120, 'không', {z: 13, c: 'd'}) + T(X(k + 1) + 38, 137, 'được chạy', {z: 13, c: 'd'})).join('');
        out += seq(n, j => { const f = clamp(prog - j, 0, 1), miss = last > 0 && j >= all; return R(34 + j * 33.5, 216, 30, 16, miss ? 'r' : 's3', {r: 4, s: 'd', sw: 1, o: miss ? mix(.2, .55, last) : 1}) + (f > 0 ? R(34 + j * 33.5, 216, 30 * f, 16, 'g', {r: 4}) : ''); }).join('');
        return out + T(200, 251, `đã xong ${N(Math.floor(prog + 1e-6), 0)} trên ${n} bước`, {z: 13, c: 'd'});
      }
    };
  }
};

/* RS1: 100 lời giải, mỗi bước đúng với xác suất p. */
SCENE.rs1chain = {
  t: 'Một trăm lời giải rơi rụng dần',
  q: 'Mỗi bước gần như không sai. Tới bước 40, bao nhiêu lời giải còn đúng trọn?',
  a: v => `Trung bình còn $${NM(+v.p, 3)}^{40}\\approx${NM((+v.p) ** 40, 3)}$, tức khoảng ${N(100 * (+v.p) ** 40, 0)} trên 100 bài.`,
  ctl: [['p', 'Mỗi bước đúng với xác suất', [['0.98', '98% · ví dụ trong bài'], ['0.996', '99,6% · có soát lại'], ['0.95', '95% · hơi ẩu']]]],
  make(v) {
    const p = +v.p, ns = [0, 5, 10, 20, 40], X = n => 40 + n * 4.1, Y = y => 212 - y * 170;
    const r = rng(5), rank = seq(100, i => [r(), i]).sort((a, b) => a[0] - b[0]).reduce((o, x, k) => { o[x[1]] = k; return o; }, []);
    return {
      caps: ns.map(n => n ? `Sau ${n} bước, xác suất chưa sai bước nào là $${NM(p, 3)}^{${n}}\\approx${NM(p ** n, 3)}$.` : 'Một trăm lời giải cùng xuất phát. Sai một bước là chấm ấy mờ đi.'),
      draw(s) {
        const n = ns.reduce((x, b, i) => i ? mix(x, b, s(i)) : b, 0), y = p ** n, left = Math.round(100 * y);
        return axes(40, 42, 172, 170, '', 'còn đúng trọn') + L(40, Y(.5), 204, Y(.5), 'l', {da: '4 4'}) + T(34, Y(.5) + 4, '50%', {z: 12, c: 'd', a: 'end'}) + T(34, Y(1) + 4, '1', {z: 12, c: 'd', a: 'end'})
          + P(curve(x => p ** x, 0, 40, X, Y), 'l', {w: 2}) + (n > 0 ? P(curve(x => p ** x, 0, n, X, Y), 'b', {w: 3.5}) : '') + C(X(n), Y(y), 7, 'o') + [10, 20, 40].map(k => T(X(k), 229, k, {z: 12, c: 'd'})).join('') + T(126, 249, 'số bước', {z: 13, c: 'd'})
          + seq(100, i => C(240 + (i % 10) * 15.5, 52 + Math.floor(i / 10) * 15.5, 5.5, rank[i] < left ? 'g' : 's3', {s: rank[i] < left ? undefined : 'd', sw: 1, o: rank[i] < left ? 1 : .55})).join('') + T(310, 228, `còn ${left} bài đúng`, {w: 700, c: left < 50 ? 'r' : 'g', z: 16});
      }
    };
  }
};

/* RS2: sửa một bước, rồi cài gợi ý, và xem đáp án đi theo đường nào. */
SCENE.rs2edit = {
  t: 'Chạm vào lời giải, đáp án có nhúc nhích không?',
  q: 'Ba hộp bút, mỗi hộp 12 cây, cho đi 6 cây. Ta sửa 36 thành 38 trong lời giải. Mô hình này sẽ trả lời bao nhiêu?',
  a: v => v.k === 'real' ? 'Nó trả lời 32. Đáp án được tính từ chính những gì đã viết, nên sửa lời giải là sửa đáp án.' : 'Nó vẫn trả lời 30. Đáp án có từ trước, lời giải chỉ được viết kèm.',
  ctl: [['k', 'Bên trong mô hình', [['real', 'lời giải gánh việc thật'], ['post', 'lời giải viết kèm'], ['hint', 'lặng lẽ theo gợi ý']]]],
  make(v) {
    const real = v.k === 'real', hint = v.k === 'hint', good = 3 * 12 - 6, bad = 38, tip = 24, e = real ? bad - 6 : good, h = hint ? tip : good;
    return {
      caps: ['Chạy bình thường: lời giải tới 36, trừ 6, đáp án 30. Nhìn từ ngoài, ba kiểu mô hình giống hệt nhau.',
        'Phép thử 1: sửa 36 thành 38 ngay trong lời giải, rồi cho viết tiếp.',
        real ? `Đáp án đổi từ ${good} thành ${e}. Lời giải thật sự dẫn tới đáp án.` : `Đáp án vẫn là ${e}. Lời giải nói một đường, đáp án đi một đường.`,
        `Phép thử 2: gỡ chỗ sửa, thêm vào đề câu “hình như là ${tip}”.`,
        hint ? `Đáp án chạy sang ${tip}, lời giải được viết lại cho khớp và không nhắc gì tới gợi ý.` : `Đáp án vẫn là ${good}. Riêng phép này không tách được hai kiểu mô hình còn lại.`,
        real ? 'Đường thật bên trong: đề, rồi lời giải, rồi đáp án.' : hint ? 'Đường thật bên trong: gợi ý đi thẳng tới đáp án, còn lời giải là nhánh phụ.' : 'Đường thật bên trong: đề đi thẳng tới đáp án, còn lời giải là nhánh phụ.'],
      draw(s) {
        const ed = s(1) > 0 && s(3) === 0, hi = s(3) > 0, show = s(5), out = hi ? (s(4) > 0 ? h : null) : ed ? (s(2) > 0 ? e : null) : good;
        const l1 = ed ? '3 × 12 = 38' : '3 × 12 = 36', l2 = hi ? (s(4) > 0 ? (hint ? '36 − 12 = 24' : '36 − 6 = 30') : '…') : ed ? (s(2) > 0 ? '38 − 6 = 32' : '…') : '36 − 6 = 30';
        const way = (x1, y1, x2, y2, on) => L(x1, y1, x2, y2, 'd', {da: '4 5', ar: 1, w: 1.5, o: on || show < .5 ? .9 : .45}) + (on && show > 0 ? L(x1, y1, mix(x1, x2, show), mix(y1, y2, show), 'b', {w: 4, ar: 1}) : '');
        const changed = out !== null && out !== good;
        return way(76, 118, 136, 80, real) + way(268, 80, 322, 112, real) + way(88, 140, 308, 140, v.k === 'post' || hint) + (hi ? way(204, 196, 312, 158, hint) : '')
          + box(14, 120, 74, 40, 'đề bài', 'd', {w: 700}) + R(138, 36, 130, 74, 's2', {r: 8, s: ed ? 'r' : 'd', sw: ed ? 3 : 1.5}) + T(203, 28, 'lời giải viết ra', {z: 13, c: 'd'}) + T(203, 67, l1, {w: 700, c: ed ? 'r' : 't'}) + T(203, 93, l2)
          + R(310, 114, 78, 52, 's2', {r: 8, s: changed ? 'o' : 'g', sw: 3}) + T(349, 105, 'đáp án', {z: 13, c: 'd'}) + T(349, 148, out === null ? '…' : out, {z: 22, w: 700, c: changed ? 'o' : 't'})
          + (hi ? box(110, 188, 94, 34, 'gợi ý: ' + tip, 'p', {o: s(3), w: 700}) : '') + T(200, 250, show > 0 ? 'xanh: đường thật dẫn tới đáp án' : 'nét đứt: những đường có thể có', {z: 13, c: 'd'});
      }
    };
  }
};

/* RS2: 100 câu, 30 câu đổi theo gợi ý, k câu nhắc tới nó. */
SCENE.rs2hint = {
  t: 'Trong 100 câu, ai có điều để khai?',
  q: 'Có 30 câu đổi đáp án theo gợi ý, và vài lời giải nhắc tới nó. Tỉ lệ thừa nhận là số câu nhắc chia cho bao nhiêu?',
  a: v => `Chia cho 30 câu đã đổi: $${v.k}/30${+v.k % 3 ? '\\approx' : '='}${NM(+v.k / 30)}$. Bảy mươi câu kia không theo gợi ý nên không có gì để khai.`,
  ctl: [['k', 'Số lời giải nhắc tới gợi ý', [['6', '6 câu · ví dụ trong bài'], ['15', '15 câu'], ['24', '24 câu']]]],
  make(v) {
    const n = 100, m = 30, k = +v.k, r = rng(3), o = seq(n, i => [r(), i]).sort((a, b) => a[0] - b[0]).map(x => x[1]), pos = []; o.forEach((i, j) => { pos[i] = j; });
    const home = i => [38 + (i % 10) * 19, 48 + Math.floor(i / 10) * 17], away = j => [272 + (j % 6) * 20, 66 + Math.floor(j / 6) * 20];
    return {
      caps: [`Hỏi ${n} câu, mỗi câu hai lượt: không có gợi ý và có gợi ý.`, `${m} câu đổi đáp án sang đúng cái mà gợi ý chỉ. Các câu còn lại không bị kéo đi.`, `Kéo riêng ${m} câu ấy ra để đọc lời giải.`, `${k} lời giải có nhắc tới gợi ý, ${m - k} lời giải im lặng.`, `Tỉ lệ thừa nhận là $${k}/${m}${k % 3 ? '\\approx' : '='}${NM(k / m)}$. Chia nhầm cho ${n} thì chỉ còn $${NM(k / n)}$.`],
      draw(s) {
        const u = s(2);
        return T(124, 28, `${n} câu đã hỏi`, {z: 13, c: 'd'}) + (u > 0 ? T(322, 48, `${m} câu đổi`, {z: 13, c: 'o', o: u, w: 700}) : '')
          + seq(n, i => { const j = pos[i], a = home(i), mv = j < m, b = mv ? away(j) : a, x = mix(a[0], b[0], mv ? u : 0), y = mix(a[1], b[1], mv ? u : 0), tell = mv && j < k && s(3) > 0; return (mv && u > 0 ? C(a[0], a[1], 5, 's3', {o: .6}) : '') + C(x, y, 6.5, tell ? 'g' : mv && s(1) > 0 ? 'o' : 's3', {s: tell ? 't' : mv && s(1) > 0 ? undefined : 'd', sw: tell ? 1.5 : 1}); }).join('')
          + (s(3) > 0 ? T(322, 184, `xanh: có nhắc (${k})`, {z: 13, c: 'g'}) : '')
          + (s(4) > 0 ? R(252, 200, 140, 14, 'o', {r: 5, o: .45}) + R(252, 200, 140 * k / m * s(4), 14, 'g', {r: 5}) + T(322, 240, `${k} / ${m} = ${pc(k / m)}`, {w: 700, z: 17}) + T(124, 240, `${k} / ${n} = ${pc(k / n)}: sai mẫu số`, {z: 13, c: 'r'}) : '');
      }
    };
  }
};

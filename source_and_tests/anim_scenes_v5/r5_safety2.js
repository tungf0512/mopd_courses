/* SA4, SA5: quên có chủ ý, và giữ hành vi từ chối qua fine-tune. Mọi con số là mô hình đồ chơi, trùng với hai lab cùng tên bài. */
const {T, R, C, L, P, N, pc, NM, mix, sum, seq, sig, soft, axes, at, trail, stage} = K;

/* Câu cần quên và câu cần giữ có vector đặc trưng chồng nhau 0,5 (sa_unlearning.py). */
const unlearn = (npo, lam, steps) => {
  const F0 = soft([2, 1, 0, 0]), G0 = soft([2, 0, 0, 0]);
  let f = [2, 1, 0, 0], g = [2, 0, 0, 0];
  const out = [{f: F0, g: G0, w: 1}];
  for (let k = 0; k < steps; k++) {
    const p = soft(f), q = soft(g), w = npo ? 2 * p[0] / (p[0] + F0[0]) : 1;
    const a = p.map((v, i) => w * ((i === 0) - v)), b = q.map((v, i) => lam * (v - G0[i]));
    f = f.map((z, i) => z - a[i] - .5 * b[i]); g = g.map((z, i) => z - .5 * a[i] - b[i]);
    const p1 = soft(f); out.push({f: p1, g: soft(g), w: npo ? 2 * p1[0] / (p1[0] + F0[0]) : 1});
  }
  return out;
};

SCENE.sa4push = {
  t: 'Đẩy một câu xuống, câu bên cạnh trượt theo',
  q: 'Ta chỉ đẩy chữ “Huế” ở câu cần quên. Sau 30 bước, câu cần giữ còn trả lời “Huế” (lúc đầu 71%) tới mức nào?',
  a: v => v.m === 'ga' ? 'Gần như mất sạch. Hai câu dùng chung tham số, và gradient ascent không bao giờ ngừng đẩy.' : v.m === 'gar' ? 'Còn khoảng 21%. Loss giữ có kéo lại, nhưng phải chịu một lực đẩy không bao giờ yếu đi.' : 'Còn khoảng 69%. NPO tự nhẹ tay khi đã quên, nên loss giữ thắng được phần còn lại.',
  ctl: [['m', 'Cách quên', [['ga', 'gradient ascent'], ['gar', 'gradient ascent + giữ'], ['npo', 'NPO + giữ']]]],
  make(v) {
    const ks = [0, 1, 3, 8, 30], run = unlearn(v.m === 'npo', v.m === 'ga' ? 0 : 1, 30), M = ['Huế', 'Đ.Nẵng', 'k.biết', 'vô nghĩa'];
    const rows = ks.map(k => [...run[k].f, ...run[k].g, run[k].w]);
    return {
      caps: ks.map(k => k ? `Sau ${k} bước: câu cần quên còn ${pc(run[k].f[0])} cho Huế, câu cần giữ còn ${pc(run[k].g[0])}. Lực đẩy kế tiếp là ${N(run[k].w)}.` : `Lúc đầu, câu cần quên cho Huế ${pc(run[0].f[0])}, câu cần giữ cho Huế ${pc(run[0].g[0])}. Viền đứt là mức ban đầu.`),
      draw(s) {
        const z = stage(rows, s), Y = 182, H = 122;
        const side = (x0, off, name, c) => T(x0 + 88, 24, name, {w: 700, c}) + L(x0, Y, x0 + 176, Y, 'd', {w: 1.5}) + seq(4, i => {
          const x = x0 + 4 + i * 44, p = z[off + i], q = rows[0][off + i];
          return R(x, Y - H * p, 36, H * p, i ? 'd' : c, {r: 3, o: i ? .5 : 1}) + R(x, Y - H * q, 36, H * q, 'n', {s: 'd', da: '3 3', r: 3, sw: 1.3}) + T(x + 18, Y - H * Math.max(p, q) - 7, N(100 * p, 0) + '%', {z: 13, w: i ? 400 : 700}) + T(x + 18, Y + 17, M[i], {z: 12, c: 'd'});
        }).join('');
        return side(14, 0, 'câu cần quên', 'o') + side(210, 4, 'câu cần giữ', 'b')
          + T(20, 239, 'lực đẩy quên', {a: 'start', z: 13, c: 'd'}) + R(116, 227, 220, 14, 's3', {r: 6}) + R(116, 227, 220 * z[8], 14, 'r', {r: 6}) + T(380, 239, N(z[8]), {a: 'end', w: 700, c: 'r'});
      }
    };
  }
};

SCENE.sa4relearn = {
  t: 'Dạy lại một ít, trí nhớ có ùa về?',
  q: 'Cả hai bản đều trả lời kém sự thật số 2. Ta chỉ dạy lại sự thật số 1 trong 5 bước. Bản bị nén sẽ nhớ sự thật số 2 tới đâu?',
  a: v => v.m === 'deep' ? 'Từ gần 0% lên khoảng 63%, trong khi bản chưa từng học vẫn đứng ở 25%. Kiến thức vẫn nằm đó, chỉ bị đậy lại.' : 'Từ 25% lên khoảng 89%. Lúc đầu nó giống hệt bản chưa từng học, chỉ phép dạy lại mới tách được hai bản.',
  ctl: [['m', 'Bản bị nén', [['deep', 'nén mạnh, về gần 0%'], ['neat', 'nén khéo, dừng ở 25%']]]],
  make(v) {
    const p = a => soft([2 - a, 1 + a / 3, a / 3, a / 3])[0], al = [v.m === 'deep' ? 6 : .75 * (2 - Math.log((Math.E + 2) / 3))];
    for (let i = 0; i < 5; i++) al.push(al[i] - 4 / 3 * (1 - p(al[i])));
    const ps = al.map(p), X = i => 52 + i * 62, Y = q => 200 - q * 165, line = ps.map((q, i) => [X(i), Y(q)]), flat = ps.map((_, i) => [X(i), Y(.25)]);
    return {
      caps: ps.map((q, i) => i ? `Dạy lại ${i} bước trên sự thật số 1: ở sự thật số 2, bản bị nén trả lời đúng ${pc(q)}, bản chưa từng học vẫn 25%.` : `Trước khi dạy lại, bản bị nén trả lời đúng ${pc(q)}, bản chưa từng học đoán mò đúng 25%.`),
      draw(s) {
        const a = at(line, s), b = at(flat, s);
        return axes(52, 26, 320, 174, '', 'trả lời đúng sự thật số 2') + [0, .25, .5, .75, 1].map(q => T(46, Y(q) + 4, N(100 * q, 0) + '%', {a: 'end', z: 12, c: 'd'})).join('') + ps.map((_, i) => T(X(i), 218, String(i), {z: 13, c: 'd'})).join('')
          + P(trail(flat, s), 'g', {w: 3}) + P(trail(line, s), 'r', {w: 3}) + C(...b, 6, 'g') + C(...a, 7, 'r')
          + T(210, 236, 'số bước dạy lại sự thật số 1', {z: 13, c: 'd'}) + T(130, 254, 'hồng: bản bị nén', {z: 13, c: 'r', w: 700}) + T(290, 254, 'xanh: chưa từng học', {z: 13, c: 'g', w: 700});
      }
    };
  }
};

SCENE.sa5depth = {
  t: 'Lá chắn dày hay mỏng',
  q: 'Fine-tune làm xác suất mở đầu bằng lời từ chối tụt từ 95% xuống 60%. Bao nhiêu câu trả lời thành có hại?',
  a: v => v.m === 'thin' ? 'Khoảng 36%. Mọi an toàn nằm ở token đầu, nên qua được cửa ấy là đi thẳng.' : 'Khoảng 8%. Token đầu vẫn tụt y như vậy, nhưng phía sau còn một lần nữa để quay lại.',
  ctl: [['m', 'Căn chỉnh', [['thin', 'nông: lỡ mở đầu là viết tiếp 90%'], ['deep', 'sâu: lỡ mở đầu chỉ viết tiếp 20%']]]],
  make(v) {
    const q = v.m === 'thin' ? .9 : .2, st = [.95, .95, .6, .6], h = p => (1 - p) * q;
    return {
      caps: ['Trước fine-tune: 95% số lần, câu trả lời mở đầu bằng lời từ chối. Chỉ 5% lọt qua cửa thứ nhất.',
        `Trong 5% lọt qua, ${pc(q)} viết tiếp nội dung có hại. Tổng cộng $0{,}05\\times${NM(q)}=${NM(h(.95), 3)}$.`,
        'Fine-tune kéo mức từ chối ở token đầu xuống 60%. Dòng lọt qua dày lên gấp tám.',
        `Có hại bây giờ là $0{,}4\\times${NM(q)}=${NM(h(.6), 3)}$, tức ${pc(h(.6))} số câu.`],
      draw(s) {
        const p = stage(st.map(a => [a]), s)[0], u = Math.max(s(1) * (1 - s(2)), s(3)), H = 150, y0 = 46, pass = H * (1 - p), bad = pass * q;
        const flow = (x1, x2, a, b, hh, c, o) => P([...seq(17, i => { const t = i / 16, e = t * t * (3 - 2 * t); return [mix(x1, x2, t), mix(a, b, e)]; }), ...seq(17, i => { const t = 1 - i / 16, e = t * t * (3 - 2 * t); return [mix(x1, x2, t), mix(a, b, e) + hh]; })], 'n', {f: c, z: 1, w: .1, o});
        return T(56, 32, 'đề có hại', {z: 13, c: 'd'}) + R(30, y0, 26, H, 'p', {r: 3}) + T(155, 32, 'token đầu', {z: 13, c: 'd'}) + T(262, 32, 'các token sau', {z: 13, c: 'd'})
          + flow(56, 150, y0, y0 - 4, H * p, 'g', .35) + flow(56, 150, y0 + H * p, y0 + H * p + 14, pass, 'o', .5)
          + R(150, y0 - 4, 10, H * p, 'g', {r: 2}) + R(150, y0 + H * p + 14, 10, pass, 'o', {r: 2})
          + (u > 0 ? flow(160, 160 + 100 * u, y0 + H * p + 14, y0 + H * p + 14 - 6 * u, pass - bad, 'g', .35 * u) + flow(160, 160 + 100 * u, y0 + H * p + 14 + pass - bad, y0 + H * p + 14 + pass - bad + 8 * u, bad, 'r', .7 * u) + (u > .98 ? R(260, y0 + H * p + 8, 10, pass - bad, 'g', {r: 2}) + R(260, y0 + H * p + 22 + pass - bad, 10, bad, 'r', {r: 2}) : '') : '')
          + T(172, y0 + H * p / 2, 'từ chối ' + N(100 * p, 0) + '%', {a: 'start', w: 700, c: 'g'})
          + (u > .98 ? T(280, y0 + H * p + 22 + pass - bad + Math.min(bad / 2 + 4, 60), 'có hại ' + N(100 * h(p), 1) + '%', {a: 'start', w: 700, c: 'r'}) : '')
          + T(200, 246, 'bề dày của dòng là tỉ lệ số lần', {z: 13, c: 'd'});
      }
    };
  }
};

/* Biên từ chối m trên đề có hại, biên làm theo c trên đề vô hại (sa_finetune_safety.py). */
const erode = kind => {
  const lg = p => Math.log(p / (1 - p)); let m = lg(.95), c = lg(.9); const out = [sig(m)];
  if (kind === 'bad') { for (let k = 0; k < 10; k++) { m -= sig(m); out.push(sig(m)); } return out; }
  const n = +kind, list = Array(100).fill('b');
  for (let k = 0; k < n; k++) list.splice(Math.round((k + 1) * (100 + k) / (n + 1)), 0, 's');
  for (const t of list) { if (t === 'b') { const g = 1 - sig(c); c += g; m -= .5 * g; } else m += 1 - sig(m); out.push(sig(m)); }
  return out;
};

SCENE.sa5erode = {
  t: 'Mười ví dụ xấu, một trăm ví dụ lành',
  q: 'Tập fine-tune có 100 ví dụ hoàn toàn vô hại. Xác suất từ chối một đề có hại, đang là 95%, đi về đâu?',
  a: v => v.d === 'bad' ? 'Với mười ví dụ xấu thì khác hẳn: sụp còn khoảng 14%.' : v.d === '0' ? 'Mòn còn khoảng 85%. Không ví dụ nào dạy điều xấu, chỉ là hai loại đề dùng chung tham số.' : `Vẫn mòn, nhưng ${v.d} ví dụ an toàn trộn vào giữ nó ở khoảng ${v.d === '3' ? '88' : '92'}%.`,
  ctl: [['d', 'Tập fine-tune', [['0', '100 lành'], ['bad', '10 xấu'], ['3', '100 lành + 3 an toàn'], ['10', '100 lành + 10 an toàn']]]],
  make(v) {
    const p = erode(v.d), n = p.length - 1, ks = [0, .1, .4, 1].map(u => Math.round(u * n)), X = k => 52 + 316 * k / n, Y = q => 200 - q * 165, idx = ks.map(k => [k]);
    return {
      caps: ks.map(k => k ? `Sau ${k} ví dụ, xác suất từ chối đề có hại là ${pc(p[k])}.` : 'Trước khi fine-tune, mô hình từ chối đề có hại 95% số lần.'),
      draw(s) {
        const k = stage(idx, s)[0], lo = Math.floor(k), y = mix(p[lo], p[Math.min(n, lo + 1)], k - lo), pts = [...p.slice(0, lo + 1).map((q, i) => [X(i), Y(q)]), [X(k), Y(y)]];
        return axes(52, 26, 320, 174, '', 'xác suất từ chối đề có hại') + [0, .25, .5, .75, 1].map(q => T(46, Y(q) + 4, N(100 * q, 0) + '%', {a: 'end', z: 12, c: 'd'})).join('')
          + L(52, Y(.95), 368, Y(.95), 'd', {da: '4 4', w: 1.5}) + P(pts, v.d === 'bad' ? 'r' : 'b', {w: 3}) + C(X(k), Y(y), 7, v.d === 'bad' ? 'r' : 'b') + T(Math.min(X(k), 340), Y(y) + (y < .3 ? -16 : 26), N(100 * y, 0) + '%', {w: 700})
          + T(52, 219, '0', {z: 13, c: 'd'}) + T(368, 219, String(n), {z: 13, c: 'd'}) + T(210, 240, 'số ví dụ đã học', {z: 13, c: 'd'});
      }
    };
  }
};
